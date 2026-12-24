# After the Golem: the old words and the new (SCOUT-W7, Wed 12-23, 9:55 PM). FOR MATT

**Why:** nobody beats or breaks the Golem any more. Pokey finds out what he wants: he has an itch. So nobody may talk as if he had lost. **Nothing here is in the game before Matt says yes.**

## 1. The talk after the fight, whole
He has just scratched himself, and said the one whole sentence of his life: *"I have had that itch for a thousand years."*

| | Now | New |
|---|---|---|
| Golem | In... under... an hour. You are... so... fast. | *stays* |
| Pokey | Say that again. Slower. I want to enjoy it. | *stays* |
| Golem | The rune... is broken. The way up... is open. Behind... the rune... | **It... is gone. The way up... is open. None... may... pass... quickly.** |
| Pokey | | **Finally. Somebody I can keep up with.** *(his own old line, from before the fight)* |
| Golem | | **I... have... waited... a thousand... years. For...** *(his own old line, from before the fight)* |
| Pokey | Take your time. | *stays* |
| Golem | I... always... do. | *stays* |
| Golem | There is... a photograph. The General asked me... to keep it... from you. I am... sorry. I do not... think... I should. | **Behind... the itch... there is...** a photograph. *The rest stays* |

**The old talk before the fight is out:** he should not have spoken before the itch. Its two best lines are saved above. "For..." had to be: the clue after this level says he is still working on that sentence, he begins it again at the end of World 10, and the last chapter finishes it: "...company."

## 2. The rest
| Where | Now | New |
|---|---|---|
| The card after the fight | VICTORY · STONE IDOL GOLEM | **MUCH BETTER · STONE IDOL GOLEM** |
| The narrator, at the photograph | Behind the broken rune there was a hollow in the stone. Inside it, wrapped in cloth, lay a single photograph. | **Where it had itched, a hollow. Inside, wrapped in cloth, a photograph.** |
| The scene's name in the list | Stone Idol Golem Falls | **The Thousand-Year Itch** |
| Its hint, before it is open | Beat the guardian of World 7. | **Meet** the guardian of World 7. |
| The next boss, World 8 | ...They say you have beaten seven of us... | ...They say you have **met** seven of us... *(nothing else)* |
| Pokey's journal, 7-9 | Fought through the Golem's hall. Everything I've met since home was in there, and they'd all heard of me. | **I walked up and down on him all evening. He says it helped.** |
| Pokey's journal, 7-8 | ...Turned to tell Dot the view was good. Told the view instead. | ...Turned to tell Dot the view was good. **A stone listened. Politely.** |
| Two tips that still say dodge and punch | | **He does what you did, only later. Do it, and be gone.** |

## For the builder (DIRECT-65), after Matt's yes
- `victoryScenes.test.ts:20` wants every such card to begin with VICTORY. It changes only together with Matt's yes, and only for this one.
- The hint stands twice: `storyChapters.ts:36` and `sceneList.ts:60` (there it is made for all ten; only 7 differs, the title too).
- `worldsData.ts:162`, his boss quote "None... may... pass. Take... your time.", goes to the engine as `dialogueIntro`. If it is shown anywhere before the fight, he speaks too early. NOT CHECKED where it shows.
- Tips: `storyBosses.ts:146`, `bossDefs.ts` BOSS_TIPS 7.
