# 3-1 Into the Grotto: the player lines, approved by the story keeper (11-28 about 12:30 PM ET)

Authority: Matt 11-13 10:43 AM ET ("full authority to add to the story and to approve all lines"). Asked by the lead
(session_01FhBbYMA2VnzJXGxeHFhKxi) at 11:58 AM ET, for 3-1's 2-hour build.
**This file supersedes the 3-1 section of reference/story/lines-3.md (origin/t-keeper-3x@95812129, KEEPER-W3) for 3-1 only.** Its four
3-1 lines are kept word for word, with their ids; this file adds what they did not cover and settles the old data rows.
Read for this: lines-3.md (3-1 section, the glowworm card, the nature check), the design (origin/t-design-31-32 reference/design/3-1.md),
the TRIMMED code (origin/t-audit-w3 reference/qa-reports/AUDIT-W3/codes/codes-trim.txt line 1:
`A Tg1:#dark D_ Pf1<:#dark Xg1>:#dark R Dc1_ Wf1>:#dark@puff R Pb1< Cg1>:#dark@puff R Sf1_<:#dark E`), and the rows on origin/t-eng-w3
(dotLinesData.ts:186-189, pokeyJournal.ts:71, stageClue.ts:38, wayside.ts World 3). Counts are `wc -w`; speech boxes under 10.

## The lines (verbatim; the builder copies these, a test holds them equal)
| Id | Speaker | Kind | Fires on | Line | Words |
|---|---|---|---|---|---|
| `3-1.teach.still` | Dot | TEACH | 800+ px before **T** (the teach brick w3-still-dark: two dark shelves, the second a soft walk-off step 90-110 px down, nothing to fall into, one sleeping glowworm over the landing) | Stand still. Glowworms wake for still sloths! | 7 |
| `3-1.teach.drop` (NEW; MOVED 11-28 1:40 PM) | Dot | TEACH | the SECOND line of `3-1.teach.still` (said right after it, as dotLinesData's `then`), 800+ px before **T**, whose own two drops are the soft ones on every roll | Then drop! Little drops don't hurt. | 6 |
| `3-1.teach.puff` | Dot | TEACH | 800+ px before **W** (the puffs light the landings) | Puffs light up too! Don't land in the cloud! | 9 |
| `3-1.dot.sky` | Dot | STORY | once, at **S**, when he stands still on the last rim and they all wake at once | Oh. Oh, Pokey. They all woke up for you. | 9 |
| `3-1.way` (NEW) | Pokey (first person) | STORY | the halfway wayside, at the first **R** after X; optional if wayside.ts has no stage-1 slot (World 1-3 asides start at stage 2) | Dark's fine. I'm good at standing still. | 7 |
| `3-1.mission` | card | STORY | the stage card (stagePlan.ts '3-1' row) | Stand still, and the glowworms show the way down. | 9 |
| `3-1.page` | Pokey's journal page (pokeyJournal.ts '3-1') | STORY | after clearing 3-1 | KEEP: Followed the glowworm light down into the grotto. I'm dim, but I'm steady. It was enough today. | 17 |
| `3-1.clue` (CHANGED) | Stage Cleared clue (stageClue.ts:38, title "Glowworm Threads" kept) | STORY | Stage Cleared | The glowworms light up as you pass. They seem to like still visitors. | 13 |
| `3.journal.glowworms.tip` | journal card | TIP | the card (lines-3.md) | KEEP: Baby gnats that glow to catch supper. Stand still to see them. | 12 |
| `3.journal.glowworms.lore` (CHANGED) | journal card | STORY | the card's lore | Glowworms are the babies of a tiny fly, the fungus gnat. Each one hangs sticky threads and glows to bring insects to them. Glowing gnat babies live in Brazil's rainforests too. Real ones dim slowly when bothered. These ones wait for a sloth to stand still. | 46 |
| `3-1.sealed` | - | - | a sprint never seals (goals.ts) | none | - |

**Nothing else needs a line** (each is a move already taught, so a line would be a repeated tip): the fungus caps (**P f1**, hopping, always
lit), the TEST **X** (thorns are World 1's; one stop wakes both gaps: the test of `still`), the hanging roots (**D c1_**, straight down
always climbs; climbing down taught in 1-6), the bounce cap (**P b1**, World 1). No locked exit: 3-1 is a sprint.

## The old rows, settled (new replaces old: they go when 3-1 ships)
| Row (origin/t-eng-w3) | Now | Ruling |
|---|---|---|
| dotLinesData.ts:186 `float.dark` | TOO DARK. STAND STILL AND LISTEN | RETIRE: replaced by `3-1.teach.still`; "listen" is false (the wake is seen, and a muted phone must work) |
| :187 `hint.3-1.dark` | Too dark to see. Stand still and listen... | RETIRE: the same lesson twice (one tip, one channel), and "listen" |
| :188 `hint.3-1.open` | Into the grotto! | RETIRE: the World 3 arrival scene opens the stage; Dot's first in-play word is the teach |
| :189 `hint.3-1.spores` | Mushrooms puff sleepy spores. Wait for them to clear | RETIRE: replaced by `3-1.teach.puff`; 3-1's puffs are a light to use, not a thing to wait out |
| pokeyJournal.ts:71 `'3-1'` | (above) | KEEP: true of the trimmed 3-1, Pokey's deadpan ("dim" is the light pun), 17 words |
| stageClue.ts:38 `'3-1'` | ...They seem to like slow visitors. | CHANGE to "still visitors": no "slow" about Pokey in player text (the General's word), and "still" is the stage's idea |

## Why the two new lines
- `drop`: the first gen2 stage that goes DOWN, and every earlier world taught that an edge can hurt. The line gives the loop the design
  names ("Stop, look, drop", beat 2) and the reason it is safe (moss, soft). True at D_ on both settings (every drop there is soft).
- `way`: Pokey's own view of the world built on his nature (World 3 is the patience world): deadpan, first person (wayside.test), no slow.

## The lore fix (nature check)
The 11-19 lore named Waitomo, New Zealand: a real place outside Pokey's world, and the NZ species is not the rainforest's. Glowing
fungus-gnat larvae are also known from Brazil's Atlantic Forest (a bioluminescent keroplatid larva, Neoceroplatus, described in 2019),
so the card stays true to a South American rainforest. "Dim slowly" is about the gnats, not Pokey, and stays.

## For the build (ids to wire, each held equal by a test)
`3-1.teach.still`, `3-1.teach.drop`, `3-1.teach.puff`, `3-1.dot.sky`, `3-1.way` (if the wayside has a stage-1 slot), `3-1.mission`,
`3-1.page`, `3-1.clue`, `3.journal.glowworms.tip`, `3.journal.glowworms.lore`. TEACH lines are said on Normal's default Tips and on
Help (D50). Retire the four dotLinesData rows above.

## 11-28 12:55 PM ET: two kit questions (KIT-W3a-i, via the lead)
1. **The teach step stays** (the lead's ruling). The words never needed it level: `still` is about standing still, and a 90-110 px
   walk-off onto a shelf is a step, not a drop. The note above now says the brick's real shape. `drop` (before D_) still teaches the
   drops proper.
2. **"Listen" is wrong.** The wake is SEEN, not heard: engine.ts stepGlowworms wakes on stillness alone, no sound plays, and a muted phone
   must work. Rulings, word for word:
   | Row (origin/t-kit-w3a) | Now | Ruling |
   |---|---|---|
   | dotLinesData.ts:187 `hint.3-1.dark` | Too dark to see. Stand still and listen... | RETIRE (3-1's lesson is `3-1.teach.still`, one tip one channel) |
   | :191 `hint.3-2.dark` | Too dark to see the way. Stand still and listen... | RETIRE (taught in 3-1; 3-2's own teaches are lines-3.md's) |
   | :190 `eng.glow.woke` (3-2) | The glowworms noticed you! They light up when you stop and listen. | RETIRE (a second teach of 3-1's lesson) |
   - **Only if the kit's dark zone must carry a string** (a zone line with no stage teach over it), it says, one form for both slots:
     `3.dark.fallback` "Too dark? Stand still. The glowworms will wake." (8 words). Never where `3-1.teach.still` already played.

## 11-28 1:40 PM ET: `drop` moved (the lead's ruling: a line sits where its thing is on every roll)
On the built rolls D_ is a root climb-down (seed 1) or a bounce way down (seeds 2-3), not a soft drop, so "Stop, look, then drop. The moss
is soft!" was untrue there. T's own node holds the soft drops (two w3t-drops). The line becomes the second half of the still teach, one
moment before T: "Stand still. Glowworms wake for still sloths!" then "Then drop! Little drops don't hurt." It no longer repeats "stop"
(the first line says it), and it claims no moss (the landing is a branch shelf in the kit's art). True on every roll: no fall in 3-1 costs
a life (3-1.md, flown), T has no thorns, and "little" keeps it off the long shaft. Old words withdrawn; the id stays `3-1.teach.drop`.
