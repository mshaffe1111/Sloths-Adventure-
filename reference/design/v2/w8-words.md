# World 8: words in the code that no longer fit the picks (SCOUT-W7, Thu 12-24)

Against `w8-picks.md` 07b434416 (with the changes of 4:10 PM). **Nothing in the code is changed.** The old words are copied from the code on this branch. New ones are drafts for the lead. Each goes in with its level, never before.

## Journal (`src/game/pokeyJournal.ts`)
| | Old | New |
|---|---|---|
| 8-1 | Tiptoed past a boa asleep on the branch. I didn't wake him. I know exactly how that feels. | Chased the last of the sun up a tree. It waited for me twice. I've never known the sun to do that. |
| 8-2 | Picked night blooms by firefly light. They only open after dark. I respect a flower that keeps my hours. | Fell asleep on a flower and climbed a mountain. The mountain was me. I'm taller than I thought. |
| 8-3 | Long swings through the dark. I couldn't see the next vine until I had it. That's faith, or bad planning. | Some monkeys threw me across the night. I've never been so fast. Nobody asked me. |
| 8-4 | Carried a jar of fireflies through the dark. It kept going dim. The flowers helped. So did not dawdling, for once. | **Not wrong, can stay.** Better: Took some fireflies home to bed and came back in the dark. I was glad I'd left a few flowers. |
| 8-5 | A flower threw me up into the next tree. I hadn't asked it to. It seemed very pleased with itself. | Borrowed a moth. Several times. The same one. I've said sorry, and it's thinking about it. |
| 8-6 | Glided tree to tree by moonlight. The night wind had other plans. I had a leaf. | Landed as softly as I could. Somebody glided beside me for a while. Very good manners. Didn't say who. |
| 8-7 | Climbed the tallest tree to see the way ahead. I could see the fortress. It could probably see me. | Seven little ones walked over my stomach in their sleep. Eight, if you count Dot. She was counting. |
| 8-8 | Night hunters, a harpy and all. They're quick in the dark. I'm slow in any light, which confused them. | Put the night hunters to bed. Woke one. Put him to bed again. There was one bed left, so I tried it. |
| 8-9 | The Monarch's wood is darker than the grotto. Dot didn't say a word about it. She was being brave for me. | Dot slept on my head all morning. She had a lot to say. I've never walked so carefully. |
| 8-10 | The Monarch says the night is hers. I've been up through most of it lately. We came to an arrangement. | **Stays.** I wanted it changed on 12-23; with these picks he is awake for most of the night, and it is true again |

## Clue on the Stage Cleared card (`src/components/stageClue.ts`)
| | Old | New |
|---|---|---|
| 8-1 | Fireflies: The fireflies come out one by one. Flicker nods to each of them. | **stays** |
| 8-2 | Night Blooms: The night blooms only open after dark. They understand slow. | **stays** |
| 8-3 | Moon Shadow: Something passes in front of the moon, and the whole branch goes dark. | **stays, if** the shadow is in the level (journey, hole 9) |
| 8-4 | Tiptoes: Every bat is still asleep. You have never tiptoed better. | **A Dark Jar:** The jar is dark now. It is a little heavier than an empty jar. |
| 8-5 | Hover-Sitting: Dot rests on your head. She says it is hover-sitting. It is sitting. | **stays, if** she sits there at the last gap |
| 8-6 | A Small Square of Light: From up here the fortress window is a small square of light. | The fortress window is a small square of light. Somebody keeps walking past it. |
| 8-7 | Smoke in the North: From the top of the tallest tree you can see smoke in the north. | **stays** |
| 8-8 | Soft Wings: Wingbeats overhead, very soft. Somebody up there is writing things down. | **stays** |
| 8-9 | A Torn Page: A page caught in the branches, in neat writing: "He said petal again." | **stays:** he has slept, at the end of 8-8 |
| 8-10 | A Good Ending: The Monarch is writing down how the dream ends. | **stays** |

## Goal (`src/game/stagePlan.ts`)
| | Old | New |
|---|---|---|
| 8-1 | Keep going as the light goes. The fireflies will show the way. | Stay in the last of the sun. |
| 8-2 | Gather the pale night blooms by firefly light. | Let go at a night bloom, and see where you wake up. |
| 8-3 | Swing through the dark treetops. | Let the night monkeys throw you across. |
| 8-4 | Carry the firefly jar through the dark treetops. | Take the lights home to bed. |
| 8-5 | Next branch, then the one after. | **stays** |
| 8-6 | Glide from tree to tree by moonlight. | Glide by moonlight. Don't wake anybody. |
| 8-7 | Climb the tallest tree to see the way ahead. | Get the little sleepwalkers home to bed. |
| 8-8 | Drive off the night hunters. | Put the night hunters to bed. *(ruled 12-23)* |
| 8-9 | Fight through the Monarch's wood and reach the shrine. | Through the Monarch's wood. Don't wake Dot. *(ruled 12-23)* |

**For the engine line:** the goal is more than words. 8-2 is laid out as `harvest` (it gathers blooms), 8-8 as `purge`, 8-9 as `gauntlet`. 8-2 has nothing left to gather, and a bloom must not be both a door and a thing to pick. I have not looked at what else hangs on these kinds.

## Hints on the locked cards in the album (`src/game/finds.ts`, `DOT_HINTS`)
| | Old | New |
|---|---|---|
| Note, 8-2 | Among the Night Blooms, one flower is a pink bell. | **stays.** It must hang in the waking tree, not in the dream |
| Keepsake, 8-5 | Next Branch. Crouch by the ferns. Then the next one. | **stays, if** there is a branch with ferns: the first one, or the rest before the last gap |
| Album, 8-8 | Night Hunters. Not near the start, so keep going. | **Wrong: it is one tree on one screen.** Night Hunters. One fern under that tree isn't only a fern. |
| Dot's map, 8-6 | Glide by Moonlight. My map! Land and look around. | **stays.** Funnier: ...Land and look around. Quietly. |
| Snail, 8-3 | Long Swings. He doesn't swing. He's somewhere you can stand. | **stays** |

## Also seen
**Lines on the way and lines when he is hurt (`src/game/wayside.ts`, World 8's block), worst first:**
| | Today | What must change |
|---|---|---|
| **Hurt, 8-6 to 8-9** | Dot: "One branch, then the next. You told me that. I'm telling you." | **Not in 8-9: she is asleep.** And there every bubble calls the moths, so nobody else may have one either (journey, hole 4) |
| **Hurt, 8-1 to 8-5** | Dot: "Ow. Oh, that was you..." and "I'm not counting your scratches..." | **Not in 8-1:** her voice would give the secret away (journey, hole 4b) |
| 8-7, `near` | Pokey: "I'm climbing slowly so Dot can rest. Turns out I've been training for this my whole life." | The words stay. **The place is wrong:** it is set near the end, and by then she must have fallen silent. To `start` |
| 8-6, `half` | "Flicker's family blinks on along the branch ahead, one by one." | They went to bed in 8-4. "Flicker's cousins blink on ahead, one by one. The rest are asleep." |
| 8-8, `near` | Dot: "Those hunters left a net behind, tied shut with a bow. A bow, Pokey. With loops." | The words stay. On one screen "near the end" is nowhere: to `start`, or on the small first tree if there is one |
| 8-3, `start` | the four: "Flicker, go see if that branch is safe." to "You're hovering." | **stays,** on the first solid branch, before any monkey |
| 8-2, 8-4, 8-5, `start` | the joke with a bird in it; "brave exactly as far as the jar reaches"; "Next branch, then the one after." | **stay.** 8-4's is better than it was: now the jar goes dark |
| 8-1, 8-9 | none | none, and it should stay so |

- **The Monarch's tip** (`storyBosses.ts`) is still the old fight's: "Listen for the screech, dodge, then punch as she turns." Ruled on 12-23: "She only stops when your eyes are shut."
- **Not looked at:** Dot's automatic tips by piece, badges, the map card, and the Easy versions of the goals.
