#!/bin/bash
[ -e node_modules ] || ln -s /tmp/claude-0/s/184617589275/scratchpad/wtA/node_modules node_modules
out=$(timeout 600 npx tsx /tmp/claude-0/s/184617589275/scratchpad/tr/lipcheck.mts 2>&1); c=$?
echo "$(git rev-parse --short HEAD) exit $c $(echo "$out" | grep LIPCHECK | tail -1)" >> /tmp/claude-0/s/184617589275/scratchpad/bisect-log.txt
[ $c -eq 0 ] && exit 0; [ $c -eq 1 ] && exit 1; exit 125
