#!/bin/bash
# rebuild.sh <state> <next> <hours>
S=/tmp/claude-0/s/245656564734/scratchpad; T=$(TZ=America/New_York date '+%-I:%M %p')
python3 $S/build-report.py "$T" "$1" "$2" "$(cat $S/tests.txt)" "$3" "$(cat $S/item3note.md)"
