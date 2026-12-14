// build-episode.mjs
// Produces the finished episode from work/script.json and the voiced line files.
//
// Usage: node scripts/build-episode.mjs <script.json> <lines-dir> <out.mp3>
//
// Line audio naming in <lines-dir> (segment index and line index, both two digits, from 00):
//   03-07.mp3                       a single voice line
//   05-01-chris.mp3, 05-01-biscuit.mp3   a "both" line
// Pause and sfx entries need no files.
//
// Each segment gets its own background track (ducked under the voices, rising in pauses),
// a short music lead-in and tail, and a sting before it. config.json maps segments to assets.

import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [scriptPath, linesDir, out] = process.argv.slice(2);
if (!scriptPath || !linesDir || !out) {
  console.error("Usage: node scripts/build-episode.mjs <script.json> <lines-dir> <out.mp3>");
  process.exit(1);
}

const config = JSON.parse(readFileSync("config.json", "utf8"));
const mix = config.mix;
const script = JSON.parse(readFileSync(scriptPath, "utf8"));
const work = mkdtempSync(join(tmpdir(), "build-"));

const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
const dur = (f) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const FMT = "aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo";
const TRIM =
  "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03," +
  "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse";
const pad2 = (n) => String(n).padStart(2, "0");
const need = (f) => {
  if (!existsSync(f)) {
    console.error(`Missing file: ${f}`);
    process.exit(1);
  }
  return f;
};

// Measure a clip's loudness (LUFS). Works on short clips, unlike single-pass loudnorm.
function loudness(f) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const m = [...r.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  return m ? parseFloat(m[1]) : -20;
}

// Bring a music asset to a consistent loudness so stings and jingles never blast,
// and trim dead air from its end so the show keeps moving.
function leveled(src, name, lufs) {
  const trimmed = join(work, `${name}-trim.wav`);
  ff(["-i", need(src), "-af", `${FMT},areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.15,areverse`, trimmed]);
  const gain = Math.max(-20, Math.min(20, lufs - loudness(trimmed)));
  const dst = join(work, `${name}.wav`);
  ff(["-i", trimmed, "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.89`, dst]);
  return dst;
}

// Nudge each voice line toward a common loudness, keeping some of its natural energy:
// quiet lines come up and shouted lines come down, by at most mix.lineMaxGain dB.
function lineGain(f) {
  const g = mix.lineLufs - loudness(f);
  return Math.max(-mix.lineMaxGain, Math.min(mix.lineMaxGain, g)).toFixed(2);
}

// Voice track for one segment: lines trimmed and joined with an even gap.
function voiceTrack(segIdx, lines) {
  const inputs = [];
  const filters = [];
  const labels = [];
  lines.forEach((e, i) => {
    const id = `${pad2(segIdx)}-${pad2(i)}`;
    if (typeof e.pause === "number") {
      filters.push(`anullsrc=r=44100:cl=stereo,atrim=0:${e.pause},${FMT}[e${i}];`);
    } else if (e.sfx) {
      const f = leveled(config.sfx[e.sfx], `sfx-${segIdx}-${i}`, mix.sfxLufs);
      inputs.push("-i", f);
      const n = inputs.length / 2 - 1;
      filters.push(`[${n}:a]${FMT},apad=pad_dur=0.15[e${i}];`);
    } else if (e.speaker === "both") {
      const files = ["chris", "biscuit"].map((v) => need(join(linesDir, `${id}-${v}.mp3`)));
      const idx = files.map((f) => (inputs.push("-i", f), inputs.length / 2 - 1));
      filters.push(
        idx.map((n, k) => `[${n}:a]${FMT},${TRIM},volume=${lineGain(files[k])}dB[e${i}v${k}];`).join("") +
          `[e${i}v0][e${i}v1]amix=inputs=2:duration=longest:normalize=0,volume=0.8,apad=pad_dur=${mix.lineGap}[e${i}];`
      );
    } else {
      const f = need(join(linesDir, `${id}.mp3`));
      inputs.push("-i", f);
      const n = inputs.length / 2 - 1;
      filters.push(`[${n}:a]${FMT},${TRIM},volume=${lineGain(f)}dB,apad=pad_dur=${mix.lineGap}[e${i}];`);
    }
    labels.push(`[e${i}]`);
  });
  const dst = join(work, `voice-${pad2(segIdx)}.wav`);
  ff([...inputs, "-filter_complex", filters.join("") + labels.join("") + `concat=n=${lines.length}:v=0:a=1[out]`, "-map", "[out]", dst]);
  return dst;
}

// Put the segment's background track under its voice track.
function segmentMix(segIdx, voice, seg) {
  const lead = mix.musicLeadIn;
  const tail = mix.musicTail;
  const vlen = dur(voice);
  const total = lead + vlen + tail;
  const dst = join(work, `seg-${pad2(segIdx)}.wav`);
  if (!seg.bed) {
    ff(["-i", voice, "-af", `adelay=${Math.round(mix.quietLeadIn * 1000)}:all=1,apad=pad_dur=${mix.quietTail}`, dst]);
    return dst;
  }
  const vol = seg.bedVolume ?? mix.bedVolume;
  const filter =
    `[1:a]${FMT},volume=${vol},atrim=0:${total.toFixed(3)},` +
    `afade=t=in:d=0.4,afade=t=out:st=${(total - tail).toFixed(3)}:d=${tail}[bed];` +
    `[0:a]adelay=${Math.round(lead * 1000)}:all=1,apad=whole_dur=${total.toFixed(3)},asplit=2[v][key];` +
    `[bed][key]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=350[ducked];` +
    `[v][ducked]amix=inputs=2:duration=first:normalize=0[out]`;
  ff(["-i", voice, "-stream_loop", "-1", "-i", need(seg.bed), "-filter_complex", filter, "-map", "[out]", "-t", total.toFixed(3), dst]);
  return dst;
}

try {
  const pieces = [];
  const segCfg = config.segments;
  pieces.push(leveled(config.introJingle, "intro", mix.stingLufs));

  script.segments.forEach((s, i) => {
    const seg = segCfg[s.segment];
    if (!seg) throw new Error(`Unknown segment "${s.segment}" (add it to config.json segments)`);
    if (seg.sting) pieces.push(leveled(seg.sting, `sting-${pad2(i)}`, mix.stingLufs));
    const voice = voiceTrack(i, s.lines);
    pieces.push(segmentMix(i, voice, seg));
    console.log(`Built ${s.segment}: ${dur(voice).toFixed(1)}s of voice`);
  });

  pieces.push(leveled(config.outroJingle, "outro", mix.stingLufs));

  // Cue sheet, plus which pieces belong to which chapter (one chapter per segment):
  // the intro jingle opens the first chapter, each sting opens its own segment's chapter,
  // and the outro jingle closes the last one.
  let t = 0;
  const bounds = [];
  let pieceIdx = 0;
  const startOf = [];
  for (const p of pieces) {
    const d = dur(p);
    console.log(`  ${t.toFixed(1).padStart(6)}s  ${p.split("/").pop().replace(".wav", "")} (${d.toFixed(1)}s)`);
    startOf.push(t);
    t += d;
  }
  const total = t;
  // piece order: intro jingle, then per segment [sting?, mix], then outro jingle
  let k = 1;
  script.segments.forEach((s, i) => {
    const seg = segCfg[s.segment];
    bounds.push({ segment: s.segment, start: i === 0 ? 0 : startOf[k] });
    k += seg.sting ? 2 : 1;
  });

  const inputs = pieces.flatMap((p) => ["-i", p]);
  const graph = pieces.map((_, i) => `[${i}:a]${FMT}[p${i}];`).join("") + pieces.map((_, i) => `[p${i}]`).join("") + `concat=n=${pieces.length}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11[out]`;
  const master = join(work, "master.wav");
  ff([...inputs, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", master]);
  ff(["-i", master, "-c:a", "libmp3lame", "-b:a", "192k", out]);
  console.log(`\nSaved ${out} (${dur(out).toFixed(1)}s)`);

  // Chapter files, cut from the same mastered audio so levels match the full episode.
  const chapDir = out.replace(/\.mp3$/, "") + "-chapters";
  rmSync(chapDir, { recursive: true, force: true });
  mkdirSync(chapDir, { recursive: true });
  const chapters = bounds.map((b, i) => {
    const end = i + 1 < bounds.length ? bounds[i + 1].start : total;
    const file = `${pad2(i + 1)}-${b.segment}.mp3`;
    ff(["-ss", b.start.toFixed(3), "-t", (end - b.start).toFixed(3), "-i", master, "-c:a", "libmp3lame", "-b:a", "192k", join(chapDir, file)]);
    return { segment: b.segment, file, start: +b.start.toFixed(3), duration: +(end - b.start).toFixed(3) };
  });
  writeFileSync(join(chapDir, "chapters.json"), JSON.stringify(chapters, null, 2) + "\n");
  console.log(`Chapters: ${chapters.map((c) => `${c.segment} ${c.duration.toFixed(0)}s`).join(", ")}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
