# 0.10.19 notes (branch release-0.10.19, the lead 12:53 PM; start only on his hash; ENG-LAIRDRAW not in it)
## What's New, the lead's words (his message queued 1:01 PM), 7 lines of 3 to 8
- World 5! The orchids are lovely. I must not sit down.
- 5-1: soft things make me very, very sleepy.
- 5-2: the chairs only creep up when I look away.
- 5-3: I cross a feast the size of a hill. Not one crumb.
- 5-4: I listen first, then I walk the web's tune.
- There's mist in the deep places and lamps at dusk.
- Dot says less now. She says that's not true.
Checked by the levels' own headers on e11f938e5: 5-1 to 5-4 agree. STILL TO CHECK on the joined head: the mist and the lamps on the page; that Dot says less.
## Before the join
Line A must hold freeze 2 (58cda3ab3, 24cab4ba7): git merge-base --is-ancestor. Then replayAir.test and buildcheck.
## For 0.10.20: deal CI's suite by length, not file order
Now: node --test-shard=k/6 deals by file order, so a new file reshuffles every shard. Instead a small planner, as rolledplan.ts and seedplan already do:
a committed file of measured seconds per test file; longest first, each to the shard with the least so far; a file with no time gets the median;
the plan exits 1 unless every file of the suite's glob is in exactly one shard. deploy.yml and candidate.yml run the shard's own list. Same
files, same tests, nothing dropped. The aim: darkBots, w3Sig31t and dressLookalike in different shards.
