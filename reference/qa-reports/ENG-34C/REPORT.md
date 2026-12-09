# ENG-34C: 3-4's notes sound, and the band builds (note voices on game time + a band layer per clean phrase)

**NEXT STEP (DONE, every bar item green):** the lead reads this and the proof log (`logs/humLog.txt`), then merges t-eng-34c onto t-eng-34 beside 34D/34E. 34D's replay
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

## The toy's notes, per phrase, as the level builder reads them (humTune.ts humScore; "pitch is height": lay heights to these)
Phrases in ledge order, notes by beat from the phrase's ONE. "Tune #": its place in the tune; "step": scale steps over the home note D;
"sounds": the bell's note (an octave over the tune). x is the Normal toy's (Easy's creep threads sit at its own beat spacing).
| phrase | beat | note | tune # | step | sounds |
|---|---|---|---|---|---|
| creep | 4 | thread 3 (x 1979) | 1 | 0 | D5 |
| creep | 5 | thread 4 (x 2060) | 2 | 1 | E5 |
| creep | 6 | thread 5 (x 2141) | 3 | 2 | F#5 |
| creep | 7 | thread 6 (x 2221) | 4 | 2 | F#5 |
| creep | 8 | thread 7 (x 2302) | 5 | 1 | E5 |
| creep | 9 | thread 8 (x 2383) | 6 | 2 | F#5 |
| climb | 0 | thread 9, the grab (x 3074) | 7 | 4 | A5 |
| climb | 1 | thread 9 knot 1 | 8 | 5 | B5 |
| climb | 2 | thread 9 knot 2 | 9 | 4 | A5 |
| climb | 3 | thread 9 knot 3 | 10 | 6 | C#6 |

On Easy the odd beats (creep 5, 7, 9; climb knots 1 and 3) are the band's. The whole tune is 20 notes in order across a stage's phrases:
scale degrees 1 2 3 3 2 | 3 5 6 5 7 | 6 1' 2' 2' 1' 6 | 5 5 2 1 (D major). The toy's knotted climb goes up while its pitches go
A B A C#, so on 3-4 a knotted climb belongs where the tune rises (for 34E's check).

## On a hum stage: the ambience plays on while the recorded piece and the drum rest (the lead's condition (i), traced)
logs/ambTrace.txt (probes/ambTrace.ts). It runs the real game sound with a stand-in audio core, with World 3's ambience set the way App.tsx
sets it and the engine's music state handed over every step. One line per bar. Excerpt:
```
3-93 t  14.27  ambience deep_cave (started 1, stopped 0)  band 1     stems: mix 0.00 bed 0.00 beat 0.00 top 0.00 ...  drum voices 0   hum voices 7 (band 1)
3-2  t  14.27  ambience deep_cave (started 1, stopped 0)  band null  stems: mix 1.00 bed 1.00 beat 1.00 top 1.00 ...  drum voices 0   hum voices 0
2-9  t  14.27  ambience deep_cave (started 1, stopped 0)  band null  stems: mix 1.00 bed 1.00 beat 1.00 top 1.00 ...  drum voices 20  hum voices 0
```
(The probe sets World 3's ambience on all three stages. The trace shows the ambience was never stopped and the drum on 2-9 kept its
four hits a bar. The ambience's own bus is touched only by pause and the volume sliders, never by the hum, conductor.ts:523,686.)

## Largest delay between his touch and the sound (the lead's ask)
A TRUE note touched EARLY rings on its beat: up to the window, **150 ms on Normal, 250 ms on Easy**, by design. Late TRUE or SOFT rings at
once: the piece sees a contact one or two steps after it (threadPiece t0..t1), so **at most 67 ms** (measured in logs/humLog.txt:
+17 to +67 ms). The phone's own output latency is on top of both.

## Proof (each bar item, its counts line, its log)
| bar item | counts line | log |
|---|---|---|
| RED on the base | humMusic.test `# tests 1 # pass 0 # fail 1` EXIT 1 (module not found) | logs/red-base.txt |
| 1 game-time tests (no audio context) | humMusic.test `# tests 10 # pass 10 # fail 0`; humSound.test (the engine, the toy, both settings; 2-9 and 3-2) `# tests 2 # pass 2 # fail 0`; humBus.test (the conductor) `# tests 4 # pass 4 # fail 0` | logs/perfile.txt |
| 1 every new test bites | 11 plants, each red (`# fail 1`) for its own reason | logs/plants.txt |
| 2 the 214 test files that import a changed source + every file the brief names, one run at 469d1539d (the final code) | `# tests 1701 # pass 1698 # fail 0 # todo 3` EXIT 0 (the 3 todos are known ones the files mark `# TODO`). A first run was lost at a container restart at 1436 results, 0 fail (logs/tests-lost-at-restart.txt.gz) | logs/tests-summary.txt, tests.txt.gz, testlist.txt |
| 2 per file, each run alone | hum 11/11, thread 18/18, phrase 10/10, barRows 8/8, barBots 3/3, composer 20/20, loops 8/8, adaptive 8/8, mutedLaunch 2/2, exitSting 1/1, scenes 6/6, drum 7/7, drumBus 3/3, drumEngine 2/2, drumDouble 2/2 | logs/perfile.txt |
| 2 tsc / generalitycheck | `EXIT 0` / `generality check: 91 engine files ... 26 literals, 26 known` `PASS` | logs/tsc.txt, logs/gen.txt |
| 3 lock vs fc3980127 (base run, then head bf30aa5c2 = the final code), 16 layouts x both settings | `lock: wrote 3264 builds of 102 stages` base EXIT 0; `lock: 102/102 stages unchanged` head EXIT 0 (the 'gained verdicts' line is the lock's own note, not hashed) | logs/lock.txt |
| 3 speed: no allocation a frame | an hour of steps (108,000), whole band, Normal and Easy, the engine's BarRun: `1 young-generation collections` each; empty loop 0 | logs/alloc.txt |
| 4 proof you can hear | the scheduled-event log, both settings: clean, soft, fall (times, beats, notes, layers) | logs/humLog.txt |
| lead (i) ambience on, piece and drum quiet, hum stage only | traced per bar above | logs/ambTrace.txt |
| lead (ii) 2-9 / 3-2 / 3-1 as on the base | every sound call and every music state hashed over 900 steps, both settings: base fc3980127 = head 6ab7a66ec = head bf30aa5c2 | logs/soundTrace.txt |
| timecheck (fc3980127..the report commit) | `time-stamp check over ...: 13 commits, 1 files, 93 lines they wrote, 2 stamps` `PASS` EXIT 0 | logs/time.txt |
| build | `BASE_PATH=/Sloths-Adventure-/ npx vite build` EXIT 0; chunkcheck `PASS` | logs/build.txt, logs/chunk.txt |

## Found, not mine
- A phrase's ONE (phrase.ts) is the first ONE after he LEAVES the ledge's span; on the toy the root's start hangs over the ledge, so a
  sloth hanging there and setting off later starts the phrase late (logs/humLog.txt, Easy soft try: start 23.1 for a set-off at 20.35).
  The judge is bar-relative so nothing breaks, and the band now follows him, but 34E may want to know.

## Learned
- A layer that only plays on ONE cannot show a mid-bar entry: test bar-line entry with a part that plays every beat.
- Every set-back goes through loseLife, splashToLedge or softFall: hook a "fall" there, not at the ledge put-back.

## Hours and cost
Started 9:35 PM ET (Tue 12-08); report finished 10:53 PM ET: about 1.4 hours of the 4 h, inside the 3 h push mark. Most of the time went to
the machine: the test set (the second run 26 min, after the restart), the lock (about 30 min alongside it). get_session shows no dollar cost
for this session, so I do not know the cost. Opus 5.5, high.
