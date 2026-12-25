# join.sh <tree dir> <base> <msgfile> paths... : a commit on base with those paths from the tree dir.
# FROM=<hash the tree dir was made from> is required: it refuses if any of the paths changed between FROM and base (12-25: my old sunPiece.ts undid two changes of ENG-W5T's)
set -e; D=$1; B=$2; M=$3; shift 3; cd /home/user/Sloths-Adventure-; [ -n "$FROM" ] || { echo "REFUSED: say FROM="; exit 1; }
git diff --quiet $FROM $B -- "$@" || { echo "REFUSED: changed under you since $FROM:"; git diff --stat $FROM $B -- "$@"; exit 1; }
export GIT_INDEX_FILE=/tmp/claude-0/s/955264230877/scratchpad/idx; rm -f $GIT_INDEX_FILE; git read-tree $B
for p in "$@"; do h=$(git hash-object -w "$D/$p"); git update-index --add --cacheinfo 100644,$h,"$p"; done
C=$(git commit-tree $(git write-tree) -p $B -F $M); echo $C; git diff --stat $B $C | tail -3
