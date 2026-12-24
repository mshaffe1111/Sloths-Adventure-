# 7-7 whole, by three hands (ENG-BOTS2, 10:54 PM ET, 12-23)

At t-direct-62 e1bd02df338517be0bde0f35e72be3f00664e2c7 (toy 7-57, first door to the way out). Real engine, the game's own touch, 600 plays: ALL 600 OUT, no heart lost. A wrong push is one that is laughed at and undone.

## Wrong pushes a run

| who | setting | room 1 | 2 | 3 | 4 | 6 (the judged one) | slope | all | worst in 20 |
|---|---|---|---|---|---|---|---|---|---|
| knows the way: sure / ordinary / child | Normal | 0 | 0 | 0 | 0 | 0 | 0 | **0 / 0 / 0** | 0 |
| | Easy | 0 | 0 | 0 | 0 | 0 | 0 / 0 / 0.2 | **0 / 0 / 0.2** | 2 |
| new, looks before he pushes: sure | Normal | 0.1 | 0.2 | 0.7 | 0 | 1.2 | 1.2 | **3.4** | 6 |
| ordinary | Normal | 0.3 | 1.0 | 2.0 | 0 | 4.2 | 1.2 | **8.8** | 16 |
| child | Normal | 0.9 | 1.7 | 3.2 | 0 | 8.6 | 2.8 | **17.2** | 32 |
| sure / ordinary / child | Easy | | | | | 1.2 / 2.9 / 5.1 | | **3.0 / 7.1 / 12.8** | 7 / 11 / 22 |
| new, pushes anything: sure / ordinary / child | Normal | | | | | 6.8 / 8.0 / 9.5 | | **12.7 / 15.7 / 19.6** | 17 / 24 / 31 |
| | Easy | | | | | 4.7 / 5.2 / 6.8 | | **9.9 / 11.8 / 15.7** | 14 / 19 / 25 |

"Pushes anything" is the ceiling: DIRECT-62's own sum for it was 14.9 on Normal (six rooms, the old fifth among them) and 9.9 on Easy. "Looks before he pushes" rests on GUESSES (below); a real child lies somewhere between the two.
Time, middle: who knows it 198 to 217 s; new and looking 323 / 387 / 502 s on Normal, 336 / 403 / 468 on Easy.

## The longest anyone stands still
- Who knows the way: 4.7 s (5.3 once), behind the slope as the little one sinks and the wall goes down.
- Who is new: 5.4 s in the rooms (Easy 5.9), the first whole laugh; 8.6 to 9.1 s after the slope is lost (Easy 9.4 to 9.8): it rolls away down there, lies, laughs and comes all the way back up. He may walk about in that time.
- ROOM 4 HAS NO END TO IT, see below: up to 26.5 s here, because my hand tries something every two seconds.
- His thinking is NOT in any of this.

## Stuck for good? Nobody. But one place where nothing moves till he hops
**Room 4, the little one's run.** On the ground he leans it to the right. It rolls to the wall, turns round, comes back, and stops against his feet. There it waits, and so does he:
- he stood 60 s: nothing. He leaned on it 10 s: nothing, no shake of the head, no sound of a no. He hopped over it: it was home 3.6 s later. Both settings, `_st.ts.txt`.
- Stepping back does not free it either: it follows and stops at his feet again, until he has walked all the way to the hollow before it.
- 113 of 240 plays by new hands met it on Normal, 103 of 240 on Easy. The longest took 40 s to get out.
Why: in stepRoller a stone that `runs` stops when `off` is under 0.5 and stays in `roll`; a push is not looked at in that phase. It is meant ("it waits there, and is off again as he steps aside"), but nothing tells him that he is what it waits for.
What might tell him, NOT TRIED: leaned on, it says its no; or it hops over him, as it does on its way home after a laugh.

**The stones themselves:** ENG-W6HERD's own search (brinkMap.ts stuckIn), run by me over all six rooms: 1,064 states of stones and Pokey, none from which the room can't be done.

## Guesses
New: he sees beforehand that a push spoils the room 80 / 50 / 25 times in 100; remembers a laugh from that very place, and an arrangement he has been in, 100 / 80 / 50; follows the stone that opens an eye 95 / 75 / 50; on the slope he always loses the first go, looking after it, and then leaps ahead of it 90 / 70 / 40. Else he picks any push he can get at.
38 of the 600 were played a second time: my hand had given up at the slope after five goes, or while the stone was still moving. In these tables they stand as played the second time.
NOT READ: a person, the page, the painted level.

```
600 plays, out 600 hearts lost 0 []
normal knows  sure     out 20/20 wrong 0.0 (worst in 20: 0) by room {} time 198 s (worst in 20: 200), longest still middle 4.7 worst 4.7 (-: it sinks into the hollow, the wall goes down), without room 4's standoff 4.7
normal knows  ordinary out 20/20 wrong 0.0 (worst in 20: 0) by room {} time 201 s (worst in 20: 204), longest still middle 4.7 worst 4.7 (-: it sinks into the hollow, the wall goes down), without room 4's standoff 4.7
normal knows  child    out 20/20 wrong 0.0 (worst in 20: 0) by room {} time 204 s (worst in 20: 212), longest still middle 4.7 worst 4.7 (-: it sinks into the hollow, the wall goes down), without room 4's standoff 4.7
normal tries  sure     out 40/40 wrong 12.7 (worst in 20: 17) by room {'1': 0.5, '2': 1.3, '3': 2.9, '6': 6.8, 'arms': 1.2} time 399 s (worst in 20: 473), longest still middle 8.6 worst 22.6 (4: else), without room 4's standoff 8.8
normal tries  ordinary out 40/40 wrong 15.7 (worst in 20: 24) by room {'1': 0.6, '2': 1.8, '3': 4.1, '6': 8.0, 'arms': 1.2} time 436 s (worst in 20: 563), longest still middle 8.6 worst 26.5 (4: else), without room 4's standoff 8.9
normal tries  child    out 40/40 wrong 19.6 (worst in 20: 31) by room {'1': 0.9, '2': 2.1, '3': 4.2, '6': 9.5, 'arms': 2.8} time 515 s (worst in 20: 651), longest still middle 8.6 worst 17.6 (4: else), without room 4's standoff 9.1
normal thinks sure     out 40/40 wrong 3.4 (worst in 20: 6) by room {'1': 0.1, '2': 0.2, '3': 0.7, '6': 1.2, 'arms': 1.2} time 323 s (worst in 20: 393), longest still middle 8.6 worst 14.7 (4: else), without room 4's standoff 8.8
normal thinks ordinary out 40/40 wrong 8.8 (worst in 20: 16) by room {'1': 0.3, '2': 1.0, '3': 2.0, '6': 4.2, 'arms': 1.2} time 387 s (worst in 20: 518), longest still middle 8.6 worst 15.1 (4: else), without room 4's standoff 8.9
normal thinks child    out 40/40 wrong 17.2 (worst in 20: 32) by room {'1': 0.9, '2': 1.7, '3': 3.2, '6': 8.6, 'arms': 2.8} time 502 s (worst in 20: 683), longest still middle 8.6 worst 17.6 (4: else), without room 4's standoff 9.1
easy   knows  sure     out 20/20 wrong 0.0 (worst in 20: 0) by room {} time 209 s (worst in 20: 211), longest still middle 4.7 worst 4.8 (-: it sinks into the hollow, the wall goes down), without room 4's standoff 4.8
easy   knows  ordinary out 20/20 wrong 0.0 (worst in 20: 0) by room {} time 212 s (worst in 20: 217), longest still middle 4.7 worst 4.7 (-: it sinks into the hollow, the wall goes down), without room 4's standoff 4.7
easy   knows  child    out 20/20 wrong 0.2 (worst in 20: 2) by room {'arms': 0.2} time 217 s (worst in 20: 248), longest still middle 4.7 worst 5.3 (arms: it laughs and goes home), without room 4's standoff 5.3
easy   tries  sure     out 40/40 wrong 9.9 (worst in 20: 14) by room {'1': 0.5, '2': 1.4, '3': 2.2, '6': 4.7, 'arms': 1.1} time 405 s (worst in 20: 465), longest still middle 9.4 worst 16.7 (4: else), without room 4's standoff 9.4
easy   tries  ordinary out 40/40 wrong 11.8 (worst in 20: 19) by room {'1': 0.7, '2': 1.4, '3': 3.0, '6': 5.2, 'arms': 1.5} time 435 s (worst in 20: 542), longest still middle 9.4 worst 18.8 (4: else), without room 4's standoff 9.6
easy   tries  child    out 40/40 wrong 15.7 (worst in 20: 25) by room {'1': 0.8, '2': 1.8, '3': 3.4, '6': 6.8, 'arms': 2.9} time 516 s (worst in 20: 656), longest still middle 9.4 worst 22.4 (4: else), without room 4's standoff 9.8
easy   thinks sure     out 40/40 wrong 3.0 (worst in 20: 7) by room {'1': 0.1, '2': 0.2, '3': 0.4, '6': 1.2, 'arms': 1.1} time 336 s (worst in 20: 410), longest still middle 9.4 worst 16.9 (4: else), without room 4's standoff 9.4
easy   thinks ordinary out 40/40 wrong 7.1 (worst in 20: 11) by room {'1': 0.4, '2': 0.7, '3': 1.6, '6': 2.9, 'arms': 1.5} time 403 s (worst in 20: 482), longest still middle 9.4 worst 18.4 (4: else), without room 4's standoff 9.6
easy   thinks child    out 40/40 wrong 12.8 (worst in 20: 22) by room {'1': 0.7, '2': 1.5, '3': 2.6, '6': 5.1, 'arms': 2.9} time 468 s (worst in 20: 645), longest still middle 9.4 worst 22.4 (4: else), without room 4's standoff 9.8
normal new, stood against his feet in room 4: 113 of 240
easy new, stood against his feet in room 4: 103 of 240
```
