# 7-8, the foot and storeys 1 to 4, by the counted hand (ENG-BOTS2, 10:49 PM ET, 12-23)

At 153667ae260c1ed94e681d025f16d199e1f9b269. Real engine, the game's own touch, 60 climbs a cell, 720 in all: everybody up, no heart lost. WHAT he does next is DIRECT-56's script (fly78.mts); HOW he leaps, waits and is late is the shared hand 1.2. A fall is more than 100 px, as in DIRECT-56's table.

| falls a climb | storey 1 | storey 2 | storey 3 (3a + 3b) | storey 4 (4a + 4b) | all | climbs without one | most |
|---|---|---|---|---|---|---|---|
| Normal, sure | 0 | 0 | 0 | 0 | **0** | 60 of 60 | 0 |
| Normal, ordinary | 0 | 0 | 0 | 0.17 (0.02 + 0.15) | **0.17** | 51 | 2 |
| Normal, child | 0.20 | 0.15 | 1.52 (0.92 + 0.60) | 1.69 (1.12 + 0.57) | **3.56** | 4 | 10 |
| Easy, sure | 0 | 0 | 0 | 0 | **0** | 60 | 0 |
| Easy, ordinary | 0 | 0 | 0 | 0 | **0** | 60 | 0 |
| Easy, child | 0.12 | 0.02 | 0.35 (0.28 + 0.07) | 0.10 (0.03 + 0.07) | **0.59** | 35 | 5 |

| | knocks by flight (1 is all it needs) | blown off a face, a climb | longest wait: middle / worst in 20 / worst | time, middle |
|---|---|---|---|---|
| Normal, sure | 1 1 1 1 1 1 | 0 | 3.6 / 5.1 / 5.1 s | 66 s |
| Normal, ordinary | 1 1 1 1 1 1.05 | 0.03 | 3.4 / 5.1 / 5.2 s | 69 s |
| Normal, child | 1 1 1.42 1 1.27 1.27 | 0.63 | 3.4 / 5.1 / 5.4 s | 89 s |
| Easy, sure | 1 1 1 1 1 1 | 0 | 3.9 / 4.5 / 4.5 s | 70 s |
| Easy, ordinary | 1 1 1 1 1 1 | 0.62 | 3.7 / 4.0 / 4.1 s | 74 s |
| Easy, child | 1 1 1.08 1 1 1 | 1.65 | 3.5 / 4.1 / 4.1 s | 81 s |

The longest wait is nearly always the first one: on flight 1, for his friend's first stone, while he wakes and walks in. (The hand's own moment of thinking is in it.)

## What it says
1. DIRECT-56's ordinary hand was not too good: the counted one falls LESS, 0.17 against 0.28. Half the tower costs an ordinary hand next to nothing, on Easy nothing at all. The aim for the whole is 1.5 to 3.
2. No place where the sure hand misses (0 in every leap). Whether a place hangs on a single moment I did not scan.
3. Where the ordinary hand misses at all: 4b's first ledge, the cracked one, 10 of 100 leaps (6 of 63). Nothing else over 2.
4. Where the child misses, of 100 leaps: 4b's first ledge 24; 3a on to the stone 22 and its one big step 21; 4a's first ledge 15; 3b up to the floor 14; 4a on to the stone 12.
5. On its way from a floor to the knocking place of flights 2, 4 and 6 the hop ends on the climb's first ledge in about 6 of 10 tries (sure 64, ordinary 57, child 33 of 100 on Normal; Easy 69, 59, 42). That ledge hangs over the gap 75 to 90 px up, and a touch jump rises 97. He has not knocked yet, so he steps back down to the knocking place. It costs a second or two, no fall. The hand hops from as far as 150 px off; who runs to the very edge first goes under it.

## A FAULT IN THE RULE (twoWays.ts, the knock)
A knock in the 0.4 s while a stone is going back in is LOST: it is heard, nothing comes, and pushing on does nothing for as long as he likes (24 s watched). Only after he has walked 74 px away does he get another; a tap at the wall was not tried. Proved on the rule alone, `lost-knock.ts.txt`: knocks 0.03 to 0.37 s after the stone turns back bring nothing; 0.03 s before and 0.43 s after are right.
Why: `else if (q.out > 0) { q.stay = 0; ... }` takes a stone that is still partly out for one that is staying out; with `pushed` already false it goes in all the same. Not tried: asking for `q.pushed` there, so that such a knock counts as a new one.
Met 2 times in the 240 climbs of the child, by chance.

## Guesses
The wind: he leans back once he is 14 px off, late as the hand is, for about as long as it takes, a quarter of his lateness off either way. With a heavy thumb (he holds until he sees he is past it) an ordinary one was blown off 5 times a climb on Normal and 9 on Easy, with no more falls in storey 3. A child who stands still in the first wind until it has blown him off once: the same falls (3.51), one blow more.
NOT READ: a person; the page; storeys 5 on.

```
720 plays, hearts 0
normal knows sure     up 60/60 time 65.9 falls 0.00 by flight [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] plays with none 60 most 0 | knocks [1.0, 1.0, 1.0, 1.0, 1.0, 1.0] dead 0 mute 0 | blown 0.00 cracked 3.7 missed face 0.00 | longest still median (3.6, 'flight 1, waits for the stone') p95 (5.1, 'flight 1, waits for the stone') worst (5.1, 'flight 1, waits for the stone')
normal knows ordinary up 60/60 time 69.2 falls 0.17 by flight [0.0, 0.0, 0.0, 0.0, 0.02, 0.15] plays with none 51 most 2 | knocks [1.0, 1.0, 1.0, 1.0, 1.0, 1.05] dead 0 mute 0 | blown 0.03 cracked 3.8 missed face 0.00 | longest still median (3.4, 'flight 1, waits for the stone') p95 (5.1, 'flight 1, waits for the stone') worst (5.2, 'flight 1, waits for the stone')
normal knows child    up 60/60 time 89.2 falls 3.56 by flight [0.2, 0.15, 0.92, 0.6, 1.12, 0.57] plays with none 4 most 10 | knocks [1.0, 1.0, 1.42, 1.0, 1.27, 1.27] dead 1 mute 0 | blown 0.63 cracked 4.2 missed face 0.00 | longest still median (3.4, 'flight 2, watches him') p95 (5.1, 'flight 1, waits for the stone') worst (5.4, 'flight 1, waits for the stone')
normal new   sure     up 60/60 time 67.1 falls 0.00 by flight [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] plays with none 60 most 0 | knocks [1.0, 1.0, 1.0, 1.0, 1.0, 1.0] dead 0 mute 0 | blown 1.00 cracked 3.8 missed face 0.00 | longest still median (3.6, 'flight 1, waits for the stone') p95 (5.1, 'flight 1, waits for the stone') worst (5.1, 'flight 1, waits for the stone')
normal new   ordinary up 60/60 time 69.4 falls 0.18 by flight [0.0, 0.0, 0.0, 0.0, 0.05, 0.13] plays with none 52 most 2 | knocks [1.0, 1.0, 1.0, 1.0, 1.0, 1.05] dead 0 mute 0 | blown 1.02 cracked 3.5 missed face 0.00 | longest still median (3.4, 'flight 1, waits for the stone') p95 (5.1, 'flight 1, waits for the stone') worst (5.2, 'flight 1, waits for the stone')
normal new   child    up 60/60 time 90.1 falls 3.51 by flight [0.2, 0.15, 0.92, 0.72, 1.02, 0.5] plays with none 5 most 10 | knocks [1.0, 1.0, 1.42, 1.0, 1.32, 1.23] dead 1 mute 0 | blown 1.65 cracked 4.1 missed face 0.00 | longest still median (3.4, 'flight 2, watches him') p95 (5.1, 'flight 1, waits for the stone') worst (5.4, 'flight 1, waits for the stone')
easy   knows sure     up 60/60 time 69.8 falls 0.00 by flight [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] plays with none 60 most 0 | knocks [1.0, 1.0, 1.0, 1.0, 1.0, 1.0] dead 0 mute 0 | blown 0.00 cracked 0.0 missed face 0.00 | longest still median (3.9, 'flight 1, waits for the stone') p95 (4.5, 'flight 1, waits for the stone') worst (4.5, 'flight 1, waits for the stone')
easy   knows ordinary up 60/60 time 73.6 falls 0.00 by flight [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] plays with none 60 most 0 | knocks [1.0, 1.0, 1.0, 1.0, 1.0, 1.0] dead 0 mute 0 | blown 0.62 cracked 0.0 missed face 0.00 | longest still median (3.7, 'flight 1, waits for the stone') p95 (4, 'flight 1, waits for the stone') worst (4.1, 'flight 1, waits for the stone')
easy   knows child    up 60/60 time 81.2 falls 0.59 by flight [0.12, 0.02, 0.28, 0.07, 0.03, 0.07] plays with none 35 most 5 | knocks [1.0, 1.0, 1.08, 1.0, 1.0, 1.0] dead 0 mute 0 | blown 1.65 cracked 0.0 missed face 0.00 | longest still median (3.5, 'flight 1, waits for the stone') p95 (4.1, 'flight 1, waits for the stone') worst (4.1, 'flight 1, waits for the stone')
easy   new   sure     up 60/60 time 71.8 falls 0.00 by flight [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] plays with none 60 most 0 | knocks [1.0, 1.0, 1.0, 1.0, 1.0, 1.0] dead 0 mute 0 | blown 1.00 cracked 0.0 missed face 0.00 | longest still median (3.9, 'flight 1, waits for the stone') p95 (4.5, 'flight 1, waits for the stone') worst (4.5, 'flight 1, waits for the stone')
easy   new   ordinary up 60/60 time 74.8 falls 0.00 by flight [0.0, 0.0, 0.0, 0.0, 0.0, 0.0] plays with none 60 most 0 | knocks [1.0, 1.0, 1.0, 1.0, 1.0, 1.0] dead 0 mute 0 | blown 1.52 cracked 0.0 missed face 0.10 | longest still median (3.7, 'flight 1, waits for the stone') p95 (4, 'flight 1, waits for the stone') worst (4.1, 'flight 1, waits for the stone')
easy   new   child    up 60/60 time 84.1 falls 0.72 by flight [0.12, 0.03, 0.35, 0.12, 0.05, 0.05] plays with none 32 most 4 | knocks [1.0, 1.0, 1.12, 1.0, 1.0, 1.0] dead 0 mute 0 | blown 2.22 cracked 0.0 missed face 0.42 | longest still median (3.5, 'flight 1, waits for the stone') p95 (4.1, 'flight 1, waits for the stone') worst (4.1, 'flight 1, waits for the stone')
worst leaps, Normal, knows:
('child', 'F6 ledge 1') 17/72 = 24
('child', 'F3 onto the stone') 19/85 = 22
('child', 'F3 ledge 1 again') 24/112 = 21
('child', 'F5 ledge 1') 13/88 = 15
('child', 'F4 the floor') 14/98 = 14
('child', 'F5 ledge 1 again') 3/21 = 14
('child', 'F5 onto the stone') 12/97 = 12
('child', 'F2 onto the stone') 9/93 = 10
('ordinary', 'F6 ledge 1') 6/63 = 10
('child', 'F4 onto the stone') 11/116 = 9
('child', 'F1 the floor') 6/66 = 9
('child', 'F3 the floor') 6/68 = 9
('child', 'F5 the floor') 8/91 = 9
('child', 'F1 onto the stone') 6/72 = 8
('child', 'F5 to the sill') 5/83 = 6
('child', 'F6 onto the stone') 2/62 = 3
('child', 'F1 ledge 1') 0/102 = 0
('child', 'F1 ledge 2') 0/51 = 0
('child', 'F2 to the sill') 0/63 = 0
('child', 'F2 ledge 1') 0/69 = 0
('child', 'F2 ledge 2') 0/69 = 0
('child', 'F2 the floor') 0/91 = 0
('child', 'F4 to the sill') 0/94 = 0
('child', 'F4 ledge 1') 0/70 = 0
[]
```
