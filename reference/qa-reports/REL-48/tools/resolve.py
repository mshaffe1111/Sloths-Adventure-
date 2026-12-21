"""resolve.py <path> <spec.py>: replace each conflict block in order with the spec's RES[i] (a str), or 'ours'/'theirs'/'both'."""
import sys, runpy
path, spec = sys.argv[1], sys.argv[2]
RES = runpy.run_path(spec)['RES']
src = open(path, encoding='utf-8').read().split('\n')
out, i, n = [], 0, 0
while i < len(src):
    if src[i].startswith('<<<<<<< '):
        j = i + 1; ours = []
        while not src[j].startswith('|||||||') and not src[j].startswith('======='): ours.append(src[j]); j += 1
        if src[j].startswith('|||||||'):
            while not src[j].startswith('======='): j += 1
        j += 1; theirs = []
        while not src[j].startswith('>>>>>>> '): theirs.append(src[j]); j += 1
        r = RES[n]; n += 1
        if r == 'ours': out += ours
        elif r == 'theirs': out += theirs
        elif r == 'both': out += ours + theirs
        else: out += r.split('\n')
        i = j + 1
        continue
    out.append(src[i]); i += 1
assert n == len(RES), f'{path}: {n} blocks, {len(RES)} resolutions'
open(path, 'w', encoding='utf-8').write('\n'.join(out))
print(f'{path}: {n} blocks resolved')
