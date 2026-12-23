#!/usr/bin/env python3
"""The pull request text of 0.10.21, finished in one command, when the final hash and CI's result are there:
  pr-fill.py --head <40 digits> --run <CI run> --jobs "31 of 31" --tests <all> --pass <green> --ago "<7 files, ...: what the head changes over d9f4d8650, read from its diff>" --pictures out|stay --word "<Matt's words, the day and time>"
It writes PR-0.10.21.md beside the draft and stops if a mark is left. Nothing here says yes for Matt: --word has no default."""
import argparse, os, re, sys
A = argparse.ArgumentParser(); [A.add_argument('--' + n, required=True) for n in ('head', 'run', 'jobs', 'tests', 'pass', 'ago', 'pictures', 'word')]
a = vars(A.parse_args()); here = os.path.dirname(os.path.abspath(__file__)); D9 = 'd9f4d86501a1b1b388415d2a08f3b6daf543b54f'
if not re.fullmatch(r'[0-9a-f]{40}', a['head']): sys.exit('the head must be the whole hash')
if a['pictures'] not in ('out', 'stay'): sys.exit('--pictures out or stay')
out, moved = a['pictures'] == 'out', a['head'] != D9
if out and not moved: sys.exit('the pictures cannot be out on d9f4d8650: it still has them')
names = 'cakeTier, cocoonHanging, cocoonHangingTorn, cupcake, wrappedArmchair2, wrappedChair, wrappedChair2, wrappedCup'
row = f"| the whole test suite and every gate, CI {a['run']} | `{a['head'][:9]}` | CI | {a['jobs']} jobs green; **{a['tests']}** tests, {a['pass']} pass, 1 todo (R-165.312, as always) |\n" if moved else ''
old = "| the same, CI 51411429661 | `d9f4d8650` | CI, 1:50 to 2:54 PM ET | 30 of 31 jobs green. Tests, shards 1 to 6: 1223 / 1281 / 1301 / 1385 / 1307 / 1311 = **7,808**, 7,806 pass, 1 todo, **1 fail: artUse case 1**, the eight pictures. By name against 0.10.20's run 51244576384: **+385 / -126**; the 126 are the old 5-5 to 5-9's and their pieces', and a few rewritten under a new name (CHECKED, REL-52, in both logs) |\n"
if not moved: old = old.replace('the same, CI', 'the whole test suite and every gate, CI')
fill = {
  'HEAD': a['head'], 'RUN': a['run'], 'CI_RUN': a['run'],
  'CI_LINE': f"{a['jobs']} jobs green." if out else f"{a['jobs']} jobs green; the one red is artUse case 1, below.",
  'PICTURES': f"- **Eight pictures that no level draws are out of World 5's sheet** ({names}). They were left from the old stages; a player never saw them. Matt: \"{a['word']}\"" if out
    else f"- **One red, artUse case 1:** eight pictures in World 5's sheet that no level draws ({names}). They are left from the old stages; a player never sees them. They stay for this release. Matt: \"{a['word']}\"",
  'OVER': f"Over that, the head that ships changes only this: {a['ago']}. So the readings on `d9f4d8650` count for it too." if moved else '', 'CI_ROW': row + old }
s = open(f'{here}/PR-0.10.21-DRAFT.md').read(); s = re.sub(r'\{\{(\w+)\}\}', lambda m: fill[m[1]], s).replace('reason. \n', 'reason.\n')
if '{{' in s or '[FILL' in s: sys.exit('a mark is left')
open(f'{here}/PR-0.10.21.md', 'w').write(s); print('written:', f'{here}/PR-0.10.21.md', len(s), 'characters')
