// Offline sanity tests for the Worker (no network, no API key needed).
import worker from "./src/index.js";
import assert from "node:assert/strict";

const env = { ANTHROPIC_API_KEY: "test-key" };
const ORIGIN = "https://ysabbahy.github.io";
const call = (body, origin = ORIGIN, ip = "1.1.1.1") =>
  worker.fetch(
    new Request("https://w.example/chat", {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": ip },
      body: JSON.stringify(body),
    }),
    env
  );

let upstreamBody;
globalThis.fetch = async (_url, init) => {
  upstreamBody = JSON.parse(init.body);
  return new Response(
    JSON.stringify({
      content: [
        { type: "text", text: "RaceCore is his React storefront." },
        { type: "tool_use", name: "open_project", input: { project_id: "racecore" } },
        { type: "tool_use", name: "open_link", input: { target: "https://evil.example" } }, // must be dropped
      ],
    }),
    { status: 200 }
  );
};

// happy path
let r = await call({ messages: [{ role: "user", content: "Show me his best e-commerce project" }] });
assert.equal(r.status, 200);
let j = await r.json();
assert.equal(j.actions.length, 1, "invalid action must be dropped");
assert.equal(j.actions[0].input.project_id, "racecore");
assert.ok(upstreamBody.system[0].text.includes("Youssef Sabbahy"));
assert.equal(upstreamBody.messages.at(-1).role, "user");

// origin blocked
r = await call({ messages: [{ role: "user", content: "hi" }] }, "https://evil.example");
assert.equal(r.status, 403);

// bad input
r = await call({ messages: [{ role: "assistant", content: "hi" }] });
assert.equal(r.status, 400);
r = await call({ messages: "nope" });
assert.equal(r.status, 400);

// long message is truncated, not forwarded whole
await call({ messages: [{ role: "user", content: "x".repeat(5000) }] });
assert.equal(upstreamBody.messages.at(-1).content.length, 600);

// rate limit per IP
let last;
for (let i = 0; i < 30; i++) last = await call({ messages: [{ role: "user", content: "hi" }] }, ORIGIN, "9.9.9.9");
assert.equal(last.status, 429);

console.log("worker tests passed");
