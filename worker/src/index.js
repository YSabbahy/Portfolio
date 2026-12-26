import { buildSystemPrompt, TOOLS, PROJECT_IDS, SECTIONS, LINK_TARGETS } from "./prompt.js";

const MAX_MESSAGES = 12; // last N turns kept
const MAX_CHARS = 600; // per visitor message
const HOURLY_LIMIT = 25; // messages per IP per hour
const DAILY_CAP = 100; // total messages per day (protects your API budget)

const DEFAULT_ORIGINS = [
  "https://ysabbahy.github.io",
  "http://localhost:5173",
  "http://localhost:4173",
];

// Fallback counters when no KV namespace is bound (per-isolate, best effort).
const memory = new Map();

function allowedOrigins(env) {
  return env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(",").map((s) => s.trim()) : DEFAULT_ORIGINS;
}

function cors(origin, env) {
  const ok = origin && allowedOrigins(env).includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : allowedOrigins(env)[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

async function bump(env, key, ttl) {
  if (env.RATE_KV) {
    const current = parseInt((await env.RATE_KV.get(key)) || "0", 10) + 1;
    await env.RATE_KV.put(key, String(current), { expirationTtl: ttl });
    return current;
  }
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.expires < now) {
    memory.set(key, { count: 1, expires: now + ttl * 1000 });
    return 1;
  }
  entry.count += 1;
  return entry.count;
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

const TIMEOUT_MS = 8000;

async function openAICompatible(url, key, model, payload) {
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, max_tokens: 1000, ...payload }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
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
  return { text: String(text).trim(), calls };
}

// Tried in order. A provider with no key (or no AI binding) is skipped.
async function askWithFallback(env, messages) {
  const payload = {
    messages: [{ role: "system", content: buildSystemPrompt() }, ...messages],
    tools: TOOLS.map((t) => ({
      type: "function",
      function: { name: t.name, description: t.description, parameters: t.input_schema },
    })),
  };
  const providers = [
    env.GEMINI_API_KEY && ["gemini", (p) => openAICompatible(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      env.GEMINI_API_KEY, env.GEMINI_MODEL || "gemini-3.5-flash-lite", p)],
    env.GROQ_API_KEY && ["groq", (p) => openAICompatible(
      "https://api.groq.com/openai/v1/chat/completions",
      env.GROQ_API_KEY, env.GROQ_MODEL || "openai/gpt-oss-20b", p)],
    env.AI && ["workers-ai", (p) => env.AI.run(
      env.CF_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast", { ...p, max_tokens: 600 })],
  ].filter(Boolean);

  // The retry has no tools, so tell the model not to try calling one.
  const textOnly = [
    { role: "system", content: `${payload.messages[0].content}\n\nNo tools are available for this reply. Answer the visitor's last message in plain text.` },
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
      console.log(`${name} returned no text`);
    } catch (err) {
      console.log(`${name} failed: ${err.message}`);
    }
  }
  // No provider wrote any text: keep the buttons if we have them.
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

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const hour = Math.floor(Date.now() / 3.6e6);
    const day = Math.floor(Date.now() / 8.64e7);
    if ((await bump(env, `rl:${ip}:${hour}`, 3600)) > HOURLY_LIMIT) {
      return json({ error: "rate_limited" }, 429, headers);
    }
    if ((await bump(env, `cap:${day}`, 86400)) > parseInt(env.DAILY_CAP || DAILY_CAP, 10)) {
      return json({ error: "busy" }, 429, headers);
    }

    const result = await askWithFallback(env, messages);
    if (!result) return json({ error: "busy" }, 503, headers);

    const actions = result.calls.map(validAction).filter(Boolean).slice(0, 4);
    const arabic = /[\u0600-\u06FF]/.test(messages[messages.length - 1].content);
    const fallback = arabic
      ? "مقدرتش أكتب رد دلوقتي، بس تقدر تستخدم الأزرار دي أو تسأل تاني."
      : "I couldn't write an answer just now. Use the buttons below or ask again.";
    const reply = result.text || (actions.length ? fallback : "");
    if (!reply) return json({ error: "empty_reply" }, 502, headers);

    return json({ reply, actions }, 200, headers);
  },
};
