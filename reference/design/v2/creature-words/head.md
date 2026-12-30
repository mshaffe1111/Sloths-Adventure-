# The creature book and How to Play: words for 0.10.31 (W8-PITCH-1, Wed 12-30)

For ENG-W6A, fitted to the list of 12:49 PM and the answer of 12:50. To paste from: `cards.json`, `howto.json`, `more.json` in `creature-words/` (this page is made from them by `page.py`; `check.py <commit>` counts them). Tips 12 words at most, stories 2 or 3 sentences and under 45 words, counted by the script; no name is one of the old cards'.

Cards: all whose painted picture is good go in (the lead); ON THE LIST were asked for by name. How to Play: the 8 ON THE LIST go in, the spare ones are for one level each and wait.

**A card opens when its level is cleared,** so it says what happened there and nothing that comes later: *Somebody Hungry* never says he is the Reaver, the otters guard "somebody's lunch", *The Lamp Thrower* never says who throws.

**Taken from** the levels' own files and the picture sheets: READ, not played by me. Checked in the code: what a fall costs, how stars are given, that spiders and the pangolin mom can't be landed on. Whoever builds a level and finds a word untrue: say so, the word goes.

**For the lead:** the lists of the old stories and of Pokey's lines both say "Change them only with his OK". So these go to Matt first.


**For ENG-W6A:** "Not this one!" opens only when a spider or ant is near, so clearing 3-9 could open it too; "Snakes from above" is opened by nothing and could go. A line without a glyph is a lifted thumb: there is no picture for that yet.

## Looked at on the built game (t-eng-w6a 9117ba4572, 12-30, 1:40 PM)
Every stage set as cleared; 45 cards opened one by one and 12 pages of How to Play, upright (390 x 844) and sideways (844 x 390). **The pictures fit the words, all of them.** Nothing runs out of its box upright. (`cards.mjs`, `howto.mjs`)
1. **Sideways Dot's tip is cut off on every card,** the old ones too: only the tops of its letters show at the lower edge (`cut-off.webp`). The picture is a strip over the text, and the text has no room. Sideways the picture belongs on the left and the words on the right.
2. **How to Play upright shows one line and hides the rest,** with about 120 px of empty screen above the card and as much under it (`cut-off.webp`, right). Nothing says that one can scroll. The card may be as tall as the screen allows.
3. **"Coming up in World 2" stands on an OPEN page** ("Water"; "Not this one!": "Coming up on your travels"). Both are open because he has been there: "Learned in World 2", "Learned in World 3". Old words, not new ones.
4. **DOT SAYS SOMETHING UNTRUE IN 4-4, in the released game:** "Soldiers' ropes! Grab on. Tap once to let go." ENG-W6A tried it: a tap does nothing there. The engine says so itself (engine.ts, at the soldiers' line: "only a jump or Down lets go, 4-4"). **New: "Soldiers' ropes! Grab on. Flick up to let go."** (`say.4-4.ropes`)
ENG-W6A's three changes to my words are right, and stay.
