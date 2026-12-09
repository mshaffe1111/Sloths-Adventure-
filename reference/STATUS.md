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

## Lanes (9:47 PM): FOUR (the most). The lead looks at each every 30 minutes, its branch and logs, not its summary.
- REL-0108, session_01FhBbYM9yXW1Rb9Xrv4ttZR, Opus xhigh, tags integration; brief briefs-1208/rel-0108.txt (db71f9fb0). Started
  9:47 PM: release-0.10.8 = main bdd0b7720 + ONE merge of t-eng-33v e188e6801; the full set once; the test page; whatsNew lines to the
  lead first. Frozen head ~45 min after the lead's word on the lines; report ~12:20 AM. The PR only on Matt's "push".
  9:55 PM step 1 GREEN (REPORTED): merge b9acccd60 (local), no conflicts, the tree equals e188e6801; registrycheck PASS, tsc clean.
  Now: lockall --layouts 16 on main and on b9acccd60, then lockdiff.
  9:56 PM whatsNew RULED (its code claims read against gait.ts/gaitPiece.ts as cited): it stays unnamed as in 0.10.7. Title "Right
  behind it"; "In Footprints in a Circle, I stay right behind the huge thing in the dark." / "When it walks, I walk behind it. When
  it stops, I wait by its back foot." / "If it walks my way and I kept still, it holds its foot up high so I can walk under."
  Freeze on a clean lock; anything moved comes to the lead first.
  10:05 PM LOCK CLEAN AND FROZEN: lock main vs merge 102/102 unchanged, files byte-identical (REPORTED). FROZEN 1dd2e361c on
  release-0.10.8: CHECKED by the lead (What's New word for word, package.json 0.10.8, candidate.yml 48218200099 in progress on it).
  REPORTED on it: gaitBare 320/320, obedient treads 0; careful 64/64, new player 224/224; validate+world1's 12 failing names the same
  as 0.10.7. Next: drawcheck alone, sayspage, build, store, test page, the 8 plays.
  10:21 PM look: its lockdiff log read (3264 vs 3264, 102/102 unchanged); build, store, test-link build, Play Store diff and
  validate logs pushed on 1dd2e361c (4c07bdd4b); drawcheck running; candidate.yml 48218200099 in progress. Next look 10:51 PM.
  10:30 PM (REPORTED): drawcheck alone PASS (1016 s; the giant's draw sites 23 each way, as 0.10.7); build + chunkcheck PASS (index
  +986 B); build:store; test link 418 files, smoke OK; Play Store diff 0. Page play 1 of 8: bare33 Normal upright to the exit 163 s,
  0 deaths, 0 trod, 0 page errors. CI CHECKED by the lead via gh api 10:30 PM: 25 success, 4 running, 0 red. sayspage running.
  10:46 PM CANDIDATE GREEN: candidate.yml 48218200099 completed success, 29/29 jobs, head 1dd2e361c (CHECKED by the lead via gh api).
  REPORTED: suite 4,977 pass, 0 fail (+2 named gait tests); rolled 564 (+3); every gate under 80% of its limit; bare33 x4 on the
  built page all to the exit 163-166 s, 0 deaths, 0 trod, runs 2 and 3 seen walking; sayspage 3-3 PASS. Its container restarted at
  10:31 PM and cut three runs; it kept them as -CUT logs and re-ran them whole. Left: sayspage all (5/6), play33b x4, the report.
  10:48 PM the lead built 1dd2e361c's test link here (scratchpad r108, 418 files, 9 new/changed, 9 removed vs the last publish,
  EXIT 0) and runs bare33 + play33b in four shapes on it (scratchpad play/R108).
- ENG-34C, session_01FhBbYM95CHSWswJsbD73Yr, Opus high, base fc3980127, t-eng-34c; brief briefs-1208/eng-34c.txt. Started 9:34 PM:
  notes you hear (a voice per note on the audio clock, the drum's way), a band layer per clean phrase, Easy's every-other-note.
  CHECKPOINT 1 ~10:19 PM, push ~12:34 AM, hard stop ~1:34 AM.
  CHECKPOINT 1 9:43 PM ACCEPTED 9:44 PM (RED 5ab5fdc92: humMusic.test, the module not there). Ruled: pitch = the lullaby's notes in
  phrase and beat order, no new data; an early TRUE note rings on its beat; on a hum stage the recorded piece and the drum rest, the
  live band is the music, the cave's ambience stays; 2-9 and threadless World 3 stages sound exactly as before (a test).
  9:58 PM progress (REPORTED): code pushed t-eng-34c 469d1539d; humMusic 10/10, humSound 2/2, humBus 4/4; 12 plants all red; tsc,
  generalitycheck, vite, chunkcheck PASS; 2-9/3-2/3-1 sound and music traces hash the same as the base; an hour of band play makes 1
  young collection. Its proof log caught two faults, fixed: a set-back outside a phrase now drops the band; Easy's band follows his
  notes. Touch to sound: early TRUE note up to 150/250 ms (ruled), all else 67 ms at most. Asked for: the note list per phrase, and
  the ambience shown in a trace on a hum stage. Running: 214 test files and the lock.
  10:19 PM LEAD'S LOOK (branch read): cc144b5e5 carries the note list per phrase (creep beats 4-9 = tune 1-6, D5 E5 F#5 F#5 E5 F#5;
  climb grab A5) and logs/ambTrace.txt: CHECKED in the log, on the hum toy the ambience runs, every recorded stem 0, drum 0, hum voices
  grow and the band reaches 3; 3-2 and 2-9 keep stems 1.00 and the drum. Waiting on its 214 files and lock.
- ENG-34D, session_01FhBbYNPYsEinQqLpVFXdLj, Opus high, base fc3980127, t-eng-34d; brief briefs-1208/eng-34d.txt. Started 9:34 PM:
  the exit replays his song (gold/pale), the card's per-phrase tally, no new words. CHECKPOINT 1 ~10:19 PM, push ~12:04 AM.
  CHECKPOINT 1 9:46 PM ACCEPTED 9:45 PM (37ae33d88, RED 6 of 11 on base). Ruled: the card WAITS for the replay on a hum stage (6 s at
  most, any tap ends it; the brief's 'never hold the card' was wrong: the replay played under a 74% scrim); evenly paced, not one
  blur per phrase; stages without hum phrases: the card exactly as now.
  REPORTED 9:51 PM (b6911786d): built; pace half a beat a note at most, 6 s at most (25 notes: 0.207 s a note); the tap = a new
  punch/jump/kick press. The camera stays on Pokey (ruled 9:51 PM): earlier phrases are heard, not seen; the camera back along the song
  joins 'Dot flies the lit cave' (the Dot-in-the-light job).
  9:59 PM STILLS CHECKED by the lead (6113e0b98, reference/qa-reports/ENG-34D/pics/): sideways replay shows the climb thread gold
  with beads at the left edge; the card upright shows "0/6" pale and "4/4" gold pills on the parchment, readable, nothing cut (its own
  fix: the first pills were near-invisible). Upright mid-replay shows no thread (the ruled camera limit). Running: 283 files, lock.
  10:21 PM: its lock pushed (4d2c085ff): base fc3980127 vs head b6911786d, 102/102 unchanged (REPORTED in the commit).
- ENG-34E, session_01FhBbYPJLsDPkPFui5niSRW, Opus high, base fc3980127, t-eng-34e; brief briefs-1208/eng-34e.txt. Started 9:34 PM:
  the phrase check (every note reachable on its beat at 85 px/s, both settings; no hazard in a phrase's reach) + a TRUE new-player bot
  and a careful bot on both toys, with never-stuck guards. CHECKPOINT 1 ~10:19 PM, push ~12:34 AM.
  9:42 PM finding: the bar toy's pool lies inside the start phrase's reach on purpose (34A's splash tests). Ruled 9:43 PM (A): the
  ledge row names its put-back stretches (a general field, itself checked); one field on barHarness 'start', no geometry moved.
  CHECKPOINT 1 9:51 PM ACCEPTED 9:51 PM (daa857665): phraseCheck flown through InputEngine both settings, plants refused by name; NEW
  PLAYER and CAREFUL bots finish both toys 16/16, 0 rescues, never-stuck guard 8 s (REPORTED). No piece fault yet. Asked: the new
  player's 129 splashes per phrase (a looping phrase would be a piece finding), the CHILD tier.
  9:53 PM answer (REPORTED; plainBots.test now FAILS if a phrase sets him back on its ledge 3 times running): no phrase loops him (0
  put-backs on any phrase ledge, every bot, both toys, both settings, 16 seeds). Its splashes are all at the toy's two lianas; the
  longest run is 22 in a row at liana 2 (Normal, seed 8), 12 on Easy (seed 14); the careful player's longest is 1. No tiers yet.
  Ruled 9:55 PM: the liana is an old piece and not this job's (finding logged in Next 6); YES to a CHILD-thumb variant (castBots'
  child press and timing, both toys, both settings, 16 seeds, same failure rule) in this job; new push time to come from it.
  10:02 PM CHILD (REPORTED, 186332b40): every child run exits, 0 rescues, 0 lives; but the 3-running rule trips on Easy seed 3:
  4 running onto 'creep' (hum toy) and 3 onto 'start' (bar toy's named pool). Cause (traced by it, toy geometry read by the lead):
  the creep's root starts 44 px before the ledge's lip with water 50 px under, so a late press walks him in. RULED 10:04 PM:
  (1) phraseCheck refuses a phrase whose first catch from below has no floor under its whole count-in stretch; the hum toy's ledge
  floor runs on under the root to the first note (nothing else moved; shared file, every line listed); the child rerun, any bot lip
  aim stated, not tuned. (2) A named putBack stretch is exempt from the 3-running rule; putBack on a shipping-registry stage is
  refused by a test. Push 12:35 AM unless it says otherwise.
  10:07 PM both in (REPORTED, 6ebf82223; phraseCheck 9/9): rule 0 refuses the old creep by name; the toy's water now starts at each
  setting's first note (1979 Normal, 2030 Easy; HUM_TOY.water [2030, 2500]); 34C's humSound.test:103 drops him at water[0]+300 =
  2330, open water both settings (merge-box note); 34D uses no water x. putBackFaults over the registry: 3-2, 3-3 none; plant refused.
  10:09 PM finding (REPORTED): with floor under the count-in, the first creep thread is touched ON FOOT (it hangs to y 692), so
  hum.test KEEP THE BEAT fell to 60/160 clean (all reach the shrine). RULED (A)+(C): rule 0b refuses a crept note a standing body can
  meet; the toy's creep threads end 10 px over the root line (570 Normal, 590 Easy), nothing else moved; KEEP THE BEAT back to 160/160
  with no number moved, else stop; 34C humSound and 34D humReplay run against it in a scratch tree; one still of the hanging touch.
  10:10 PM (A) collides (CHECKED by it): thread.ts refuses a thread under 40 px; hum.test:210 needs the hanging touch; the window
  that fits all is y 597-600 on Easy, 3 px. RULED 10:11 PM (R), replacing (A): the threads stay as at 6ebf82223; the FLOOR ends a
  standing reach (computed from his body box and the touch test) short of the first creep note, the water starts there; rule 0
  amended to "floor from the root's near end to where 0b allows, at least most of the count-in" (bound said by it); 0b unchanged.
  10:13 PM (R) built (REPORTED): STAND_SHORT 31.5 px (half body 22 + a frame of run 9.5; flown 14.7-14.9 px past an end); floor ends
  Normal 1947.5 (90% of count-in), Easy 1998.5 (92%); bound 3/4. 0b also caught Easy's LAST creep thread 2 px before the far bank
  (already so at 6ebf82223). RULED (S): Easy's far bank starts at 2529.5 (Normal 2500), the rule stays strict.
  10:17 PM STOPPED (REPORTED, dea7feea9): KEEP THE BEAT 117/160: a running lip jump carries him 48-66 px past note 1 in the air.
  34C humSound 2/2 and 34D humReplay 7/9 (2 fail, inherited or not: asked) on scratch merges. RULED 10:18 PM (U)+(V): 0b's reach
  adds the flown running-catch carry per setting; the toy's floor end is computed from the same reach; rule 0's bound 2/3. STOP
  RULE: if KEEP THE BEAT is not 160/160, no fourth geometry; the trace comes to the lead (this or the base toy with another child fix).
  10:20 PM carry FLOWN (REPORTED): a running lip jump holds the root 33-52 px past the floor's end on time, up to 116.5 px with the
  forgiveness frames (both settings). 34D's humReplay is 9/9 on its own head, so its 2 reds were the toy's. RULED (Y): carry 116.5
  + a frame; floor ends Normal 1853 (61% of count-in), Easy 1904 (66%); rule 0's bound 3/5. Bar: KEEP THE BEAT 160/160, humReplay
  9/9 and humSound 2/2 on scratch merges, no number moved, the child per phrase, the still.
  10:24 PM STOPPED (REPORTED, 7bdfc7f81): KEEP THE BEAT 158/160; all else at the bar (phraseCheck 12/12, plainBots 5/5 with longest
  run 1-2, humReplay 9/9 and humSound 2/2 on scratch merges). The 2: a child's late press PLUS his double jump carries 142-186 px.
  RULED 10:25 PM (1), the last carry: REACH.carry = furthest hold over every jump the engine allows (on time, late, double at any
  frame), flown per setting; rule 0's bound 1/3; stop before building if under 1/3. Not (2): the child's walk-off follows his lip aim
  wherever the lip is (its finding). Not (3): no number moves.
  10:26 PM the lead opened its (Y) still (hang-note1-sideways): Pokey hangs on the root at note 1, the floor's end at the left
  pillar, the thread read thin with its beads; nothing cut. Dot's dark-zone card sits over the water in the toy (a toy matter).
  10:26 PM STOPPED before building (REPORTED): the furthest hold over every jump (a late press plus a late double jump) is 337.6 px
  Normal / 411.3 Easy, longer than the count-in, so no floor can satisfy rule 0 and 0b together. RULED 10:27 PM: (1) the toy back to
  fc3980127's creep (water from the lip at 1700), keeping only (S); (2) RULE 0 REMOVED (its premise wrong: the child's walk-off follows
  his lip aim wherever the lip is); 0b cut to the natural approaches, standing and the ON-TIME running jump (carry 51.8/42.8 + a
  frame); a late or double scramble earns a soft note; (3) plainBots' rule recast: FAIL if any bot is set back on more than half its
  attempts at a phrase (a loop); runs of 3+ are listed for the help ladder, not failures (3 running measured luck at a 25% late
  press); (4) KEEP THE BEAT 160/160 unchanged. LESSON: four toys in an hour chased a rule built on a guess; the first finding (the
  child's lip aim) already said it.
  10:30 PM built (REPORTED, d5d12f400; phraseCheck 12/12): the toy differs from fc3980127 only by Easy's far bank (2529.0); rule 0
  gone with its comment; on-time carry flown over every phase of his last step: 69.2 px Normal, 55.3 Easy (same definition, pinned);
  both 0b plants refused by name. The bar running.
  10:34 PM BAR MET (REPORTED, d5d12f400; logs 1daa301f5): 56/56 incl. KEEP THE BEAT 160/160 clean, the base's own numbers; 34C
  humSound 2/2 and 34D humReplay 9/9 on scratch merges; tsc, generalitycheck PASS. Child on 'creep': Normal 4/20 tries set back
  (20%), Easy 10/26 (38.5%), longest runs 1-4: listed for the help ladder. The lead opened the final still (sideways): Pokey hangs on
  the root over the water at note 1; the threads read faint (34B's stand-in; the painted art job). Left: lock, importers, report.
- 10:52 PM LEAD'S LOOK (branches and logs opened): REL-0108 543b99d10 (CI 29/29 logs pushed). ENG-34C: a container restart at
  ~10:25 PM killed its test run at 1,436 results, 0 fail (partial log kept, d9aa079ab); restarted 10:26 PM, waiting on it (its
  transcript read; $11.97 so far). ENG-34D 5ee3d62ab: 283 files, 2327 tests, 2318 pass, 5 fail = validate.test's 5, red alone on base
  fc3980127 and on ciTests.known (REPORTED). ENG-34E 4e3047b47: lock 102/102 on d5d12f400 (REPORTED). Next look 11:22 PM.
- ENDED: ENG-33V ACCEPTED 9:47 PM, archived ($28.59, 1 h 25 min). t-eng-33v e188e6801 (code head be48b34d0). CHECKED by the lead: its
  gait.ts change read; its stills (at the leg, not air; the foot held high; frozen under its belly); the built page of e188e6801:
  bare33 x4 to the exit 165-169 s with runs 2 and 3 walking, play33b x4 182-188 s, all 0 deaths, 0 trod, 0 page errors. REPORTED:
  16 gait files whole, 3-3 bare 320/320, obedient treads 0/80, lock 102/102, drawcheck 48/48.
- ENDED: ENG-34M ACCEPTED 9:34 PM, archived ($4.84, 1.3 h). t-eng-34 9c361266a, code head fc3980127 = main 0.10.7 + 34B 8d8937cea +
  34A b4a3ae168 (one conflict, rolled.units.json, all three lines kept: CHECKED). CHECKED by the lead in its logs: lock 102/102
  unchanged; 192 files 1647 pass / 2 fail, the 2 the mixer reds on ciTests.known.json (red on main, not run by CI); drawcheck 48/48
  PASS. REPORTED: tsc, generalitycheck, timecheck PASS; 0.10.7's gait files all green.
- Rate limit: ENG-34M's session showed the seven-day limit at "allowed_warning" (9:34 PM). Watch it before starting more.

## Next, in order
1. REL-0108 (running): the 0.10.8 candidate. The lead approves its whatsNew lines, plays the built candidate, publishes EnK5 from it,
   tells Matt in plain words with a picture; the PR only on Matt's "push".
2. ENG-34C/D/E's checkpoints and pushes; then ONE merge box (34C + 34D + 34E onto t-eng-34, thread.ts is shared by all three).
3. 3-4's other pieces, not yet briefed: DOT IN THE LIGHT (she waits in each lit ring Pokey makes; her wings flash the count-in;
   she flies the lit cave at the end; design rows 16-17); starts when a lane frees (four lanes). The PAINTED ART (HF, the lead):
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
