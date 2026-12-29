#!/bin/bash
# lost.sh <before> <after>: files and lines of src/ and tools/ that a join took away
echo "files gone:"; git diff --no-renames --diff-filter=D --name-only $1 $2 -- src tools | sed 's/^/   /'
echo "lines gone, by file (comments and imports too):"; git diff --no-renames --diff-filter=M --numstat $1 $2 -- src tools | awk '$2>0{print "   -"$2" +"$1" "$3}' | sort -t- -k2 -n -r | head -${3:-40}
