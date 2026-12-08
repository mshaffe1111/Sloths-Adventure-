# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Tue 12-08, updated 1:34 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Yesterday's logs: `reference/archive/status/2026-12-07-night.md` (to 12:49 AM 12-08: ENG-33R, the giant's first takes), `2026-12-07-afternoon.md` (to 4:00 PM: ENG-33Q, freeze 4, REL-33), `2026-12-07-midday.md`,
`2026-12-07-morning.md`; earlier days beside them.

## Matt's rulings (standing)
- World 3 goes one level at a time, each released when ready (pieces, then the level, then its release). 3-3 now; levels built direct.
- Every new Dot/Pokey line needs Matt's word. "Just make decisions"; "100% urgency"; "solve the WHY". Only "push" is his.
- Every builder on Opus 5.5 (engine role `engine`, high; xhigh for the hardest); Fable 5.2 an ADVISOR only (role `advisor`).
- Dot's 3-3 rule line (his pick, 12:56 PM): "When it walks, we walk. When it stops, we freeze."
- 10:11 PM: "We don't draw art." Painted art only (HF first); a code-drawn stand-in for a major look never ships.
- 10:24 PM: HE GAVE THE HF RULE ("Add the Hugging Face rule"). In project settings at 58f06af2b (hf_sandbox, hf_sandbox_exec).
  11:09 PM: "Use Hugging Face. And if the painter doesn't want to use it, then fire it." (The HF server's own policy asks a person
  to approve its sandbox calls: no project rule answers it. A helper's HF calls wait for Matt's tap; the lead's come to Matt here.)
- 11:44 PM: "After this call it a night." No more painting tonight; no pings to Matt overnight.

## Promised to Matt
- 0.10.7 ships only when 3-3's ending works for a player who knows nothing AND the giant, its prints, the ring and the wall are
  painted (told him before the HF question at 10:24 PM). 12:06 AM: the first painted pictures sent (picks A-D, C beside Pokey).
  12:04 PM: the whole painted set sent (giant-set.jpg). NOT MET until ENG-33T puts it in the game and the lead plays it.

## 0.10.7 IS ON HOLD AGAIN (10:11 PM, Matt's phone)
- 1. "I can't finish the level. I'm stuck on a wall." CHECKED 10:20 PM (built d779ff6aa): past the closing's ring he walks to the wall
  (x 13405); the giant stands at the ring (x ~12514) and does nothing more; nothing says go back. CHECKED 10:24 PM: back at the ring
  and still, it works (sniff, it walks over him, the wall breaks, the exit). CHECKED 10:31 PM, bare33 (a TRUE new player: holds
  right, stands only while the sign shows, jumps when blocked; no mark/shadow/prints skills), Normal upright + Easy sideways: every
  stretch before the closing passed (0 hits, 0 deaths); stuck at the wall for good both times until the lead's probe walked him back.
- 2. "why are we drawing such ugly art? ... It a bear?" The giant, prints, ring, wall are code-drawn stand-ins. It shipped as a
  "rough spot": wrong. Root cause: every HF call had been blocked since Sat 12-05 waiting on his words.
- THE WHY (1): the learner bots (mine and gaitLearn) were given the mark and shadow skills. A new-player bot knows NOTHING the screen
  does not show or say. directLevel33.test.ts:255 even asserted the dead end as design.

## Lanes (1:34 PM): ONE. REL-33B (Opus xhigh, integration) session_01FhBbYMNy7q5jikd9JZpZsR, created 1:34 PM, on release-0.10.7
  115ed27b1. Brief 78d566ac1 (reference/handoffs/briefs-1208/rel-33b.txt): RE-FREEZE 5 = ONE merge, t-eng-33t a460fa682 (holds
  ENG-33R); registry, tsc, lock vs main (3-3 only), What's New lines (wait for the lead), freeze, candidate.yml's full set, gaitBare/
  Learn/Bots, sayspage 3-3, drawcheck alone, build + store build, test page + smoke + 4 stills, PR-BODY. Frozen head by ~2:20 PM.
## ENG-33T ACCEPTED 1:34 PM and archived ($49.47, 12:05-1:30 PM). t-eng-33t a460fa682 (code head dc8c9ec6).
- The painted giant, prints, ring and wall drawn in 3-3; no stand-in shape left; gait.ts/gaitTime/pieces/direct untouched (diff).
  CHECKED by the lead: tsc EXIT 0 and gaitNose + gaitDark + gaitDraw 65/65 on a460fa682 (clean worktree); every still looked at
  (walk, one-step strip, widest leans, the wall walk-up, the wall's stamp with him under the near front leg, the hold on the ring,
  the sniff beside him, the broken heap, lying in the dark). REPORTED: affected tests 298 (1 own assertion fixed, stageSheets 8/8),
  gaitBare/Bots/Learn 19/19, new tests RED on a9eba451b, drawcheck alone 48/48 PASS, lock 102/102 unchanged, generalitycheck PASS.
- Rulings: legs (lean + pivot slide; the strip reads as walking); nose (over the mark, head raised in the hold; the sniff beside him,
  never on him); wall (column 72 over the 56 collision, bands repeated); SIZE 5.0 -> 5.4 of him (drawn 1.08x so every planted sole
  sits on its print). Found, not this job's: the pale lit block behind the wall top is World 3's backdrop (scenery.ts:2288-2297);
  Dot's wall card hangs through the closing when nobody taps it; gaitshoot.mjs leaves vite running.
## Today: THE GIANT IS PAINTED (ART-33H, the LEAD; f33672b46). CHECKED by the lead, every take looked at.
- Sandbox 6b182175126924c4c8507884 10:25 AM to its 90 min limit: ~$4.13 (HF-SPEND). Giant job total ~$6.61 of its $9 cap; HF
  balance ~$29.0. The painting was done by 11:03 AM; this session's worker restarted and the sandbox sat idle ~53 min until its
  limit (truth: ~$2.4 of it bought nothing). Next sandbox: a 45 min limit.
- Kept: walk (gC-79 with a code cave grade: the edit model's relight repainted the background), up-s11, sniff-s23, TURN (look-s11:
  its face to the camera; the edit model mirrored the whole animal 3 times when asked to look back), lie-s11; four hinged lower legs;
  the wall whole (wall2-23, its hollow top cut flat) and broken (broke-s11); the ring (ring-11); the print (claw-s11's sole, its toe
  marks cut away: the painter kept giving it toes). reference/art/hf33g/cut/ (giant.json, pieces.json), giant-set.jpg.
- 12:04 PM: the picture sent to Matt (all five poses and the props beside Pokey), as news, not a question (his "just make
  decisions"). The pick C stands unless he says.
## Overnight: ENG-33R ACCEPTED 12:49 AM ($41.46; full log in reference/archive/status/2026-12-07-night.md)
- The closing comes to him wherever he stops (from `from` to the wall's face); the sign shows; the wall breaks; no foot on him.
  CHECKED by the lead on 13624acbb: 3-3 bare new-player bot 320/320 (every tier, Normal/Easy, upright/sideways, seeds 1-16), stuck
  0.0 s; stoppers 40/40; the plant (old fixed stand) fails as it must; directLevel33 + gaitKeep 26/26. REPORTED: sayspage 3-3 PASS,
  firsttimer importers pass, lock 101/102 (3-3 gaits only), drawcheck 48/48. t-eng-33r at a9eba451b waits for RE-FREEZE 5.
- Archived 12-07/08: ENG-33R $41.46, ENG-33Q $25.18, REL-33 $37.11, ENG-34A-2 $20.99, ENG-34B-2 $11.67, ENG-THUMB-2 $22.24 (not mergeable).

## Next, in order
1. REL-33B (running): RE-FREEZE 5 of release-0.10.7 (ENG-33R + ENG-33T); the full run; the lead plays bare33 (all 4 shapes) + learn33 + by the rule;
   Matt's link rebuilt; Matt plays; "push"; PR (PR-BODY-final4.md is OUTDATED: rewrite for the ending fix and the painted art).
3. Matt still to give: Skip tips hiding a level's own story lines.
4. Then 3-4's pieces (34A c25492ded + 34B 8d8937ce + a true new-player bot each), ENG-33N, THUMB's follow-on.
5. Follow-ups: drawcheck time (6.5 -> 24 min); 3-3's upright framing; Dot over Pokey upright; t-eng-33k's owed CI;
   Dot's wall card up through the hold; a bare CHILD takes 280-480 s on 3-3.

## Scoreboard (RULES: levels live / hours per level / dollars per level)
- World 3 levels live: 2 of 9 (3-1, 3-2; 0.10.6). 3-2 built direct as data: ~2.2 h of builder time. 3-1: weeks.
- Dollars: 0.10.6's release push about $213 for 3-1 + 3-2. 3-3 so far: pieces ~$131 + DIRECT-33S $31.69 + ENG-33Q $25.18 + REL-33
  $37.11 + ENG-33R $41.46 + HF ~$6.61 + ENG-33T $49.47 = ~$323, and it is not done (REL-33B running).

## Lessons (each one changes how we check)
- A new-player bot knows NOTHING the screen does not show or say: hold right, the sign, jump when blocked. No mark, shadow or prints
  skill. Every new mechanic gets one before its level ships (3-3's: ENG-33R; 3-4's pieces before 3-4 starts).
- A stand-in for a major look never ships, not even as a "rough spot". If the art is blocked, the level waits and Matt is told.
- A check that plays BY a rule cannot catch a rule nobody is told.
- Rulings a lane waits on go at priority "now". Times only from date in the same step.
