# THE HEAD, 7-4's heart as a gray toy (ENG-W7HEAD)

World 7 is a local branch, so the work is carried here as a bundle: `git fetch reference/qa-reports/ENG-W7HEAD/w7head.bundle local-w7head`, on top of 97c33f3a0. Toy 7-89 (`?fixture=head`); page: `python3 tools/testlink/build.py --toy head`.

**Worst first**
- **Built once to the wrong rule.** I left my messages unread for 45 minutes, and the ruling (it keeps his lean for the NEXT floor) was in them. The first version was thrown away.
- **Nobody has played it with a thumb yet.** The times below are my riders' and a scripted touch.
- **It is gray.** Its body, eyes and the bars are stand-ins, drawn in code.
- **DIRECT-52 found the hole, not I:** every hop off the ledge flew over it, and with the thumb held he ran out of the open end and could never come back. My own bots only walked off.
- Seven of my planted faults first came back green: three were lines that did nothing (gone), four were weak tests (sharpened).

| What | Result | |
|---|---|---|
| His feet never leave it by themselves: asleep, setting off, over an edge, falling, landing, at a closed end; a hop from any frame | under 3 px, never aside by 10 | CHECKED, on the real engine |
| Tests | 11 of 11 | CHECKED on 0610ea9eb |
| Down all floors, Normal / Easy (s): sure of the next floor | 34 / 34 | CHECKED (riders) |
| who leans late | 40 / 43 | CHECKED (riders) |
| a first-time child | 53 to 59 / 56 to 62 | CHECKED (riders) |
| who never leans again | 62 / 66 | CHECKED (riders) |
| Asleep it is easy to land on: any hop off the ledge, one or two, thumb held or let go | on it every time (72 of 72) | CHECKED |
| The first floor is shut till it rolls (`shut: true`); from the floor a hop has him up | never out, never stuck | CHECKED |
| 170 and 190 px/s (`roll` on the row, 120 to 190): sure / late / child / never, Normal | 32 / 38 / 50 / 58 s; 30 / 36 / 47 / 56 s | CHECKED (riders) |
| Where a hop over a bar may begin: 150, 170, 190 px/s | 0.43, 0.43, 0.37 s | CHECKED |
| The built page by real touch, a running hop onto it: Normal at 190 both ways up, Easy at 170 upright | down, no wrong end, 4 of 4 bars | CHECKED |
| Other stages laid the same; draw check, both ways up; planted faults | 3264 of 3264; pass; 19 of 19 red | CHECKED on 1e9ac63ce, before the landing, the stopper and the speeds; on 0610ea9eb they run as this is written |

The numbers are in `headRoll.ts` (HEAD). A bad row throws in words (`headFaults`).

**For the level builder:** walls on the closed side of the first floor are yours to lay (a floor 50 px deep or more is a wall); the toy has one. The stopper is 420 px high, and the head pushes it out by itself.
