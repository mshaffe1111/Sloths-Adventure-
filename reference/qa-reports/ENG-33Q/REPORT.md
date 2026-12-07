# ENG-33Q: 3-3 playable by a new player (engine first, then 3-3's data)

Base ad36ad591 (release-0.10.7). Branch t-eng-33q. Builder: ENG-33Q (Opus 5.5, high). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke.
Every claim below is CHECKED (I ran it, log named) unless it says REPORTED.

## What changed (file:line on the final head)
Engine (commits af01e7b4, 4d6f1ee4, ef56bd19, 115442d6):
- `src/game/gait.ts`
  - `KEEP_IN` :93, `REMIND` / `remindsOn` :95, `GaitDef.remind` :195.
  - IT KEEPS TO HIM: `keeps()` :755, called at each step's lift in the `walk` case. Ahead of him on its script with none of its body in his view, it begins no step. It stands with its feet down and its head turned back, not listening, and walks on once 0.45 x its height of its body is back in view.
  - `outOfView` :749 (none of its body, from hind foot to head's reach, in his view): no miss, no stamp. A tell whose giant leaves his view lands no stamp (`case 'tell'` :617). A stop he comes up on gives the announce and the grace again before it listens.
  - THE SIGN: `hushOf` :766.
- `src/game/pieces/gaitPiece.ts`
  - `tellView` :201 tells EVERY giant what the engine's own view shows (`unseen`, `shown`). Before, only dark giants were told.
  - `hush()` :238 is the sign's one number, for the drawer and the bot.
  - Put-backs are counted per stretch and the line is said through `host.say` :403.
  - The sign is drawn over him on the front layer :444.
- `src/game/gaitDraw.ts`
  - `HUSH` / `drawHush` :478/:487: a snowflake in a dark disc over his head ("when it stops, we freeze"). It grows in on the announce, is whole through the stop, pulses slowly, and its ring goes orange-red on the tell and the stamp.
  - The kept pose: the head swings back to him, and forward again on the step it walks on.
- `src/game/stagePiece.types.ts`: `PieceHost.say`. `src/game/engine.ts:807`: say = the guide, as a must on every help setting (`WARN_LINE`).
- `src/game/direct/lay.ts`: `Say.warn`, a lesson he needs to pass.
- `src/game/realPlay.ts:169`: the camera runs on a stage with a giant, because hearing now depends on the view (the same as World 5's spiders).
- Tools:
  - `tools/inspect/firsttimer.ts`: `gaitLearn`, the new player. He holds on until the rule card has been on his screen, then reads only `piece.hush`. `noHush` is the plant. DotShadow now passes `warn`.
  - `tools/engine/hushshoot.mjs` (new): stills of a stage's giant from a follower's place, plus Dot's card.
  - `tools/engine/sayspage.mjs`: also requires every MUST a stage lays to reach the card.

3-3 data (commit 2bb04510):
- `src/game/direct/level33.ts`: `LINES_33.rule` "When it walks, we walk. When it stops, we freeze." It replaces the threads line at x 2150 as teach + warn (a must on every setting). Body 1 (both stretches), body 2 and body 3 carry `remind: LINES_33.rule`. The threads line has left 3-3.

## The proof
| Bar item | Result (counts line) | Log |
|---|---|---|
| Engine, red on base, green after (toy and piece) | gaitKeep.test.ts: 9/9 pass; on ad36ad591 9/9 fail (e.g. "10 steps began with the whole of it out of his view") | logs/gaitKeep-on-base-ad36ad591.txt |
| 1. The rule said: on the ledge, then after put-back 2, 5, 8 | gaitKeep 7 (piece) and 9 (toy row, real engine, each a must). gaitLearn holder test: the card is on screen at every due put-back, all 7 tiers x 2 views | logs/gaitLearn.txt |
| 1. On every setting (Normal Tips, Easy Help, both on Skip tips) | sayspage 3-3 all: "PASS: every story line the stage lays, and every must, came up on the card"; the rule ON THE CARD 0.0-0.1 s after it was said, on all four | logs/sayspage-3-3.txt |
| 2. He can see it | stills before/after (below); the bot reads only the sign | stills/ |
| 3. It never leaves him | gaitKeep 1, 2, 8; stills after/*-4a, *-4b | |
| 4. No hearing from off-screen | gaitKeep 3, 6, 8 | |
| 5. New player: every tier, both views, seeds 1-16 | "new player: 224 runs, 224 clean, 0 put-backs in all": shrine, 0 rescues, 0 harms, 0 stuck; he knew the rule from the ledge card (0 put-backs before) | logs/gaitLearn.txt |
| 5. Plant: no sign | every tier put back, 12 of 14 runs rescued | logs/gaitLearn.txt |
| 5. Old holder | the rule card is on his screen at each due put-back, all 14 runs | logs/gaitLearn.txt |
| 6. Lock | "lock: 101/102 stages unchanged; 3-3: gaits, proto.hints" against ad36ad591's own record, 16 layouts x both settings (exit 1 only because 3-3 moved; no --intended given) | logs/lock-check.txt |
| 6. realPlay's camera moves nothing else | it runs only where a stage has a giant: "RESULT stages with a walking giant: 3-3, of 204 builds (102 stages)" | logs/stages-with-a-giant.txt |
| 6. gaitBots, by-the-rule bots | gaitBots.test.ts 11/11 | logs/gaitBots.txt |
| 6. Every 3-3 and gait test file | gait*.test.ts + directLevel33.test.ts 151/151 (final in logs/gait-tests-and-directLevel33.txt) | |
| 6. tsc, generalitycheck | clean; "generality check: 26 literals, 26 known, PASS" | |
| Others my change can touch | tierBots.test.ts 9/9 (the bot's Dot now passes `warn`); drawcheck "PASS (1211 s)", 48 of 48 played, 3-3 upright and sideways passing; the whole unit suite (engine.ts and realPlay.ts are imported nearly everywhere) was STILL RUNNING at push: no failure so far except one known TODO (R-165.312); its result goes to the lead | logs/drawcheck.txt |

## Pictures (3-3 Normal, phone 390x844 and 844x390, 2x): `stills/before` (ad36ad591) and `stills/after`
- `hush-3-3-normal-{port,land}-1-walking`: no sign, before and after.
- `-2-announce`: the flake grows in as its head lifts. `-3-stopped-listening`: the flake is whole.
- `before/*-4a-out-of-his-view`: on base it walks out of his view and stops, listening.
- `after/*-4a`: it stands for him out of view. `after/*-4b-it-waits-for-him`: it waits with its hind foot at the screen's edge.
- `after/*-card`: Dot's rule card on the ledge.

## Polish check (my own look at the stills)
- The flake reads on the dark cave and on the lit floor, upright and sideways. It is not under the HUD or Dot's card.
- It is absent in every walking still and faint in the announce stills.

## Rough spots (named, not hidden)
1. A holder who runs past the giant's head is out of its hearing (rule 4). One holder run (MIDDLE Easy upright) got through 3-3 with 2 put-backs. The lead accepted this 1:38 PM: fairness first.
2. Upright, Dot (the hummingbird) flies right on top of Pokey under the sign: `after/hush-3-3-normal-port-3-stopped-listening.jpg` and `-port-2-announce.jpg`.
3. Upright, while it waits, only its hind foot shows at the edge: `after/hush-3-3-normal-port-4b-it-waits-for-him.jpg`. Sideways it is the same: `-land-4b`.
4. The cue stills were shot on 4d6f1ee4. The outOfView change after it (ef56bd19) does not touch them: the giant is in view in all of them (logs/stills-after-cue.txt).

## Tests I changed (not loosened; why)
- gaitFlight.test.ts and directLevel33.test.ts flights: they ran him about 900 px ahead of the giant, out of its view, where under rule 4 it cannot hear him. His run now starts 0.4 s before the stop (the jump sweep 1.6 s, its earliest press). The toy flights run at the sideways phone's view. Every asserted number is unchanged.
- gaitDraw.test.ts: the fake view was 0..800 with the giant at 2000, and a giant ahead with none of it in view now stands. The fake view now holds the whole walk.
- gaitBots.test.ts (rest row): the wake was read only off 'rise'. Because the body now waits for him, it reaches its bed as the child arrives and walks on with a zero-length rise. The wake is now read the step its second stretch takes the body; the assertion is unchanged.
- directLevel33.test.ts: the words (rule in place of threads, a must, every stretch's remind).

## Found, not mine
- `gaitPiece.ts near()` divides the view's width by the zoom, but `host.view.w` is already world px (engine.ts:812). Footfall sounds may be heard over a narrower or wider band than intended. Left alone.
- `LINE_33_UNLAID.loud` stays unlaid: the line said on put-backs is the rule itself.

## Learned
- In this engine a piece's "on his screen" must come from `host.view` AND the harness must run the camera. RealPlay stubs it, so any rule that reads the view is untested unless the test runs it.
- `gaitSpan` is padded about 150 px behind the giant (for the dark). Use the body (hind foot to head) for anything a player is meant to see.

## Hours and cost
Started 1:01 PM ET. See the lead message for the time I finished. Cost: REPORTED by get_session at the end.
