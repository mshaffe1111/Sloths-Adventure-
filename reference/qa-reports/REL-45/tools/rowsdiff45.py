#!/usr/bin/env python3
"""REL-45: compare two castBots --rows files run by run (stage, bot, setting, seed): end, pass, time, rescues, lives, hits, hitBy.
Prints SAME/DIFF counts and each differing run. usage: rowsdiff45.py main-rows.jsonl head-rows.jsonl"""
import json, sys
def load(p):
    d = {}
    for l in open(p):
        if l.strip():
            r = json.loads(l); d[(r['stage'], r['bot'], r['setting'], r['seed'])] = r
    return d
a, b = load(sys.argv[1]), load(sys.argv[2])
F = ('end', 'pass', 'time', 'rescues', 'lives', 'hits', 'hitBy')
same = diff = 0; out = []
for k in sorted(set(a) | set(b)):
    if k not in a or k not in b: diff += 1; out.append(f"  ONLY-{'head' if k in b else 'main'} {k}"); continue
    d = [f"{f} {a[k].get(f)} -> {b[k].get(f)}" for f in F if a[k].get(f) != b[k].get(f)]
    if d: diff += 1; out.append(f"  DIFF {k}: " + '; '.join(d))
    else: same += 1
print(f"runs main {len(a)} head {len(b)}; same {same}; differ {diff}")
print('\n'.join(out))
