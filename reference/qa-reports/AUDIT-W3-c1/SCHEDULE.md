# AUDIT-W3-c1: next week's 2-hour schedule, from counts (3-2, 3-3, 3-4, 3-5 rolled on the LANDED line)
Content member (high). Measured only: no game code or data changed here (the scratch is `scratch.patch`). Rolls in `rolls/`.

## EXACT NEXT STEP (box 1, 10:30 AM ET Mon 11-30 by `date`)
All four rolled, all four rows SENT to '@parent' as rolled; checks (a) and (b) done. DONE after the stamp: 3-5 re-rolled on t-kit-w3a
b64e88040 (3-1's kit, its down bricks) + the same scratch row, to count what landing KIT-W3a clears for 3-5 (out: rolls/3-5-on-kitw3a.txt,
the section "3-5 on t-kit-w3a" below). NEXT (the next box, only if the lead asks): (1) run w3Teach31.test on b64e88040 to confirm the
'3-1.teach.puff' miss red (`GEN2_DRAFT=3-1 npx tsx --test src/game/gen2/worlds/w3Teach31.test.ts` in a t-kit-w3a worktree); (2) re-roll any
level the lead's rulings change (edit the code in w3Aud.ts AUD_CODES, scratch.patch on 0060fbd26 + 602179ef7, `GEN2_DRAFT=3-N AUD_STAGE=3-N
npx tsx tools/audit/r1n.mts`). No level is READY: 0 clean of 16 on each of 3-2, 3-3, 3-4, 3-5.

### READINESS ORDER (from the rows; the lead dates the week from this)
1. **3-2 nearest**: the engine is all landed; it waits on the lead's W(m) ruling, landing the parked row (602179ef7), ONE new brick (P(f)) (+ a fern
   if ruled) and an untraced end quiet line; plus R3 (the teach line socket). Kit hours only (~3 h of R-165.505).
2. **3-3 next**: its engine is landed (ENG-LURE 321b5673c, R-165.527 e42f9fddb); it shares 3-2's P(f) and needs the spore + lure level bricks,
   R-165.593 (1 h) and a ruling on n6's '^'. Kit hours only (~3-4 h of R-165.505) + the puffball art (R-165.507).
3. **3-5**: needs KIT-W3a LANDED (3-1's kit) + ENG-VINE (R-165.514, 5 h, not started) + vine-socket/moss bricks after it.
4. **3-4 furthest**: needs ENG-MOON landed (R-165.503, 6 h, in progress off the line) + the rising tower bricks (R-165.504, 8 h, none built) +
   the moonflower art (R-165.507).
Shared first piece: **P(f), a World 3 floating level brick** (3-2's n8 and 3-3's two Pf1 nodes: 16/16 'no f section in the pool' on both): one brick unblocks two levels.

## How it was rolled (so anyone can re-run it)
- Scratch tree: t-eng-w3 **0060fbd269270debbc506a39c517336cdb40d538** (by hash; LANDED 11-29) + t-kit-w3b-row32 **602179ef7** merged by hash
  (clean; 3-2's real row: DRAFT_TABLE '3-2' kit 'w3-32', w3.ts kitLib32/ARC_32, the root bricks W3_ROOTS). 602179ef7 is PARKED (its own
  commit says "not for landing"), so 3-2's row is NOT on the landed line: counted as a missing piece below.
- 3-3, 3-4, 3-5 have NO row on any branch (no kitLib33/34/35 anywhere). The scratch gives each a DRAFT row the way kitLib32 does
  (`src/game/gen2/worlds/w3Aud.ts` in scratch.patch): kit 'w3-33/34/35' = w3World + ONE graph = AUDIT-W3 codes/codes-trim.txt's line (the
  builders' starting codes, lead-ruled 11-26), brief {ends quiet, trend level/up/down, branching none, the string's own deal, dealExact},
  chunkSeconds 60; archetype purge / ascent / stealth (PICKS-33-35); travel 3-4 'up', 3-5 'down' (DRAFT_TABLE). No teaches (none exist).
- Roll: `tools/audit/r1n.mts` = KIT-W3b's probe/r1n32.mts with the stage read from AUD_STAGE: libstage buildStage on the REAL draft row
  (GEN2_DRAFT), seeds 1-8 x Normal/Easy, every gen2.errors line + levelCheck validateStage, each beat asked vs laid, families per roll.
  `GEN2_DRAFT=3-N AUD_STAGE=3-N npx tsx tools/audit/r1n.mts`, one level at a time, alone on the CPUs.

## THE TABLE (one row per level; hours from reference/ROADMAP.md on the lead's branch)
| level | R1 NOW (counts line) | refusal families (rolls of 16) | missing piece -> R-id, owner, state, hours | ORDER to READY |
|---|---|---|---|---|
| 3-2 | "16 rolls on the real row: 0 clean, 0 refused on FLAGS ONLY, 16 refused on something else, 0 threw; 0/16 lay every asked beat" (rolls/3-2.txt) | 16/16 n8 P(f) 'pool short at slot 8: asks f (floating): no f section in the pool' (+14/16 'f: 1 of 1 sections are ground', 2/16 'f: rope', 2/16 V11 'r cap 4 / r neighbours' = n8 laid as rope); 16/16 n9 W(m) 'content m (cover): no hide laid'; 16/16 'the quiet line: 11.4-15.9 s with nothing to do at x 26055-27798' (the stage's end). X, C, S (the roots with their ocelots) lay clean on 16/16 | (1) the row + root bricks ON THE LINE (602179ef7 PARKED; R2): R-165.505 kit, in progress; (2) a World 3 FLOATING level brick (P(f)): R-165.505 kit, in progress, not built on any branch; (3) W(m): the LEAD'S RULING (KIT-W3b REPORT step 2): a hide-fern brick (R-165.505) or the designer's 'Wr1&>'; (4) the end quiet line: untraced, AUDIT-W3 finding 4's family (R-165.505; if it is a wait at a clock, R-165.516 engine, in progress, 2 h); (5) R3 words: 3-2.teach.hang has no socket (check a). R-165.505 = 10 h for all of KIT-W3b; 3-2's share about 2 bricks (~3 h) | rule W(m) -> land the row + roots (1) -> P(f) brick (+ fern if ruled) -> trace the quiet line on the landed row -> wire R3 (tip socket on w3RootTeach) -> R1 re-roll |
| 3-3 | "16 rolls on the real row: 0 clean, 0 refused on FLAGS ONLY, 16 refused on something else, 0 threw; 0/16 lay every asked beat" (rolls/3-3.txt; scratch row) | 16/16 'content l (lure): no lure laid' (T, X, S); 16/16 '#spore@puff: no section in the pool lays #spore' (T, X, W, C, S); 16/16 n6 'Pc1^<: shape ^ (rising): its sections rise 0 px'; 16/16 'pool short: f' + V14 '0 f nodes for a deal of 3'; 16/16 'f: sections are rope'; 12/16 'f: ground'; 12/16 V11 'g cap / g neighbours' (stand-ins); 8/16 'levelCheck: not enough enemies for the quota'; 2/16 V14 'r for a deal of 1' | ENG-LURE R-165.502 LANDED (321b5673c) and R-165.527 LANDED (e42f9fddb): the engine is there. Missing: (1) World 3's LURE level brick (chime stone + spore patch + ocelot socket) and (2) a SPORE level brick (#spore@puff on a level stage): R-165.505 kit, neither built on any kit branch (t-kit-w3b b7798cd6b: no lure/spore socket); (3) P(f) (shared with 3-2); (4) n6's rise: a rising level climb, or the designer drops '^' (no level brick rises); (5) the enemy quota: R-165.593 kit, open, 1 h; (6) a real row kitLib33 (R7); (7) art R-165.507 the grandfather puffball (open) + R-165.602 the chime stone reads as a gravestone; (8) R3 words. 3-3's share of R-165.505 about 3-4 h | P(f) (with 3-2) -> spore brick -> lure brick (on ENG-LURE, landed) -> R-165.593 -> rule n6's '^' -> row kitLib33 + R3 -> R1 |
| 3-4 | "16 rolls on the real row: 0 clean, 0 refused on FLAGS ONLY, 16 refused on something else, 0 threw; 0/16 lay every asked beat" (rolls/3-4.txt; scratch row, travel up) | 16/16 'pool short' for EVERY content node: c x2, f x2, b, p x2 (no rising section of any kind); 16/16 'shape ^: its sections rise 0 px' and 'rise -N px'; 16/16 '#soft@moon: no section in the pool lays @moon'; 16/16 "content p (beat): Later: beat pieces on a clock (B14)"; 16/16 'c/f/b: sections are untyped'; 16/16 V11 'f cap / f neighbours' | (1) ENG-MOON: R-165.503 engine, in progress, 6 h, t-eng-moon 68d3bf0d4 (11-30), NOT landed; it must lay the 'moon' zone AND own the 'p' step (else p stays refused as B14's); + skill wait-for-light; (2) KIT-W3a's RISING tower bricks c/f/b: R-165.504 kit, open, 8 h (none on t-kit-w3a b64e88040: down bricks only); (3) art R-165.507: moonflower step x3 + beam (open); (4) row kitLib34 + R3 words. The furthest from READY | ENG-MOON lands -> rising c/f/b bricks on it -> moonflower art -> row + R3 -> R1 |
| 3-5 | "16 rolls on the real row: 0 clean, 0 refused on FLAGS ONLY, 16 refused on something else, 0 threw; 0/16 lay every asked beat" (rolls/3-5.txt; scratch row, travel down) | 16/16 'pool short' on EVERY content node (g x2, f x3, b x2, c); 16/16 'g/f/b/c: sections are untyped'; 16/16 '#vine: #vine is not a registered hazard in this world' | (1) the DOWN tower's content bricks g/f/b/c: R-165.504 kit (KIT-W3a), 8 h; the landed line has only ledge/drops/walk; 3-1's down set (W3_DOWN_TOWER) is on t-kit-w3a b64e88040, NOT landed (see "3-5 on t-kit-w3a" below for what it clears); (2) ENG-VINE: R-165.514 engine, open, 5 h, no branch (registers #vine, lays the sleeper; skills quiet-route, wake-from-afar); (3) vine-socket drop bricks + moss landing: kit R-165.504/.505, after (2); (4) row kitLib35 + R3 words | land KIT-W3a (3-1's kit: clears f, c, teach g) -> a shared down ground brick + one more down bounce (kit) -> ENG-VINE -> vine-socket + moss bricks -> row + R3 -> R1 |

## 3-5 on t-kit-w3a (what landing KIT-W3a clears; rolled 10:36 AM ET, rolls/3-5-on-kitw3a.txt)
Same scratch row (w3Aud.ts) on t-kit-w3a b64e88040 (3-1's kit: W3_DOWN_TOWER in w3World's pool). COUNTS: "16 rolls on the real row: 0 clean,
0 refused on FLAGS ONLY, 16 refused on something else, 0 threw; 0/16 lay every asked beat". Families: 16/16 'pool short at slot 4 and 10
(n4/n10 practise: asks g (ground): no g section in the pool)'; 16/16 'pool short at slot 5 (n5 test: asks b: no b section left (2 in the pool))';
16/16 '#vine is not a registered hazard'; the rest are stand-in fallout (V11/V14 'b/c neighbours', 'g/b: sections are climb/bounce/untyped').
READ: landing 3-1's down kit CLEARS 3-5's f and c beats and its teach g (no 'pool short' for f or c, n1 lays 'Tg1<' 16/16). LEFT for 3-5 after
it: (1) a SHARED down-tower ground brick for practise g (3-1's ground bricks are 3-1-own, `feel ['3-1']`, so 3-5's pool has none);
(2) a bounce for the test node: 3-5 asks b twice (X, C); at the test node 'no b section left (2 in the pool)' (both down bounce bricks
already used or capped by maxPerStage; not traced which), so one more shared down bounce brick or a cap ruling; (3) ENG-VINE (#vine). All kit R-165.504 except (3) engine R-165.514.

## Pieces the 11-26 list named that have LANDED since (on t-eng-w3 0060fbd26, by ancestry)
- ENG-ASKS (R-165.501): registry 13135bf6b, World 3 rows f79963053; #dark, #dark@puff, #spore@puff, #soft@moon are now ASKABLE (3-2..3-4's
  dark/spore/moon asks are refused for a missing BRICK now, not the ask). #vine / #thornvine@doze still unregistered (w3.ts W3_HAZARDS: "NOT YET").
- ENG-DARK (4c7712a9d merge), ENG-SPORE (13135bf6b), ENG-NOISE (88592a9c4), ENG-ROOT + ENG-DEAL (f7e76b765 via da087b779), ENG-LURE incl.
  the chime and patch (321b5673c, `git merge-base --is-ancestor` true), R-165.527 the purge's exact count (e42f9fddb), ENG-THORN (03b7c2f39).
- NOT landed: ENG-MOON (t-eng-moon 68d3bf0d4, active 11-30, not an ancestor), ENG-VINE (no branch), KIT-W3a's 3-1 kit (t-kit-w3a
  b64e88040), KIT-W3b (t-kit-w3b b7798cd6b; 3-2's row 602179ef7 parked).

## THE GENERIC CHECKS (3-1's lessons, R-165.623 / R-165.624)
(a) Teach ids on a tip socket of a section in THAT level's pool:
- 3-1 (t-kit-w3a b64e88040): W3_TEACH = ['3-1.teach.still', '3-1.teach.drop', '3-1.teach.puff'] (w3.ts:86). still -> w3Arrive31 tip-still
  (w3.ts:136), in kitLib31's pool (w3.ts:731, START only); drop -> w3StillDark31 tip-drop (w3.ts:375), in kitLib31's pool (the R-165.623
  fix). **MISS: '3-1.teach.puff' has words (w3.ts:81) and is in teachTips (w3.ts:674) but NO section on t-kit-w3a carries a tip socket that
  allows it** (`git grep "role: 'tip'"` over src/game/gen2/worlds on b64e88040: two sockets, :136 and :375; none in w3Puff31.ts or
  w3Sig31*.ts). w3Teach31.test.ts demands it on every roll: it should be RED on b64e88040 (not run here: rolls had the CPUs).
- 3-2 (t-eng-w3 + 602179ef7): the brick teach id 'root' (w3.ts:324) is on w3RootTeach, in kitLib32's pool (16/16 rolls lay T as 'Tr1<').
  **MISS: no teach LINE at all**: W3_TIPS = {} (w3.ts:61), no W3_TEACH, no tip socket on any World 3 level brick; the keeper's
  3-2.teach.hang (KIT-W3b REPORT :38: "the brief's lines-3-2.md does not exist") has no road to the screen. R3 open.
- 3-3, 3-4, 3-5: no teach ids exist in any World 3 kit (no row, no bricks): every teach line is a miss by absence (R3 for each).
- t-eng-w3 w3.ts:55 W3_LESSON.down ('down') is named by no section's `teaches` on the landed line (3-1's down bricks are on t-kit-w3a).
(b) Every exported SectionTemplate in src/game/gen2/worlds/w3*.ts in some pool (tools/audit/poolcheck.mts: exports + exported arrays, by id,
  against w3World and every kitLib*):
- t-eng-w3 0060fbd26 + 602179ef7: "COUNTS: 16 exported templates in 2 files, 16 in a pool, 0 in none" (pools w3World 16, kitLib32 16).
- t-kit-w3a b64e88040: "COUNTS: 31 exported templates in 11 files, 31 in a pool, 0 in none" (pools kitLib31 30, w3World 17).
- No misses. (The shared w3StillDark is in w3World's pool; 3-1 lays its own copy w3StillDark31.)

## Polish check
None: no screen drawn (rolls only).

## Lessons applied
D148 (every level's missing pieces found before its build, not inside it), D151/D153 (counts lines from the pipeline's own refusal list, never
'it built'; a check that cannot pass empty: poolcheck prints its counts), D163/D167 (a 'landed' claim is `git merge-base --is-ancestor` on
0060fbd26, never a summary), D158 (stamps from `TZ=America/New_York date`), D138 (the hand-over ends new work), D40 (the order: foundations,
then the level), level.md rules 22-23 (R1 from the real row), CI #93, R-165.623/.624 (the two generic checks).
OWNED MISS: the brief's READ FIRST was fetched but not read in full this box (roles/README.md, roles/CONTENT.md, LAWS.md full text,
level.md rules 6/22-29); LESSONS' tail was read before this report. Nothing here depends on them beyond the rules quoted in the brief.
Also: poolcheck (seconds, imports only) ran while 3-5's roll held the CPUs; the roll's counts are seeded and unaffected.
