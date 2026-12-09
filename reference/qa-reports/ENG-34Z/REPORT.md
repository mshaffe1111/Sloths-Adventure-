# ENG-34Z: 3-4's pieces on one line (Dot in the light, the help ladder past 1-1, the painted pieces), proven together

**NEXT STEP:** the lead freezes 3-4's pieces for the level builder at t-eng-34 **c5d66fd1a** (the frozen code head; every later commit on the
branch adds only reference/qa-reports/ENG-34Z/: this report, its logs and stills). The bar is met; the line below is each count.

Branch t-eng-34, forward from 857e84cf6 (no force). Every commit [skip ci]. CHECKED = I ran it here (ENG-34Z); REPORTED = a lane's word.
Logs: `logs/` beside this file; long runs in clean worktrees (base 857e84cf6, head c5d66fd1a = the code head).

## The merges (by hash, `--no-ff`, one merge commit each), CHECKED
| merge | lane | conflicts | how ruled / nothing lost |
|---|---|---|---|
| 7ff35ec25 | t-eng-34l 1d4e93382 (Dot in the light) | none (forward from 857e84cf6) | n/a |
| 642232645 | t-eng-help 318f8c806 (the help rung past 1-1; ruling B) | ONE: engine.ts softFall (~6505): 34A-E's ledge put-back + humDrop beside HL1's `else this.rungPutBack(fellX)`, both after the shared `if (this.help) this.helpPutBack(fellX)` | adjacent edits, no contradiction: kept both, HL1's else first (it binds to that if). Every src+tools changed line from 857e84cf6 = 34L's + HL1's (vs bdd0b7720): 1618 = 1618, sorted multiset equal (engine.ts 198 = 8 + 190; DotGuide.tsx 117 = 113 + 4). Lead accepted 1:03 PM |
| 0ebaa2f92 | t-eng-34p 6c908af21 (the painted pieces; holds 34L again) | none | 3424 = 3424: 34L + HL1 + 34P's own (vs 1d4e93382) + my dotLightRung.test, equal |
| 74263c1a8 | the lead's sharper grotto (own commit) | n/a | see "The grotto" below |

## The join, CHECKED
**(a) the rung's line in the light.** `src/game/dotLightRung.test.ts` (new, 5 tests; real engine, the hum toy, its own camera at 400x880
and 880x400, Normal and Easy): three let-gos off the creep's root into its teaching pool (engine.ts safeWater: rungPutBack, then
splashToLedge back to the phrase's ledge) bring the creep line once, at the 3rd; a 4th says nothing; recorder `help move root:1 3 N|E creep`.
All 90 frames the line is up: GuideView.light on (DotGuide says it from her place), her place the creep ledge's ring, 0.0 px off screen,
nearest the side 75 px upright / 187 px sideways. Pad: untaught (the rung's UNTAUGHT list), nothing said, `help untaught root:1 3`.
Head 5/5 (logs/join-a.txt); base 857e84cf6 0/5 (join-a-red-base.txt); planted (guideView without piecesLight) 4 red (join-a-plant.txt).
**(b) one clock.** `src/game/dotLightClock.test.ts` (new, 2 tests): 16 bars listening on the creep's ledge; her wings and the other ledge's
breathing glow start the same 48 beats on the same frames, k 7..54, ONE with ONE (16 = 16), Normal B 0.95 s, Easy B 1.10 s; the ledge he
listens on is steady from her count-in's first frame. Head 2/2 (join-b.txt). It found two definitions of "the score has shown"
(34L's shownAt, threadPiece.ts:293, vs 34P's markScore, :438, a frame or two later: the ledge at 0.76 on the count-in's first ONE): the
lead ruled one definition (1:12 PM), 34P put it in (789d9380a, ledgeSteady.test); before that line 0/2 (join-b-before-fix.txt).
**(c) the exit**: stills below (the replay over the painted threads, gold for the clean creep and pale for the soft climb; her flight out
along the path x 1979 > 2211 > 3074 and home; the door's call gone at the touch: `exitItemRef.touched` true; the card).

## THE BAR
| item | counts line (CHECKED, copied from the log; head c5d66fd1a unless named) | log |
|---|---|---|
| 1 tsc | `EXIT 0` (also after each merge: 642232645, 0ebaa2f92, and the grotto) | tsc.txt, tsc-m3.txt |
| 1 the full unit suite (CLAUDE.md's list, 777 files) | `# tests 5102 # suites 0 # pass 5099 # fail 0 # cancelled 0 # skipped 0 # todo 3` EXIT 0 (1:21-3:11 PM, 110 min). The 3 todo are the files' own TODO marks, the same two files on base 857e84cf6 (w4Runtime: the 4-3 boulder x2; w1Arc19: R-165.312) | suite-final.txt |
| 1 its expected count | 5102 expected = 5102 counted. 5008 (HL1's suite, REPORTED) + 1 (742d0e1e3) + 71 (34A-E's ten new files: humBus 4, humTally 2, barRows 8, hum 11, humJoin 3, humMusic 10, humReplay 9, humSound 2, phrase 10, phraseCheck 12) + dotLight 5 + humArt 9 + ledgeSteady 1 + dotLightRung 5 + dotLightClock 2; stageSheets 8 = 8 | (below) |
| 1 the known reds | tools/validate/validate.test.ts, alone: head `# tests 43 # pass 38 # fail 5` EXIT 1; base 857e84cf6 the same five names, `# tests 43 # pass 38 # fail 5`; on src/game/ciTests.known.json (INHERITED; not in CLAUDE.md's list) | validate-final.txt, validate-base.txt |
| 2 the hum files, each alone | hum 11/11 with `KEEP THE BEAT: 160/160 runs reach the shrine unrescued with both phrases CLEAN (creep 6/6, climb 4/4); the clean tries' worst creep note 73.1 ms off its beat`; thread 18/18, phrase 10/10, humReplay 9/9, humJoin 3/3, phraseCheck 12/12, dotLight 5/5, dotLightRung 5/5, dotLightClock 2/2, humArt 9/9, ledgeSteady 1/1; every one `fail 0` EXIT 0 | perfile.txt, pf/ |
| 2 the help files, each alone | helpLadder 12/12, helpLadder11 5/5, helpLadderCadence 6/6, helpLadderGuide 6/6, helpLadderPieces 3/3, helpLadderSweep 4/4, helpLineWait 3/3, helpRung 9/9, helpRungFlight 22/22, stuckHelper 3/3, dotGuide 24/24, dotGuideDown 29/29, dotGuidePlace 14/14, dotLines 11/11, lessons 15/15; every one `fail 0` EXIT 0 | perfile.txt |
| 2 the catalog and inventory tests, each alone | catalogMerge 1/1, invDress 6/6, inventory 10/10, `fail 0` EXIT 0 | perfile.txt |
| 2/3 plainBots (tools/inspect; the careful player is the never-stuck guard's way, StillWatch, bound 8 s: on a listening ledge he stands still until the score has woken every thread) | `# tests 5 # pass 5 # fail 0` EXIT 0: new, careful, and both with the child's thumb, both toys, both settings, seeds 1-16: every run `exit 16, rescues 0, lives 0, still spans 0`; PLANTED guard names its span. The hum toy's runs are line for line base 857e84cf6's; the bar toy's put-back counts moved (the rung's card is a new line the plain bots stop to read): all still exit, 0 lives. Listed, not failed: careful child, hum Easy seed 3, a run of 4 onto 'creep' (base: the same) | plainbots-final.txt, plainbots-base.txt |
| 3 the bot tiers on the hum toy | hum.test KEEP THE BEAT above (every first-timer bot, HUM_SKILL, seeds 1-16, both settings): 160/160 unrescued, both phrases clean; phraseCheck 12/12 (the builder's check, both settings, its plants refused by name) | perfile.txt |
| 4 the lock vs 857e84cf6, 16 layouts x both settings | base `lock: wrote 3264 builds of 102 stages` EXIT 0; head `lock: 102/102 stages unchanged` EXIT 0 (the "gained verdicts and drops" line is the lock's own note, the same 41 stages as 34Y's run) | lock-base.txt, lock-head.txt |
| 5 drawcheck ALONE | `played 48 of 48 asked (scenario x orientation)` `PASS (1030 s ...)` EXIT 0, 3:11:38-3:28:48 PM, `alone: 0 other check processes`; 48 ✓, 0 breaches (notes reported under their limits) | drawcheck.txt |
| 5 clipcheck | `PASS (83 known) (1103 s ...)` EXIT 0, 1:40-1:58 PM: the same 83 known as 34Y's and 34L's runs. Its saves play no hum stage; the hum toy's screens are the stills | clipcheck.txt |
| 5 timecheck (full history fetched; the clone was shallow) | `time-stamp check over 857e84cf6..HEAD: 40 commits, 4 files, 418 lines they wrote, 35 stamps` `PASS` EXIT 0 (it first caught MY stamp, a later time written ahead in this page's hours line; reworded from `date` before the push, then PASS) | time.txt |
| 5 generalitycheck | `generality check: 91 engine files (309 exempt under the engine folders), 26 literals, 26 known` `PASS` EXIT 0 | gen.txt |
| 5 artcheck / knowncheck | `PASS` EXIT 0 / `src/game/artUse.allow.json: 210 entries` `PASS` EXIT 0 | artcheck.txt, knowncheck.txt |
| 6 sayspage 3-3, `all` (every laid line, each in turn, then the closing), both settings, default and Skip tips | `PASS: every story line the stage lays, and every must, came up on the card` EXIT 0: in all four runs "he walked to the end" and `THE ENGINE SAID 6 lines, 5 of them story lines the stage lays or musts`, each ON THE CARD: the must 0.0-0.1 s after it was said; Dot's three 0.1-19.3 s after ("I'm not hiding..." 19.2-19.3 s, behind the must's card); Pokey's 6.8-7.8 s after. (A first run without `all`, the closing's two lines only, was stopped after 2 of 4 runs, both PASS: replaced by this one) | sayspage-3-3-all.txt |
| 6 sayspage 3-1 | nothing to check and it cannot run: 3-1 lays no story line and no must (the engine's proto.hints: 3, story or must 0) and has no closing (the tool bails, as on base for 34L) | (engine read, this report) |
| 6 34L's lines trace on the hum toy (the real page, every line handed to Dot vs every bubble, each animation frame) | upright and sideways: `said and never on the card: none`; "Slide your thumb to creep along." (Dot, the rung) 560/561 frames, the bubble wholly on screen every frame, Dot on screen with it every frame; "So dark. Follow the fireflies." (Dot) 239 frames, the same | shoot-final.txt |
| 7 look at it | the stills below, all looked at by me; `no page errors` EXIT 0, both orientations | shoot-final.txt |

## The grotto (the lead's sharper pass), CHECKED
grotto-shaft-hd.webp (ad53cf0c7, sha256 38d54c68...a3e0, 2142x3840, 505 KB) replaces src/assets/w3-34/grotto-shaft.webp, same name.
`humArtData.ts` GROTTO_ART is now the DRAWN size, fixed: 928 x 1.8 by 1664 x 1.8 = 1670.4 x 2995.2 world px (34P's exactly; 0.78 world px
a picture px); `backdrop.ts` draws that. GROTTO_PLACE's pool row 0.86 and open middle 0.30-0.72 land the same: the HD picture shrunk to
928x1664 matches 34P's best at shift (0,0), mean difference 4.8/255. Catalog row: w/h 2142x3840, ship_px 2142, 492.8 KB; `--emit` changed
that one row of cast.json (pokey_scale 33.67, the same). tsc EXIT 0; humArt + stageSheets 17/17; artcheck PASS.
drawcheck ALONE on the grotto toy (`DRAWCHECK_SCENARIOS=3-92`, not on the gate's list), 3:28:48-3:29:42 PM: `✓ 3-92 port` `✓ 3-92 land`
`played 2 of 2 asked` `PASS (55 s ...)` EXIT 0 (drawcheck-grotto.txt). The stills of the fall: `pics/grotto/` below.

## Stills (pics/; the real page, 2x; probes/joinshoot34z.mjs, 34L's probe + three let-gos and a soft climb; grotto/ by 34P's grottoshoot.mjs)
The hum toy played to the door: listen, three let-gos off the root (the rung), the creep on ONE (true, gold), the climb half a beat late
(soft, pale), the door. Upright 400x880 and sideways 880x400 (the a-to-e names are 34L's):
- `a-listen-sideways` (**sideways only, the lead's ruling 1:23 PM**: upright the creep's lit threads are out of frame from the ledge):
  Dot in the ledge's ring of light beside him, the creep's painted lit threads in view ahead. `a-listen-upright` shows the ring alone.
- `b-one-*`: her wings' flash on ONE (opacity 1, scale 1.35); `b2-beat-*` an off-beat's (0.5, 1).
- `r-rung-*`: after the 3rd let-go, "Slide your thumb to creep along." on her card, the bubble and Dot IN VIEW (upright bubble
  [16,292,293,383], Dot [76,621]; sideways bubble [16,112,267,197], Dot [294,189]), her place the creep ring (x 1537, his middle 1607). It
  came 13.7 s (upright) / 13.5 s (sideways) after the 3rd put-back: it waited behind Pokey's aside (ruling B), see "Found, not mine".
- `c-mid-*`: mid-creep, the painted lit threads, the true note's bead, Dot at the thread behind him.
- `d0-leave-*`, `d-flight-*`, `d2-back-*`: her flight out along the path (fx 1979 > 2211 > 3074) and home; `d-flight-creep-*` the same
  moment with the view over the creep: six GOLD threads with their true beads. `d2-back-sideways`: the soft climb's thread pale with its
  ring at the left; Dot flying home to him; no "Touch the door!" over him (`exitItemRef.touched` true).
- `e-card-*`: the tally `6/6` gold and `0/4` pale; readable, nothing cut, both orientations.
- `grotto/` (34P's grottoshoot.mjs on this head): `g1`-`g4` he walks off the ledge and falls in front of the sharper grotto to the pool,
  both orientations; `crop-1to1-before-after.jpg`: the same crop at 1:1, 34P's picture left, the sharper pass right: the soft edges gone.
  `t1`-`t3`: the painted thread mid-swing and a fuse's front (34P's, re-shot here).
**Polish check, named plainly:** (1) upright, her exit flight is off screen almost all the way (Dot x -599, -1202, -171 css px at the three
flight stills): the path is ~1,700 px behind and the camera stays on him (34L named it; ruling (a)); sideways she is seen coming home.
(2) The pale (soft) thread reads faint under the dark veil; its ring carries it (34P named it). (3) The rung's line waits ~13.5 s behind
Pokey's aside on the toy only (see below). (4) The stills are PNG at 2x (46 MB with the logs); the next report should use JPEG.

## Found, not mine
- Pokey's wayside aside "Seems to me we've been here." (3-9's 'half' line, wayside.ts:123, by position) shows on the hum toy because the
  toy carries miniIndex 9 (threadFixtureStage.ts:221) and its half-way point lies over the creep's water; the rung's line waits behind it
  (ruling B) and shows 13.5-13.7 s after the 3rd let-go. On a REAL stage no wayside line is tied to a put-back except each world's hurt
  aside after the FIRST fall (wayside.ts hurtLine), gone long before a 3rd. The lead's follow-up; no code changed.
- The creep's words are handed to Dot twice on the toy: the rung's at the 3rd let-go, and the rope lesson's own (lessons.ts:522, ids grab
  then creep) when he takes the root again; on her card once (a line's words show once a stage).
- Upright, from the creep's ledge the first lit thread is out of frame (view ends ~x 1886; first thread ~x 1979): the lead ruled it a
  level-layout rule (1:23 PM), for the level brief: upright, the next phrase's first thread is in view from its ledge.
- My own cost to name: the multiset logs (`logs/multiset-*.txt`, 4.3 MB each for merge 3, because cast.json is one line) and the PNG stills
  are heavy for git; next time keep the sorted sets' hashes and counts only, and JPEG stills.

## Learned
- Where two lanes each define the same moment (here "the score has shown"), test the moment, not each piece: a frame-level join test
  found a one-frame split that every lane's own tests passed.
- A probe's still of a queued line must wait for the line's own words on the card, not a fixed time: another card can be ahead of it.

## Method used / Lessons applied / Method update
- **Method used:** methods/gates.md (each gate, how to read a breach) and the brief's merge rules; there is no merge method file.
- **Lessons applied:** D30 (every time from `date` in the same step; one slip, 1:13 PM typed for 1:11, corrected in the next message);
  D1/D2/D12 (the real page, both orientations, 2x); D19 (the join tests run the real engine the screen runs, not the pieces alone);
  "Lead; don't relay" (CHECKED vs REPORTED on every line: HL1's 5008 is the one REPORTED number used).
- **Method update (proposed):** a `methods/merge.md`: merge by hash `--no-ff`; prove nothing lost with the sorted multiset of `-U0`
  lines, keeping only counts and hashes (not 4 MB set files); a frame-level join test per shared moment, red on the base; the full
  suite started first in a clean worktree with drawcheck chained after it ALONE (a script waiting on the suite's EXIT); stills in JPEG.

## Hours and cost
Started 12:59 PM ET; this line written 3:30 PM ET (from `date`), 2 h 31 m, inside the brief's hard stop. The push mark (2:59 PM) was met for the code
(c5d66fd1a, pushed); the report's last lines waited on the suite (110 min) and drawcheck (17 min), which ran one after another, ALONE.
Cost: not shown to this session (get_session carries no cost), so I cannot give a number; REPORTED nowhere, CHECKED nowhere.
