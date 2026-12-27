# How to make a level (the method every level builder reads, all of it). First written by W1C after making 1-3, 2026-11-12
A level is DESIGNED by a person, then built as data, then PLAYED by the bots and LOOKED AT on a phone, before anyone is told it is done.
`reference/STAGE-RULES.md` holds Matt's numbers; `reference/design/LEVEL-BAR.md` is the score sheet; this is the order of work.

## Building rules (ranked; each with the check that enforces it)
1. **One idea, said in one sentence a player could repeat.** Write it first. Check: top of `reference/design/<stage>.md`; LEVEL-BAR A1.
2. **The idea is taught safely, used, turned, then asked for in full, in that order on EVERY roll.** One graph, one piece a beat, each with a job no other piece in the pool has. Check: the stage's plan test (`tools/engine/library13.test.ts` "the arc beat for beat").
3. **Matt's verdict-enforced rules beat your design table** (flags, hearts, reach, fairness). If your table disagrees, the table is wrong; say so in the doc. Never loosen a rule to fit a level.
4. **Nobody is hurt in the story, and Easy is never harder than Normal in any number. Normal is never softened for the kid bot** (Matt 11-14 10:26 PM: "If a kid struggles, that's what easy's for"): Normal is judged by the meter band and the adult/middle/expert tiers. Check: the kit's fairness tests; count both settings.
5. **Nothing strands him.** Nothing one-way before an exit that can seal; every goal item can be reached from where he meets it. Check: the bots end `shrine`, never `stranded` (`castBots.ts`).
6. **Dot teaches BEFORE the thing, with time to read:** a teach line 800 px or more before what it teaches (3 s at a walk), nothing that hurts in between, listed in the kit's `teachTips`. Check: a distance test on the built stage.
7. **The first of everything is safe** (first enemy asleep or with the tool beside it; first use of a mechanic cannot fail).
8. **Each beat's whole question fits ONE upright phone screen from where he decides** (the tool, what it acts on, the danger), and nothing he needs is behind the HUD sideways. Check: stills of every beat, 412x915 and 915x412, judged by you as a player; put the measured px in a test.
9. **Every piece in the stage is the stage's own**, links and rests included. Check: the pool test refuses another stage's section; `npx tsx tools/validate/funcheck.ts` "looks like".
10. **What the name promises is on screen** (Branch Snakes had no branch for half a day). Check: your own eyes on a still.
11. **Look at every new piece at every size it is laid.** A style name is not a picture. Check: a still per piece.
12. **Every rule you add comes from a failing test, and every test is proven by a planted fault.** Check: `python3 reference/qa-reports/<you>/planted-faults.py`: all CAUGHT.
13. **After a stage changes builder, the WHOLE suite runs before anyone plays it.** Its own tests are not enough.
14. **Every gate runs on the exact head you report; cut scope, never a check.** Say which head each number is from.
15. **Read the result before you commit.** Never chain a test and `git commit` in one command; never `git add -A` in a side worktree.
16. **No stage id, seed or x in engine code;** a level's facts live in its world's data. Check: `npx tsx tools/engine/generalitycheck.ts`.
17. **No player words but the story keeper's.** Ask the lead for lines; hold them verbatim in a test.
18. **Name every rough spot plainly in the report.** Stand-in art, a bot that cannot do something, a number you did not measure.
19. **When a test refuses a listed layout, its rule moves into the list's judge** (`tools/engine/listRules.ts`) with a planted case, so no relist can list such a layout again (POLISH-9b 11-14: 1-1's room-for-help). Check: the plant goes red with the judge off.
20. **Never re-pin from a partial suite run;** re-pin once, against the final list, after the whole suite. Check: the REPORT names the full-suite head the pins were taken on.
21. **Prove the bots can do a new mechanic before the stage is listed:** a planted toy test (the bot does it; with the skill removed it fails), run by CI, BEFORE laying the level that needs it (1-6, 11-14: three builders lost boxes to a bot that couldn't climb out of a pit or catch a swaying liana). Check: the toy test exists and its plant is RED.
22. **Never patch for one level: fix it globally, in a flexible engine** (Matt, 11-14 1:42, 1:46, 1:48 PM: "if we never patch for one, we fix globally. So if we find something that's reoccurring when we're in world 8 and it affects world 1, we still fix it, and we let it all fix everything. We should be building our engine to be flexible so that it keeps getting better"). Before changing a level's data, ask: would any other level, in any world, hit this too? If yes, it is an engine fix: done at engine tier (xhigh; a builder session only if it runs at that tier), with a planted test, applied to EVERY stage in every world it touches, every earlier stage it moves re-checked (relist, bots) and shipped with it. A builder at high tags it ENGINE-WORTHY in REPORT with file:line and does not work around it in its level. Check: no workaround for a shared fault in a level's data; the REPORT's ENGINE-WORTHY list; the lead's retro asks of every level-data change "why is this not a piece?"

23. **Ready means proven on a REAL stage row, never a dev fixture** (lead 8:55 PM ET, D75: 1-8's chase was "ready" on ?fixture=chase and its one builder hit six engine gaps). Every piece the design names is laid by gen2 and listed by addlevel on a stageTable row before the builder starts. Check: the engine packet's done-list; addlevel prints READY.
24. **Fly the design's critical timing on the real engine before anyone builds** (1-9: the boa's rear left 7 frames to freeze on Normal, so the rear went to 1.0 s before a line was laid; 2-2's pad times come from the flown hop). Check: the design names the flight script and its numbers.
25. **STEP 0: the builder sends its plan and waits for the lead's GO** (node string; one line per beat: piece, data field; the design changes it applies). The lead rules in minutes; nothing is laid before. Check: the GO message is in the REPORT.
26. **An engine gap is reported at once, never coded around.** The builder tags it ENGINE-WORTHY and an engine member fixes it for every stage while the builder keeps laying. A stopgap only if the lead rules it, marked `// STOPGAP`, and the level does not reach Matt until it is deleted (1-8, 11-14). Check: `git grep "STOPGAP"` is empty on the integration head.
27. **Judge the BUILT stage, not its data** (1-6: a piece whose data said 280 px built 83-118 px, so a "moved" petal landed back in the same spot). Every placement claim is read from the built stage (positions, widths, petals). Check: the REPORT's numbers name the built field they came from.
28. **Bots run 40 seeds on both settings before anything is called GREEN, and every miss is traced before it is fixed** (1-6: 6 seeds hid a stage-wide petal fault, expert sealed 22/40): two runs per cause, one line each (seed, x, frame, what took him); the fix goes where the cause is (bot, engine or data). Check: the castBots 1-40 table and the trace lines are in the REPORT.
29. **No stills or clips of a stage whose bots are red: it will move.** Shoot once, on the head that is going to Matt. Check: the stills' head equals the GREEN head.

## The steps (in the order I would do them now)
1. **Design doc** `reference/design/<stage>.md` (60 lines or fewer): the sentence, the beat table (what is there, what he does, what he feels), the rules as checks. Score it on LEVEL-BAR.md before building.
2. **Arc file** `src/game/gen2/worlds/<world>Arc<nn>.ts`: the graph code (`A T P M R X R W R S R C E` style), the brief (`dealExact: true`, its `cast`), one brick per beat, the stage's own arrival, rests and exit, its lines. Hook it in the world's kit (`w1.ts`) and give it a row in `stageTable.ts`. Delete the old stage (new replaces old).
3. **Register it in one step:** `npx tsx tools/engine/addlevel.ts <stage>` (rolls, list, bots, flight, every registration: READY or MISSING by file); `libstage.ts --stage <stage>` re-rolls while tuning. Check: registrycheck.ts in CI (ADD-LEVEL, lead-approved 11-13). Then **roll it**: CLEAN on both settings, the same beats in order, and READ the counts (animals, traps) on both settings every time you change anything.
4. **Tests as you go** (`tools/engine/library13.test.ts` is the model): the plan, the counts, each phone number, each line, Easy against Normal. Plant a fault for each.
5. **Stills from the real game:** `npx vite --port 5199`; `PW=/opt/node-tools/node_modules/playwright/index.mjs node tools/engine/runs/trap-stills.mjs 5199 <out> game <stage> 1 <n>` and `stills-at.mjs ... <x>:low`. Do not save any file in the repo while it shoots (the page reloads). Judge every still upright and sideways; fix; shoot again.
6. **Bots:** `npx tsx tools/inspect/castBots.ts --stage <stage> --seeds 1-40` (rule 28; 1-6 first only as a quick look): every tier ends at the shrine on both settings, no run under 2:00, the lesson is used (first trap sprung), hits per run.
7. **The whole suite, the lock, the gates** (CLAUDE.md "Checks") on frozen worktrees (`git worktree add --detach`), so you can keep working. The lock must show ONLY your stage changed.
8. **Report:** REPORT.md with "EXACT NEXT STEP" first, the numbers with their heads, a polish check naming each still, your mistakes and the standard each changed.

## Traps (what went wrong on 1-3, and what catches it now)
- **Filing a stage under another stage's id** to borrow its flown rows hid that its pool held the other stage's sections: 119 of 120 rolls "clean", and not a level. Give the stage its own id, row and pool from the first roll.
- **Placement against reading time:** a line placed where the thing comes into view is read too late. Rule 6.
- **A design table against Matt's rules:** I designed 3 flags; his rule lays 12. Rule 3.
- **Links that are another stage's:** funcheck read 1-3 as 1-1 until it had its own rests. Rule 9.
- **A kit hook that moves an animal after the lay** made Easy drop it silently. Count both settings after every change (step 3).
- **A block ON a piece is `main` unless told:** a flag stood on a snake's log and emptied its socket.
- **Easy lays Normal's kinds, then cuts by count:** the piece your level is built round may be what it cuts. `Socket.easy: 'stay'`.
- **Green tests with the wiring missing; a tool script outside tsc crashing in the background.** Rule 12; run a tool once in the foreground after editing it.

## World 1 notes (World 1's own; later worlds add their own section)
- World 1 paints a log-style block 24-26 px thick as its fallen log; 50 px thick it is a green hedge, and over 400 px long it is two pieces with a seam.
- An upright phone shows about 425 px of stage, 270 px past where he stands at a handle; sideways about 150 px over his head is behind the goal sign.
- FAR (a liana's foot, grip 'low') is the farthest swing a real player makes, measured by the testers' let-go: the press as the swing out passes FORWARD_END 0.75 of its reach (physics forwardEndLands). gen2 lays every perch he reaches by what he sees (a grip dial, a chain's last liana) only where that let-go lands his middle LAND_IN inside it (pipeline lianaBand), never where the best press of the swing would reach; so FAR and LONG land about the same distance, and FAR's lesson is the hold, not the distance (the lead's ruling (b), 11-14 3:55 PM ET, on Matt's shorter swings R-165.225). Check: w1Swing.test.ts (the band, the built FAR perch), w1ForwardEnd.test.ts.
- No made things in World 1 (no posts, no rope): a rope is a vine between living trunks (the lead, 11-12).
- The snake: shy, 0.5 s rear, strikes where he WAS; every ending is the glide. Drop traps: `predator-kit.md`.
- Petals on a landing go where the landing sets him (0.88 of the way); no stretch over 1,050 px without a socket petal, or the shared fill (petals.ts fillGaps) lays them on pit floors; a creaky limb can't hold a petal (flowerReach.ts:140) (BUILD-16c, 11-14).

## World 2 notes (World 2's own)
- Rule 4 on a timing window is judged in SECONDS, not as a share of the bar (the lead's ruling R1 on 2-9, 11-26): the player feels
  time, and Easy's bar is stretched, so a share can read lower on Easy while its safe time is longer. 2-9's wide stones: Easy 2 in step
  0.39 x 3.30 s = 1.29 s against Normal's 0.41 x 2.85 s = 1.17 s; the wave 2.11 s against 1.85 s. Easy's window in seconds is never
  shorter than Normal's; a share is reported beside it, not judged. Check: the stage's snap/liana flights print both (2-9 flown/).
- (APPROVED, lead 11-26; proposed by BUILD-29-e) A court liana's let-go on ONE needs 0.20 s early AND late on Normal (0.30 s on Easy) at every grip he can catch, flown on the engine
  with the child's let-go (ENG-29 probes/oneMarginR.ts), not only on the model. On 2-9 the lock alone could not do it (0.88-0.92 left a
  water hole at the twist's foot); the lianas' own length could (410 -> 365 px, both). Fly the neighbours on BOTH settings: pick the middle of
  the band both pass, never an edge (Normal failed at 380 px, Easy's 0.60 s wait at 350).

## World 3 notes (World 3's own)
- PROPOSED (KIT-W3a, 11-27, for the retro): in a DOWN tower nothing in a brick rises over the shelf he enters on. The tower hangs the
  turn's catch in the band over a section's entry, and a lip 180 px over it was laid level with that catch: "a catch passes its storey"
  on 9 of 12 draft rolls. Check: the brick's probe (reference/qa-reports/KIT-W3a/probe/one.mts) on the 3-1 draft, 12 rolls clean.
- A vine's height is not scaled by the roll's tempo, a jump's drop is (pipeline.ts `dy *= T.rise`): a drop to a vine's foot is laid as a
  `walk` (unscaled) until the engine lane rules (ENGINE-WORTHY, the lead's row).
- **A call beat: the animal is only ever CALLED into the cloud** (the lead's ruling (a), 12-02, ENG-LINE31-k; PICKS-33-35.md:9 "the noise calls the prowler into the sleepy mushrooms"). Its own round holds no part of the patch's reach and ends before the cloud; the bell's call walks it along its own floor, past its round's end, to the stone in the patch (core.ts drawn, `called`). A round that runs into the patch is a clear by luck (row 6), a red. Check: castNoise.test.ts 'a bell calls the ocelot along its floor' (planted: CALL.toRound; the luck clear planted). The verdict: lureLay.ts callFaults names a round that runs into the patch's reach ('a luck clear') and a stone that does not ring over the patch and the animal's whole round from its floor (ENG-LINE31-m; it replaced the old 'stone and patch both inside one animal's patrol'); a section lays the round short with its enemy socket's `patch` (lureHarness.ts ROUND). Checks: lureLay.test.ts 'the call's verdict', w3Lure.test.ts, lureBots.test.ts 'the luck clear' (planted).

## Learned, level by level
| Level | Builder | Better or worse than the last level | Rule changed |
|---|---|---|---|
| 1-3 | W1C (Fable), 11-12 | First level designed before it was built; first with a cast and traps by data | Rules 1-18 written |
| 1-6 | BUILD-16/16b/16c (Opus), 11-14 | Worse on time: four builders, bot skills built mid-level | Rule 21 (bots proven on a toy first); World 1 petal note (lead, 11-14) |

Rule changes are proposed by builders in their REPORT's Learned section and approved by the lead after each level's retro.
- (YES, lead 12-23; proposed by DIRECT-65 on 6-5) Run the bots on all three inputs, touch, Jump button and the default; a gap a light tap can't clear never shows by touch alone.
