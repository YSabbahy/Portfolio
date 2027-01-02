import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

// A walkthrough of worker/src/index.js. Nothing here calls the Worker, so it
// never uses up a visitor's message limit. Keep it in step with that file.
const STEPS = [
  { title: "Check the origin", text: "Requests from any origin that is not on the list get a 403." },
  { title: "Clean the messages", text: "Keep the last 12 turns and cut each visitor message to 600 characters." },
  { title: "Look for a fixed answer", text: "Common questions are answered from a file. No model, no limit used." },
  { title: "Take a slot", text: "One Durable Object checks 25 per hour per IP and 100 per day." },
  { title: "Ask a model", text: "Gemini first, then Groq, then Workers AI if one fails." },
  { title: "Filter the actions", text: "Only known projects, sections and links become buttons." },
];

// stop: index of the step where the request ends.
const SCENARIOS = [
  { label: "A common question", stop: 2, outcome: "200: the written answer is returned." },
  { label: "A new question", stop: 5, outcome: "200: the reply and its buttons are returned." },
  { label: "Another website", stop: 0, outcome: "403: origin not allowed." },
  { label: "26th message this hour", stop: 3, outcome: "429: rate limited, so no model is called." },
];

const LIMITER = `take(ip, dailyCap, now = Date.now()) {
  // ...read the stored counters for this hour and day
  if (used >= HOURLY_LIMIT) return "rate_limited";
  if (total >= dailyCap) return "busy";
  this.kv.put("state", { /* both counters + 1 */ });
  return "ok";
}`;

export default function UnderTheHood() {
  const [active, setActive] = useState(0);
  const scenario = SCENARIOS[active];

  useEffect(() => {
    document.title = "Under the hood — Youssef Sabbahy";
    return () => {
      document.title = "Youssef Sabbahy — Front-end Developer";
    };
  }, []);

  return (
    <article className="px-6 md:px-16 max-w-4xl mx-auto relative z-10 pt-40 pb-24">
      <Link to="/" className="text-sm text-gray-400 hover:text-white font-mono">← Home</Link>
      <h1 className="font-display text-4xl sm:text-6xl font-bold text-white mt-6">Under the hood</h1>
      <p className="text-lg text-gray-400 mt-4 max-w-2xl leading-relaxed">
        An interactive request trace of the standalone Cloudflare Worker API architecture — pick a
        scenario below to see where each request stops and why. The live chat stays instant and
        preset-driven, so this simulator makes no network calls.
      </p>

      <div className="flex flex-wrap gap-3 mt-8" role="group" aria-label="Request type">
        {SCENARIOS.map((s, i) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`px-5 py-2.5 rounded-full text-sm border border-white/10 ${
              i === active ? "bg-red-600 text-white" : "text-gray-300"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <ol className="mt-10">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            className="cs-section"
            style={{ paddingBlock: 18, opacity: i > scenario.stop ? 0.35 : 1 }}
          >
            <h2 className="journey-title">
              {i + 1}. {step.title}
              {i > scenario.stop && <span className="sr-only"> (not reached)</span>}
            </h2>
            <p className="journey-desc">{step.text}</p>
            {i === scenario.stop && (
              <p className="text-white font-mono text-sm mt-2" role="status">{scenario.outcome}</p>
            )}
          </li>
        ))}
      </ol>

      <div className="cs-section mt-10">
        <h2 className="cs-heading">Why the limit holds under load</h2>
        <p className="cs-paragraph">
          There is no await between reading the counters and writing them, so a second request
          cannot run in the middle.
        </p>
        <pre className="mt-4 text-sm text-gray-300 font-mono" style={{ overflowX: "auto" }}><code>{LIMITER}</code></pre>
        <p className="mt-6">
          <Link to="/project/assistant-worker" className="text-red-400">Read the Worker case study</Link>
        </p>
      </div>
    </article>
  );
}
