# Rise and Score

Rory's private morning sports show, made fresh every day by a Claude scheduled task.

- `RUNBOOK.md`: the steps the daily run follows
- `prompt/show-rules.md`: how the show sounds (hosts, segments, trivia, length)
- `state.json`: trivia history, recent jokes, and team facts (safe to edit by hand)
- `config.json`: voices, site URL, and feed settings
- `assets/`: intro jingle, background track, outro
- `scripts/`: stitch lines, finish the mix, publish the feed
- `public/`: what Netlify serves, including the podcast feed the Yoto card follows

Netlify settings: no build command, publish directory `public`.
