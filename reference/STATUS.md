# Status (one page; rewritten, never appended). Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Mon 12-07, updated 4:00 PM ET.

Rules: `reference/RULES.md`. CHECKED = the lead saw it himself; REPORTED = a helper said so. Every time here comes from `date`.
Today's full log to 12:59 PM: `reference/archive/status/2026-12-07-midday.md` (morning: 2026-12-07-morning.md; earlier days beside it).

## Matt's rulings (standing)
- World 3 goes one level at a time, each released when ready (pieces, then the level, then its release). 3-3 now; levels built direct.
- Every new Dot/Pokey line needs Matt's word. Painted art: Hugging Face first; the HF allow rule needs his own words ("add the Hugging
  Face rule"), not given yet. "Just make decisions"; "100% urgency"; "solve the WHY". Only "push" is his.
- Mon 10:59-11:00 AM: every builder on Opus 5.5 (engine role `engine`, high; xhigh for the hardest); Fable 5.2 an ADVISOR only
  (role `advisor`), never builds (a7b16721b). Fable's limit resets Wed 12-09 2 AM ET.
- Mon 12:56 PM, Dot's 3-3 rule line (his pick): "When it walks, we walk. When it stops, we freeze."

## Promised to Matt
- MON 6 PM "ready for push": MISSED (told 12:58 PM). NEW: a fixed 3-3 on his test link BY ABOUT 7 PM TONIGHT, after the lead plays it
  as a new player to the exit. MET 3:18 PM (link republished from the frozen head after the lead's 6 plays). Pictures of the new cue BEFORE it goes on his link. It ships only after he plays it and says "push".

## 0.10.7 IS ON HOLD: MATT CANNOT GET PAST 3-3's START
- Matt 12:51-12:56 PM: "I just keep dying over and over" ... "how would you even see that thing? ... It walks off the screen ... I think
  the whole stage is broken."
- CHECKED by the lead (play/naive33.mjs, the built 06e936dac, Normal upright, a new player holding RIGHT): put back to the print at
  x 2612 at 12.8 s, then EVERY 2.0 s for 90 s (40 put-backs, never past x ~2934). Upright the view is ~700 px of world: he sees the
  giant's hind legs, then it walks out of view, still hears him, and stamps from off-screen. Dot's ledge line never says the rule.
- THE WHY: every check that passed 3-3 plays BY the rule (the lead's plays, the tier bots, the played tests); none plays as a new
  player. STAGE-RULES says the first appearance of a mechanic is taught; it was not, and the cue was not in view upright.
- THE FIX: ENG-33Q (brief briefs-1207/eng-33q.txt): the rule said in Matt's words on the ledge and after the 2nd put-back (then every
  3rd), on every setting; the cue in view near Pokey; the giant waits for him and never walks off; no hearing from off-screen; a
  new-player bot (holds right until Dot's card, then reads only the on-screen cue) reaches the shrine on every tier, both settings,
  seeds 1-16, with a plant. Engine first, then 3-3's data.
- 0.10.7 as frozen (7618745fe, run 47860755712 green 29/29) does NOT ship. After ENG-33Q: re-freeze 4 (merge t-eng-33q --no-ff), the
  full candidate run, the lead plays it as a new player and by the rule both ways, Matt's link rebuilt, Matt plays, "push".

## Lanes (4:00 PM): NONE running. REL-33 done, archived 4:00 PM ($37.11). Waiting on Matt's play and "push"
- ENG-33Q session_01FhBbYNVtcf4xLAgeN3qyqy (Opus high, tags engine), base release-0.10.7 ad36ad591, branch t-eng-33q [skip ci].
  CHECKPOINT 1 (plan + before/after stills of the cue) by 2:15 PM; push 4:30 PM; hard stop 5:15 PM. Started 12:59 PM.
  1:36 PM CHECKPOINT 1 pushed 2e569ce4a (early). THE SIGN: a snowflake in a ring over Pokey while it stops (grows in on the
  announce, orange-red ring if heard; nothing while it walks, waits, or is off his screen); code-drawn, no camera change. Built: it
  keeps to him (stands, not listening, until its body is back in view); hears only what is on his screen (every giant); the rule
  said again after put-backs 2, 5, 8 (a must, every setting); LINES_33.rule at x 2150; realPlay runs the camera on gait stages.
  1:37 PM CHECKED by the lead: gaitLearn + directLevel33 + gaitKeep 27/27 EXIT 0 on 2e569ce4a; the diff read; every still looked at.
  REPORTED: new player 224/224 to the shrine (7 tiers x 2 views x 16 seeds), plant fails, gaitBots 11/11, tsc, generalitycheck.
  RULED 1:38 PM: the sign accepted; its flag (a holder who runs past its head is out of its hearing; one MIDDLE Easy run got through
  with 2 put-backs) ACCEPTED, fairness first, a rough spot. Rough spots for the report: Dot sits on Pokey upright; upright while it
  waits only its hind foot shows. Pictures sent to Matt 1:38 PM. Next: lock, sayspage, drawcheck, files whole; push when green.
  1:59 PM pushed 115442d61: gaitKeep.test plays the rule said again on the toy row in the real engine (REPORTED 9/9, red on base).
  2:12 PM CHECKED by the lead, REHEARSAL on the built test link from 115442d61 (not published): play/learn33.mjs, a NEW player
  (holds right until Dot's rule line is on his screen, then reads ONLY piece.hush, the drawn sign, plus the floor): Normal upright,
  Normal sideways, Easy sideways, Easy upright (2:34 PM) ALL 4 TO THE EXIT, 0 put-backs, 0 hits, 0 lives lost, 0 page errors; he knew the rule at x ~2160
  (the ledge, before any put-back); Normal upright cleared 2:59, 27/27 petals. The holder who never stops (naive33, 120 s): still put
  back every 2.0 s (55), by design (the rule is the game); Dot shows the rule on the ledge and again on his put-backs; 0 page errors.
  2:30 PM: ENG-33Q running the whole src unit suite (its log); no push since 115442d61.
  2:53 PM FINAL pushed 29b63409f (REPORT.md). REPORTED: lock 101/102, 3-3 only (gaits, proto.hints); realPlay's camera only on
  3-3 (1 of 102 stages has a giant); sayspage 3-3 four settings PASS incl. every must; drawcheck PASS 48/48; gait files 151/151;
  gaitLearn 224/224; tierBots 9/9; tsc; generalitycheck. 3:20 PM (REPORTED): the whole unit suite GREEN on 115442d6 (same
  source as 29b63409f): 4961 tests, 4958 pass, 0 fail, 3 todo, EXIT 0, 100 min. ENG-33Q DONE, archived 3:30 PM ($25.18, ~2.4 h).
  2:54 PM CHECKED by the lead: since 2e569ce4a only gaitKeep.test.ts + the report changed (game code = what I rehearsed);
  gaitKeep + gaitBots 20/20 on 29b63409f. ACCEPTED. 33Q finishes the unit suite, reports, stops.
  2:54 PM REL-33 told: RE-FREEZE 4, merge 29b63409f --no-ff, its checks, the freeze push without [skip ci], the full run.
  2:56 PM REL-33 (REPORTED): merge 3 = 6dfabdca6 (ad36ad591 + 29b63409f), no conflicts, no file deleted, tsc 0; checks running.
  What's New: no line wrong, Matt's five stand. New clock (2:56 PM): freeze ~3:20, run done ~4:30, report 5:00, hard stop 6:00 PM.
  3:10 PM FROZEN 4: release-0.10.7 d779ff6aa (= 6dfabdca6 outside REL-33's folder; src/tools/.github = 29b63409f, CHECKED git diff).
  Candidate run 47908108529 started 3:09 PM on head_sha d779ff6aa, event push (CHECKED gh api). REPORTED on 6dfabdca6: tsc, registrycheck,
  directLevel33 16/16, gaitKeep 9/9, gaitLearn 3/3, gaitBots 11/11, tierBots 9/9; lock vs main 3264/3264 builds, 101/102, 3-3 only.
  3:13-3:17 PM CHECKED by the lead on the built test link from d779ff6aa: learn33 (new player) ALL 4 SHAPES TO THE EXIT, 0 put-backs,
  0 hits, 0 page errors, knew the rule at x ~2160; play33b by the rule Normal sideways to the exit, clean; naive33 holder 90 s: put
  back 40 times (by design), Dot's rule shown on the ledge and on his put-backs. Frames looked at (the sign, the closing, Stage Cleared).
  3:18 PM MATT'S LINK REPUBLISHED from d779ff6aa: artifact 6f9a6a43 version 1796674686-c152 (10 sent, 9 removed, 417 files; over
  1796655381-dc9e); build.py --published run.
  3:30 PM REL-33 (REPORTED) on d779ff6aa: sayspage 3-3 PASS default + all, 4 settings, the rule (a must) on the card within 0.1 s;
  BASE build + chunkcheck PASS; build:store EXIT 0; test link build + smoke OK; 4 stills 0 errors; validate pair = main's 12. Tip
  4d718249d [skip ci] (report only).
  3:48 PM REL-33 END: FREEZE 4 GREEN. 3:49 PM CHECKED by the lead (gh api): run 47908108529 completed success, 29/29 jobs,
  head_sha d779ff6aa, 35 min wall (20:09-20:45 UTC). Tip 115ed27b1 = d779ff6aa outside REL-33's folder. REPORTED: suite 4,961, 0 fail
  (4,952 + gaitKeep 9); rolled 555 (552 + gaitLearn 3); every cap under 80%; funcheck identical to main; Play Store item 8 NOT RUN.
  PR text read whole; posted copy = scratchpad PR-BODY-final4.md (H1 dropped; the lead's plays CHECKED; 3 new rough spots; this
  session's attribution). 0.10.7 READY FOR MATT'S "push". REL-33 told to stop; the lead checks the runs + APK after the merge.
- REL-33 session_01FhBbYNsnVYeNjsit3kqNV4 (Opus xhigh): 2:54 PM RE-FREEZE 4 started (merge t-eng-33q 29b63409f; checks; full run).
- ENG-34A-2: DONE, archived 2:01 PM ($20.99). Final report t-eng-34a b4a3ae168 (REPORTED: on c25492ded the lock 102/102, inspect
  349/350 + 1 todo, 154/154 src importers; padRide 27/27 CHECKED by the lead 1:04 PM). 3-4's pieces; waits for 3-4's merge.
- ENG-THUMB-2: STOPPED 1:05 PM and archived 1:05 PM ($22.24, ~2.0 h). Final push t-eng-thumb 0f87fe6ca (CHECKED ls-remote; code head
  1945cc193, nothing in src/tools after it). NOT MERGEABLE. REPORTED: thumb toys red->green; lureBots 8/8; snapRide fixed; calibration
  re-recorded, no verdict changed (child Normal 3.3 vs 3.4); lock 102/102. 12 still red (none on base), named in its REPORT.md:
  group C darkBots:220, cageBot:56, hopJudged:752/823; group B darkBots:259/461, gaitBots:81, padRide:84, riverRide:285, wheelBoard:115,
  wheelStepOff:96; wheelRide:26 a NEW case (top kid normal v2 left a bucket), not traced; snapGo's flee test reads p.x. The follow-on job.
- ENG-34B-2: DONE 12:51 PM (8d8937ce), archived 2:01 PM ($11.67). Takes 34A's c25492ded when 3-4's pieces are put together.
- USAGE: the account's seven-day limit reads "allowed_warning" (resets Wed 12-09 2 AM ET). No new lanes beyond ENG-33Q; no advisor calls.

## Next, in order
1. Matt plays 3-3 on his link (d779ff6aa since 3:18 PM). On his "push" (only then): gh api POST pulls, base main, head release-0.10.7,
   draft false, title "Release 0.10.7: a new World 3 stage, Footprints in a Circle (3-3)", body = scratchpad PR-BODY-final4.md; check
   mergeable_state clean; link to Matt. He merges. If he finds something wrong in 3-3: that is the next job, before any PR.
2. After his merge, the lead: the three runs on the merge commit (deploy, pages, APK), the APK on Releases, the live title 0.10.7,
   Matt's link rebuilt from the merge commit; every live t-* line takes the new main (release.md 8).
3. Matt still to give: "add the Hugging Face rule" (the painted giant); his answer on Skip tips hiding a level's own story lines.
4. Then 3-4's pieces (34A c25492ded + 34B 8d8937ce, merged together; plus a new-player bot for each new mechanic), ENG-33N (the exit
   waits for the last story card), THUMB's follow-on (B/C groups, snapGo:6120).
5. Follow-ups: why drawcheck went 6.5 -> 24 min (17.8 on freeze 4); a release-* run behind t-* runs (freeze 4's ran alone: 35 min);
   3-3's upright framing (40% dark ground; only the waiting giant's hind foot shows); Dot over Pokey upright; t-eng-33k's owed CI.

## Scoreboard (RULES: levels live / hours per level / dollars per level)
- World 3 levels live: 2 of 9 (3-1, 3-2; 0.10.6). 3-2 built direct as data: ~2.2 h of builder time. 3-1: weeks.
- Dollars: 0.10.6's release push about $213 for 3-1 + 3-2. 3-3's pieces about $131 (ENG-33A, ENG-33B, ART-33) + DIRECT-33S $31.69 + ENG-33Q $25.18 + REL-33 $37.11.

## Lessons today (each one changes how we check)
- A check that plays BY a rule cannot catch a rule nobody is told. Every new mechanic gets a new-player bot: it does not know the rule
  until the game shows or says it, and it must still get through (ENG-33Q builds the first; 3-4's pieces get one before 3-4 starts).
- Rulings a lane waits on go at priority "now" ("next" waits for the helper's turn to end: 12:15 PM miss).
- Times only from date in the same step (11:31 AM miss: a typed "11:32").
