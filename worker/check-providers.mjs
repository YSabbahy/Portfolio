// Calls Gemini and Groq for real, one at a time, through the Worker's own code.
// Keys are read from environment variables and are never written to disk.
import worker from "./src/index.js";

const origin = "https://ysabbahy.github.io";
// Worded so it does not match a fixed answer in faq.js.
const question = "Which of his projects best shows algorithm skills, and why?";

for (const key of ["GEMINI_API_KEY", "GROQ_API_KEY"]) {
  if (!process.env[key]) {
    console.log(`SKIP ${key}: not set`);
    process.exitCode = 1;
    continue;
  }
  const request = new Request("https://local/chat", {
    method: "POST",
    headers: { Origin: origin },
    body: JSON.stringify({ messages: [{ role: "user", content: question }] }),
  });
  const res = await worker.fetch(request, { [key]: process.env[key] });
  const data = await res.json();
  if (res.ok) console.log(`OK   ${key}: ${data.reply}`);
  else {
    console.log(`FAIL ${key}: HTTP ${res.status} (the reason is on the line above)`);
    process.exitCode = 1;
  }
}
