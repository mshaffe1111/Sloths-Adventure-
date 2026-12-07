# ENG-33I: the closing, nose to nose (the board's B8 script)

**NEXT STEP FIRST (stopped at 10:17 PM for the 10:25 PM hard stop, Sun 12-06; times by `date`, ET):** the code is finished and pushed;
the engine head is `origin/t-eng-33i` **cb9795b77** (33H + 33J + 33L + 33I). What is NOT run on cb9795b77 is listed in "Not run"
below with its command. Nothing is left running.

Start 8:51 PM. First message 8:55 PM. First code push 9:05 PM (0fc73eaa). Merged head pushed 9:44 PM (cb9795b77).

## What changed (file:line on cb9795b77)
- **The script**, `src/game/gait.ts`: `GaitClosing.nose` (`:128`); THE MARK `noseMark` (`:652`, one stride past where its lead
  stands, midway between two prints), `noseRoom` (`:655`), `atNose` (`:659`), `noseHears` (`:663`); the stand that LISTENS
  (`:583`: the hold counts only while he is still at the mark; after the grace a move or a jump is a miss: spared, then the tell and
  an in-place stamp); a stamp in its stand goes back to its stand (`:580`); the lay's refusals in words (`:752`).
- **The piece**, `src/game/pieces/gaitPiece.ts`: a falling foot counts in a nose closing as on any stretch (`:275`); its line of
  prints is on the floor from the start (`:162`); the view holds the floor it comes by, then its head and him (`:332`, `NOSE_BACK`
  `:108`); the mark is drawn (`:406`).
- **The drawer**, `src/game/gaitDraw.ts`: `noseHead` (`:135`: its snout over the mark, a hand over his head), the pose (`:178`,
  `:298`), the sniff lowers it to a touch; `drawMark` (`:362`).
- **The lay**, `src/game/direct/lay.ts:186`: hands `nose` on. **The bots**, `tools/inspect/firsttimer.ts:5132-5134` (walk to the
  mark, hold, stay as it walks over, follow it out), `:5123`, `:5153`, plant flag `noNoseMark` `:446`.
- **Toy rows**, `src/game/direct/gaitHarness.ts`: `NOSE_LEVEL` (`:204-222`), `NOSE_SAYS_LEVEL` (`:239`, the row with words);
  `tools/engine/gaitBoot.ts` lends both. **Tests**: `src/game/gaitNose.test.ts` (22), `tools/inspect/gaitBots.test.ts` (2 more).
- **Tools**: `tools/engine/gaitshoot.mjs:98` (the nose row's stills); `tools/engine/sayspage.mjs:70` (the lead's 9:36 PM add: on a
  closing nose to nose he stands on the mark, waits while the earlier bodies go, follows it out behind its hindmost foot).
- **PIECES.md section 2b**: how a level lays it (seven rules, the lay refuses the first four in words). 33H's section is 1d, 33J's 1e.
- **The mark reads as cave floor** (the lead's 8:55 PM add): a worn hollow in the prints' own mud colour, ringed with nine pale
  pebbles, between two prints; it takes the cave's light, as a held print does, while his hold counts. No dashed or UI ring.

## The proof (CHECKED = my run, this container, clean worktree unless said; logs in `logs/`)
| Bar item | | Counts line, log |
|---|---|---|
| RED first, on the base 41707ffa (ba1082a1e + 33J 7b17ca384), the test file and the row copied in | CHECKED: red | "# tests 16 # pass 1 # fail 15" (the 1 is "the old closing is untouched"). Reasons: "its snout's middle was never more than 20.6 px off him" then its nose 250 px up, not a hand; "misses, spared, stamps, knocks" 0; "feet on him 1, counted 0, put back 0". `red-base.txt` |
| GREEN: `gaitNose.test.ts`, on cb9795b77 | CHECKED | 22 of 22, inside the whole-file run below. Played, the real engine and camera, upright 390x844 and sideways 844x390, Normal and Easy: he rests 7.8 px off the mark; its front foot 76 px short of him; its nose 8.9 px over his measure through the hold (155 frames), -6 in the sniff; 12 feet of its walk on, the nearest 84 px from the mark; its hindmost foot 260 px past him at the stamp; misses 0, feet on him 0; the whole head and all of him in the view through the hold; largest view step 0.041 |
| A miss in the hold | CHECKED | "misses, spared, stamps, knocks" = 2, 1, 1, 1; the stamping foot 76 px from him; set back at x 1303 (where he came in); no heart, no life |
| Off the mark, on a print; and moving under it as it walks on (the lead's add) | CHECKED | foot on him 1, counted 1, put back 1; its shadow showed 0.57 s Normal / 0.87 s Easy first; under it: put back to x 1664, behind its hindmost foot (2000); misses heard as he moved 0; no heart |
| The giant's 17 test files + ciTests, whole, cb9795b77 | CHECKED | "# tests 211 # pass 211 # fail 0" EXIT 0. `i-gait-cb9795b77.txt` |
| The bots, every tier (7), upright and sideways, on the nose row | CHECKED | in the run above: misses 0, spared 0, stamps 0, feet on him 0, knocks 0; at the mark before it stood; inside the mark's room through its stand and sniff; it walked over him; end 'shrine', 0 rescues, 0 harms, 0 stuck. Plant `noNoseMark`: no tier clean |
| Plants, once each, put back, cb9795b77 | CHECKED: 11 red, 1 not caught | `i-plants-cb9795b77.txt`. Red: 1 foot rule off "22 / 14 / 8"; 2 hold never listens "15 / 7"; 3 head never down "18 / 4"; 4 mark on a print "6 / 16"; 5 view not asked "20 / 2"; 6 even strides allowed "21 / 1"; 7 prints not laid "21 / 1"; 8 stamp to a stop "21 / 1"; 10 bot no dodge "0 / 1"; 11 bot leaves at the sniff "0 / 1"; 12 jump not heard "21 / 1". **NOT CAUGHT on the merged head: plant 9** (the bot ignores its walk off past the wall): it was RED on 5f65a0a77 before the merge; with 33L the dark closes over it there and its feet tread no one, so the fault no longer shows |
| tsc; generalitycheck, cb9795b77 | CHECKED | no output; "91 engine files ..., 26 literals, 26 known" PASS |
| Lock vs the base 41707ffa's record (3264 builds, 102 stages), two runs, pre-merge head 3ef8154d | CHECKED | each "lock: 102/102 stages unchanged" EXIT 0. `i-lock-run1-3ef8154dc.txt`, `-run2-` |
| Lock, two runs, the merged head cb9795b77 | CHECKED: CHANGED 0 | each "lock: 102/102 stages unchanged" EXIT 0 (9:57 PM). `i-lock-run1-cb9795b77.txt`, `-run2-` |
| drawcheck, the nose row alone, both ways, cb9795b77 | CHECKED | alone (0 runs beside it): "played 2 of 2 asked", "PASS (58 s ...)". Upright fillStrokeCalls 582.43 (limit 1800), drawImageCalls 61.89 (400); sideways 753.00 and 82.50; gradients, shadowOrFilter, readbacks 0. `i-drawcheck-nose-cb9795b77.txt`. The other toy rows' draw checks were not re-run by me (33J/33L ran theirs) |
| Stills, cb9795b77, Normal and Easy, both screens | CHECKED, looked at | "PASS: 14 stills" twice; LAID and BUILT "SAME". `stills/` (28): n1 it comes, n2 the hold, n3 a move, n4 its stamp, n5 its sniff, n6 it walks on over him, n7 the wall broken |
| The says page, the tool as it was on the base, the nose row with words | CHECKED: red | "he DID NOT reach the end ... FAIL: 2 fault(s)". `i-sayspage-red-oldtool.txt` |
| The says page, new tool, the nose row with words, cb9795b77, 2 settings x 2 help | CHECKED | 4 of 4 "he walked to the end (... he stood on the mark ... wall broken true; misses 0, feet on him 0 ...)"; both story lines ON THE CARD each time; "PASS: every story line the stage lays came up on the card". `i-sayspage-nose-toy-cb9795b77.txt` |
| The says page on 3-3 (t-direct-33s 149f6358 with cb9795b77 merged in locally, not pushed) | CHECKED | 4 of 4 "he walked to the end (a closing nose to nose: he stood on the mark; its body came 35.3 s [Easy 39.7 s] after he was put down; wall broken true; misses 0, feet on him 0 ...)"; "Pokey... it's a sloth. A really, really big sloth." and "Standing still runs in the family." ON THE CARD each time; "PASS: every story line the stage lays came up on the card" EXIT 0. `i-sayspage-3-3-direct33s+cb9795b77.txt`. Run without `all` (the lines before the closing were not played) |

## Polish check (I looked at each still, upright and sideways)
- The hold: its head down over him, its nose a hand over his head, its far front foot a stride short, his face clear. Reads. `n2`.
- The sniff: its nose comes down to his head, a touch, not into him. `n5`. It walks on over him between its legs. `n6`.
- The mark: pebbles in the mud at his feet; it reads as floor, and it is small. A first-timer needs the level's teach line too.
- **Rough, named:** every shape is a code stand-in until the painted giant lands. Upright, the hold shows its head, neck and
  one leg, not its body. Its tell lifts its head and looks ahead, as on every stretch; it does not look down at him.
- **Rough, for the morning (the lead, 10:01 PM): he waits too long at the mark.** On the says page run of 3-3 its body came
  35.3 s (Easy 39.7 s) after he was put on the mark. That run puts him there at the stage's START, so it includes body 1 walking
  off; a played approach on 3-3 was not timed by me. On the toy it stands 15.6 s upright and 18.8 s sideways after the row starts
  (CHECKED, frames 469 and 565), Normal. Either way it is a long stand. The lever is data: `from` nearer the mark (PIECES 2b
  rule 6; REPORTED from the code, not flown), and on 3-3 how soon the earlier bodies are gone.

## Not run on cb9795b77 (the next command for each)
- **One of the 41 other test files that import the bot: `src/game/gen2/darkBots.test.ts`.** It was still running when I stopped
  the run by PID at 10:17 PM (the hard stop); it has no result. Command: `npx tsx --test src/game/gen2/darkBots.test.ts`.
  The other 40, CHECKED, clean worktree of cb9795b77, four at a time: 40 of 40 "EXIT 0"; summed "tests 413 pass 411 fail 0"
  (2 are neither pass nor fail: skipped or todo, I did not look which). `logs/i-importers-cb9795b77.txt`, the loop `logs/importers.sh`.
- **The says page on 3-3 with `all`** (the story lines laid before the closing): `node tools/engine/sayspage.mjs 3-3 5273 normal,easy default,quiet all`
  on a tree that holds 3-3 and this engine head.
- **The other toy rows' draw checks** on cb9795b77 (first row, rest, dark, 3-95, 3-96): as `logs/i-drawcheck-nose-cb9795b77.txt`'s
  first line, with `__GAIT_ROW` unset, `rest` or `dark`.
- **A nose closing on a `then` stretch** has not been flown (PIECES 2b, "Not built").

## Found, not mine
- `src/game/directLevel33.test.ts` on 149f6358 + cb9795b77: "# tests 15 # pass 14 # fail 1": "CHILD normal sideways: misses,
  spared, stamps, feet on him, knocks". I did not run it on 149f6358 alone. The lead named the toward-body dodge as ENG-33K's.
- t-direct-33s on the remote is 149f6358; the 308723b7 and `logs/sayspage-3-3.txt` the lead named are not there.

## Learned
- His drawn head is about 10 px under `HERO_DRAWN`: size anything "over his head" from a still, not from the measure.
- A change to a closing's last stride count moves which front foot leads: 3, 7 or 11 strides keeps the near leg off its head.
- My miss: I did not read the message queue after my first checkpoint and read the lead's 8:55 PM message at 9:31 PM.

## Hours and cost
8:51 PM to 10:18 PM ET, 1 h 27 min, one session. get_session gives no cost figure for this session.
