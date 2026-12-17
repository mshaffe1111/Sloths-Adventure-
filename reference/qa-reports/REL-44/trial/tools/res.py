# usage: res.py FILE IDX RESOLUTION_FILE  -> replaces conflict block IDX (0-based) with resolution text (exact)
# special: RESOLUTION 'ours' / 'theirs' / 'both' (ours then theirs) / 'both-rev'
import sys, re
f, idx, res = sys.argv[1], int(sys.argv[2]), sys.argv[3]
lines = open(f, encoding='utf-8').read().split('\n')
out = []; i = 0; k = -1
while i < len(lines):
    l = lines[i]
    if l.startswith('<<<<<<< '):
        k += 1
        j = i + 1; ours = []; base=[]; theirs = []; mode = 'o'
        while not lines[j].startswith('>>>>>>> '):
            if lines[j].startswith('||||||| '): mode = 'b'
            elif lines[j] == '=======': mode = 't'
            else: (ours if mode == 'o' else base if mode=='b' else theirs).append(lines[j])
            j += 1
        if k == idx:
            if res == 'ours': out += ours
            elif res == 'theirs': out += theirs
            elif res == 'both': out += ours + theirs
            elif res == 'both-rev': out += theirs + ours
            else:
                t = open(res, encoding='utf-8').read()
                if t.endswith('\n'): t = t[:-1]
                out += t.split('\n')
        else:
            out += lines[i:j+1]
        i = j + 1
        continue
    out.append(l); i += 1
if k < idx: sys.exit('no block %d' % idx)
open(f, 'w', encoding='utf-8').write('\n'.join(out))
print('resolved block', idx, 'of', k+1, 'in', f)
