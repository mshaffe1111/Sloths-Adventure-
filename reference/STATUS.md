# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Tue 12-08, updated 9:51 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Yesterday's logs: `reference/archive/status/2026-12-07-night.md` (to 12:49 AM 12-08), `2026-12-07-afternoon.md`, `-midday.md`,
`-morning.md`; earlier days beside them. Today's full detail (the hold, freezes 5 and 6, ENG-33U): git history of this page.

## Matt's rulings (standing)
- World 3 goes one level at a time, each released when ready (pieces, then the level, then its release). Levels built direct.
- Every new Dot/Pokey line needs Matt's word. "Just make decisions"; "100% urgency"; "solve the WHY". Only "push" is his.
- Every builder on Opus 5.5 (engine role `engine`, high; xhigh for the hardest); Fable 5.2 an ADVISOR only (role `advisor`).
- "We don't draw art." Painted art only (HF first); a code-drawn stand-in for a major look never ships.
- The HF rule is in project settings (58f06af2b). The HF server still asks a person to approve its sandbox calls.

## 0.10.7 IS LIVE (3-3 Footprints in a Circle; "Something huge in the dark")
- Matt said "Push" 7:14 PM; PR #83 opened 7:15 PM; MERGED by Matt 7:18 PM (main bdd0b7720 = release-0.10.7 5cc4bd3e1's tree).
- CHECKED by the lead (gh api): Publish run 48194894820 success, every job (gates/gates 15.8 min of its 30; the slowest test
  shard, test (3), 43.5 min vs 33.7 on the candidate; deploy.yml's test jobs have NO time limit); pages build 48201647948 success
  on gh-pages 1569029a8 "Publish bdd0b77"; gh-pages version.json build 2026-12-08T19:18:45-05:00 (the merge); its main script
  index-D61w29P2.js holds the 0.10.7 what's-new entry; APK run 48194894735 success, APK v0.10.7-52 on Releases.
- NOT CHECKED: the live page itself (github.io is blocked from here, by curl and by the fetch agent). Matt asked to open it,
  tap Refresh, and look for 0.10.7 on the title screen (8:06 PM).
- Matt's link (EnK5) REPUBLISHED 8:06 PM, version 1796778381-8e03, built from bdd0b7720 (only the commit stamp differs from
  freeze 6). CHECKED by the lead on that build: smoke OK (0 problems); bare33 Normal upright to the exit 88 s, 0 deaths;
  play33b Normal sideways to the exit 184 s, 0 deaths; 0 page errors.
- Links sent to Matt 8:06 PM: live, testers' ?fresh=1#ctest, Releases v0.10.7-52, EnK5. Handoff doc ticked 8:06 PM.
- The reveal question (A keep "it's a sloth" / B hide it longer / C new end line) was never answered: shipped as A (told him).

## Lanes (11:06 PM): TWO (four at most). The lead looks at each every 30 minutes, its branch and logs, not its summary.
- ENG-HL1, session_01FhBbYLMzoGDhoYypuqCAfq, started 11:07 PM, effort high, base main bdd0b7720, t-eng-help; brief briefs-1208/eng-hl1.txt. Dot steps in after 3 put-backs
  at one piece on every stage (rung 1 only; 1-1 unchanged), with the line the game already teaches for that move; no new words (pieces
  with no line are listed for Matt). CHECKPOINT 1 45 min, push 2 h 30 min. Why: the liana and creep findings (a late child splashes ~1
  Easy try in 4 at any lip over water).
  CHECKPOINT 1 11:23 PM ACCEPTED 11:24 PM (aa6309922; REPORTED): helpRung.ts counts put-backs per piece off 1-1 (root, liana, crumble,
  moving, drift, gap by its jump); the 3rd says the taught line once a run; 1-1 untouched; flight test on real stages (3-6 liana over
  water, 3-2 root, 1-2 gap) 1/19 on base, 18/18 on its head. Ruled: gaps keep 1-1's MOVE_LINES. No line yet for root creep, moving
  and drift on pad and keys: listed for Matt's words. World 1's lianas have ground under them (never a put-back).
  LOOKED 11:58 PM (branch e37388427 + its transcript): a test that the stuck helper's line waits while the rung's is up; full suite 1,561
  results, none failing, still in the long bot files; page runs base vs mine on 3-6, 1-6, 1-1. 3-6 Easy default: the rung's line held
  the card 53-62 s and the "Grandma rang a bell" story card (61 s on base) had not come when the run stopped at 72 s; it is rerunning
  longer to show the story card comes after, not lost. Its first still caught no card; retaking with animations frozen. $9.76 so far.
  FOUND by it (REPORTED, real page): a help line sent while an unread lesson card is up is DROPPED (1-6 Easy: never on her card; 3-6
  Easy: 9 s late). Cause dotGuide.ts:139: a help line waits 15 s, an unread card stays ~30 s; 1-1's ladder lines have the same hole.
  RULED 12:07 AM: fix it once for both (rung and 1-1's ladder): a help line waits while he is still at its piece, up to 45 s; dropped
  unseen once he stands past it; once-a-run is marked only when it is on her card. 1-1's other ladder tests unchanged.
- ENG-34Y, session_01FhBbYNGXwsKcAFvZ4nhJSt, started 11:16 PM, effort xhigh, on t-eng-34 from 9c361266a; brief briefs-1208/eng-34y.txt. The merge box: 34C 8248a0b87,
  34D c6a25015a, 34E 1976982d1 in that order; THE JOIN: replay notes (replay: true) sound through ring(), never hear() (no band layer,
  no drop, no double tally), with a test. CHECKPOINT 1 45 min, push 1 h 45 min.
  CHECKPOINT 1 11:28 PM ACCEPTED 11:28 PM (b363a8e65; REPORTED): three merges, no conflicts (engine.ts = exact union of 34C's and 34D's
  lines); tsc clean. THE JOIN was missing: replay notes went to hear(), so on Easy only 5 of 10 sounded and the band answered with its
  own 5. One line routes replay notes to ring(); humJoin.test 3/3, red without it 1/3. Bar-late set-off: creep still TTTTTT, replay
  and tally right. On Easy a layer he earned can land on its own ONE during the replay (the band's clock; ruled right).
  LOOKED 11:58 PM (branch 8b94365a5, logs/joinshoot.txt, the creep still): stills + ring trace both ways: 10 judged notes = 10 replay
  rings, 0 replay notes heard; creep 4-9 soft, climb true, card "0/6, 4/4". Lock 102/102; clipcheck PASS (83 known). Left: whole
  tests, drawcheck alone, timecheck, report. Found (not its job): the door's "Touch the door!" stays over Pokey through the replay
  (up to 6 s) though he is in the door; goes to the next 3-4 lane (Dot in the light). $7.75 so far.
- ENDED: ENG-34D ACCEPTED 11:13 PM, archived 11:16 PM ($12.68, 1.6 h). t-eng-34d c6a25015a (code 470b78e28). CHECKED by the lead in its
  logs: new tests 11/11 (RED on base 5/11); lock 102/102; drawcheck alone 48/48; clipcheck PASS (83 known); 283 files: 5 reds =
  validate.test's, red alone on base and on ciTests.known (REPORTED). Stills checked at 9:59 PM. Its last commit took a model name
  out of its report (the lead's ask: no model name in a repo file; briefs now name the effort only).
- ENDED: ENG-34E ACCEPTED 11:05 PM, archived 11:06 PM ($24.93, 1.5 h). t-eng-34e 1976982d1 (code d5d12f400). CHECKED by the lead in its
  logs: phraseCheck 12/12; hum/thread/phrase/phraseCheck/plainBots 56/56 with KEEP THE BEAT 160/160; lock 102/102; importers 319/319;
  34C humSound 2/2 and 34D humReplay 9/9 on scratch merges. timecheck PASS over its 23 commits (REPORTED). About $10 of its cost went
  to the six toys (the lead's rule 0, built on a guess); the report lists them.
- ENDED: REL-0108 ACCEPTED 11:02 PM, archived ($11.54, 1.25 h). 0.10.8 candidate = release-0.10.8 1dd2e361c (report-only after it, to
  6cfa973e8). CHECKED by the lead: candidate.yml 48218200099 success 29/29 on 1dd2e361c (gh api); lock log 102/102 unchanged; the
  lead's own build of 1dd2e361c, 8 page plays: bare33 x4 163.4-166.6 s, play33b x4 183.3-188.8 s, all to the exit, 0 hits, deaths,
  trod, knocks, page errors (scratchpad play/R108). EnK5 PUBLISHED 11:02 PM: version 1796788919-cccd (10 files sent, 9 removed,
  build.py --published run). WAITING ON MATT'S "push"; the PR is made from REL-0108/PR-BODY.md with the lead's session line.
- 10:51 PM LEAD'S LOOK (branches and logs opened): REL-0108 543b99d10 (CI 29/29 logs pushed). ENG-34C: a container restart at
  ~10:25 PM killed its test run at 1,436 results, 0 fail (partial log kept, d9aa079ab); restarted 10:26 PM, waiting on it (its
  transcript read; $11.97 so far). ENG-34D 5ee3d62ab: 283 files, 2327 tests, 2318 pass, 5 fail = validate.test's 5, red alone on base
  fc3980127 and on ciTests.known (REPORTED). ENG-34E 4e3047b47: lock 102/102 on d5d12f400 (REPORTED). Next look 11:22 PM.
- ENDED: ENG-34C ACCEPTED 10:56 PM, archived ($11.97, 1.4 h). t-eng-34c 8248a0b87 (code 469d1539d). CHECKED by the lead in its logs:
  tests 1701 / 1698 pass / 0 fail / 3 todo EXIT 0 (214 importer files + named); lock 102/102 unchanged; soundTrace base = head on
  2-9, 3-2, 3-1 both settings; ambTrace (hum stage: ambience on, stems 0, drum 0); thread.ts, threadPiece.ts, phrase.ts untouched.
  For the merge box: 34D's replay calls engine.humMusic.ring(note, g); a phrase's ONE can come a bar late on the toy (phrase.ts, the
  root starts over the ledge; the judge and band cope: its note).
- ENDED: ENG-33V ACCEPTED 9:47 PM, archived ($28.59, 1 h 25 min). t-eng-33v e188e6801 (code head be48b34d0). CHECKED by the lead: its
  gait.ts change read; its stills (at the leg, not air; the foot held high; frozen under its belly); the built page of e188e6801:
  bare33 x4 to the exit 165-169 s with runs 2 and 3 walking, play33b x4 182-188 s, all 0 deaths, 0 trod, 0 page errors. REPORTED:
  16 gait files whole, 3-3 bare 320/320, obedient treads 0/80, lock 102/102, drawcheck 48/48.
- ENDED: ENG-34M ACCEPTED 9:34 PM, archived ($4.84, 1.3 h). t-eng-34 9c361266a, code head fc3980127 = main 0.10.7 + 34B 8d8937cea +
  34A b4a3ae168 (one conflict, rolled.units.json, all three lines kept: CHECKED). CHECKED by the lead in its logs: lock 102/102
  unchanged; 192 files 1647 pass / 2 fail, the 2 the mixer reds on ciTests.known.json (red on main, not run by CI); drawcheck 48/48
  PASS. REPORTED: tsc, generalitycheck, timecheck PASS; 0.10.7's gait files all green.
- Rate limit: the seven-day limit shows "allowed_warning" (ENG-34C's session, 10:56 PM); it resets Wed 2:00 AM. Watch it before starting more.

## Next, in order
1. 0.10.8 READY (11:02 PM): Matt's test link carries it; the PR only on Matt's "push", then release.md "After the merge". Was: REL-0108, the 0.10.8 candidate. The lead approves its whatsNew lines, plays the built candidate, publishes EnK5 from it,
   tells Matt in plain words with a picture; the PR only on Matt's "push".
2. ENG-34C/D/E's checkpoints and pushes; then ONE merge box (34C + 34D + 34E onto t-eng-34, thread.ts is shared by all three).
3. 3-4's other pieces, not yet briefed: DOT IN THE LIGHT (she waits in each lit ring Pokey makes; her wings flash the count-in;
   she flies the lit cave at the end; design rows 16-17); its brief is drafted (scratchpad b34n/eng-34l.txt: also takes the door's
   "Touch the door!" over Pokey in the replay), sent when ENG-34Y is accepted. THE PAINTED ART, DECIDED 12:10 AM (survey on t-eng-34):
   paint the thread strip (plain + knotted), the drip (hang, fall, splash), the tall shaft backdrop; REUSE capS (dark a code grade)
   and a code floor glow for the ledge. Round 1 running (HF-SPEND 12-09, sandbox 6b18e2b5126924c4c85236cc, 30 min limit). Was:
   hum thread (asleep, lit, gold; plain and knotted), lit cap (dark, lit, sunk), drip (swell, fall, splash), listening ledge, one
   tall grotto backdrop for the fall home; each sized against Pokey from the toys' stills. Every new Dot/Pokey line: Matt's word.
4. ENG-33N (a story line queued at the exit is lost); THUMB's follow-on (t-eng-thumb takes main first, release.md step 8).
5. Matt still to give: Skip tips hiding a level's own story lines; whether his phone shows 0.10.7 (asked 8:06 PM).
6. Follow-ups: deploy.yml test jobs need a time limit (a hung test would hold the deploy 6 hours); drawcheck time (now ~19 min);
   3-3's upright framing (the first screen about 40% dark); Dot over Pokey upright; Dot's wall card covers the head at the closing
   (sideways) and hangs up through the hold; one invisible 'walk' frame before a still step; play33b walks to an old fixed mark;
   t-eng-33k's owed CI; a bare CHILD takes 280-480 s on 3-3; remove scratch worktrees (f5, link4, art33, v33w).
   LIANA WALL (ENG-34E's finding, 9:53 PM): a player who does not read the swing splashed 22 times in a row at one liana over water.
   The help ladder runs on 1-1 only (helpLadder.ts; help.md section 5 owns the rest). Engine job: the ladder past 1-1, Dot saying
   the let-go after 3 put-backs at one liana. Until then 3-4's level brief keeps the over-water rule (one liana chain a stage,
   measured with --firsttimer). 3-4's creep shows the same (a late child splashes ~1 Easy try in 4 at any lip over water; runs of 3
   come by chance): THE HELP LADDER PAST 1-1 is the engine job right after the 34 merge box, beside Dot in the light.

## Scoreboard (RULES: levels live / hours per level / dollars per level)
- World 3 levels live: 3 of 9 (3-1, 3-2 in 0.10.6; 3-3 in 0.10.7). 3-3's data was laid in one sitting (DIRECT-33S, 12-07);
  3-2 ~2.2 h; 3-1 weeks.
- Dollars for 3-3: about $375 of helpers and HF (pieces ~$131, DIRECT-33S $31.69, ENG-33Q $25.18, REL-33 $37.11, ENG-33R $41.46,
  HF ~$6.61, ENG-33T $49.47, REL-33B ~$4.41, ENG-33U $37.66, REL-33C $10.04). 0.10.6 cost about $213 for two levels.

## Retro for 3-3 (8:07 PM): where the money went, by cause
- About $150 of the $375 went to faults found AFTER the level was laid, all three in pieces that were called READY:
  the ending did not work for a player who knows nothing (ENG-33R $41; Matt found it), the art was a code-drawn stand-in
  (ENG-33T $49 + HF), and a careful player froze the giant for good (ENG-33U $38 + two re-freezes $14).
- The one change (in code, not a sentence): gaitBots now runs a careful player beside the bare one, under a never-stuck
  guard (tools/inspect/gaitCareful.ts StillWatch, 7.4 s bound on 3-3). 3-4's pieces are READY only when both bots pass on them.
