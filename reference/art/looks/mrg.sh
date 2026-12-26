# mrg.sh <tree dir> <parent1> <parent2> <msg> : a merge commit whose tree is parent1's with every file of `parent1..tree dir` that differs (src, tools, reference/art) laid on it
set -e; D=$1; A=$2; B=$3; M=$4; cd /home/user/Sloths-Adventure-; export GIT_INDEX_FILE=/tmp/claude-0/s/955264230877/scratchpad/idx; rm -f $GIT_INDEX_FILE; git read-tree $A
for p in $( (git diff --name-only $A $B; cat "$5") | sort -u); do [ -f "$D/$p" ] || { echo "skip $p" >&2; continue; }; h=$(git hash-object -w "$D/$p"); git update-index --add --cacheinfo 100644,$h,"$p"; done
C=$(git commit-tree $(git write-tree) -p $A -p $B -F $M); echo $C; git diff --stat $A $C | cat >&2
