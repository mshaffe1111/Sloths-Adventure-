#!/usr/bin/env python3
# REL-41: a name-by-name diff of two sorted name lists (as multisets). usage: namediff.py <old> <new> <old label> <new label>
import sys, collections
o = collections.Counter(open(sys.argv[1]).read().splitlines()); n = collections.Counter(open(sys.argv[2]).read().splitlines())
add = n - o; rem = o - n
print(f"{sys.argv[3]} {sum(o.values())} tests, {sys.argv[4]} {sum(n.values())} tests: +{sum(add.values())} / -{sum(rem.values())}")
for k in sorted(add): print(f"  + {add[k]}x {k}")
for k in sorted(rem): print(f"  - {rem[k]}x {k}")
