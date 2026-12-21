# Rise and Score: daily runbook

Every morning runs in two parts:

- **Part A (scheduled, about 5:20am):** steps 1 to 3 plus "Send the script for approval". Stop there. Spend no ElevenLabs credits.
- **Part B (only after Chris approves, in the same conversation):** steps 4 to 7.

The scheduled task follows these steps. Edit this file (or `prompt/show-rules.md`) to change how the show is made; the scheduled task always reads the latest version from the repo.

All times are America/New_York. "Yesterday" means the calendar day before today in that time zone.

## 1. Set up

1. Attach the repo with push access (`add_repo`, owner `beyondbeliefstudio`, repo `rise-and-score`, access `push`), clone it, and work from its folder.
2. Read `config.json`, `state.json`, `prompt/show-rules.md`, and `prompt/feature-bank.md` in full. Note today's day of the week: it decides the daily feature.
3. Make a scratch folder `work/` (it is git-ignored).

## 2. Gather the facts

Collect, and save as `work/data.md` so the facts are written down before scripting:

- Every one of yesterday's final NHL scores (both teams and both goal totals for each game), and today's NHL schedule with local start times.
- Every one of yesterday's final NFL scores, if any (both teams and both point totals), and today's NFL schedule with local start times.
- If the New Jersey Devils played yesterday: the box score with scoring plays and goalie stats.
- If the Carolina Panthers played yesterday: the box score with scoring plays.
- NHL standings (Devils' division place, points, and the team in first) and NFL standings (Panthers' division place and record).
- The Devils' and Panthers' current win or loss streak, if you can confirm it from a reliable source. If you can't confirm a streak, leave it out.
- The next Devils game and next Panthers game.
- **Saturdays only (Biscuit's Highlight Reel):** a "This week" section listing every Devils and Panthers game from Sunday through Friday, with scores and one fun detail each, taken from those days' `drafts/*-data.md` files plus this morning's data. If a day's data file is missing, look that game up like any other score.

Use the sports data tool (scores, game_stats, standings) when it is available. Otherwise use web search, preferring nhl.com, nfl.com, and espn.com. Never fill a gap from memory.

## 3. Write the script

Follow `prompt/show-rules.md` exactly, using `work/data.md` and `state.json`. Write `work/script.json` in the segment format the rules describe, using `examples/2026-12-13.json` as the model for pacing and tone. Re-read every score, name, and time in the script against `work/data.md` before moving on.

## 3b. Send the script for approval (end of Part A)

1. Save the script to the repo as `drafts/YYYY-MM-DD.json` and `work/data.md` as `drafts/YYYY-MM-DD-data.md`, commit (`Draft YYYY-MM-DD`) and push, so approval works even if this workspace is reset.
2. Run `node scripts/print-script.mjs drafts/YYYY-MM-DD.json` and send its output to Chris with SendUserMessage, under one line with the headline (for example "Devils won 5 to 3, Panthers play at 1"). End with: "Reply **approve** to make the audio, or tell me what to change."
3. Send a push notification: "Today's Rise and Score script is ready for your OK."
4. Stop. Do not call any ElevenLabs tool until Chris approves in this conversation.

## Part B: after approval

- If Chris asks for changes, edit `drafts/YYYY-MM-DD.json` to match, keep every rule in `prompt/show-rules.md`, and re-check any changed fact against the data file. Make the audio straight away unless he asks to see the script again.
- If he says skip or no, make nothing and spend nothing.
- If this workspace was reset, attach and clone the repo again and use the files in `drafts/`.
- Copy `drafts/YYYY-MM-DD.json` to `work/script.json`, then continue with step 4.

## 4. Voice it

Use the ElevenLabs connector.

- Voice IDs and the model come from `config.json` (`voices.chris`, `voices.biscuit`, `ttsModel`). Tuesday's Cool Jobs guest lines (`"speaker": "guest"`) use `voices.guest`.
- For each spoken line, call `creative_generate_speech` with `generations_count: 1`. Pass the `flow_id` from the first call to every later call so the whole episode lives on one flow.
- A `"both"` line is generated twice, once per voice. Pause and sfx entries need no generation.
- Never call a generation a second time to retry a line that is still running. Wait, then read results with `creative_get_generations` (up to 4 IDs per call). Only regenerate a line if its generation actually failed, and only once.
- Download each finished line's `preview_url` with curl into `work/lines/`, named by segment index and line index within that segment, both two digits starting at 00: `SS-LL.mp3` (for example `01-04.mp3` is the fifth line of the hockey segment). A "both" line is `SS-LL-chris.mp3` and `SS-LL-biscuit.mp3`. Indexes count every entry in the segment's `lines` array, including pauses and sfx, so they match the script exactly.

## 5. Mix

`node scripts/build-episode.mjs work/script.json work/lines work/Rise-and-Score-YYYY-MM-DD.mp3`

This adds the intro jingle, each segment's sting and background music (set in `config.json` under `segments`), the joke rimshot, and the outro. It stops with a clear error if any line file is missing. It also cuts the finished episode into one file per segment in `work/Rise-and-Score-YYYY-MM-DD-chapters/` (intro, hockey, football, feature, joke, trivia, outro), which become separate chapters on Rory's Yoto card.

## 6. Publish and save state

1. `node scripts/publish.mjs work/Rise-and-Score-YYYY-MM-DD.mp3 YYYY-MM-DD "<script title>"` (it picks up the chapters folder automatically and publishes the chapter files too)
2. Update `state.json`: append `{ date, question, answer }` from the script's trivia to `trivia_history`, add the joke to the front of `recent_jokes` (keep the newest 30), and append `{ date, name, guest, used }` from the script's `feature` to `feature_history` (keep the newest 60).
3. Commit (`Episode YYYY-MM-DD`) and push to `main`. Netlify deploys the feed, and within about 20 minutes the Yoto uploader puts the new episode on the Rise and Score playlist.

## 7. Deliver

1. Send the finished MP3 to Chris with SendUserFile (status: proactive), with a one-line summary such as "Today's Rise and Score is ready: Devils won 5-3, Panthers play at 1."
2. Send a push notification that the episode is ready.

## If something goes wrong

- If the voices or mix fail, do not publish a partial episode. Send Chris the script and a one-line note on what failed.
- If sports data can't be confirmed, make a shorter episode with what is confirmed rather than guessing.
- If there were no NHL or NFL games yesterday and none today, still make a short episode with the trivia answer, a joke, and a new trivia question.
