# World 7: the ten level cards, name and goal line (SCOUT-W7, Wed 12-23, 8:43 PM ET, for REL-52)

**Each card goes in only together with its new level.** Until then the old one stays.
YES = the lead has said yes (4:34 PM, or later where it says so). BUILT = in the game today, word for word. **ASK** = a name Matt is asked for. DRAFT = mine, waits for the lead.

| | Name | | Goal line | | Goal type today, and what it must be |
|---|---|---|---|---|---|
| 7-1 | The Open Door | BUILT | The temple door stands open. Go in. | BUILT | sprint, stays |
| 7-2 | **The Same Three Stones** | **ASK** | Climb the old wall. Don't get comfortable. | YES | ascent, stays |
| 7-3 | Ten Chairs | BUILT | Give everybody back their chair. | YES | relic_hunt with a count: out. Reach the exit |
| 7-4 | The Way Up | BUILT | Climb up through the temple. Nobody here will tell you the way. | BUILT | ascent, stays. (level74.ts has "It says THE WAY UP. It goes down.": please not on the card, it tells the joke before the floor breaks) |
| 7-5 | Stone Sentries | BUILT | Find out who is awake. | YES | purge: out, nobody is beaten here. Reach the exit |
| 7-6 | Falling Floors | BUILT | Dig your way down. The floors are old. | YES | sprint, stays |
| 7-7 | **Heavy Sleeper** | the lead's; **ASK** | Somebody small is a long way from home. | YES | relic_hunt with a count: out. Reach the exit |
| 7-8 | **See You at the Top** | **ASK** | Climb to the top of the temple. | BUILT | ascent, stays |
| 7-9 | The Golem's Hall | BUILT | Get all four of you through the hall. | YES | gauntlet: out if it counts animals. Reach the exit |
| 7-10 | Stone Idol Golem's Lair | BUILT | **Get past the Golem. He takes his time. Take yours.** | DRAFT | the boss. Today's line, "Watch for the warning before each attack, then hit back.", is made for all ten bosses and wrong here: he never attacks. It needs a line of its own (worldsData.ts, `description`) |

## The three names, one question for Matt
"Three levels in World 7 still carry a name from their old game. Mine: 7-2 The Same Three Stones, 7-7 Heavy Sleeper, 7-8 See You at the Top. Good?"
- 7-2, today "Brown Vines": what he loved is the same stones, over and over, so the name says it. Else: Bless You · Green Inside.
- 7-7, today "The Photograph": gives away 7-10 three levels early. Else: The Little Stone One · Not Alone.
- 7-8, today "The Upper Temple": his pick is "You go one way, he goes the other". What one says at a parting is the name. Else: Two Ways Up · leave it.

## What hangs on a name or an old game, and must change with its level
| Where | Level | Today | New (DRAFT unless marked) |
|---|---|---|---|
| `stagePlan.ts` | all above | names, goals, types | the table |
| `components/stageClue.ts` | 7-2 | Brown Vines: The old vines do not move when you touch them. | Three Stones: They are back in the wall. One of them is looking after you. |
| | 7-6 | "... You were quicker than the floor." | Falling Dust: Dust is still falling from the ceiling. The hole up there has your shape. |
| | 7-7 | A Folded Cloth (the photograph again) | Asleep: It is quiet behind you. Somebody small is asleep, and somebody big has him. |
| `pokeyJournal.ts` | 7-2 | the brown vines | Three stones climbed the wall with me. I kept up. I'd like that written down. |
| | 7-3 | "Searched the courtyard for relics ..." | Put ten chairs back in order. Didn't sit in a single one. (YES) |
| | 7-6 | "The old floors fell in a step behind me ..." | Dug a hole upstairs. It fell out downstairs. I've started knocking first. |
| | 7-7 | "Old things in the ruins, wrapped with care ..." | Pushed a stone home. It laughed at me the whole way. (YES) |
| | 7-9 | "Fought through the Golem's hall ..." | ruled already, `w7-words.md` |
| `finds.ts` | 7-2, 7-8 | w7_note says "Brown Vines", w7_book "The Upper Temple" | the new name, once Matt has said yes |

Fine as they are: the clues of 7-1, 7-3, 7-4, 7-5, 7-8, 7-9, 7-10 and the journal of 7-1, 7-4, 7-5, 7-8, 7-10.
CHECKED: every BUILT line read in the code of this branch today. NOT CHECKED: whether other places say a name aloud, and how the longest new name (21 letters) sits on the smallest map card.
