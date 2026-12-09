# ENG-34C: 3-4's notes sound, and the band builds (note voices on game time + a band layer per clean phrase)

**NEXT STEP:** the lead reads this and the proof log (`logs/humLog.txt`), then merges t-eng-34c onto t-eng-34 beside 34D/34E. 34D's replay
calls `HumMusic.ring(note, g)` (the engine's `humMusic`) with any HumNote; nothing else is open in this lane.

Branch t-eng-34c from fc3980127 (checked). Every commit [skip ci]. CHECKED = I ran it here; REPORTED = read in code, not run.
Rulings used (the lead, 9:44 PM): pitch = the lullaby in order (no new data); a TRUE note played early rings on its beat, late or SOFT
at once; on a hum stage the recorded piece and the court drum go quiet, ONLY there, and the cave's ambience keeps playing.

## What changed (file:line)
- NEW `src/game/humTune.ts`: TUNE_STEPS = motifs.ts `lullabyDegrees()` as scale steps (D major, tonic 62); `humScore(threads, ledges)`
  gives every note slot (a thread, each knot) its step: phrases in ledge order, each phrase by beat. A skipped knot keeps its own slot's
  pitch (the tune never shifts). A lone thread rings the home note.
- NEW `src/game/humMusic.ts` (pure, game time): `HumMusic.hear` (onHum events), `ring(note, g)` (34D's replay), `drop`, `step` -> a
  reused cue list. +1 layer per clean phrase (cap 3: pad, bass, figure; no drum) from the first ONE not yet put on the audio clock; 0 on
  any fall. Easy: the weak-beat notes (odd beats from the phrase's ONE) are the band's and FOLLOW him (a bar-late set-off keeps the tune
  in order); his own weak-beat touch is not voiced twice.
- NEW `src/audio/humVoice.ts`: `CueClock` (the drum's anchor: least audio-minus-game over 4 steps; a stand or going back cuts) and the
  voices: TRUE a bell, SOFT the same bell quieter through a 1100 Hz low-pass (pale, same pitch), Easy's band a kalimba, the pad an open
  fifth on D, the bass on each ONE, a kalimba figure. Imports nothing of the game.
- `src/audio/conductor.ts` (+humTick/humCue/humHold after drumHold): his notes on a bus to the effects, the band on a bus to the music;
  muted / not running / headless: nothing, no node. `src/game/audio.ts` (+humTick/humHold). `src/audio/adaptive.ts`: MusicState `band?`
  (null off a hum stage), `humBand`; layerMix 0 on a hum stage (the recorded w3 piece is D minor, the tune D major). `stepState` carries it.
- `src/game/engine.ts`: `startHum` in startPieces (only a stage with a tempo AND a thread with a note), `humStep` after stepPieces and in
  the down, `humDrop` in loseLife, splashToLedge (every splash) and softFall (every set-back without a life lost) and respawnAtCheckpoint;
  drumStep returns on a hum stage; musicState gives `band`.
- **thread.ts and threadPiece.ts: NO line changed.** phrase.ts: no line changed (its existing `phraseStart` is read).

## The toy's notes, per phrase (for the level builder: lay heights to these; "pitch is height")
- creep (6 threads, beats 4-9): D E F# F# E F# (lullaby degrees 1 2 3 3 2 3). climb (grab + 3 knots): A B A C# (5 6 5 7).
- The whole tune, 20 notes, in order across a stage's phrases: 1 2 3 3 2 | 3 5 6 5 7 | 6 1' 2' 2' 1' 6 | 5 5 2 1 (D major; bells sound an
  octave up). Note: the toy's knotted climb rises while its pitches go A B A C#: on 3-4 a knotted climb belongs where the tune rises (34E).

## Largest delay between his touch and the sound (the lead's ask)
A TRUE note touched EARLY rings on its beat: up to the window, **150 ms on Normal, 250 ms on Easy**, by design. Late TRUE or SOFT rings at
once: the piece sees a contact one or two steps after it (threadPiece t0..t1), so **at most 67 ms** (measured in logs/humLog.txt:
+17 to +67 ms). The phone's own output latency is on top of both.

## Proof (each bar item, its counts line, its log)
| bar item | counts line | log |
|---|---|---|
| RED on the base | humMusic.test `# tests 1 # pass 0 # fail 1` EXIT 1 (module not found) | logs/red-base.txt |
| 1 game-time tests (no audio context) | humMusic.test `# tests 10 # pass 10 # fail 0` (TO FILL from the run) | logs/tests-summary.txt |
| 1 every new test bites | 11 plants, each red (`# fail 1`) for its own reason | logs/plants.txt |
| 2 named + importing test files | TO FILL | logs/tests-summary.txt, testlist.txt |
| 2 tsc / generalitycheck | `EXIT 0` / `generality check: 91 engine files ... 26 literals, 26 known` `PASS` | logs/tsc.txt, logs/gen.txt |
| 3 lock vs fc3980127 | TO FILL | logs/lock.txt |
| 3 speed: no allocation a frame | an hour of steps (108,000), whole band, Normal and Easy, the engine's BarRun: `1 young-generation collections` each; empty loop 0 | logs/alloc.txt |
| 4 proof you can hear | the scheduled-event log, both settings: clean, soft, fall (times, beats, notes, layers) | logs/humLog.txt |
| lead (ii) 2-9 / 3-2 / 3-1 as on the base | every sound call and every music state hashed over 900 steps, both settings: base fc3980127 = head 6ab7a66ec = head bf30aa5c2 | logs/soundTrace.txt |
| build | `BASE_PATH=/Sloths-Adventure-/ npx vite build` EXIT 0; chunkcheck `PASS` | logs/build.txt, logs/chunk.txt |

## Found, not mine
- A phrase's ONE (phrase.ts) is the first ONE after he LEAVES the ledge's span; on the toy the root's start hangs over the ledge, so a
  sloth hanging there and setting off later starts the phrase late (logs/humLog.txt, Easy soft try: start 23.1 for a set-off at 20.35).
  The judge is bar-relative so nothing breaks, and the band now follows him, but 34E may want to know.

## Learned
- A layer that only plays on ONE cannot show a mid-bar entry: test bar-line entry with a part that plays every beat.
- Every set-back goes through loseLife, splashToLedge or softFall: hook a "fall" there, not at the ledge put-back.

## Hours and cost
Started 9:35 PM ET (Tue 12-08). TO FILL. get_session shows no dollar figure; Opus 5.5, high.
