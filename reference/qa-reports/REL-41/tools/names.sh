#!/bin/bash
# REL-41: the top-level test names of a candidate run's six test shards (the lines '# tests' counts), sorted. usage: names.sh <dir with test_N_-*.txt>
cat "$1"/test_*_-*.txt | grep -E '^\S+Z (not )?ok [0-9]+ - ' | sed -E 's/^\S+Z (not )?ok [0-9]+ - //; s/ # (TODO|SKIP).*$//' | sort
