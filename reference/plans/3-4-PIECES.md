# 3-4 "the humming glowworms": its pieces (the lead, 10:21 AM ET Mon 12-07)

The level: the board's mix (origin/t-board-34 reference/design/v2/3-4.md s6), Matt's pick 12-04: P3's spine (tempo = his creep),
P1's pitch-is-height and the fall home, P2's Dot in the light; the tune is PLAYED, NOT NAMED (Matt). Every new Dot/Pokey line: Matt's
word, at level time. Painted art (hum thread, lit cap, drip, listening ledge, the fall-home backdrop): Hugging Face first, which needs
Matt's words "add the Hugging Face rule" (asked Sun 5:03 PM; not given). Engine pieces are built with stand-ins until then.

Survey (in-session, 10:21 AM, on origin/release-0.10.7; REPORTED with file:line): no hum/note/phrase code exists. PARTLY there:
thread.ts (dark/lit/gold looks, knots, climb; fuse lighting), drum.ts DrumSchedule (hits on the audio clock when a stage has a tempo),
podfall.ts (pods on a stage beat), tempo.ts layTempo (lianas on the bar), ride.ts beat pads, loops.ts/adaptive.ts (stems by MusicState).
A direct level (lay.ts) cannot place a tempo, lianas, pods or beat pads today.

## THE RULING: ONE CLOCK (the lead, 10:21 AM)
The stage's tempo (game time, its bar and its ONE) is the only clock. A PHRASE is a span of bars on that clock, never a clock of its
own: it starts on the first ONE after he steps off a listening ledge; on a respawn he is back at that ledge and the phrase starts
again on the next ONE. Notes are judged against the stage beat; lianas stay on the bar; lit caps are on the stage bar (never re-aligned
at a respawn, so tempoFaults' rule against breathing pads on a tempo stage holds). Nothing drifts because nothing else ticks.

## The jobs (engine line, Fable 5.2 high; base 06e936dac, the 0.10.7 code; one branch each)
- ENG-34A THE BEAT IN A DIRECT LEVEL (S-M): DirectLayout gets a tempo; lay.ts rows (with checks, lay.ts's style) for lianas on the
  bar, drips (pods) on a beat, lit caps on the bar; the phrase start/restart at a listening ledge on the next ONE (respawn included).
  Bot skills: the existing liana/pod/pad skills proven on these rows. Brief briefs-1207/eng-34a.txt.
- ENG-34B THE HUM THREAD (M): touched, grabbed or crept past, judged true/soft against the stage beat; bead, ring, gold state; a
  knot climbed one per beat (climbSpeed); the score preview on a still ledge in phrase order, re-armed per phrase; and its bot skill
  (set off on ONE, a steady creep plays the phrase). Owns the thread rows in lay.ts. Brief briefs-1207/eng-34b.txt.
- NEXT (after A's contract lands): ENG-34C note voices on game time (a note per thread, a bell voice, a piece's route to the audio
  clock, scheduled to the beat) + band layers per clean phrase (a MusicState field; the stems are music work, offline); ENG-34D the
  exit replay along the path + the per-phrase tally on the clear card; ENG-34E the builder's phrase check (every note reachable on
  its beat at 85 px/s, both settings; a bot over seeds; and NO HAZARD HE CAN FAIL BY DESIGN (a liana catch, a cap row, a soft-water
  gap, a fall gap) within a phrase's reach in TIME at a full run, unless the data names the ledge put-back as the intent: a fall or a
  soft-water splash during a phrase sends him back to its ledge (rulings 12-07 10:34 and 11:16 AM), so such a hazard would loop him.
  Found by ENG-34A-2's bots: a 4-bar phrase over two lianas looped kid/adult into 16-24 rescues per 16 seeds; ruled 12:21 PM).
- Then 3-4 is built DIRECT, as data, by a level builder, once A-E are proven and frozen.
