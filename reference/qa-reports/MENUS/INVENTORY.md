# Every menu as it is today (MENUS, Fri 1-1-2027; main a2c8b5552)

Pictures: `before/<save>-<way>-<part>.webp`, 30 sheets. Saves: `new` (nothing played), `w5` (to 5-4), `done` (100 stages, not Dot's and Meeca's). Ways: `up` 412x785, `side` 844x390.
Parts: `settings` (with the front page), `howto`, `map`, `satchel`, `play` (story, pause, guardian's card, cleared, lost, The End; on `new` also the first start).
A name ending in `-end` is the same page scrolled to its end. Made by `tools/menus/tour.mjs` and `tools/menus/sheets.py`.
CHECKED: 6 walks, 347 screens, none missed, no error on the page. Seen by me: both ways up on all three saves, as sheets, the worst ones at full size.
NOT in the tour yet: the card of a new skill, the help offered in a stage, the panel a stage stops for, loading a real save file, "Leave the game?" (app only), the testers' page, a phone with a notch.

## Faults, worst first
**A. A player cannot do or read what he came for**
1. **"Start a new game?" squeezed into the Settings card** (with a game saved; both ways up): title cut ("Start a new ga..."), the answer "Yes, start over" hidden. `w5-up-settings`, 107. CURED 7d59be67e.
2. **Sixteen move pages stay locked for ever**: Kick, Stomp, Climb, Swing, Water, Hearts, Flags and nine more open only if their lesson card was shown on THIS phone. A save loaded on a new phone has finished all and sees "Learned in World 1" with a lock. `done-up-howto`. CURED 7d59be67e, test red then green.
3. **New Game and Load, sideways: the buttons lie under the edge**, with nothing that says there is more. New Game shows no button at all with a game saved. `w5-side-settings` 108, `new-side-settings` 106, 107.
4. **The word about a locked world stood behind the Worlds list.** CURED 7d59be67e.
5. **How to Play said Save / Load is on the title screen.** It is in Settings, under Saves. CURED 7d59be67e.

**B. Cut off, or hidden without a sign**
6. How to Play upright: seven chapters in one row, 750 to 860 px of it past the right edge; the open chapter is cut too. Sideways the same list is cut at the bottom.
7. The satchel scrolls as a whole: after one swipe Back, the title and the five tabs are gone (`satchel-*-end`). On a finished save Creatures is 11 screens long upright and 15 sideways.
8. Pause, when its options are open: Resume and the title are scrolled away upright. Sideways its five tiles are strips 70 px wide that lost their second line.
9. Settings > Game sideways: three rows seen of nine; the big Done takes a fifth of the height. Settings > Trophies sideways: two small tiles that lost their words.
10. The journal sideways shows half a page and fades nowhere. Its world number breaks in two ("WORLD / 10").

**C. It jumps, or comes late** (times taken with four pages at once on this machine: compare them, do not quote them)
11. Settings changes its height with every tab: the whole card jumps by 0.43 to 0.44 of the screen (Saves, About). The tab just pressed is not under the thumb any more.
12. The map's road and foot move when the next world is opened (0.06 to 0.095), because names and goals have different heights. Stages come up one after another, stars first: for about a second stars hang on nothing (`w5-up-map` 301).
13. Slow to open: satchel Finds 320 to 400 ms, Trophies 290 to 330, a move's page 240 to 360. The aim is 150.

**D. Out of date, or missing**
14. Creatures tells of animals and guardians only. **No page for Pokey, Dot, Meeca, Grandma, Grandfather, Flicker, Milo, the squirrel, Gruntlewick.** World 4 has one. (Every creature a stage LAYS has its card: that test exists, journalCast.test.ts.) Words: asked of W8-PITCH-1.
15. "Inspired by": 30 rows, no stage named, "Some are still on their way". Words: W8-PITCH-1.
16. How to Play has 40 pages and hardly any of Worlds 5 to 9. By the stages' own goals these have no page: cross a rope net (4-5), slide on moss (4-7), stepping-stone animals (6-3), the mill wheels (6-7), low ceilings (7-2), stay in the light (8-1), hang on a flower (8-2), the night monkeys' throw (8-3), ride the moth (8-5), bring sleepwalkers home (8-7), stone that changes colour (9-5), cool with mud (9-6), bend a tree (9-7), carry with two hands (9-9). REPORTED by me from the goals, NOT CHECKED against the stages' data.
17. Settings opened from the map is not the same Settings: no New Game, no Jungle Cards, no date of the version. Opened from pause it lacks Saves and About, and only there is "Dot's help".
18. What the last stage's guardian tells is old: "Face General Iron-Claw... then hit back". World 10 is not rebuilt yet, so I leave it alone.

**E. Different from its sisters**
19. Five kinds of card for one thing: Settings (`st-card`), pop-ups (`nv-card`), How to Play / Save / New Game (`ui-panel`, plain frame, title at the left), pause (`pm-card`), satchel (dark inside, own header); and the finds' reader with none (black buttons, other letters).
20. Three rows of tabs (painted boards, leaf tokens, flat pills) and four ways to say "on".
21. The X stands in four places: on the corner, inside the card at 46 px, inside a header row, and on the reader; the guardian's card has none.
22. The black hole: behind Settings, New Game and "Who's exploring?" upright, half the screen is near black.
23. The map's stages are flat green discs beside painted crests, signs and roads.

**F. Small** (rule: letters 14 px, touch 48 px)
24. Letters under 14 px in 54 kinds of place (11 to 13.5 px), most in How to Play, the satchel and Settings > Game.
25. Touch fields under 48 px in 32 kinds of place. Worst: "Save a backup file first" 19 px high, touch sensitivity 16, Close on the reader 33, every choice in Settings > Game 33, On/Off 36, map stages 46.

## What a player can reach today
`reach-before.json`: 70 screens, each with every button on it and the saves it was seen on. Nothing on it may go away; the test against it comes with the new frame. By hand, so that it can be read:
- **Settings**: Sound (mute, music, effects). Game (full screen, difficulty, touch controls with pad side, jump help, steering hand, sensitivity, show touches; screen shake, extra lives, game speed, story lines, vibration, frame check). Saves (Save: file, code; Load: file, code; New Game with or without the story, a backup first). Trophies, Jungle Cards. About (credit with its ten taps, What's ours, Our story, Inspired by, thanks, version and update, What's New, install).
- **Map**: back, Settings, world before and after, Worlds (ten, and Thornbark's Hollow), each stage, Play / Replay, Satchel, How to Play.
- **Satchel**: Finds (30 and their readers), Trophies (100 medals, four rewards), Journal (two pages a world), Scenes (58, and all in order), Creatures (a jump to each world, each card's story).
- **How to Play**: six chapters, 40 pages, Stars, lives and saving; the three pages before the first stage.
- **Pause**: Resume, Restart, World Map, Start Screen, Satchel, How to Play, the two skills, Sound, Game with Dot's help and "Hear Dot's tips again", Trophies, a hint on Meeca's stage.
- **Cards**: who is exploring, guardian ahead, cleared (next, one before, again, map), out of lives (go on, start over, map, more lives), The End.
