#!/usr/bin/env bash
# REL-0106 release.md step 2 ("Remove what doesn't ship"; INT-R6's shipcheck adapted): each anchor asserted; exit 1 on any miss.
# Usage: shipcheck.sh <base-ref> [dist-dir]
set -u; BASE=${1:-origin/main}; DIST=${2:-}; fail=0
ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
# 1. no new URL-param or hash read in shipped src vs base (pickers / toggles ride in that way)
pat='URLSearchParams|location\.search|location\.hash|searchParams\.get|[?&]fixture='
a=$(git diff "$BASE" HEAD -- src ':!*.test.ts' ':!*.test.tsx' | grep -E '^\+' | grep -cE "$pat"); [ "$a" = 0 ] && ok "no new URL-param/hash read in shipped src" || { bad "$a new URL-param/hash lines"; git diff "$BASE" HEAD -- src ':!*.test.ts' ':!*.test.tsx' | grep -E '^\+' | grep -E "$pat"; }
# 2. new dev-only branches or test seams in shipped src, listed (INFO: each is read, not counted)
b=$(git diff "$BASE" HEAD -- src ':!*.test.ts' ':!*.test.tsx' | grep -E '^\+' | grep -E 'import\.meta\.env\.DEV|window\.__play|ForTest\(' | grep -vE '^\+\s*(//|\*|/\*\*)' | wc -l); echo "INFO $b added lines with DEV/__play/ForTest( in shipped src (listed below)"; git diff "$BASE" HEAD -- src ':!*.test.ts' ':!*.test.tsx' | grep -E '^\+' | grep -E 'import\.meta\.env\.DEV|window\.__play|ForTest\(' | grep -vE '^\+\s*(//|\*|/\*\*)' | cut -c1-200
# 3. the dev fixtures in App.tsx are main's, unchanged (no new ?fixture= route)
git diff --quiet "$BASE" HEAD -- src/App.tsx && ok "App.tsx unchanged vs base (fixture routes = main's)" || bad "App.tsx changed"
# 4. no test fixture (*.fixture.json) is imported by a shipped src file (tests and tools only)
n=$(grep -rlE "fixture\.json" src --include=*.ts --include=*.tsx | grep -vE '\.test\.tsx?$' | wc -l); [ "$n" = 0 ] && ok "no shipped src file imports a test fixture" || { bad "$n shipped files import a fixture"; grep -rlE "fixture\.json" src --include=*.ts --include=*.tsx | grep -vE '\.test\.tsx?$'; }
exit $fail
