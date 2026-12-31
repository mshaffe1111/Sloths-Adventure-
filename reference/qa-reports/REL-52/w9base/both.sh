#!/bin/bash
# both.sh: in an open merge with main: for every file that clashed, what the lane's own change says that is not word for word in (result minus main), and what is new there. Nothing listed = exactly both sides' changes.
SP=/tmp/claude-0/s/814435744300/scratchpad; W=${2:-420}
for f in ${1:-$(git diff --name-only --diff-filter=U)}; do [ -f $f ] || continue; [ $f = src/game/stripInkData.ts ] && continue; for s in 1 2 3; do git show :$s:$f > $SP/m.$s 2>/dev/null || :> $SP/m.$s; done; [ -s $SP/m.2 ] || continue
diff $SP/m.3 $f | grep '^[<>]' | sort > $SP/a.s; diff $SP/m.1 $SP/m.2 | grep '^[<>]' | sort > $SP/b.s; A=$(comm -13 $SP/a.s $SP/b.s | cut -c1-$W); B=$(comm -23 $SP/a.s $SP/b.s | cut -c1-$W); echo "== $f$([ -z "$A$B" ] && echo ': exactly both sides')"; [ -n "$A$B" ] && { echo "LANE"; echo "$A"; echo "RESULT"; echo "$B"; }; done
for s in 2 3; do git show :$s:tools/testlink/vite.testlink.config.ts > $SP/m.$s 2>/dev/null; done; [ -s $SP/m.2 ] && python3 $SP/tools/toycheck.py $SP/m.2 $SP/m.3 tools/testlink/vite.testlink.config.ts
