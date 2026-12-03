# ENG-PERCH-b: the size each listed perch piece's frame is drawn at under the footing rule (k = (box w + 8) / walk span), from ENG-PERCH-a's
# scan of every listed stage (layouts 1-16, both settings): drawn height in Pokey heights (89.1 units) and k (drawn px per art px), and the
# same for today's draw (w = max(120, right - trunk + 70)). Frames and footing from the inventory json as emitted.
import sys, json, glob, statistics as st
POKEY = 89.1
foot = {}
for fn in glob.glob('src/game/art/inventory/w*.json'):
    d = json.load(open(fn)); c = d['cols']
    for r in d['rows']:
        o = dict(zip(c, r))
        fr = str(o.get('frame') or '')
        if (fr == 'perch' or fr.startswith('perch ')) and ('kits/w' in o['file'] or 'props-atlas' in o['file']):
            w = 1 if 'props-atlas' in o['file'] else int(o['file'].split('kits/w')[1].split('.')[0])
            foot[w] = (o['w'], o['h'], o['walk_y'], o['walk_x0'], o['walk_x1'])
by = {}
for fn in sys.argv[1:]:
    for line in open(fn):
        p = line.split('\t')
        if len(p) < 15 or '-' not in p[0]: continue
        st_id = p[0]; wd = int(st_id.split('-')[0])
        if wd == 2: continue  # ladder stage: never drawn (ENG-PERCH-a drawpath)
        kw = wd if wd in foot and wd != 5 else 1
        x0, x1, trunk = float(p[6]), float(p[7]), float(p[9])
        fw, fh, wy, a, b = foot[kw]
        k = (x1 - x0 + 8) / (b - a)
        kt = max(120, x1 - trunk + 70) / fw
        by.setdefault(wd, []).append((x1 - x0, k, fh * k / POKEY, kt, fh * kt / POKEY))
for wd in sorted(by):
    v = by[wd]
    ks = [q[1] for q in v]; hs = [q[2] for q in v]; kts = [q[3] for q in v]; hts = [q[4] for q in v]
    print(f'W{wd}: {len(v)} pieces, box {min(q[0] for q in v):.0f}-{max(q[0] for q in v):.0f}; NEW k {min(ks):.2f}-{max(ks):.2f} (median {st.median(ks):.2f}), height {min(hs):.1f}-{max(hs):.1f} Pokey (median {st.median(hs):.1f}); TODAY k {min(kts):.2f}-{max(kts):.2f}, height {min(hts):.1f}-{max(hts):.1f} Pokey; pieces with NEW k > today max: {sum(1 for q in v if q[1] > max(kts))}; k > 1 (art upscaled): {sum(1 for q in v if q[1] > 1)}')
print('EXIT 0')
