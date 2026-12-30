# The joined hash's full list, in eight parts (Wed 12-30)

By REL-52. The lead names the HASH and your part number N. Your machine does nothing else while it runs (parts 1, 2 and 3 end with browser checks that run alone).

    git fetch origin claude/practical-hopper-ddpvwh && git show FETCH_HEAD:reference/handoffs/briefs-1230/split8.py > /tmp/split8.py
    sha256sum /tmp/split8.py      # 3cf9cf95253661165d131866145385cb59b86b63b9ee141326d4dd3afd78d833
    git fetch origin t-eng-w5h && git worktree add --detach /tmp/s8 HASH && ln -s "$(git rev-parse --show-toplevel)/node_modules" /tmp/s8/node_modules
    cd /tmp/s8 && python3 /tmp/split8.py plan          # the plan's id must be the one the lead gives
    python3 /tmp/split8.py run N /tmp/s8out            # in the background, limit 2 hours; started again it goes on where it stopped

About 39 minutes on four free cores. Send REL-52 (session_01FhBbYNkzDVWVCfHCwa76yD) and the lead the LAST lines it prints (PART ... WHOLE, GREEN, or the reds by name). A red one: the file /tmp/s8out/results.tsv as text and the first lines of its log. Nobody cures, skips or re-pins anything in that tree; a red goes to whoever owns the piece.
