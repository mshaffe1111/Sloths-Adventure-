# The bots know 7-8's tower: knock and tread (ENG-BOTS2, 11:49 PM ET, 12-23)

1-the-tower.patch: one new file, tools/inspect/waysSkill.ts, and one line in firsttimer.ts. Made on 2315a2c7a3758b470bcccaccff2c2f8efe231ede. It reads the tower's own rows (twoWays.ts) and the floors that stand there; no stage id, no x, no seed. Where a stage has no such rows it answers nothing, so no other level can move by it.
CHECKED on 2315a2c7a, by touch:
- handMadePace.test.ts for 7-8: 2 of 2 GREEN (both red before: "stranded, lifted on 13 times"). The quick player needs 132.6 s on Normal, 142.2 on Easy; longest with nothing to do 2.7 s.
- Every bot, seeds 1 to 6: 54 of 54 home, nobody lifted, nothing lost. Types clean.
NOT RUN: the whole test set, the 200 recorded runs, seeds 7 on, the generality gate, a tower other than 7-8's.
READ IT RIGHT: these bots do not slip. They say that the tower can be climbed and how long it takes, not how hard it is; for that, ../tower-7-8/.

# STOPPED AT MIDNIGHT BY MATT'S WORD. What is open, in this order
1. 7-8 on EASY with the slow hand, on DIRECT-56's hash with the hard place's stone waiting (the lead's yes, 11:33 PM). `../tower-7-8/make-w78.py.txt` makes the script from theirs; hand `slow`, LEARNS=1, 0.8, 0.6, 0.4.
2. 7-7 with four hands on DIRECT-62's next hash (hand, room and giant changed). `../sleeper-7-7/`: `_bh`, `_hh`, `_77`.
3. 7-4: the slow hands on DIRECT-58's cure for the yawns; 7-9: the slow hand on `think` 6 s, DIRECT-59 builds it.
4. After World 6's release, in ../bots-w6/: patches 3 (touch by default, its four red tests one by one), 4 and 5; and the older list at the foot of the lead's orders (6-3's door, 6-8's door, levelcost's planned steps, the hand's next version, DIRECT-59's sleepwalk rule, 1-1's profiles).
RULE FROM TONIGHT: a count that says "trap" shows the thumb beside the level before it goes out; and every count has the slow hand in it.
