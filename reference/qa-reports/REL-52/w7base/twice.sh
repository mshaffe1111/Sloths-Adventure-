#!/bin/bash
# twice.sh [ref]: test titles that stand twice in one file, and long code lines that stand twice next to each other in a file changed since <ref> (a word merge that added both sides leaves such)
B=${1:-origin/main}
for f in $(git diff --name-only --diff-filter=d $B HEAD -- '*.test.ts'); do grep -oE "^\s*(for .*)?test\((['\`\"]).*" $f | grep -oE "test\((['\`\"]).{0,160}" | sort | uniq -d | sed "s|^|TWICE $f: |" | cut -c1-200; done
for f in $(git diff --name-only --diff-filter=d $B HEAD -- src tools | grep -E "\.(ts|tsx|mjs|css)$"); do awk -v f=$f 'length($0)>30 && $0==p {print "NEXT TO EACH OTHER " f ":" NR ": " substr($0,1,120)} {p=$0}' $f; done
