# 7-9's halls 3 and 6 for the three hands (ENG-BOTS2, 8:27 PM ET, 12-23)

On DIRECT-59's hash to play, a633b3d438d947265b8347c59468905f351b8b44 (their bundle on fa69c7ebd6). Real engine, the game's own touch, 200 goes a hand. Nothing here costs a heart; what it can cost is a wrong ride, a fall through a hole, and time.

| hall | who | rides (needed) | worst in 20 | falls through a hole | out in, middle | worst in 20 | longest stand |
|---|---|---|---|---|---|---|---|
| 3 | any hand, knowing it or new, Normal and Easy | 1 (1) | 1 | 0 | 8 s | 8 to 9 s | 1.7 s, new up to 2.6 |
| 6 Normal | knows it: sure / ordinary / child | 5 / 5 / 5 (5) | 5 | 0.06 / 0.14 / 0.21 | 21 / 22 / 23 s | 23 / 25 / 28 s | 2.3 s |
| 6 Normal | new: sure / ordinary / child | 7.8 / 8.2 / 8.7 (5) | 11 / 11 / 15 | 0.04 / 0.15 / 0.57 | 35 / 41 / 44 s | 55 / 61 / 81 s | 3.5 s; 9.8 s at the dead spot |
| 6 Easy | new: sure / ordinary / child | 7.6 / 7.9 / 8.4 (5) | 11 / 11 / 15 | 0.05 / 0.13 / 0.52 | 35 / 40 / 41 s | 54 / 59 / 79 s | the same |

Everybody got out, all 4,800 goes, no heart lost.
GUESSES in "new": he picks any piece he can walk to; remembers what took him nowhere 100 / 80 / 50 in 100; follows the finger that stirs 95 / 75 / 50 in 100.

## A fault: 4 px where it never goes
He stops 65, 66, 67 or 68 px in from the end of a piece that the three come from, thumb off: it never goes (watched 14 s; the scan went 50 to 90 px, by single px). Three fingers stay up. The second sentry stops 2 to 6 px short of the piece (the three at 54, 20 and 121; the piece begins at 22).
Seen on the first piece by the door in halls 4, 6, 7 and 8, Normal (6 on Easy too), and in play on other pieces of hall 6. Hall 3 has none.
Why: goRound in hall.ts counts how many fit behind him with (room - 1) / 32, but each stops up to 4 px short of his place, so the second of two can stand outside.
Tried on a scratch copy: (room - 5) there. No dead spot left in halls 3, 4, 6, 7, 8. Then hall.test.ts 6 goes red at 68 px, because it works out the same number with - 1 itself; 38 of 39 green.

```
hall 3 easy knows sure     rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 8), longest stand 1.7 s (worst in 20: 1.7); not out in 150 s 0 of 200, hearts 0
hall 3 easy knows ordinary rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 8), longest stand 1.6 s (worst in 20: 1.7); not out in 150 s 0 of 200, hearts 0
hall 3 easy knows child    rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 9), longest stand 1.6 s (worst in 20: 1.7); not out in 150 s 0 of 200, hearts 0
hall 3 normal knows sure     rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 8), longest stand 1.7 s (worst in 20: 1.7); not out in 150 s 0 of 200, hearts 0
hall 3 normal knows ordinary rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 8), longest stand 1.6 s (worst in 20: 1.7); not out in 150 s 0 of 200, hearts 0
hall 3 normal knows child    rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 9), longest stand 1.6 s (worst in 20: 1.7); not out in 150 s 0 of 200, hearts 0
hall 3 easy new   sure     rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 8), longest stand 1.7 s (worst in 20: 2.6); not out in 150 s 0 of 200, hearts 0
hall 3 easy new   ordinary rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 8), longest stand 1.6 s (worst in 20: 2.4); not out in 150 s 0 of 200, hearts 0
hall 3 easy new   child    rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 9), longest stand 1.6 s (worst in 20: 2.4); not out in 150 s 0 of 200, hearts 0
hall 3 normal new   sure     rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 8), longest stand 1.7 s (worst in 20: 2.6); not out in 150 s 0 of 200, hearts 0
hall 3 normal new   ordinary rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 8), longest stand 1.6 s (worst in 20: 2.4); not out in 150 s 0 of 200, hearts 0
hall 3 normal new   child    rides 1.0 (needs 1; worst in 20 1), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.00, hops 0.00; out in 8 s (worst in 20: 9), longest stand 1.6 s (worst in 20: 2.4); not out in 150 s 0 of 200, hearts 0
hall 6 easy knows sure     rides 5.0 (needs 5; worst in 20 5), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.03, hops 0.00; out in 21 s (worst in 20: 22), longest stand 2.3 s (worst in 20: 2.3); not out in 150 s 0 of 200, hearts 0
hall 6 easy knows ordinary rides 5.0 (needs 5; worst in 20 5), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.15, hops 0.00; out in 22 s (worst in 20: 27), longest stand 2.3 s (worst in 20: 2.4); not out in 150 s 0 of 200, hearts 0
hall 6 easy knows child    rides 5.0 (needs 5; worst in 20 5), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.22, hops 0.00; out in 23 s (worst in 20: 28), longest stand 2.3 s (worst in 20: 2.4); not out in 150 s 0 of 200, hearts 0
hall 6 normal knows sure     rides 5.0 (needs 5; worst in 20 5), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.06, hops 0.01; out in 21 s (worst in 20: 23), longest stand 2.3 s (worst in 20: 2.3); not out in 150 s 0 of 200, hearts 0
hall 6 normal knows ordinary rides 5.0 (needs 5; worst in 20 5), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.14, hops 0.02; out in 22 s (worst in 20: 25), longest stand 2.3 s (worst in 20: 2.4); not out in 150 s 0 of 200, hearts 0
hall 6 normal knows child    rides 5.0 (needs 5; worst in 20 5), rides on a piece he did not mean 0.00, closed on air 0.00, through a hole 0.21, hops 0.01; out in 23 s (worst in 20: 28), longest stand 2.3 s (worst in 20: 2.4); not out in 150 s 0 of 200, hearts 0
hall 6 easy new   sure     rides 7.6 (needs 5; worst in 20 11), rides on a piece he did not mean 0.01, closed on air 0.00, through a hole 0.05, hops 0.15; out in 35 s (worst in 20: 54), longest stand 3.5 s (worst in 20: 9.8); not out in 150 s 0 of 200, hearts 0
hall 6 easy new   ordinary rides 7.9 (needs 5; worst in 20 11), rides on a piece he did not mean 0.04, closed on air 0.00, through a hole 0.13, hops 0.08; out in 40 s (worst in 20: 59), longest stand 3.5 s (worst in 20: 3.7); not out in 150 s 0 of 200, hearts 0
hall 6 easy new   child    rides 8.4 (needs 5; worst in 20 15), rides on a piece he did not mean 0.12, closed on air 0.00, through a hole 0.52, hops 0.04; out in 41 s (worst in 20: 79), longest stand 3.5 s (worst in 20: 3.7); not out in 150 s 0 of 200, hearts 0
hall 6 normal new   sure     rides 7.8 (needs 5; worst in 20 11), rides on a piece he did not mean 0.01, closed on air 0.00, through a hole 0.04, hops 0.14; out in 35 s (worst in 20: 55), longest stand 3.5 s (worst in 20: 9.8); not out in 150 s 0 of 200, hearts 0
hall 6 normal new   ordinary rides 8.2 (needs 5; worst in 20 11), rides on a piece he did not mean 0.05, closed on air 0.00, through a hole 0.15, hops 0.09; out in 41 s (worst in 20: 61), longest stand 3.5 s (worst in 20: 3.7); not out in 150 s 0 of 200, hearts 0
hall 6 normal new   child    rides 8.7 (needs 5; worst in 20 15), rides on a piece he did not mean 0.12, closed on air 0.00, through a hole 0.57, hops 0.07; out in 44 s (worst in 20: 81), longest stand 3.5 s (worst in 20: 3.7); not out in 150 s 0 of 200, hearts 0
```
