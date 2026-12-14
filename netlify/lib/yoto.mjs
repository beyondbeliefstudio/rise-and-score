// Shared helpers for sending Rise and Score episodes straight to a Yoto playlist.
// Secrets never live in the repo: the Yoto client ID is a Netlify environment
// variable (YOTO_CLIENT_ID) and the rotating refresh token lives in Netlify Blobs.
import { getStore } from "@netlify/blobs";
import config from "../../config.json" with { type: "json" };

export const FEED_TOKEN = config.feedToken;
export const SHOW_TITLE = config.showTitle;
export const CALLBACK_PATH = "/api/yoto/callback";
const LOGIN = "https://login.yotoplay.com";
const API = "https://api.yotoplay.com";
const SCOPES = "user:content:manage family:library:view offline_access";

// Strong consistency: the refresh token rotates on every use, so a stale read would
// replay an old token and Yoto would revoke the whole login.
export const store = () => getStore({ name: "yoto", consistency: "strong" });

export function siteBase() {
  return (process.env.URL || config.siteUrl).replace(/\/$/, "");
}

export function clientId() {
  const id = process.env.YOTO_CLIENT_ID;
  if (!id) throw new Error("YOTO_CLIENT_ID is not set in Netlify environment variables");
  return id;
}

const b64url = (buf) => Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export async function startLogin() {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
  await store().setJSON(`login-${state}`, { verifier, at: Date.now() });
  const url = new URL(`${LOGIN}/authorize`);
  url.search = new URLSearchParams({
    audience: API,
    scope: SCOPES,
    response_type: "code",
    client_id: clientId(),
    redirect_uri: siteBase() + CALLBACK_PATH,
    code_challenge: challenge,
    code_challenge_method: "S256",
    state,
  }).toString();
  return url.toString();
}

export async function finishLogin(code, state) {
  const s = store();
  const pending = await s.get(`login-${state}`, { type: "json" });
  if (!pending || Date.now() - pending.at > 15 * 60 * 1000) throw new Error("Login link expired. Start again.");
  await s.delete(`login-${state}`);
  const tokens = await tokenRequest({
    grant_type: "authorization_code",
    client_id: clientId(),
    code_verifier: pending.verifier,
    code,
    redirect_uri: siteBase() + CALLBACK_PATH,
  });
  if (!tokens.refresh_token) throw new Error("Yoto did not return a refresh token (offline_access missing?)");
  await saveTokens(s, tokens);
}

async function tokenRequest(body) {
  const res = await fetch(`${LOGIN}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Yoto token error ${res.status}: ${json.error_description || json.error || "unknown"}`);
  return json;
}

function jwtExp(token) {
  try { return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).exp * 1000; } catch { return 0; }
}

async function saveTokens(s, tokens) {
  if (tokens.refresh_token) await s.set("refresh-token", tokens.refresh_token);
  const exp = jwtExp(tokens.access_token) || Date.now() + (tokens.expires_in || 3600) * 1000;
  await s.setJSON("access-token", { token: tokens.access_token, exp });
}

// Reuse the access token until it is close to expiring, so the single-use refresh token
// is spent as rarely as possible, and save the new one before anything else happens.
export async function accessToken() {
  const s = store();
  const cached = await s.get("access-token", { type: "json" });
  if (cached?.token && cached.exp - Date.now() > 10 * 60 * 1000) return cached.token;
  const refresh = await s.get("refresh-token");
  if (!refresh) throw new Error("Not connected to Yoto yet. Open the connect link once.");
  let tokens;
  try {
    tokens = await tokenRequest({ grant_type: "refresh_token", client_id: clientId(), refresh_token: refresh });
  } catch (e) {
    // A rejected refresh token never comes back; clear it so the status page asks to reconnect.
    if (/token error 4\d\d/.test(e.message)) { await s.delete("refresh-token"); await s.delete("access-token"); }
    throw e;
  }
  await saveTokens(s, tokens);
  return tokens.access_token;
}

export async function api(token, path, opts = {}) {
  const res = await fetch(API + path, {
    ...opts,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json", ...(opts.headers || {}) },
  });
  const text = await res.text();
  let json = {};
  try { json = JSON.parse(text); } catch {}
  if (!res.ok) throw new Error(`Yoto ${opts.method || "GET"} ${path} failed ${res.status}: ${text.slice(0, 300)}`);
  return json;
}

// One step of the daily sync. Each call stays well under Netlify's 30 second limit:
//  1. a new episode is on the site -> upload its MP3 to Yoto and remember the upload
//  2. on a later call, once Yoto has finished converting it -> put it on the playlist
export async function syncStep() {
  const s = store();
  const state = (await s.get("state", { type: "json" })) || {};
  const base = siteBase();

  const metaRes = await fetch(`${base}/f/${FEED_TOKEN}/episodes.json`, { cache: "no-store" });
  if (!metaRes.ok) throw new Error(`Could not read episodes.json (${metaRes.status})`);
  const meta = await metaRes.json();
  const latest = Object.keys(meta).sort().pop();
  if (!latest) return { status: "no-episodes" };
  if (state.lastSynced === latest) return { status: "up-to-date", date: latest, cardId: state.cardId };
  if (!(await s.get("refresh-token"))) return { status: "not-connected" };

  const token = await accessToken();

  // Step 1: upload.
  if (!state.pending || state.pending.date !== latest || Date.now() - state.pending.at > 3 * 60 * 60 * 1000) {
    const { upload } = await api(token, "/media/transcode/audio/uploadUrl");
    if (!upload?.uploadUrl) throw new Error("Yoto gave no upload URL");
    const mp3 = await fetch(`${base}/f/${FEED_TOKEN}/episodes/${latest}.mp3`, { cache: "no-store" });
    if (!mp3.ok) throw new Error(`Could not fetch episode MP3 (${mp3.status})`);
    const bytes = new Uint8Array(await mp3.arrayBuffer());
    const put = await fetch(upload.uploadUrl, { method: "PUT", headers: { "Content-Type": "audio/mpeg" }, body: bytes });
    if (!put.ok) throw new Error(`Upload to Yoto failed ${put.status}`);
    state.pending = { date: latest, uploadId: upload.uploadId, at: Date.now() };
    await s.setJSON("state", state);
    return { status: "uploaded", date: latest };
  }

  // Step 2: wait for Yoto to convert it, then update the playlist.
  const res = await api(token, `/media/upload/${state.pending.uploadId}/transcoded?loudnorm=false`);
  const transcode = res.transcode;
  if (!transcode?.transcodedSha256) {
    // Include a short peek at Yoto's answer so a stuck conversion can be diagnosed.
    return { status: "converting", date: latest, uploadedAt: new Date(state.pending.at).toISOString(), yoto: JSON.stringify(res).slice(0, 600) };
  }
  const info = transcode.transcodedInfo || {};

  state.lastTrack = { date: latest, title: meta[latest], sha: transcode.transcodedSha256, info: transcode.transcodedInfo || {} };
  const saved = await savePlaylist(token, state, base);
  state.cardId = saved?.card?.cardId || state.cardId;
  state.lastSynced = latest;
  state.lastSyncedAt = new Date().toISOString();
  delete state.pending;
  await s.setJSON("state", state);
  return { status: "synced", date: latest, cardId: state.cardId };
}

// Uploads a PNG to Yoto once per day number and remembers its id.
async function dayIcon(token, state, base, date) {
  const day = Number(date.slice(8, 10));
  // Changing config.iconSet (after redrawing public/icons) makes every day re-upload once.
  const set = config.iconSet || "default";
  if (state.iconSet !== set) { state.icons = {}; state.iconSet = set; }
  state.icons = state.icons || {};
  if (state.icons[day]) return state.icons[day];
  try {
    const img = await fetch(`${base}/icons/day-${String(day).padStart(2, "0")}.png`);
    if (!img.ok) return null;
    const up = await api(token, `/media/displayIcons/user/me/upload?autoConvert=false&filename=rise-and-score-day-${day}`, {
      method: "POST",
      headers: { "Content-Type": "image/png" },
      body: new Uint8Array(await img.arrayBuffer()),
    });
    const id = up?.displayIcon?.mediaId;
    if (id) state.icons[day] = `yoto:#${id}`;
    return state.icons[day] || null;
  } catch (e) {
    console.error("day icon upload failed", e);
    return null; // an icon problem never blocks the episode
  }
}

// Writes the playlist from state.lastTrack: one track, today's title, cover and day-number icon.
async function savePlaylist(token, state, base) {
  const t = state.lastTrack;
  if (!state.coverUrl) {
    try {
      const img = await fetch(`${base}/f/${FEED_TOKEN}/cover.jpg`);
      if (img.ok) {
        const up = await api(token, "/media/coverImage/user/me/upload?autoconvert=true&coverType=default", {
          method: "POST",
          headers: { "Content-Type": "image/jpeg" },
          body: new Uint8Array(await img.arrayBuffer()),
        });
        state.coverUrl = up?.coverImage?.mediaUrl || null;
      }
    } catch (e) { console.error("cover upload failed", e); }
  }
  const icon = await dayIcon(token, state, base, t.date);
  const display = icon ? { display: { icon16x16: icon } } : {};

  const dayName = new Date(`${t.date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
  const title = `${dayName}: ${t.title}`;
  const info = t.info || {};
  const duration = Math.round(info.duration || 0);
  const fileSize = info.fileSize || 0;
  const body = {
    title: SHOW_TITLE,
    content: {
      chapters: [{
        key: "01",
        title,
        overlayLabel: String(Number(t.date.slice(8, 10))),
        ...display,
        tracks: [{
          key: "01",
          title,
          trackUrl: `yoto:#${t.sha}`,
          duration,
          fileSize,
          channels: info.channels || "mono",
          format: info.format || "mp3",
          type: "audio",
          overlayLabel: String(Number(t.date.slice(8, 10))),
          ...display,
        }],
      }],
    },
    metadata: {
      description: `${title}. ${config.showDescription}`,
      ...(state.coverUrl ? { cover: { imageL: state.coverUrl } } : {}),
      media: { duration, fileSize, readableFileSize: Math.round((fileSize / 1024 / 1024) * 10) / 10 },
    },
  };
  if (state.cardId) body.cardId = state.cardId;
  return api(token, "/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

// Re-saves today's playlist (title, cover, icon) without uploading the audio again.
export async function refreshPlaylist() {
  const s = store();
  const state = (await s.get("state", { type: "json" })) || {};
  if (!state.cardId) return { status: "nothing-to-refresh" };
  const token = await accessToken();
  if (!state.lastTrack && state.lastSynced) {
    // Playlists saved before lastTrack existed: read the current track back from Yoto.
    const got = await api(token, `/content/${state.cardId}`);
    const tr = got?.card?.content?.chapters?.[0]?.tracks?.[0];
    if (!tr?.trackUrl) return { status: "nothing-to-refresh" };
    const metaRes = await fetch(`${siteBase()}/f/${FEED_TOKEN}/episodes.json`, { cache: "no-store" });
    const meta = metaRes.ok ? await metaRes.json() : {};
    state.lastTrack = {
      date: state.lastSynced,
      title: meta[state.lastSynced] || tr.title,
      sha: tr.trackUrl.replace(/^yoto:#/, ""),
      info: { duration: tr.duration, fileSize: tr.fileSize, channels: tr.channels, format: tr.format },
    };
  }
  const saved = await savePlaylist(token, state, siteBase());
  state.cardId = saved?.card?.cardId || state.cardId;
  await s.setJSON("state", state);
  return { status: "refreshed", date: state.lastTrack.date, cardId: state.cardId, icon: state.icons?.[Number(state.lastTrack.date.slice(8, 10))] || null };
}

export async function recordResult(result) {
  await store().setJSON("last-run", { at: new Date().toISOString(), ...result });
}
