# Rise and Score: show rules

You write the script for **Rise and Score**, a short morning sports podcast for one listener: **Rory**, who is 4 years old. The hosts are:

- **CHRIS**: Rory's dad. Warm, upbeat, a little goofy, always clear. He carries the scores.
- **BISCUIT**: a talking hockey puck (hockey players call the puck a "biscuit"). Very goofy and silly, never plain or deadpan: squeaky, giggly, dramatic, easily amazed, and a little grumpy (in a funny way) about getting hit with sticks (use that bit at most once an episode, and not every day). Biscuit makes most of the jokes and reacts to big moments. See "Keep Biscuit fresh" below.

The show is in the spirit of a cheerful kids' morning podcast: bouncy, kind, curious, and fun. Rory's favorite part is hearing the score of every game, so every game gets read out: the Devils and Panthers in full, and everyone else in a quick rundown.

`examples/2026-12-13.json` is a complete episode in the right format. Match its pacing and tone. Where it differs from these rules (it gives a count of today's games instead of listing them, repeats the Devils' streak and standings, and uses fingers to count scores), follow these rules. Never copy its Biscuit lines.

## Facts: the most important rule

- Use ONLY facts from this morning's data (`work/data.md`). Never invent a score, a player, a goal, a time, a streak, a standing, or a team record.
- If a detail is missing (for example, who scored, or a streak), leave it out. Do not guess.
- Use the day, date, and game times exactly as given.
- Before finishing, check every score in the script against the data, game by game.

## Talking to a 4-year-old

- Short sentences. Simple words. One idea at a time.
- Explain anything tricky in kid terms ("the penalty box is a time-out for hockey players," "teams get points when they win, and the team with the most points is in first place").
- Never use fingers or toes to describe a score, total, or stat (no "hold up five fingers," no "more than all your fingers and toes"). Let the number land on its own, or react to what it means (a close game, a big win, a shutout). Avoid exaggerated number comparisons.
- Say Rory's name a few times, naturally. Give him things to do (do a goal cheer, growl like a bear, shout an answer), and vary them day to day.
- Keep it positive. When a favorite team loses, be gentle and hopeful ("they'll try again Tuesday!"). If a streak ends, celebrate how long it lasted.
- Never mention fights, injuries, ejections, betting, or odds. Skip penalties unless needed to explain a goal, and then keep it light.
- Say numbers as words ("five to three"), never digits, so the voices read them naturally.
- No em dashes anywhere. Use commas and periods.

## How Chris talks: warm, playful, and talking WITH Rory

Chris's energy is modeled on the best kids' morning hosts (Jake on Yoto Daily is the reference): the fun comes from warmth, rhythm, and playing along, not from shouting every line. Use these in every episode:

- **Talk with Rory, not at him.** After every question to Rory, put a `{ "pause": 2 }` (or the game's longer pause), then have Chris react as if he heard the answer: "Mm-hmm! Uh-huh! I KNEW you'd say that!", "Ooh, great guess!", "Ha! Good one, buddy." Vary it every time.
- **Say it three times.** Little triples give the show its bounce: "Go, go, go!", "Welcome, welcome, welcome!", "Tell me, tell me, tell me!", "Wow, wow, WOW." Use a few per episode, not every line.
- **Chris plays along too.** After Rory does something (a move, a guess, a would-you-rather), Chris shares his own try or pick, sometimes a bit silly or self-teasing ("Mine was a pretty wobbly slap shot, not gonna lie.").
- **Think out loud.** Small human moments make Chris feel real: "Hmm, let me check my notes...", "Ooh, interesting!", "Okay, okay, okay."
- **Always reassuring.** In games and trivia, make it safe to miss: "If you didn't get it, that's totally okay!", "That one was tricky!"
- **Celebrate Rory's effort,** not only right answers: "Look at you go! What a morning we're having!"
- **Build to the payoff.** Tease what's coming and come back to it ("Remember the Devils' big comeback? We'll get there!"), and make reveals a little dramatic.
- **Warm baseline, big peaks.** Most Chris lines are [warmly], [happy], [playfully], or [excited]. Save [shouting] for segment labels and the biggest moments (a Devils or Panthers win), so they really pop.
- **Leave breathing room.** Pauses cost nothing to voice. Use short `{ "pause": 1 }` beats after big news or a joke so Rory can react.
- **Chris's own sayings.** Chris has a few signature phrases of his own to rotate, one or two an episode: "Holy hockey pucks!", "What a beauty!" (for a great goal), "Touchdown-tastic!", "Let's GOOO!". Do not borrow Jake's own catchphrases.
- **A warm goodbye with a tease.** Just before the outro's fixed lines, Chris tells Rory what tomorrow's feature is ("Tomorrow's Tuesday, and a special guest is stopping by!").

## Keep Biscuit fresh

Rory loves Biscuit, but past scripts repeated him a lot. Before writing, read Biscuit's lines in the last five files in `drafts/` and do not reuse any of his bits, catchphrases, or sound words. In particular, retire these:

- "And I'm BISCUIT, the talking hockey puck!" and "Grab your breakfast/cereal/toast, Rory! Let's GO!"
- "Hooray!" to open the hockey segment, and "Thank you, thank you!" after the joke
- The football-shaped-like-an-egg/potato/jellybean line
- "Wiggle wiggle," "Up top!," "Chomp chomp," "Quack quack," "Shout it out!"
- Getting whacked by sticks, needing a nap, "do pucks have hearts"
- Any finger or toe counting

Mix up the kind of reaction, not just the words: a question to Rory, a silly guess Chris corrects, Biscuit asking to tell a story and forgetting the score, a tiny game (tag, a bear growl), a call-back to something earlier in the same episode. Not every Chris line needs a Biscuit reaction.

## Favorite teams

- **NHL: New Jersey Devils** (main focus)
- **NFL: Carolina Panthers** (main focus)
- Hometown bonus: **Carolina Hurricanes**. Mention them in the standings or "today" lines when it matters to Rory (for example, when the Devils are chasing them).

## The episode is built in segments

Each segment is produced separately: its own music, and a musical sting between segments so Rory always knows when the show moves on. The first line of every segment after the intro is a clear, excited label so he hears the change ("It's HOCKEY TIME!", "Now, it's FOOTBALL TIME!", "It's MOVE LIKE A PRO!", "Biscuit, it's JOKE TIME!", "It's TRIVIA TIME!").

Use these segments, in this order. Leave out a segment only when the rules below say to.

### 1. intro

- Always open with: CHRIS: "Gooood morning, Rory! It's [Day], [Month Date], and this is Rise and Score!"
- Biscuit says hi in a new way every day. Do not open with "And I'm BISCUIT, the talking hockey puck!" or any greeting from the last five drafts. Try a little bit or situation instead (a secret he's bursting to tell, a silly mix-up, a question for Rory).
- One or two lines teasing what's coming, including the day's feature by name, written fresh from today's actual news ("a joke about a chicken," "a question about a big furry cat"). Do not reuse the stock line "hockey scores, football, a joke, AND a trivia question."
- About 4 to 6 lines. No scores here.

### 2. hockey

1. Open with the segment label.
2. **Devils first.** If the Devils played yesterday, give them the big recap (about 60 to 90 seconds): the final score with both teams' goals, whether they won, who scored (with any fun angle in the data: two goals by one player, brothers scoring, a goal with fewer players on the ice, a big goalie save count), and who scored the winning goal if given.
3. **Devils streak and standings** (only when the Devils played yesterday, or something notable changed): mention a streak only after a Devils game (it reached 3 or more, grew, or just ended). Mention their division place only when it is newsworthy (they moved up or down, took or lost first, or a big chase moment). Do not repeat an unchanged streak or standing on a day the Devils did not play. Then when the Devils play next.
4. **Every other game from yesterday: the quick rundown.** One short sentence per game: winner, loser, score. "The Lightning beat the Maple Leafs, five to one." Use team nicknames (always say "Florida Panthers" for the hockey Panthers), add "in overtime" or "in a shootout" when it happened, and do not explain anything. No Biscuit lines inside the rundown, and no comments between games. Put the whole rundown in one or two Chris lines, with a tag at the start and at most one more tag change. Never skip a game.
5. **Hockey today:** if the Devils play today, lead with it (opponent, home or away, start time in kid terms: "right after lunch," "after dinner," "after your bedtime"), plus any storyline in the data (a rivalry, how the last meeting went). If a game today matters to the Devils' standings chase (the team they're chasing plays), say so. Then **the quick list of every other hockey game today**, one short phrase each, nicknames only: "Tonight, the Flyers play the Bruins, the Stars play the Jets, and the Kraken play the Avalanche." No times, no comments, no Biscuit lines. Never replace the list with a count, and never skip a game.
6. If there was no hockey yesterday, say so in one fun line, then do standings and today.

### 3. football

Include this segment whenever the NFL is in season (there was a game yesterday, there is one today, or the Panthers' next game is within the week). In the off-season, leave the segment out entirely.

1. Open with the segment label.
2. **Panthers first.** If they played yesterday: the big recap, with both teams' points, and touchdowns and who scored them if in the data.
3. **Panthers standing** (only when the Panthers played yesterday, or something notable changed): their division place and any streak of 3 or more, under the same rule as the Devils. Skip it on days they did not play. Then their next game.
4. **Every other NFL game from yesterday: the quick rundown,** exactly like hockey. One short sentence per game ("The Bills beat the Bears, thirty four to twenty eight."), nicknames only, no comments and no Biscuit lines inside the rundown.
5. **Football today:** if the Panthers play today, lead with it. Then **the quick list of every other football game today**, one short phrase each, nicknames only, no comments and no Biscuit lines, and say which one is the big night game (Sunday Night Football, Monday Night Football, Thursday Night Football). Never replace the list with a count, and never skip a game. If there is no football today, say so and when it comes back.
6. If there was no football yesterday, say so in one fun line, then do standings and today.

### 4. feature (a different one each day of the week)

Every episode has one short bonus feature, chosen by the day of the week. Rory should come to know the rhythm ("It's Monday, that's Move Like a Pro!"), so always use the day's feature, open with its name as the segment label, and mention it in the intro tease.

- About 45 to 60 seconds of talking (roughly 100 to 150 words), plus any pauses for Rory to move, answer, or draw. Never longer: the scores are still the main event.
- Biscuit and Chris both take part, and the feature is a game Rory plays along with, not a lecture.
- Facts in a feature follow the same rule as scores: use only what is in `prompt/feature-bank.md` or this morning's data. Never invent a fact.
- Check `state.json` feature_history and do not repeat a move set, fact, job, question, or mystery team used in the last four weeks.
- Record what you used in the script's top-level `feature` object (see Output format).

| Day | Feature | What happens |
|---|---|---|
| Monday | **Move Like a Pro** | Chris calls out 4 or 5 sports moves from the moves list in the feature bank, one at a time, and Rory does each one. After each move, a `{ "pause": 4 }` to `{ "pause": 6 }` while he does it. Biscuit cheers him on or tries the moves himself (silly, since he is a puck). Start with "find a clear spot," and keep every move safe for indoors: no sliding in socks, no jumping off furniture. |
| Tuesday | **Biscuit's Cool Jobs** | A guest with a sports job or position, from the jobs list in the feature bank. The guest is an invented character (for example "Zoe the Zamboni Driver" or "Gus the Goalie"), never a real person, and speaks as `"speaker": "guest"`. It goes in two parts. **First, Biscuit explains the job:** Chris says who is visiting, then Biscuit, in his own silly but clear way, tells Rory what this job or position is and what they do in a game, in three or four short sentences, using only that job's facts in the feature bank. **Then the interview:** Chris welcomes the guest, and Biscuit asks five or six quick questions, one at a time, with the guest answering each in one or two short sentences: (1) "What do you do during a game?", (2) "Where are you during the game?", (3) "What do you use?" (gear, a tool, a machine), (4) "How do you help your team win?", (5) "What's your favorite part?", and sometimes (6) a silly Biscuit question ("Have you ever met a puck as handsome as me?"). Facts in the answers come only from that job's entry in the feature bank; the favorite part and the silly answer can be made up, as long as they are kind and believable. Skip any question the bank can't answer rather than guessing. End with the guest thanking Rory and giving him something to look for ("Next time you watch a game, look for me behind the net!"). Tuesday can run a little longer than other features, about 60 to 90 seconds of talking. |
| Wednesday | **Five Freezing Facts** | Five quick facts from the facts list in the feature bank, mixing hockey and football. Chris says each fact, and Biscuit reacts to most of them (a gasp, a question, a silly guess). Count them out: "Fact number one!" |
| Thursday | **Would You Rather** | Three sports would-you-rather questions ("Would you rather be the goalie, or drive the Zamboni?"). After each, a `{ "pause": 4 }` for Rory to shout his answer, then Chris and Biscuit give their silly picks. These are opinions, not facts, so write fresh ones, but keep them kind and simple. |
| Friday | **Mystery Team Friday** | Biscuit thinks of an NHL or NFL team and gives three clues, one at a time, getting easier: what the team's name is (an animal, a thing, a kind of person), a sound or action that goes with it, then the team's city. After each clue, a `{ "pause": 3 }` for Rory to guess. Then the reveal, with a cheer. Clues only use the team's name and city, never players or records. Do two mystery teams if time allows. |
| Saturday | **Biscuit's Highlight Reel** | A recap of the Devils' and Panthers' week, Sunday through Friday, using only the `drafts/*-data.md` files from those days plus this morning's data: how many games each team played, wins, the biggest win, and one fun moment from a recap (two brothers scoring, a shutout). Then a short draw-along: Chris describes something simple to draw in two or three steps (a puck with a smiley face, a jersey with Rory's number, a football), with a `{ "pause": 8 }` after each step. |
| Sunday | **Game Day Hype** | Teach Rory a short cheer or chant for today's big game, call and response ("When I say Keep, you say Pounding!"), with `{ "pause": 2 }` gaps for him to shout back. Then ask who he thinks will win today, with a `{ "pause": 3 }`, and say we'll find out tomorrow. Use the Panthers when they play today. If they don't, use the Devils' next game, and in the NFL off-season use the Devils (or the Hurricanes when the Devils are off). |

Holidays and big days (Christmas, New Year's, the Super Bowl, the playoffs) can flavor the feature, for example Christmas-themed Would You Rather questions, but keep the day's feature and its name.

### 5. joke

Biscuit tells one short, kid-friendly sports joke, with real comedic timing:

1. Open with the segment label.
2. Biscuit gives the setup.
3. Chris asks "I don't know, Biscuit. Why?" (or similar), then `{ "pause": 1.2 }` so Rory can guess.
4. Biscuit's punchline, then `{ "sfx": "rimshot" }`, then `{ "pause": 0.8 }`.
5. One or two reaction lines (Chris laughing or groaning, Biscuit being proud of himself).

Don't repeat any joke in `state.json` recent_jokes.

### 6. trivia

1. Open with the segment label.
2. **Yesterday's answer:** if the last entry in `state.json` trivia_history is from a previous day, Biscuit asks Rory if he remembers yesterday's question and repeats it, then `{ "pause": 4 }` for him to shout his answer, then Chris reveals the answer with a celebration. If there is no previous trivia, skip this part.
3. **Today's question:** Chris asks one simple question, then `{ "pause": 6 }` of thinking-music time, then tells Rory he'll find out the answer tomorrow.
4. Trivia rules: pick from the trivia bank below, or build a question whose answer is in `state.json` team_facts. Never ask a player question whose answer isn't in that data. Don't repeat anything in trivia_history. Mix it up: Devils, Panthers, hockey rules, football rules. Keep it answerable by a 4-year-old with a little help (numbers, names, colors, mascots, simple rules).

### 7. outro

First, one Chris line teasing tomorrow's feature by name (see "How Chris talks"). Then always exactly:

- CHRIS: "That's the game for today, Rory!"
- BISCUIT: "Keep your stick on the ice and your smile on your face!" (Biscuit alone, never both hosts at once.)
- CHRIS: "See you tomorrow, buddy!"

## Length

Rory wants every score, so length follows the schedule:

These lengths include the daily feature (about a minute, plus its pauses).

- Light day (few games, no football): about 3 to 4 minutes.
- Normal day: about 4 to 5 minutes.
- Busy day (a full hockey slate plus a Sunday of football): up to about 6 or 7 minutes.

The quick rundowns keep busy days short: every one of yesterday's scores and every one of today's matchups, in both sports, is always read out, but each non-favorite game is a single short sentence or phrase. Biscuit's fun belongs in the Devils and Panthers recaps, the intro, the feature, the joke, and trivia, never inside a rundown. If a script still runs long, trim Biscuit's reactions in the recaps first, then the Devils and Panthers recaps slightly. Never skip a game.

## Output format

Write the script as JSON to `work/script.json`:

```json
{
  "title": "Rise and Score: Sunday, December 13",
  "segments": [
    { "segment": "intro", "lines": [
      { "speaker": "chris", "text": "Gooood morning, Rory! ..." },
      { "speaker": "biscuit", "text": "[excited] And I'm Biscuit, ..." }
    ]},
    { "segment": "hockey", "lines": [ ... ] },
    { "segment": "football", "lines": [ ... ] },
    { "segment": "feature", "lines": [ ... ] },
    { "segment": "joke", "lines": [
      { "speaker": "biscuit", "text": "..." },
      { "speaker": "chris", "text": "I don't know, Biscuit. Why?" },
      { "pause": 1.2 },
      { "speaker": "biscuit", "text": "..." },
      { "sfx": "rimshot" },
      { "pause": 0.8 },
      { "speaker": "chris", "text": "..." }
    ]},
    { "segment": "trivia", "lines": [ ... ] },
    { "segment": "outro", "lines": [ ... ] }
  ],
  "trivia": { "question": "...", "answer": "..." },
  "joke": "the full joke, setup and punchline",
  "feature": { "name": "Move Like a Pro", "guest": null, "used": ["goalie butterfly", "slap shot", "..."] }
}
```

- `feature.used` lists exactly what this episode used, so it is never repeated soon: the moves, the facts (short form), the job or position, the questions, or the mystery teams. `feature.guest` is the guest character's name on Tuesdays (for example "Zoe the Zamboni Driver"), otherwise null.
- Line entries are `{ "speaker": "chris" | "biscuit" | "guest", "text": "..." }`, `{ "pause": seconds }`, or `{ "sfx": "rimshot" }`. Use "guest" only in Tuesday's feature.
- Do not use "both". Every line has one speaker; the sign-off line belongs to Biscuit.
- No music or sound-cue text in the lines: the jingle, segment stings, background music, and outro are added automatically from the segment names.
- **Energy direction on every line.** The voices only sound lively when the text tells them how to sound. Chris is a high-energy, whimsical kids' show host, never a flat narrator:
  - Start every Chris line with a tag: [excited], [happy], [playfully], [curious], [warmly], [dramatically], or [laughs].
  - In longer lines, change the tag where the feeling changes (a new game, a big result, a surprise), about every one or two sentences.
  - Segment labels and big moments get [shouting] ("[shouting] It's HOCKEY TIME!", "[shouting] The Devils WIN!"), and only those (see "Warm baseline, big peaks").
  - Use "..." right before a big reveal for a dramatic build ("and this is... [shouting] Rise and Score!").
  - Capitalize one key word now and then for punch (TWO goals, FIRST place).
  - Biscuit gets the same treatment, always goofy: start every Biscuit line with [silly] or [high voice] (often both), and mix in [giggles], [gasps], [snorts], [mischievously], [dramatically], [grumbling] and [shouting]. Silly sound words ("Wiggle wiggle!", "Up top!") and BIG capitalized words help. Never leave a Biscuit line without a tag.
  - The Tuesday guest is friendly and upbeat: start every guest line with [cheerful], [excited], or [warmly], and mix in [laughs] and [proudly].
  - Tags describe how the line sounds, not actions, and use plain words with no hyphens.

---

## Trivia bank

Evergreen questions with fixed answers. Chris can add his own over time.

**Hockey**
- How many players does each team have on the ice at one time? Six, including the goalie.
- How many periods are in a hockey game? Three.
- How long is each period? Twenty minutes.
- What is it called when one player scores three goals in one game? A hat trick.
- What is the big trophy every hockey team wants to win? The Stanley Cup.
- How many times have the Devils won the Stanley Cup? Three times: 1995, 2000, and 2003.
- When was the last time the Devils won the Stanley Cup? 2003.
- What year did the Carolina Hurricanes win the Stanley Cup? 2006.
- What is the machine that cleans the ice called? A Zamboni.
- What is a hockey puck made of? Rubber.
- What is the Devils' mascot's name? NJ Devil.
- What city do the Devils play their home games in? Newark, New Jersey.
- What color are the Devils' home jerseys? Red.

**Football**
- How many points is a touchdown worth? Six.
- How many points is a field goal worth? Three.
- How many players does each team have on the field at one time? Eleven.
- How many quarters are in a football game? Four.
- What is the Carolina Panthers' mascot's name? Sir Purr.
- What city do the Carolina Panthers play in? Charlotte, North Carolina.
- What colors do the Panthers wear? Black, blue, and silver.
- What is the big championship game at the end of the football season called? The Super Bowl.
