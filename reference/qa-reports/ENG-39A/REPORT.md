# ENG-39A: 3-9's pieces, half A (P1 the want kit, P2 the bat, P3 the cub's endure arena, P4 the bots and the builder's check)

Base db2b3351a (main, 0.10.10). Branch t-eng-39a. **Final code head 21724b52aa9c2b5ccfda114c98108280300d33cb** (this report, the
logs and the stills sit on top, reference/ only). Every log's first line names that head and its time (ET, from `date`). Hours: plan
3:17-3:23 PM; GO 3:41 PM; final head 4:57 PM; final runs 4:57-6:05 PM (2 h 24 from GO, inside the 3 h 20 budget). Cost: $49.05 (get_session, 6:06 PM ET).

## What changed (file:line on the final head)
- **P1 THE WANT KIT** (the interface the lead fixed, ENG-39B builds on it):
  - `src/game/wants/types.ts:22,45,68,123`: WantTest (hangNear, delivered, ledHome, endured), WantDef, WantRow, WantState, WantFacts.
    `WantDef.calm?: 'walk' | 'stay'` (:64) is ENG-39B's finding: only the cub walks after its calm.
  - `wants/core.ts:57` stepWant (pure): the tell loop; the not-that, one bump a try (BUMP_GAP :9), never a heart; Dot's point after
    dotAfter; each calm test; the 'delivered' hold. checkWant at :128. `wants/kinds.ts:15,30`: FRUIT_BAT, JAGUAR_CUB.
  - `wantPlay.ts:78` WantPlay, the runner. step :126: reads his hang and sit, the kit's facts and its body's acts; the push; the taught
    act; the calm. walkCalm :193 (lie, collar, down, the push under the rising post, beside him). `want:<id>` wires: `puzzlePlay.ts:576`.
  - The new outcome: `predators/types.ts:32,47,259` (Way 'want', Outcome calmed, Phase calm, plus PredatorState taught and held at
    :319,:321); `core.ts:73` want-only kinds are fair; :370 calmed; :458 tellAt (the taught act, through the whole tell); :312 the
    taught act hurts nobody; :726 a held body never acts. `ways.ts:32` underWant (laid under a want, only its want ends it);
    `castPlay.ts:149`. Calm survives a put-back (:426). The art's states calm/held (:95, :448). `roster.ts:58` TAUGHT.want 3.
  - Engine: `engine.ts:5178` stepWants (the push, Dot's lines from the row's `say`, WantFacts, moveTrader each step for a delivered
    want's body), :3350, :4943 a punch on the bat, :5423 a punch on the cub (both not-thats), :8733/:8752/:8800 drawing, :8743 no
    danger rim once calmed. ENG-39B's kit side 4ce4ac9ee merged by hash.
  - Laid by `direct/lay.ts:352` (Beat.wants: the hook as a bare root, the wall as the post's size scaled (WANT_WALL :71), the body
    as its animal under its want) and checked there (:507).
- **P2 THE BAT** (toy **3-81**, `direct/wantHarness.ts`): it hangs in the gap and flaps him back. Its tell is a look at the empty hook.
  He hangs on the hook, still, for 2 s: it flips the right way up, blooms, and the gap's post lifts. Art: its roost frames
  (`batArt.ts:189` drawHangBat), flipped in code when calmed; Dot's point is a ring over the hook (no words in code).
- **P3 THE CUB** (toy **3-80**): the jaguar's own drop, laid under its want. Its first drop lands on the kit's mango (taught: through
  the whole tell, hurting nobody, seen on an upright screen). It drops where he was; he climbs the vine and sits beside it 1 s; a
  roof ring of glowworm threads lights a quarter a round (`wantArt.ts:68`, threadArt.drawThread). Round 4 (Easy 3) it lies down,
  then the chin with the iron collar, jumps down, crouch-pushes the post up (it rises and fades), walks beside him and sits.
  **Painted**: the lead's cub poses and thorn-wood post (`cubArt.ts`, src/assets/w3-39/, catalog rows w3-39#*, inventory emitted).
- **P4 THE BOTS AND THE BUILDER'S CHECK**: `tools/inspect/firsttimer.ts:6083` wantPlan (SKILLS.want :1138): hang still on the
  hook; walk in under the cub, step out on its tell, climb back and sit. It holds the stall clock while it works a want (:8053) and
  starts it over when a want moves on (:8049). `tools/inspect/wantBots.ts` runs castBots' castRun on a toy. `wants/check.ts:50`
  wantFaults: every calm test is reachable, and every wall is SHUT. Shut means a flush roof (:122), or standing free with its top
  out of every jump (SHUT :43, :130).
- Toys are registered in `threadFixtureStage.ts:256`. The stills come from `tools/engine/wantshoot.mjs`.

## The bar (head 21724b52a; logs in reference/qa-reports/ENG-39A/logs/, first line of each names the head)
| item | result (counts line from the log) | log |
|---|---|---|
| tsc | `EXIT 0` | tsc.txt |
| generalitycheck | `generality check: 97 engine files ..., 26 literals, 26 known` `PASS` | generality.txt |
| touched run (touched.ts db2b3351a..head, the base's and t-eng-accept's lists, union: 408 `# file` lines) | `# tests 3428 # pass 3418 # fail 6 # todo 4`, EXIT 1. All 6 are **INHERITED**: run alone, each file fails the same on base db2b3351a as on the head (stumps.test 1, `# pass 2 # fail 1`; validate.test 5, `# pass 38 # fail 5`). The lead CHECKED both on main and accepted on that evidence; no workflow runs either file | touched.txt, inherited-stumps.txt, inherited-validate.txt |
| castBots (castRun) on each toy, seeds 1-12, every bot, both settings | 3-81: 9/9 lines `12/12 PASS`; 3-80: 9/9 lines `12/12 PASS` (`0 bot/setting lines FAIL` each) | bots.txt |
| planted: the skill off | 3-81 and 3-80: `9 bot/setting lines FAIL` each (0/3 every line) | bots.txt |
| validateStage on each toy, both settings | `[]` x 4 (and wantFaults in layDirect: none) | validate.txt |
| planted faults, one per piece or more | 10 plants, every one RED (`# fail` >= 1), `# restored: 0 files differ from the head` | planted.txt |
| the lock vs db2b3351a (16 layouts, both settings) | base `lock: wrote 3264 builds of 102 stages`; head `lock: 102/102 stages unchanged`, `EXIT 0`: NOTHING LIVE moved (the toys are in no world's list) | lock-base.txt, lock-check.txt |
| drawcheck on 3-81, 3-80 (upright and sideways, 4 spots each) | `✓` x 4, `PASS`, EXIT 0 (a note: shrunkOver2_5x 1.00 at one spot each sideways, reported, fails over 32) | drawcheck.txt |
| stills, upright 390x844 and sideways 844x390 | 36 frames plus the 2 FOUND pictures, no page errors; the lead looked at 12 and ACCEPTED | stills.txt, pics/ |

The bots' runs, CHECKED from bots.txt (pass / runs, hits, time median): 3-81 every line 12/12, 0 hits, 9.8-30.8 s. 3-80 every line
12/12. The child on Normal takes **6 hits in 12 runs** (a drop that lands costs a heart, as the jaguar's does; 0 lives lost). Every
other line takes 0. Times on 3-80: expert 49 s, kid 53 s, child 106 s on Normal, child 66 s on Easy.

## Pictures (pics/, JPG q85 at 1x)
bat-0 Pokey beside the gap's post. bat-1..6: the want, its tell, the not-that flap, Dot's ring, hanging, calmed (flipped, bloom).
cub-0 Pokey beside the bar. cub-1..10: the arena, the taught drop onto the mango, the fruit squashed, the tell (crouch, '!'), the
dodge, the half ring, lying down, chin up with the collar, the push under the rising post, walking beside him. Each upright and
sideways.

## Found, not mine
- **The bank painter's side face stands off the collision edge.** `groundPaint.ts:373` endFace sets the painted end piece's corner
  on the walkable top's end. Below the piece, the face carries on from the piece's foot with a wobble of up to about 19 px, eased
  in (FACE_CLEAR / FACE_EASE :370), not along the box's side. `protoArt.ts:1161` soilOutline and `:1265` drawBankArt clip the soil to
  it. On the toys' 660-deep rock it stood about 45 px inside the box (pics/FOUND-roof-inset-*.jpg). It is a live candidate wherever
  he meets a deep bank side or a hanging bank, and it is on the lead's engine list. The toys no longer use rock roofs.
- The engine has no ceilings: any roof that overhangs him is jumped up into from below. wantFaults now refuses a want wall whose roof
  overhangs it on both sides. Other pieces may have the same hole.
- puzzlePlay.ts resetRoom cleared trader.done. ENG-39B's `keep` (4ce4ac9ee) fixes this for wants.

## Learned
- Fly every gate before you trust it. A real flight found two ways over a bar that looked shut: the wall's top, then a roof he
  could jump up into.
- A still sloth is hidden from every cast animal (the world's stillness), so a want's body never sees a player standing still
  under it. Bots and stills must walk in.
- Report numbers come from logs, so they are copied, never typed.
