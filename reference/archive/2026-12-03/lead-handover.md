LEAD SESSION (blockers route here): session_01FhBbYNaMzqjyr4Y3Ldjhke (from 12-03 5:45 PM ET; Matt replaced the lead; the NEW lead writes its id here and moves this one to line 2 as the backup)
Backup lead: session_01FhBbYMA2VnzJXGxeHFhKxi (lead 11-27 2:39 PM ET to 12-03 5:27 PM ET; questions of fact only; each message is a paid turn at about 260k context)
Backup lead: session_01FhBbYN2CVHnFXg7XzqKXpM (lead 11-14 6:03 PM ET to 11-27 2:39 PM ET; questions of fact only)
# Turnover note: the lead (PM). Last handover: 2026-11-12 late evening by session_01FhBbYP63h7cCX8DyW69stq (rotation; Matt)

Read this, then reference/STATE.md (newest at the bottom: every decision tonight is dated there), reference/plans/ENGINE-PLAN.md
(the plan, with "THE PLAN AS TOLD TO MATT"), reference/plans/MAP-REVISIONS.md (the map's changes and Matt's 84 ideas judged),
reference/TEAM.md "Cost rules", LESSONS.md D45. The lead never touches code (Matt 11-11); it plans, dispatches, checks, decides.

READ FIRST: reference/notes/lead-retro-2026-11-27.md (your mission: 2-hour levels; trust no helper; the last lead's failures and the
higher bar you start from). This block is the status only.
## TAKEOVER (12-03 5:49 PM ET by `date`; the lead session_01FhBbYNaMzqjyr4Y3Ldjhke; this block wins over everything below)
MATT 5:45 PM ET: the last lead got nothing done; the goal is 2-HOUR LEVELS; engine builders (Fable) work AHEAD and finish every piece a
world needs; level builders come behind and only build levels; an engine-wide fault is fixed in the engine once, never on one level.
THE NUMBERS (LEVEL-LOG, MEASURE-1127): 2-6 37 helper-h / $399 (the lay 8.7 h); 2-7 31 h / $393 (the lay 0.6 h); 2-8 22 h / $237;
3-1 26 h / $259 before its build began. The lay is 1-3 h; the rest is engine made for that one level, merging, and reds.
RULED 5:47-5:49 PM ET (all three members told to report HERE):
  REL-0106: What's New 'Into the Grotto' 5 lines APPROVED; finishProbe test 2 = the property-based plant rel-0106-replant-prop 324a9a7fe
    APPROVED (no seed number); artUse red = option A, the grotto mouth as DRESSING ONLY at 3-1's start, lock must stay IDENTICAL, two
    stills to the lead by 6:45 PM ET before it enters the candidate; not clean by 7:15 PM -> the lead decides if 3-1 slips. Green by 9:30 PM.
  READY-32: carry the four t-kit-w3b commits onto t-build-32: YES. Owes at ~6:45 PM a plain list of every engine piece 3-2 needs that
    is not landed on t-eng-w3. No engine-wide fix on t-build-32.
  PERCH-e: stills opened by the lead: vine + smudge + bottom edge ACCEPTED; SENT BACK for the hard-edged rectangle on the stump top
    behind Pokey (1-4 and 5-8, all three panels, older than its change): name what draws it, fix at root, before/after pair. Merge HELD.
    The stump fix does not ride 0.10.6.
3-1 RELEASE SLIPPED (6:03 PM ET by `date`; the lead's ruling A on REL-0106's blocker, both misses checked by the lead on 0721eec5e):
  registrycheck fails 3-1 twice and CI runs it: 'drawcheck' (3-1 is no limits.json scenario; R-165.649, open since 11-30: art drawn
  more than 2.5x shrunk 45.6/frame upright, 76-78 sideways, limit 32) and 'flown' (no judged scope). The old packet's red list missed both.
  NEW DATE TOLD TO MATT: 0.10.6 ready for his push FRI 12-04 by 1 PM ET. REL-0106 tonight: JOB 1 fly 3-1 + judged scope (one scope for
  all of World 3 if it can be) + ONE list rebuild + re-proofs; JOB 2 R-165.649 ship each over-shrunk piece at drawn size, 3-1 into
  drawcheck's scenarios, drawcheck alone, before/after stills of two pieces to the lead; then registrycheck first, then the full gate.
  ROOT (CI row owed): a release date was promised before `registrycheck --stage <id>` (seconds) was run. COUNTERMEASURE (to write into
  PM.md + release.md, a check first): no date for a level reaches Matt until the lead has run registrycheck for that stage himself.
  READY-32 told to run `registrycheck --stage 3-2` now and list every miss with its engine-gap list.
  GROTTO MOUTH: stills opened by the lead (t-rel-0106-notes 4637cfe34), ACCEPTED; data row w3decor on the stage row, 12 lines, general.
  WHAT'S NEW title = 'Down into the dark' ('Into the Grotto' fails playerText.test:220, a bare stage name).
  PERCH-e: root found = the climb trunk's 30 px overshoot above a perch (protoArt.ts climb loop), every world; fix 6b0455673 with
    climbTop.test.ts (RED on 82fd17510); sheet opened by the lead, ACCEPTED (4-2 strip + 10-1 post named for those worlds' passes,
    R-165.692). NO merge tonight: proofs on the final head, FREEZE, lands on t-eng-w3 in the 12-04 morning batch.
LANES AT 6:19 PM ET (by `date`): REL-0106 HANDED OVER at its line (get_session: 494,801 used, $23.05, unpushed_work TRUE though its three
  heads are on the remote by the lead's ls-remote: release-0.10.6 0721eec5e, t-rel-0106-w3scope 519b26859, t-rel-0106-notes 51860c6bb;
  NOT archived until the lead knows what is unpushed). Its JOB 1 found: with 'normal-w3' in (ONE scope for all of World 3, the lead's
  ruling), registrycheck's 'flown' miss is gone, but gapFor on a judged stage gives a drop no extra air (pipeline.ts:186-190), so 3-1's
  signature leap (120 px over a 160-180 px drop) is unlayable on Easy (band 114). RULED (2): fix the ENGINE now, not the brick.
  STARTED 6:18 PM: ENG-DROP-a session_01FhBbYLz2ymKMLKnT8mGAMu (engine xhigh; base t-rel-0106-w3scope 519b26859; branch t-eng-dropair,
    NOT t-eng-drop: that name is an older branch f7e76b765402, the lead's brief miss, corrected by message): gapFor credits a drop, real
    flights at the limit, every SHIPPED lock identical or STOP, RED-first test; then 3-1's lock + yield; no list rebuild.
  STARTED 6:19 PM: READY-31-a session_01FhBbYJZERRfYE8Jp56p4Eh (integration high; base release-0.10.6 0721eec5e; branch t-ready-31):
    A the suite's red list in 6 shards, each red classified; B darkBots/darkHarness (+ sporeBots) lay 3-1 as LISTED, assertions
    untouched; C R-165.649 art at drawn size + 3-1 into drawcheck (alone), before/after pair to the lead. TRAP named: catalog_master --merge.
  TOMORROW AM: one release box merges t-eng-dropair + t-ready-31, rebuilds 3-1's list ONCE, runs registrycheck then the full gate.
  READY-32 6:08 PM checkpoint (t-build-32 40f99065a): 3-2 is NOT ready: E1 R-165.616 growPlan's empty second root den; E2 the quiet line
    never routes a root (RULED: a creep is a beat, a route edge, route.ts:189-197); E3 R-165.638 topUpFoes in the teach window; E4
    R-165.640 Easy lays Normal's 8 ocelots; bricks A w3-shelves-dark (cave floor, way up 900 px back) and B w3-prowl-climb-high-dark-fern
    (no floor, 455 px pit); castBots kid N 6/10. Told: fix nothing, write the REPORT with which other W3 stages each bites, stop by 8 PM.
    3-2 does NOT go on Matt's link Fri 6 PM (told Matt 6:12 PM); its date comes with the 12-04 noon page.
  PERCH-d ARCHIVED 6:19 PM (idle, unpushed false, $7.83).
  THE LEAD'S MISSES TONIGHT (CI rows owed): typed a time (6:05) before reading the clock, fixed next commit; three commits made outside
    tools/team/leadcommit.sh; a brief naming a branch that already existed. Countermeasure for the last: ls-remote the new branch name
    before every create_session (a leadguard check to add).
CHECK-IN: trig_01GJNHNbmr4i7FWB3FFRWh9q (6:19 PM ET, one-shot; re-arm while a lane runs).

## LEAD TURNOVER (12-03 5:27 PM ET by `date`; Matt 5:26 PM: "You are being replaced". The outgoing lead session_01FhBbYMA2VnzJXGxeHFhKxi; this block wins over everything below)
DONE AT HANDOVER: 3-1 is on Matt's test link (EnK5, version 277, the game 61cb9e1fb on t-kit-w3a-at 498acd501; `build.py --published` run).
  The outgoing lead played seed 4 to the exit, Normal + Easy, upright + sideways, page errors 0 (stills in the lead's scratch only).
OPEN PROMISES TO MATT (made 5:05-5:25 PM ET today): 3-1 release PR ready for him to merge by 10 PM ET tonight; the stump fix on his link
  about 9 PM ET; 3-2 on his link FRI 12-04 6 PM ET; the written plan doc by 6:15 PM ET (Claude Doc https://claude.ai/artifact/W28vNEN3HySrwt6CVX6u9v:
  s1, s2, s7 filled; s3 World 3 stage by stage, s4 whole game to 12-31, s5 cost, s6 risks still PENDING; s7 still says "3-2 by 3 PM" and
  "3-1 in the 6 PM batch": both wrong, fix to 6 PM Fri and the 10 PM PR). The plan itself: item 0 below (date fixed 12-31, scope flexes).
RUNNING MEMBERS (they message '@parent' = the OUTGOING session; the new lead send_messages each one to report to it instead):
  REL-0106 session_01FhBbYMi3aZjUgJfEFzVQDJ (xhigh): release-0.10.6 = origin/main d64312fb2 + t-kit-w3a 498acd501 + t-eng-easy31-d
    51d5e00d0, rebuild 3-1's seed list (EASY moves 123 Normal rolls), version + whatsNew (it sends draft lines and WAITS for the lead's
    word), full gate; candidate green by 9:30 PM ET. Brief: reference/handoffs/briefs-1203/rel0106.txt.
    The PR is opened by the lead via `gh api` REST, not a draft, only on Matt's word "push" (he said he expects 3-1 out tonight: ask him).
    5:31 PM ET report, TWO DECISIONS WAITING ON THE NEW LEAD (told to hold both, keep running the rest):
    (1) What's New draft, title 'Into the Grotto', 5 lines checked against code by REL-0106: "New world: the Mossy Grotto. It opens with
        a new stage, Into the Grotto." / "This time I go down, down, down into the dark." / "When I stand still, the glowworms wake up and
        light the way down." / "Dot shows me how to climb down a tree: slide down at its top." / "On Easy, a ledge close to the wall now
        runs right up to it, so I never drop blind." Outgoing lead's read: accurate and in Pokey's voice; approve or trim.
    (2) Candidate 2735205b4 (tsc 0): finishProbe.test.ts 6/7 still red, now because seed 3's Normal roll FINISHES after the EASY fix (one
        of its named Normal movers). REL-0106 proposes re-planting test 2 on another no-way seed at the same assertion. Rule it against
        D151 (never re-pin a test by a roll number): the outgoing lead's view is that a plant found by property (a roll with no way out,
        searched, not hard-coded) is allowed; a fixed seed number is not.
    5:39 PM ET REL-0106: a SECOND red blocks 0.10.6, needs the new lead's ruling: src/game/artUse.test.ts:20 'unused art: W3
        src/game/w3PropsData.ts#grottoMouth' (same on 2735205b4 and t-kit-w3a 498acd501; the deploy runs it). Root: KIT-W3a-al bc132b13a
        deleted the hand-built 3-1 and with it the only draw of the grotto mouth; its commit ran a targeted test set, not artUse (D157's
        shape). allow.json is ruled out (law 22; knowncheck fails an added entry). Its options: (A, recommended) dress the grotto mouth at
        the listed 3-1's start (w3Arrive31), stills first, lock moves 3-1 only, drawcheck/paintcheck; (B) draw it elsewhere in World 3.
        Either is a look change Matt has not seen. Property-based test 2 is ready on rel-0106-replant-prop 324a9a7fe (no seed number).
        Logs t-rel-0106-notes 954eae2a0. The 10 PM PR depends on this ruling coming fast.
  READY-32 session_01FhBbYMrCyMbdduA8uvceYK (high): REDIRECTED by message to the REAL 3-2 row (t-kit-w3b-row32 33ccd1045, as t-build-32),
    not the placeholder draft; checkpoint ~6:45 PM ET (re-apply, tsc, tests), finish ~8 PM ET. The lead re-dates 3-2 at 10 PM and tells Matt.
    5:38 PM ET READY-32 asked for a ruling, NOT ANSWERED by the outgoing lead (it proceeds on silence after 20 min, its branch only):
    origin/t-kit-w3b f3ab61d16 holds more of the real 3-2 than row32 (c70685f18 fern hide, 2baea3ed2 + 2e3b9d4e5 teach lines,
    f3ab61d16 story rows); it will carry those four onto t-build-32 (e43388f51), each with its own test, then re-roll. On e43388f51 the
    real row throws at pipeline.ts:5250 (n9 'm' cover: no hide laid), castBots refuses every seed, libstage 0/12 clean (hide 12/12,
    quiet line 12/12). Outgoing lead's read: its plan is right (the real 3-2 is the whole kit, not the row alone); check its re-roll.
  PERCH-e session_01FhBbYM6QhtHnXRguchd4nj (stump fix): take cba0e0656 (removes the ghost vine); fix W5's hard flat bottom edge (soft
    alpha ramp) and W1's purple smudge; proofs by 8:30 PM ET. Found: catalog_master --merge from parts drops 209 master rows (file R-165.697).
    5:23 PM ET report: both done on t-eng-perch-e 1fe7ab638 (code 82fd17510): smudge was its own mask (now cut by the trunk's drawn box, not
    its picture); edge eases over 8 px. perchVine RED on 5bf012428 and cba0e0656, GREEN on 82fd17510 (1/1); perchBody 2/2; perchFooting
    1/1; tsc 0. Named MILD: a faint tone step on W5 at the branch junction. Now running proofs on 82fd17510 (readers, full suite, lock vs
    d's base, seedlist 1-4, drawcheck, paintcheck), then the merge on t-kit-w3a-perch. Judge its stills (stills/trio-*, zoom-*, pair-*).
  PERCH-c ARCHIVED 5:29 PM ET (idle, unpushed false). Its open item for d/e: full suite, readers and the lock compare on 92a5fce4f.
  Tail to archive after a fresh get_session shows idle / no run / unpushed false: PERCH-d session_01FhBbYNwH6awG54k9R6RDX8. It STOPPED
    5:34 PM ET, all pushed (t-eng-perch-d a7bf95de8, code 5bf012428); its readers (16/34), full suite and lock on 5bf012428 are UNRUN and
    are PERCH-e's to re-run on its final head. Its turn was still ending at 5:35 PM ET, so not yet archived.
HELD (do not land): WALL band trim d581d2576 (breaks listed 3-1 seeds 4 and 7 on fresh Normal); the INTRO rise work (t-kit-w3a-rise,
  cca4cf441: 9 false Easy refusals). Not started: K2 (World 3 READY table from t-design-33-35 / t-design-36-39; no w3.ts edit until
  t-build-32 lands), E1 (thorn vine, reference/packets/2026-11-25/ENG-VINE.md).
NOTIFIED 5:34 PM ET that a new lead is starting (each told: stay inside its brief, push at each step, start nothing new, report to the
  new lead once it messages them): REL-0106, READY-32, PERCH-e (hold the t-kit-w3a-perch merge until the new lead judges its stills),
  PERCH-d (push anything unpushed, then stop). These four are the only sessions with live work today. About 100 older child sessions
  (11-28 to 12-01) sit IDLE but not archived, with no live work; they were NOT messaged, because a message wakes each one for a paid
  turn. The new lead archives them (fresh get_session first: idle, no run, unpushed false) or asks Matt if he wants each one told.
CHECK-IN: the outgoing lead's one-shot check-in trig_01BR3bDyb3RPm7H4tMH2mMiw (5:45 PM ET) is DISABLED at handover; the new lead arms its own.
TONIGHT'S COSTS: WALL-g $7.78, INTRO-f $5.97, KIT-at $4.27, KIT-au $2.01, PERCH-b $8.55, WALL-f $11.21.

## RIGHT NOW (12-03 THURSDAY, written 2:38 PM ET by `date`; the lead session_01FhBbYMA2VnzJXGxeHFhKxi; this block wins over everything below)
MATT 2:06 PM 'Go ahead and continue' (R-165.682). TOLD MATT: 6 PM the HUD reading floor lands (+ owed stills); TONIGHT 3-1 on his link
EnK5 with the HUD floor + Dot's climb-down tip (6.5 s, was 17 s), lead plays it to the exit first; FRI 12-04 6 PM the three down-tower
generator fixes land (.663 / .665+.668 / .672) with ONE 3-1 list rebuild on the kit; then 3-2.
LANES (check-in trig_01BR3bDyb3RPm7H4tMH2mMiw, re-armed every 30 min; its prompt lists every lane):
 - LAND-1203-a (xhigh, t-batch-1203): rmchk 8a2e36ed6 + hud31 755c656ef onto t-eng-w3 1451a3bfa; drawcheck/buildcheck alone first; ff only if green.
 - ENG-INTRO31-a (xhigh, t-eng-intro31, R-165.663): GO'd build A (down beside a passing climbable trunk climbs), RISE 110, every way-down trunk rises, first met = introduce.
 - ENG-EASY31-a at its line (rule 4d toWall 80733d182, t-eng-easy31 e00d65c23); runs finish in its container, then archive. ENG-EASY31-b (xhigh, t-eng-easy31-b) takes the show-first stills, then a's counts. pipeline.ts Easy landing pad STAYS.
 - ENG-WALL31-a (xhigh, t-eng-wall31, R-165.672): flight test 0/2 -> 2/2; 3-1's list WILL move on Easy (a plan refused by the tower lay): expected, the 12-04 rebuild takes it; residual wrong-OPEN band to be counted (0 is the bar).
DOT rides WITH THE KIT (t-kit-w3a-as 263dbff0b), not the line batch (lessons.ts conflicts on t-eng-w3). After LAND: a kit lane merges Dot + the landed line into t-kit-w3a; the lead plays 3-1 to the exit (both settings, upright + sideways) and republishes EnK5 (v277).
OWED BY THE LEAD: the 3-1 retro (level.md W3 notes), LEVEL-LOG (W3a-as $2.89 + 12-03 rows), DATA-DAILY, the lead branch's merge from main, a CI row (LAND-1202-a past 320k context; restarts cutting runs).

## RIGHT NOW (12-02 NIGHT WRAP; SUPERSEDED by 12-03 above; written 8:15 PM ET by `date`, closed 8:25 PM ET: every lane archived, the check-in trigger trig_01BR3bDyb3RPm7H4tMH2mMiw DISABLED (re-arm it with the first lane); MATT 8:05 PM "Lets call it a night here soon" (R-165.681); the lead session_01FhBbYMA2VnzJXGxeHFhKxi; this block wins over everything below)
TODAY (Matt 9:30 AM, R-165.667: lean, real progress): MET. 3-1 is on his link EnK5 v276 (built from t-kit-w3a-aq 07bae7aa4 = the kit +
the 6 PM batch code e93f25a1a + list 91128d24; lead played seed 4 to the exit 4/4); MATT 5:23 PM "3-1 plays good" (R-165.679).
LANDED 8:08 PM: t-eng-w3 = 1451a3bfa; the kit t-kit-w3a = 708789804 (merge of it, src+tools = 3c1a98721) (ff from c8a6ee28d; code e93f25a1a = camera R-165.669 + head room R-165.677, both DONE); full gate run
green (LAND-1202-a REPORT on t-batch-1202; drawcheck alone 44/44; buildcheck alone both trees within noise). Base red: roadmapcheck
(R-165.680, ruling A; fix t-tool-rmchk 8a2e36ed6 already copied into the lead branch e099ebfb2; rides the 12-03 batch onto the line).
WAITING ON THE LINE FOR THE 12-03 6 PM BATCH (one landing lane, one full gate run; t-eng-w3 1451a3bfa is the base):
 1. t-tool-rmchk 8a2e36ed6 (R-165.680: roadmapcheck + knowncheck read failures fail by name).
 2. t-eng-hud31 755c656ef (R-165.678 DONE-on-branch: fix d3ded858f, HUD hearts + lives badge get the goal counter's .62 reading floor,
    every world; lock IDENTICAL, clipcheck PASS). OWED stills (named): sideways with Pokey pinned under the hearts + another world.
 3. Dot (R-165.664), SHARED code, all on t-kit-w3a-as 263dbff0b (its REPORT final; it holds t-kit-w3a-ar 4bb5ae7a1): lessons.ts asks the climb-down
    before the grab at a way-down top (46ec70bf1 + 69dfc4fdb); ruling A, the way-on lesson cuts in over a read teach card (a1f0fd44c).
    Sweep of ALL 3-1 layouts (400 runs): the climb-down is up at +6.53 s every time (was 17.1 s), held only by 'Stand still...'. OPEN GAP,
    NOT re-read (law 22): the strict bound (arrival + card 5.0 s + 1 s = 6.0 s) is missed by 0.53 s on every run, because 'Stand still'
    starts 1.53 s after arrival (it fires by place, at the same spot as the first trunk-down). FIRST JOB 12-03: one Content box from
    KIT-W3a-as's EXACT NEXT STEP: the 1.53 s breath, or the two teach beats sharing one spot (one new thing per spot), plus the walked
    sweep (tools/engine/climbDownWait.ts walked variant); then it rides the 12-03 batch.
 4. Then the kit (t-kit-w3a) merges the landed batch; the list rebuild only if the batch moves a roll (lock says).
THEN 3-1 READY polish: .668/.665/.672/.663, .673, .676 (wall art), .674/.675/.671; then 3-2.
OWED BY THE LEAD: the 3-1 retro (level.md W3 notes; members' Learned: show first even for logic fixes; a HUD piece with a number or a
life states its floor in hud.css with a test; GuideQueue is pure logic: sweep headless, not by page loads), LEVEL-LOG rows (LAND $14.56,
HUD31 $4.78, W3a-ar $6.20, RMCHK $2.95, KIT-aq $5.16, W3a-as $2.89; evening row in LEVEL-LOG, add W3a-as), DATA-DAILY, the lead branch's merge from main (PRs #77/#78/#81).

## RIGHT NOW (12-02 WEDNESDAY, refreshed 5:35 PM ET; SUPERSEDED by the night wrap above; the lead session_01FhBbYMA2VnzJXGxeHFhKxi; this block wins over everything below)
MATT 9:30 AM (R-165.667): lean, real progress. MET: 3-1 on his REAL link EnK5 v275 on the LANDED World 3 line (t-eng-w3 c8a6ee28d; kit
t-kit-w3a 2b65017c0, list dd6455a52: --check PASS 100, finish probe 0 refused, climb-down 100/100 both); the lead played seed 4 to the exit
4 of 4; MATT 5:23 PM: "3-1 plays good" (R-165.679). TONIGHT: LAND-1202-a (session_01FhBbYMeGsYc4utGULxwmNZ) lands the 6 PM batch on
t-eng-w3 (camera R-165.669 t-eng-cam31-b edc94e244 + head room R-165.677 t-eng-head31 45fbff157; one full gate run; lock expected
IDENTICAL to ENG-CAM31-b/lock-c8a6ee28d.json, readers 224). THEN a kit lane: merge it into t-kit-w3a, rebuild 3-1's list ONCE (drops
Normal 226, Easy 181/209; re-probes Normal 4/14/112/142/151/220), head room 0, --check, stand-in, stills; then the lead plays it and
republishes EnK5 and tells Matt one line. NEXT: R-165.678 (HUD under the petal glow), .664 (Dot queue), .676 (tower wall art), then
.668/.665/.672/.663, .673, then 3-2. Owed by the lead: the 3-1 retro (level.md W3 notes; LEVEL-LOG rows with costs), DATA-DAILY.

## RIGHT NOW (11-30 MONDAY WRAP, written ~4:15 PM ET 11-30; this block wins over everything below; the lead is still session_01FhBbYMA2VnzJXGxeHFhKxi)
MATT 10:05 AM: big progress, focus, set next week for 2-hour levels (R-165.627). 12:57 PM: 'At 90% now' (weekly limit; resets WED 12-02 2:00 AM
ET). He chose '2 engine lanes, stop ~97%' (R-165.652): ALL LANES ARE NOW STOPPED; nothing runs. 3-1's test link moved from Tue 6 PM to WEDNESDAY
EVENING (told). He asked 'what can we get pushed': no release (no World 3 level playable; the line is 600+ commits ahead of main d64312fb2 /
0.10.5, none in a shipped stage; lock 102/102); landings only.
LANDED TODAY ON t-eng-w3 (each freeze's totals files opened by the lead): b3c361eee the moonlight stair (+ World 3 verdicts on every roll, R-165.537)
-> 2d361eafe the shared World 3 bricks -> f042d8600 the thorn shelf mechanics (R-165.604 b) -> 0cf2f2622 3-1's look items 1-5 + the GLOWWORM SKY
(passed the lead's look at pass 3; MATT APPROVED the look 7:23 PM: '3-1 is good to go' = the sky look, R-165.654; no more look passes) + R-165.650 (a zooming camera keeps its ground/wall tiles). LINE = 0cf2f2622.
WED 2 AM, RESUME IN THIS ORDER (each from its branch's EXACT NEXT STEP; lanes back to the cap of 4):
 0a. 3-1 PREVIEW (12-01): Matt's private link https://claude.ai/artifact/LvLLyy5SyqwwxQdEAPcNBP#autostart=1&level=3-1 = t-testlink-31 59040348f (v7)
    (never lands; on 0.10.2's base). It carries what the REAL listing must take, by commit: 66e18c0f1 the finish probe (seedlist applies it,
    both settings), aa630119b the list + stand-in (seed 3), 092c259d5 + 70b9a1307 + ed403fa9d Dot's climb-down lesson and the way-down
    trunk-top light. PM.md 4.9's finish check stands in front of every link. Open: R-165.664 (Dot's drop line blocks), R-165.665 (Easy seals drops).
 0. R-165.660 FIRST (found 12-01 11:44 AM): the World 3 line is on release 0.10.2, 1091 commits behind main; one xhigh engine box merges
    origin/main into t-eng-w3 by hash (13 conflicted files: tower.ts, pipeline.ts, castBots.test.ts, firsttimer.ts lead), every shipped seed list +
    the lock unchanged vs main, 3-1 R1 16/16 + teach lines; then CI #121's countermeasures (release.md step, build.py refuses a base behind
    main's last release). Nothing else lands on the W3 line before it. 3-1's preview is on its OWN link until then, never over EnK5.
1. K1 3-1: KIT-W3a-ah packet (reference/packets/2026-11-30/KIT-W3a-ah.md) from t-kit-w3a 8bb286369: merge 0cf2f2622 by hash; R1 is 15/16 on the
   ENGINE's R-165.648 (the dark judge does not share the tower's wall line: engine, 2 h, NO OWNER YET: give it the E lane first); w3Thorns :150/:189
   (R-165.651) re-run now the thorn shelves are in; name the sky lip on every S brick; READY-31.
2. E engine: R-165.648 (dark judge vs tower wall), then R-165.636's always-lit cap light, then the bots: ENG-BOTS31 resumes from t-eng-bots31
   95bbc038b (24 life runs PASS 10/24 from 2, lives 0 from 27, rescues 20 from 75; open: #62 cause C towerRoute seam route, #35 bounce mushroom with
   no steer, causes B, A; then x40, then BOTS31 frozen as one: a-'s shard 3 never finished). TAIL-31-d (castBots x40 on 3-1's final kit head) after.
3. ART (HF environment): ART-W3CAP-b packet (caps: stalks to the water, organic spots, no beam; + R-165.649 re-ship 3-1's over-large art), then the
   bough repaint (R-165.646; spec at the top of t-kit-w3-shared-2 8023c32a3's EXACT NEXT STEP; the catalog's stone rows already 'grounded').
4. 3-2: ENG-PLACE-c from t-eng-place 1143fe139 (cadence code ce6df12d5; the 1-1 list rebuild; AND box b's lock moved 7 SHIPPED stages
   5-9, 6-5, 6-9, 7-5, 7-9, 8-8, 8-9: bisect + castBots-judge each before anything lands, D170); then KIT-W3b-j (3-2's own quiet line in
   w3-root-teach's run-in, R-165.645).
ARCHIVE at the first Wed check-in (all done or stopped): ENG-W3LOOK-e/-f/-g/-h, ENG-THORN-i/-g/-h (h: check t-eng-thorn-read-late first),
KIT-W3-SHARED-c/-d, ENG-BOTS31-a/-c/-d/-e/-f/-g/-h, ENG-PLACE-b/-c, ART-W3CAP, ENG-W3LOOK-a, KIT-W3a-ag, KIT-W3b-g, KIT-W3-SHARED-a.
OWED: Matt's scorecard + W3-WEEK2.md re-dated (3-1 link Wed evening; every later date +1 day at least), the retro (rules proposed today:
a toy reads frozen data; every exported SectionTemplate sits in a pool; a teach socket goes on a brick whose first lay is its beat; a landing that
adds a judge moves rolls without moving a brick: classify on base + landing alone), LEVEL-LOG rows, DATA-DAILY (last 11-25).
GATES.MD GAINED TODAY: a shard names a file it holds; guard every file list; check every total against its expected count.

## RIGHT NOW (11-29 SUNDAY WRAP, written ~8:35 PM ET 11-29; this block wins over everything below; the lead is still session_01FhBbYMA2VnzJXGxeHFhKxi)
MATT 6:42 PM: 'Lets run for a couple hours'; he chose '2 helpers (Recommended)'. LIMIT: seven-day 'allowed_warning' (resets Wed 12-02
2:00 AM ET): stay LEAN (2 lanes, one question at go). Matt set '/advisor fable' (R-165.622 in progress). NOTHING NEW STARTS until Matt's go.
LANDED 8:40 PM: t-eng-w3 = 0060fbd269270debbc506a39c517336cdb40d538 (lead checked ls-remote, ff from 7004f61b9, only qa-reports after 804ed56a5;
LANDER-e archived, $7.28). It holds: ONE candidate = 7004f61b9
+ thorn beds 03b7c2f39 + flag fallback 018c391e7 + the clock 3db4b1181 by hash (3 hunks, none in logic) + roll 15's natural test retired
(it could not fail; its stood twin is tighter). REPORTED by LANDER-e on 804ed56a5 (shard files NOT pushed at the wrap: reported, not read by the lead): suite 1403/0, 1495/0 (2 todo),
1354/0 (1 todo); CI tool line 354/0 (1 todo). Lead checked: no todo/skip added 7004f61b9..804ed56a5; nothing outside qa-reports after 804ed56a5. Still running: tierBots, lock --check, and the 16 files of ciTests.known.json on BOTH 804ed56a5 and 7004f61b9 (CI's glob skips
them; R-165.576 lives there). FINAL (lead read the files): tierBots 9/9; lock 102/102 unchanged; the 16 ciTests.known files 114/100/14 on BOTH trees, red sets
identical: all 14 INHERITED (support:27/:42 R-165.576, stumps:40, validate x5, world1 x7). REPORT on t-eng-w3-cand-late 305a59d04.
NOT run on it (release gates): drawcheck, clipcheck, paintcheck, the build, artcheck, chunkcheck: owed on the integration head.
3-1 (t-kit-w3a 189c368a4; scratch t-kit-w3a-try 4a2307369): THE FIRST CLEAN 3-1: on the try tree (kit + the three heads + hurt gaps)
R1 16/16 clean, every beat laid, one real build 6-7 s first try. Tonight's kit fixes: thorn gaps hurt (w3ThornGaps31, storey-scoped),
the combine's gap hurt (f2892276a, w3ShaftDrops31), R-165.623 ALL THREE teach lines were unlaid (each on a 3-1 own copy in no pool):
drop (w3StillDark31, 015982f24) and still (w3Arrive31 at A only, 7d1288892) LAID; w3Teach31 '16 rolls x 3 lines, 0 misses' (plant 48)
checks only that a socket EXISTS (it passed with puff 273-518 px from its puffs). w3Teach31 is RED on t-kit-w3a 189c368a4 since the W
socket came off (2eba7e6cc) until the puff move lands. The drop line's rule-6 distance is UNMEASURED (R-165.626): box aa measured to the
NEXT section's first rim (1813-1977 px, 'not all soft'), not T's first soft drop; still->drop said 363-439 px apart (under rule 6's 3 s).
The puff line: level.md rule 6 (800+ px) fails on W's own brick (273-518 px), so the lead RULED it onto 3-1's own copy of every D brick
(the roots, directly before W), 800+ px before W's first rim, nothing hurting between. dy drops RULED stay (max 154 px < 300 sight).
3-1 LEFT FOR READY (next go, ~4 h of running), each with its OWNER: 1. KIT (content box): the puff move onto D's copies; w3Teach31
gains rule 6's DISTANCE assertion (800+ px to its thing, nothing hurting between, each line after the one before; plant) and the drop
line measured to T's first soft drop (R-165.626); R1. 2. ENGINE (LANDER-e or its successor): land the candidate. 3. KIT: merge the LANDED
t-eng-w3 by hash into t-kit-w3a + the hurt commits; R1 16 on the REAL branch; then the whole w3 test files (D168, after the puff move:
w3Teach31 is red until then); w3Sig31. 4. LEAD: rule the combine (R-165.625) from a CLEAN count (built shelves + thorned gaps per roll;
box aa's 5-8 was 'not clean'; Normal 1 thorned vs the design's 2 of 7); KIT builds the ruling. 5. KIT/TAIL: dark.test + darkBots;
castBots x40. 6. LEAD: stills (upright and sideways, the three lines on screen, the still->drop spacing judged). 7. KIT: READY-31.md;
freeze; tails; land. R-165.619 (dress bricks) before ship. 3-2 stays paused (its READY date missed).
METHOD CHANGES TONIGHT: PM.md §4.8 (a ruling that reorders a member's queue goes 'now', 'NOT A STOP'; 'next' read 13 min late);
packets read hurt/teach items from the DESIGN's list, not the lead's memory (the combine's gap was missed). R-165.624 (a shared teach
check for every level) + the kit's proposed rule (every exported SectionTemplate in a pool or says why) go to the after-level retro.
ARCHIVE at the next start (get_session each first): LANDER-e once done; last night's idle boxes (x and v show BLOCKED: answered later).

## RIGHT NOW (11-28 NIGHT WRAP, written ~8:00 PM ET 11-28; this block wins over everything below; the lead is still session_01FhBbYMA2VnzJXGxeHFhKxi)
MATT 7:56 PM ET: "At 80% for the week... Let find a place for tonight to stop". Every member was told to stop at a clean point (push, EXACT
NEXT STEP, end); no check-in armed. USAGE: the SEVEN-DAY limit is at ~80% (resets Wed 12-02 2:00 AM ET): Sun-Tue must be LEAN: put the
day's plan to Matt as ONE multiple-choice question at go, with fewer, longer-lived lanes (2-3), no duplicate runs, tails only where a
gate needs a clean container. NOTHING STARTS until Matt says go.
DONE 11-28: release 6 (0.10.5, 2-9) LIVE (PR #81, APK v0.10.5-50, EnK5 v273); on t-eng-w3 (c020ffa31 unless LANDER-609 landed: ls-remote):
the tower (a)(b)(A), R-165.580, the lure, the dark words, R-165.603, R-165.601 + R-165.597, the GLOW MARKER (flags in glow darks),
R-165.612 dyPx. 3-1 READY was committed for midnight and is NOT met (told Matt 6:31 at risk; now moved to Sunday).
LANDING QUEUE (each HOLDS for 'your turn', merges the then-tip by hash, re-checks only the files changed on both sides):
 1. R-165.609 soft dip: LANDED 7:58 PM, t-eng-w3 = 7004f61b9 (lead checked ls-remote). The queue below starts at (a).
 2. R-165.604 (a) thorn beds: t-eng-thorn-a 03b7c2f39 (on c020ffa31: tsc, generality, CI line 354/0, lock byte-identical DONE; only the D168
    set (261) was cut at 344 ok 0 fail); it needs re-merging onto 7004f61b9. EXACT NEXT STEP on t-eng-thorn-wip 89396792d.
 3. R-165.617 flag fallback: t-eng-flagfb 5fbafe8a (code 803ddd42; n11 22 -> 0; lock 102/102): gates were running; re-run, freeze, land.
 4. R-165.615 the clock: t-eng-time-land2 3db4b1181 = the STOOD plant by property (proven 2/2 on both trees, 14-27 s); LEFT: retire roll 15's
    natural test (ruled), the mutation, gates, freeze, land.
 Then (b) thorn shelves (a fresh member from ENG-THORN REPORT 31a99911a; PlaceRule field approved; ruling (i): shelves across jumps).
3-1's KIT (t-kit-w3a e5410f12b; READY-31.md there): EVERY brick the design asks is in (3 ground, the puff shelf, the combine's
puff, NINE signature bricks: S never short with the honest clock); the dyPx pass done (21 drops); darkHarness freezes graphs (toyGuard);
n9 ruled NOT a fault (the comparator); the dark coverage test + plant; R3 84/84; R4 scale 10/10. LEFT for READY: merge each landing,
'hurt: true' on the thorn gaps with (a), R1 16 clean (the families left are all engine: FLAGS n11, #soft, S on the clock), the brick-test
fixes (w3Puff31 plant, w3Sig31 width bands, sig-puff a->b rim), then dark.test + darkBots (after R1 is clean: the real row stalls under
refusals), castBots x40, stills (judge them), READY-31.md, freeze, tails, land. R-165.619 (dress fungus/root/spray bricks) before ship.
3-2's KIT paused (t-kit-w3b 2d57c55a5 + the parked row t-kit-w3b-row32 602179ef7): READY Sun 6 PM is AT RISK under the usage limit.
METHOD CHANGES TONIGHT (all on this branch): dispatch-packet.md (read lines from the lead branch: core docs were stale on members'
bases; the pre-dispatch check; late counts to <branch>-late; a lander's one push past the line; the LANDING QUEUE); gates.md (D168 adds
text-reading tests + harness tests; long runs 90-min timeouts, 2 at a time); release.md 4c (the CI tool line in the first wave);
two-hour-level.md R1 (gen2.errors on the real row). The lead's misses tonight, each in STATE with its countermeasure: rulings from a
quick code read (flags premise, the row length), the read-line rule broken in packets, racing landers, a guessed id in a reminder.
ARCHIVE at the morning start (get_session each first): every member named in STATE 11-28 that is idle and done.

## RIGHT NOW (11-27 NIGHT WRAP, written 9:39 PM ET 11-27 by `date`; this block wins over everything below; the lead is still session_01FhBbYMA2VnzJXGxeHFhKxi)
MATT'S GRADE FOR 11-27: D- (R-165.588, 3:47 AM ET 11-28): 'I expect more... Im hoping you will be able to make some of my trust back.' At go: the bots on every level in flight FIRST (the first hour); 2-9 onto his link the same day; judge boxes by what reached the head and the bots; measure the box churn and put any change to Matt as one question.
TODAY 11-28 (Matt 11:39 AM: 'make whatever you set happen no excuses', R-165.589): COMMITMENTS by ET: tower landed 2 PM; 2-9 landed + on his test link 3 PM; R-165.580 fixed 5 PM; release 6 PR (per his answer) 5 PM; 3-1's kit merged + whole layout rolled clean 9 PM; 2-8 fixed, gates green, landed on t-build-28 10 PM; scorecard tonight. Lanes: 2-9 (BUILD-29-r + TAIL-29), World 3 (ENG-CATCH-o -> ENG-SLIDE -> KIT-W3a-f -> roll), 2-8 (ENG-OUTBACK-b -> BUILD-28-t -> gates).
MATT 9:17 PM ET: 'Lets start wrapping up in the next hour for tonight. I will tell u when to start tomorrow.' NOTHING STARTS until Matt says go. At go: read this block, tail -40 reference/STATE.md, check rate_limit_info (allowed at 9:38 PM; resets Wed 12-02 2:00 AM ET), then put the day's plan to Matt as ONE multiple-choice question. 'Lean, 3 lanes' stands (tails do not count).
THE THREE QUESTIONS FOR MATT, one at a time, in this order: (1) release 6 = 2-9 alone once 2-9 is green (2-8 follows later), or wait for both; (2) cage-b R-165.543 (allow-list entry beside its sheet-mates, or place it, or hold); (3) 2-8's start reads wrong-way (one hop LEFT is a roped plank home; nothing points to the cages): close the road home until the turn, or a sign/Dot line, or leave it (show a still first).
STATE OF EACH LINE (every member archived after a look; the story keeper session_01FhBbYMCa3JXWmyQicbmxuu stays; no check-in armed):
- 2-9 (release 6): t-build-29-q ffed6234f, FROZEN a2d3a384b (src 496271e74). Bots x40 on 09e29447: 40/40 every tier both settings except kid N 22/40, E 24/40 (new record; the step was main's bot fix 4b605cdf4); lock 98/102 PASS vs main base 764b4dd982f2af88, key set equal; inherited reds proven on main (mixer stumps/support = R-165.576 family, validate x5 = R-165.531, riverRide:278 = R-165.574). LEFT (about 1 h of machine time): 6 shards, CI line, seedlists, tierBots, registrycheck, drawcheck, tip scans, timecheck, build/kbd/clipcheck, stills of record (judge the dais flecks at 2x), merge t-build-29-m by hash, land t-build-29 (fast-forward from f4e77273), debrief. One BUILD box, bots already done on this src.
- 2-8: NOT landing soon. ENG-OUTBACK t-eng-outback 10664a26d: R-165.583 FIXED (flood waters stored river INDICES, w2Finish sorted the rivers after: the safe marsh killed; child N 3/40 -> 28/40, 0 pit lives); R-165.584 closed (no defect). OPEN: R-165.587 the rescued little ones' line is HELD at the far turn (a 225 px drop > follow's 90 px step): RULED the LAY gives a way down + a general followability check with a plant; R-165.585 (bot turn-back) HELD until then; R-165.586 (stale CAGES_28, spawn reads wrong-way, backdrop seam); castBots on every listed stage owed for rule 28 of the marsh fix (data: only 2-8's 6 builds changed). 2-8's line t-build-28-wip 9af5370d1 (code be2ebe7d2 + reference); ENG-OUTBACK lands onto it once 2-8 is whole.
- 3-1's drop: LANDED on t-eng-w3 f7e76b765 (all gates green).
- 3-1's tower: t-eng-catch-f d8b8a1073 (code 1b289d86f = the invariant-gated seam merge + the drop f7e76b765 merged by hash, no conflict). Pre-freeze vs 7a580aefc: tsc 0, generality PASS, 148 importer files 1153/1155 (+1 todo R-165.312; 1 red mixer/support.test.ts:27 = R-165.576, inherited, RULED: freezes with it); tower+towerMend+darkBots 94/94; timecheck, roadmapcheck PASS. LEFT: castBots 1-4 FIRST (both trees, seeds 1-16, both settings; classes to the lead), the lock --check vs lockbase-7a580aefc.json.gz + key-set diff (1-4 only), 6 shards, CI line, tierBots, seedlist 1-4, stills, land t-eng-w3 (fast-forward from f7e76b765). One ENGINE box.
- NEXT for World 3 after the tower lands: R-165.580 (the dark stop slides off a ledge), then KIT-W3a-f, the rule-23 roll of 3-1, then BUILD-31 = the timed 2-hour trial.
- Tools box (one engine/tools lane when there is room): R-165.563, .566, .577 (lockall key-set), .579 (pre-freeze vs the landing base), .581 (the scale gate judges placements), .582 (bots' seam read), .576 (mixer/ and validate/ tests run nowhere).
TONIGHT'S STANDARDS (put in every brief): bots x40 FIRST in every build box (D171); pre-freeze vs the LANDING BASE (D168); a fix that moves a shipped stage runs castBots on it in its first box (D170); hand over AT the line, never early; waits capped at 2 minutes with ReadNotifications between; briefs keep role boundaries (draw code is ENGINE's: tonight's slip on riverArt.ts).
RETRO ITEMS (the morning's 15-minute retro, then level.md / dispatch-packet.md): the STOP-file gate chain (two members); one landing push past the line allowed (ENG-DROP-e); early hand-overs; CI #115-#119 and their spread.

## RIGHT NOW (11-27 HAND-OVER to a fresh lead, written 1:51 PM ET by `date`; this block wins over everything below, R-165.242)
NEW LEAD 11-27 from 2:39 PM ET: session_01FhBbYMA2VnzJXGxeHFhKxi (exam PASS 11/12 on the retake; plan review PASS after two fix rounds). TEAM DOCS LIVE ON ccr-44890de1-9ymp4v. Every brief names the lead by session id. MATT: "Lean, 3 lanes" until the Wed 12-02 2:00 AM ET reset; he grades and quizzes the lead as it goes (R-165.567).
STATE AT 7:12 PM ET 11-27 (lanes 3/4 + tails; every packet in reference/packets/2026-11-27/):
- 2-9 (release 6): court polish done and judged (BUILD-29-p, t-build-29-m c10474e9, src 09e29447). BUILD-29-q session_01FhBbYKgKasKAQ9WDv9U6fn RUNNING on t-build-29-q: bots x40 FIRST (vs 9731ac221's 40/40), dais rim, support.test:41 on main, the one gate run, land t-build-29. If 2-9 is green and 2-8 is not, release 6 = 2-9 alone (Matt's word first).
- 2-8 (release 6): NOT TONIGHT. First bot run (box 19) fails every bot; traced: R-165.583 a SAFE left-running marsh kills (450 px below its floor), R-165.584 goal shown 3 vs needed 4, R-165.585 the bots cannot measure out-and-back (route spawn->exit only; cast-only turn-back), R-165.586 level items (stale CAGES_28, no Normal slack, spawn still, backdrop seam). ENG-OUTBACK session_01FhBbYK1LK6pQiqo5AkxHYq RUNNING on t-eng-outback (from t-build-28-wip 6d9e348d1): A/B/C red first, rule 28, 2-8 re-measured; then a build box for R-165.586 and the rest of 2-8's gates.
- 3-1's tower (R-165.561): the seam merge built (ENG-CATCH-m, t-eng-catch-f 4b3b27fa6; tower.test 50/50); its new red (a merge past a vine top) ruled: a merge must pass every invariant. ENG-CATCH-n session_01FhBbYNwpLF7EyJcpg1uSzz RUNNING: that fix, merge the drop f7e76b765, castBots 1-4 first (classes to the lead), lock 1-4 only, 6 shards, land t-eng-w3. R-165.580, R-165.582 later.
- 3-1's drop (R-165.562/.564): LANDED on t-eng-w3 f7e76b765 (8:54 PM; code db46ae3e8; all gates green, lock 102/102 + key-set SAME). ENG-DROP-e to archive once IDLE. R-165.575 (deeper falls) later.
- NEXT after these: R-165.580 (engine: the dark stop slides off a ledge, 3-1 roll 74; after the tower lands, before 3-1 is built), KIT-W3a-f (3-1's kit: merge t-eng-w3 with tower + drop; its UNVERIFIED pick patch NOT applied), then the rule-23 roll of 3-1, then BUILD-31 = the timed 2-hour trial. INT-R6 (release 6 = 2-8 + 2-9 from main 49fdc8cb6: R-165.574 re-plant first, R-165.572 rule 28 on shipped 2-1/2-4, R-165.531, R-165.543 cage-b needs Matt). LEAD-SYNC R-165.568. Tools box: R-165.563 redboard, R-165.566 exam guard.
- Story keeper session_01FhBbYMCa3JXWmyQicbmxuu (t-story ee84f05b5, ~420k): health 3/3; reviewed 2-8 (approved) and 2-9 (two fixes, both in). Its World 1 backlog waits.
- Today's own misses (CI #110-#114) and the measurement (pieces 54%, merges 18%, reds 12%, build 10%): reference/qa-reports/MEASURE-1127/REPORT.md. Check-ins armed by send_later, re-armed each time.
WHY A FRESH LEAD: Matt 11-27 11:48 AM ET (R-165.547): "Do u still think you can lead?  Making a ton of errors". The outgoing lead
(session_01FhBbYN2CVHnFXg7XzqKXpM, now the BACKUP: facts only) answered with its count of misses (CI #96-#107; D149-D160) and asked one
question; Matt chose "Fix + fresh lead at 3 PM": (1) a hook refuses the repeat misses (THE GUARDS below); (2) AT MOST 4 COUNTED LANES (a tail running only its frozen
candidate's gates does not count); new lanes only for release 5, World 2 and 3-1's chain until the hand-over; (3) this fresh lead.
CAPACITY (R-165.551/.552): the account's SEVEN-DAY limit read 'allowed_warning' at 12:14 PM ET and 'allowed' again from about 1:07 PM
(get_session rate_limit_info; resets Wed 12-02 2:00 AM ET; the share used is never shown). Matt 12:36 PM ET: "Lets just get a release and let the new lead figure out what comes after". So only
release 5 ran after 12:36; KIT-W3a-f and BUILD-28-m were stopped at their first step; the tails landed what was in their final gates. WHAT
COMES NEXT IS YOURS TO DECIDE, inside the limit: hitting it stops every session, Matt's own included, until Wednesday. Check
rate_limit_info at every check-in; put your plan to Matt as one multiple-choice question before you start anything new.
THE TEAM DOCUMENTS live on ccr-ea739a2f-dfcee4 (mirrored to ccr-e71c7674-i0i93u): check one out first; .claude/settings.json there holds
the hooks (laws-short, modelgate, leadguard, now-et).
WEEK TARGETS told to Matt: release 5 TODAY (2-6, 2-7, the bot fix, the stalk fix; R-165.495 A); World 2 done SATURDAY (release 6 = 2-8 +
2-9); World 3: 3-1..3-4 by SUNDAY NIGHT, 3-5..3-9 mid next week. World 4's pitch Saturday.
RULINGS THIS WEEK (keep): R-165.496 5-9's Easy goal stays 5 (no bot run raises it); R-165.497 every helper gets ALL the pieces in;
R-165.498 fix + 4 helpers; R-165.500 the bot switch paused to Wednesday; R-165.547 the 4-lane cap and this rotation.

RELEASE 5 IS LIVE (0.10.4, "Water wheels and the mail boat"): Matt said "Lets deploy" at 2:04 PM ET.
  - PR #80 (https://github.com/mshaffe1111/Sloths-Adventure-/pull/80), merged by Matt at 2:06 PM ET: main 49fdc8cb6.
  - All three runs green: publish 46054332116 (with the gates), pages build 46057322370, APK 46054332141.
  - APK v0.10.4-49: https://github.com/mshaffe1111/Sloths-Adventure-/releases/tag/v0.10.4-49
  - gh-pages c09450ff8 "Publish 49fdc8c" serves index-tfwbS9gY.js, which holds 0.10.4. This container cannot reach github.io (curl
    exit 56), so the live page was proven from the gh-pages branch.
  - EnK5 version 271 = main's code (no source difference from c9770adb2).
  - LEFT FOR YOU from release.md "After the merge":
    - tick Matt's handoff doc Y664 (0.10.4 live, a line for the release);
    - the 15-minute release retro;
    - Matt taps Refresh on his phone;
    - a real phone on the testers' link (https://mshaffe1111.github.io/Sloths-Adventure-/?fresh=1#ctest) is the only proof a survey
      row arrives.
  The gate record before the merge follows.
RELEASE 5 (release-0.10.4), as it stood before the merge: ON MATT'S TEST LINK. The code is frozen at c9770adb2; the PR head is release-0.10.4
  ece9c7580 (c9770adb2 plus REPORT commits only). THE FULL SET is green on c9770adb2 (INT-R5-c; reference/qa-reports/INT-R5/REPORT.md
  on release-0.10.4 holds the gate table):
  - the suite in 6 shards, 0 fail; the tool line 448/0; tsc;
  - deploy build, chunkcheck, build:store, artcheck, generality, coverage, roadmap, timecheck, kbdcheck;
  - knowncheck (depthSteps 108 -> 0); drawcheck; buildcheck alone on run 1 (Normal p95 103 ms, Easy 70 ms, of 150);
  - clipcheck alone, PASS (83 known, 0 new); paint 0/1/2 (0 depth steps); all 16 seed lists (1-1 refuses 0 of 161); storyTipScan 0
    dropped; tipwalk; teachFirstScan 0 of 3422; castBots 2-6 100/100 on every row; castBots 2-7 (child N 83, every other row 98-100);
    tierBots 9/9.
  EnK5 is version 271, published by the outgoing lead from a worktree at c9770adb2 (414 files; the live set proven equal to the build
  by sha256; the title screen checked upright and sideways, no console errors). What's New 0.10.4 "Water wheels and the mail boat":
  Up the Bank Houses (2-6), The Mailman's Route (2-7), Dot's deep-water warning on every setting, smoother rivers, plant stems to the
  ground. Matt was asked to play it. NEXT, on his "push" only: open the PR release-0.10.4 -> main with GitHub MCP create_pull_request
  (NOT a draft; reference/methods/release.md; the PR body names the accepted reds below); Matt merges; then the deploy checks and the APK
  link ("After the merge"). INT-R5-c (session_01FhBbYK3yZH8BvQ5xoKtfmF) stopped before the PR and is idle: archive it once the PR is open.
  Accepted reds to name in the PR body: funcheck 22 (identical to INT-14's set); validate.test.ts 38/43 + world1.test.ts 0/7 (inherited,
  the same on main 4bf2cbaaa, run in no workflow: R-165.531); buildcheck noise (R-165.545). Lock vs main 4bf2cbaaa: 70/102 unchanged, 32
  moved = 2-6, 2-7, 1-4 and 29 proto.hints-only stages (all intended). After Matt plays and says "push": the PR with GitHub MCP
  create_pull_request (NOT a draft; release.md), Matt merges, then the deploy checks and the APK on Releases (release.md "After the merge").
  Tell Matt with the link: 2-7's soil step fixed (73 px to 24 a strip); the 12 inherited validate reds (R-165.531); Easy's 10.5 s wheel
  ride on 2-6 (R-165.538, open); 3-H has no door (R-165.528).

SWITCH-OVER (Matt 11-27 1:27 PM ET, R-165.555: "make sure that anybody that is still doing things... understand that a new project
manager is coming on, so there's no issues with switching over. You need to keep moving 100%."): every active member was told at 1:27 PM
that a new lead is coming and to report to the session that names itself as the new lead. YOUR FIRST TEN MINUTES: send each active
member below your id and its next report-by; arm your own 30-minute check-in (the outgoing lead's trigger is deleted at the hand-over);
first message of all to the story keeper. Nothing pauses for the switch.
LANES AT THE HAND-OVER (each reports to the BACKUP's id until you message it; PM.md §9):
- INT-R5-c session_01FhBbYK3yZH8BvQ5xoKtfmF: release 5 done and merged; ARCHIVED.
- ENG-DEAL LANDED t-eng-w3 = 7a580aefc (code 98f424884; 2:28 PM ET).
  - Gates on the frozen code, each once: tsc 0; generality; CI line 50/0; tierBots 9/9; all 14 seed lists; suite 6 shards 0 fail, except
    the named ctestPicker red (R-165.550).
  - Lock 101/102: 1-8's gen2 graph types, intended; nothing laid moves.
  - KIT rolls (4 seeds x both): 3-1 w3 CLEAN 8/8 (was 0/8); 3-1 wide 7/8 (the 1 left is Easy's flags line, on the list before).
  - **3-2 refuses EVERY roll (0/8) until its rope section exists: the root brick, KIT-W3b-c.** Its notes name the letter 'r' at n2, n8
    and n13.
  - 3-3 is 0/8: its 'l' lure lines are ENG-LURE-b's, and n11 combine has no section left.
  - Archive it after a get_session look if the outgoing lead has not.
- Story keeper session_01FhBbYMCa3JXWmyQicbmxuu: told a new lead is coming; your first message goes to it.
- Everyone else is ARCHIVED. Their work is on these branches:
  - t-eng-w3 7a580aefc (ENG-ROOT, then ENG-DEAL, landed);
  - t-eng-29 337ba7d0b (ENG-CAM29 + ENG-DECOR);
  - t-eng-catch-e f5f2aa16e and t-eng-catch-c 859baaa65 (not landed: tower.test.ts:856);
  - t-kit-w3a 38c1b2b20 (step 1 merge done);
  - t-build-28-wip 5c7ddade2 (release 5 merged in, not checked);
  - t-eng-lure-wip 0e646f2ef;
  - t-soil-ease 826a437e4 (in release 5).

QUEUE, the outgoing lead's order (a proposal only: Matt left what comes after to you, R-165.552; at most 4 counted lanes):
0. BUILD-28-m (2-8, fresh; session_01FhBbYM9zGMTDuMwmPwUipb was stopped before its merge): merge release 5's frozen head (c9770adb2 or
   its final hash) into t-build-28-wip a29c1528a, the lock with that head as base BY HASH (2-8 + named moves only), the ONE gate run,
   bots x40, stills incl. the fish trap (basket vs cage: the lead judges), the landing, the debrief. Whole brief, ready to paste:
   reference/packets/2026-11-27/BUILD-28-m.md.
0a. ENG-CATCH-f (3-1's tower, FIRST in World 3's chain): the duplicate-catch red. tower.test.ts:856 ("no catch is laid twice": 12 laid,
   3 distinct) came in with ENG-CATCH-d box 1's mend and is in BOTH 6d296c1b7 (t-eng-catch-c 859baaa65, not landed) and ENG-CATCH-e's
   guarantee 18a353e4a (t-eng-catch-e f5f2aa16e, not landed; its REPORT names the fix box's starting point). Everything else on 18a353e4a is
   green: tsc 0, generality 26/26, CI line 354/0, lock 102/102 on base 51ef0c6ab, tierBots 9/9, the proof six configs 80/80, leaks 0, worst
   cost 7% of rolls refused. The fix: the mend's keep() / cover lay must not hand back a bough twice; the toy red first, then every proof and
   gate once, then land on t-eng-w3 (now 7a580aefc or later). Lesson for the brief: run the tower's WHOLE test file before any freeze.
0b. KIT-W3a-f (3-1's kit, fresh; session_01FhBbYLDxrBNgHaqMuXbqVy was stopped before its merge): reference/packets/2026-11-27/KIT-W3a-f.md
   (merge t-eng-w3's newest head with step 3's landed hashes).
1. BUILD-29-l (2-9, release 6): READY: ENG-CAM29 and ENG-DECOR are both on t-eng-29 = 337ba7d0b. R-165.544 riverFaults FIRST (a
   fairness check on 2-9's river); merge t-eng-29 337ba7d0b AND release 5's frozen head into t-build-29 0384423f8; it OWNS the 5-9 red
   (firstTimerBot.test.ts:177 KID_RUNS_59, red on t-eng-29, cured by release 5's 4799f6026: re-record on the merged head under R-165.496,
   the Easy goal stays 5); the final gate run (lock base = release 5's head BY HASH, expect 2-9 + named); bots x40; stills (the lead
   judges); the debrief. Write its packet first (dispatch-packet.md; the prompt IS the brief).
2. After 0a and 0b land: BUILD-31 (rule 23: open 3-1's roll file first; dark.test over every listed seed until R-165.537 lands). A LEAD
   CALL first: KIT-W3a's PUSHBACK.md (t-kit-w3a 38c1b2b20): no World 3 level-stage row exists and World 3's run lay never lays the 400 px
   drop, so the drop toys need an engine change (run lay lays a designed drop past its corridor) or stay red by name until 3-5's build.
3. KIT-W3b-c (3-3's rising climb, then the root brick): READY, and the ROOT BRICK GOES FIRST now, since 3-2 refuses every roll until its
   rope section exists (ENG-DEAL's named 'r' notes). ENG-ROOT landed on t-eng-w3 f3014145c, and ENG-DEAL landed on top at 7a580aefc; the root brick SPEC is in
   ENG-ROOT's REPORT (box 2's W note was wrong and is corrected there: build from the REPORT, not the old note).
4. ENG-LURE-b (3-3, fresh): t-eng-lure-wip 0e646f2ef's REPORT "NEXT BOX": R-165.527 topUpFoes skip on dialled nodes + 3-3's layable
   purge count; item 3 verdict; item 4 skills; ENG-DEAL merge; stills; gates once (the lock proves the opt-in SectionZone 'spore' span
   moves no roll); land. chimeArt.ts is a CODE-DRAWN STAND-IN: the chime stone goes on ART-W3's list.
5. ENG-MOON-c (3-4): t-eng-moon-wip 50b19683c; the painted moonBud/moonOpen art; KIT RULE M1 (swing stairs on opposite walls: 520 px+
   Normal, 720 px+ Easy); R-165.537's first step (world verdicts declared, built on 3fb22a84d).
6. ART-W3 (HF env): the w3#trunk re-cut first (R-165.533), then the chime stone. LIT-TELL mock-ups (R-165.539), then ask Matt.
7. Before INT-R6: rule R-165.543 (cage-b: an allow-list entry needs Matt's word under the shrink-only rule, or World 10 places it).
   R-165.546 (ENG-DECOR follow-ups, t-eng-decor-546).
ALSO OPEN: R-165.550 ctestPicker.test.ts:78 red on t-eng-w3 (the end screen shows the old stage's words; owner: the next t-eng-w3
integrator). t-eng-catch-d-wip 1681f79c1 holds ENG-CATCH-d's unlanded landing merge (reference only).
OPEN WITH MATT: release 5 on his link (play, then "push"); 2-8's fish trap basket vs cage (the lead judges the stills first).
THE GUARDS (after a cold review, all six must-fixes done): tools/team/leadguard.mjs acts only where ~/.sloths-lead exists (run `touch
~/.sloths-lead` first: your container only, never a member's). It refuses any `git commit` not run through tools/team/leadcommit.sh, a
create_session prompt that is not the whole brief, and an archive without a fresh get_session look (IDLE, status_bucket not WORKING, no
run named). COMMIT ONLY with `bash tools/team/leadcommit.sh "<subject>" <paths>`: roadmapcheck by exit code on exactly the tree it
commits (only the named paths may differ), the session id read from lead.md line 1, pushed to your current branch (plus
.git/leadcommit-mirrors if you keep one). Run `bash tools/team/leadcommit.sh --plant` once at your start: it must print PASS. The lead
branch lacks main's newest release merges (a trial merge: 3228 files, conflicts in ROADMAP.md and HF-SPEND.md); the script accepts only
'PR #N not merged here' lines it proves merged on origin/main. Syncing the lead branch with main is open work (do it with care).
STORY KEEPER: session_01FhBbYMCa3JXWmyQicbmxuu, alive (idle since 11-16); your first message goes to it (PM.md §4 item 0).
SPEND TODAY: the helper sessions alive after 11:50 AM came to about $91 (whole-session costs: INT-R5-c about $11.70,
ENG-CATCH-e $11.36, KIT-W3a-f $8.51, ENG-CATCH-d $8.24, ENG-DEAL about $9, ENG-CAM29 $7.89, ENG-DECOR $7.11, ENG-ROOT-d $6.82,
BUILD-28-m $4.80, SOIL-EASE $4.72, KIT-W3a-e $4.37, ENG-LURE $4.02, BUILD-28-l $2.29). The outgoing lead's own session: about $1,283
over 13 days. The morning's archived helpers are not summed here: sum them from get_session for the nightly report.

## THE LEAD'S OBJECTIVE (Matt, 11-13 10:27 AM ET): besides tonight's two levels, set the game up so it is easy to work on and planned
ahead: "We're not reacting, but we are ready for everything that happens." Engine pieces before the levels that need them; a ranked,
code-checked plan (ENGINE-NEEDS.md); "add a level" in one step; every lead keeps this.

## STANDING DIRECTION FROM MATT (11-13; every lead keeps these; written 10:16 AM ET)
- **THE LEAD DECIDES AND GOES FORWARD (Matt, 11-20 7:52 PM ET; R-165.356):** "I'm going to let you decide this stuff. And if you don't hear things from me, just go ahead and make the decision and go forward, because I'm back and forth on other projects. So that's why I have you as my lead." Decide every call that used to wait on him (taste, direction, pitch picks, show-first looks: SHOW him, do not wait), tell him in one line, keep going; the work day starts 8:30 AM ET without his word (morning send_later armed every night). Still his alone: a release's "push" and his merge (LAWS 13), and changes to his own rules (LAWS 22). (This replaces "start each day on his word", 11-19.) **EXCEPT (Matt, 11-20 10:50 PM ET, R-165.366): "So tomorrow, I'll tell you when to start. Don't start at 8:30 right away. I might sleep a little bit longer, but I'll give you the go-ahead." Saturday 11-21 starts ONLY on his go-ahead (the morning trigger trig_01XCRsDXSYwh3KeAk3xuJyCN is DISABLED, its start list kept). For later days, ask him at the nightly wrap.**
- **NIGHTLY CUTOFF, NOTHING OVERNIGHT (Matt, 11-14 9:39 PM ET):** "have things come down for tonight around 11:30ish, and then I would tell you when to start back up in the morning. I don't like having things run overnight. I like to keep my eye on the tokens." Every member reports and stops by the cutoff with an EXACT NEXT STEP; no job starts that can't finish before it; nothing restarts until Matt says so.
- **THE LINK RHYTHM (Matt, 11-14 9:38 PM ET):** each level on his link the hour it's green; he plays, sends tweaks; one polish member works behind; production in small batches on his "push" once he approves 2-3 levels; broken things fixed before they ship, polish can follow.
- **NEVER ANOTHER 1-6 (Matt, 11-14 8:49 PM ET):** "we could never do 1 to 6 again. That type of stuff is just a killer... kills tokens... show me that it's possible to do things the right way and still be efficient and set up future levels." 1-6 cost ~29 h elapsed, 18 sessions, ~$267. THE SCOREBOARD from here (lead, 8:49 PM ET): each level's BUILD (one builder, from data) under 2 h and under $25; its engine pieces done BEFORE the builder starts (proven on a real stage row, D75), counted separately in LEVEL-LOG; any level that breaks either number gets a cause in the retro the same night.
- **PITCH ROUNDS CHOOSE EVERY LEVEL (Matt, 11-14 6:23-6:28 PM ET):** two blind pitchers (high + xhigh) pitch the next three levels; research what players LOVED, drawn from his whole list (classics and lesser-known, at most one famous game per level); the lead picks or sends both back. Method: reference/methods/pitch.md.
- **THE ENGINE DRIVES DEVELOPMENT (Matt, 11-14 1:55 PM ET):** "Game engine drives development... the pieces in the engine that are going to
  be repeated. One-offs can be done by the developers... we are always trying to shave time for each level... Not cut quality, but improve
  every level. It needs to be strategic, it needs to be lean, it needs to be aggressive." Plan engine pieces + bot skills three levels
  ahead; every level faster than the last (LEVEL-LOG.md), same bar. Full text: the persona's section "The engine drives development" (reference/roles/LEAD-PERSONA.md, rewritten 11-14).
- **NEVER PATCH FOR ONE LEVEL: FIX GLOBALLY, KEEP THE ENGINE FLEXIBLE** (Matt, 11-14 1:42, 1:46, 1:48 PM ET; R-165.246): "we're not
  adding pieces to the engine like we should"; "even if it changes previous levels, if it's a fix that is affecting everything, we put it in";
  "if we find something that's reoccurring when we're in world 8 and it affects world 1, we still fix it, and we let it all fix everything.
  We should be building our engine to be flexible so that it keeps getting better." Any fault another level could hit is fixed once in the
  engine/shared code at engine tier (xhigh), planted, applied to every stage in every world, earlier stages re-checked and shipped with it.
  Builders at high change their level's data and tag ENGINE-WORTHY findings (level.md rule 22); a builder may do engine work only at
  engine tier. The 11-14 lead let high-tier builders write engine lines (goals.ts seal, hanging cover, bot skills, perch constant): that
  stops; those lines get an xhigh line-by-line review at merge (D70).
- **EVERY TRIBUTE IS RESEARCHED AND EXPLAINED** (Matt, 11-13 3:32 PM ET; R-165.203): every idea round and level design that borrows from
  a classic game says, with cited research, what made it great, how the original taught it, and how we introduce it so it FEELS that good
  on a phone (packet template: IDEAS-1-6.md "THE TRIBUTE RULE"). Matt should never have to explain the feel (R-165.177, 1-4's vines vs
  Donkey Kong Jr.). Idea rounds: Opus members at high and xhigh (models.json 'ideas'; medium is gone since 11-14 1:51 PM), then one designer.
- **STILL REVIEW IS PASS/FAIL (D61, 11-13; Matt 5:43 PM: "I expect more from you when reviewing"):** any code-drawn primitive or rough
  spot in play view holds the test link until fixed, unless Matt is asked one question and says ship it. Naming it is not passing it.
- **THE RHYTHM: 3 LEVELS AHEAD + 1 POLISH MEMBER** (Matt, 11-13 3:28 PM ET; R-165.202): "I'll play it, give you feedback... we're going to
  do 3 levels at a time. We have another helper going back, fixing any of the polishing that I find on the levels that we just implemented."
  Get each level into his hands as soon as it passes (early is fine); design runs 3 levels ahead, builds stagger inside the 4-member cap,
  one polish member works his feedback; every level's lessons go into level.md so the next is right the first time.
- **TIME BOXES + HANDOFFS** (Matt, 11-13 12:48 PM ET): every member gets a box (60-90 min); at its end it hands off (REPORT with EXACT NEXT
  STEP) and stops; the lead decides whether a fresh session continues. Plus the 40% context stop. Watch usage and retire early when it climbs.
- **AT MOST 4 MEMBERS RUNNING AT ONCE** (Matt, 11-13 12:44 PM ET: "we need to limit how many we're running at one time... Not everything needs a
  different helper"): prioritise; double up related jobs on one member (a finishing member hands its leftovers to a running one, not a new one).
- **AS MUCH DONE AS POSSIBLE, LITTLE WASTE (Matt, 11-13 5:28 PM ET; R-165.210):** "I don't expect to have it last the whole time." Output per
  token wins over stretching the week: keep lanes full with work that ships; waste (re-runs, exploring, idle sessions, over-long boxes) is the enemy.
- **STAY AHEAD OF THE BURN (Matt, 11-13 12:43 PM ET):** the lead decides when to switch members out (fresh session at 40% context, members
  self-report it, D55); no testing of what can't affect the game (LAWS 5: docs/tools = fast gates); no re-running a gate already green
  on the same code; fewer members at once. (Medium effort: SUPERSEDED 11-14 1:51 PM: high is the floor.) Where tokens really go: long sessions re-reading their
  context each turn, many sessions at once, and Fable, more than the gates themselves.
- **MODELS (Matt, 11-13 12:42 PM ET): no Fable (too expensive). Engine work on Opus xhigh; everything else Opus high. SUPERSEDED in part 11-14 1:51 PM ET:
  xhigh is the ceiling and high the floor (no max, no medium, never low). tools/team/models.json logs it.**
- **THE LEVEL TARGET: ONE DESIGNER + ONE DEVELOPER, A 2-HOUR STAGE** (Matt, 11-13 12:41 PM ET): "we shouldn't have to use 20 people to create a
  level." A level job starts only when every node/piece its design names already exists in the engine (NODE-KEY status "Now"); the
  designer writes the node string (+ the story keeper's nature check and lines), ONE builder lays and proves it with ADD-LEVEL's one step.
  Engine work is never done inside a level job. Burn ahead only where it pays off in that target; anything that adds no value there is
  rethought. Measure every level in LEVEL-LOG (people, hours, cost). 1-4/1-5 (11-13) were the expensive transition: pieces built inside levels.
- **EVERY PIECE IS A NODE BUILDING BLOCK; EACH WORLD BUILDS ON THE LAST** (Matt, 11-13 12:14 PM ET; R-165.198; "one of the main goals I gave
  for you"): every element built (swing vines, the two-hand vine field, pods on a beat, fig gates, creaky boughs, two roads, creatures...)
  is a node content/dial that any later node in any world can use, so World 2 is easier to build than World 1, World 3 easier than
  World 2, and variety multiplies. A piece only one stage can use is not done. NODES.md §8's code is the one grammar; the node key
  (reference/engine/NODE-KEY.html) shows every building block with its status.
- **THE LEAD IS THE EXPERT: FIND THE FLAWS AND FIX THEM WITHOUT ASKING** (Matt, 11-13 11:42 AM ET: "You don't have to ask me to fix things.
  You're the one that is looking at this, looking for flaws, looking for issues, and looking for aspects that this game can set itself
  apart from... I've never made a game before... I need you to be the expert."). Design improvements, flaws and polish are the lead's
  calls: decide, act, tell Matt in one line. Story calls still go to the story keeper; merges, money beyond the HF budget and his rules stay his.
- **THE STORY KEEPER APPROVES ALL LINES** (Matt, 11-13 10:44 AM ET: "the storykeeper has full authority to add to the story and to approve
  all lines"; R-165.189): no line goes to Matt any more; the keeper adds to the story and approves every player line. Matt can still overrule.
- **Levels per 100% of his week is the scoreboard.** Today: 1-4 AND 1-5 on his test link tonight, polished (10:13 AM; R-165.182).
- **Critics sparingly, only when needed** (10:13 AM: "they take way too much tokens"; R-165.183): one Critic where the risk is real
  (shared engine code everything reuses, an integration head before a test link or release, a lead plan change); everything else is the
  lead's own go-and-see on the real screens. This narrows PM.md:80 / :245 "every result goes to a Critic" by Matt's word.
- **Make every level easier to make than the last** (10:15 AM; R-165.154): methods/level.md Building rules, "Learned" from every builder,
  LEVEL-LOG hours and cost. Stronger models and more effort go to ENGINE work (it is reused); levels get the method.
- **Idea rounds:** usually 3 models write short idea lists; ONE developer/designer picks from them (unlabelled) and says what it used.
- **Inspired by a classic? Research it first:** what made it great, what we take, what we never copy (Matt: the Donkey Kong Jr. vines
  were used wrong until we did this).
- **Cost reports** (10:16 AM; R-165.184): as each key member finishes, give Matt its dollar cost (get_session usage.cost_usd) and what it
  bought, in one line; log it in LEVEL-LOG.md. No helper runs tests it doesn't need (LAWS 5 scope) or spins past its stop line.
- **No prototypes unless needed; tokens must last to Tuesday night** (10:22 AM; R-165.185): feel rooms only for a truly new mechanic
  Matt has not felt; small teams; members stop at their line.
- **Show Matt pictures** (10:23 AM): for most new things, the lead sends him stills (SendUserFile) and he says if they look right;
  members push a still of each new piece as soon as it draws, upright and sideways.
- **ENGINE FIRST, IN BULK (10:26 AM; R-165.186/.187):** the lead's main job is an engine where Matt can implement levels, 2 hours from
  design to tests. Count what the world map needs (reference/plans/WORLD-MAP.html; count script idea: tags + travel arrows per stage),
  build the pieces many levels use as general gen2 pieces BEFORE the levels need them; pieces used in <=3 stages of one world wait.
  11-13 count (90 stages): dir 30 (up 20), clock 20, dark 17, swing 11, ride 11, still 10, water 10, lure 8, crumble 6, fling 6.
  The plan doc: reference/plans/ENGINE-NEEDS.md (Architect session_01FhBbYLVSn59vpCSU4ruo6P, t-engine-needs).
- **Hugging Face is the lead's call** ($63.53 final budget 11-12; ~$10 reserve; every job in HF-SPEND.md).

## READ THIS FIRST, every start and after every compaction (Matt 11-23 11:27 AM ET, R-165.405: "Your job isn't to touch work. Your job is to manage... You just lack drive and urgency.")
0. **12-03 5:25 PM ET, IN FORCE (R-165.694; Matt 4:56-5:21 PM; the Fable consult's plan, reference/plans/FINISH-PLAN.md when written; the doc https://claude.ai/artifact/W28vNEN3HySrwt6CVX6u9v): DATE FIXED, SCOPE FLEXES. Target: every level of all ten worlds by THU 12-31 (49 stages are still on the old maker: W3 8, 2-8, W4 9, W5 7, W6 1, W7 3, W8 2, W9 9, W10 9). Every level is built the 1-7 way: no new engine inside a level; each world reuses the mechanics we have with its own art, at most ONE new mechanic per world built a week ahead; one builder per level at high; heavy proofs once per batch (LANES rule 6). A week behind -> cut scope, never the date; Matt told the same day. NOTHING WAITS ON MATT: the lead plays every level to the exit (Normal + Easy, upright + sideways) and signs it off; it is on his link the same day; release PRs ready every TUE and FRI 5 PM ET. TONIGHT: 3-1 release (0.10.6 = main + t-kit-w3a 498acd501 + EASY 51d5e00d0 + the 3-1 list rebuilt) PR ready by 10 PM ET; the real 3-2 (t-kit-w3b-row32 re-applied as t-build-32, NOT the placeholder draft) on his link FRI 12-04 6 PM ET. Kill rule: at 100% of a job's budget the lead cuts, stops or reassigns at that check-in; at 200% it stops.**
0. **MATT'S EXPECTATION (11-23, LAWS 23): World 2 DONE and World 3 designed and READY to build THIS WEEK; every level a 2-HOUR job; the
   game in weeks, not 4-5 months.** Plans in hours, never days. Ask after every compaction: what lands on Matt's link today, by when, is every slot on that path?
1. **Today's goal, with Eastern times** (set with Matt each morning in one line; every check-in and every report to him measures against it):
   **TUE 11-24 STARTS ONLY ON MATT'S GO-AHEAD (Matt 11-23 9:26 PM ET, R-165.419: "Wait for my go-ahead"; a weekly-usage warning until the
   Wednesday reset).** Ready when he says go: (a) ENG-26t (packet 2026-11-24/ENG-26t.md: 2-6's inherited reds incl. the wheelChannel/w2Finish
   throw, release 4's branch clean); (b) 2-6's Easy residue (R-165.398) then its list; (c) READY-28 on 2-8's DRAFT by the new LANES rule 2
   (yield, drawcheck, stills both ways judged zoomed, verdicts, met order); (d) R-165.412 (warnings as danger/must, story tips; storyTipScan
   a gate). Ask him the helper count with the go (he chose 3 on 11-23). 2-7 is DONE on his link (v269, 6:21 PM 11-23).
1a. **THE DAILY TESTER READ (Matt 11-24, R-165.422): the first job of every work day is DATA-DAILY (packet reference/packets/DATA-DAILY.md):
   the test-site runs since the last read; bots vs players; bot tuning jobs and opportunities from it; three lines to Matt.**
1b. **CAPACITY (Matt 11-23, R-165.411): 3 helpers from the Wednesday 11-25 usage reset: TWO on pieces ahead (TWO-HOUR-PLAN Waves 1-2, about 45 h each),
   ONE building levels (2-hour jobs). The whole-game schedule: reference/plans/TWO-HOUR-PLAN.md on t-plan-2h f945e2986 (builds one world a week;
   with one builder, the finish moves from Jan 22 to about the end of January).**
2. **THE SPRINT BOARD (Matt 11-23, R-165.410): https://claude.ai/artifact/S4RKaaxGrRqMKjxCUJBWpc** (a Claude Sheets artifact; write it with the Claude
   Docs connector: read the project for its workbook node, then applyEdits; tabs Jobs / Sprints / Levels). EVERY lead keeps it: a row per job the
   minute it starts (estimate, member, start, report-by); actual hours, cost, outcome, where it got stuck and what we learned when it ends;
   the Sprints row each evening (planned vs landed, the biggest stuck point and the fix made); the Levels row when a level reaches Matt's link.
   The weekly retro reads the stuck column and turns the top cause into a standard (CONTINUOUS-IMPROVEMENT.md).
2b. **The lanes: reference/plans/LANES.md.** Three levels in flight (pieces for N+2, design/art/lines for N+1, build of N); every job a budget, an ET report-by and a hard stop the LEAD decides at.
3. **The lead manages; members engineer.** The lead decides scope, priority, time and the bar, judges the evidence and unsticks; it does not do the work or design the code. A member's technical fork goes back as 'decide it within your budget and show me the evidence', unless it changes scope, the bar, a shipped stage or Matt's taste.
4. **The scoreboard in every report to Matt:** levels on his link this week vs the plan; hours per level vs 2 h; pieces landed ahead; **2-HOUR PROGRESS** (Matt 11-23, R-165.409): what was done today toward the 2-hour level (reference/plans/TWO-HOUR-PLAN.md and its schedule).

## RIGHT NOW (11-26 night wrap, 11:00 PM ET by `date`; SUPERSEDED by the 11-27 hand-over block at the top)
MATT TONIGHT: R-165.495 release 5 = A (2-6, 2-7, the bot fix, the stalk fix Friday); R-165.496 5-9's Easy goal stays 5; R-165.497 "Sunday is
not acceptable... Why do we keep doing the same shit" + "Shouldn't you be telling the helpers to make sure that they're getting all the pieces
in?"; R-165.498 FIX + keep 4 helpers; R-165.500 the bot switch PAUSED to Wednesday (its slot to World 3: 5 slots).
THE NEW STANDARD (CI #95; level.md rule 23; PM.md): NO level build starts until the lead OPENS its roll file and every piece has a LANDED hash.
Every art lane names its DRAW PATH before it paints (W3-LANES addendum). Also CI #92-#94, the full-lock rule for shared lay files.
LANDED TONIGHT: t-land-26 2f681402e (2-6); t-eng-29 28c848dbd (2-9's barge, guard, drum, G6 COURT_SAG) + t-eng-stone29 a6ac7316b (wide
stone); t-eng-fork28 8fbdb72ac (designed forks); t-eng-w3 13135bf6b (3-1's tower fix + the DARK piece + the hazard REGISTRY + the SPORE
piece, all gated together; 1-4's intended lock move).
LANDED AFTER THE WRAP: t-eng-tipleft 8a2045547 (head 8a97567b3: left-leg Dot lines on the leftward pass; 1-4 hints + 2-8 rolls intended)
and t-eng-cut 57d7b8287 (any world's cut pieces draw; World 1 before/after judged identical; 6 shards: 5 fails, all inherited). ENG-QUIET-b
CLOSED, NOT landed (t-eng-quiet f02b6750d): rule B moves 2-1 s100 and 2-4 s65 (B's); 2-7 s22 is stale on t-eng-29 already (inherited). All
members archived; nothing runs overnight.
FRIDAY 8:30 AM ET, first starts, inside the cap (5 slots), each with rule 23 where it is a build:
1. INT-R5 (packets/2026-11-26/INT-R5.md): release 5; every seed list checked, not only 1-1.
2. ENG-ASKS-b: World 3's registry rows (#dark, #dark@puff, #spore@puff, #soft@moon) on t-eng-w3.
3. KIT-W3a (down c/b first) and KIT-W3b (ocelot ground first): packets/2026-11-27/W3-FRIDAY.md.
4. ENG-QUIET-c: the base check, then the three lists rebuilt under B, then land on t-eng-29 -> BUILD-29-j (merge, roll 24 x both, addlevel,
   bots x40, drawcheck WITH 2-9 added as a scenario (same limits), stills; hint.2-9.kick laid 800 px+ before the guard; ONE Easy wheel row try).
5. BUILD-28-f (BOTH landed: start it): merge both; the fork-rest dealt ONLY to the fork's own rest (seed 3) + a test; the reed
   island laid 340 wide with its foot IN the water and the caption clear (re-shoot, the lead judges); the pinned 2-7 tests; the suite; bots.
Then KEEPER-W3 (a review of lines-3.md), ENG-ROOT, ENG-MOON, ENG-CAM29 (R-165.513), ENG-SOCKET (R-165.518), BUILD-31 on a clean roll.
TARGETS told to Matt: release 5 Friday evening; 2-8 + 2-9 (release 6) Saturday; 3-1..3-4 Sunday night; the rest of World 3 mid next week.
SPEND: the evening's 33 archived helper sessions $180.81 (6 PM-10:15 PM; the lead's session and the day before 6 PM not in it).
OPEN WITH MATT: how Friday starts (A fresh lead at 8:30 / B this session at 8:30 / C his word); default B armed. The lead ROTATES when Matt
says so (this session is very large).

## RIGHT NOW (11-25 evening, written about 5:20 PM ET, refreshed at the wrap about 9:35 PM ET; SUPERSEDED by the 11-26 block above)
THE WEEK (Matt R-165.449, R-165.461/.462 answered 'A' at 4:23 PM): finish World 2 (release 4 tonight; LAND-26, 2-8, 2-9 -> release 5 Friday);
THURSDAY ENG-BOTSIM (packets/2026-11-26/ENG-BOTSIM.md: can the bots ask the engine instead of their own physics copy; a YES/NO with numbers);
World 3's pieces land, then 3-1 and 3-2 built as the PROOF of the 2-hour level (3-3/3-4 this weekend only if they come in near 2 h);
World 4 pitched, picked and designed by Sunday. THE BUDGET PLAN (WEEK-1125.md): 16% gone by 2:15 PM Wed; at most 4 helpers, high effort
except new engine pieces / the hardest bot faults / merges; check-ins every 30 min, SHORT; a daily budget (end Wed <= 26%, Thu 43%, Fri 60%,
Sat 77%, Sun 92%); the nightly spend number to Matt. The lead ROTATES at tonight's wrap (this session is at about 430k+ context).
RELEASE 4 SHIPPED as 0.10.3 'Two little fixes' (Matt's A, R-165.467): PR #79 from release-0.10.3-lite (main + t-fix-sidewall +
t-fix-soil), merged 11-25 about 9:29 PM (merge 4bf2cbaaa); the after-merge checks (publish, pages, APK, live title, #ctest, EnK5 from the
merge commit, Matt's handoff doc) are in STATE. 2-7 + the bot fix (CI-15, ALL GREEN on seeds 1-10) wait on release-0.10.3 = c73cb9766 for
RELEASE 5: rule 28 vs main found 5 PASS -> FAIL on seeds 11-40 (4 from the bot fix: the kid's bare stands; the thumbify root fix
R-165.465; 1 is 2-7's own): fix them first, then rule 28 on seeds 1-40 (CI #86). ENG-BOTSIM (Thursday) may change how that is done.
NOTHING RUNS tonight (Matt R-165.466: Thanksgiving Eve off). The next day starts ONLY on Matt's word; the morning trigger stays off.
THE NEXT LEAD: this session is at 818k context; start a FRESH lead session at the next start (this note + STATE + WEEK-1125 carry it).
FIRST AT THE START: tick Matt's handoff doc (Y664: 0.10.3 live via PR #79; APK v0.10.3-48); then ENG-BOTSIM, LAND-26, 2-8 at 1b (on the RELEASE 5 line), 3-1's box 17 (the kinds ruling in STATE), ENG-29-d.
WORLD 3 on t-eng-w3 = 88592a9c4 (FIX-CARD-DOWN + ENG-NOISE landed). 3-1's ONE LANE (dark + the bots' way down merged on t-eng-dark-wip;
ENG-DARK-p session_01FhBbYNEYtZNguUhvJ2SuiR): x40 on a5e15a74d FAILS (5 strands 'the way on is 347 px down'; 2 new from box 15's seam change,
3 older), being traced; it lands Thursday when an x40 passes; BUILD-31 Thursday afternoon at the earliest (packet BUILD-31 + FIX-CARD-DOWN in).
THE OTHER PACKETS (corrected against main, CI #84): ENG-SPORE, ENG-VINE, ENG-LURE, ENG-ROOT, ENG-MOON, METER-W3; BUILD-29, LAND-26 (11-25).
2-9: t-eng-29-wip dc8abfbd4 (tempo + drum wired, gates green but pacerLay's base set + one comment red in w2TempoToy.ts): ENG-29-d Thursday:
the comment fix, then the 1b merge (W2-LANE's, resolved as 791735cfa) and the bots on 2-9. 2-8: parked at t-build-28-wip a95077e37 until 1b.
TODAY'S LESSONS: D139 (check a pieces packet against main), D140 (redirects with priority 'next'), D141 (the CI line on every candidate);
CI #83 (an expected cure is measured that day), #84, #85 (the suite's 2-hour limit). Filed for after release 4: R-165.460, .463, .464, .465.

## RIGHT NOW (11-24 evening, written 6:36 PM ET by `date`; refreshed at the nightly wrap; this block wins over everything below, R-165.242)
RELEASE 4 (0.10.3) MOVED TO WEDNESDAY (the lead's call 5:45 PM: the bot fix was not clean; no bar bent to fit the night). Its path:
ENG-PLANT (the shipped-stage bot regressions from 2-7's floatSure: rule 28 vs MAIN, D132) -> a LEAN candidate from c4 (run-up judge +
the sinker-only refusal + the ride only on a sinking front; ENG-PLANT-i, release-0.10.3-wip-plant-c) -> known flips, the WIDE SAMPLE
(D133), full rows, pacerLay GREEN (R-165.439: rows 22/23 re-planted; row 8's 0.04 s margin is a 2-7 race-calibration call for the lead)
-> merge into release-0.10.3 -> INT-R5d THE FULL SET -> the test link -> Matt's 'push' -> the PR. Release 5 reverts 8d094787c,
4816edd31, 41cb842a1 to bring 2-6 back.
2-6 (release 5): the soft-pit FACE drawn as vine-wrapped posts (approved from stills), the jetty clearance (24 px), the floor re-lay
(fastest adult Normal 113.7 s); BUILD-26w landing on t-build-26 tonight if the gates pass. Look polish before it ships: R-165.438.
2-8 (pieces ahead): the flood clock, followers, lead-the-line, keep-the-road, the fork verdict (W >= 150 px, gap 60, W2_FLOOD.climb):
ENG-28i landing on t-eng-28 tonight. Then the Content two-road section (R-165.430) and READY-28 on the draft.
TOOLS (release 5): the '&' hook (R-165.418), the weir cut, the row check report-only (R-165.436), the side-wall check (R-165.434):
it flags SHIPPED 1-6 (x 27896) and 8-1 (x 1466): TOOLS-1124c's stills decide (a live invisible wall is a defect to fix first).
LESSONS today: D132 (rule 28 vs main), D133 (wide sample; no sweeping invariant on a release night), D134 (archive only after
ls-remote; R-165.437 the hook), D135 (an 'inherited' red is still red: an owner the same turn).
WEDNESDAY 11-25 (after the usage reset, on Matt's go): DATA-DAILY first; then release 4 (ENG-PLANT landing -> INT-R5d -> the PR);
then R-165.430's two-road section and READY-28; the R-165.424 bot list (incl. the small-ledge pause, the late-18 read, climb.land).

## RIGHT NOW (11-23 nightly wrap, written 9:28 PM ET by `date`; this block wins over everything below; refreshed at check-ins, R-165.242)
2-7 'The Mailman's Route' ON MATT'S LINK: EnK5 v269 (6:21 PM), built from t-build-27e 312ce33a0 (final branch head 801cae9e8; every later
commit reference/ only). Yield 29/40, list 69/100, every gate clean (inherited reds named: pacerLay :254 :280; CI line wheelChannel x4,
wheelRide x2, firsttimer :184, riverRide x5). Engine landed on t-eng-27 091ba9479 (ENG-JETTY, ENG-HUD27b route order x4, ENG-BOT27b child-only
re-aim, DRESS-27/27b/27d). Named to Matt, not fixed: the step notch (R-165.416), the log's flat end at a deep bank (the held log flip,
R-165.415), Easy's start view into the gap between legs (R-165.415). The adult race margin (47 s vs 89 s) told to Matt: his play decides.
NO MEMBER RUNNING. TUESDAY WAITS FOR MATT'S GO-AHEAD (R-165.419). The lesson of the day: LANES rule 2 (READY measured on the draft), D130, D131,
LANES 3b (no exception past 300k; the box vs the lead's real read). Sprint Board rows for 11-23 written (Jobs, Sprints, Levels).

## RIGHT NOW (11-22 wrap, written 5:35 PM ET by `date`; this block wins over everything below; refreshed at check-ins, R-165.242)

**Live:** 0.10.2 "Walk them home" (release 3; PR #78 merged by Matt 4:43 PM ET, main cdffdc627; publish run 45073660336 + Pages 207 SUCCESS; APK v0.10.2-47; retro reference/qa-reports/REL-0.10.2/RETRO.md). EnK5 v268 = the same code. **Lead branch:** ccr-ea739a2f-dfcee4 (+ ccr-e71c7674-i0i93u). **No member running; no trigger armed.**
**WEEKLY RATE LIMIT IN WARNING** (seven_day 'allowed_warning', resets about Tuesday 11-24 morning ET). **No release 4 work until the reset or Matt's word** (the wrap question settles Monday).
**RELEASE 4 (2-6 + t-build-26's bot work + 2-7 + R-165.380):**
- **t-build-26 = 9e1e30b27** (ENG-26r's 2-6 draw fix landed, a fast-forward: gradCache.ts, the bank wall culls the covered backdrop and rivers on 2-6 only, the wall's bottom extended; full drawcheck PASS, 2-6 spots 0-2 at about a third of the drawImage; lockall 101/102 (2-6 proto.bankWall, intended); suite green; roadmapcheck not run in the shallow clone, inputs identical: release 4's integration runs it).
- **BUILD-26p (after the wrap, Matt's +10%, R-165.397): R-165.390 was a BOT fault** (floorAt took a river by x alone; fix 86bb3b145 reads it by x and y via riverAt; toy RED -> GREEN): 2-6's --proven yield 29 -> 51 (Normal 99/99; Easy is now the bottleneck). NOT LANDED: its suite is RED (wheelRide.test's new red + riverRide's plant no longer bites), and t-build-26 9e1e30b27 itself carries 9 red CI tool tests (D126, R-165.399). Candidate on t-build-26-wip-26p 72c25490a (REPORT EXACT NEXT STEP: step 0 the reds, then cause B, the lip family, child E 50, adult N 4, the floor; R-165.398). BUILD-26p archived ($8.04).
- **2-6 does not ship until its castBots --proven yield clears 60 honestly:** 29 of 100 on a07ed1bd7 (BUILD-26o, t-build-26-wip-26o ae2fb63bb, rows in reference/qa-reports/BUILD-26/b26o/). Next, in order: R-165.390 (the climb loop: the jump left near x 1080-1180 at y about 3962 falls short; a level fact or a bot aiming fault, a toy RED on a07ed1bd7), then R-165.393 cause B (the adult on Easy stuck in a wheel bucket about 20 s: rescuelog on cut 5 064ca6df6, seeds 11 and 45), cause C (a 379 px dip near the start), then 2-6's floor (the fast adult on Normal about 99 s: a DESIGN question for the lead), then the list (filled IN PLACE, written by seedlist.ts).
- **1-4:** yield 97 of 100 under t-build-26's bots (slots 66, 67, 88); its live list unchanged; the 3-slot fill in place when t-build-26 ships.
- **2-7 and R-165.380:** paused as in the 11-21 block below (t-eng-27-wip-27u a069e911c; t-eng-wall 3deff4097 / t-eng-wall-c2 b04579a95).
**MONDAY 11-23 (MATT, R-165.400): "I'll say Monday": nothing starts until his word; then release 4 step 0 (R-165.399) first, sized to the budget he names.** **Waiting on Matt:** R-165.395 (his Claude Docs handoff doc names nothing after 0.9.4: bring it up to date or retire it).
**Lessons today:** D123 (every suite and drawcheck gets 7200000 ms; the heavy runs that count toward two are named), D124 (the lead's 4b arithmetic: sum per list by the candidate's shard plan), D125 (a stage aimed at a release measures its --proven yield FIRST); D115 made a check (chattr -R +i src tools, then chattr -i src/game/gen2/proven). New rows: R-165.391 (2-6 soil shade blocks), .392 (release 3, done), .393 (the relists), .394 (a CI-time script), .395 (the handoff doc), .396 (kbdcheck writes tracked screenshots).

## RIGHT NOW (11-21 nightly wrap, written 9:39 PM ET by `date`; this block wins over everything below; refreshed at check-ins, R-165.242)

**Live:** 0.10.1 (release 2; PR #77 merged by Matt, 2a87f4cda). **Lead branch:** ccr-ea739a2f-dfcee4 (+ ccr-e71c7674-i0i93u). **Tonight ended 10:15 PM ET (Matt, 9:28 PM).**
**WEEKLY RATE LIMIT IN WARNING** (get_session rate_limit_info: seven_day, 'allowed_warning', resets about Tuesday 11-24 morning ET). **SUNDAY 11-22 (MATT at the wrap, R-165.389): RELEASE 3 ONLY, AT MOST 2 MEMBERS, START ONLY ON MATT'S WORD.** No release 4 work until the limit resets or Matt says so.
**RELEASE 3 (target Mon 11-23; CHECKPOINT Sunday about 8 PM ET: if 2-6 and 1-4's relist are not green, release 3 ships WITHOUT t-build-26 and 1-4 stays as live):**
- The dry run is COMPLETE: release-0.10.2 aa27fcf80 (code e5eecab9a = main + t-ui-372 (2-3 + edge marker) + t-art-next 4f0853b96): THE FULL SET all PASS but two ruled reds (roadmapcheck: R-165.386 carried at the final integration; funcheck: 22/22 identical to INT-14, carried debt); slot confirm PASS. The final integration's steps are INT-R3's EXACT NEXT STEP (take t-art-next at 8feca1123 with R-165.386's row from the lead branch, then t-build-26 if green, the bump, What's New, THE FULL SET in two runs with fitting timeouts, fundiff/castcmp/slotconfirm in INT-R3/tools/, the EnK5 link, the PR only on Matt's push).
- **t-build-26 86625c5ae** (2-6 + 1-4's tower engine; GREEN SUITE: 619 files, 4,035 pass, 0 fail, the three allowed todos R-165.312, w4RealReach 4-3 (R-6.26), w4Runtime:392): cut 5 + A/B (bot; 1-4 no tier drop vs cut 5 as committed), calibration recommitted 47b57a3e8 (tierBots 9/9), ENG-26p's tower lay fix (tower.test GREEN), ENG-26q's pairPetals fix 4e0888c5d (rollGuard 36/36; no stage moves). The vite build + chunkcheck not run on it (CI runs both; the final integration's FULL SET will).
- **The bot candidate: t-build-26-wip-26m 65fd9bd9e** (+ the step-up rule stepUpAtLip, C, the knock read every frame, the reach-first rewind, the 8 s stuck bound RULES.wayOn.stuckSecs, the dodge toward the target fig). Ruling (a): tiers compare against cut 5 RE-JUDGED (stalled 'passes' are misses): adult 34, child 39, middle 34, expert 37 (Normal). The candidate: adult 38, child 38, middle 39, expert 39, every Easy and kid N 40: ONE drop left, child N 38 (the dodge's: FigPush keeps an unreachable fig after a dodge drops him; the same chain as adult N 9 / expert N 20). 2-6: kid E 22 at wheel bucket #51 (the kid overshoots wheelRide's 16 px settle band; the wheel toy RED on the wip 223f72c05). **Morning: BUILD-26n from BUILD-26m's EXACT NEXT STEP** (FigPush targets only a fig reachable from his row, toy first; the wheel-bucket brake for a thumb that never lets go; rule 28 on the dodge's 266 time moves by cause; both x40s vs re-judged cut 5; the suites; rows to the lead; then the candidate lands, then the relists: 1-4 once, 2-6 --proven with the yield).
**RELEASE 4 (2-7 + R-165.380), paused tonight:**
- **2-7 t-eng-27 cf7428424 / wip t-eng-27-wip-27u a069e911c:** the race's strict hold (a fall never pays: first-pass rewind less DOWN_SECS + the eased hold; pacerRespawn the full grid GREEN, the iris assert GREEN), pacerLay :71 rewritten. Next (ENG-27u's EXACT NEXT STEP): the suite on a069e911c; E (the honest middle: the smallest calibrated hop whose aimed flight lands with RACE_MARGIN, firsttimer.ts:708) toy first; D's judge flies what the engine flies; E tabled beside A and D'; THEN the lead's race call (the boats' pace or the 72 px gap, river.ts:189-190). R-165.388 (bots continue before a player could) after release 3.
- **R-165.380 t-eng-wall 3deff4097** (C's first half landed: no re-key during the start's zoom; at 4x CPU the start's ground worst frame 55 -> 1 ms upright, 143 -> 29 ms sideways) + candidate **t-eng-wall-c2 b04579a95** (C's second half: descent frame 0 still RED in the plants/water band; burst cost unmeasured). Next (ENG-WALL-d's EXACT NEXT STEP): the suite and drawcheck on afdd5060c, c2's frame 0 and 4x cost, the corner's (a)/(b), (ii), (iii), stills. Puzzle-room pillars split to R-165.387 (HF art, after release 3).
**Lessons tonight:** D117 (candidates off the shared branch), D118 (a suite carries only if neither src nor tools changed), D119 (no heredoc in the lead's chain), D120 (a question never ends a box), D121 (an invariant test checks the principle end to end), D122 (a background run sets a fitting timeout); D115 strengthened (a frozen tree is never touched). New rows: R-165.386, .387, .388.

## RIGHT NOW (11-20 nightly wrap, written 10:09 PM ET by `date`; this block wins over everything below; refreshed at check-ins, R-165.242)

**Live:** 0.10.0 "Across the river" (main 107870f5; PR #75 merged by Matt; publish run 113 success after PR #76 raised CI's seed-list limit to 45 min; APK v0.10.0 on Releases). **Lead branch:** ccr-ea739a2f-dfcee4. **Matt's test link (EnK5):** v266 (1795223748-8f4a) = t-int-15 0eefc707e (479 files; dist-published in scratchpad/link4 at 0eefc707e): 2-5, World 2 rocks, the bank-end fix.
**Matt 11-20 (standing, R-165.356, in STANDING DIRECTION above):** the lead decides and goes forward; the day starts 8:30 AM ET without his word; releases still wait for his "push" and his merge. **Matt 7:54 PM:** an extra (5th) helper for 3 hours, tonight only: cap 4 again Saturday. **Plan told Matt (7:45 PM, R-165.355):** release 2 Sat; 2-3 + 2-6 -> release 3 about Mon 11-23; 2-7, 2-8, 2-9 Mon-Wed; World 2 complete on his link about Wed 11-25, released about Thu 11-26 / Fri 11-27 on his push (a 2-5-sized stage adds a day or two); the zipline (World 1's hidden stage) pitched this weekend, its ride + the data door while World 2 finishes, released about Sun 11-29 / Mon 11-30; it opens with 1-5's golden find (lead's call). Level cost today: 2-4 about $125 / 2 days, 2-5 about $107; target R-165.187 = 2 h, one designer + one builder.
**RELEASE 2: every part GREEN, gate tables verified by the lead:** t-int-15 23ac2e4bc (code 0eefc707e), t-fix-idle 9763d4f39 (code b81cfa1d3), t-pick-w1 ef5622725 (code 7eb3aadb5), t-env-w2 63afa83c1 (code 97606abe4), t-link-room 4c1601fd3 (code d2349d924). Notes: INT-15 REPORT's approved "Count to four" 5 lines + one for the idle fix (and World 2's cleaner banks if TRUE and under the caps; 3-8 lines, 90 chars). The first test-link publish after LINK-ROOM is one 93-entry map (fresh-machine note in build.py).
**SATURDAY 11-21: START ONLY ON MATT'S GO-AHEAD (Matt 10:50 PM, R-165.366; the morning trigger trig_01XCRsDXSYwh3KeAk3xuJyCN is DISABLED; its prompt holds this start list). Cap 4. Packets to write first thing (D101: check readiness before calling anything ready):**
1. INT-16 (integration, xhigh): merge t-fix-idle, t-pick-w1, t-env-w2, t-link-room (+ the keeper's chip trim, + HUD-VINE if green by noon) into t-int-15; What's New; THE FULL SET; then the lead rebuilds Matt's link and messages him "release 2 is green, say push".
2. KEEPER-PICK (content, high, short): trim PICK-W1's DRAFT chips to the 6 clearest per stage (counts now 1-2: 7, 1-4: 12, 1-5: 7, 1-6: 9, 1-7: 8, 1-8: 8, 1-9: 9) and approve the DRAFT move cards / alts (t-pick-w1 REPORT list); lands on t-pick-w1 before INT-16's full set.
3. HUD-VINE (UI, high, short): R-165.364 (VineHud.tsx:393, the square-ended upright vine strip); before/after on 2-5 + 2-3 upright; clipcheck.
4. BUILD-23d (high): t-build-23 b173bd298 from BUILD-23c's EXACT NEXT STEP; merge t-eng-cage 1fb53d026 (it carries the tierBots recalibration: t-build-23 is 8/9 until then); R-165.365 (registrycheck's sheet check must read the FINISHED roll, planted; never an eagle preload entry); R-165.363 FIRST among the stage changes (lineFaults' child-window CHECK, planted, then the lay passes it); the cage meter channel (coveragecheck; spec in ENG-CAGE REPORT NEXT STEP 1); registrycheck's 2-3 misses (seed list, judged row, stageSheets eagle); relist, castBots 1-40, meter, THE FULL SET; kid 0/40 trace.
Then as slots free: ENG-27b (t-eng-27 f2705ecd: lockall vs its base FIRST: its general river fixes may move shipped stages; RiverZone.way needs review); the art member (HF env: reeds redo about $0.41, cut NEXT2, R-165.354 idle re-anchor doze first); the lead's rule-23 check of 2-6 (ENG-26 says a rolled run lays no wheel) then BUILD-26; ENG-28; ENG-29; zipline pitches (R-165.355); a still of World 2's front reed edge / droop strands (R-165.362 leftover).
**Rulings tonight:** 2-3's HUD faces as mocked (built, accepted); sideways frame plants closed as built; the picker built without waiting (show-first sent); Pokey's 3 new clips wired with World 3's stages; no reed isle on 2-3; the cage sits on the post's shelf (POST_H 150, accepted); a bank kick reaching it is fine; the heron look strengthened (accepted); World 2's code-drawn plants deleted (accepted); test link inline 96 KB (+7.5 MB boot, accepted); tierBots recalibration accepted only with verdicts unchanged; level.md rules 23 + 26 amended.
**Lessons tonight:** D100 (a plan left out 2-3), D101 (rule 23 checked by the lead before a build packet), D102 (context: first read at +20 min, every 15 min over 300k; lean packets), D103 (rulings go with priority next). New rows: R-165.355..364.

## RIGHT NOW (11-19 nightly wrap, written 10:19 PM ET by `date`; this block wins over everything below; refreshed at check-ins, R-165.242)

**Live:** 0.9.9 (main 6e7b85f8). **Lead branch:** ccr-ea739a2f-dfcee4 (also pushed to ccr-e71c7674-i0i93u). **Matt's test link (EnK5):** v263
(1795138406-e52a) = t-int-13 d36638be (478 of the tool's 480 files: the next link must free room; scratchpad/link4 holds dist-published).
**Matt 11-19 10:14 PM:** tested v263, "everything looks good"; asked when the next release is. Lead's answer: RELEASE 1 Saturday; MATT PICKED B (10:29 PM): "friday night to avoid stacking things up. Get things released when done":
RELEASE 1 = FRIDAY NIGHT with what is green; the rest ships in the next release when done (INT-14 holds back 2-4 if not green; 2-5 next release). Open,
one at a time after that: the five World 3 journal cards vs the Naturalist count (A count all 23 / B keep 18 animals / C leave out), then
the jaguar lore ('jaguars of the cascades' -> 'of the grotto', creatureLore.ts is Matt's). Also owed by Matt: sideways frame plants, 2-3 HUD faces.
**Matt 11-19 (earlier):** plan ahead, designs two stages ahead, no all-100 map refresh; 3-2 hang = A; reuse art across worlds; every object
mapped to its worlds (CATALOG-MASTER.csv `worlds`). World 3 is fully designed (PICKS-29-32/33-35/36-39; summary given to Matt 10:08 PM).
**Finals tonight (ready for INT-14):** t-paint-292 05cebafa, t-eng-noise c59928a4, t-eng-prowl 33e43c57 (castPlay.ts shared with noise;
lead's trial merge clean), t-eng-small3 9b1767f9. **Stopped clean, continue Friday:** t-eng-24e 4c34eb81 (tail piece + tail liana judged
as a swing (level.md World 2 notes) + 2b logs + drawn end PASS; castBots Normal FAIL -> ENG-24g; 2c -> ENG-24h), t-var-19 e2d60037
(VAR-19e: R-165.327 boa off socket, R-165.328 eagle past rounds, funcheck repeat), t-eng-25c d13ebdaa (ENG-25c FINAL via ENG-25d: every gate PASS but buildcheck
under load (PASS alone) and funcheck = base; BUILD-25 starts on it), t-gate-flake 7ae0b8a6 (stopped clean: 2 of 5 loaded runs PASS;
continuation: 3 more loaded runs, 1 alone, the full list, and R-165.330 paintcheck's empty part; EXACT NEXT STEP atop its REPORT).
**FRIDAY STARTED 9:27 AM ET on Matt's word ('Lets start up for the day'): INT-14, ENG-24g, ENG-24h, VAR-19e running (ids in STATE).** Was: START ONLY ON MATT'S WORD (Matt 11-19 10:26 PM: "tomorrow morning, I can tell you when to start again"; the 8:20 AM trigger trig_018TmBom1EwGGSK9azWvZk8a is DISABLED, its prompt is the plan to run by hand). Order: ENG-24g, ENG-24h (HF env), VAR-19e, BUILD-25 (or
ENG-25e first); then GATE-FLAKE's continuation, BUILD-24f, INT-14's packet, World 3 pieces, ENG-27, ART-27.
**Rulings tonight to carry:** a liana over a river's tail = World 1 swing rules (level.md); 2-5 stones level + 30 px (walkable is fine, the
count is the lesson), a stone bites only with his middle over it; kicks are noisy; no dev-scene still for the leap (R-165.322); 2-4 ships only
if castBots passes on Normal; 1-9 ships only if green by 3 PM Friday.
**Lessons tonight:** D93 (a gate counts only with PASS/FAIL), D86 REPEAT (a final needs the suite line in full), LSW: crop banks 2x,
time check with --repo. New rows: R-165.322..R-165.329.

## RIGHT NOW (11-18 nightly wrap, 10:01 PM ET by `date`; this block wins over everything below; refreshed at check-ins, R-165.242)

**Live:** 0.9.9 (main 6e7b85f8). **Lead branch:** ccr-ea739a2f-dfcee4 (also pushed to ccr-e71c7674-i0i93u). **Matt's test link (EnK5):**
v262 (1795047706-c97a) = t-int-12 ce4ad461 (476 files; dist-published in scratchpad/link4 at ce4ad461): 1-6/1-7 variety, 1-9 new, 2-2 pickups.
**Matt decided 11-18:** 2-3 "bring them home"; two pitch lenses; 2-2 big pads ~2 Pokeys; plan ahead + rotate builders; 2-9 = the King's Drum +
barge/bell (6:06 PM); keep 4 members, World 2 in TWO releases (release 1 ~Fri/Sat: W1 updates + 2-2 pads + 2-4 + 2-5 (+2-3 if green)),
revisit member count Mon 11-23 evening (scheduled task set). Shown to Matt (no answer needed): live 1-1's code-drawn green boxes + the
log-plank fix prototype (R-165.292; PAINT-292 tomorrow, show the finished stills before release 1). **Matt tested v262 at 10:20 PM: "all is good"** (no difficulty tuning from the meter's low reads). **Waiting on Matt:** the 2-3 HUD-faces answer.
**THURSDAY 11-19, 8:30 AM start (packets in reference/packets/2026-11-19/, all written):**
1. ENG-285b (xhigh): the last two judge drifts (R-165.297) FIRST, final model hash by 10:30 AM, re-measure, re-prove shipped 1-6/1-8/2-1, re-curate
   seeds.test (W6 seed), lock update. Base t-eng-285 925eba15.
2. BUILD-24c (high): 2-4 on t-build-24 + t-eng-24c 1f5c4008 (raft wire, petals-in-soil, bank-join look, flagSpan tsc) in the morning; merges
   ENG-285b's FINAL model hash, then Root B + the Easy drop-judge re-tune (back 77% vs 85%, lashed 0.63 vs 0.6), relist, castBots, gates.
3. FIX-284 (high): 2-2 big pads show-first 11:30 AM, then the real tap hop on the final model.
4. VAR-19 (high): 1-9 variety (9 flags) on the final model.
Later Thursday: PAINT-292 (from GATE-292's REPORT packet: W1 log planks, art top = floor) when a slot frees; INT-13 (packet written:
merge order time-168b, eng-23, eng-25b, eng-26 (generality green), art-w2b, meter-4, art-w2a, eng-285, fix-284, var-19, build-24c,
keeper-23-29 lines as data; correct stamp breaches; one recal; every gate once) -> test link #2 ~9 PM.
**Built tonight (not merged, all reported):** t-time-168/168b (timecheck), t-eng-25b (2-5 snapper skill + meter + TURTLE kick-when-open),
t-eng-26 (2-6 wheel + ride-wheel + meter + fixture), t-art-w2a (2-3 frames + heron look), t-art-w2b (painted wheel), t-meter-4 (2-3 line
channel), t-design-29 (2-9 final), t-keeper-23-29 (2-3 + 2-9 lines), t-eng-285 (judge model + measure), t-gate-292 (finishing at the wrap).
**Open finding at the wrap:** 2-1's proven list replays RED on the t-meter-3/t-eng-24 line (ENG-26b; INT-12's head was PASS): the lead traced
it tonight (STATE); INT-13 must see 2-1 --check PASS after merges.

## RIGHT NOW (11-15, 11:16 PM ET nightly wrap; this block wins over everything below; the lead refreshes it at every check-in, R-165.242)

**Live:** 0.9.9 merged by Matt 10:58 PM ET (PR #72, main 261a1aef): rebuilt 1-6/1-7/1-8, World 2 begins (2-1 river, 2-2 designed lily pads +
spur + crown lily), engine bake-cache fix (FIX-22b). APK: https://github.com/mshaffe1111/Sloths-Adventure-/releases/tag/v0.9.9-41. Live site:
https://mshaffe1111.github.io/Sloths-Adventure-/ (publish run 43801214876; github.io is blocked from this container: confirm via runs).
**LIVE: 0.9.9 published 1:36 AM ET 11-16** (publish run 43814775377 success after PRs #73 rolled 60 min and #74 tsc skips reference/; gh-pages 'Publish 6e7b85f', pages build success). APKs v0.9.9-41 (and later builds of the same game from each main push).
**Matt's test link (EnK5):** v261 (1794801532-4c60) = main 261a1aef's tree (474 files; dist-published in scratchpad/link4 updated).
**Members:** none running. Nothing overnight. All of tonight's sessions archived (FIX-22, FIX-22b, REL-099).
**TOKENS:** Matt at 93% weekly at 10:13 PM ET 11-15; reset Wed 11-18 2:00 AM ET. Mon/Tue: lean, lead bookkeeping only unless Matt says otherwise.
**Next after the reset (ask Matt, one question):** R-165.276 variety pass 1-6/1-7/1-8 (Matt: "fix variety next"); 2-2 non-pink pickup
painting (Hugging Face: lavender hyacinth / white lily petal, then stagePlan looks.petal one line); 2-2 spur bank-foot pale strip;
R-165.277 1-4 sideways draw margin (7.02 of 7.5); R-165.271 vine fixes; R-165.274; R-165.275; KID/ADULT held-steer quirk (kid N 38/40 on 2-2);
1-8 child N 36/40; 2-1 x2300 bank band; BOUGH-HANG; bamboo re-cut; PERCH-TURNBACK; TESTLINK-PACK.
**Tonight's lesson:** D81 (packets that add drawn art list drawcheck for that stage, both ways): the 2-2 red surfaced only on the release run.

## RIGHT NOW (11-14, refreshed 5:30 PM ET for the turnover; SUPERSEDED by the 11-15 block above)

**Live:** 0.9.8 on main (merge 73e7bed0, PR #71, 11-13): https://mshaffe1111.github.io/Sloths-Adventure-/ (testers: add ?fresh=1#ctest).
**Matt's test link (EnK5):** https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb v259 = link #3 from t-int-9@0df7f3f9 (+ 1c7f6b95: the 48 KB test-link inline limit, committed 5:51) (published 5:52 PM
ET; inline limit 48 KB, 488 files, R-165.252): the new 1-7, TIPS, FIX-15/15b fig gate, chains, clip tool, POLISH-10, journal, haze fix, pit-bank fix (global), 1-1
recalibrated. 1-6 is NOT on it yet (ENG-16G). Never send testers to EnK5. Build: `python3 tools/testlink/build.py "<note>"` in a worktree
of the head, then the Artifact tool with the EnK5 url, root tools/testlink, files from filesmap.json (HANDOFF §6).
**Other links:** world map https://claude.ai/artifact/KRT1HT17cy8c7wd1pN87za; Matt's handoff doc https://claude.ai/artifact/Y664eSHsuhSWhwQAq52pVa
(Docs connector); inspiration shelf reference/plans/INSPIRED-BY.md + PLATFORMER-100.md + PLATFORMER-100-MATT.md.
**How a release goes:** only on Matt's "push": PM.md §5 + reference/methods/release.md step by step; full gates on the exact head; PR
with the GitHub MCP create_pull_request, NOT a draft; Matt merges; then check the deploy runs and the APK on the Releases page.
**Matt decided (5:20 PM ET):** fig gate option A, the branch beside a shut gate is held away and GROWS/SWINGS in when the gate opens (R-165.212;
mock-up reference/qa-reports/lead/figgate-optionA-mock-side.jpg; FIX-15b REPORT's EXACT NEXT STEP): an engine job at xhigh.
**Waiting on Matt:** (1) his look at 1-7 and the fig gate on link #3; (2) the 1-8 chase edge glow on the real 1-8 (reads a little like
smoke); (3) "push" for a release (0.9.9 = links #3 + #4 once 1-6 is in).
**Next 3 (who, tier, packet):** 1. ENG-16G (running, xhigh) finishes 1-6: height-aware swingClearance, seesaw-b out of the shipped set,
sealed-door petals, relist, bots, stills, clips (packets/2026-11-14/ENG-16G.md). 2. INT-9b phase B (xhigh): merge ENG-16G's GREEN 1-6
onto t-int-9, every gate once, the lead judges stills/clips -> EnK5 link #4 (INT-9b.md). 3. 1-8 (the chase) is NOT ready to build (ENG-B5 final 5:54 PM,
t-eng-b5@c0599609, REPORT reference/qa-reports/B5/REPORT.md): rolling nut/fruit by data, chase camera lead (1.00-1.13 s; 0.90 s on a 320 px
phone) and ?fixture=chase are done; NOT ready: phased liana, still-fork eagle, tip, painted nut/fruit (Hugging Face), the chase edge under the
new lead (fails B2's contrast bar on all 4 backdrops). Ready-to-build gate (persona): those go to an engine member (xhigh) and an art job
FIRST, with the designer answering B4's (d) (child bot reaches the fork on 1 of 3 seeds) and "is an after-crack nut a heart?"; then BUILD-18
with a fresh builder. ENG-B5's last suite re-run on de1e22fb was still running at 5:54; retire it after that result (48%, D68).
**Queue after that (as slots free):** fig gate option A grow-in (engine, xhigh); R-165.246 lift pass (one-level patches into the engine;
ENGINE-WORTHY lists in BUILD-16d/17/17b REPORTs); R-165.250 strand rule; POLISH-11 strip joins + flag ring (packet written); WIRE-ART
(underlayer + pole), ART-PRED (Matt's predator sheets, branch art-raw-2026-11-14); R-165.235 (1-1 sprint-B/C back); R-165.243/.237 polish.
**Members running (11-15, started 10:53 AM ET on Matt's 10:50 go: "i expect some real progress 2day"; cap 6 today, Matt 11:00):** INT-10 session_01FhBbYLnCbHuKEMwRppjSoU (xhigh, t-int-10: 1-6 -> link #4 by 1 PM); ENG-LOOK2 session_01FhBbYMymPJezVUKJKgwWpu (xhigh, t-eng-look2: 1-8 -> link #5); ENG-WATCH2 session_01FhBbYKFxdAwxkD83cn2RqX (xhigh, t-eng-watch2: eagle green + TUNE-17); METER-2 session_01FhBbYJcQR56Gzc4FCBspQ7 DONE 11:08 (t-meter-2@b832e240 METER-COVERAGE.md, approved 11:20) -> METER-2a session_01FhBbYJke1rHV5LLTyCuzpK (xhigh, t-meter-2a: the gate + 2-1 ride channel + clock-read bot skill; METER-2b after: dwell/2-2, misread tier, T50 fit, tie band, r=0.94). Packets reference/packets/2026-11-15/. ENG-W2b session_01FhBbYKMJ748qP7xJu1dHsz (xhigh, t-eng-w2b: river section -> 2-1); ENG-19b session_01FhBbYMK8gfZD6KkGtKCcvT (high, t-eng-19b: roost + boa bot skills -> 1-9), started 11:02 on Matt's 11:00 '6 today'. DIFF-SYNTH idle (not archived). Critic on the difficulty model + METER-COVERAGE waits for a slot.
**TOKENS (Matt, 11-15 11:55 AM ET: "At 77 pct for the week. Make sure you work lean. No testing things not necessary and real focus on getting levels deployed... having to go back and constantly fix work is just killing tokens. We do it right the first time."):** only level-deploy work runs (1-6 INT-10b, 1-7 ENG-WATCH2, 1-8 ART-18); METER-2a, ENG-W2b, ENG-19b wrapped at 11:54 with REPORTs (resume later); member branches skip the whole suite (the integration head runs it once); every heavy check runs once; the lead's packets complete the first time (the whole screen judged, D79) so nothing comes back twice.
**TOKENS 2 (Matt 11-15 12:47 PM: 'At 80 pct now'; week resets Wed 11-18 2:00 AM ET; Matt chose at 12:48 PM ET: cut to 2-3 members):** running INT-10b (1-6 + 1-7 -> link #4), BUILD-21 (2-1), ART-18 (finishes 1-8's (m)(k)(l), then stops). ENG-22 (2-2 engine) wrapped at 12:52 to resume after the reset; ART-W2 finishing its REPORT. No new members until the reset unless Matt says. ENG-VINE (R-165.271) and the timecheck gate wait.
**MORNING QUEUE (in order; xhigh boxes 75 min, builders 90, D78; cap 4 unless Matt says otherwise):**
1. CRITIC on reference/design/DIFFICULTY-MODEL.md (origin/t-diff-research@b8705922) + Matt's Gemini deep research when he pastes it (prompt: reference/research/GEMINI-DIFFICULTY-PROMPT.md). Then METER-2 step 0 (R-165.272, Matt 12:17 AM): the coverage table, every mechanic on GAME-MAP (origin/t-design-game-map) against the bot that plays it and the channel that prices it, reactive vs forced timing, every gap with a fix and a ready-by world, lead approves before the rebuild. Then METER-2a: fit the scale (T50) so gaps match how hard it feels (Matt: 1-4/1-5 "a little" harder, not 8x), and a tie band from the seed spread so easy levels are never ranked on noise. Then beatfail.ts must reproduce 1-1's per-piece r=0.94 before scoring any other stage (R-165.268).
2. INT-10 -> link #4 = 1-6: merge t-eng-petal@3802db95 (has t-build-16) + t-tools-2 + t-eng-dr; finish ENG-PETAL's EXACT NEXT STEP (1-1 relist seed 33616, whole suite, 5-7/7-1 pins revert proof, 8-2 wholesale move traced, 71/102 collectibles moved), 1-6 petals per screen (more sockets on walked pieces), 1-6 Easy gentler (band from DIFFICULTY.md), stills/clips, then Matt's link. Merge base: HOOKS 994ea4e7 (orphan root).
3. ENG-LOOK part 2 (t-eng-look@0449e838): (1c) settle after the chase lay; entry.join 'walk' for still fork + tip (BUILD-18b's ruling); tip-gap marking with the bough look; (2) the bough look (merge t-eng-dr, ONE HF bough job, show Matt first); drawcheck 1-8 sideways under limits. Then 1-8's data adds entry.join (t-build-18b@9f7d54bd), relist, bots -> link #5 = 1-8.
4. ENG-WATCH part 2 (t-eng-watch@76a81ad2): restate 4 kit tests as F1's rule (planted); F1 gated by kind (eagle yes, caiman no); merge into 1-7/1-8 lines. Then TUNE-17 (1-7 to 5.5 by METER-2's number; Normal never softened for the kid bot).
5. ENG-W2b: the river place rule (t-eng-w2@58182e9a EXACT NEXT STEP) + verdicts read painted water (Dot warns the first deep river) + one carry rule + petals on logs/pads -> 2-1 builds.
6. ENG-19b (1-9 bot skills, t-eng-19@141529cc; roost art) -> 1-9 builds.
Morning items also named: Play's off-list road trusts a throwing finish (ENG-DR S1); castBots taught skills (R-165.264); wayside 'on' moment (R-165.262); tip expiry past its section (BUILD-18b); 1-8's book clue wording (keeper).
Story keeper (standing): session_01FhBbYMCa3JXWmyQicbmxuu. Retired today, costs in LEVEL-LOG.md: BUILD-16..16d, BUILD-17/17b, INT-8, INT-9,
ENG-S5, ENG-E2, ENG-16E, ENG-16F ($41.43, ran to 54%: over the box), FIX-15/15b, TIPS, POLISH-9b/10, ENG-B4, KEEPER-17/17b, CRITIC-PERSONA.
**Turnover (Matt, 5:25 PM ET):** with link #3 (~6 PM) the outgoing lead sends Matt the persona (reference/roles/LEAD-PERSONA.md; paste
copy LEAD-PERSONA-PASTE-2026-11-14.md) and tells every member; Matt starts the new lead. The new lead's first jobs: take line 1 here,
judge ENG-16G and INT-9b as they report, then 1-8.
**Matt's decisions today (11-14):** easier 1-1 (fewer doubles, easier jumps; props off ledges R-165.226/.228); 1-4 rocks/pods slower +
telegraphed (R-165.227); fig gate a lock you can see + head stop (R-165.212) then option A grow-in; two-vine reward (R-165.229); shorter
swings (R-165.225); deep-earth underlayer (R-165.224) and living pole (R-165.209) GO; Hugging Face is the lead's call (~$56 left, ~$10
reserve); xhigh ceiling / high floor; engine drives development, never patch for one level (level.md 21-22); members run gates scoped to
their change, every gate once on the integration head; designers mix the whole shelf.
**Lessons paid for today:** D63-D70 (LESSONS.md); PM.md §7 "Retiring a member" (D68); clips judged by the named frame (D69); builders
below engine tier don't write engine code (D70); real context = last result's input + cache_creation + cache_read tokens (D64).

## TODAY 11-13 (started 10:16 AM ET; packets reference/packets/2026-11-13/TODAY.md + one per member; stop line 9:30 PM or 40% context)
| Member | Session | Model/effort | Branch | Job |
|---|---|---|---|---|
| FA | session_01FhBbYNtcMTuMaKP1e5JiQ5 | Fable high | t-fa | ascent lay finished (+ along the route, climb camera) for 1-4 |
| B15 | session_01FhBbYMteKQmarmbYVMoZiN | Opus xhigh | t-b15 | bough + limb load + marks goal, crude room, then 1-5 whole (card road cut) |
| B14 ($52.87) -> B14b ($11.78) -> B14c session_01FhBbYL2ZzaxtJErxEbEgoy (Opus high, box 3:30 PM) | t-b14 | Opus xhigh | t-b14 | LATTICE onto main, pods, cluster/gate, crude room v2, then 1-4 whole |
| ART2 (retired $24.10) -> ART3 | see STATE 12:07 PM | Opus high | t-art-1113 | HF: two-hand climb (R-165.178), 1-5 set, 1-4 pieces; inventory; cap $15 |
| ENGINE-NEEDS | (retired, $10.33) | | | plan: reference/plans/ENGINE-NEEDS.md; waves A-D in STATE 11-13 |
| ADD-LEVEL | session_01FhBbYLJhNRpJErB4SQprjk | Opus high | t-add-level | one-step add a level + registry gate (tools only) |
| ECONOMY | session_01FhBbYLiMADVRwZv3e9nCar | Opus high | t-economy | Designer: one design for score, stars, fruit, finds, hearts, lives (R-165.194), by 2:30 PM |
| NODES-TRAVEL | session_01FhBbYLVefj53Qg33YnMJEC | Fable high | t-nodes | any node any direction, legs, descent, branches, card road, node dials (R-165.196/.197) |
| PIECES | session_01FhBbYPJZkaMgp58vyKQ3yN | Fable high | t-pieces | still, cast-worlds, ride, zones-by-data, clock-on (R-165.197) |
| VARIETY | session_01FhBbYLF4aRMBR5NoxbeWGb | Opus MAX | t-nodes | vine-top fix (1-4) + make mixed node strings lay (R-165.200), 2 h box |
| INT-3 | session_01FhBbYKRV7heptxgVUtCwNF | Opus xhigh | t-int-3 | tonight's integration + 1-4's owed fixes (packet INT-3.md) |
| FIX-B | session_01FhBbYMUNZNCRSqaWMZWoTv | Opus high | t-fixb | 0.9.8 play fixes (R-165.122,.174,.150,.151,.157) |

| Story keeper | session_01FhBbYMCa3JXWmyQicbmxuu (successor) | Opus high | t-story | bible onto t-story; closed-book check; 1-4 vine nature check |
| Critic (review) | session_01FhBbYL2LcFRBpSzwjeZ98U | Opus high | t-crit-lead-review-1113 | delta re-audit of the lead review |
Story keeper NOW = session_01FhBbYMCa3JXWmyQicbmxuu (passed the closed-book check 3/3; old session retired 10:18 AM ET, its last two turns ~$6.36, lifetime $3,930). Bible on t-story.
Retired: F15 (archived 10:16 AM; card road to a fresh Fable later). Old story keeper session_019iachLiuwNTAZUBSJWUmR3: stop after the
successor passes its check. S2 meter gate / S3 targets: after tonight (S3 writes gen2/pipeline.ts, FA's file today).

## The handover (11-12 11:01 PM ET, from the outgoing lead session_01FhBbYP63h7cCX8DyW69stq, your backup for questions only)
The outgoing lead's memory was compressed and it made three misses on 11-12 (typed times, a misread instruction, a Fable job started out
of order); Matt rotated for a sharper, cheaper lead. Read reference/handoffs/lead.md's RIGHT NOW block and the last 11-12 entries of
reference/STATE.md before anything else. In short:
- **0.9.7 is LIVE (11-13 ~9:30 AM ET):** merge d8d6a973, deploy and APK green, release v0.9.7-39. (Was: release 0.9.7 in flight) (Matt's go 11-12 ~11 PM: today's work live, What's New updated, the merge link for him). The release
  clerk REL-097 (session_01FhBbYMo7vanZV56PXG1MTw, branch release-0.9.7) builds the candidate; the outgoing lead aims to open the PR
  about 1 AM. If it isn't merged and live when you start, finishing it is your FIRST job: Matt merges, you check the deploy and the APK
  on the Releases page (release.md "After the merge"). Matt's calls: ship the new sound; ship with R-165.174/.175/.166/.171 open.
- **Matt's test link (EnK5) v252:** the 0.9.7 candidate (STATE.md 11-13 9:16 AM; v251 had the vine-pair room, now superseded by LATTICE on t-lattice). The integration head is
  t-int-2@f01c76f7.
- **Levels:** 1-1, 1-2, 1-3 built (Matt rated them 4-5, 2-3 and 1 on the new meter). **1-5 is designed and its lines are approved
  (t-15-design); it is the NEXT level to build, ahead of 1-4.** 1-4 is designed around a vine field Matt approved (t-15-design); it waits
  on its engine pieces, including the ascent lay (Fable WIP on t-eng-ascent) and the vine-field mechanic (WIP on t-lattice), and on a plan
  for where the vine field returns later in the game.
- **Difficulty:** the hardness meter's research and plan are done (DIFFICULTY.md on t-diff-algo). It found that Worlds 2-10 do not get
  harder on Normal today: a world-by-world rebuild target. Its next steps are R-165.176, then the meter gate, then builder targets.
- **The next release (0.9.8):** the fixes Matt and his wife's blind test asked for (R-165.174 mushroom timing, R-165.175 Dot's messages:
  tap to clear plus a slow fade, R-165.166 the snake's new name, R-165.171), plus R-165.157/.151 and R-165.158.
- **Team at handover:** the story keeper (session_019iachLiuwNTAZUBSJWUmR3, permanent: your first message goes to it); F15 (Fable,
  session_01FhBbYLH67hs9RNxYKQnb2B, idle: it owns 1-5's card road on your word, after 1-5's level is built on plain splits); REL-097
  until 0.9.7 is live. BC-FIX and LATTICE stopped at midnight; their work is on their branches. Nothing else runs.
- **Matt paused the team at midnight 11-12. Nothing restarts until he says go.**
- **Usage:** Matt reset his weekly usage at about 10 PM on 11-12, and about 4% was gone by 10:36 PM. He wants as many levels as possible
  out of this 100%. That is the scoreboard.
How to do each of these is yours to work out from the documents. Don't take the outgoing lead's plan as given: your cold review (Start
now, step 6) is where you challenge it. If a fact is missing, ask the backup lead (session_01FhBbYP63h7cCX8DyW69stq), facts only.

## The backup lead
session_01FhBbYP63h7cCX8DyW69stq (the 11-11/11-12 lead). Questions only, facts only ("where is", "what was"), never "why" a
strategy was chosen; write every answer into the documents the same day. It does no work and dispatches no one.

## Start here
reference/roles/LEAD-PERSONA.md "Start now, in this order"; then reference/roles/PM.md (your manual). The full paste Matt used to
start you is reference/handoffs/NEW-LEAD-2026-11-13.md.

## RIGHT NOW (11-12 8:42 PM ET; this block wins over everything below it)
DONE TODAY: Matt's test link EnK5 v250 PUBLISHED 8:10 PM from t-int-2@465023ef: 1-3 (Fable W1C, finished by F13 Opus max) + 1-2 (D12
Opus max) designed levels + 1-1 pass + fixes. Every CLAUDE.md check green on 465023ef EXCEPT buildcheck (446/430 ms vs 150: P11 +~180,
Y2 +~180; BC-FIX packet ready, blocks 0.9.7). Lead judged the real build (fresh save; path: Settings > About > tap Shaffer x10 > World
Map > Big explorer). Matt played: 1-1 = 4-5, 1-2 = 2-3, 1-3 = 1 on a new 0-100 Normal HARDNESS METER (R-165.172; STAGE-RULES §1 #5);
from 1-4 Normal must challenge adults, Easy = casual playthrough. His wife plays 1-2 vs 1-3 blind tonight: record her notes separately.
PAUSE AT MIDNIGHT 11-12 (Matt): nothing restarts until Matt says go. See "The handover" above; LATTICE (t-lattice@f302f06e, the vine field mechanic, passed) and BC-FIX (merged in release-0.9.7) are done.
stop 1 AM); DIFF-ALGO (Opus MAX, session_01FhBbYLkEmfNhWBz7cCsNXu, t-diff-algo: research incl. the internet + the meter + the arc for
all 10 worlds + the engine's levers + a read-only prototype calibrated to Matt's ratings, stop 1:30 AM); INT-2 (session_01FhBbYJyqGNbY6jh1mWA5WW)
DONE and retired (final head t-int-2@f01c76f7: + 14 w1traps catalog rows; new packets base on it). Story keeper (session_019iachLiuwNTAZUBSJWUmR3, permanent): nature
check duty before each level (R-165.164; bar: "does it make sense there to a player"); snake rename = Golden Eyelash Viper (R-165.166, tomorrow).
WAITING ON MATT'S RESET (he was at ~96-99%; he says when): Fable on ENG-ASCENT (packet 2026-11-13/ENG-ASCENT.md, the ascent lay first)
+ Fable's 1-5 idea list C (IDEAS-1-5.md; A = Opus xhigh t-ideas-15-a@d4ae2319, B = Opus max t-ideas-15-b@df33077c, both done); then D15
(Opus max) designs 1-5 (D15.md: Normal target ~5-6); BC-FIX (Opus xhigh). 1-4's design passed (t-14-design@1b88b431); its build waits
on the engine pieces + Matt's feel test; its build packet must set a Normal target ~4-5 and revisit "a knock never costs a heart".
TOMORROW: retro + LEVEL-LOG costs; 0.9.7 prep (BC-FIX, R-165.157 testers on 1-3, R-165.158 About, R-165.125 sound question, clear the
tester sheet after the archive copy); story keeper's words (R-165.165/.166/.171); level.md rule changes the lead approved (list in STATE
11-12 8:24 PM). D30 REPEAT today: stamp every ledger time with `date` inside the writing command (R-165.168 gate ordered).

## EARLIER (superseded) RIGHT NOW (11-12 11:20 AM ET; written before the lead's memory compression; this block wins over older lines below)
Running (all report to the lead, session_01FhBbYP63h7cCX8DyW69stq; story keeper session_019iachLiuwNTAZUBSJWUmR3, permanent):
- P11 1-1 pass (Opus high, session_01FhBbYNA2XQgbQQrcxjr5GS, t-11-pass): dead-zone + bounce-purpose verdicts, hop rocks, list 258,
  first run 9800; its L18 stills PASSED the lead's look; owes: what the empty ring by the checkpoint flag is (F12 found the mushroom rim
  bug, likely the same), the x10040 soil-tone patch (one-frame stills tool?), its gates + REPORT. Retire after.
- F12 1-2 (Opus high, session_01FhBbYMY35Ak6jDnbB6WZAi, t-12-fly): 1-2 flown, 118/120 strictly clean (98%) on its own rows; ring bug fixed;
  stills judged: chain PASSES as gameplay; owes R-165.138 (tall-stem first cap) verdict confirmation, Dot's card mid-screen (live? log it),
  checkpoint-on-mushroom named. Stop 12:45 PM.
- AF audit fixes (Opus high, session_01FhBbYNyuLtE1k1CyxwaB3A, t-audit-fixes): PROOF-1's 5 violations (Capacitor 'then' AudioFocus +
  KeepAwake; Stage Cleared buttons in the home bar sideways + clipcheck; save-dialog words = the story keeper's lines, sent; generality
  gate paths; tools tests in CI) + unproven items. Stop 12:45 PM.
- W1C Fable (session_01FhBbYM1aFUg186wiXKD1bx, t-w1-creatures): creatures wired (snake, drop traps, noise) DONE; now laying 1-3 (Matt wants
  Fable to make 1-3; if Fable runs out, Opus carries on from its branch); owes the readability fixes (hive hidden behind a petal; snake
  flees TOWARD Pokey; vine a line) + reference/art/W1-TRAPS-LIST.md. Stop 1:15 PM.
- GL0 Fable (session_01FhBbYMMBxNi4RVq9QZKCJF, t-webgl-0): cut to the measuring stick + PixiJS Stage 0; step 3 planned for Opus.
- PROOF-1 Critic (session_01FhBbYMYtRUNd5ze6kU5rsW, t-proof-audit@179cdb8a): verdict REJECT (5 violations, now in AF); KEEP it for the delta
  re-audit of AF + INT-2.
MATT 11:23 AM: 1-3 FIRST on his test link TONIGHT by ~9 PM, shown as it really is (stand-ins named); 1-2 rides along only if it passes.
P11 retired 11:21 AM; F12 retired 11:29 AM (t-12-fly@ed329f74, 1-2 118/120 clean both settings, chain.mount = R-165.138, R-165.140 = Dot card; $14.72). INT-2 packet: reference/packets/2026-11-12/INT-2.md (t-int-2), session_01FhBbYJyqGNbY6jh1mWA5WW, Opus high, started 11:24 AM, stop 4:30 PM.
11:45 AM: the lead judged W1C's 1-3 stills (d80abcba): PASSES as gameplay; stand-in contraption art NOT at the bar (green poles =
umbrellas, stone = grey egg, plain hive, handle not "punch me"); soil seam in trap1 upright; Dot's knockout line on a trap -> story keeper ruling.
ART-W1 (Opus high, session_01FhBbYMpG8Whyc8dYXFUYBR, t-w1-art from t-w1-creatures, packet reference/packets/2026-11-12/ART-W1-TRAPS.md,
GPU cap $6, stop 4:30 PM): paints handle, anchor, vine, hive, stone on Hugging Face; contact sheet to the lead before cutting.
11:55 AM: W1C 1-3 laid 99% on 1-1's judged rows, NOT flown by bots (no bot knows the vine handle; no 1-3 JUDGED rows). At 1:15 the lead
writes P13 (Opus high, from W1C's head): fly 1-3 with the bots both settings (completable), bots learn the trap handle (general), 1-3's
own JUDGED rows + the real 120-roll number, 1-3 seed list, funcheck, 2-min length, first-appearance taught; stop ~4:30 PM.
Tonight's chain: P13 + ART-W1 (4:30) -> INT-2 merges W1C, P13, ART-W1 (~5:30) -> full gate (~6:30) -> stills to Matt (~6:30-7) -> test link ~9 PM.
R-165.141 (Matt: snake always glides away) with W1C. No noise teach in 1-3 (map); noise must not wake creatures untaught.
12:00 PM: AF retired (t-audit-fixes@98149355, all 5 fixed, $9.72). INT-2 step 1 = t-int-2@168b9309; now merging t-12-fly + t-audit-fixes
+ the lead branch. yield.test.ts:62 RED (11/30, floor 12) from P11's verdicts -> Y2 packet (reference/packets/2026-11-12/Y2-YIELD.md)
starts from INT-2's next head; then PROOF-1 delta re-audit (AF + INT-2).
12:07 PM: RF2 (Opus high, session_01FhBbYNAQ6YJ6gEcgAWgz5k, t-render-2 from t-int-2@168b9309, packet RF2.md, stop 3:30): R-165.146 soil
seam + R-165.129's open part. W1C 133f542d: R-165.141 done, trap Dot line done. P13 MUST also move "excuse me" from 1-3's halfway
wayside (wayside.ts:67, DotGuide.tsx:1321 by stage id) to the first punch-glide moment, before tonight's test link.
12:05 PM: GL0 retired (t-webgl-0@fdaa5333, REPORT 37 lines): stick + Stage 0 in; R-3.3 copy layer NOT kept (slower); frame = GPU fill
(backdrop strips ~half); next WebGL step (Opus): re-take phone numbers with the fixed gpuprof, then SHOW the backdrop on WebGL under a
see-through 2D canvas (blend effects move first). Full tests/drawcheck/clipcheck etc NOT run on it; not in tonight's merge.
R-165.142 (gameCanvas willReadFrequently fix) lives on t-webgl-0: decide whether INT-2 takes it for 0.9.7.
12:10 PM (Matt 12:07): FABLE (W1C) DESIGNS AND BUILDS 1-3 (no 12:30 stop): reference/design/1-3.md + LEVEL-BAR.md draft by 1 PM, then builds.
P13 (Opus high, session_01FhBbYLQMBLSzszj1sXmkwV, t-13-proof from t-w1-creatures, packet P13.md, stop 4:30): plumbing only beside it.
12:52 PM: t-int-2@91af3475 = engine + P11 + render + pit + F12 + AF + lead docs (only yield red). Y2 (session_01FhBbYM4174oEe1R2ocGwwk,
t-yield-2, stop 3:30) started from it. PROOF-1 re-auditing the delta on it (stop 2:15). INT-2 WAITS for the lead's word (~4:30-5:30):
merge t-yield-2, t-render-2, t-13-proof (carries W1C's 1-3 moved into World 1's kit), t-w1-art; then full gate + test-link build.
W1C (Fable): 1-3 built to design (480/480), now moving into the shipped kit (hand-built 1-3 deleted); Normal hotter; finale hop gap.
1:08 PM: ART-W1 contact sheet judged (handle B/B, tendril A/A, anchor B sapling carries the whole trap, vine A, no leaf clump, stone B/B, hive =
Matt's frames 1-2); $1.93 of $6 spent. OPEN: the master catalog (reference/art/CATALOG-MASTER.csv, tools/art/catalog_master.py) lives only on
t-engine-inventory@621a3d2b (PASSED 11-11, never integrated): INT-2 merging it now (1:12 PM); ART-W1 writes its rows to
reference/art/catalog-rows-w1traps.csv meanwhile.
1:10 PM (Matt asked if 1-2 works): the shipped game still builds the OLD 1-2 (F12 stills used a hook). P12S (Opus high,
session_01FhBbYLWBAyFDZwv15qoG2N, t-12-ship from t-int-2 + W1C's listedRoll, packet P12S.md, stop 5 PM): 1-2 into the kit, seed list,
bots, real-game stills; CTEST_STAGE_ID='1-2' (testers' control test): it reports and WAITS for the lead's ruling. Rides along tonight
only if it passes; INT-2 merges t-12-ship after t-13-proof.
1:30 PM: RF2 retired (passed). PROOF-1 delta: 5/5 fixed; REJECT on NOT_IN_CI growable -> INT-2 fixing (+R-165.152/.153), then PROOF-1
re-checks that item only. INT-2 also merging the inventory (done) + 5 passed-never-merged branches (E1 recorder, w11-analyst, ADR docs,
reach specs, 1-2 packets). P13: real 1-3 120/120 on own rows; bots no softlock; 1-3 seed list waits for W1C's teach + Easy-length head
and the lead's OK (filter = 1-1's; 2-min floor for every tier). P12S: CTEST does not use 1-2 (data is 1-1 runs); R-165.151 = old control
course leftover, after tonight. Lead session 375k context, $85 at 1:24 PM.
2:02 PM (Matt 1:37): D12 (Opus MAX, session_01FhBbYL2J8WMSCxDNyH7jt7, t-12-design): 1-2 DESIGNED + built (1-2.md to the lead 3:15 PM).
F13 (Opus MAX, session_01FhBbYLor45ufvfpo74eKDv, t-13-finish): reads now; TELL IT when W1C stops, then it finishes 1-3 from W1C's last head.
P13 + P12S = plumbing only. Packet D12-F13.md. Merge order tonight: t-yield-2, t-render-2, t-13-finish (holds W1C+P13), t-13-proof,
t-w1-art2 (ART-W1B, replaces t-w1-art), then t-12-design (+t-12-ship) if 1-2 passes the lead's look.
2:26 PM ET RUNNING: F13 (Opus max, session_01FhBbYLor45ufvfpo74eKDv, t-13-finish: 1-3 finish from W1C's FINAL head d03487f7; H beat,
shimmy vine longer, goal = trap count, gates, stills); P13 (bots, 1-3 seed list on F13's final head with lead OK); D12 (Opus max, 1-2 build,
session_01FhBbYL2J8WMSCxDNyH7jt7); P12S (1-2 plumbing + gen2 lays the existing w1_note find); ART-W1B (session_01FhBbYKTygXnUZ3ts1re6dE,
t-w1-art2: second sapling, hive A, natural tendril anchor, vine-wrapped stone, shimmy vine pieces, Meeca's leaf note, w1sunrise-far repaint);
Y2 (yield); INT-2 idle. W1C (Fable, $108) and ART-W1 ($17) retired. 1-3 rulings: hearts = game's rule; goal = every trap; no made things.
0.9.7 RELEASE TO-DOS (Matt 11-12 afternoon): testers' link plays 1-3 only (R-165.157, P12S or tomorrow's helper); at release, clear
"Sloths control tests" Sessions rows 2+ (archive copy made and verified; see STATE.md); ask Matt the R-165.125 sound question first.
3:52 PM: P12S retired; FX (session_01FhBbYKjnCLuVSaiv4oa69K, t-fx) does flags + find spot; the ctest switch -> tomorrow. t-int-2@daa21d53
holds Y2 + RF2. 1-3 seed list recorded (P13). About pages APPROVED (STORY-LINES.md; About is a living page). Usage 90% at 3:48.
Tonight's merge order: t-13-finish, t-13-proof, t-w1-art2, t-fx, then t-12-design (+t-12-ship) if 1-2 passes.
4:33 PM ET RUNNING: F13 (1-3 final: sky flip, draw breach <7.5 + drawcheck plays 1-2/1-3, teach-mark 2 lines, seed list check, stills),
D12 (1-2: thorns cost on Normal done; set-back test model; gates; then t-12-note from the integration head), FX (flags root fix
everywhere; 1-1 list re-record APPROVED; W5-8 proof; then find spot), RF3 (hollow painter), INT-2 waiting. Retired today: P11, F12, AF,
GL0, W1C(Fable), ART-W1, RF2, PROOF-1, Y2, P12S, ART-W1B, P13. About pages APPROVED (STORY-LINES.md). Usage ~91%.
6:03 PM ET: FX + D12 DONE (1-2 passed; 4 h 12 m). INT-2 merging t-fx@e085120c then t-12-design@489ae984, then D12's t-12-note,
RF3's final (passed), F13's final (lesson card + Skip); then Step 3 + test-link build; the lead judges and publishes EnK5. Pitch round per
level agreed with Matt (STATE 6:00 PM). Matt's wife plays 1-2 vs 1-3 blind tonight.
NEXT, in order: (1) INT-2 (Opus high): t-int-engine + t-11-pass + t-render-fixes + t-pit-polish + t-audit-fixes (+ t-12-fly), renumber the
  duplicate R-165.129, full gate; (2) PROOF-1 re-audits only the delta; (3) ask Matt ONE question: ship the R-165.125 sound levels or hold
  (D47), then 0.9.7 on his word (PR, he merges, check deploy + APK); (4) 1-2 and 1-3 to Matt's test link by Fri 11-13 (1-3 by Fable/W1C,
  1-2 from F12; pits from PIT); (5) HF is the lead's call ($63.53, ~$10 reserve): first job = the W1 trap art from W1-TRAPS-LIST.md;
  (6) after Matt's Fable reset: the golden 1-3 + reference/design/LEVEL-BAR.md.
Rules learned today: a HOLD or STOP to a helper goes with send_message priority "now" (plain messages wait until its turn ends: ART-W1 got a 12:31 hold at 12:50 and spent $0.13 meanwhile); judge every still before Matt sees it; re-judge when a helper replaces its stills; "as good or better", never
pixel-identical (STAGE-RULES §5b); Matt-reported items tagged on ROADMAP the same turn; effort: xhigh only when needed, max when needed.
Check-in trigger: re-arm send_later every 30 min while anyone works.
FABLE 98% at 2:23 PM ET: W1C stopping, F13 took over 1-3. FABLE 94% / ALL MODELS 82% at 1:36 PM (Matt chose: Fable stops when it runs out ~3 PM, Opus finishes, reset ~4:30-5 PM, Fable polish after his notes). FABLE 88% at 12:01 PM (resets Wed 11-18 2 AM ET; Matt may reset earlier when his normal limit, 75% at 12:03, hits 95-99%; the reserve goes to the golden 1-3 pass after his notes on tonight): GL0 stopped 12:03, W1C stops 12:30; no Fable after that unless the lead names a packet.
Matt 11:20 AM: this lead leads him through the 1-3 build at least (do not rotate the lead before 1-3 is on the test link). HF $63.53 is the FINAL budget for now.

## Matt's direction (11-11 evening, his words)
- "You determine what should be done... The only person on the team that stays is the storyteller... I'm looking for a leader that can lead."
- "For small decisions, you make it. For big game-wide decisions, I can step in." Push back on him; keep him focused; "no tunnel vision."
- Tokens matter: cut reviews that don't pay; an auditor sweeps periodically, not every task. Short fresh sessions.
- Engine first so levels go fast; global changes before one-level fixes ("70% of the game better, then go back").
- Fix what we know BEFORE the audit; the audit then PROVES the engine ("prove it to me that it works").
- Fable 5.2: "use it for as much of the engine as possible and get ahead"; he decides each extension (asked 10:45: not answered).
- Quality bar: "competitive against AAA studios, on the same bar as indie: creativity, style, and fun."
- Build order agreed 9:44 PM: World 1 COMPLETE first (9 levels + Venom Fang checked against the new rules + its hidden stage), then main
  levels world by world (each shipped whole; old bosses and specials stay until replaced), then bosses and special stages as their own pass.
- Creatures (9:41 PM): unique casts per world; "Fable has complete control of these enemies"; guardians much, much larger than Pokey.

## Where things stand
- **LIVE: 0.9.6** (the new 1-1), merged 7:04 PM (PR #69, merge 585ef376); APK https://github.com/mshaffe1111/Sloths-Adventure-/releases/tag/v0.9.6-38;
  Matt's test link EnK5 v246 = 585ef376. Defect D45: deployed main JS 254 B over chunkcheck's budget (chunkcheck builds without BASE_PATH).
- **Engine work done tonight, all on branches, NOT merged, nothing changes play (stage lock 102/102 on every branch):**
  | Branch @head | Base | What | Who |
  |---|---|---|---|
  | t-engine-seedchunks@889302163 | t-int-1-1 | R-165.112 seed lists out of the main chunk (makes room). Its Critic saw roadmapcheck failing on the head: fix at merge | Fable (old team) |
  | t-engine-guards@b3e8db15 | release-0.9.6 | R-165.116 frame loop, R-165.117 saves, the generality gate (38 literals known, shrink-only) | Opus |
  | t-engine-fixes@f85a8729 | t-engine-guards | EN-F DONE: the audits' known findings fixed (full suite 2,765/0), R-165.125 sound (sliders, limiter, lower defaults: Matt to judge by ear); parked items in its REPORT.md | Opus, retired |
  | t-engine-yield@729f249d | release-0.9.6 | generator clean 9%->57%; listable 33%; travel as a mode (stage kit types merged); any listed stage by data; hurt floor (not drawn); builtOnArcs; GraphBrief.pits | Fable |
  | t-engine-clock@fd94c3f6 | t-engine-yield | the one clock (every timer moved bit-identical), beatBrick, clockaudit; stillness + watchers; noise + sleepers + drum; rides | Fable |
  | t-engine-library@cac3a859 | t-engine-yield | pickups by brief; sections picked by need; one brick in two worlds; 1-2 needs 11 new sections (was 42), 61/56% clean but for the unpainted thorn bed | Fable |
  | t-engine-predators@9bd5cee6 | t-engine-clock | reference/design/PREDATORS.md (story keeper PASS) + src/game/predators/ kit (8 habits, 13 animals, move ladder in TAUGHT/inWorld) | Fable |
  Parked: t-engine-11-followup@f24af141 (1-1's polish pass, after the engine); t-assets-compress@ffee5acc (waits for Matt's pick).

## Tomorrow, in this order (START ONLY ON MATT'S WORD; ALL HELPERS ON OPUS 5.5, no Fable: Matt 12:06 AM ET)
0. **Matt-reported sweep FIRST** (D47; Opus high, short): every issue Matt reported (STATE.md, handoffs, ROADMAP, qa-reports, the testers'
   sheet data the bots came from) that is still open; tag each on ROADMAP.md as reported by Matt; fixes already on a branch join the merge;
   the rest go to the top of the queue. Never ship an open Matt-reported issue without asking him directly first.
1. **Integration** (Opus xhigh, one builder): merge into one branch off main: t-engine-split@0e45a527 FIRST (EN-S: the code split, seedchunks inside, D45 fixed;
   main script 655 KB), then guards -> fixes, yield, clock, library, predators, wire (t-engine-wire: library + thorn bed + 1-2's double + clock on the fixed step; 1-2 98% clean on flown rows); PLUS from the parked t-engine-11-followup only the R-165.122 part of commit 2a988785
   (it is mixed with 1-1 items and a list rebuild: take only the hop-rock walls and their verdict, not the list rebuild) (hop rocks walked through: a generator rule, not 1-1 polish: every counted obstacle must block, or it is scenery and
   funcheck does not count it; Matt 11:22 PM); resolve conflicts; fix gates.yml so chunkcheck builds with BASE_PATH (D45); run the FULL gate once (CLAUDE.md Checks).
1a. **The 1-1 pass (Matt's two live 1-1 reports, one list rebuild):** R-165.122 hop rocks (code from 2a988785, proven by INT-E) +
   R-165.124 the dead-zone verdict with Matt's seeds 21537, 15406, 15458 as planted failures; then rebuild 1-1's seed list once, re-pick
   the first run, recalibrate; Matt sees the new 1-1 on his test link before any release.
1b. **Stranded Matt-reported fixes** (Opus high, after INT-E): R-164.1, .6, .7, .8 (commits 57898c82, 9b384389 on old branches
   engine-render/engine-runs, pre-gen2: never merge those branches): reproduce each on t-int-engine; port only the fix, with a test.
   R-164.6/.8 are the pit-wall seams Matt saw on 11-11. Register: reference/qa-reports/MATT-REPORTED.md (27 open).
2. **The proof audit** (one cold Critic, Opus xhigh): the merged engine, every gate, the bots: "prove it works" or name where it doesn't.
3. **Then build on top** (FIRST, Matt's open issues: the dead-zone petal log as a gen2 verdict with the test from his case (R-165.124); the purpose rule as a verdict (R-165.126); the pit-wall art with no seams or boxes; the lead judges stills before Matt sees them. THEN: fly 1-2 and add its JUDGED row = data; fix the narrow-hollow look in the ground painter; then) (Fable if Matt says, else Opus xhigh; short fresh sessions): paint the thorn bed (World 1 manifest art only);
   count 1-2's double on the built stage (E12 item 5); the real 120-roll 1-2 run (`tools/engine/library.ts --seeds 120`, no --flown);
   wire the clock, stillness, noise, rides and World 1's snake/eagle/boa; lay 1-2 and 1-3 (goal: on Matt's test link by Fri 11-13, else
   switch to twisting the existing levels); the WebGL measuring stick (R-150.4/R-150.1, then R-3.1 PixiJS as its own chunk).
4. **Cleanup** (Opus): the code split (each world its own chunk); delete the old generator per world on gen2; bots record which assets ever load.

## Open asks to Matt (one question at a time, your pick first)
- Fable: ANSWERED 12:06 AM: Opus only tomorrow; Matt says when to start.
- Compression DECIDED 11:00 PM: art at q82 for files above about q83, EXCEPT dark/black images (kept as shipped); music unchanged.
  About 14-16 MB off (app ~188 -> ~172). Run it 11-12 as a small Opus job from t-assets-compress's tools; show Matt before/after stills.
- Guardians "huge" needs a Hugging Face picture list (8 of 10 are drawn larger than their sheets already); boss pass, his approval per picture.

## The team
- Story keeper (permanent): session_019iachLiuwNTAZUBSJWUmR3. Owns story, Dot, player text; reviewed the map, the swaps, the creatures.
  Its approved lines for coming packets: reference/packets/2026-11-12/STORY-LINES.md.
- RUNNING since 11:03 PM: EN-W (Fable, session_01FhBbYLceMpXDYKrR93Htkd, t-engine-wire on t-engine-predators, stop 12:05 AM): merge
  library in, paint the thorn bed, count 1-2's double, the real 120-roll 1-2 number, then the clock on the fixed step. AS-2 (Opus,
  session_01FhBbYMEeJcQCZAxBMhq2GW, t-assets-art82, stop 12:15 AM): Matt's art setting applied + every image measured against its
  original, dark images exempt, a check page for Matt. Retire both when they report (verify ls-remote first).
  EN-S (Fable, session_01FhBbYNeneV7CJUH3PDMtKm, t-engine-split on main, stop 12:15 AM): seedchunks merged first, D45 fix in gates.yml,
  a bundle breakdown, each world / old generator / special runs / bosses / story as their own chunks behind one loading seam; offline proven.
- RUNNING (11-12 10:15 AM): PROOF-1 (Critic xhigh, session_01FhBbYMYtRUNd5ze6kU5rsW, t-proof-audit, stop 11:45); P11 (high,
  session_01FhBbYNA2XQgbQQrcxjr5GS, t-11-pass, stills PASSED by the lead, gates running, stop 11:30); F12 (high,
  session_01FhBbYMY35Ak6jDnbB6WZAi, t-12-fly, stop 12:45). Done today: SWEEP-M, INT-E (green), RF, PIT (passed the lead's look).
  FABLE (10:43 AM, stop 1:15 PM): W1C (session_01FhBbYM1aFUg186wiXKD1bx, t-w1-creatures: creatures + drop traps live, 1-3 laid)
  and GL0 (session_01FhBbYMMBxNi4RVq9QZKCJF, t-webgl-0: measuring stick, PixiJS chunk, ground on WebGL).
  1-3 IS BEING MADE BY FABLE NOW (W1C, Matt 11:16 AM); if Fable runs out, Opus carries on from t-w1-creatures. After Matt's reset, a fresh
  Fable session finishes 1-3 as the GOLDEN LEVEL + writes reference/design/LEVEL-BAR.md (Matt 10:51 AM);
  Matt approves it; Opus levels are scored against it.
  NEXT: INT-2 = t-int-engine + t-11-pass + t-render-fixes + t-pit-polish, full gate, audit delta; then 0.9.7 on Matt's word
  (ask him first about the R-165.125 sound levels, D47).
- Everyone else retired tonight, branches verified. Next helpers start fresh from their role card + this note + a packet.

## How the team runs now (learned tonight; keep)
- Short fresh sessions: EN-C built 4 engine pieces for $12.48 in 46 min; EN-Y spent $55.80 in one long session. Retire at ~40% context.
- Fable: one stream per hard problem, design first inside the session, a hard stop, milestones; it can run its own subagents.
- Messages to a busy session wait until its turn ends: the brief is final; use priority "now" only to stop work in flight.
- Review by risk (TEAM.md Cost rules). Fix known findings first; one proof audit after merging.
- A creature's counters follow the move ladder (World 1 eagle = stillness and cover; throwing taught in World 3; the bell in World 2).
- The lead measures main with git show / git archive into a temp folder, never a checkout (the 8:46 PM miss).
- Every helper's "no rule loosened" claim is checked by the lead in the diff of reach.ts / verdicts.ts (done at 8:20 PM).

## Links
Live https://mshaffe1111.github.io/Sloths-Adventure-/ · testers ?fresh=1#ctest · test link https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb
World map (113 stages, engine needs, move ladder, creatures, Matt's ideas, build order): https://claude.ai/artifact/KRT1HT17cy8c7wd1pN87za
(source reference/plans/WORLD-MAP.html). Release method: reference/methods/release.md.

## Spend 11-11 evening (session records)
EN-Y $55.80 · EN-P $35.94 · EN-C $12.48 · release clerk $12.41 · AS-1 $10.79 · stopped starts about $7 · the lead about $25 ·
EN-L, EN-G, EN-F not reported by their records.
