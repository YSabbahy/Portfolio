import { buildSystemPrompt, LINK_TARGETS, PROJECT_IDS, SECTIONS, TOOLS } from './prompt.js';

const MAX_MESSAGES = 12; // last N turns kept
const MAX_CHARS = 600; // per visitor message
const HOURLY_LIMIT = 80; // messages per IP per hour
const DAILY_CAP = 100; // total messages per day (protects your API budget)

const DEFAULT_ORIGINS = [
  'https://ysabbahy.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
];

// Fallback counters when no KV namespace is bound (per-isolate, best effort).
const memory = new Map();

function allowedOrigins(env) {
  return env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(',').map(s => s.trim()) : DEFAULT_ORIGINS;
}

function cors(origin, env) {
  const ok = origin && allowedOrigins(env).includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : allowedOrigins(env)[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

async function bump(env, key, ttl) {
  if (env.RATE_KV) {
    const current = parseInt((await env.RATE_KV.get(key)) || '0', 10) + 1;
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
    .filter(
      m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'
    )
    .map(m => ({
      role: m.role,
      content: m.content.trim().slice(0, m.role === 'user' ? MAX_CHARS : 1500),
    }))
    .filter(m => m.content.length > 0)
    .slice(-MAX_MESSAGES);
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return null;
  return msgs;
}

function validAction(block) {
  const i = block.input || {};
  switch (block.name) {
    case 'open_project':
      return PROJECT_IDS.includes(i.project_id)
        ? { name: block.name, input: { project_id: i.project_id } }
        : null;
    case 'navigate_to_section':
      return SECTIONS.includes(i.section)
        ? { name: block.name, input: { section: i.section } }
        : null;
    case 'open_link':
      return LINK_TARGETS.includes(i.target)
        ? { name: block.name, input: { target: i.target } }
        : null;
    case 'draft_contact_message':
      if (typeof i.subject !== 'string' || typeof i.body !== 'string') return null;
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
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: 1000, ...payload }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

function parse(data) {
  const msg = data.choices?.[0]?.message;
  const text = (msg ? msg.content : data.response) || '';
  const raw = (msg ? msg.tool_calls : data.tool_calls) || [];
  const calls = raw.map(c => {
    const fn = c.function || c;
    let input = fn.arguments;
    if (typeof input === 'string') {
      try {
        input = JSON.parse(input);
      } catch {
        input = {};
      }
    }
    return { name: fn.name, input };
  });
  const said = calls
    .map(c => c.input && c.input.reply)
    .find(r => typeof r === 'string' && r.trim());
  return { text: String(text || said || '').trim(), calls };
}

// Tried in order. A provider with no key (or no AI binding) is skipped.
async function askWithFallback(env, messages) {
  const payload = {
    messages: [{ role: 'system', content: buildSystemPrompt() }, ...messages],
    tools: TOOLS.map(t => ({
      type: 'function',
      function: {
        name: t.name,
        description: t.description,
        parameters: {
          ...t.input_schema,
          properties: {
            ...t.input_schema.properties,
            reply: {
              type: 'string',
              description:
                "Your full answer to every question in the last message, in the visitor's language.",
            },
          },
          required: [...t.input_schema.required, 'reply'],
        },
      },
    })),
  };
  const providers = [
    env.GEMINI_API_KEY && [
      'gemini',
      p =>
        openAICompatible(
          'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
          env.GEMINI_API_KEY,
          env.GEMINI_MODEL || 'gemini-3.8-flash',
          { ...p, reasoning_effort: 'low', max_tokens: 2000 }
        ),
    ],
    env.GROQ_API_KEY && [
      'groq',
      p =>
        openAICompatible(
          'https://api.groq.com/openai/v1/chat/completions',
          env.GROQ_API_KEY,
          env.GROQ_MODEL || 'openai/gpt-oss-20b',
          p
        ),
    ],
    env.AI && [
      'workers-ai',
      p =>
        env.AI.run(env.CF_MODEL || '@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
          ...p,
          max_tokens: 600,
        }),
    ],
  ].filter(Boolean);

  const textOnly = [
    {
      role: 'system',
      content:
        payload.messages[0].content.replace(/^3\. Offer actions.*$/m, '') +
        ' No tools are available for this reply. Answer the last message in plain text.',
    },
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
      console.log(name + ' returned no text');
    } catch (err) {
      console.log(name + ' failed: ' + err.message);
    }
  }
  return calls.length ? { text: '', calls } : null;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = cors(origin, env);

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, headers);
    if (!origin || !allowedOrigins(env).includes(origin))
      return json({ error: 'Origin not allowed' }, 403, headers);
    if (!env.GEMINI_API_KEY && !env.GROQ_API_KEY && !env.AI)
      return json({ error: 'Assistant is not configured' }, 500, headers);

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Invalid JSON' }, 400, headers);
    }
    const messages = cleanMessages(body && body.messages);
    if (!messages) return json({ error: 'Invalid messages' }, 400, headers);

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const hour = Math.floor(Date.now() / 3.6e6);
    const day = Math.floor(Date.now() / 8.64e7);
    if ((await bump(env, `rl:${ip}:${hour}`, 3600)) > HOURLY_LIMIT) {
      return json({ error: 'rate_limited' }, 429, headers);
    }
    if ((await bump(env, `cap:${day}`, 86400)) > parseInt(env.DAILY_CAP || DAILY_CAP, 10)) {
      return json({ error: 'busy' }, 429, headers);
    }

    const result = await askWithFallback(env, messages);
    if (!result) return json({ error: 'busy' }, 503, headers);

    // Some models write a tool call as text. Turn it into a button and remove it.
    for (const m of result.text.matchAll(/functions\.(\w+)\((\{.*?\})\)/g)) {
      try {
        const input = JSON.parse(m[2]);
        if (!result.calls.some(c => c.name === m[1])) result.calls.push({ name: m[1], input });
      } catch {}
    }
    result.text = result.text
      .replace(/\[[^\]\n]*\]\(\s*(?:commentary|functions)[^\n]*\)/g, '')
      .replace(/^\s*\[Open [^\]\n]*\]\s*$/gm, '')
      .trim();

    result.text = result.text.replace(/<Open [^>\n]*>/g, '').trim();
    const actions = result.calls.map(validAction).filter(Boolean).slice(0, 4);
    const TEXTS = {
      open_project: [
        'Here is the project. Open its case study or live demo below.',
        'ده المشروع، تقدر تفتح تفاصيله أو الديمو من الأزرار تحت.',
      ],
      navigate_to_section: [
        'You can find that in this section of the portfolio.',
        'هتلاقي ده في القسم ده من الموقع.',
      ],
      open_link: ['You can use the link below.', 'تقدر تستخدم اللينك اللي تحت.'],
      draft_contact_message: [
        'I drafted a message to Youssef. Review it, then send it.',
        'جهزتلك رسالة ليوسف، راجعها وبعدين ابعتها.',
      ],
    };
    const ar = /[\u0600-\u06FF]/.test(messages[messages.length - 1].content) ? 1 : 0;
    const ABOUT = {
      racecore: [
        'RaceCore is a React storefront demo for superbikes and racing gear, with catalog, search, cart and checkout, all client-side.',
        'RaceCore متجر تجريبي بـ React للسوبر بايكس ومعدات السباق، فيه كتالوج وبحث وسلة و checkout، وكله من غير backend.',
      ],
      'kemet-protocol': [
        'Kemet Protocol is an interactive sci-fi archive about ancient Egyptian history, with sound and animations, built with plain CSS and JavaScript.',
        'Kemet Protocol أرشيف تفاعلي بستايل sci-fi عن تاريخ مصر القديمة، فيه صوت وأنيميشن، ومعمول بـ CSS و JavaScript من غير framework.',
      ],
      essence: [
        'Essence is a luxury fragrance store built with HTML and CSS, with a catalog, dark mode, cart and checkout pages (front-end only).',
        'Essence متجر عطور فاخرة معمول بـ HTML و CSS، فيه كتالوج و dark mode وسلة و checkout، front-end بس.',
      ],
      orbitax: [
        'OrbitaX is a space-tourism landing page styled with Tailwind CSS, with pricing tiers, crew profiles and a mission timeline.',
        'OrbitaX صفحة هبوط لسياحة الفضاء معمولة بـ Tailwind CSS، فيها باقات أسعار وطاقم الرحلة و timeline للمهمة.',
      ],
    };
    const project = actions.find(a => a.name === 'open_project');
    const reply =
      result.text ||
      (project
        ? ABOUT[project.input.project_id][ar]
        : actions.length
          ? TEXTS[actions[0].name][ar]
          : '');
    if (!reply) return json({ error: 'empty_reply' }, 502, headers);

    return json({ reply, actions }, 200, headers);
  },
};
