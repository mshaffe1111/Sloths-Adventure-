# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Tue 12-08, updated 7:15 PM ET.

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
  12:04 PM: the whole painted set sent (giant-set.jpg). The art half is MET (in the game, CHECKED 2:08 PM); the ending half is not:
  a careful player can still freeze the giant on Normal (ENG-33U).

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

## Lanes (7:15 PM): NONE. MATT SAID "push" 7:14 PM. PR #83 OPEN (not a draft, mergeable clean), release-0.10.7 5cc4bd3e1 -> main.
  Matt merges; nobody pushes to release-0.10.7 now. After the merge: the three runs, the APK on Releases, gates/gates time.
- REL-33C ENDED 5:13 PM, archived ($10.04): freeze 6 = 4550e917d GREEN. CHECKED by the lead: CI 48166726158 success 29/29, head_sha
  4550e917d; release-0.10.7 at 5cc4bd3e1 changes only reference/qa-reports/ after it. REPORTED: 4,975 tests 0 fail (4,969 + 8 - 2,
  all ENG-33U's, by name); lock 3-3 only vs main; gaitBots 15/15, gaitBare 5/5, sayspage 3-3 all 30/30, drawcheck alone 48/48,
  builds PASS, play33b x4 clean. Report reference/qa-reports/REL-33C/REPORT.md; PR body reference/qa-reports/REL-33/PR-BODY.md.
  WATCH: gates/gates took 23.8 of its 30 min (a 5.8 min checkout); the deploy runs the same job: check it after the merge.
  CHECKED by the lead on the page built from 4550e917d: play33b x4 + bare33 x4 to the exit, 0 deaths, 0 page errors. MATT'S LINK
  holds it (1796766189-8740, 4:43 PM).
- ENG-33U ACCEPTED 4:24 PM and archived ($37.66), t-eng-33u 9c9594092, engine head 2d61079d6 (after it, report only: CHECKED).
  CHECKED by the lead on 2d61079d6: tsc EXIT 0; gaitKeep+gaitNose+gaitDraw 56/56; gaitBots 12/12 (careful player 64/64, guard 7.4 s);
  its built page: play33b x4 and bare33 x4 all to the exit, 0 deaths, 0 page errors (Normal upright at its heel x 7131: head up at
  83.4 s, walks on 85.2 s). REPORTED: gait files 219/219, bare 320/320, drawcheck alone 48/48, lock 102/102 unchanged.
  Draw fixes ACCEPTED 3:41 PM on stills: one head (a cut at half way); a near leg he stands behind goes see-through (LEG_SEE).
- REL-33B ENDED 2:42 PM, archived (~$4.41 reported): GREEN on freeze 5, every check (CI 48135360811 29/29, 4,969 tests 0 fail, the
  name diff vs freeze 4 accounts for every test; gaitBare 5/5, gaitLearn 3/3, gaitBots 11/11, sayspage 3-3 all PASS, drawcheck alone
  48/48, builds PASS). REPORT on release-0.10.7 a4c7b96f9 marked SUPERSEDED (CHECKED: only reports changed after e7924ecf8). My 2:26
  PM ruling, sent at priority "next", NEVER reached it: every message to a lane goes at "now".
## FREEZE 5 (e7924ecf8) SUPERSEDED 2:26 PM: the giant freezes for good on Normal (CHECKED by the lead, its built page)
- The lead's plays of the built candidate: bare33 (true new player) 4/4 shapes to the exit, 0 deaths, 0 page errors, the ending
  seen in stills (it comes to him, the wall breaks, the heap, the door); learn33 Normal upright to the exit (300 s run; the first run
  was CUT at 120 s by the lead's own default). play33b (the CAREFUL player: a pace behind a hind foot it follows): Easy sideways to
  the exit; Normal sideways AND Normal upright stuck at x ~7122 (run 2, the half-step), nothing changed for 330 s, no Dot line.
- THE WHY (the lead's reading, ENG-33U to prove): Normal's half-step (strideNow 0) with him in reach of the foot due sets ENG-33R's
  GaitState.stay; its step clock waits for him, head low, drawn still. By Dot's rule he sees it stop and freezes: both wait for ever.
- Matt's link REPUBLISHED anyway at 2:27 PM (version 1796758036-930f, built e7924ecf8): he sees the painted giant and the ending
  now, told plainly of the freeze and the way past it (walk on under it). Not for "push".
## Done today (full detail in git history of this page, 4797061c8..32de4f5e5)
- ENG-33T ACCEPTED 1:34 PM ($49.47): the painted giant, prints, ring and wall in 3-3, no stand-in left. CHECKED: tsc, gaitNose +
  gaitDark + gaitDraw 65/65, every still. Found, not its job: World 3's pale backdrop block behind the wall top (scenery.ts:2288);
  Dot's wall card hangs through the closing untapped; gaitshoot.mjs leaves vite running.
- ART-33H (the lead, f33672b46): the giant painted on HF; sandbox ~$4.13 (~$2.4 of it idle after a worker restart; next: 45 min
  limit). Giant job ~$6.61 of $9; HF balance ~$29.0. 12:04 PM the set sent to Matt as news.
- ENG-33R ACCEPTED 12:49 AM ($41.46): the closing comes to him wherever he stops; bare bot 320/320 (CHECKED).
## Next, in order
1. PR #83 (opened 7:15 PM on Matt's "push"): Matt merges; then the deploy, pages, the APK on Releases, the live title, EnK5 from main.
3. Matt still to give: Skip tips hiding a level's own story lines. ASKED 2:42 PM: the painted giant reads as a sloth when first lit,
   so Dot's end line "it's a sloth" is no surprise: A keep (the lead's pick) / B hide it longer (engine) / C new end line.
4. Then 3-4's pieces (34A c25492ded + 34B 8d8937ce + a true new-player bot each), ENG-33N, THUMB's follow-on.
5. Follow-ups: A HURRIED PLAYER SKIPS THE RHYTHM STRETCH (found 4:41 PM, NOT new: bare33 on freeze 5 too): past the follow
   stretch's end while body 1 walks home to sleep, run 2 never rises and goes 'gone'; the half-step section is never played (careful
   Normal upright on 4550e917d: 129 s, no [run 2] line). Engine line after 0.10.7; drawcheck time (6.5 -> 24 min); 3-3's upright framing; Dot over Pokey upright; t-eng-33k's owed CI;
   Dot's wall card up through the hold; a bare CHILD takes 280-480 s on 3-3.

## Scoreboard (RULES: levels live / hours per level / dollars per level)
- World 3 levels live: 2 of 9 (3-1, 3-2; 0.10.6). 3-2 built direct as data: ~2.2 h of builder time. 3-1: weeks.
- Dollars: 0.10.6's release push about $213 for 3-1 + 3-2. 3-3 so far: pieces ~$131 + DIRECT-33S $31.69 + ENG-33Q $25.18 + REL-33
  $37.11 + ENG-33R $41.46 + HF ~$6.61 + ENG-33T $49.47 = ~$323 + REL-33B + ENG-33U, and it is not done.

## Lessons (each one changes how we check)
- A new-player bot knows NOTHING the screen does not show or say: hold right, the sign, jump when blocked. No mark, shadow or prints
  skill. Every new mechanic gets one before its level ships (3-3's: ENG-33R; 3-4's pieces before 3-4 starts).
- A stand-in for a major look never ships, not even as a "rough spot". If the art is blocked, the level waits and Matt is told.
- A check that plays BY a rule cannot catch a rule nobody is told.
- A careful player is a new player too: the lead plays the careful bot as well as the bare one, and every bot test has a never-stuck guard.
- Rulings a lane waits on go at priority "now". Times only from date in the same step.
