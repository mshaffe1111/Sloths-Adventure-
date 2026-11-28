# ENG-FLAG-b: the glow marker (lane B box 2). Branch t-eng-flag-b, cut from t-eng-w3 47b7953e. Opus 5.5 xhigh

## EXACT NEXT STEP (rewritten Sat 11/28 6:15 PM ET by `TZ=America/New_York date`, after the line, the gates finished)
FROZEN, NOT LANDED (waiting on the lead). The marker's gates are all green (Counts). The bar "flags 0 of 16 on the kit head" is NOT met
on 797fbc25: 15 flags errors on 11/16 rolls, ALL "none before the hard node n11" (the combine node, 'pool short' on 16/16). Cause
UNPROVEN: the kit's pool-short fill laying no flag there, or a late keep-clear zone taking it down at pipeline.ts flagInZone. NEXT, on
the lead's ruling: (a) land the marker as is on the relay (merge t-eng-w3's then-tip by hash, re-check tsc + dark.test + lock, ff,
ls-remote), n11 filed apart; or (b) first probe one refusing roll with a print at flagInZone naming each flag taken down near n11 and
the zone kind that took it (engine's if a zone took it; the kit's if none was laid).

## What landed on the branch (1958d6e6, the marker only; the FLAG_FIT 91 fallback is NOT here: t-eng-flag-fallback = be52e839)
- zones.ts: `glow?: true` on Zone (the lead's ruling 1, an Architect-level type change); `keepsClear = !(dark && glow)`: the KIND,
  never the lights' sleep. Set where every glowworm dark is made: gen2/dark.ts glowZone; and, spread (law 10: the same proxy lived
  there), protoStage.ts glowDark + roomDark and kitStage.ts's light room, whose darks were "glow" only because their lights sleep at
  build. Every other dark (dark.ts fireflyZone, w8Lantern, meecaStage) is unmarked and keeps clear exactly as before.
- dark.test.ts ruling A: inputs now `{kind:'dark'}` -> true, `{kind:'dark', glow:true}` -> false (intent kept: fireflies keep clear,
  glowworms do not). NEW toy 'the glow marker': (a) the brick's own emitters (relay/DARK_EMIT) lay a glowworm dark over one rimless
  shelf: 0 lights asleep, keepsClear false; (b) a rolled glowworm dark with every light woken: keepsClear false.
- ENG-DARK/planted-faults.py: 'ruling A off' re-anchored on the new keepsClear line; 2 new plants: 'the glow marker dropped'
  (glowZone unmarked), 'the glow marker unread' (keepsClear back on 'a sleeping light').

## Counts (every claim with its line; files in this folder)
- Toy 'the glow marker' (dark.test.ts): 47b7953e + this test file: ruling A not ok (dark.test.ts:130, actual true), the glow marker
  not ok (dark.test.ts:144, actual true): pass 1 fail 2 (toy-red-47b7953e.txt). 1958d6e6: pass 3 fail 0 (toy-green-1958d6e6.txt).
- Plants on a frozen worktree of 1958d6e6 (ENG-DARK/planted-faults.py, ONLY the 3): CAUGHT 3 of 3, exit 0 (plants-1958d6e6.txt).
- tsc 0; generalitycheck PASS (26 literals, 26 known). CI tool line (library, seedlist, yield, travelBots, paintFall tests): pass 50
  fail 0. seedlist 1-1 --check: PASS (161 seeds, each clean on both settings), on the frozen 1958d6e6.
- FULL unit suite (CLAUDE.md globs), frozen 1958d6e6, 3 shards: pass 1396 + 1368 + 1459 = 4223, fail 0, todo 3 (R-165.312, and two on the engine's bottomless wall check: 4-3
  stranded, the boulder floor walk), every shard exit 0 (suite-1958d6e6.txt). R-165.576's test is outside these globs (ENG-CATCH-f): not run.
- Lock vs 47b7953e (lock-vs-47b7953e.txt): 3264 builds, key sets equal; 94 of 102 stages unchanged; 3-1, 3-2, 3-3, 3-5..3-9 move in
  `zones` ONLY, and those zones are equal with `glow` stripped on 256 of 256 builds (probe/zonesNoGlow.mts): the new key, nothing else.
- 3-1's real row, probe/r1count.mts (KIT-W3a r1.mts + every error counted by family; r1.mts:54 prints only the first 4, so 4 'pool
  short' lines HID every flags line on 797fbc25: my first run read 0 flags on both sides for that reason only):
  - ff52d010 (box 1's head), my exact diff: marker 16 rolls, 16 clean, 0 refused, flags 0/16. No marker: 7 clean, 9 refused,
    flags 17 errors on 9 rolls (way apart 13, exit 4). The real-row plant bites.
  - 797fbc25 (the kit's current src; 4cbbaea9 adds reports only): no marker: flags 64 errors on 15/16 rolls (way apart 29, none
    before hard n11 17, n13 10, exit 5, n8 3). Marker: flags 15 on 11/16, ALL "none before the hard node n11". Other families, the
    kit's, identical both ways: pool short 219/16 rolls, node code 57/12, ask 144/16; 0 of 16 clean either way.

## Polish check
No stills: no piece, flag, light or animal moves on any of the 102 (the lock: only the `glow` key); 3-1 is a draft. Nothing judged by label.

## Learned
- Read the probe's print before trusting its silence: r1.mts prints errs.slice(0, 4), so 4 'pool short' errors hid every later family.
- A marker replacing a proxy is spread to every constructor the proxy covered (grep the kind, then the state the proxy read).

## Suggestions
1. KIT-W3a/probe/r1.mts:54: count every error by family (probe/r1count.mts here does) so the kit's family counts are not undercounts.
2. pipeline.ts flagInZone takes a flag down with no re-placement (box 1's suggestion 2): a late keep-clear zone on any tower refuses
   the roll the same way; re-run towerFlags against sink.zones. Not needed for 3-1 with the marker.
Lessons applied: D15 (box 1's reading re-checked: the proxy covered 3 more constructors), D19 (rolled the pipeline's own path),
D168 (importers of zones.ts/dark.ts = the whole unit suite, frozen, 3 shards), D170 (lock vs the tip), rule 22 (no rule or test loosened).
