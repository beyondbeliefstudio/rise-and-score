// publish.mjs
// Adds a finished episode to the podcast feed the Yoto card listens to.
//
// Usage: node scripts/publish.mjs <final-episode.mp3> <YYYY-MM-DD> "<episode title>"
//
// - Re-encodes to a small mono MP3 (speech doesn't need more, and it keeps the repo small).
// - Keeps only the newest `keepEpisodes` files (config.json), deleting older ones.
// - Rewrites feed.xml with the newest `episodesInFeed` episodes.
// - If build-episode.mjs left a "<episode>-chapters" folder, publishes one file per segment
//   to episodes/<date>/ and lists them in chapters.json, so Yoto gets one chapter per segment.

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, statSync, copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const [src, date, title] = process.argv.slice(2);
if (!src || !/^\d{4}-\d{2}-\d{2}$/.test(date || "") || !title) {
  console.error('Usage: node scripts/publish.mjs <final.mp3> <YYYY-MM-DD> "<title>"');
  process.exit(1);
}

const config = JSON.parse(readFileSync("config.json", "utf8"));
const feedDir = join("public", "f", config.feedToken);
const epDir = join(feedDir, "episodes");
mkdirSync(epDir, { recursive: true });

const epFile = join(epDir, `${date}.mp3`);
// Show artwork: copied next to the feed for podcast apps and Yoto, and embedded in the MP3.
const cover = config.coverImage;
if (cover) copyFileSync(cover, join(feedDir, "cover.jpg"));
const coverArgs = cover
  ? ["-i", cover, "-map", "0:a", "-map", "1:v", "-c:v", "copy", "-id3v2_version", "3",
     "-metadata:s:v", "title=Album cover", "-metadata:s:v", "comment=Cover (front)"]
  : [];
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", src, ...coverArgs,
  "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k",
  "-metadata", `title=${title}`, "-metadata", `artist=${config.showTitle}`, "-metadata", `album=${config.showTitle}`,
  epFile], { stdio: "inherit" });

// Chapter files (one per segment), if the mixer made them.
const chapSrc = src.replace(/\.mp3$/, "") + "-chapters";
const chapPath = join(feedDir, "chapters.json");
let chapMeta = {};
try { chapMeta = JSON.parse(readFileSync(chapPath, "utf8")); } catch {}
if (existsSync(join(chapSrc, "chapters.json"))) {
  const list = JSON.parse(readFileSync(join(chapSrc, "chapters.json"), "utf8"));
  const dayDir = join(epDir, date);
  rmSync(dayDir, { recursive: true, force: true });
  mkdirSync(dayDir, { recursive: true });
  for (const c of list) {
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", join(chapSrc, c.file),
      "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k", "-metadata", `title=${c.segment}`, "-metadata", `album=${config.showTitle}`,
      join(dayDir, c.file)], { stdio: "inherit" });
  }
  chapMeta[date] = list.map((c) => ({ segment: c.segment, file: `${date}/${c.file}`, duration: c.duration }));
  console.log(`Published ${list.length} chapters`);
} else {
  delete chapMeta[date];
}

// Prune old episodes (and their chapter folders).
const episodes = readdirSync(epDir).filter((f) => /^\d{4}-\d{2}-\d{2}\.mp3$/.test(f)).sort().reverse();
for (const old of episodes.slice(config.keepEpisodes)) rmSync(join(epDir, old));
const kept = episodes.slice(0, config.keepEpisodes);
for (const d of readdirSync(epDir)) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(d) && !kept.includes(`${d}.mp3`)) rmSync(join(epDir, d), { recursive: true, force: true });
}
for (const d of Object.keys(chapMeta)) if (!kept.includes(`${d}.mp3`)) delete chapMeta[d];
writeFileSync(chapPath, JSON.stringify(chapMeta, null, 2) + "\n");

// Episode titles live in episodes.json next to the feed.
const metaPath = join(feedDir, "episodes.json");
let meta = {};
try { meta = JSON.parse(readFileSync(metaPath, "utf8")); } catch {}
meta[date] = title;
for (const d of Object.keys(meta)) if (!kept.includes(`${d}.mp3`)) delete meta[d];
writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const base = config.siteUrl.replace(/\/$/, "");
const feedUrl = `${base}/f/${config.feedToken}/feed.xml`;
const coverUrl = `${base}/f/${config.feedToken}/cover.jpg`;

const items = kept.slice(0, config.episodesInFeed).map((file) => {
  const d = file.replace(".mp3", "");
  const url = `${base}/f/${config.feedToken}/episodes/${file}`;
  const bytes = statSync(join(epDir, file)).size;
  const secs = Math.round(parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(epDir, file)]).toString()));
  const pub = new Date(`${d}T10:00:00Z`).toUTCString();
  return `    <item>
      <title>${esc(meta[d] || `Rise and Score: ${d}`)}</title>
      <guid isPermaLink="false">rise-and-score-${d}</guid>
      <pubDate>${pub}</pubDate>
      <enclosure url="${esc(url)}" length="${bytes}" type="audio/mpeg"/>
      <itunes:duration>${secs}</itunes:duration>${cover ? `
      <itunes:image href="${esc(coverUrl)}"/>` : ""}
    </item>`;
});

const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(config.showTitle)}</title>
    <link>${esc(base)}</link>
    <atom:link href="${esc(feedUrl)}" rel="self" type="application/rss+xml"/>
    <description>${esc(config.showDescription)}</description>
    <language>en-us</language>
    <itunes:block>Yes</itunes:block>
    <itunes:explicit>false</itunes:explicit>${cover ? `
    <itunes:image href="${esc(coverUrl)}"/>
    <image><url>${esc(coverUrl)}</url><title>${esc(config.showTitle)}</title><link>${esc(base)}</link></image>` : ""}
${items.join("\n")}
  </channel>
</rss>
`;
writeFileSync(join(feedDir, "feed.xml"), feed);
console.log(`Published ${date}. Feed: ${feedUrl}`);
