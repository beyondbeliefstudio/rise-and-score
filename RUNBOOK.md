# Rise and Score: daily runbook

The 5:30am scheduled task follows these steps every morning. Edit this file (or `prompt/show-rules.md`) to change how the show is made; the scheduled task always reads the latest version from the repo.

All times are America/New_York. "Yesterday" means the calendar day before today in that time zone.

## 1. Set up

1. Attach the repo with push access (`add_repo`, owner `beyondbeliefstudio`, repo `rise-and-score`, access `push`), clone it, and work from its folder.
2. Read `config.json`, `state.json`, and `prompt/show-rules.md` in full.
3. Make a scratch folder `work/` (it is git-ignored).

## 2. Gather the facts

Collect, and save as `work/data.md` so the facts are written down before scripting:

- Yesterday's final NHL scores, and today's NHL schedule with local start times.
- Yesterday's final NFL scores (if any), and today's NFL schedule with local start times.
- If the New Jersey Devils played yesterday: the box score with scoring plays and goalie stats.
- If the Carolina Panthers played yesterday: the box score with scoring plays.
- NHL standings (Devils' division place, points, and the team in first) and NFL standings (Panthers' division place and record).
- The Devils' and Panthers' current win or loss streak, if you can confirm it from a reliable source. If you can't confirm a streak, leave it out.
- The next Devils game and next Panthers game.

Use the sports data tool (scores, game_stats, standings) when it is available. Otherwise use web search, preferring nhl.com, nfl.com, and espn.com. Never fill a gap from memory.

## 3. Write the script

Follow `prompt/show-rules.md` exactly, using `work/data.md` and `state.json`. Write `work/script.json` in the format the rules describe. Re-read every score, name, and time in the script against `work/data.md` before moving on.

## 4. Voice it

Use the ElevenLabs connector.

- Voice IDs and the model come from `config.json` (`voices.chris`, `voices.biscuit`, `ttsModel`).
- For each line, call `creative_generate_speech` with `generations_count: 1`. Pass the `flow_id` from the first call to every later call so the whole episode lives on one flow.
- A `"both"` line is generated twice, once per voice.
- Never call a generation a second time to retry a line that is still running. Wait, then read results with `creative_get_generations` (up to 4 IDs per call). Only regenerate a line if its generation actually failed, and only once.
- Download each finished line's `preview_url` with curl to `work/lines/NN.mp3` (two digits, script order), or `NN-chris.mp3` and `NN-biscuit.mp3` for a "both" line.

## 5. Mix

1. Write `work/manifest.json` in script order: `{ "file": ... }` per line, `{ "files": [chris, biscuit] }` for "both", `{ "pause": seconds }` for pauses.
2. `node scripts/stitch-lines.mjs work/manifest.json work/raw.mp3`
3. `node scripts/finish-episode.mjs work/raw.mp3 --intro assets/intro.mp3 --bed assets/bed.mp3 --outro assets/outro.mp3 --bed-volume <config.bedVolume> --out work/Rise-and-Score-YYYY-MM-DD.mp3`

## 6. Publish and save state

1. `node scripts/publish.mjs work/Rise-and-Score-YYYY-MM-DD.mp3 YYYY-MM-DD "<script title>"`
2. Update `state.json`: append `{ date, question, answer }` from the script's trivia to `trivia_history`, and add the joke to the front of `recent_jokes` (keep the newest 30).
3. Commit (`Episode YYYY-MM-DD`) and push to `main`. Netlify deploys the feed, and the Yoto card picks up the new episode.

## 7. Deliver

1. Send the finished MP3 to Chris with SendUserFile (status: proactive), with a one-line summary such as "Today's Rise and Score is ready: Devils won 5-3, Panthers play at 1."
2. Send a push notification that the episode is ready.

## If something goes wrong

- If the voices or mix fail, do not publish a partial episode. Send Chris the script and a one-line note on what failed.
- If sports data can't be confirmed, make a shorter episode with what is confirmed rather than guessing.
- If there were no NHL or NFL games yesterday and none today, still make a short episode with the trivia answer, a joke, and a new trivia question.
