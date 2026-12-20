# ENG-CARDLIFE: a Dot card leaves once it has been read (1); a cut card's comeback has a limit (3); one card per gust (4)

**Jobs 1 and 3: DONE, accepted by the lead at 39c14ac83 (darkBots 42/42 on it). Job 4 (ruling (B)): code head 5a1648f77; toys RED on base
and GREEN on head, plant red, the six tests whole, 4-5 / 4-6 both shapes and 4-2 adult re-read (no line changes on fresh saves: a first-time
gust line is kept). NEXT STEP for job 4: DIRECT-49's 4-9 lines trace on a release holding 5a1648f77, on a save that has played 4-2, on Help.**

## The causes (on f0aef5788)

(1) A card's life. On the phone (FADE_K 3, dotGuide.ts:398; DotGuide.tsx:366) an untapped card stays readMs x 3 (holdFor, :456-460). It
left sooner only (a) for the level's NEXT own line waiting (:962 ownOf: "stays until the next line") or (b) by handOff (:966) for any line
waiting, which handOff refuses while env.danger (:650-655; DotGuide.tsx:1142 counts in the air over 0.3 s). 4-7 "Jump at the edge for the
high road!" readMs 5.5 s -> 16.5 s (DIRECT-47's 16 s). The wayside aside (story:L) is under ruling 2's window, LATE 8 s / 600 px from where
it is QUEUED (:344, dropped in tick).

(3) A cut card's comeback. push (:700-701): a must or a warning cuts a card not yet read in full; it goes back with `back` and until
now + 90 s. Nothing dropped it by place: the LATE window and stale skip `back` lines, `behind` is for general lines only (a laid teach is
the level's own) and laid hint rows carry no place (engine.ts:3770-3777). ownFirst puts it first. 4-8: the rocks teach came back at x
3,300, 2,740 px past its spot, and held the collar say.

## What changed (file:line on 39c14ac83; src/game/dotGuide.ts only)
- :301 `Showing.landedX`, set in onScreen (:1092) from the last tick's env.px. :395 `movedOn`: his x more than LATE.px (600) from it.
- :978 tick, the non-move branch: a card on the phone (fadeK > 1), not urgent, that has had its whole reading time (readMs of its words and
  its tap hint) AND movedOn, ends 'read' (it counts as read: the line waiting starts after the breath). A slow reader standing still keeps
  the 3x; a must waits for its tap; move tips keep their own life (out of scope, the lead 5:58 PM).
- :282 `Waiting.cutBack`, set at :711 only when the cutter is URGENT (a must or a warning). :427 `firstAt` (his x when a card first goes
  up, :821). :850 tick: a cutBack line that is not urgent is dropped once he is more than LATE.px from where it first went up. A must is never
  dropped; on a climb x stands still and nothing drops; a card a first-time hazard lesson cut keeps its comeback (ENG-QUEUE ruling 1).
- 39c14ac83 narrowed :711 to urgent cutters: on e3b108681 the limit also caught a card cut by a hazard lesson, and queueBeats.test 1 went
  red ("the long card came back after the tip"); green again on 39c14ac83.
- Tests: src/game/cardLife.test.ts (job 1, 6 tests), src/game/cardComeback.test.ts (job 3, 5 tests).

## Read times each card gets (readMs = max(4 s, 1.5 s + 0.5 s a word); on screen from Dot's landing)
4-7: moss 6.0 s, roads 5.5 s, rock 5.0 s, warm 7.5 s, way.4-7 ("Dot turns her bare patch away so it won't show. It shows.") 7.0 s.
4-8: rocks 6.0 s, collar 4.0 s, spire 6.0 s. A card leaves at its read time only once he is 600 px on; standing still, 3x.

## Proof (each with its log under logs/)

| Bar item | Result | Log |
|---|---|---|
| tsc | EXIT 0 on 39c14ac83 | tsc-39c14ac83.txt |
| generalitycheck | PASS (26 literals, 26 known) | generality-39c14ac83.txt |
| cardLife.test (job 1) on base f0aef5788 | **4 pass / 2 fail**: RED 2 (in danger: up 6.4 s, read 5.5 s) and 6 (the LATE.px measure: up 16.5 s, the 3x). 1 (no danger, a line waiting) is green on base too: handOff already did that; 3-5 are pins (standing still keeps the 3x; never before its read time; a must keeps its 3x) | cardLife-base-f0aef5788.txt |
| cardLife.test on head 39c14ac83 | **6 / 6** | cardLife-head-39c14ac83.txt |
| plant: the card-life branch off (`&& false`) | RED 2, 6 (4 / 2) | plant-cardlife.txt (the diff, then the run) |
| cardComeback.test (job 3) on base f0aef5788 | **3 pass / 2 fail**: RED 1 (4-8: the rocks teach cut by the rock-hit line comes back), 2 (the same, the hit line a must); pins 3-5 green on base too (cut near its spot comes back in full; a must cut by a must comes back 1,000+ px on; on a climb it comes back) | cardComeback-base-f0aef5788.txt |
| cardComeback.test on head | **5 / 5** | cardComeback-head-39c14ac83.txt |
| plant: the comeback drop off | RED 1, 2 (3 / 2) | plant-comeback.txt |
| every Dot / wayside / lesson / queue / story test (163 files: every test file naming dotGuide, wayside, lesson, DotGuide, dotSay or queue; darkBots left out, below), each in its own process, head 39c14ac83 | **163 files, 1,448 tests pass, 0 fail**, every file rc 0 (one red on e3b108681, queueBeats.test 1: fixed by 39c14ac83, above). darkBots.test (imports engine.ts) alone on 39c14ac83, 7:05 PM: **42 tests, 42 pass, 0 fail**, EXIT 0, 29 min (q-head/darkBots-39c14ac83.txt; its tree was moved to c186dabee for a few seconds mid-run and put back: the module graph had loaded at its start) | logs/q-head/SUMMARY.txt (one line a file) |
| the lock, lockall --layouts 16 --check against base f0aef5788's record | **lock: 102/102 stages unchanged**, EXIT 0 (record: 3,264 builds of 102 stages). The "gen2 gained verdicts and drops (not hashed)" line is the check's note | lock/lock-base-f0aef5788.txt (.json.gz), lock/lock-head.txt |
| castBots 4-1..4-6, seeds 1-12, both settings, all five bots, base f0aef5788 vs head 39c14ac83 | **base = head**: every summary line the same (54 lines, every one PASS 12/12), and the 108 rows a stage identical (sorted; --par 2 orders them) on all six | castbots/base-*.txt, head-*.txt, rows |
| analyze.py (ENG-DOTQ's laid-line check), 4-1..4-6 and 4-8, both shapes (adult Normal upright, kid Easy sideways), fresh save, base vs head | **every laid line lands within 600 px on all 14 head plays and all 14 base plays; no line worse** (each change below); flicker base 0, head 1 (named below); all 28 reach the shrine, 0 lives lost, 0 page errors | page/table-final.md; page/*.txt, *.log.json.gz |
| 4-8 kid E sideways (job 3 on the page) | head: the rock-hit line cut the rocks teach at x 1,824 (up 4.0 s); it did NOT come back; the collar landed **+145 px** (base this play: no rock hit, +320). The toy replays REL-48's trace: base back at 3,300, head never | page/4-8-kid-easy-sideways-fresh-*.txt |
| SCRATCH 4-7 lines trace, lessons off, both shapes, the reader who never taps (PB_NOTAP) | **head: way.4-7 SHOWN and read in full**, up 7.5 s (read 7.0 s), ends 'read' at x 16,405 sideways / 16,571 upright; the warm card read in full, up 7.5 s (read 7.5 s). **base**: way.4-7 up 19.1 s sideways / 17.9 s upright, ended by the rock line's cut at x 20,125 / 20,106; the warm card up 22.5 s (3x) | page47/*-loffnt-*.txt, .log.json.gz |
| SCRATCH 4-7, lessons off, both shapes, ENG-DOTQ's tapping reader | way.4-7 shown and read in full on base and head (7.5-7.9 s, tapped or read); warm 7.5-7.6 s; 0 flicker; shrine on all | page47/*-loff-*.txt |
| stills, one card leaving and the next one showing, both shapes (4-7 scratch, the reader who never taps, 2x) | upright: up-head-1 (way.4-7 up, x 15,626) -> up-head-2 (it has left, read, x 16,820) -> up-head-3 (the rock card on screen, x 20,576); base at x 18,572: way.4-7 still up (up-base). Sideways: side-head-1 x 15,524 -> side-head-2 x 16,617 -> side-head-3 x 20,530; base at x 18,595 still up | stills/*.jpg |

### Each laid-line change base -> head (px from its spot; page/table-final.md)
- 4-2 adult: leaf 1250 +516 -> +452 (better); kid: 1250 +359 -> +332, 3650 +178 -> +187, 5500 +182 -> +210 (+28;
  play-to-play: the bot's place when the line starts). 4-3 adult: 620 +178 -> +215, 1990 +269 -> +213, 7400 +294 -> +284; kid: 620 +187 -> +205,
  1990 +206 -> +178, 7400 +296 -> +167. 4-8 adult: rocks 560 +272 -> +179; kid: collar 3960 +320 -> +145. Every other line within 10 px.
  None goes past 600; none MISSING on either tree.
- **Flicker, head 1**: 4-3 adult upright, "Reach the shrine to finish the stage." landed x 20,562 and was cut 0.03 s later by the must "A
  Heartbloom! And it's sitting right on the shrine door..." at x 20,571: the SAME pair ENG-DOTQ named and the lead accepted (1:31 PM). On
  base this play the same must cut it 0.03 s before it landed (counted "cut before landing"). The must's arrival, not this change.
- **Comebacks now dropped that showed before (the lead, 5:59 PM)**: ONE, 4-3 kid E sideways: the shrine goal line (up 1.4 s of 4.0 s) cut by
  the Heartbloom must at x 20,574; base: back at x 20,666, at the shrine door (20,700); head: dropped at x 20,630 (604 px from where it first
  went up). It is the case ENG-DOTQ carried ("a goal line WAITING at the shrine itself, where it teaches nothing"). Every other cut and
  comeback is the same on both trees (4-3 adult's shrine line comes back +264 px on both; 4-5's gap lesson and 4-6's flag lesson and
  wayside come back on both: those are cut by the level's line, not a must, and keep their comeback).

## Job 4: one card per gust (the lead 6:54 PM; ruling (B) 7:55 PM; its own commits, code head 5a1648f77, logs under logs/job4/)
- Cause (f0aef5788): the lane's first zone line ("Gusts blow on a beat. Watch the leaves.", engine.ts zone loop) and the kit's chime tip
  (w4Play.ts, "Chimes! Wind's coming." / "Hear the chimes? ...") each have their own once-memory; nothing ties them to one lane, in the
  engine (what is sent) or in Dot's queue (what goes up). On 4-6's page the gust line is SENT first (x 11,302), waits in the queue, and the
  chime tip (sent x 11,687) goes up first; then the gust line comes up after it.
- The rule (the lead): when the chime tip comes first, the gust line repeats the moment and is not said; gust line first, then the chime tip
  stays two cards (they teach the beat, then the chimes: chimeOnce.test 2, 5 and gustRow.test 4, 5 pin it). Ruling (B): a gust line that is
  a FIRST-TIME teach (gusts not yet taught on this save) is never dropped: it teaches how to read the beat (queueThree.test 1 pins it).
- Change: w4Play.ts TipOpts.lane (the chime tip names its lane, c.zone). engine.ts `gustCarded` (the lanes whose chime tip was sent): the
  lane's zone line is not sent once gusts are taught on this save (seenSkills 'mech:' + firstOf(the line)). GuideLine.gustLane, carried
  engine GuideOpts -> App.tsx / realPlay.ts -> DotGuide.tsx engineLine -> dotLines.ts engineGuideLine; dotGuide.ts begin(): a NAMED line of
  lane L (the chime tip) going up drops lane L's gust line still WAITING, only when that line carries no mech (DotSay.say strips the mech of
  a thing already taught). Words unchanged; no stage id.
- History: c186dabee did both orders (chimeOnce/gustRow red) -> 946b28278 send side, tip first only (accepted) -> ff130cae4 queue side
  (queueThree 1 red: it dropped a first-time teach) -> a67c04fd1/5a1648f77 ruling (B) on both sides.

| Bar item | Result | Log |
|---|---|---|
| gustOnce.test, base f0aef5788 | **5 pass / 3 fail**: RED 1, 4 (the tip-first order, gusts taught: "Hear the chimes?..." x 200 then "Gusts blow..." x 380, normal and easy), RED 7 (the 4-6 order, gusts taught: the gust line sent first, the chime tip up first, the gust line after it). Green on base too: 2, 5 (tip first, NOT taught: two cards), 3, 6 (walking straight in, the first card is the gust line byte for byte), 8 (the 4-6 order NOT taught: two cards) | job4/gustOnce-base-f0aef5788.txt |
| gustOnce.test, head 5a1648f77 | **8 / 8** | job4/gustOnce-5a1648f77.txt |
| plant: both drops off | RED 1, 4, 7 | job4/plant-gustonce.txt |
| the six, whole, head 5a1648f77 | stormRow 15/0, chimeOnce 5/0, queueThree 7/0, queueLaid 10/0, queueBeats 5/0, gustRow 5/0 | job4/*-5a1648f77.txt |
| tsc, generality | EXIT 0; PASS (26 literals, 26 known) | job4/tsc-5a1648f77.txt, generality-5a1648f77.txt |
| page, 4-5 and 4-6 both shapes + 4-2 adult, head 5a1648f77 vs base f0aef5788 (fresh saves), and 4-6 on a save with gusts and chimes taught | **Fresh saves (gusts NOT yet taught: the gust line is a first-time teach, so ruling (B) keeps it): 4-5 and 4-6, both shapes, show BOTH cards on head as on base** (4-5 adult: the chime tip x 10,744, then the gust line x 11,638; base x 10,783 / 11,674. 4-5 kid: head the chime tip x 11,298 then the gust line x 11,755; base the gust line x 11,298 then the chime x 11,884 (play-to-play order). 4-6 adult: chime x 11,687, gust line x 12,369 (base 12,498); 4-6 kid: gust line x 11,707, chime x 12,384 (base 12,504)). So the lead's 4-5 check: on the page plays' save its gust line WAS a first-time teach, and 4-5 keeps two cards on a fresh save. (On 946b28278, before (B), 4-5 showed one card: job4/page-946b28278/.) **4-2 adult (spy working)**: the first gust says the leaves' line byte for byte (x 5,489), then 4-2's chime row (x 5,508), as base. Laid lines within 600 on all 5 head plays, none worse (4-2 adult 1250 +516 -> +194; every other line within 10 px of base; job4/page/table-job4-B.md), 0 flicker. **A save with gusts and chimes taught (PB_SEEN), 4-6 adult Normal (Tips)**: NEITHER card is said, base or head (Tips says a thing once per save), so on Tips the one-card rule never shows; it acts on Help: 4-6 kid Easy (Help), the same taught save: on BOTH trees the gust line went up FIRST (sent x 11,303, up x 11,693-11,707) and the chime tip after it (x 12,249-12,301): the pinned two-card order, unchanged. So no page play on this base showed the taught tip-first order; the toys prove it (gustOnce 1, 4, 7), and 4-9 (DIRECT-49) is the stage it is for: not on this base. Stages whose lines change on the page plays read: NONE under (B) (4-5 changed only under 946b28278, before the ruling). Next: DIRECT-49's 4-9 trace on a release holding 5a1648f77, a save that has played 4-2 | job4/page/, job4/page-taught/ (PB_SEEN) | | job4/page/ |


## Found, not mine
- **The scratch 4-7 (f0aef5788 + t-direct-47 d94d0aae1) does not reproduce DIRECT-47's 78969cc65 trace**: the wayside is queued at x
  ~13,550 (not 24,794) and the roads and rock cards are 'cleared' by their passX at ~2 s. The 3x hold shows with a reader who never taps:
  base kid sideways, the wayside on screen 19.1 s until the rock line cut it (x 13,916 -> 20,125), the warm card 22.5 s (x 22,389 -> 30,883);
  head 7.5 s and 7.5 s.
- **On the page the warm card is not a move tip**: engineGuideLine(..., {teach}) gives it move 'glide', but on the page (lessons off) it
  ended by holdFor on base (22.5 s on screen = 3 x 7.5 s): job (1)'s branch covers it. (My 5:59 PM message said it would not: corrected.)
- **The wayside's own window (LATE.px 600 from where it was QUEUED) still drops it if it waits behind a card for more than ~2.4 s of
  walking** (cardLife.test's toy at 250 px/s: queued 1.1 s before the card leaves, it is said; queued 2.1 s before, it is dropped at x
  14,600). Ruling 2's, the lead's; not changed.
- **4-8 head kid: the fern card (story:F) cut by the rocks teach at x 564 came back at x 2,480 (+1,916 px; +7,791 on the e3b108681 play)**: a comeback after the LEVEL's
  line cut it (ownCutIn's storyBack, :621), not a must's: outside job (3) as briefed. Its find is still ahead there (pastX), so it is not
  "behind". The lead's call whether the limit reaches it.
- The scratch merge had 11 conflicts (all additive: 4-8's rows vs 4-7's), union-resolved, plus three hand fixes (storyStage.ts a missing
  `]);`, pieces/index.ts PIECE_KINDS merged, pokeyJournal.ts the 4-7 and 4-8 lines kept once each) and the inventory JSON regenerated
  (tools/art/catalog_master.py --emit). tsc 0. Never pushed.
- Plays: two vites in one tree share node_modules/.vite through a symlinked node_modules: each tree here got its own node_modules of links.

## Learned
- The page bot that taps every card once read (ENG-DOTQ's) never sees a card's untapped life: prove a hold rule with a reader that never
  taps (PB_NOTAP in this lane's bot copy).
- A cut-back limit must name its cutter: the same push path brings back a card cut by a hazard lesson (ruling 1), and that comeback is pinned.

## Hours and cost
- 5:54 PM to 8:17 PM ET (date); jobs 1 and 3 final at 7:12 PM; job 4 from 7:19 PM to 8:17 PM (budget 7:43 PM, then the lead's 7:43 PM go to the 8:29 PM hard stop); GO 5:58 PM (job 1) and 5:59 PM (job 3); budget 1 h 50 from GO (7:48 PM).
- Cost: get_session reports no figure for this session; not known here.
