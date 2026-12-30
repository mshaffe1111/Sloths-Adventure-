#!/bin/bash
# hashcheck.sh <range or files...>: every run of 7 to 40 hex digits in the commit messages of a range (or in files) must be a real object
{ if [[ "$1" == *..* ]]; then git log --format=%B "$1" --first-parent; else cat "$@"; fi; } | grep -oE '\b[0-9a-f]{7,40}\b' | grep -E '[0-9]' | sort -u | while read h; do git cat-file -e "$h^{commit}" 2>/dev/null || echo "NOT A COMMIT: $h"; done; echo "hash check done"
