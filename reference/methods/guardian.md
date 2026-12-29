# A guardian who is met, not fought: how to build one

The frame is `src/game/guardian.ts`; its header says what it does and why. The gray watchman, `src/game/direct/guardianHarness.ts`, is the worked example: copy it.

**You write two things.**

1. **A row** (`GuardianRow`, plain data, in your level's beat: `guardian: MY_ROW`): his name, three rounds (where each begins and how he gets there: `set`, `stays`, `walks`), how many to get, the words, the end scene's moments. `guardianFaults(row, BOSS_STORIES[n])` in your test names what is wrong with it, the card's word included.
2. **A cast** (`GuardianCast`, registered in `GUARDIANS` under the name your row gives): for each round its rule, a `GuardRound`, and one `draw`. A round only says `tell.got()` and `tell.missed(x)`. Do not count hearts, flags, mercy, words or lost lives yourself: the frame does.

**What you get without asking.** The first miss of a round is free. The third in a row is free. Easy takes no heart (`easyHearts` if yours must). On Easy a round ends in the child's favour after 6 misses, or a minute without getting on (`gives`). A lost life goes back to the start of its round. A thumb held over the turn does nothing until it is lifted. A play cut off goes on in its round. Nothing begins under the start card. Words are said once each, never two at a time, never in the dark, and never over his face if `mouth` gives his `head`. No hearts at all: `hearts: false`.

**Play it by hand code.** Give the cast `knows` (what somebody does who knows the round, right now) and call `guardianPlay(id, layout, setting, GUARD_HANDS.child, { from: 1, one: true })`. It reports time, misses, hearts, lives and what was given, round by round. The three hands are assumed people, not measured ones.

**On the glass:** `node tools/testlink/guardplay.mjs <toy> <out dir> who=quick,ordinary,child,impatient,sloppy,blind ways=upright,sideways [easy] stills=5` plays the built page whole by real touches. Your page is five lines on `src/toy/GuardianPage.tsx` (see `CatToyApp.tsx`).
**One thumb first:** people steer, lift, flick, and steer again 0.3 s later; a player with two thumbs hid four lost hearts in 1-10 (12-29). Play your page with guardplay before you believe any other hand, and let a step up forgive that wait.

**Sideways too small?** Return `near: true` with the box from `look`: the view then comes in as far as the box allows, Pokey 60 px or taller. At 844 x 390 it holds about 1020 by 265.

**Also there since 12-29:** `tap` (a sloppy touch that came to nothing counts as one), `turn`, `rests` (the picture goes on between rounds), `goesOn` (the seam waits), `need` for each round, `cue` words.

**The toy page:** `python3 tools/testlink/build.py --toy guardian`.

7-10 and 8-10 keep their own frames and are not on this one.
