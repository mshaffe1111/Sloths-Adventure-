# ENG-W5G, turnover note (Wed 12-30)

**Where it stands:** 9-2 is in its real place on this branch, painted, with its words, its note and its own test (`src/game/directLevel92.test.ts`). **Read `reference/qa-reports/ENG-W92/OPEN.md` first.** REL-52 joins it to World 9's one tree (release-0.10.20); my World 9 lines have the shape of theirs (W9_MAP, FIRE_ROWS, OWN).

**9-2 is final: 78528b7a22 and two commits on it, c413d8ff20 and b93b5bb073** (12-29): the hop loop of floor 23 and the ring in the room of the jaws. Lock 99 of 99, draw check, tsc, its own tests are green; the whole list runs on REL-52's joined tree. After the release: the solid roof beside the cat (y 7135) gives a knock and dust when he butts it, no word (the lead). World 3's w3Tower and w3TowerDark never finished here.

**4-10, WHO'S HIGHER?** is the real 4-10 on this branch since 12-30, painted, on the one guardians' base 20061a4507: read `reference/qa-reports/ENG-W410/OPEN.md`. The lead played it on 12-30 and said yes; after DIRECT-65's cold read six points more (round two's end, what rings blows, the egg twice, words off her back, the chick after it: OPEN.md). **In the closed join ad3754b181 (12-30): 87727207cd, fa282dcc14, ae728d1411.** **FIRST COMMIT OF 12-31, on top of ad3754b181: bb25e11a6eafc50204276f1b77a95cbb11fa7386.** It cures a dead loop: who kept steering back on to her after a landing was thrown off every 0.35 s for good (190 s on the page, ENG-W6LIGHTS's lost hand). And Dot's lines of round two take turns (`Sky.speaks`, `full`).
**12-31: round two for a small hand is built: ae8c10e4b71ef417b3468e12eec97edfe7a8f384 on bb25e11a6e** (the lead said yes to all three; bar back at three hearts). This branch stands on the join's tree since then: tests and tools here are the join's. **Round one for a small hand: 31588fec811507f0b2cc05b4cd52088d7fdeae8a on ae8c10e4b7** (`SKY.grips`: whom the wind has caught it carries, 0.8 s, only below her). Not built, measured only: `SKY.beside` 245 to 215 would help the slowest hands more (over her he has 0.7 s to glide some 110 px back), but it makes the ordinary hand's round easier and the code's child loses under 0.7 hearts.
**12-31, afternoon, for the release after tonight's: 0750351fce5904e258a2dfdb4e3111a97e4c1560** (on f63fe5d62f, which is ENG-W5H's jump test 20604849e0 on 371e64e0cf): nothing jumps as rounds two and three open.
Her collar is ART-W6's one iron band (0a5c01db14); `puppet.py` needs scipy since then; after it `npx tsx tools/art/w4-410/small.mts` (the story's pictures, she on her stone) and `tools/art/journal/pack.py`. ENG-W6MUD joins it from ONE commit on the base (its hash: the lead's and ENG-W6MUD's messages of 12-30; it is merged into this branch). On the join: `NOT_DIZZY` in bossArt.ts is {4, 10} here and {3, 10} there, both belong in it.

**Start here**
- `reference/qa-reports/ENG-W92/LEVEL.md`: the level, the seconds, what I do not trust. `WISHES.md`: for ART-W6 (1, 2, 3 may start; the lamp waits). Pictures in `level/`.
- Rules `src/game/riseHeat.ts`; the piece `src/game/pieces/risePiece.ts`; the look `src/game/riseArt.ts`; the layout `src/game/direct/riseHarness.ts`, the level `src/game/direct/level92.ts`; tests `src/game/riseHeat.test.ts`, `riseRooms.test.ts`, `directLevel92.test.ts`.
- Page: `python3 tools/testlink/build.py --toy w92`. Finger: `node tools/testlink/riseplay.mjs <dir> [--way ...] --hand sure|slow|child|never [--paint] [--easy] [--split] [--log]`. Hands that see nothing: `reference/qa-reports/ENG-W92/blind.mts level normal 60 900` (its imports are absolute paths).

**Rulings that bind (the lead)**
- Nobody loses for mashing; the line is what feels best; help counts tries, in every room. Never more than two floors down. Hearts on Normal only, in the last chimney (and, if wanted, the timing place), for carelessness after the lesson; on Easy never. The glad cat as a cork stays exactly as it is.
- A flick ends every stop at once and is never lost, the newest one only.
- Black and flat holds, everywhere in World 9; what does not hold is cracked, thin, warm.
- Another question before a longer floor. A child under about 4:00, by smaller misses, not by easier answers.

**Learned on the last evening:** a hand that fails after 20 s without a new floor or hole (riseplay.mjs, riseHand.ts) found a second dead stop at once. The plays before it only had to finish, and help gets nearly everybody out in the end, so nobody saw it. Give every world's hand that alarm. And lay the state by hand (`lay` in riseRooms.test.ts), then ask it from every floor and column: a room is only as safe as the state nobody happened to play.
`riseplay` stops at 240 s of wall clock by itself: give child and slow `--cap 360`.

**Not run through here:** `w3Tower.test.ts` and `w3TowerDark.test.ts` (World 3's generator, longer than my 25 minutes a file; I touched nothing of it, and the lock shows its stages unchanged). No ear, child or phone has been at 9-2.

**Shared files I touched, small:** engine.ts (`room.land`, `room.far`, the kept flick), lookAlong.ts (`keeps`, `quick`), lay.ts, stageGenerator.ts, heatArt.ts (`drawStoryPose`), realPlay.ts.

## Thu 12-31, evening
- 10-10 (words that say jump, longer rings on Easy): 8fdf11ff4c2e641619ba63d4c6be9d8c634895d8. 0.10.34 was closed without it: no word from Matt yet. ENG-W6MUD holds it in the first rows of the next release, 53e6c8f9acb68db8d64bf94a0fd71142cdbcf344 (REPORTED by them). Needs Matt's yes. Notes, films, the hand: reference/qa-reports/ENG-W5G-1010/.
- A hand that plays by touch must not wait for the browser's answer to each touch: the kick came 0.65 s after the jump and every time was wrong.
- Next of mine: 9-2's roof beside the cat (a knock and dust when butted, no word), after the release.
- **Taken by the lead for the next release** (on 45b8da6b8c, in this order): 358a72767b743c15bf87afd75813941baf9fce13 the title on small phones, 7dc39e8a0003cd1681ad49b67b470a87ec25c906 a guardian's name whole, d7652dd5dfa2e4b14a54230ed5c3791a648d9be8 9-2's dust. Notes: reference/qa-reports/ENG-W5G-TITLE/REPORT.md. NOT CHECKED: a real iPhone's Safari; the full test list and the whole clip check on the last two (ENG-W6MUD's join).
- Nothing is open with me. When Matt says yes to 10-10, I play him once more on the join.
- A px of tolerance in a fit is a px the ellipsis does not have; and a cause is measured before it is cured (I had built a whole second mode for the name on a guess).
- **Fri 1-1, 0.10.35:** two cures more for the title and the bar, both in it: e7d5b5691230684289c48678651edbd061bd6c6f (361 to 389 px wide), 5035b0497f6a4b43889478c9e11367e309680108 (320 px with GitHub's letters). Notes: reference/qa-reports/ENG-W5G-TITLE/0.10.35/NOTE.md. Left for 0.10.36: 341 to 354 px wide, the four buttons stand only 2 to 9 px inside.
- Any fit of words is tried with both letterings: a scratch copy of clipcheck.mjs with chromium.launch({ args: ['--font-render-hinting=full'] }). And at the widths BETWEEN two media rules, not only at the rules.
