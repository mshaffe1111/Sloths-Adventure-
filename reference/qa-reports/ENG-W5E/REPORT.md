# ENG-W5E: 5-4's pieces, the musical web (leaf pads in a tune, silk line, far bell, bowing spider, swing onto a leaf)

**STATE:** DRAFT, 12-22. All pieces built and pushed; code head 4ccf867352d79f4552839d787f7ec7e16f86dd72. The bar is still running on it, and every
place marked @@ below is filled from its logs when it ends. The stills now in the pics folders are from earlier commits and are replaced then.
**EXACT NEXT STEP:** the bar's last stages (stills, lock, drawcheck, touched tests), then this page's proof table.

## For the level builder (read first): each piece, one row, its limits, what must never be set
Rows on a `DirectLayout` beat (`src/game/direct/lay.ts`); rules, numbers and faults in `src/game/w5Pads.ts`; worked rows to copy in
`src/game/direct/webHarness.ts`. The maker THROWS on a bad row and says why. Numbers are the rule: never change them for one level.
- **Leaf pads** `pads: [{ id: 'three', at: [{ x: 1078, y: 895, n: 0 }, { x: 1228, y: 860, n: 2 }, { x: 1378, y: 825, n: 4 }] }]`, in the order he
  WALKS them (x a leaf's middle, y its top). 2 to 6 leaves, at most 5 notes. `with: true` on a leaf opens it together with the one before
  (two at most). `n` is a rung 0 to 9 of a five-note ladder: 0 D, 1 E, 2 F#, 3 A, 4 B, 5 to 9 the same an octave up; nothing on it clashes.
  Limits: middles 88 to 176 apart across, 64 up or down; a higher leaf never has a lower note; hard bark within 90 px of the first and
  last leaf's edges and within 64 up or down (or a liana 110 to 340 away: found by itself, and the times grow to suit its swing); at most
  638 px from him at the lip to the far edge, so an upright phone shows it whole (five leaves about 108 apart, six about 88); a flag within
  900 before it over a deadly drop. Nothing else in a leaf's space or on his head there.
- **Echo** `{ id: 'answer', echo: 'call', at: [{ x, y }, ...] }`: as many leaves as its source, no notes of its own, same height order. The
  FAR leaf opens first; the song comes toward him; all stand open together at its last note.
- **Ring the bell** `ring: { line: 'doorbell', rounds: 1 }` on a group, and `silkLines: [{ id: 'doorbell', x: 790, top: 420, bottom: 795 }]` over the
  bark before it. The line's foot 80 to 128 over that bark. Shut and silent until pulled; begins at note 1 as it lets him go; 1.2 s more on
  every leaf; rung while it plays, another round follows. Never: a line so far from the lip that a calm walk misses the first leaf (throws).
- **Silk line** `silkLines: [{ x: 1250, top: 470, bottom: 880 }]`: holds 2.4 s (Easy 3.2), stretches 70, lets go straight down; a flick only lets
  go. Limits: at least 160 long, 120 px from any liana or other line, a floor within 320 under its foot. It is not in the stage's own
  lianas, so no reach check counts it. Never: as the way across.
- **Far bell**: no row. Any silk line touched or brushed rings it, at most once in 2 s, with a ripple up the web. Costs nothing.
- **The spider who bows** `bow: { x: 2050, floor: 850 }`, one a level, hard bark from 240 before it to 60 past it. Comes when he is within
  240; hangs still, bows, goes up; if he comes within 110 it goes at once.
- **Story lines** can wait `on` these moments: `pads:<id>:heard` (a round played through while he waits), `pads:<id>:crossed`, `bell`,
  `silk:<id>` (as he grabs it; a line with no id: `silk:0`, `silk:1` in the level's order), `bow`. `says: [{ x, text, story: 'Dot', on: 'bow' }]`; the maker
  refuses a moment the level's own rows do not publish (`webMomentNames`).
- **Rooms (5-9)**: `w5.web.restartRoom(box, t, player)`; a tune begins again at its first note.

**The times** (s): bud 0.6, a note every 1.35, open and still 1.2, then a 1.4 yellow fold he can still stand on; Easy the same tune, each leaf
twice as long, and the next leaf sparkles. Leaves open in the tune's order but always FOLD in walking order.

## What changed (new files, and hook lines marked ENG-W5E in the shared ones)
- `src/game/w5Pads.ts`: `PADS` :22, `padTimes` :92, `stepPads` :125, `walkFaults` (the fair walk) :163, `layPads` :217, `SILK` :288, `silkFaults` :323,
  `BELL` :346, `BOW` :361, the runner `W5Pads` (state, restart, bell, frame). `src/game/w5PadsLook.ts`: the look, one lookup `WEB_ART`.
- Hooks: `lay.ts` :328 rows, :882, :1105, :1402; `engine.ts` :1474 (silk vines), the catch, :2318 (framing), :2996 (letting go), :11712 (notes,
  moments); `w5Play.ts` :188, :271, :329, :644, :749, :861; `w5Kit.ts` :1175, :1209; `types.ts` :518 `Vine.slip`; a few lines in `w5Look.ts` (thinning),
  `w5Creatures.ts` (the hanging spider), `leafSprites.ts` (one leaf by name), `w5Lines.ts`, `dotTips.ts`, `threadFixtureStage.ts`.
- Bots: `tools/inspect/padBot.ts` (cross, swing, ring), its hook in `firsttimer.ts`; no bot plans by a silk line. Tools: `w5ebar.ts`, `w5eshoot.mjs`.
- Sound: the hum piece's own live voices (`sound.humTick`): kalimba as a leaf opens, bell as he lands, the pale bell far off. No sound files.
- The lead's asks: one key; reads with the sound off (bud, a bright thread down to the next leaf, a ring on the web at each note); the
  folding rule in the maker's words; the web dimmed; the leaf dips under him (drawing only).

## The proof, all at @@HEAD@@
@@TABLE@@

**Asked for by name:** sound off: the same crossing frame by frame with no note played, and the bots read only what a leaf looks like
(padsRow.test). No leaf he was just told to use closes under him: the slowest walker sets off as the first leaf's stillness ends and takes
0.64 s on every leaf (every bot tier is quicker), on every bark-to-bark group, both settings, real engine; planted with a short fold he is
dropped (RED). Swing onto a leaf, 60 let-gos over a whole round: Normal 21 on a leaf and 39 on bark or the low road, Easy 35 and 25; none
costs a heart. Room restart equals a fresh start for 10 s (w5Pads.test), planted RED. @@COST@@

## Pictures
`pics-pads` 5-70 (and Easy's sparkle), `pics-silkline` 5-71, `pics-web` 5-72, `pics-swingpad` 5-73, `pics-ring` 5-74, upright 390x844 and sideways 844x390
at 2x. For stills he is PLACED on a leaf or a line; the tests and bots are what play it.
**What looks rough:** @@ROUGH@@

## Owed
- **Art (ART-W5C):** padShut, padBud, padOpenA/B, padFold1/2, webPanel, silkEnd, bellPull, spiderBow1/2. Stand-ins: a small leaf, the closed orchid,
  the banana leaf, the yellow leaf, the web doily, today's silk strand, the live spider's crouch. Swap them in `WEB_ART` (w5PadsLook.ts).
- **By ear:** nobody has heard it on a phone. The notes and when they play are tested; how loud they sit under the music is not judged.
- @@OWED@@

## Found, not mine
- A body coming down beside a step's side, where two floors only MEET, sank between them and fell out of the world (toy 5-73, kid Normal 4, at
  x 1368, before I ran the moss on under the steps). A level should lay the lower floor on under a step. Cause not traced.

## Learned
- Test the whole way a feature is used: my moments fired, but the maker refused a line that waited on one (ENG-W5JOIN found it by reading).
- Reading a bar's odd counts, not just `bad 0`, found my edge fault (one landing plucking twice).
- Two pieces both able to catch him must not hand him back and forth: silk dropped him, the liana beside it caught him, round and round.

## Hours
@@HOURS@@
