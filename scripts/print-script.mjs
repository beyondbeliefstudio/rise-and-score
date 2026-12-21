// Turns a script JSON into easy-to-read text for approval, and estimates the voice cost.
// Usage: node scripts/print-script.mjs <script.json>
import { readFileSync } from "node:fs";

const script = JSON.parse(readFileSync(process.argv[2], "utf8"));
const names = { intro: "Intro", hockey: "Hockey", football: "Football", feature: script.feature?.name || "Feature", joke: "Joke", trivia: "Trivia", outro: "Outro" };
const clean = (t) => t.replace(/\[[^\]]*\]\s*/g, "").replace(/\s+/g, " ").trim();

let chars = 0;
const out = [`**${script.title || "Rise and Score"}**`, ""];
script.segments.forEach((seg, i) => {
  out.push(`**${i + 1}. ${names[seg.segment] || seg.segment}**`);
  for (const e of seg.lines) {
    if (e.pause != null) { out.push(`_(pause ${e.pause}s)_`); continue; }
    if (e.sfx) { out.push(`_(${e.sfx})_`); continue; }
    chars += e.text.length * (e.speaker === "both" ? 2 : 1);
    const who = e.speaker === "chris" ? "Chris" : e.speaker === "biscuit" ? "Biscuit"
      : e.speaker === "guest" ? (script.feature?.guest || "Guest") : "Both";
    out.push(`${who}: ${clean(e.text)}`);
  }
  out.push("");
});
out.push(`About ${chars.toLocaleString("en-US")} characters to voice (roughly ${Math.round(chars * 0.5).toLocaleString("en-US")} ElevenLabs credits).`);
console.log(out.join("\n"));
