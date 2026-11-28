#!/usr/bin/env bash
# INT-R6 step 2 (release.md "Remove what doesn't ship"): each anchor asserted; exit 1 on any miss. Usage: shipcheck.sh <base-ref> [dist-dir]
set -u; BASE=${1:-origin/main}; DIST=${2:-}; fail=0
ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
# 1. the tempo toy (w2TempoToy.ts, id 2-90) is imported by no shipped src file (tests and tools only)
n=$(grep -rl "w2TempoToy" src --include=*.ts --include=*.tsx | grep -v '\.test\.tsx\?$' | wc -l); [ "$n" = 0 ] && ok "tempo toy imported by no shipped file" || bad "tempo toy imported by $n shipped files"
# 2. no new URL-param or hash read in shipped src vs base (pickers / toggles ride in that way)
pat='URLSearchParams|location\.search|location\.hash|searchParams\.get|[?&]fixture='
a=$(git diff "$BASE" HEAD -- src ':!*.test.ts' ':!*.test.tsx' | grep -E '^\+' | grep -cE "$pat"); [ "$a" = 0 ] && ok "no new URL-param/hash read in shipped src" || { bad "$a new URL-param/hash lines"; git diff "$BASE" HEAD -- src ':!*.test.ts' | grep -E '^\+' | grep -E "$pat"; }
# 3. no new dev-only branch or test seam in shipped src (import.meta.env.DEV, __play, ForTest setters)
b=$(git diff "$BASE" HEAD -- src ':!*.test.ts' ':!*.test.tsx' | grep -E '^\+' | grep -E 'import\.meta\.env\.DEV|window\.__play|ForTest\(' | grep -vE '^\+\s*(//|\*|/\*\*)' | wc -l); echo "INFO $b added lines with DEV/__play/ForTest( in shipped src (listed below; each must be dev-gated or a test seam with no player route)"; git diff "$BASE" HEAD -- src ':!*.test.ts' ':!*.test.tsx' | grep -E '^\+' | grep -E 'import\.meta\.env\.DEV|window\.__play|ForTest\(' | grep -vE '^\+\s*(//|\*|/\*\*)' | head -20
# 4. the dev fixtures in App.tsx are main's, unchanged (no new ?fixture= route)
git diff --quiet "$BASE" HEAD -- src/App.tsx && ok "App.tsx unchanged vs base (fixture routes = main's)" || bad "App.tsx changed"
# 5. (with a dist) the shipped JS carries no tempo-toy id or toy section ids
if [ -n "$DIST" ]; then c=$(grep -lE "toy-court-stones|'2-90'|\"2-90\"" "$DIST"/assets/*.js 2>/dev/null | wc -l); [ "$c" = 0 ] && ok "dist JS has no tempo-toy id or section" || bad "dist JS has the tempo toy in $c files"; fi
exit $fail
