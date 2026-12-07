# HOW 3-3 USES THE PIECES (the level builder's page; file:line on t-eng-33e, code head c758ecb8e)

**This page replaces the one in reference/qa-reports/ENG-33C/REPORT.md. NEW since it: (ENG-33D) a giant may SLEEP at its path's end
(`sleeps: true`) and ONE BODY may walk several stretches (`then: [...]`): section 1b. (ENG-33E) on an UPRIGHT screen the view leads
toward a giant he follows: section 1c, nothing to write. (ENG-33H) a story line a level lays is SEEN, and a giant's look-back is
a moment the camera shows: section 1d, nothing to write, but read its spacing rule. Everything else is as it was; line numbers moved.**

A direct level is ONE data file. Copy the shape of `src/game/direct/level32.ts`: export a `DirectLevel` (`direct/lay.ts:122`: an id and
`layouts: [{ normal, easy }]`, each a `DirectLayout`, `lay.ts:111`) and add ONE line to `direct/registry.ts:11 DIRECT_LEVELS`. A layout is
a list of `Beat`s (`lay.ts:88`); a beat carries the rows below beside its floors, dark, says and flags. `layDirect` (`lay.ts:125`) THROWS,
in words, on any row the checks refuse (`lay.ts:200-208`), so a bad number fails the build with its reason. Heights are the y of a
floor's TOP (y grows downward); x and sizes in world px; times in seconds. Pokey stands 89.1 px (`gait.ts:51`).

**The worked examples are the giant's two toy rows, `src/game/direct/gaitHarness.ts` (131 lines): read it first.** The first row
(`:47-79`) lays a giant he follows, one that walks toward him, the closing and its wall, three threads and a frog line on the giant's
beat. The second (`:90-131`, the rest-and-wake row) is 3-3's own arc with ONE body: follow, it sleeps, it gets up, follow, the closing. Every number in it is flown and
bot-proven on both settings; a number you change is yours to prove on the level.

## 1. The giant: `giants: Giant[]` on a beat (`lay.ts:69`, `:99`; the fields are `GaitDef`, `gait.ts:117`)
| Field | Unit | What it is, and the limit a check enforces (`checkGait`, `gait.ts:567`) |
|---|---|---|
| `beat` | name | The footfall beat it writes; threads and frogs with the same name move on its steps. One creature = one name on every stretch. Two giants on one name whose stretches overlap are refused (`gaitsFaults`, `gait.ts:624`); a giant and a `walkers` row on one name are refused (`lay.ts:206`). |
| `x`, `floor`, `dir` | px, y, 1 or -1 | Where its lead foot stands as the stretch starts, the floor it walks, its way. |
| `stride` | px | Its body moves this far each footfall. `4 * stride` may not be over how tall it stands (445.5 px unset: stride 111 at most). Toy: 84. |
| `far` | px | How far it walks before it marks time (feet still fall, in place). A whole number of strides or it is refused. |
| `tall` | px | Optional. Unset: 5 x Pokey, 445.5 (`gait.ts:53`). Leave it unset. |
| `from`, `to` | px | HIS stretch: it sets off when he first passes `from`; its script ends when he is past `to`. Not equal. |
| `band` | [top y, bottom y] | Optional: he is heard only with his feet in this band (a ledge over it is a safe place to watch from). |
| `firmEvery` / `prints` | count / [{x, y}] | The firm prints he is knocked back to and respawns on. Unset: every 2nd of its own prints. Toy: `firmEvery: 2`. |
| `trail` | whole strides | Prints already on the floor behind its starting stance (it walked in). The frogs' first seats. Toy: 6. |
| `normal`, `easy` | `GaitSet` (`gait.ts:79`) | One setting's numbers, next table. |
| `closing` | optional | The end of the story, section 2. |
| `sleeps` | `true`, optional | NEW. Its stretch ends in sleep: section 1b. Refused with a `closing`. |
| `then` | `GiantNext[]`, optional | NEW. The stretches this SAME body walks next: section 1b. |

`GaitSet` (toy's proven sets: `gaitHarness.ts:35 NORMAL`, `:39 EASY`):
| Field | Limit enforced | Toy Normal / Easy |
|---|---|---|
| `stepS` s between footfalls | 0.6 or more | 0.8 / 0.9 |
| `announce` s its head lifts before a stop | 0 .. `stepS` | 0.5 / 0.8 |
| `grace` s after a stop begins before it listens | above 0 | 0.5 / 1.0 |
| `tell` s its head is turned before the stamp | 0.5 or more | 0.5 / 0.8 |
| `shut` s before a stop's end the listening ends | 0 or more | 0.2 / 0.3 |
| `shadow` s a foot's shadow shows on its print before it lands | 0.6 .. `stepS` | 0.6 / 0.9 |
| `spare` misses forgiven a stretch (a rumble, the threads flash) | whole, 0 or more | 1 / 1 |
| `after` s it stands after a stamp | above 0 | 1 / 1.2 |
| `beats: [{ steps, stop, kind?, half? }]` the script, run round and round | `steps` whole, 1 or more; `stop` 0 or more s; a stop above 0 must be at least `grace + shut + 0.1` | see the file |
| `hold` s he must be still in the closing | needed with a `closing`, above 0 | 6 / 4 |

`kind`: `'sniff'` (short), `'listen'` (long), `'look'` (its head turns back along its path and the view eases out). `half: true` is the
half-step (a foot lifts and comes down on its own print: the rhythm breaks). **Easy is never harder, enforced:** Easy's `stepS`, `grace`,
`tell`, `announce`, `shut`, `shadow`, `spare` are each at least Normal's, its `hold` at most Normal's, and Easy has no half-step.

**What the level does NOT write, because the piece does it** (`pieces/gaitPiece.ts`): the camera (it asks for its own frame, `:279`;
sideways the view is eased out for its whole height all along, upright only on the look-back, the tell, the stamp and the closing),
each foot's shadow on its print, the knock-back with no heart, his respawn point (the last firm print behind its hindmost foot),
the thud, the shake, and the bots' skill (`tools/inspect/firsttimer.ts:5100 gaitWait`: every bot tier has it).

## 1b. NEW: the rest, and one body over several stretches (`gait.ts:150 sleeps`, `:153 after`; `lay.ts:78 then`, `:80 GiantNext`)
**Why:** each `giants` row used to be its own body, so one creature over three stretches was three giants on the screen, and a giant
whose stretch was over stood where it was. Now:
- **`sleeps: true`** on a stretch: when he is past its `to`, it walks on to its path's end (`x + dir * far`; a footfall every step, no
  stops, it hears nothing), lies down over 1.6 s and SLEEPS there: belly on the floor, back at 0.62 of its height (about 3 Pokeys),
  paws tucked, a slow breath (`gait.ts:63 GAIT_REST`). Asleep it is scenery: no hit box, nothing is heard, no foot falls, its beat is
  silent (threads hang still, frogs sit). He may walk along it, in front of its body and behind its near legs. Unset: it stands where
  it is when its stretch is over, as before. Matt's ruling (it lies down ONLY at the breather) is yours to keep: write `sleeps` there only.
- **`then: [{ from, to, far, normal?, easy?, sleeps?, firmEvery?, prints?, band?, closing? }]`** on a `Giant` row: the stretches the same
  body walks after its first, in order. A next stretch writes only what is its own. Where it starts is NOT written: it gets up
  where the stretch before ended, the same way, floor, stride, height and beat. `normal` / `easy` unset: the stretch before's.
  A `closing` goes on the LAST stretch only (it is how 3-3 ends: the same body breaks the wall).
- **What it does:** past stretch n's `to` the body walks to that path's end and sleeps (`sleeps`) or stands. When he passes stretch
  n+1's `from` it gets up (1.4 s; he may move, nothing is heard; if it was still lying down it gets up from as far as it had got,
  and if it had only just arrived it walks straight on) and walks stretch n+1 from the stance it lay down in, on the same one line of
  prints. One giant on the screen, every frame (`pieces/gaitPiece.ts:77 has`).
- **Refused in words** (`gaitsFaults`, `gait.ts:624`; all through the lay): stretch n's `far` is an ODD number of strides when a stretch
  follows it (**make it even**: its feet land on every second stride's place, and the next stretch's prints must fall on the same
  line); a stretch after one with a `closing`; a next stretch whose `from` is before the last one's `to` the way he travels; stretches
  of one beat that overlap; `sleeps` with a `closing`.
- **Where to put the next stretch's `from`.** Asleep, its rump is about 700 px behind its path's end (at stride 84). Put `from` BEHIND
  its rump (the toy: its path ends at x 3248, the next `from` is 2560) and it gets up as he comes up behind it: he follows it again.
  Put `from` further on and he walks along the sleeping giant first, but then he is AHEAD of it when it gets up: it walks behind
  him, a bot reaches the closing's wall before it and waits there (flown: the bots then report "stuck" at the wall). The first is proven.
- **A life lost:** asleep it stays asleep, whatever he lost. If he comes back before a later stretch's `from` (he had won no print on
  it yet), that stretch starts over: the body is asleep (or standing) where it was, and its frogs sit behind it there.
- **The toy:** `gaitHarness.ts:102 sleeper` (one row, `sleeps`, `then` two stretches, the last a closing), flown by every bot tier.

## 1c. NEW: the follow view, upright (nothing to write; `pieces/gaitPiece.ts:91-109`, asked at `:270-278`)
Behind a giant that walks the way he goes, on an upright phone, the view now LEADS TOWARD IT by itself: he stands toward the back of
the screen (0.15 to 0.38 of the way across) and the view holds his feet, its hind legs and rump, and the place its next HIND foot
comes down with its shadow, eased out to about 1.5 (cap 1.65) and eased in and out, never a snap. Sideways, and under one that walks
TOWARD him, the view is as it was. What this means for your layout:
- **It shows from behind him to about 600 px ahead of him** (at stride 84): its hind half. Its head and its front feet's prints are
  NOT in an upright follower's view (they are about 760 px ahead; that would need a pull-out of 2.2). Upright he reads a stop from
  its hind feet falling still, the frogs and the threads: keep a thread or the frog line inside that 600 px.
- **It needs him behind its hindmost foot.** Under its belly or ahead of it the view goes back to the usual one.
- **Vertical room is unchanged:** the view still frames its whole height (section 8, "Room").

## 1d. NEW (ENG-33H): what the level SAYS is seen (`says` on a beat, `lay.ts:85 Say`; `dotGuide.ts:103 laid`)
A `says` row with `story: 'Dot' | 'Pokey'` is the level's own words for that place. The engine now hands it to the guide marked as
LAID (`engine.ts:3441`), and the guide sees that it is shown, on every help setting, whatever card is up. Nothing new to write. The
rules it follows, so you can place lines that land where you mean them:
- **It comes up at once if no card is up; otherwise when the card up has had its reading time** (not the three times that an
  untapped card stays). Reading time is 1.5 s + 0.5 s a word, at least 4 s (`dotGuide.ts:220 readMs`); a card that carries the
  "Tap here when you've read it" hint counts those words too (about 4 s more). A warning or the locked-exit line is never cut.
- **Two laid one after the other are said one after the other:** the second comes up when the first has had its reading time, plus
  a breath (0.6 s). So the second line is on the card 8 to 12 s after the first (12 when the first carries the tap hint). At a run
  he covers about 200 px a second: **leave him the walk.** A 10-word line then another needs 1,600 to 2,400 px of quiet floor
  after the first one's x before anything ends the stage or starts a new moment, or the second is read at a standstill or not at
  all. (Measured on the says row, the real page: said 0.4 s apart; on the card 7.8 s apart on Tips, 11.7 s on Skip tips.)
- **It waits up to 60 s** for its turn (as the level's teach line does), behind a warning, a lesson or a moment the camera shows.
- **The level's own teach line still goes first** when both wait; a laid story line goes before the game's asides and reminders.
- **A giant's look-back, its head turned to him and its stamp are moments the camera shows** (`pieces/gaitPiece.ts:268`,
  `stagePiece.types.ts:78 PieceHost.show`): no story card comes up over one, a story card that is up steps out and comes back
  after, and a line laid in one is said as it ends. Do not lay a story line where a look-back is the point: it will follow it.
- **The toy:** `gaitHarness.ts SAYS_LEVEL` (the rest row with a teach line and two story lines in its closing), played by
  `storySeen.test.ts` headless and by `node tools/engine/sayspage.mjs <a free stage id> toy` on the real page.

## 2. The wall its last stamp breaks: `closing` on a `Giant` row (`lay.ts:71`, laid at `:182-186`)
`closing: { sniff, steps, out, wall: { x0, x1, top } }`. The giant runs its `beats` ONCE, stands; he holds still `hold` s (a move only
starts the count again, nothing is taken); it sniffs `sniff` s (above 0), walks `steps` footfalls (whole, 1 or more) and the LAST is the
stamp that breaks the wall; it walks `out` more (whole, 0 or more) and is gone. The lay builds the wall itself: a solid block from
`top` down to the giant's floor between `x0` and `x1` (`style: 'moss_stone'`; a stand-in drawn by `gaitDraw.ts:315 drawWall` until the
painted mud wall lands). On the stamp it is `broken` for good (`gaitPiece.ts:229`): a respawn never rebuilds it. Put the exit past it.
- **Not checked by the lay, so match the toy** (`gaitHarness.ts:28`, `:59-63`): make its beats' footfalls add up to `far` (toy: beats
  `[{ steps: 2, stop: 0 }]`, `far` 2 strides), so it stands at `x + dir * far`; then put `wall.x0` at
  `x + dir * (far + closing.steps * stride)`: the last footfall lands at the wall. Toy: `steps: 4`, `out: 6`, `sniff: 1.6`, the wall
  56 px thick and 420 px tall (over any jump).
  REPORTED from the code; the toy's closing is CHECKED (gaitRow.test "the closing's last footfall is the beat's stamp (weight 2) at the wall").

## 3. The frog line in its prints: `frogLines` on a beat (`lay.ts:106`; `FrogLine`, `frogLine.ts:19`)
`{ beat, prints: [{ x, y }], slots: number[], from?, scatter?: { on: { past: x }, pool: { x, y }, stay? } }`. Scenery: no hit box.
- `beat`: the giant's beat name. `prints`: the seats, and they must BE the giant's prints: build them as the toy does,
  `usedPrints({ x, dir, stride, far }, backPx).map((x) => ({ x, y: floor }))` (`gait.ts:318`; toy `gaitHarness.ts:51`), `backPx` no more
  than `(9 + trail) * stride` at the toy's stride and height (its body's own prints are 9 strides back; the toy: trail 6, 15 strides).
  `seatFaults` (`gaitDraw.ts:40`, run by `lay.ts:207`) refuses, in words: a seat that is not one of its prints or not on its floor; a seat
  further back than the floor it has marked (its body's prints plus `trail`: give it a longer `trail`); seats out of order or one skipped
  (each is exactly 2 strides after the last, the way it walks).
- `slots`: each frog's place, in prints behind the giant's NEWEST print. Whole numbers, no two the same, and each at least
  `rearPrints + 1` (`gaitDraw.ts:33`): **5 or more** at the toy's stride and height, so no frog sits under its hind feet. A number left
  out is a print left empty: Pokey's place ("a frog ahead, a frog behind"; toy `slots: [5, 7]`, the 6th his).
- `from`: the index in `prints` of the print it stands on at the start: `prints.indexOf(x - dir * stride)` (toy `:54`). Every frog needs
  a print: `from - (largest slot)` is 0 or more (`checkFrogLine`, `frogLine.ts:193`).
- `scatter`: `on: { past: x }` sends the line to `pool` when the giant's landing reaches x; `stay` frogs (0 .. the count) keep the line.
  `on: 'cue'` exists but NO piece in the game sends that cue today: do not use it.
- What they do by themselves: one hop for each NEW print, freeze in its stop, a bounce on a stamp, and the line is back on its first
  seats only when the giant itself starts over.
- NEW, one body: ONE line may run all of a body's stretches. Its seats are the body's one line of prints: `far` in `usedPrints` is the
  SUM of the stretches' `far` (toy `gaitHarness.ts:117`), `x` the first stretch's. The frogs follow it to its bed, sit behind it as it
  sleeps and go on with it. A later stretch that starts over has them behind where it sleeps (`pieces/frogLinePiece.ts:81`).

## 4. The glowworm thread: `threads` on a beat (`lay.ts:101`; `Thread`, `thread.ts:23`) and `fuses` (`lay.ts:102`; `Fuse`, `thread.ts:57`)
`{ x, top, bottom, look: 'dark' | 'lit' | 'gold', knots?, hang?, climb?, beat?, fuse?, to?, needsLight? }`
- `top`: where his climb tops out (the ledge it hangs beside); `bottom`: its tail's end. `bottom - top` is 40 px or more (enforced).
- `beat: { foot: '<the giant's beat name>' }`: it swings on every footfall, harder on a stamp, flashes on a spared miss, and hangs dead
  still in a stop (at rest 0.6 s after the giant stops). Or `beat: { clock: '<id>' }` with that clock in `DirectLayout.clocks`
  (`lay.ts:118`; a clock the layout does not have is refused). Unset: it hangs still. The swing is drawn only: a climb's line never moves.
- `climb: true`: it IS a climbing vine (his usual climb; the lay adds the vine). `knots`: drawn hand-holds.
- A fuse: `fuses: [{ id, x, y, speed, easy?, on }]`. `speed` px/s above 0; `easy` 1 or more (Easy lights sooner, never later);
  `on: 'start'`, or `{ near: px }` (he comes that near its point), or `{ near, still: s }` (he holds still that long near it). `'cue'`
  has no sender in the game today: do not use it. A thread names its fuse with `fuse: '<id>'` (a name with no fuse is refused) and turns
  `to` ('lit' unset, or 'gold') as the light passes. `needsLight: true` (only a `dark`, `climb` thread on a fuse; else refused): he
  cannot take it until the light has reached all of it; the bots wait behind the light (`firsttimer.ts:287 THREAD_SKILL`).
- A lit thread is a light in the dark: 96 px round its middle and each end (`thread.ts:83`). REPORTED from the code.
- Toy: three lit threads on the giant's beat, `gaitHarness.ts:72`; every look, a climb, a fuse and `needsLight`: `threadFixtureStage.ts:51-74`.

## 5. The amber eye pair: `eyes` on a beat (`lay.ts:104`; `EyePair`, `eyes.ts:16`)
`{ x, y, w?, depth?, pose?: 'open' | 'half' | 'shut', every?, offset?, appear?, leave?: { near, dx, dy?, secs? } }`. Scenery far back:
no hit box, and NO check in the lay, so these are yours to look at. Unset it is 24 px wide and scrolls at half his ground's speed
(`eyes.ts:38`), so on screen it drifts up to a quarter of a screen either side of `x`: lay it over open DARK backdrop that wide (the
picture's dark patch shows as a rim on a lit wall). `every` s between blinks (3.4 unset, 0 never); `appear`: not there until he is
within this many px, then it opens; `leave`: within `near` px it narrows and slides `dx`, `dy` px away and is gone.
Toy: `threadFixtureStage.ts:56` (half shut, blinking) and `:75` (opens as he comes, slides away).

## 6. A walker with no body: `walkers` on a beat (`lay.ts:108`; `BeatScript`, `beatScript.ts:15`)
For a beat that is heard and not seen ("far off, something shifts its weight": the threads swing once). `{ beat, prints: number[],
from?, every, easy?, moves: [{ steps: n } | { stop: s } | { stamp: true } | { half: true } | { rumble: true }], loop? }`. `every` above 0;
`easy` 1 or more; its moves may not walk off the end of `prints` (`checkBeatScript`, `beatScript.ts:47`). Its `beat` name must NOT be a
giant's: one writer a beat. Toy: `threadFixtureStage.ts:103`.

## 7. The toy rows (what "proven" looks like; none is a stage of the game)
| Row | What is on it | Tests | See it |
|---|---|---|---|
| 3-94 the giant | follow, under, closing + wall, 3 threads and 2 frogs on its beat | `src/game/gaitRow.test.ts`, `gaitFlight.test.ts`, `gaitCamera.test.ts`, `gaitDraw.test.ts`, `gait.test.ts`, `tools/inspect/gaitBots.test.ts` | stills `reference/qa-reports/ENG-33B/stills/`; shoot again: `node tools/engine/gaitshoot.mjs <out dir> <slot> [normal\|easy]` (the slot is a stage id that is NOT a direct level: 3-3 today, another once 3-3 is listed) |
| 3-94 the rest-and-wake row (the same id, the second level in the file: `REST_LEVEL`) | ONE body: follow, sleep, get up, follow, closing + wall; 2 threads; one frog line over both stretches | `src/game/gaitRest.test.ts`, `gait.test.ts`, `tools/inspect/gaitBots.test.ts` | stills `reference/qa-reports/ENG-33D/stills/`; shoot again: `node tools/engine/gaitshoot.mjs <out dir> <slot> normal 5197 rest` |
| 3-95 the frog line | a bodiless walker, 4 frogs, the scatter | `src/game/frogLine.test.ts` | DEV page `?fixture=frogs`; `node tools/engine/frogshoot.mjs <out dir>` |
| 3-96 thread + eyes | every look, a climb, a fuse, `needsLight`, two eye pairs | `src/game/thread.test.ts`, `eyes.test.ts` | DEV page `?fixture=thread`; `node tools/engine/threadshoot.mjs <out dir>` |

## 8. Yours to prove on the level (no lay check covers these)
- **Its pace against his.** The toy's giant gains 84 px a footfall (105 px/s Normal, 93 Easy) and every bot tier follows it with no
  miss and no foot on him. A different `stride` or `stepS` has not been flown: run the bots on the level.
- **Room.** It is 445 px tall and about 700 px long; the toy's floor is at y 770 in a world 1400 high. The view never looks past the
  world's top, so a low roof or a short world cuts its back off upright. Upright, as it walks he sees its legs and belly, not its head
  (33B's "rough, named"): he reads the stop from the footfalls, the frogs and the threads, so give every stretch a thread or the frogs.
- **Where he is in the line.** A frog 5 prints back is about 840 px behind its newest print at stride 84: with `slots: [5, 7]` his
  place (6) is two upright screens behind its head.
- **The eye pair's backdrop** (section 5) and **the wall's place** (section 2).
- The giant's body, head, prints, shadow, wall and rubble are code stand-ins until the painted giant lands: not the level's to fix.
- **After a sleep** (section 1b): where the next stretch's `from` stands against the sleeping body decides whether he follows it again or
  runs ahead of it. Fly the bots across your breather.
- When 3-3 becomes a direct level its own lock entry moves (it is 3-3's old rolled layout today): expected, name it; no other stage may.
