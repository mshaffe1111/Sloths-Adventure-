#!/usr/bin/env python3
"""The pull request text of 0.10.21, finished in one command when CI 51469868033 on bdaed9ed4 is read:
  pr-fill.py --jobs "31 of 31" --shards "a / b / c / d / e / f" --tests 7,808 --pass 7,807 --when "7:07 to 8:10 PM ET"
It writes PR-0.10.21.md beside the draft, and stops if a job is red or a mark is left."""
import argparse, os, re, sys
A = argparse.ArgumentParser(); [A.add_argument('--' + n, required=True) for n in ('jobs', 'shards', 'tests', 'pass', 'when')]; a = vars(A.parse_args())
g, n = a['jobs'].split(' of '); here = os.path.dirname(os.path.abspath(__file__)); num = lambda t: int(t.replace(',', ''))
if g != n: sys.exit('a job is not green: this text says nothing may be red')
if sum(num(x) for x in a['shards'].split('/')) != num(a['tests']): sys.exit('the shards do not add up to the tests')
if num(a['tests']) - num(a['pass']) != 1: sys.exit('all but the one todo (R-165.312) must pass')
fill = {'CI_LINE': f"{a['jobs']} jobs green.", 'CI_ROW': f"| the whole test suite and every gate, CI 51469868033 | `bdaed9ed4` | CI, {a['when']} | {a['jobs']} jobs green. Tests, shards 1 to 6: {a['shards']} = **{a['tests']}**, {a['pass']} pass, 1 todo (R-165.312, as always) (CHECKED, REL-52, in the log) |\n"}
s = re.sub(r'\{\{(\w+)\}\}', lambda m: fill[m[1]], open(f'{here}/PR-0.10.21-DRAFT.md').read())
if '{{' in s or 'FILL' in s: sys.exit('a mark is left')
open(f'{here}/PR-0.10.21.md', 'w').write(s); print('written:', f'{here}/PR-0.10.21.md', len(s), 'characters')
