#!/bin/bash
# REL-1213: commit the REL-1213 folder with THIS session's trailer (never typed per commit). usage: rcommit.sh "<subject>"
cd /home/user/Sloths-Adventure- || exit 2
git add reference/qa-reports/REL-1213 && git commit -q -F - <<MSG
$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYKGMhEiSFyTNh8tAy5
MSG
git log -1 --format='%h %s' | cut -c1-120
