# Rise and Score

Rory's private morning sports show, made fresh every day by a Claude scheduled task.

- `RUNBOOK.md`: the steps the daily run follows
- `prompt/show-rules.md`: how the show sounds (hosts, segments, daily features, trivia, length)
- `prompt/feature-bank.md`: moves, cool jobs, facts and clue rules for the daily feature (safe to edit by hand)
- `state.json`: trivia history, recent jokes, daily feature history, and team facts (safe to edit by hand)
- `config.json`: voices, site URL, and feed settings
- `assets/`: intro jingle, segment stings and background tracks, sound effects, outro
- `scripts/`: build the mixed episode, publish the feed
- `examples/`: a complete script in the current format
- `public/`: what Netlify serves, including the podcast feed the Yoto card follows

Netlify settings: no build command, publish directory `public`.

## Yoto upload

Each new episode is also uploaded straight to a Yoto playlist called "Rise and Score", so the MYO card plays a normal uploaded track instead of the podcast feed.

- Each episode is sent as one Yoto chapter per segment (from `chapters.json`), with icons from `public/icons/`: the day-of-month jersey for intro and outro, `seg-hockey`, `seg-football`, `seg-joke`, `seg-trivia` for those segments, and a per-day icon for the daily feature, whose chapter is named for the day: `seg-move` (Move Like a Pro), `seg-jobs` (Cool Jobs), `seg-facts` (Five Freezing Facts), `seg-wyr` (Would You Rather), `seg-mystery` (Mystery Team Friday), `seg-highlights` (Highlight Reel), `seg-hype` (Game Day Hype). `scripts/make-icons.py` draws them.
- `netlify/functions/yoto-sync.mjs` runs every 10 minutes. When `episodes.json` has a new date it uploads the MP3 to Yoto, then on a later run puts the converted track on the playlist (same playlist every day).
- `netlify/functions/yoto-web.mjs` serves the connect, status and manual sync pages at `/yoto/<feedToken>/connect|status|sync?key=<YOTO_ADMIN_KEY>`.
- Netlify environment variables: `YOTO_CLIENT_ID` (public client from the Yoto developer dashboard, callback `https://rise-and-score-xyz.netlify.app/api/yoto/callback`, scopes `user:content:manage`, `family:library:view`, `offline_access`) and `YOTO_ADMIN_KEY`.
- The rotating Yoto refresh token and sync state live in Netlify Blobs (store `yoto`), never in this repo.
