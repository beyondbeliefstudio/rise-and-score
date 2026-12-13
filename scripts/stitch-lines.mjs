// stitch-lines.mjs
// Joins one MP3 per script line into a single raw episode with a short, even pause between lines.
//
// Usage: node scripts/stitch-lines.mjs <manifest.json> <out.mp3> [--gap 0.22]
//
// manifest.json is an array in script order. Each entry is one of:
//   { "file": "work/lines/01.mp3" }                         a single voice line
//   { "files": ["work/lines/34-chris.mp3", "work/lines/34-biscuit.mp3"] }   voices layered together
//   { "pause": 1.5 }                                         extra silence, in seconds

import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

const [manifestPath, out] = process.argv.slice(2);
const gi = process.argv.indexOf("--gap");
const gap = gi > 0 ? parseFloat(process.argv[gi + 1]) : 0.22;

if (!manifestPath || !out) {
  console.error("Usage: node scripts/stitch-lines.mjs <manifest.json> <out.mp3> [--gap 0.22]");
  process.exit(1);
}

const entries = JSON.parse(readFileSync(manifestPath, "utf8"));
const inputs = [];
const filters = [];
const labels = [];
const trim =
  "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03," +
  "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse";
const fmt = "aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo";

entries.forEach((e, i) => {
  if (typeof e.pause === "number") {
    filters.push(`anullsrc=r=44100:cl=stereo,atrim=0:${e.pause},${fmt}[e${i}];`);
  } else {
    const files = e.files || [e.file];
    for (const f of files) {
      if (!f || !existsSync(f)) {
        console.error(`Missing line audio for entry ${i}: ${f}`);
        process.exit(1);
      }
    }
    const idx = files.map((f) => {
      inputs.push("-i", f);
      return inputs.length / 2 - 1;
    });
    if (idx.length === 1) {
      filters.push(`[${idx[0]}:a]${fmt},${trim},apad=pad_dur=${gap}[e${i}];`);
    } else {
      const parts = idx.map((n, k) => `[${n}:a]${fmt},${trim}[e${i}v${k}];`).join("");
      const mix = idx.map((_, k) => `[e${i}v${k}]`).join("") + `amix=inputs=${idx.length}:duration=longest:normalize=0,volume=0.8,apad=pad_dur=${gap}[e${i}];`;
      filters.push(parts + mix);
    }
  }
  labels.push(`[e${i}]`);
});

const graph = filters.join("") + labels.join("") + `concat=n=${entries.length}:v=0:a=1[out]`;
execFileSync(
  "ffmpeg",
  ["-hide_banner", "-loglevel", "error", "-y", ...inputs, "-filter_complex", graph, "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", out],
  { stdio: "inherit" }
);
console.log(`Stitched ${entries.length} entries into ${out}`);
