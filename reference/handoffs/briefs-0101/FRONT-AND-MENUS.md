# The front page and the menus (Matt, Fri 1-1-2027, about 1:00 PM ET)

Matt's words, whole:
1. "do you want to redesign the whole beginning, the whole front page? Kind of glitchy right now. Do you think you can make it more stable and more about what the game is now?"
2. "Also, let's upgrade the menus and give it a real final polishing."
3. "You can design it however you want. Just as long as it doesn't remove things. But you can make it feel how the game really feels now, not how it used to be. And make sure all the menus are updated, all the characters are included now, the story, the games that we used as tributes."

So: **nothing that is there today goes away.** Every button, page, switch and word a player can reach today can be reached afterwards. Each lane keeps a list "before / where it is now" and a test holds it.
Read first: `reference/RULES.md` + your card on `origin/ccr-30301e37-pzupmq`, then `reference/handoffs/briefs-1229/COMMON.md` on `origin/claude/practical-hopper-ddpvwh`, then this page. Nothing of this goes into 0.10.35; it is 0.10.36.

## What the lead saw on the live game (film and pictures beside this page, 412x785)
- White, then a loading picture whose log with the name stands in the MIDDLE; then it fades while a SECOND log with the name stands at the TOP: for half a second two logs and two names are on the screen. The name that was there is then carved again from nothing.
- The sloths fade in after the log; buttons, version and signs all pop in at once over them, before the name is finished. 3 to 4 seconds of things arriving.
- "Version" and the two gold update buttons lie across the log and the sloths' feet. The Continue board lies on the four pictures below it, whose names touch the screen's edge.
- The vines above the big log end in the air; a branch lies across its corner.
- It tells nothing of the game as it is: two sloths in World 1, no Dot, none of the guardians, nothing of ten worlds.
- Menus: Settings floats in a black hole; the satchel, How to Play and Settings each have their own header, tabs and closing; tab rows are cut off at the right (How to Play); the map's numbers are flat green dots beside painted pieces; "Inspired by" stands as written on 11-12: most of the old games of Worlds 5 to 9 are missing and it says "Some are still on their way".

## The idea: ONE PICTURE THAT FILLS UP
The front page is a group photograph. Pokey, with Dot, and Meeca stand in front on their log as today. Behind them, big and painted, stand those Pokey has met: the nine guardians he made friends with, and the friends of the road. Whoever he has not met yet stands there as a soft dark shape in the mist. Every guardian set free takes colour. A new player sees a mystery; who has finished sees everybody. The sky and ground behind are those of the world the player is in now, ONE, standing still: no change of worlds while you look.
General Iron-Claw stands far off on his hill until the end is played; where he belongs afterwards, the story decides (W8-PITCH-1). No spoiler in the shapes' names; a shape is never named.
It must look composed, like a painting: clear groups, light from one side, feet on something, no face on its own colour, no crowd of stickers. Six big well placed shapes beat twenty small ones; upright and sideways are two arrangements, not one squeezed.

## Rules for the front page (stability)
1. **The loading picture IS the front page.** Same log, same place, same size, to the pixel, at every screen size, also when the browser's bar comes and goes. The name is carved ONCE, as the loading goes on; nothing on the screen ever stands double.
2. Nothing moves its place after it is seen; nothing pops. What comes late comes up in its own place. All boxes have their size from the first frame.
3. Who comes back (from a level, the map, a menu) sees it whole at once, without the show.
4. A tap counts as soon as a button is seen.
5. The version and the two update buttons stay on the front page, in a quiet row that covers nobody. Order of weight: Continue / Start first, then the four, then the rest.
6. Cheap: baked pictures, not the guardians' fighting sheets. No more bytes before the first picture than today, no more memory than today's title; 30 frames a second on the slow-phone setting; whatever moves is small. Off screen it lets go as today.
7. Sizes that must be right: 412x915, 412x785, 390x844, 390x664, 375x667, 360x640, and sideways 915x412, 844x390, 667x375.

## Rules for the menus
One family: same header plaque, same wooden frame, same tabs, same closing X in the same corner, same buttons, same letter sizes, on every page; the painted game behind, dimmed, never a black hole; nothing cut off at an edge, no tab hidden without a sign that there is more; text at least 14 px; touch fields at least 48 px; opens in under 0.15 s and never jumps; Back goes back one step everywhere.
Every menu, one by one: front page, Settings (Sound, Game, Saves, Trophies, About and its pages), map and worlds, stage panel, satchel (Finds, Trophies, Journal, Scenes, Creatures), How to Play, story reader and Chapters, pause, mode pick, new game, save/load, stage cleared, guardian's card, game over, What's New, pop-ups.
What they must tell is the game as it is now: every creature and person that appears in any of the 102 stages and S-1 has its page; every scene is in Scenes; every move in How to Play; every medal can be earned; every world its own name and picture.

## The tributes: a page of its own, "Games we love"
Where "Inspired by" is today, and a way to it from the satchel too. One row for each old game really in the game now: its title in plain letters, what it gave Sloths, and the stage where it can be met ("Frogger: lanes to cross. Stage 7-3"). Who has not been to that stage yet sees the row, the stage only as its number. Titles only, in our own letters: no logos, no pictures, no names of other games' characters, no "based on"; "not affiliated with or endorsed by" stays as it is. Everything on today's page that is true stays; what is not in the game is not claimed.

## Lanes
- **FRONT** (new, engine, branch t-front): the front page and the loading picture. Base: ENG-W5G's 358a72767b743c15bf87afd75813941baf9fce13 (the title on short screens, already for 0.10.35).
- **MENUS** (new, engine, branch t-menus): all menus but the front page. Base: main a2c8b5552796431290641facf03cdfe481b24135. First an inventory with a picture of every page, both ways up, and a list of faults, worst first; then the shared frame; then page by page.
- **ART-W6**: the group picture, from our own painted figures (rule: carved from our own paint, $0 first), two arrangements, each guardian as one cut piece with its dark shape; first a STILL to look at.
- **W8-PITCH-1**: the words: who stands in the picture and when; the full list of persons and creatures against the journal; the page "Games we love" from the plans of all worlds, checked against what shipped.
MENUS and FRONT share `menuParts.tsx`, `nav/`, `index.css`: MENUS owns them; FRONT asks. The lead looks at stills before anything is built in full, and Matt sees them.
