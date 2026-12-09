# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Tue 12-08, updated 9:13 PM ET.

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

## Lanes (8:42 PM): TWO. The lead's look at 9:13 PM: both on course (below).
- ENG-33V (Next 1) STARTED 8:10 PM: session_01FhBbYNu4PfAgpz4x6vgVzP, Opus 5.5 high, tags engine; base main bdd0b7720, branch
  t-eng-33v; brief reference/handoffs/briefs-1208/eng-33v/ (741ae5031). CHECKPOINT 1 ~8:55 PM; push by ~10:10 PM; hard stop ~11:10 PM.
  The lead looks at its work every 30 minutes (check-in set for ~8:40 PM, trig_01Fi8EU9dcQVWwSKgCwvqRge).
  CHECKPOINT 1 8:27 PM, ACCEPTED 8:28 PM (typed "8:29" in the reply without date: corrected) (the lead read f31ff21d4's gait.ts behindOf): the quick player walks under body 1 and out
  of its view, where it hears nothing (gait.ts:988, ~666); run 2 waits for body 1's 26-stride walk home (gait.ts:563) and is past
  when it rises (:588). FIX: HE KEEPS BEHIND a giant walking his way with path left (not closings, not ones walking toward him).
  REPORTED: gaitBare 'THE QUICK BARE PLAYER' RED on base (83.1 s, runs 2+3 skipped) -> GREEN (Normal 156.9 s, Easy 160.9 s).
  Added to its bar: stills that it reads as its leg, not air; what is not held; the never-stuck guard on the quick player; the lock.
  Its question reached the lead by 8:35 PM (its message said 8:38 PM; its clock or its typing): gaitBare 6 of ~340 runs rescued (Adult/Kid Easy upright) on body 2's UNDER stretch: he obeys Dot's rule (still in
  its stop, walks after the foot lifts) and its foot lands on him, put back 1,100 px, 3 times (REPORTED; base has the same exposure,
  trod in run 1 instead). RULED (B) 8:35 PM by date (the reply typed "8:36"): a player who obeys Dot's rule is never trod by a giant walking toward him (ENG-33R's
  closing ruling carried over); no foot drawn through him; never stuck; 0 rescues; stills of that moment.
  LOOK 8:42 PM (the lead read the code): ea2b6b45a gait.ts 'one who obeys is never trod': walking toward him, the foot due within his
  reach and no miss in its last stop -> a still step (ENG-33U's), he walks on under its belly. Checks still running.
  9:06 PM status (22ff0efc): the still step deadlocked a shadow-reading bot, so (B) is now a foot HELD HIGH over him (a pause
  under it waited out a step at most). REPORTED: 3-3 bare 320/320 (was 6 rescued), obedient treads 0/80, feet on the bare player
  157 -> 1, longest hold 3.9 s (bound 7.4), lock 102/102, tsc, generality. OPEN: an EXPERT bot's own dodge heard at the UNDER giant
  (gaitBots seed 8); allowed 9:06 PM to fix the bot's gait skill in firsttimer.ts only.
- ENG-34M (Next 2) STARTED 8:12 PM: session_01FhBbYK2R3NaDRSQJZH5uwa, Opus 5.5 xhigh, tags engine; base main bdd0b7720, branch
  t-eng-34: merges t-eng-34b 8d8937cea then t-eng-34a b4a3ae168; brief briefs-1208/eng-34m.txt (1193be400). CHECKPOINT 1 ~8:57 PM;
  push by ~9:42 PM; hard stop ~10:42 PM. Then ENG-34C/D/E (3-4-PIECES.md) start on its head, and the painted 3-4 art (HF, the lead).
  LOOK 8:42 PM: both merges done (d8b1107e7, fc3980127), ONE conflict (rolled.units.json, all three test lines kept: CHECKED by the lead);
  REPORTED tsc EXIT 0, generalitycheck PASS, rolledplan 6/6; the 192 test files, the lock, drawcheck, timecheck running.
  CHECKPOINT 1 8:50 PM ACCEPTED 8:50 PM: REPORTED lock 102/102 unchanged vs main; tests 440 ok 0 not ok so far of 192 files;
  drawcheck + timecheck after; push ~9:44 PM. Asked to add what 34C/D/E touch first (for their briefs).
  LOOK 9:13 PM (e4d5afd67, its logs read by the lead): 192 files 1647 pass / 2 fail, both on ciTests.known.json (mixer stumps +
  support, red on main too, not run by CI: its base log shows the same 2); darkBots ~32 min, not a CI unit. drawcheck running.

## Next, in order
1. ENG-33V (running): THE HURRIED PLAYER SKIPS 3-3's RHYTHM STRETCH (live in 0.10.7; named in PR #83 as a rough spot): past the follow stretch's
   end while body 1 walks home to sleep, run 2 never rises and goes 'gone'; the half-step section (x 6050-8610) is never
   played; bare33 finishes Normal upright in 88 s (STAGE-RULES: at least 2 minutes). Engine box on a NEW branch from main
   bdd0b7720 (its own PR after; nothing goes on release-0.10.7): run 2 rises for a player who reaches it however fast he came,
   bare33 plays the rhythm stretch on all four shapes, a never-stuck guard; the lock moves 3-3 only.
2. ENG-34M (running): 3-4's pieces 34A (t-eng-34a c25492ded) + 34B (t-eng-34b 8d8937ce) onto main as one line t-eng-34 (both
   lines LACKED main's release, checked 7:50 PM). Then ENG-34C note voices, 34D the exit replay + tally, 34E the builder's phrase
   check (reference/plans/3-4-PIECES.md); the painted art (hum thread, lit cap, drip, listening ledge, the fall-home backdrop). Each piece gets a true new-player bot AND a careful bot, each with a never-stuck guard.
3. ENG-33N; THUMB's follow-on (t-eng-thumb takes main first, same rule).
4. Matt still to give: Skip tips hiding a level's own story lines.
5. Follow-ups: deploy.yml test jobs need a time limit (a hung test would hold the deploy 6 hours); drawcheck time
   (6.5 -> 24 min); 3-3's upright framing (the first screen about 40% dark); Dot over Pokey upright; Dot's wall card covers the
   head at the closing (sideways) and hangs up through the hold; one invisible 'walk' frame before a still step; play33b walks to
   an old fixed mark; t-eng-33k's owed CI; a bare CHILD takes 280-480 s on 3-3; remove scratch worktrees (f5, link4, art33).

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
