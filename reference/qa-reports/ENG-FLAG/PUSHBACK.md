# ENG-FLAG PUSHBACK (Sat 11/28 4:55 PM ET by `TZ=America/New_York date`)

The packet's premise does not hold on the rolls. 3-1's 9 flag refusals are NOT narrow shelves: the placer lays flags on wide runs in
every refused window, and pipeline.ts:3992 takes them down because keepsClear (zones.ts:154) reads a glowworm dark as one that keeps
clear when none of its lights sleeps (glowZone wakes the cave mouth's and the run-offs' lights, dark.ts:297-298; a shelf with no rim
has none). 557 take-downs over the 16 rolls, every one by a dark with 0 sleeping lights.

Proven: a `glow: true` marker on the glowworms' dark (proposed-glow-marker.diff, scratch on t-kit-w3a ff52d010) gives 16 clean, 0
refused, with or without the narrow fallback. The narrow fallback alone: 7 clean, 9 refused (unchanged).

Needs a ruling: the marker is a field on Zone (zones.ts:55-91), a type change (ENGINE.md: the Architect's), and it changes the inputs of
dark.test.ts:127-128 (they encode the old proxy; the test's intent, glowworm dark open and firefly dark closed, is kept). Rule this to an
engine member or the Architect. Also rule whether the narrow fallback commit stays (general, lock-neutral) or is dropped (not needed).
