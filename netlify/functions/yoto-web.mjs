// The few pages a person uses: connect Yoto once, see status, and push a sync step by hand.
// They live under the same private token as the feed.
import { startLogin, finishLogin, syncStep, refreshPlaylist, recordResult, store, FEED_TOKEN, CALLBACK_PATH } from "../lib/yoto.mjs";

const page = (title, body) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{font:17px/1.5 system-ui,sans-serif;max-width:34rem;margin:3rem auto;padding:0 1.25rem;color:#14213d}h1{font-size:1.5rem}a.btn{display:inline-block;background:#14213d;color:#fff;padding:.75rem 1.25rem;border-radius:.5rem;text-decoration:none}pre{background:#f1f3f7;padding:1rem;border-radius:.5rem;white-space:pre-wrap}</style></head><body>${body}</body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } }
  );

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

export default async (req) => {
  const url = new URL(req.url);
  try {
    if (url.pathname === CALLBACK_PATH) {
      const err = url.searchParams.get("error_description") || url.searchParams.get("error");
      if (err) return page("Yoto", `<h1>Yoto said no</h1><p>${esc(err)}</p>`);
      await finishLogin(url.searchParams.get("code"), url.searchParams.get("state"));
      return page("Connected", `<h1>Yoto is connected</h1><p>Rise and Score will now upload each new episode to a Yoto playlist called <b>Rise and Score</b>.</p><p>You can close this page.</p>`);
    }

    // The repo is readable by others, so these pages also need a key that only lives in Netlify.
    const key = url.searchParams.get("key") || "";
    if (!process.env.YOTO_ADMIN_KEY || key !== process.env.YOTO_ADMIN_KEY) {
      return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
    }
    const k = `?key=${encodeURIComponent(key)}`;
    const action = url.pathname.split("/").pop();
    if (action === "connect") return Response.redirect(await startLogin(), 302);

    if (action === "refresh") {
      let result;
      try { result = await refreshPlaylist(); } catch (e) { result = { status: "error", error: String(e.message || e) }; }
      await recordResult(result);
      return page("Refresh", `<h1>Playlist refreshed</h1><pre>${esc(JSON.stringify(result, null, 2))}</pre>`);
    }

    if (action === "sync") {
      let result;
      try { result = await syncStep(); } catch (e) { result = { status: "error", error: String(e.message || e) }; }
      await recordResult(result);
      return page("Sync", `<h1>Sync step</h1><pre>${esc(JSON.stringify(result, null, 2))}</pre><p>Upload and playlist update happen in two steps a little apart. If it says "uploaded" or "converting", tap sync again in a minute.</p><p><a class="btn" href="/yoto/${FEED_TOKEN}/sync${k}">Sync again</a></p>`);
    }

    const s = store();
    const [state, last, connected] = await Promise.all([
      s.get("state", { type: "json" }),
      s.get("last-run", { type: "json" }),
      s.get("refresh-token").then(Boolean),
    ]);
    return page("Status", `<h1>Rise and Score to Yoto</h1>
<p>Connected to Yoto: <b>${connected ? "yes" : "no"}</b></p>
<pre>${esc(JSON.stringify({ lastSynced: state?.lastSynced, lastSyncedAt: state?.lastSyncedAt, playlistCardId: state?.cardId, lastRun: last }, null, 2))}</pre>
<p><a class="btn" href="/yoto/${FEED_TOKEN}/${connected ? "sync" : "connect"}${k}">${connected ? "Sync now" : "Connect Yoto"}</a></p>`);
  } catch (e) {
    return page("Error", `<h1>Something went wrong</h1><pre>${esc(e.message || e)}</pre>`);
  }
};

// Netlify reads this statically, so the paths are written out (token = config.json feedToken).
export const config = { path: ["/api/yoto/callback", "/yoto/yx7KDYz8mD7TnfIe/:action"] };
