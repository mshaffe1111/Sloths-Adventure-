# DIRECT-45 checkpoint (a): 4-5 "Together", the plan (10:56 AM ET, Thu 12-17)

Base 0b5a3d8a2444146ead6acca6468d2810ae55b91d (ENG-45A final), branch t-direct-45. Data only: level45.ts, registry line, directLevel45.test.ts,
ONE panel row in storyStage.ts, the stage row in stagePlan.ts. World px, y DOWN. Numbers are the starting lay; layDirect/netLay/levelCheck and
the bots may move them inside the ranges below (every move named in the REPORT). Pieces only from the toys 4-50..4-54, laid as their rows.

Normal, about 15,600 wide x 2,000 tall; ground G = 1700. Spawn x 200 on G. Quick target 2:30 (climb up 110/s, down 130, across 90).

| # | Beat | x | y band | What he does / the rows |
|---|---|---|---|---|
| 1 | the start | 0-1200 | G | walk; teach line 1 at x 900 (Dot "A net! Climb it any way: up, down or across.") |
| 2 | first net over SOLID ground | 1200-2300 | 1180-1700 | N1 x 1300-1700, top 1180, bottom 1700 (on the ground, no holes); shelf S1 x 1700-2300 y 1240 thin 40; G under all of it: a fall costs nothing |
| 3 | first knot ON A NET | 2300-3700 | 780-1700 | N2 x 2300-2620 top 860 bottom 1700 (beside S1); knot K1 (2790, ~800) mesh spot x 2540-2620 feet 940, frees N3 (off) x 2620-2960 top 780 bottom 1160 (the bundle unrolls); past it ledge L2 x 2960-3700 y 850. G under all. Flag on L2 |
| 4 | nets across the cascade | 3700-6000 | 760-1700 | cascade x 3800-5600 top 0 to a basin floor at G; N4 x 3700-4660 top 800 bottom 1700 with one 160 hole on the straight way; N5 x 4660-5620 top 760 bottom 1700 with one 192 hole; far ledge L3 x 5620-6300 y 830; nets reach the basin, so a fall is a climb back, never a life. Flag + heart on L3 |
| 5 | she scouts | 6300-7800 | 260-1700 | teach line 3 on L3 (x ~6050); N6 x 6300-7100 top 260 bottom 1700, three holes (192/160) blocking the straight way up; scout: 4-5 holds zig-zag round them (his hands' points) to ledge L4 x 7100-7800 y 330 |
| 6 | hold it open | 7800-9400 | 260-1700 | teach line 4 on L4 (x ~7600); N7 x 7800-8440 top 260 bottom 1700; slit S1 patch box x0 8184 y0 356 (middle 8248, 436), side -1 (his place x 8164-8204 feet 506); far knot K2 via S1 at (~8600, ~322) frees N8 (off) x 8440-8760 top 300 bottom 700; ledge L5 x 8760-9400 y 360 |
| 7 | timed trips | 9400-11600 | 450-1100 | down N9 to the trips' floor T = 1100. Trip A (rocks): teach line 5 at x ~9600; N10 x 9900-10200 top 560 bottom 1100, mesh spot x 10120-10200 feet ~640, K3 timed (~10370, ~580) frees N11 (off) x 10200-10540 top 540 bottom 900; a rock row x ~10300 on T (every ~7.6, warn 1.2: the 4-53 numbers) across her path; ledge L6 x 10540-10900 y 600. Trip B (chimes): N12 x 10900-11200, K4 timed frees N13 (off) x 11200-11540; a gust lane over her path, its chime on the floor before it (the KIT's chime line says itself); ledge L7 from 11540 |
| 8 | the rest | 11600-12400 | L7 y ~600 | ledge, flag ~11700, heart ~11800, panel 'together.rest' at ~12000 (he is safe: no hazard in reach); Dot sits by him on the ground as she does on any ledge |
| 9 | the tangle, ONCE | 12400-13600 | ~250-1100 | K5 snag (id 'tangle') at (~12780, ~420): spot on the ground x 12720-12800 feet ~800 (a floor at 800); N14 x 12400-12800 top ~380 bottom 800, Normal: one 160 hole on the straight climb to her (one turn); she catches, he climbs to her and hangs still beside her (CAUGHT.beside 72) until free; the ENGINE says its two lines; frees N15 (off) x 12800-13100 top ~350 bottom ~760; ledge L8 x 13100-13700 y ~420 |
| 10 | the last net | 13700-15000 | ~150-900 | flag on L8 before it. Three knots, sends and climbs taking turns: K6 from a ground spot at L8's end frees N16 (off); climb N16 to a mesh spot under K7, which frees N17 (off); climb N17 to a mesh spot under K8 (hers, the last), which frees N18 (off); climb N18 onto the top ledge L9 |
| 11 | the exit | 15000-15600 | L9 | flag before it per levels.test spacing; exit ~15300. No words |

Every knot within one upright AND one sideways screen of the spot he asks from (spot hands within ~150 px of the knot's height, ~170-260 px
across); the tangle's knot <= ~400 over his ground spot (tuned on the 390x844 / 844x390 stills). Flags no more than 2,300 apart.

## Words (verbatim, each held in ONE place: a LINES_45 const in level45.ts, pinned in directLevel45.test.ts; every teach row `teach: true`)
1. stage row (stagePlan.ts world 4 row 5): name 'Together', line 'Rope nets across the falls. Climb them together.'
2. first net (teach) Dot "A net! Climb it any way: up, down or across." at beat 1.
3. first knot on a net: the KIT's own line DOES show there (w4Play.ts:475 tips KNOT_TEACH whenever he is under a tied knot, nets too), so I
   lay NOTHING. Rough, not mine: that kit line says "That vine is tied up too high!..." on a NET (the lead's words / the engine line).
4. first scouted net (teach) Dot "I'll sit on the next hold. Follow me up!"
5. first slit (teach) Dot "Too tight for me! Hang still by the tear and hold it."
6. first timed trip (teach) Dot "Rocks! Wait till they stop, then hang still. I'll go."
7. the tangle: the engine's CAUGHT_LINES (not laid); the chimes: the kit's own 'w4:chime' tip (not laid). The ending: no words.
8. the panel 'together.rest' on L7: one new chapter row in storyStage.ts (TOGETHER = chapter({ w: 4, m: 'day', cue: 'tender' ... }),
   P "You untie. I hang on. That's teamwork." / D "Mostly I untie. But you hang on beautifully."). PLATE: none named (no plateData plate
   shows nets); the World 4 day scene the 'falls.*' panels already use, P:happy@.3 D@.4^.35 (Dot close). Say if you want 'gorge'.

## Easy (never harder in any number)
The engine's own Easy (DOT_HELP_EASY: picks faster, frees in 1.0 s; SLIT_EASY: wider, sooner). Tangle: N14 without its hole (one turn
shorter). Gusts: lower force, shorter active, longer quiet (gust row force/active/period). Same holes, nets, knots and lines otherwise.

## Questions / things I found (answer or GO as planned)
A. Stage row's TYPE: 'stealth' today (old 4-5). Plan: change to 'ascent' (a climb, as 4-1). Say if it must stay.
B. Lines: held in level45.ts (LINES_45), not dotLinesData.ts (the brief's file list does not name it). Say if you want dotLinesData rows.
C. Old 4-5 leftovers outside my files (I touch none, words/engine are not mine): dotLinesData's hint.4-5.* / w4.lookout / w4.veil /
   eng.watch.* rows (dead once 4-5 is direct: proven by the lines trace), pokeyJournal.ts '4-5' ("The Sky Sovereign was mid-dive all
   afternoon...") now wrong for this level, journalMet capuchin '4-5', stageSheets '4-5' preloads 'foe:eagle' (harmless).
D. Tests that pinned the old 4-5 by id: found right after the lay by grep (src + tools) and re-found BY PROPERTY, each named in the REPORT.
