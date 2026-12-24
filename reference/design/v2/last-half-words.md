# Words that change with the last half (SCOUT-W6, Wed 12-23)

The lead's rulings, 12:19 PM. **No code is touched here.** Each line goes in with the level that needs it. Old text is copied from the files at main db5991b36; look the line up by its words, the
numbers will have moved. New text marked *(draft)* is mine, for the lead to finish. Where a test pins a line, it changes in the same commit.

## 1. The Monarch: he did take the long way (with 8-10)
`src/game/storyBosses.ts:150`
- Old: "Good evening, little climber. They say you have beaten seven of us. I hoped you would take the long way, through the dreams."
- New *(draft, ruled yes)*: "Good evening, little climber. They say you have beaten seven of us. You took the long way, through the dreams. I hoped you would."
- Keep, word for word: "You talk in your sleep, you know", "I have been wondering since where the petal was going", "Will you tell me how it ends?" They hold only while **no dream level shows the petal**.

## 2. The Drake is he (any time; it is wrong in the game today)
`src/game/creatureLore.ts:37`
- Old: "The Magma Drake lives at the top of the volcano and is very bad at visitors. She has not had one in a hundred years and has forgotten how. She tries."
- New: "The Magma Drake lives at the top of the volcano and is very bad at visitors. He has not had one in a hundred years and has forgotten how. He tries."

## 3. 9-5 and 9-7 change places (with whichever is built first; all of it in one commit)
| Where | Old | New |
|---|---|---|
| `stagePlan.ts:182`, `:184` | slot 5 Vent Riding, slot 7 Lava Steps | slot 5 Lava Steps, slot 7 Vent Riding |
| `wayside.ts:251` | 5: Dot, start: "Leaf up, I didn't raise you to wobble. I didn't raise you." | the same line at 7 |
| `wayside.ts:253` | 7: Pokey, half: "It's boiling out, and I'd still wear Meeca's scarf. All of it. Right now." | the same line at 5 |
| `wayside.ts:244` | the comment "5 Vent Riding ... 7 Lava Steps" | swapped |
| `dotLinesData.ts:532`, `:534` | ids `way.9-5`, `way.9-7` and their stage column | swapped, words unchanged |
| `finds.ts:467` | the World 9 keepsake is hidden at slot 5: "Vent Riding. Every fern counts, so crouch by them all." | "Lava Steps. Every fern counts, so crouch by them all." (the stopwatch stays at slot 5) |
| `pokeyJournal.ts:145`, `:147` | '9-5' "Opened my leaf over the vents and the hot air carried me up. Nice to be carried, for once." and '9-7' "Climbed the lava steps. Cooled, they told me. I checked every one with a claw first. That took a while." | swapped, words unchanged |

## 4. Pokey's journal, one line as each level is built (all new lines are drafts)
A level not listed keeps its line: it is still true.

| Level | `pokeyJournal.ts` | Old | New *(draft)* |
|---|---|---|---|
| 8-1 | :130 | Tiptoed past a boa asleep on the branch. I didn't wake him. I know exactly how that feels. | Fell asleep on a branch and kept walking. I've been told I'm like that at breakfast. |
| 8-2 | :131 | Picked night blooms by firefly light. They only open after dark. I respect a flower that keeps my hours. | Dreamed I was picking up fireflies. Woke up standing on them. They were very decent about it. |
| 8-5 | :134 | A flower threw me up into the next tree. I hadn't asked it to. It seemed very pleased with itself. | Had a disagreement with some moths about who was higher. I won by sitting down. |
| 8-6 | :135 | Glided tree to tree by moonlight. The night wind had other plans. I had a leaf. | Landed on every branch as softly as I could. Something was asleep on most of them. I know how I'd feel. |
| 8-7 | :136 | Climbed the tallest tree to see the way ahead. I could see the fortress. It could probably see me. | Climbed the tallest tree. A caterpillar was coming down it, wide awake. I moved a few mushrooms for her. |
| 8-8 | :137 | Night hunters, a harpy and all. They're quick in the dark. I'm slow in any light, which confused them. | Night hunters kept coming out of the tree. I knocked from underneath, they fell over, and I put them to bed. |
| 8-9 | :138 | The Monarch's wood is darker than the grotto. Dot didn't say a word about it. She was being brave for me. | Dot fell asleep on my head. I've never walked so carefully. She says she was resting her eyes. |
| 9-2 | :142 | Climbed the warm ledges up the volcano. Warm is the polite word. The rocks were not being polite. | Somebody up there blows smoke rings. Big ones. I rode a few. I don't think he knew anybody was looking. |
| 9-3 | :143 | Swung over rock that glowed from underneath. I've never been so keen to get to the next vine. | Poured water on the lava and got a step. So I poured another one. I'm not used to the stairs waiting for me. |
| 9-4 | :144 | He said visitor, then he said intruder. I stayed out of sight and tried to be the first one. | A hot coal came over a wall, so I hit it back. It came back. We got to a pretty good number. Nobody said anything. |
| 9-6 | :146 | Cleared the hunters off the ash fields. Everything here is gray, including them, and eventually me. | The hunters were hot and in a bad mood, so I got everybody some water. One of them said thanks. Then he looked embarrassed. |
| 9-9 | :149 | Fought through the Drake's hoard. Gold everywhere, and not one teacup. I think that's what he's missing. | Borrowed things from the Drake's hoard and put every one of them back. Gold everywhere, and not one teacup. I think that's what he's missing. |
| 10-2 | :153 | I didn't count the steps on the way up. Somebody at the top already is. | Soup pots came bouncing down the steps. Then Pell came down after them, apologizing to the pots. |
| 10-6 | :157 | Swung along the iron netting. Dot flew through this for two words. I owe her a lot more than two. | Took the iron netting apart, one square at a time. Dot flew through this for two words. I owe her a lot more than two. |
| 10-7 | :158 | Cleared the guards off the walls. They'd been told I was slow. Nobody told them I'd still be coming. | Every guard in there was looking at the ceiling. It was a plain ceiling. One of them held the lift for me. |
| 10-9 | :160 | The gate stood wide open, with every guard he had behind it. Welcoming, Dot called it. She was being kind. | The gate stood wide open. The guardians were up on the walls, and every one of them was looking at something else. |

**Kept on purpose:** 9-9's teacup, because it is the clue to "Two cups". 10-3's "I am afraid of thunder. I always was." 10-5's line about the singing: Pokey never knows what Dot did on the ridge.

## 5. Will change too, but only with the level's own design
- The goal line under each level's name (`stagePlan.ts` 7 to 10): nearly all describe the old levels ("Drive off the night hunters", "Clear the hunters off the ash fields").
- The Drake's and the Monarch's boss tips, when their fights are rebuilt.
- Everything for World 7: SCOUT-W7's page.
