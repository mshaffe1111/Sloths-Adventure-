# World 7: the ten level cards, name and goal line (SCOUT-W7, Wed 12-23, 8:43 PM ET, for REL-52)

**Each card goes in only together with its new level.** Until then the old one stays.
YES = the lead has said yes (4:34 PM, or later where it says so). BUILT = in the game today, word for word. **ASK** = a name Matt is asked for. DRAFT = mine. **ALL ACCEPTED by the lead, 8:50 PM, the five drafts too;** the three names go to Matt as one question.

| | Name | | Goal line | | Goal type today, and what it must be |
|---|---|---|---|---|---|
| 7-1 | The Open Door | BUILT | The temple door stands open. Go in. | BUILT | sprint, stays |
| 7-2 | **The Same Three Stones** | **ASK** | Climb the old wall. Don't get comfortable. | YES | ascent, stays |
| 7-3 | **The Hollow Crowns** | the lead's, Thu 12-24 (was Ten Chairs) | Give everybody back their chair. | YES | relic_hunt with a count: out. Reach the exit |
| 7-4 | The Way Up | BUILT | Climb up through the temple. Nobody here will tell you the way. | BUILT | ascent, stays. (level74.ts has "It says THE WAY UP. It goes down.": please not on the card, it tells the joke before the floor breaks) |
| 7-5 | Stone Sentries | BUILT | Find out who is awake. | YES | purge: out, nobody is beaten here. Reach the exit |
| 7-6 | Falling Floors | BUILT | Dig your way down. The floors are old. | YES | sprint, stays |
| 7-7 | **Heavy Sleeper** | the lead's; **ASK** | Somebody small is a long way from home. | YES | relic_hunt with a count: out. Reach the exit |
| 7-8 | **See You at the Top** | **ASK** | **Climb the tower. He takes the other side.** | YES, Thu 12-24 | ascent, stays |
| 7-9 | The Golem's Hall | BUILT | Get all four of you through the hall. *(The board at the start: "all four through the hall", YES Thu 12-24)* | YES | gauntlet: out if it counts animals. Reach the exit |
| 7-10 | Stone Idol Golem's Lair | BUILT | **Find out what the big one wants.** | the lead's, 8:32 PM | the boss. Today's line, "Watch for the warning before each attack, then hit back.", is made for all ten bosses and wrong here: he never attacks. It needs a line of its own (worldsData.ts, `description`) |

**Thu 12-24: the last reading of every word is `w7-words-last.md`; where it differs, it wins.**

## The three names, one question for Matt
"Three levels in World 7 still carry a name from their old game. Mine: 7-2 The Same Three Stones, 7-7 Heavy Sleeper, 7-8 See You at the Top. Good?"
- 7-2, today "Brown Vines": what he loved is the same stones, over and over, so the name says it. Else: Bless You · Green Inside.
- 7-7, today "The Photograph": gives away 7-10 three levels early. Else: The Little Stone One · Not Alone.
- 7-8, today "The Upper Temple": his pick is "You go one way, he goes the other". What one says at a parting is the name. Else: Two Ways Up · leave it.

## What hangs on a name or an old game, and must change with its level
| Where | Level | Today | New (accepted 8:50 PM) |
|---|---|---|---|
| `stagePlan.ts` | all above | names, goals, types | the table |
| `components/stageClue.ts` | 7-2 | Brown Vines: The old vines do not move when you touch them. | Three Stones: They are back in the wall. One of them is looking after you. |
| | 7-6 | "... You were quicker than the floor." | Falling Dust: Dust is still falling from the ceiling. The hole up there has your shape. |
| | 7-7 | A Folded Cloth (the photograph again) | Asleep: It is quiet behind you. Somebody small is asleep, and somebody big has him. |
| `pokeyJournal.ts` | 7-2 | the brown vines | Three stones climbed the wall with me. I kept up. I'd like that written down. |
| | 7-3 | "Searched the courtyard for relics ..." | Put ten chairs back in order. Didn't sit in a single one. (YES) |
| | 7-6 | "The old floors fell in a step behind me ..." | Dug a hole upstairs. It fell out downstairs. I've started knocking first. |
| | 7-7 | "Old things in the ruins, wrapped with care ..." | Pushed a stone home. It laughed at me the whole way. (YES) |
| | 7-9 | "Fought through the Golem's hall ..." | I walked up and down on him all evening. He says it helped. (Matt decides, `w7-10-lines.md`) |
| `finds.ts` | 7-2, 7-8 | w7_note says "Brown Vines", w7_book "The Upper Temple" | the new name, once Matt has said yes |

Fine as they are: the clues of 7-1, 7-3, 7-4, 7-5, 7-8, 7-9, 7-10 and the journal of 7-1, 7-4, 7-5, 7-8, 7-10.
## Names said aloud elsewhere (searched in all of `src`, `tools`, `public` on this branch, 8:50 PM)
Only the places in the table: `stagePlan.ts`, `stageClue.ts` 7-2, `finds.ts` w7_note and w7_book. The rest are comments. Two near ones: Pokey's old tip "Brown vines. Still strong enough to climb." (`gen2/worlds/w7.ts`) goes with the old levels; and the story chapter after 7-10 is itself called "The Photograph" (`storyChapters.ts`), which stays: one more reason why 7-7 must not be.

## The card on the map, tried on the real page (names and goals put into a scratch copy; picture `w7-cards/map-card.jpg`)
| Phone | "The Same Three Stones" | Goal lines |
|---|---|---|
| 390 x 844 upright | **CUT: "The Same Three ..."** (226 px wide, room for 184) | all whole but 7-4's |
| 320 x 568 upright | **CUT: "The Same ..."** (room for 114; every World 7 name but Ten Chairs is cut there) | 7 of 10 cut |
| 844 x 390 sideways | whole | all whole but 7-4's |
| 568 x 320 sideways | whole | nearly all cut to one line |

**That is the card's fault, not the name's: in the game as it is, 28 other names are cut on a 390 px phone** ("Before the Water Rises", "Venom Fang's Lair", "Nothing Climbs My Cliffs", all ten lairs and more). The big Play button takes the room beside the name. Cure: upright, name and goal over the whole width, Play under them; or the name on two lines. Then nothing has to be renamed. (At 568 x 320 the whole map is broken: the counters lie under the arrow and the gear, stage 9 lies on 6, the world's name is cut.)
See You at the Top: 185 px, one too many, cut by a hair at 390. Heavy Sleeper fits.
