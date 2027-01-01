// Offline tests for the Worker (no network, no API key needed).
import worker from "./src/index.js";
import assert from "node:assert/strict";

const ORIGIN = "https://ysabbahy.github.io";
let message;
globalThis.fetch = async () => Response.json({ choices: [{ message }] });
const call = (content, origin = ORIGIN, ip = "1.1.1.1") =>
  worker.fetch(
    new Request("https://w.example/chat", {
      method: "POST",
      headers: { Origin: origin, "CF-Connecting-IP": ip },
      body: JSON.stringify({ messages: [{ role: "user", content }] }),
    }),
    { GROQ_API_KEY: "test", DAILY_CAP: "1000" }
  );
const tool = (name, input) => ({ tool_calls: [{ function: { name, arguments: JSON.stringify(input) } }] });

message = tool("open_project", { project_id: "racecore" });
let j = await (await call("best project?")).json();
assert.match(j.reply, /RaceCore/);
assert.equal(j.actions[0].name, "open_project");

message = tool("open_link", { target: "email", reply: "He uses React." });
j = await (await call("something else")).json();
assert.equal(j.reply, "He uses React.");

message = { content: 'Hello\n[Open](commentary:functions.open_link({"target":"email"}))\n<Open link to contact section>' };
j = await (await call("something else")).json();
assert.equal(j.reply, "Hello");
assert.equal(j.actions[0].input.target, "email");

assert.equal((await call("something else", "https://evil.example")).status, 403);
let last;
for (let i = 0; i < 26; i++) last = await call("something else", ORIGIN, "9.9.9.9");
assert.equal(last.status, 429);
// A burst of simultaneous requests must stop exactly at the hourly limit.
const burst = await Promise.all(Array.from({ length: 60 }, () => call("something else", ORIGIN, "7.7.7.7")));
assert.equal(burst.filter((r) => r.status === 200).length, 25);
console.log("worker tests passed");
