# ENG-DARKW (R-165.597, R-165.598, 3-1's dark words): box 2

## EXACT NEXT STEP (stamped Sat 11-28 2:35 PM ET by `TZ=America/New_York date`; box 2's hand-over)
Branch t-eng-darkw-wip (safe-keep, never t-eng-w3 until the lead rules). NOT frozen. The lead's rulings: FREEZE the words + R-165.598 +
the dark's toy harness as ONE head; R-165.597 (the bot) after it lands. Items 1 and 2 DONE; item 3 (harness) BUILT and proved, NOT wired.
1. EVERY kit-merge red is on the toy (the lead's update, box 2: the kit traced the 7, 0 its fault; R-165.601, darkRims' nearest-light
   fault, is NOT in this freeze: it goes with R-165.597). On 5bfbc051 + e80ca0aa (before the wrap, kit-dark*.txt) dark had 7 red (TAP 2,
   4, 12, 13, 14, 17, 19) and darkBots 17 (1, 3, 7-12, 14-16, 18, 20, 22, 24-26); each test is wrapped \`() => onDarkToy(...)\` at
   d32ab75b, pins unchanged (darkBots's run() carries 1 and 2; darkBots 13 and 23 also wrapped: same rolls). RUNNING at the line,
   frozen: whole dark + darkBots + darkHarness on d32ab75b (/home/user/wt/logs/h5-dark.txt) and on d32ab75b + t-kit-w3a 7173810d
   (k5-dark.txt). Read both: all green on each, or trace a red by its name (the lead's rule: a gone pin is fixture; a verdict stays).
2. lockall --check (key-set diff) and castBots 3-1 x40 vs box 1's base rows (see Box 2 runs below); expected unchanged: the bots read no
   words, the hints removed are the hand-built 3-1/3-2's (the draft lifts them), darkHarness is test-only.
3. Pre-freeze (D168): `git ls-remote origin t-eng-w3` (dcccd1641 at box 2: already merged), merge a new tip by hash; tsc;
   generalitycheck; whole dotTips, playerText, dark, darkBots, darkHarness tests + importers. Freeze; hash to '@parent'; CI 'rolled' line
   + tierBots on the lead's tails; land on t-eng-w3 by hash on the lead's relay.
4. Then R-165.597, box 1's plan: the bot (tools/inspect/firsttimer.ts): startJump (:4513 on the wip) calls glowJump BEFORE the plan is drawn; glowJump (:3744) asks
   only a grounded press within GLOW_JUMP 200 px (:214). Build: after the plan is drawn (kind, hold, d2 at :4527-4535), fly the PLANNED
   jump from his own constants: vy -PHYS.jumpV at the press, then the bot's own hopFrame (firsttimer.ts:1094: takeOffStep, airStep, the
   cut PHYS.cutV after `hold`); at d2 the second press: vy = secondJumpV(vy, PHYS.doubleV * (1 + ASSIST.doubleJump * assist)) (physics.ts
   :137; engine.ts:2678, `assist` = the engine's assistNow() :7459, read via the bot's `this.e`); if that flight passes a glowRims rim (not runOff, dir his way, not given up) of the piece he
   stands on and sinks below its height past it (as RimWatch counts going over) with !glowGo(rim, DARK_AHEAD), the jump is not pressed:
   glowStop = { rim, since } and return {} (as glowJump). A flight that lands back on the piece or on higher ground is no going over.
   Planted toy first in src/game/gen2/darkBots.test.ts (lipToy :569 is the template): a tier bot pressed past GLOW_JUMP whose second press carries him over a sleeping
   rim, RED on the wip before the fix; a plant flag (as noAirStop) RED with the fix removed.
## Done-items (box 2)
- (1) One line for one lesson: dotTips `zoneLineWaits(z, hints, x)`: a zone's fallback WAITS while the stage's own teach of the same
  FIRST_OF thing is unshown and its window open (beforeX); engine.ts's zone loop asks it BEFORE it marks the kind hinted (tried again next
  frame); once the teach played, zoneLine says nothing. RED on 697b166b (proof/defer-red-697b166b.txt: RealPlay 3-1 said the fallback at
  0.03 s x 140 AND the planted teach at 0.77 s x 342); GREEN (proof/defer-listen-green.txt): darkBots "one line for one lesson" (the real
  engine; control: no teach, the fallback still said once) + dotTips "zoneLineWaits holds..." (8 cases + the engine's order). Commit 6a644847.
- (2) protoStage.ts's two "Stand still and listen" hints REMOVED, no replacement (lines-3-1.md on t-story 71d7c56b :35, :65 RETIRE).
  playerText 'the retired "listen" hints': buildProtoStage 3-1 and 3-2, seeds 1-3, both settings: no "listen", each keeps its other hints
  (3 each). RED (proof/listen-red-697b166b.txt), GREEN. No stage lost its only hint. Commit 6a644847.
- (3, the lead's third item) src/game/gen2/darkHarness.ts: 3-1's draft row with World 3's manifest FROZEN (W3_DOWN + W3_LEVEL, tips {}),
  `onDarkToy(fn)` swaps it in and back (a throw too). darkHarness.test GREEN. proof/toy-fingerprints.txt: with t-kit-w3a merged the TOY
  rolls the base's 3-1 exactly (12/12: rolls 1-6 x both), the kit's real draft moves (12/12). The defer test sits on the toy (on the kit's
  3-1 the arrival teach exists). Commits 5bfbc051, f8352653.
- Checks on b330944f (frozen /home/user/wt/head): tsc 0; generalitycheck PASS; whole dotTips 13/13, playerText 77/77, darkBots 34/34,
  dark 21/21. roadmapcheck, timecheck, knowncheck PASS on 0f2f7d36.
## Box 2 runs (finished past the line, recorded here)
RUNNING at the line (frozen trees; logs /home/user/wt/logs/): castBots 3-1 x40 on b330944f (rows-fix-b330944f); lockall base
dcccd1641 -> --check b330944f (lock-check.log); h5/k5 (step 1). Stopped as superseded: h3/k3 (0cb002c0), h4/k4 (b1a8bbe6).
- castBots 3-1 x40 on b330944f (box2/rows-fix-, sum-fix-b330944f.*) vs base dcccd1641: 200/200 keys; ONE row moved, middle Normal 30's
  dark verdict only (same run: time, crossed 30, climbed 3, every other field equal): its unlit rim x 684 y 10326 at 157.20 s clears by
  R-165.598's measure. middle Easy 13 still unlit, unchanged (R-165.597's, not in this head). Nothing new unlit.
- lockall b330944f vs dcccd1641 (box2/lock-check-b330944f.txt): 100/102 same; 3-1, 3-2: proto.hints ONLY (item 2, intended; 'gained
  verdicts' is lockall.ts:29's unhashed note, no diff). --intended 3-1,3-2 re-run RUNNING.
## Polish check: no screen or art changed; Dot's words only. The bubble not shot: the line ORDER is proven in RealPlay instead. Pushback: none on the items. dotTips.test's "the teach not played yet (a later flag)" case stays: zoneLine is unchanged; the wait is
   its own check. The protoStage hints' dotLinesData rows stay (the kit retires them, t-kit-w3a).
## Learned: a fresh container loses /home/user/wt: box 1's RUNNING base suite died with it (unrecorded); its cast rows lived because box
   1 pushed them: push a run's output the moment it lands. A toy's freeze is proved by fingerprints on the merge it guards, not by a
   self-test on the base (which can't fail). Lessons: LAWS 3, 5; D19 (RealPlay, the engine's own path); D50; D57; D59; D40 (the pins moved
   to a toy, not re-recorded).
## Unresolved: h5/k5, the lock and castBots UNREAD at the line (RUNNING); freeze, tails, landing; R-165.597. engine-core.md not
   rewritten (with R-165.597).
## Box 1 (condensed; full text at 6084adca)
- The words: ZONE_LINE.darkStill = "Too dark? Stand still. The glowworms will wake." (3.dark.fallback); FIRST_OF -> 'dark'; eng.glow.woke
  removed (39512843f). zoneLine never after the stage's teach played (8475ed985). R-165.598: RimWatch judges by the light he comes down
  in (4736e246f). Base castBots: cast/*-base-dcccd1641.*. W8 has no darkStill (proof/w8-nodarkstill.txt); kit suggestion: puff FIRST_OF.
