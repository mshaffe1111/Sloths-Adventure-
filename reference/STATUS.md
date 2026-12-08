# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Mon 12-07, updated 11:07 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Today's logs: `reference/archive/status/2026-12-07-afternoon.md` (to 4:00 PM: ENG-33Q, freeze 4, REL-33), `2026-12-07-midday.md`,
`2026-12-07-morning.md`; earlier days beside them.

## Matt's rulings (standing)
- World 3 goes one level at a time, each released when ready (pieces, then the level, then its release). 3-3 now; levels built direct.
- Every new Dot/Pokey line needs Matt's word. "Just make decisions"; "100% urgency"; "solve the WHY". Only "push" is his.
- Every builder on Opus 5.5 (engine role `engine`, high; xhigh for the hardest); Fable 5.2 an ADVISOR only (role `advisor`).
- Dot's 3-3 rule line (his pick, 12:56 PM): "When it walks, we walk. When it stops, we freeze."
- 10:11 PM: "We don't draw art." Painted art only (HF first); a code-drawn stand-in for a major look never ships.
- 10:24 PM: HE GAVE THE HF RULE ("Add the Hugging Face rule"). In project settings at 58f06af2b (hf_sandbox, hf_sandbox_exec).

## Promised to Matt
- 0.10.7 ships only when 3-3's ending works for a player who knows nothing AND the giant, its prints, the ring and the wall are
  painted (told 10:2x PM). The giant's first painted pictures to him after the lead looks, ~12:00 AM if the painter is on time.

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

## Lanes (10:35 PM): 2 running
- ART-33P session_01FhBbYK49EN9i3awnCRMA9y (Opus high, tags art), branch t-art-33 (from 54f63c354). Brief briefs-1207/art-33p.txt
  (0e966066e): the giant first (a huge, gentle, old SLOTH, not a bear; lit + dark), contact sheet beside Pokey ~12:00 AM, then STOP
  for the lead's word; then prints, ring, wall whole/broken, the cut. Cap $9 (giant $7). Started 10:30 PM.
  10:33 PM (REPORTED): its settings-file step was refused by its own permission check (a helper editing its permissions); the rule
  also names tools under another server name there. $0 spent. 10:33 PM the lead: call hf_sandbox once on Matt's 10:24 PM word; if
  refused, stop and send the exact refusal.
  11:06 PM CHECKED (get_session): BLOCKED since 10:33 PM on a permission prompt for hf_sandbox create, $0 spent. The rule in project
  settings names mcp__Hugging_Face__*; that session's tools are mcp__ccefee7b-0404-4532-a055-08db5ae8a1d0__*, so it does not match.
  11:07 PM the lead's edit to add those names was refused by its own permission check (not retried). 11:07 PM Matt asked (push +
  chat) to tap Allow in the ART-33P session. The giant sheet waits on that; ~12:00 AM will slip.
- ENG-33R session_01FhBbYKB5BtExNpP8Y6p7oP (Opus xhigh, tags engine), base 115ed27b1, branch t-eng-33r [skip ci]. Brief
  briefs-1207/eng-33r.txt (6e2c2d7b3) + evidence eng-33r-evidence/: THE CLOSING COMES TO HIM wherever he stops (from `from` to the
  wall's face), the sign shows, the wall breaks, no foot on him; the ring moves or goes; a true new-player bot (every tier, both
  settings, both views, seeds 1-16) with a plant; then the bot over ALL of 3-3. CHECKPOINT 1 12:30 AM; push 2:30 AM; stop 3:30 AM.
- Archived today: ENG-33Q $25.18, REL-33 $37.11, ENG-34A-2 $20.99, ENG-34B-2 $11.67, ENG-THUMB-2 $22.24 (not mergeable).

## Next, in order
1. ART-33P: look at the giant sheet; show Matt; the word to cut. ENG-33R: checkpoint 1 at 12:30 AM (stills of the wall, before/after).
2. A small engine job: the painted giant, prints, ring and wall into gaitDraw.ts from ART-33P's cut (after both land).
3. RE-FREEZE 5 of release-0.10.7 (ENG-33R + the art job); the full run; the lead plays bare33 (all 4 shapes) + learn33 + by the rule;
   Matt's link rebuilt; Matt plays; "push"; PR (PR-BODY-final4.md is OUTDATED: rewrite for the ending fix and the painted art).
4. Matt still to give: Skip tips hiding a level's own story lines.
5. Then 3-4's pieces (34A c25492ded + 34B 8d8937ce + a true new-player bot each), ENG-33N, THUMB's follow-on.
6. Follow-ups: drawcheck time (6.5 -> 24 min); 3-3's upright framing; Dot over Pokey upright; t-eng-33k's owed CI.

## Scoreboard (RULES: levels live / hours per level / dollars per level)
- World 3 levels live: 2 of 9 (3-1, 3-2; 0.10.6). 3-2 built direct as data: ~2.2 h of builder time. 3-1: weeks.
- Dollars: 0.10.6's release push about $213 for 3-1 + 3-2. 3-3 so far: pieces ~$131 + DIRECT-33S $31.69 + ENG-33Q $25.18 + REL-33
  $37.11 = ~$225, and it is not done.

## Lessons (each one changes how we check)
- A new-player bot knows NOTHING the screen does not show or say: hold right, the sign, jump when blocked. No mark, shadow or prints
  skill. Every new mechanic gets one before its level ships (3-3's: ENG-33R; 3-4's pieces before 3-4 starts).
- A stand-in for a major look never ships, not even as a "rough spot". If the art is blocked, the level waits and Matt is told.
- A check that plays BY a rule cannot catch a rule nobody is told.
- Rulings a lane waits on go at priority "now". Times only from date in the same step.
