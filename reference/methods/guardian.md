# A guardian who is met, not fought: how to build one

The frame is `src/game/guardian.ts`; its header says what it does and why. The gray watchman, `src/game/direct/guardianHarness.ts`, is the worked example: copy it.

**You write two things.**

1. **A row** (`GuardianRow`, plain data, in your level's beat: `guardian: MY_ROW`): his name, three rounds (where each begins and how he gets there: `set`, `stays`, `walks`), how many to get, the words, the end scene's moments. `guardianFaults(row, BOSS_STORIES[n])` in your test names what is wrong with it, the card's word included.
2. **A cast** (`GuardianCast`, registered in `GUARDIANS` under the name your row gives): for each round its rule, a `GuardRound`, and one `draw`. A round only says `tell.got()` and `tell.missed(x)`. Do not count hearts, flags, mercy, words or lost lives yourself: the frame does.

**What you get without asking.** The first miss of a round is free. The third in a row is free. Easy takes no heart (`easyHearts` if yours must). On Easy a round ends in the child's favour after 6 misses, or a minute without getting on (`gives`). A lost life goes back to the start of its round. A thumb held over the turn does nothing until it is lifted. A play cut off goes on in its round. Nothing begins under the start card. Words are said once each, never two at a time, never in the dark, and never over his face if `mouth` gives his `head`. No hearts at all: `hearts: false`.

**Play it by hand code.** Give the cast `knows` (what somebody does who knows the round, right now) and call `guardianPlay(id, layout, setting, GUARD_HANDS.child, { from: 1, one: true })`. It reports time, misses, hearts, lives and what was given, round by round. The three hands are assumed people, not measured ones.

**On the glass:** `node tools/testlink/guardplay.mjs <toy> <out dir> who=quick,ordinary,child,impatient,sloppy,blind ways=upright,sideways [easy] stills=5` plays the built page whole by real touches. Your page is five lines on `src/toy/GuardianPage.tsx` (see `CatToyApp.tsx`).

**Sideways too small?** Return `near: true` with the box from `look`: the view then comes in as far as the box allows, Pokey 60 px or taller. At 844 x 390 it holds about 1020 by 265.

**Also there since 12-29:** `tap` (a sloppy touch that came to nothing counts as one), `turn`, `rests` (the picture goes on between rounds), `goesOn` (the seam waits), `need` for each round, `cue` words.

**The toy page:** `python3 tools/testlink/build.py --toy guardian`.

7-10 and 8-10 keep their own frames and are not on this one.

**The help line again** (`GuardianRow.helpAgain: true`; the lead for S-1, 12-29): while he still does not do it, after three more misses or 20 s without getting on, three times at most a round. Unset: once a round, as before.
**A short push is no tap** (12-29): a touch that turns him round was for turning; it throws, taps or answers nothing.
**Every step** (`GuardianCast.runs(host, g, dt)`, as W8-PITCH-2 named it, 12-29): for what only the host can do, and for what is heard between the events (the cat's landing, his purr).

## One base for all the bosses (12-29: six builders' hooks joined)
Everything is off unless a row, a round or a cast asks for it, but the bubble (it comes out of the air at its full size) and the end card. Each has a test in `src/game/guardianHooks.test.ts` that was seen red with the hook dead (38 of 38).

| Hook | Where | Whose | What for |
|---|---|---|---|
| `helpAgain`, `runs`, a push is no tap | row, cast, piece | ENG-W6HERD, W8-PITCH-2 | Dot's help again; every step AFTER the rule: `runs(host, g, dt)` |
| `winds(g)` | cast | ENG-W6HERD | **every guardian of a level has to say it:** he only winds up, nothing he does can cost a heart yet. `guardianAll.test.ts` finds every level by its row and holds him to it |
| `steps`, `tugs`, `unstruck` | cast | ENG-W6BASKET | every step BEFORE the rule: `steps(dt, host, g)`; a pull down (`PieceHost.tug`); a miss that throws nobody |
| `hush`, `tapBegins`, `tapUndone` | tell, round | W8-PITCH-2 | end what is said; bite as the finger comes down |
| `help`, `cue(name, now)`, `told`, round `seam`, `brief`, `scene`, `fists`, `swings`/`blow`/`ducks` | tell, row, round, cast, him | ENG-W5F | help now; a word this moment; is it said; a turn of its own length; a short one for who knows it; an end he plays; his fist is his |
| `cuts`, `lifts` | word, round | ENG-W5G | a word this moment, said in the row; rising air |
| `drifts`; `won` and the card in the game (`GuardCard.tsx`, `GUARD.card`) | cast, row | DIRECT-64 | the country goes by; his own line over the last picture |
| `FocusBox.holds` | `look` | DIRECT-64 | with still 'both': no flight moves the view |
| `mouth().mid` | cast | ENG-W6LIGHTS | the bubble beside its tail |
| `dotOut` | cast | ENG-W6LIGHTS | Dot flies in your own picture: the other one stays away |
| hands: `pull`, `ducks`, `holds` | `GuardDoes`, guardianPlay, guardplay.mjs | ENG-W6BASKET, ENG-W5F, ENG-W5G | |

**His line is said once** (DIRECT-64, the lead 12-29): a row with `won` has it on the card; storyBosses.ts then says `won: ''`, and the talk after it has his name alone. `guardianFaults` says so where it is forgotten.

**WHAT DOT AND POKEY SAY IS READ OFF THE REAL SCREEN** (W8-PITCH-2, S-1, 12-30; three faults the toy page cannot show). (1) A thought cut short by a turn or a lost life is taken off the page too (`GuardianPiece.passes`); it used to come out in the next help's place. (2) A word with `when: 'help'` goes to the page as help, so the second and third asking are seen (`says(text, who, true)`); they were dropped as said before. Nobody has to do anything for (1) and (2). (3) Dot is away through World 7: there the real game says no line of hers, so a guardian's help there has `who: 'Pokey'`.

**THE COLLAR STAYS ON** (the lead, 12-30): a guardian who is freed keeps his collar. It never falls, cracks or opens: World 10 shows how all of them do, and that must stay the first time. Where a cast paints its glow: it goes out as he is freed, and comes back faintly in the last picture.

**One thumb first:** people steer, lift, flick, and steer again 0.3 s later; a player with two thumbs hid four lost hearts in 1-10 (12-29). Play your page with guardplay before you believe any other hand, and let a step up forgive that wait.

**The real game** (1-10, 12-30): `node tools/testlink/guardreal.mjs <dist> <level> <out>` plays yours from the map to the goal card and says which of Dot's lines never stood on the screen. Her lines wait to be read, and need a breath between two: for a moment of 2 s none comes in time. Take each down as he has done it (`host.passTip`), and show the short ones: let her fly the way.
