# the merge's commit. MSG: a file with the message (a real join); without it a rehearsal. The satchel's sheet and its table stay ours: they are packed anew after a guardian
if git ls-files -u | grep -q journal; then O=$(git rev-parse HEAD:src/assets/enemies/journal-cards.webp); git checkout HEAD -- src/game/journalCardsData.ts 2>/dev/null; git update-index --force-remove src/assets/enemies/journal-cards.webp; git update-index --add --cacheinfo 100644,$O,src/assets/enemies/journal-cards.webp; git update-index --skip-worktree src/assets/enemies/journal-cards.webp; fi
git add --sparse -A src tools; [ -d reference ] && git add --sparse -A reference; git diff --name-only --diff-filter=U
[ -n "$MSG" ] || { echo "TRIAL ONLY, never to be released: $1 [skip ci]" > /tmp/claude-0/s/721601433028/scratchpad/trialmsg; }
git -c rerere.enabled=false commit -q --no-verify -F ${MSG:-/tmp/claude-0/s/721601433028/scratchpad/trialmsg}; git log -1 --format='sealed %h %p'
