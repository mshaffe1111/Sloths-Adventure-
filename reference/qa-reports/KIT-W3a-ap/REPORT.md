# KIT-W3a-ap: the rest of the old 3-1 kit reds + clipcheck (content/kit, Opus 5.5 high). Branch t-kit-w3a-ap, cut from box ao's final 290dae3ba

## EXACT NEXT STEP (box ap; written Wed Dec  2 16:47:02 EST 2026 by `TZ=America/New_York date`; branch t-kit-w3a-ap)
HEAD: the hash in the last '@parent' message. All four jobs of the brief are DONE with counts below. Nothing left from the brief.
For the lead: (a) rule the finishProbe Easy-only plant's seed (15 committed; 20 is a second case on this head); (b) the kit row
KIT-W3a-an is rebuilding on t-kit-w3a may move every 3-1 roll: after that lands, re-run `npx tsx --test tools/engine/finishProbe.test.ts`
alone (expected '# tests 8'); if seed 15 then finishes on Easy, re-run reference/qa-reports/KIT-W3a-ap/survey.mts 1 80 and pick the
first 'normal: ok' + 'easy: REFUSED no way' seed (box ak's method; ~25 s per seed).
The survey (logs/easyonly-survey-1-80.txt) was STOPPED AT THE LINE after seed 37 (killed by PID; partial, no EXIT n): not a full 1-80 claim. In seeds 1-37 the Easy-only no-way rolls are 15 and 20.

## DONE, each ALONE, each with its counts line (logs/ here, every one ending 'EXIT n')
No game code changed. The only source change: tools/engine/finishProbe.test.ts gains one test (box aj's, assertions as he wrote them).
1. darkBots.test.ts, the six named tests left, each by --test-name-pattern, expected '# tests 1' each, no change to any test:
   - 'the way down off a walled catch goes off its OPEN end' '# tests 1 # pass 1 # fail 0', 721 s (darkBots-walled-open.tap.txt)
   - 'no rescue at the walled catch' '# tests 1 # pass 1 # fail 0', 759 s (darkBots-walled-norescue.tap.txt)
   - 'the climb vine down read through the seam rule' (noVineDown, the plant: asserts the rescue at the vine's top) '# tests 1 # pass 1
     # fail 0', 763 s (darkBots-walled-seamPLANT.tap.txt): the plant bites, so the no-rescue GREEN is its pair
   - 'a dark stop's light that has WOKEN is waited for' (toy roll 23) '# tests 1 # pass 1 # fail 0', 92 s (darkBots-woke-roll23.tap.txt)
   - 'the give-up taken on a WOKEN light too' (noWokeWait, the plant: asserts the give-up) '# tests 1 # pass 1 # fail 0', 129 s
     (darkBots-woke-PLANT.tap.txt)
   - 'a woken light is waited for on the same toy rim' '# tests 1 # pass 1 # fail 0', 129 s (darkBots-woke-wait.tap.txt)
   The by-shape searches (walledCatches on Normal 1-40, wokeToy's hand-built rim) found their cases on the toy: nothing to classify.
   With box ao's six, all twelve named darkBots tests are green alone on this line. darkBots WHOLE was not run (its own container, gates.md).
2. dark.test.ts's (C) red: on 5557440e3 it was ':359 a RUN off a rim with no stop' (KIT-W3a/boxal/dark355-on-5557440e3.tap.txt: roll 3's
   pin); ENG-LINE31-b re-pinned it BY PROPERTY (runOffCase, 67521e7f9) and the merge brought that. Alone: '# tests 1 # pass 1 # fail 0',
   38 s (dark-runOff.tap.txt). The (C) red is cleared by the merge, as the brief expected.
3. finishProbe.test's Easy-only plant: box ak's survey (his verdicts.mts, copied as survey.mts, unchanged) on this head: seed 15
   'normal: ok' and 'easy: REFUSED no way to the exit (easy): 24 pieces reached with the climb down'; seed 20 the same shape. Re-added
   box aj's test with seed 15 (one process, Normal/Easy/Normal, each the setting played): alone '# tests 1 # pass 1 # fail 0', 34 s
   (finishProbe-easyonly15.tap.txt); the file alone '# tests 8 # pass 8 # fail 0' (expected 8: box ak's 7 plus this one; 97 s;
   finishProbe-whole.tap.txt). The test itself is the RED case (it asserts the refusal by name).
4. clipcheck ALONE, no time limit: 'PASS (83 known) (989 s ...)', EXIT 0 (clipcheck.txt). Every breach line it prints is 'known';
   breaches.json holds 83 = the known count: NO new breach. (It ran beside the test runs on 4 CPUs; it has no time limit, so the
   load only slowed it.)
- tsc EXIT 0 (tsc.txt, on the finishProbe change).

## ROUGH SPOTS
None seen; this box changed no drawing, screen or level (tests and logs only).

## POLISH CHECK
No still claimed: nothing on screen changed. clipcheck's own contact sheet (1400 x 16125, every menu screen up and sideways, fresh/old/
done saves) was produced on this head and judged by the gate (PASS, no new breach); it is not committed (3.2 MB).

## LESSONS APPLIED
D151 (a case found by its property, not a roll number: seed 15 by box ak's survey, not by pinning 36 again), gates.md 'Every total is
checked against the expected count' (each '# tests 1' and the file's 8 against 7 + 1), 'A run longer than the box gets its own
container' (darkBots whole not run; each named test alone), 'A pushed log is a .txt' (git ls-files checked after each push).

## LEARNED
(1) The six named darkBots tests take 1.5-13 min each alone; three in parallel on 4 CPUs beside clipcheck finished in ~13 min: running
the named tests in parallel processes (each still ALONE in its own process) fits darkBots' remaining reds in one box. (2) box ak's survey
script runs unchanged on a later head because it reads the kit from the listed row: a plant lost to a moved roll is re-found in minutes
by re-running the survey, and it found two (15, 20) where box ak's 1-80 had one. (3) dark.test's (C) red was already fixed by property
upstream: read the line's own log for the test's name before re-running a line number from an older hash.

## PROPOSED RULE (level.md, the lead's call)
"A plant pinned to one roll carries the survey that found it (script path + its range) in its comment, so the next box re-finds it by
re-running that survey, not by hand."
