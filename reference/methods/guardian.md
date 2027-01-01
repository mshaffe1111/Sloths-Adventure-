# A guardian who is met, not fought: how to build one

The frame is `src/game/guardian.ts`; its header says what it does and why. The gray watchman, `src/game/direct/guardianHarness.ts`, is the worked example: copy it.

**You write two things.**

1. **A row** (`GuardianRow`, plain data, in your level's beat: `guardian: MY_ROW`): his name, three rounds (where each begins and how he gets there: `set`, `stays`, `walks`), how many to get, the words, the end scene's moments. `guardianFaults(row, BOSS_STORIES[n])` in your test names what is wrong with it, the card's word included.
2. **A cast** (`GuardianCast`, registered in `GUARDIANS` under the name your row gives): for each round its rule, a `GuardRound`, and one `draw`. A round only says `tell.got()` and `tell.missed(x)`. Do not count hearts, flags, mercy, words or lost lives yourself: the frame does.

**What you get without asking.** The first miss of a round is free. The third in a row is free. Easy takes no heart (`easyHearts` if yours must). On Easy a round ends in the child's favour after 6 misses, or a minute without getting on (`gives`). A lost life goes back to the start of its round. A thumb held over the turn does nothing until it is lifted. A play cut off goes on in its round. Nothing begins under the start card. Words are said once each, never two at a time, never in the dark, and never over his face if `mouth` gives his `head`. No hearts at all: `hearts: false`.

**Play it by hand code.** Give the cast `knows` (what somebody does who knows the round, right now) and call `guardianPlay(id, layout, setting, GUARD_HANDS.child, { from: 1, one: true })`. It reports time, misses, hearts, lives and what was given, round by round. The three hands are assumed people, not measured ones.

**On the glass:** `node tools/testlink/guardplay.mjs <toy> <out dir> who=quick,ordinary,child,impatient,sloppy,blind ways=upright,sideways [easy] stills=5` plays the built page whole by real touches. Your page is five lines on `src/toy/GuardianPage.tsx` (see `CatToyApp.tsx`).

**In the real game:** `node tools/testlink/guardreal.mjs <dist> <level> <out dir> who=ordinary,child,lost ways=upright,sideways [easy] [fresh]` plays him from the map to the goal card on the game's own build, with the same hands (`guardhands.mjs`: a new move goes in there, once). It fails on a line of Dot's that never stood on the screen, or stood whole for less than 2.5 s (2.3 as it looks). Play `fresh` too: a phone that has learned nothing.

**Sideways too small?** Return `near: true` with the box from `look`: the view then comes in as far as the box allows, Pokey 60 px or taller. At 844 x 390 it holds about 1020 by 265.

**His picture in the talk** (`src/game/<name>Small.ts`, drawn by `bossArt.ts drawPaintedCardBoss`): each picture on the sheet says where his head is, in its own px: `head: [left, right, top of crown or ears, chin]`, and the file gives `<NAME>_HEADS` (`cardHead.ts`) to `storyFaces.ts`. By that the talk is lifted till the words are clear of his face, and after his level he stands in it whole. New paint: a new `head`; storyFaces.test.ts asks it of every sheet. Look at his talk held sideways (the satchel's Scenes page): the otter's mouth lay under the words, and the heads of five others were numbers of old paintings (1-1).

**Also there since 12-29:** `tap` (a sloppy touch that came to nothing counts as one), `turn`, `rests` (the picture goes on between rounds), `goesOn` (the seam waits), `need` for each round, `cue` words.

**The toy page:** `python3 tools/testlink/build.py --toy guardian`.

7-10 and 8-10 keep their own frames and are not on this one.

**The help line again** (the lead, 12-30): in every row, on both settings: while he gets nothing, after three more misses or 17 s, a thumb on the glass or none, without end; two `help` lines of one round take turns; it stops the moment he gets one. `GuardianRow.helpAgain` asks for nothing any more. **Easy gives the round** after 6 misses or 60 s without getting on, a thumb on the glass or none (`GUARD.gives`); on Normal the round waits, and nobody is punished for standing. `guardianFair.test.ts` asks both of every guardian.
**A short push is no tap** (12-29): a touch that turns him round was for turning; it throws, taps or answers nothing.
**Taps in vain** (12-31, `GUARD.vain`): at a guardian without fists the third tap that nothing answers (each within 5 s of the last) brings Dot, once a fight: "No fists, Pokey. Not with this one." She says it only with his head in the picture (`Guardian.sight`), and keeps it till then. The frame does it all. A round without `tap` needs nothing; a round whose `tap` does something only at times returns `false` when nothing came of it (5-10: only a tap in a chair counts). Test: `guardianVain.test.ts`.
**Every step** (`GuardianCast.runs(host, g, dt)`, as W8-PITCH-2 named it, 12-29): for what only the host can do, and for what is heard between the events (the cat's landing, his purr).

## One base for all the bosses (12-29: six builders' hooks joined)
Everything is off unless a row, a round or a cast asks for it, but the bubble (it comes out of the air at its full size) and the end card. Each has a test in `src/game/guardianHooks.test.ts` that was seen red with the hook dead (38 of 38).

| Hook | Where | Whose | What for |
|---|---|---|---|
| `helpAgain`, `runs`, a push is no tap | row, cast, piece | ENG-W6HERD, W8-PITCH-2 | Dot's help again; every step AFTER the rule: `runs(host, g, dt)` |
| `wants(g)` | cast | ENG-W89 | what Dot's card must leave to be seen (px in the world): his face, and what the round is about. Unset, her card may lie over his face, sideways above all |
| `helpWaits` | round | W8-PITCH-2 | her help would be wrong this moment: it waits |
| `GUARD.reads.flies` | base | ENG-W89 | a word of Dot's stands so much longer, for she flies up with it first |
| `winds(g)` | cast | ENG-W6HERD | **every guardian of a level has to say it:** he only winds up, nothing he does can cost a heart yet. `guardianAll.test.ts` finds every level by its row and holds him to it |
| `outOfReach` | cast | ENG-W5F, ENG-W6HERD | nobody gets to him (lava, water): the test then lets the hand stand as near as it is let, and is red if he is reached after all |
| word `again`, `tell.help(true)`, `tell.hush('help')` | row, tell | ENG-W6HERD | a line that may be said more than once and is seen each time; the help once more; and off with a help line that is wrong from now on |
| `notYet` | round | ENG-W6HERD | true while the round cannot yet be played (he is out of the picture): Dot's help waits, and the time without getting on is not counted |
| `winds(g)` | cast | ENG-W6HERD | **every guardian of a level has to say it:** he only winds up, nothing he does can cost a heart yet. `guardianAll.test.ts` finds every level by its row and holds him to it |
| `steps`, `tugs`, `unstruck` | cast | ENG-W6BASKET | every step BEFORE the rule: `steps(dt, host, g)`; a pull down (`PieceHost.tug`); a miss that throws nobody |
| `hush`, `tapBegins`, `tapUndone` | tell, round | W8-PITCH-2 | end what is said; bite as the finger comes down |
| `help`, `cue(name, now)`, `told`, round `seam`, `brief`, `scene`, `fists`, `swings`/`blow`/`ducks` | tell, row, round, cast, him | ENG-W5F | help now; a word this moment; is it said; a turn of its own length; a short one for who knows it; an end he plays; his fist is his |
| `cuts`, `lifts` | word, round | ENG-W5G | a word this moment, said in the row; rising air |
| `drifts`; `won` and the card in the game (`GuardCard.tsx`, `GUARD.card`) | cast, row | DIRECT-64 | the country goes by; his own line over the last picture |
| `FocusBox.holds` | `look` | DIRECT-64 | with still 'both': no flight moves the view |
| `wants(g)` | cast | ENG-W6BASKET | what Dot's card must leave to be seen: one place that stands still (his face and what the round is played on). A box that moves makes the card run |
| Dot keeps off his face and his open words | frame, for all | ENG-W6BASKET | nothing to do: `mouth().head` says where his face is, the bubble its own box (`guideFaces`); she hovers on neither, and no card lies on them. guardianDot.test.ts plays every guardian for it |
| `stand(g)` | cast | ENG-W6BASKET | a place of her own for Dot while her card is up, where the whole room is wanted (`wants`) and there is none beside Pokey. She comes and goes on that side |
| `mouth().mid` | cast | ENG-W6LIGHTS | the bubble beside its tail |
| `dotOut` | cast | ENG-W6LIGHTS | Dot flies in your own picture: the other one stays away |
| `wants(g)` | cast | ENG-W6BASKET | what Dot's card must leave to be seen: one place that stands still (his face and what the round is played on). A box that moves makes the card run |
| `dotOut()` | round | ENG-W6BASKET | the round draws Dot itself: no second one beside him |
| round row `opens`; word `after` | row | ENG-W6BASKET | a round that takes longer to begin, the first time; a word only for who gave the round that cue before |
| row `mercies: 'hers'` | row | ENG-W6BASKET | the cast alone decides which miss costs a heart, and shows it (5-10: a cup that breaks costs one; one that costs nothing is caught by her leg). The frame adds no safe time of its own |
| Dot keeps off his face and his open words | frame, for all | ENG-W6BASKET | nothing to do: `mouth().head` says where his face is, the bubble its own box (`guideFaces`); she hovers on neither, and no card lies on them. guardianDot.test.ts plays every guardian for it |
| `stand(g)` | cast | ENG-W6BASKET | a place of her own for Dot while her card is up, where the whole room is wanted (`wants`) and there is none beside Pokey. She comes and goes on that side |
| word `again` | row | ENG-W6HERD | a cue's word that comes again each time |
| `mouth().off` | cast | ENG-W6BASKET | sideways the bubble goes to the other side of the head from here (away from where she pours); unset: away from Pokey |
| `GUARD.reads.flies` | frame, for all | ENG-W6BASKET | a word of Dot's stands 1.4 s longer: she flies up with her card first. No turn waits for it |
| hands: `pull`, `ducks`, `holds` | `GuardDoes`, guardianPlay, guardplay.mjs | ENG-W6BASKET, ENG-W5F, ENG-W5G | |

**His line is said once** (DIRECT-64, the lead 12-29): a row with `won` has it on the card; storyBosses.ts then says `won: ''`, and the talk after it has his name alone. `guardianFaults` says so where it is forgotten.

**WHAT DOT AND POKEY SAY IS READ OFF THE REAL SCREEN** (W8-PITCH-2, S-1, 12-30; three faults the toy page cannot show). (1) A thought cut short by a turn or a lost life is taken off the page too (`GuardianPiece.asideOver`); it used to come out in the next help's place. (2) A word with `when: 'help'` goes to the page as help, so the second and third asking are seen (`says(text, who, true)`); they were dropped as said before. Nobody has to do anything for (1) and (2). (3) Dot is away through World 7: there the real game says no line of hers, so a guardian's help there has `who: 'Pokey'`.
**WHAT DOT AND POKEY SAY IS READ OFF THE REAL SCREEN** (W8-PITCH-2, S-1, 12-30; three faults the toy page cannot show). (1) A thought cut short by a turn or a lost life is taken off the page too (`GuardianPiece.passes`); it used to come out in the next help's place. (2) A word with `when: 'help'` goes to the page as help, so the second and third asking are seen (`says(text, who, true)`); they were dropped as said before. Nobody has to do anything for (1) and (2). (3) Dot is away through World 7: there the real game says no line of hers, so a guardian's help there has `who: 'Pokey'`.

**THE COLLAR STAYS ON** (the lead, 12-30): a guardian who is freed keeps his collar. It never falls, cracks or opens: World 10 shows how all of them do, and that must stay the first time. Where a cast paints its glow: it goes out as he is freed, and comes back faintly in the last picture.

**The drawn buttons** (ENG-W6HERD, 12-30): upright, with the buttons drawn on the glass, no `foot` a cast asks for in `look` lays his floor under Kick any more (320 x 568 showed it). In the frame, so for all of you; nothing to do.

## Into the real game: what 3-10 needed (12-30; 8-10 by DIRECT-62 before it)
1. `direct/level<id>.ts` with the row and `layout<id>`, its number in the registry; the cast in a file of its own that `pieces/index.ts` imports (never in a `*Harness.ts`); the toy's harness only passes both on. No `gray`; `ownLight: true`. `endsSelf: true` with the exit's x on the last hall's own floor: a guardian ends his level himself, so there is no shrine at all. (One hidden behind a wall is a door nobody can get to, and levels.test.ts, skills.test.ts and labelSafe.test.ts say so.)
2. `worldsData.ts` `lair` (the map's line, the card's, `untimed`): with `goalWords` there are no clubs and no FIGHT.
3. Words: `storyBosses.ts` (`intro`, `defeat`, `won: ''`, `scene`, `tip`), `BossCards.tsx` BOSS_DOT_LINE, `bossDefs.ts` BOSS_TIPS, `pokeyJournal.ts`, `creatureLore.ts`. None may say punch, hit, beat or fight.
4. His picture everywhere else: `<him>Small.ts`, one sheet drawn by the level's own drawing (`reference/art/w3-cat/small.html`), used by `bossArt.ts` drawPaintedCardBoss, `crests.ts`, the journal (`tools/art/journal/frames.mts`, `pack.py`) and `StoryPlayer.tsx` (ask for it early). `bossArt.ts` NOT_DIZZY: no stars round who was not beaten. Look at him in every scene he is in, upright: `sceneList()` and `scenePanels()` name them.
5. The old fight out: `BOSS_DEFS`, sprite, data, lair, bot tactic, cues, `vectorArt.ts`, his sheets (kept under `reference/art/` if yours are carved from them), CATALOG-MASTER.csv rows and `catalog_master.py --emit`. A test that only knew his fight goes with it; one that guards a rule of all fights moves to another guardian (bossTells.test.ts).
6. `tools/perf/recordfiles.mjs <dist> --only <id>`; `level<id>.test.ts` after `level310.test.ts`.
7. Walk it from the title to the stage card, both ways up, and look at every picture.

**No first lesson speaks in a guardian's room** (lay.ts `lessonsWait`, by itself for every beat with a guardian): "Flick up to hop" cut off Dot's first line on a phone that had never had it. Read your lines on a fresh save.

- **Does he DO it with his body?** A tap a piece takes ends his blow at once, so Pokey stands there with both arms hanging while the thing flies off by itself (3-10 threw the light out of his nose from its first day on, and nobody named it). Look at the ten steps after the tap, enlarged. 3-10 lends him his own painted reach for a quarter of a second (`lightCatArt.ts` REACH, `reaches`; heroSprite.ts setJarHero): copy it. (ENG-W6HERD, 12-30)

## Is each of Dot's lines SEEN? (the lead, 12-30)
A toy page shows a guardian's words by itself; the real page shows Dot's in her own card, and there a line can be said and never seen. So, in the real level:
- Every word is a word of the row (`words`), called by name with `tell.cue(name)`. `host.says` out of a guardian's own files is wiped in the next step; a test in `guardianHooks.test.ts` is red for it.
- Let a hand do what each line is for, and read the line off the screen: `reference/art/w3-cat/words.mjs` does it for 3-10 (12 lines, both ways up), says how long each stood there whole, and how much of his face her card lay over. Copy it, and write the hand anew for your rounds.
**One thumb first:** people steer, lift, flick, and steer again 0.3 s later; a player with two thumbs hid four lost hearts in 1-10 (12-29). Play your page with guardplay before you believe any other hand, and let a step up forgive that wait.

**The real game** (1-10, 12-30): `node tools/testlink/guardreal.mjs <dist> <level> <out>` plays yours from the map to the goal card and says which of Dot's lines never stood on the screen. Her lines wait to be read, and need a breath between two: for a moment of 2 s none comes in time. Take each down as he has done it (`host.passTip`), and show the short ones: let her fly the way.
## What only the real level showed in 5-10 (ENG-W89, 12-30; the toy's page was green in all of it)
Play the real level by touch before you send a hash: `RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <folder>`, then `node tools/testlink/guardplay.mjs 5-10 <pictures> real=<folder> who=child,sloppy,blind stills=1.5` (realgame.mjs: from the title, by Play). It prints every word of Dot's that stood on the screen and how long: under 1.5 s nobody has read it.
- Dot's card lay over the guardian's face: `wants`. One of her words stood 0.4 s: `flies`. A Dot in the picture and the game's own beside him: `dotOut`.
- The lights at the top ran under the lives (thirteen of them: pageWindows.css fits them now). The line at the end lay across the lives: `mouth()` in part 'over' says where his head is, nothing higher.
- A face with gradients made anew each frame: `DRAWCHECK_SCENARIOS=<id> node tools/perf/drawcheck.mjs` (one minute) said 8, two are allowed; gradCache.ts keeps them.
- A heart that breaks one time and not the next looks like chance. Say the rule in one line a child can guess, and let the picture show it each time.
- A thing that is lit must be true over its whole width: he stood on the lit lace and the cup fell beside him. Test every place on it, not the middle.
- Hearts are counted, not felt: 200 plays a hand without a screen, each also 0.2 s and 0.3 s later than he is. Then by touch, on a quiet machine: with the test suite running beside it the same hand lost 15 cups instead of 5.
- `notYet` silences Dot's help for as long as it is true. Say it only of what he is doing now (he stands by it), never of where he has just been: who ran to and fro past the bench had 80 s without a word. After ANY change to help, words or a round's end run guardianFair and handMadePace again, on the very hash you send.
- His face on the story card has a place of its own in storyFaces.ts GUARDIAN_HEAD: measure it on the new picture, or a scene crops him.
