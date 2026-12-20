#!/usr/bin/env python3
"""REL-48: leave a squash's report pictures (and any added file over 1 MiB outside public/) off the branch.

usage: stillsoff.py <line-name> <line-head-sha> <stamp>
Reads the staged changes against HEAD; every ADDED file under reference/ that is a picture or video, and every added
file over 1 MiB outside public/, is removed from the index and the work tree. Each report folder
(reference/qa-reports/<X>/) gets a STILLS-OFF-MAIN.md section naming them (paths relative to the folder) and the head
that keeps them. Prints the count per folder.
"""
import os
import subprocess
import sys
from collections import defaultdict

PICS = ('.png', '.jpg', '.jpeg', '.gif', '.webp', '.webm', '.mp4', '.mov')
MIB = 1 << 20

name, head, stamp = sys.argv[1], sys.argv[2], sys.argv[3]
out = subprocess.run(['git', 'diff', '--cached', '--name-status', '--diff-filter=A', '-z', 'HEAD'],
                     capture_output=True, check=True).stdout.decode()
parts = [p for p in out.split('\0') if p]
added = [parts[i + 1] for i in range(0, len(parts), 2)]
drop = []
for path in added:
    size = int(subprocess.run(['git', 'cat-file', '-s', ':' + path], capture_output=True, check=True,
                              text=True).stdout.strip())
    pic = path.startswith('reference/') and path.lower().endswith(PICS)
    big = size > MIB and not path.startswith('public/')
    if pic or big:
        drop.append((path, size, pic, big))

groups = defaultdict(list)
for path, size, pic, big in drop:
    bits = path.split('/')
    if len(bits) > 3 and bits[0] == 'reference' and bits[1] == 'qa-reports':
        folder = '/'.join(bits[:3])
    else:
        folder = os.path.dirname(path)
    groups[folder].append((os.path.relpath(path, folder), size, pic, big))

for path, _s, _p, _b in drop:
    subprocess.run(['git', 'rm', '-q', '--cached', '--', path], check=True)
    try:
        os.remove(path)
    except FileNotFoundError:
        pass

for folder, items in sorted(groups.items()):
    md = os.path.join(folder, 'STILLS-OFF-MAIN.md')
    pics = sum(1 for i in items if i[2])
    bigs = sum(1 for i in items if i[3])
    total = sum(i[1] for i in items)
    lines = []
    if not os.path.exists(md):
        lines.append(f'# Files kept off main (REL-48, {stamp})\n')
    else:
        lines.append(f'\n## REL-48, {stamp}\n')
    lines.append(f'\nThese report files were left out when {name} (`{head}`) was squashed into the 0.10.16 release (the release '
                 'brief: no level-branch history and no report pictures reach main; and no file over 1 MiB added outside public/). '
                 f'They stay, unchanged, in the history of that branch: `git show {head}:<path>`.\n\n'
                 f'{pics} pictures, {bigs} files over 1 MiB, {total} B in all:\n\n')
    for rel, size, _p, _b in sorted(items):
        lines.append(f'- `{rel}` ({size} B)\n')
    with open(md, 'a') as fh:
        fh.write(''.join(lines))
    subprocess.run(['git', 'add', '--', md], check=True)
    print(f'stillsoff: {folder}: {len(items)} files ({pics} pictures, {bigs} over 1 MiB, {total} B)')
print(f'stillsoff: {len(drop)} files left off in all')
