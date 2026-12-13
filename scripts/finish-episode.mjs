// finish-episode.mjs
// Polishes a raw episode MP3:
//   1. Tightens every silent gap to a snappy length (default 0.28s).
//   2. Optionally adds an intro jingle, a quiet background track, and an outro.
//
// Usage:
//   node finish-episode.mjs raw-episode.mp3
//   node finish-episode.mjs raw-episode.mp3 --intro intro.mp3 --bed bed.mp3 --outro outro.mp3
//
// Options:
//   --gap 0.28        longest pause allowed between lines, in seconds
//   --bed-volume 0.10 background track loudness (0.05 = very quiet, 0.2 = noticeable)
//   --out file.mp3    output name (default: <input>-final.mp3)
//
// Needs ffmpeg installed (Mac: brew install ffmpeg). Node 18 or newer.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith("--") && !isOptionValue(a));
function isOptionValue(a) {
  const i = args.indexOf(a);
  return i > 0 && args[i - 1].startsWith("--");
}
function opt(name, fallback) {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
}

if (!input || !existsSync(input)) {
  console.error("Usage: node finish-episode.mjs <raw-episode.mp3> [--intro f] [--bed f] [--outro f] [--gap 0.28] [--bed-volume 0.10] [--out f]");
  process.exit(1);
}

const gap = parseFloat(opt("gap", "0.28"));
const bedVolume = parseFloat(opt("bed-volume", "0.10"));
const intro = opt("intro");
const bed = opt("bed");
const outro = opt("outro");
const out = opt("out", input.replace(/\.mp3$/i, "") + "-final.mp3");

for (const f of [intro, bed, outro]) {
  if (f && !existsSync(f)) {
    console.error(`File not found: ${f}`);
    process.exit(1);
  }
}

const ffmpeg = (a, opts = {}) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a], { stdio: "inherit", ...opts });
const duration = (f) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

const work = mkdtempSync(join(tmpdir(), "episode-"));
try {
  // Step 1: find silences longer than the allowed gap and trim them down.
  const detect = spawnSync("ffmpeg", ["-hide_banner", "-i", input, "-af", `silencedetect=noise=-40dB:d=${gap}`, "-f", "null", "-"], { encoding: "utf8" });
  const starts = [...detect.stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => parseFloat(m[1]));
  const ends = [...detect.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => parseFloat(m[1]));
  const total = duration(input);
  const half = gap / 2;

  const keep = [];
  let pos = 0;
  starts.forEach((s, i) => {
    if (ends[i] === undefined) return; // silence runs to the end; final trim handles it
    keep.push([pos, s + half]);
    pos = ends[i] - half;
  });
  keep.push([pos, total]);

  const trims = keep.map(([a, b], i) => `[0:a]atrim=${a.toFixed(3)}:${b.toFixed(3)},asetpts=PTS-STARTPTS[s${i}];`).join("");
  const concat = keep.map((_, i) => `[s${i}]`).join("") + `concat=n=${keep.length}:v=0:a=1[out]`;
  const voice = join(work, "voice.wav");
  ffmpeg(["-i", input, "-filter_complex", trims + concat, "-map", "[out]", "-ar", "44100", "-ac", "2", voice]);
  const before = total, after = duration(voice);
  console.log(`Tightened ${keep.length - 1} gaps: ${before.toFixed(1)}s -> ${after.toFixed(1)}s`);

  // Step 2: lay a quiet background track under the voice, ducking further while anyone talks.
  let body = voice;
  if (bed) {
    body = join(work, "body.wav");
    const len = after;
    const filter =
      `[1:a]aresample=44100,aformat=channel_layouts=stereo,volume=${bedVolume},` +
      `afade=t=in:d=1.5,afade=t=out:st=${Math.max(0, len - 2.5).toFixed(2)}:d=2.5,atrim=0:${len.toFixed(2)}[bedq];` +
      `[0:a]asplit=2[v][key];` +
      `[bedq][key]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=400[ducked];` +
      `[v][ducked]amix=inputs=2:duration=first:normalize=0[out]`;
    ffmpeg(["-i", voice, "-stream_loop", "-1", "-i", bed, "-filter_complex", filter, "-map", "[out]", "-t", len.toFixed(2), body]);
    console.log("Added background track");
  }

  // Step 3: stitch intro + body + outro, then level the loudness for consistent playback.
  const pieces = [intro, body, outro].filter(Boolean);
  const inputs = pieces.flatMap((p) => ["-i", p]);
  const norm = pieces.map((_, i) => `[${i}:a]aresample=44100,aformat=channel_layouts=stereo[p${i}];`).join("");
  const join_ = pieces.map((_, i) => `[p${i}]`).join("") + `concat=n=${pieces.length}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11[out]`;
  ffmpeg([...inputs, "-filter_complex", norm + join_, "-map", "[out]", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "192k", out]);
  if (intro) console.log("Added intro");
  if (outro) console.log("Added outro");
  console.log(`\nSaved ${out} (${duration(out).toFixed(1)}s)`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
