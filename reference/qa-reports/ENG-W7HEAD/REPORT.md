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

# TWO HEADS, ONE SLOTH (Matt's pick for 7-4; toys 7-41 the ride with both, 7-42 the hard place alone)

`git fetch reference/qa-reports/ENG-W7HEAD/w7heads2.bundle local-w7head` (ef166d2f149801808815345a57474488bda295b2, on version 2 of World 7's one base; it holds the sentries' last commit too). Pictures: `two-heads-sideways.webp`, `two-heads-upright.webp`, gray.

**Worst first**
- **No person has played it yet.** Programs have, and a script with real touches on the built page (both ways up). How a real child takes to it is not known.
- **I cannot hear.** The two snores (one low, one higher with a whistle) and the rumble in threes are written, not listened to.
- *(Most hands lost the second one at the first wall in the first version, ef166d2f1. That is cured: see NOBODY IS LEFT FOR GOOD below.)*
- *(The painted heads are in since d77d36dc9: `painted-sideways.webp`, `painted-upright.webp`.)*
- Both beds and the face are gray and code-drawn, and nobody has been asked to paint them.

**The face, "both at the same time" (40 made-up hands each, Normal; how often it yawns before it opens; no heart lost by it)**

| An eye stays open | near and far bed: sure / ordinary / child | both beds as far: sure / ordinary / child |
|---|---|---|
| 1.4 s (SCOUT-W7's sum) | 0 / 1.4 / 3.8 | 0 / 2.1 / 4.7 |
| 1.8 s | 0 / 1.1 / 3.1 | 0 / 1.6 / 4.4 |
| **2.2 s (built)** | **0 / 0.9 / 2.5** | 0 / 0.9 / 3.3 |

So near-and-far STAYS: it is the easier one, not the harder, because whoever sends the far one first gets time back. Easy 3.8 s; every miss makes it 0.5 s longer.

**What differs from SCOUT-W7's page, by my hand**
- On a landing a head goes to a bed only by a word he gave it on the floor above. With none it lies down beside the middle, on its own bed's side. (On the page it kept its way there too; then both could find their beds with nobody having changed over.)
- A sleeper that lies BEHIND the one that bumps it (at the wall) rolls round it during the breath, and then goes first, as the page says.

| The lead's rules | |
|---|---|
| He can ride either: a hop with the thumb toward the other, up to 210 px; it is no word to the one he leaves | CHECKED |
| The one he leaves rolls on the way he last leaned it, floor after floor, his word kept for the next floor | CHECKED |
| A bump: both wait a breath, he stays on, both go to the open end, the sleeper first | CHECKED |
| At a wall it stops, shuts its eyes, snores till he comes; on it, his lean is for THIS floor | CHECKED |
| Never one on or in the other, never out of its floor; it waits at the edge till there is room | CHECKED, every frame of 2,000 random hands |
| Never lost: a vine under every opening, a wall at every closed end, checked as the level is laid | CHECKED |
| Easy: the empty one waits at the edge of each floor till he is on that floor or below | CHECKED |
| Out of the picture: a round window at that edge and height, its eyes open or shut. (It was drawn too small and in the wrong place whenever the view had zoomed out; found in my own pictures, cured, and the same in 7-5 window for the friends) | CHECKED |
| A fall between two that roll: a heart on Normal, none on Easy, and he stands on the floor | CHECKED |
| Put back at a flag: both sleep on his floor; a shut landing is whole again | CHECKED |
| **2,000 random hands,** 20 s each, put back now and then: both heads can always still be brought down | CHECKED, 2,000 of 2,000 (`npx tsx tools/inspect/headsPlay.ts --hands 1-2000`) |
| 23 tests; 25 planted faults, all red | CHECKED |
| Lock (3264 of 3264) and draw check (7-41, 7-42, 7-94, 7-95) on e1648f017 | CHECKED, clean |

**To lay two:** on the head's row `second: { k, at }`, `homes`, `hollow`; on a floor `roll`, `land: { beds: [round, three-cornered], rest, eyes }`. Moments: `heads:heard`, `heads:wrong`, `heads:met`, `heads:one` (three seconds on a landing with only one), `heads:missed` (the face has yawned twice), `heads:open:<n>`. For the bodies: `HeadPiece.takeHead(n)`; to draw one: `drawHead(g, x, y, turn, open, look, press, oh, n)` in `headArt.ts`.

## NOBODY IS LEFT FOR GOOD (the lead's order of 7:49 PM, SCOUT-W7's and DIRECT-58's find)

e1648f017d2316ad0db44370c95785324b45fff6, same bundle. Picture: `nobody-left.webp`. On 7-4's own floors 1 to 13 (`npx tsx tools/inspect/headsPlay.ts --losing`), Normal, 40 made-up hands each:

| | before: past the first wall with both / at the landing with both / fetching | after | after, with floor 7's closed end at 100 px |
|---|---|---|---|
| sure | 0 % / 0 % / 41 s | 100 % / 100 % / none lost | 100 % / 100 % |
| ordinary | 28 % / 5 % / 47 s | **93 % / 73 % / 4.6 s** | 100 % / 78 % / 6.1 s |
| child | 55 % / 25 % / 50 s | **85 % / 65 % / 4.3 s** | 90 % / 78 % / 4.2 s |

Asked for: ordinary 50 %, sure 90 %, child 33 %, fetching under 8 s. The longest fetching of all 400 plays: 18 s (Easy, a child).

**Four rules, all shown, none told:** 1. Where its friend sleeps the head he rides stops and LOOKS at him for a breath; a lean now is for THIS floor. No lean: on its way. 2. One BEHIND him goes after him by the open ends; only one that runs AHEAD can meet a wall. 3. One he leaves asleep wakes when he is a floor below, comes to the edge right over him, stands there with its eyes open and calls. On a landing it does not come down by itself: he hops off, climbs the one vine, hops on, and it goes. 4. A floor may say how near its closed end stands (`shut: 90 to 180`): at 100 px whoever comes down lands against the sleeper, and that is a bump.

**What I would watch:** whether it is now too easy to keep them both. The walls still ask, but forgetting costs 5 s, not 45. And again: no child has played it, and I cannot hear the call.
CHECKED: 25 tests, 2,000 of 2,000 random hands, pictures both ways up. Lock 3264 of 3264 and draw check PASS on e1648f017. 11 planted faults for the new rules, all red.

**Newest: 8025c2c77ceba5889d8705c179538e165b69dfb4.** No round window before he has come to the heads; sideways it keeps out of the corners where the buttons are; once both heads are taken the view is no longer this piece's. The face counted again with the new rules, Normal, 40 hands: sure 0, ordinary 0.8, child 2.5 yawns. By real touch on the built page (`tools/testlink/headsplay.mjs`), Normal, upright and sideways: both down in 55 s, CHECKED.

## Painted, and the sounds by numbers (d77d36dc95dae66a018392e7dfd89df0c21f4654)

Pictures: `painted-sideways.webp`, `painted-upright.webp`. ART-W6's heads, every part straight out of one picture (357 KB); my gray ones show only until it is in. Sorry after a bump, glad as it lies down in its bed. **Still gray and drawn by code: the beds, the face between them, the lamps, the bars, the stone that opens.** They need ART-W6 before Matt sees them.

**THE SOUNDS. NOBODY HAS HEARD THEM.** Rendered by the game's own code (`tools/audio/headSounds.mjs`, which also writes .wav files to listen to). A plain effect of the game is about -18 dB over its loudest 0.4 s; a phone's speaker has next to nothing under 500 Hz.

| | loudest 0.4 s, near / far | of it over 500 Hz |
|---|---|---|
| the round one's snore | -21.0 / -35.5 dB | 57 % (first version: 3 %, and as loud far as near) |
| the three-cornered one's | -24.9 / -39.7 dB | 80 % |
| the call from the edge | -17.9 (round), -17.7 / -27.5 dB | 42 %, 64 % |

**By real touch on the built page:** Normal and Easy, the hard place upright, the ride sideways by a player who always leans AWAY from the sleeper: all down.
**One thing that finding shows:** he who forgets his friend is QUICKER: 42 s against 55 for the ride. Each bump costs two breaths, fetching costs 5 s once. If that bothers: after the first meeting a bump could cost one second instead of two. Not done; the lead's to say.

Lock 3264 of 3264 and draw check PASS (7-41, 7-42, 7-94, 7-95, both ways up) on d77d36dc9, CHECKED 8:28 PM.

## Fetching is never the slower way (the lead's order of 8:32 PM), and the floor under the hole (DIRECT-58): 5e1bfbb16877e4bace9692ca9060a1540ca7ced8

**Worst first: on Easy the ordinary hand is only level, not quicker, by the mean** (58.0 against 58.0 s); by the middle play it is 1.4 s quicker. From the meeting to the open landing, 500 made-up plays each (`npx tsx tools/inspect/headsPlay.ts --fetch 500`):

| middle / mean, s | brings his friend | leaves him behind |
|---|---|---|
| Normal, sure | 54.9 / 54.9 | 59.1 / 59.1 |
| Normal, ordinary | 56.7 / 55.4 | 58.2 / 56.7 |
| Easy, sure | 55.9 / 55.9 | 61.1 / 61.1 |
| Easy, ordinary | 57.9 / 58.0 | 59.3 / 58.0 |

The means of the ordinary hand are good to about 0.55 s either way.

**What does it:** 1. A bump after the first costs one second. 2. Once they know each other a lean toward the sleeper is enough: he wakes where he lies, no rolling over. Away from him the head still looks a whole breath. 3. Without its friend the head he rides goes at 0.4 of its pace and looks sorry (not on a landing). **The third is new and mine; one second a bump alone was not enough. The lead should say if it feels like a punishment.**
**Down through a landing's hole, with no word from him,** a head goes for the open end (DIRECT-58's line). A lean on the way to the hole counts, the way it is already looking too.
The z is drawn in the game's own font.

CHECKED: 29 tests, 2,000 of 2,000 random hands, 12 planted faults all red, lock 3264 of 3264. Draw check: see the lead's message.

## The beds, the great face and all that stands round the heads, painted: 8113bcb0b9525704d57ad5f4e542453622112f99

Pictures: `great-face-upright.webp`, `great-face-sideways.webp`. ART-W6's `round.webp` (28 parts, 158 KB) is `src/assets/w7/headround.webp`, drawn by the new `headRoundArt.ts`; the gray ones show only until it is in. 28 catalog rows, w7.json emitted.
Three things of mine in it: the great eyes follow Pokey; the three-cornered head rocks to rest, a corner down in its bed and on its flat side on a floor; a bar whose floor above has ended hangs from a small block on the wall, not from nothing.
**Worst first:** pictures only on the gray wall, not in 7-4. The lamps hang from short hooks; on the gray they seem to float. Not seen on a phone.
CHECKED: 30 tests of the heads, the art tests, artcheck. Lock and draw check: see the lead's message.

**The four sounds to listen to:** `four-sounds.html` (snore near, snore far, the call, 7-3's sigh), one file, works from a phone. TRIED: all four play when tapped, in a browser here. Nobody has heard them. Lock 3264 of 3264 and draw check PASS on 8113bcb0b.

## DIRECT-58's own changes after READ-1, checked for them (89f574a20, 10:33 PM): `check-58/`

2,000 of 2,000 random hands; fetching at or under forgetting (Easy ordinary's mean 0.1 s over, within its own error). **One real fault found and a cure tried:** a head that asks for a word, and that he then leaves for the other on the same floor, asked for ever (floor 4, while he rode down to 13). `cure.patch.txt`, two lines: left, it sleeps like any other, and follows. DIRECT-58 lays it in; both files are theirs till their hash.
