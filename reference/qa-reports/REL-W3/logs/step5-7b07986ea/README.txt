frozen worktree /home/user/wt-s5 at 7b07986ea; 740 files by deploy.yml's globs; shards run 3 at a time (4 cores), node's default concurrency in each; started Fri Dec  4 18:29:10 EST 2026
Fri Dec  4 18:29:31 EST 2026: the first launch (inside a 30-min watcher, which would have cut the shards) stopped after seconds by me; shard logs from it discarded; relaunched as a background job
relaunched Fri Dec  4 18:29:36 EST 2026
Fri Dec  4 20:30:06 EST 2026: shards 5 and 6 CUT by the job's 2-hour limit (5: 389 ok, 11 not ok incl. 1 todo, no EXIT; 6: 185 ok, 0 not ok, no EXIT). Shards 1-4 complete. Re-running 5 and 6 alone, each its own job (2 h cap each), nothing else on the box.
