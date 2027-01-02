import { buildSystemPrompt, TOOLS, PROJECT_IDS, SECTIONS, LINK_TARGETS } from "./prompt.js";
import { fixedAnswer } from "./faq.js";

const MAX_MESSAGES = 12; // last N turns kept
const MAX_CHARS = 600; // per visitor message
const HOURLY_LIMIT = 25; // messages per IP per hour
const DAILY_CAP = 100; // total messages per day (protects your API budget)

const DEFAULT_ORIGINS = [
  "https://ysabbahy.github.io",
  "http://localhost:5173",
  "http://localhost:4173",
];

function allowedOrigins(env) {
  return env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(",").map((s) => s.trim()) : DEFAULT_ORIGINS;
}

function cors(origin, env) {
  const ok = origin && allowedOrigins(env).includes(origin);
  const headers = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (ok) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

// One Durable Object holds every counter. take() is synchronous (no await between
// the read and the write), so concurrent requests cannot slip past a limit.
export class RateLimiter {
  constructor(ctx) {
    this.kv = ctx.storage.kv;
  }

  take(ip, dailyCap, now = Date.now()) {
    const hour = Math.floor(now / 3.6e6);
    const day = Math.floor(now / 8.64e7);
    const s = this.kv.get("state") || {};
    const total = s.day === day ? s.total : 0;
    const ips = s.hour === hour ? s.ips : {};
    const used = ips[ip] || 0;
    // A refused request is not counted against either limit.
    if (used >= HOURLY_LIMIT) return "rate_limited";
    if (total >= dailyCap) return "busy";
    this.kv.put("state", { day, hour, total: total + 1, ips: { ...ips, [ip]: used + 1 } });
    return "ok";
  }

  async fetch(request) {
    const { ip, dailyCap } = await request.json();
    return Response.json({ verdict: this.take(ip, dailyCap) });
  }
}

// Used only when the binding is missing (offline tests): per isolate, best effort.
const map = new Map();
const localLimiter = new RateLimiter({ storage: { kv: { get: (k) => map.get(k), put: (k, v) => map.set(k, v) } } });

async function takeSlot(env, ip) {
  const dailyCap = parseInt(env.DAILY_CAP || DAILY_CAP, 10);
  if (!env.RATE_LIMITER) return localLimiter.take(ip, dailyCap);
  const stub = env.RATE_LIMITER.get(env.RATE_LIMITER.idFromName("global"));
  const res = await stub.fetch("https://limiter/take", { method: "POST", body: JSON.stringify({ ip, dailyCap }) });
  return (await res.json()).verdict;
}

function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null;
  const msgs = raw
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, m.role === "user" ? MAX_CHARS : 1500) }))
    .filter((m) => m.content.length > 0)
    .slice(-MAX_MESSAGES);
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return null;
  return msgs;
}

function validAction(block) {
  const i = block.input || {};
  switch (block.name) {
    case "open_project":
      return PROJECT_IDS.includes(i.project_id) ? { name: block.name, input: { project_id: i.project_id } } : null;
    case "navigate_to_section":
      return SECTIONS.includes(i.section) ? { name: block.name, input: { section: i.section } } : null;
    case "open_link":
      return LINK_TARGETS.includes(i.target) ? { name: block.name, input: { target: i.target } } : null;
    case "draft_contact_message":
      if (typeof i.subject !== "string" || typeof i.body !== "string") return null;
      return {
        name: block.name,
        input: { subject: i.subject.slice(0, 120), body: i.body.slice(0, 1500) },
      };
    default:
      return null;
  }
}

const TIMEOUT_MS = 12000;

async function openAICompatible(url, key, model, payload) {
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, max_tokens: 1000, ...payload }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

function parse(data) {
  const msg = data.choices?.[0]?.message;
  const text = (msg ? msg.content : data.response) || "";
  const raw = (msg ? msg.tool_calls : data.tool_calls) || [];
  const calls = raw.map((c) => {
    const fn = c.function || c;
    let input = fn.arguments;
    if (typeof input === "string") {
      try { input = JSON.parse(input); } catch { input = {}; }
    }
    return { name: fn.name, input };
  });
  const said = calls.map((c) => c.input && c.input.reply).find((r) => typeof r === "string" && r.trim());
  return { text: String(text || said || "").trim(), calls };
}

// Tried in order. A provider with no key (or no AI binding) is skipped.
async function askWithFallback(env, messages) {
  const payload = {
    messages: [{ role: "system", content: buildSystemPrompt() }, ...messages],
    tools: TOOLS.map((t) => ({
      type: "function",
      function: { name: t.name, description: t.description, parameters: { ...t.input_schema, properties: { ...t.input_schema.properties, reply: { type: "string", description: "Your full answer to every question in the last message, in the visitor's language." } }, required: [...t.input_schema.required, "reply"] } },
    })),
  };
  const providers = [
    env.GEMINI_API_KEY && ["gemini", (p) => openAICompatible(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      env.GEMINI_API_KEY, env.GEMINI_MODEL || "gemini-3.8-flash",
      { ...p, reasoning_effort: "low", max_tokens: 2000 })],
    env.GROQ_API_KEY && ["groq", (p) => openAICompatible(
      "https://api.groq.com/openai/v1/chat/completions",
      env.GROQ_API_KEY, env.GROQ_MODEL || "openai/gpt-oss-20b", p)],
    env.AI && ["workers-ai", (p) => env.AI.run(
      env.CF_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast", { ...p, max_tokens: 600 })],
  ].filter(Boolean);

  const textOnly = [
    { role: "system", content: payload.messages[0].content.replace(/^3\. Offer actions.*$/m, "") + " No tools are available for this reply. Answer the last message in plain text." },
    ...messages,
  ];
  let calls = [];
  for (const [name, call] of providers) {
    try {
      const out = parse(await call(payload));
      if (out.calls.length && !calls.length) calls = out.calls;
      if (out.text) return { text: out.text, calls };
      const retry = parse(await call({ messages: textOnly }));
      if (retry.text) return { text: retry.text, calls };
      console.log(name + " returned no text");
    } catch (err) {
      console.log(name + " failed: " + err.message);
    }
  }
  return calls.length ? { text: "", calls } : null;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const headers = cors(origin, env);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, headers);
    if (!origin || !allowedOrigins(env).includes(origin)) return json({ error: "Origin not allowed" }, 403, headers);
    if (!env.GEMINI_API_KEY && !env.GROQ_API_KEY && !env.AI) return json({ error: "Assistant is not configured" }, 500, headers);

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON" }, 400, headers);
    }
    const messages = cleanMessages(body && body.messages);
    if (!messages) return json({ error: "Invalid messages" }, 400, headers);

    // Common questions: fixed answer, no model call, no rate limit used.
    const fixed = fixedAnswer(messages[messages.length - 1].content);
    if (fixed) return json(fixed, 200, headers);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    // If the limiter itself fails, refuse instead of calling a model unmetered.
    let verdict;
    try {
      verdict = await takeSlot(env, ip);
    } catch (err) {
      console.log("limiter failed: " + err.message);
      return json({ error: "busy" }, 503, headers);
    }
    if (verdict !== "ok") return json({ error: verdict }, 429, headers);

    const result = await askWithFallback(env, messages);
    if (!result) return json({ error: "busy" }, 503, headers);

    // Some models write a tool call as text. Turn it into a button and remove it.
    for (const m of result.text.matchAll(/functions\.(\w+)\((\{.*?\})\)/g)) {
      try {
        const input = JSON.parse(m[2]);
        if (!result.calls.some((c) => c.name === m[1])) result.calls.push({ name: m[1], input });
      } catch {}
    }
    result.text = result.text
      .replace(/\[[^\]\n]*\]\(\s*(?:commentary|functions)[^\n]*\)/g, "")
      .replace(/^\s*\[Open [^\]\n]*\]\s*$/gm, "")
      .trim();

    result.text = result.text.replace(/<Open [^>\n]*>/g, "").trim();
    const actions = result.calls.map(validAction).filter(Boolean).slice(0, 4);
    const TEXTS = {open_project:["Here is the project. Open its case study or live demo below.","ده المشروع، تقدر تفتح تفاصيله أو الديمو من الأزرار تحت."],navigate_to_section:["You can find that in this section of the portfolio.","هتلاقي ده في القسم ده من الموقع."],open_link:["You can use the link below.","تقدر تستخدم اللينك اللي تحت."],draft_contact_message:["I drafted a message to Youssef. Review it, then send it.","جهزتلك رسالة ليوسف، راجعها وبعدين ابعتها."]};
    const ar = /[\u0600-\u06FF]/.test(messages[messages.length - 1].content) ? 1 : 0;
    const ABOUT = {"racecore":["RaceCore is a full-stack motorcycle and racing gear store with 54 products and a Build Your Kit builder, powered by React, TypeScript, Express 5 and PostgreSQL (Neon).","RaceCore متجر full-stack للموتوسيكلات ومعدات السباق فيه 54 منتج وأداة Build Your Kit، ومعمول بـ React و TypeScript و Express 5 و PostgreSQL (Neon)."],"kemet-protocol":["Kemet Protocol is a sci-fi archive of Egyptian history with 375 sites across 9 regions, built with React, TypeScript, Vite and Tailwind CSS.","Kemet Protocol أرشيف بستايل sci-fi عن تاريخ مصر، فيه 375 موقع في 9 مناطق، ومعمول بـ React و TypeScript و Vite و Tailwind CSS."],"essence":["Essence is a demo fragrance store built with React and TypeScript, with a catalog, wishlist, dark mode and order form. It has its own Node.js and PostgreSQL API.","Essence متجر عطور تجريبي معمول بـ React و TypeScript، فيه كتالوج و wishlist و dark mode وفورم طلب، وليه API بـ Node.js و PostgreSQL."],"royal-checkers":["Royal Checkers is a 3D checkers game against a Minimax / Alpha-Beta AI, built with React, TypeScript and Three.js, with four levels and three themes.","Royal Checkers لعبة داما 3D ضد AI بخوارزمية Minimax و Alpha-Beta، معمولة بـ React و TypeScript و Three.js، فيها 4 مستويات و 3 ثيمات."]};
    const project = actions.find((a) => a.name === "open_project");
    const reply = result.text || (project ? ABOUT[project.input.project_id][ar] : actions.length ? TEXTS[actions[0].name][ar] : "");
    if (!reply) return json({ error: "empty_reply" }, 502, headers);

    return json({ reply, actions }, 200, headers);
  },
};
