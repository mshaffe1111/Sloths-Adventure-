Seed 8 of 3-1, `seedlist 3-1 --merge [8] --in-order --part`, each tree alone (scratch worktrees, never pushed):
seed8-t2.txt          8ff568bf + t-direct-32 merge                                   KEPT
seed8-tw3.txt         t-w3 fa4c9269e (a re-run: the same as its merge part)          REFUSED (finish probe)
seed8-nostump.txt     fa4c9269e with the stump-fix commit 49e81fbf2 reverted          REFUSED
seed8-t2route.txt     8ff568bf + t-direct-32 + t-eng-route's route.ts, beats.ts, lookalike.ts   REFUSED
seed8-t2routeonly.txt the same with route.ts only                                    KEPT
seed8-beats.txt       the same with beats.ts only                                    KEPT
seed8-rb.txt          the same with route.ts + beats.ts                              REFUSED
=> t-eng-route (65e29f55f, 2e94435be): tools/inspect/route.ts + tools/inspect/beats.ts together. Reached by the list builder through
   tools/engine/listRules.ts listJudge -> quietOf -> tools/inspect/eraRoll.ts (findRoute, findBeats); the quiet line is a SEARCH rule
   (pipeline.ts:5520, BuildRequest.also), so it changes which roll the search lays for a seed; that roll then fails the finish probe.
