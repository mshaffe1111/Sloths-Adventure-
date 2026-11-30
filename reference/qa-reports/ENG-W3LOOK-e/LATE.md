# ENG-W3LOOK-e late counts (gates started before the line on c99b800e5, the merge; recorded after the hand-over, nothing new started)

Suite (files: 653, guarded; 3 shards run side by side, load average about 13 on 4 CPUs):
- shard 2/3 (holds src/audio/adaptive.test.ts): `# tests 1381 # pass 1381 # fail 0 # cancelled 0` EXIT 0 (recorded Mon 11/30 1:06 PM ET)
- shard 1/3 (holds src/audio/acts.test.ts): `# tests 1439 # pass 1438 # fail 0 # cancelled 0 # todo 1` EXIT 0; the todo is the code's own TODO mark (boulder wall check, 'ok 1356 ... # TODO'), not a red (recorded Mon 11/30 1:07 PM ET)
- shard 3/3 (holds src/audio/assetFetch.test.ts): `# tests 1490 # pass 1488 # fail 0 # cancelled 0 # todo 2` EXIT 0; the two 'not ok' are the code's own TODO marks (w1Arc19.test.ts:191 R-165.312 flag placer; 4-3 real-engine walk, the wall check with no bottom), not reds (recorded Mon 11/30 1:19 PM ET)

Suite total on c99b800e5: 4310 tests, 4307 pass, 0 fail, 0 cancelled, 3 todo (all three shards EXIT 0). It proves the merge of the line only;
the ground/wall tile fix (EXACT NEXT STEP) re-runs it.
