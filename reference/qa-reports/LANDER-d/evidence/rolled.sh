#!/bin/bash
# gates.yml 'rolled' job as CI runs it (CI=1 FORCE_COLOR=1, bash -e -o pipefail per step), on the frozen merge tree
export CI=1 FORCE_COLOR=1; set -o pipefail
O=/home/user/wt-d603-out; cd /home/user/wt-d603; R=$O/rolled.txt; : > $R
step() { echo "=== STEP: $*" >> $R; bash -e -o pipefail -c "$*" >> $R 2>&1; e=$?; echo "=== EXIT $e: $*" >> $R; return $e; }
T=$(grep -E "^\s+- run: npx tsx --test tools/engine/library.test.ts " .github/workflows/gates.yml | sed -E "s/^\s+- run: //")
[ "$(echo "$T" | wc -w)" -eq 42 ] || { echo "=== BAD TEST LINE" >> $R; exit 3; }
step "$T" || exit 1
step "npx tsx tools/engine/tipwalk.ts --layouts 4" || exit 1
step "npx tsx tools/engine/registrycheck.ts" || exit 1
step "npx tsx --test tools/inspect/tierBots.test.ts" || exit 1
step "npm install --no-save --no-audit --no-fund --legacy-peer-deps playwright@1.63.0" || exit 1
step "node tools/perf/buildcheck.mjs" || exit 1
echo "=== ROLLED ALL GREEN" >> $R
