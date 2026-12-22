import json, sys
L = json.load(open(sys.argv[1]))
setting = sys.argv[2]; out = sys.argv[3]
lay = L[setting]
START = [0, 1800, 6500, 14090, 20120, 26150, 32180, 35520]
ringY = lambda k: 2400 - 270 * k
NEW = [3550, 4900, 8150, 9720, 11500, 13550, 15600, 17000, 18500, 21050, 22400, 24400, 27600, 28800, 30300, 33700, 34700]
spire = lay['spire']; doors = spire['doors']
SC = 0.22; W = 1500; RH = 150; PAD = 60
rows = []
svg = []
def X(x, k):
    x1 = START[k+1] if k < 6 else 36540
    return PAD + (x - (START[k] - 120)) * (1400 / (x1 - START[k] + 120))
for k in range(0, 7):
    x0, x1 = START[k] - 120, (START[k+1] if k < 6 else lay['width'])
    top = 40 + k * RH
    base = top + 70
    Y = lambda y, k=k: base + (y - ringY(k)) * 0.22
    svg.append(f'<text x="8" y="{top+12}" font-size="13" font-weight="bold">ring {k}  x {START[k]}..{x1}</text>')
    beats = lay['beats']
    for b in beats:
        for f in b.get('floors', []):
            if f['x1'] < x0 or f['x0'] > x1: continue
            if f['y'] not in (ringY(k), ringY(k-1) if k else None) and not (f['y'] < ringY(k) and f['y'] > ringY(k)-300): continue
            a, c = max(f['x0'], x0), min(f['x1'], x1)
            col = '#e08a2c' if f.get('crumble') else ('#7a7a7a' if f['y'] == ringY(k-1) else ('#5b4a3a' if not f.get('thin') else '#3c7d3c'))
            if f['y'] < ringY(k): col = '#8a6fb0'
            h = 6 if f.get('thin') else 10
            svg.append(f'<rect x="{X(a,k):.1f}" y="{Y(f["y"]):.1f}" width="{max(1,(c-a)*(1400/((START[k+1] if k<6 else 36540)-START[k]+120))):.1f}" height="{h}" fill="{col}"/>')
        for g in b.get('gusts', []):
            if g['floor'] != ringY(k): continue
            svg.append(f'<rect x="{X(g["x0"],k):.1f}" y="{Y(g["floor"]-g["up"]):.1f}" width="{(g["x1"]-g["x0"])*(1400/((START[k+1] if k<6 else 36540)-START[k]+120)):.1f}" height="{g["up"]*0.22:.1f}" fill="#4aa3ff" opacity="0.25"/>')
            svg.append(f'<text x="{X((g["x0"]+g["x1"])/2,k):.1f}" y="{Y(g["floor"]-g["up"])+12:.1f}" font-size="11" fill="#1d5fa8" text-anchor="middle">gust {"→" if g["dir"]>0 else "←"}</text>')
        for p in b.get('patience', []):
            if p['floor'] != ringY(k): continue
            svg.append(f'<rect x="{X(p["x0"],k):.1f}" y="{Y(p["floor"])-14:.1f}" width="{(p["x1"]-p["x0"])*(1400/((START[k+1] if k<6 else 36540)-START[k]+120)):.1f}" height="12" fill="#2fa84f" opacity="0.6"/><text x="{X(p["x0"],k):.1f}" y="{Y(p["floor"])-17:.1f}" font-size="10" fill="#1d7a35">frond stand</text>')
        for r in b.get('roots', []):
            if r['floor'] != ringY(k): continue
            svg.append(f'<line x1="{X(r["x0"],k):.1f}" x2="{X(r["x1"],k):.1f}" y1="{Y(r["floor"]-r["up"]):.1f}" y2="{Y(r["floor"]-r["up"]):.1f}" stroke="#2e7d32" stroke-width="3"/><text x="{X(r["x0"],k):.1f}" y="{Y(r["floor"]-r["up"])-3:.1f}" font-size="10" fill="#2e7d32">vine band</text>')
        for s in b.get('says', []):
            if not (x0 <= s['x'] <= x1): continue
            svg.append(f'<text x="{X(s["x"],k):.1f}" y="{base-48:.1f}" font-size="10" fill="#555" text-anchor="middle">Dot ✎</text>')
        for c in b.get('climbs', []):
            if not (x0 <= c['x'] <= x1): continue
            svg.append(f'<line x1="{X(c["x"],k):.1f}" x2="{X(c["x"],k):.1f}" y1="{Y(c["top"]):.1f}" y2="{Y(c["bottom"]):.1f}" stroke="#6b8e23" stroke-width="2" stroke-dasharray="3,2"/>')
        for f in b.get('flags', []):
            if not (x0 <= f['x'] <= x1): continue
            svg.append(f'<line x1="{X(f["x"],k):.1f}" x2="{X(f["x"],k):.1f}" y1="{Y(f["floor"]):.1f}" y2="{Y(f["floor"])-26:.1f}" stroke="#000" stroke-width="2"/><polygon points="{X(f["x"],k):.1f},{Y(f["floor"])-26:.1f} {X(f["x"],k)+12:.1f},{Y(f["floor"])-21:.1f} {X(f["x"],k):.1f},{Y(f["floor"])-16:.1f}" fill="#000"/><text x="{X(f["x"],k):.1f}" y="{Y(f["floor"])+24:.1f}" font-size="10" text-anchor="middle">{f["x"]}</text>')
    for d in doors:
        if d['y'] != ringY(k): continue
        for xx, lab in ((d['x'], 'door' if d.get('to') else 'DEAD END'), (d.get('to'), 'far mouth')):
            if xx is None or not (x0 <= xx <= x1): continue
            svg.append(f'<rect x="{X(xx,k)-4:.1f}" y="{Y(d["y"])-30:.1f}" width="8" height="30" fill="#6a1b9a"/><text x="{X(xx,k):.1f}" y="{Y(d["y"])-34:.1f}" font-size="10" fill="#6a1b9a" text-anchor="middle">{lab}</text>')
    for nx in NEW:
        if not (START[k] <= nx < (START[k+1] if k < 6 else 99999)): continue
        y = Y(ringY(k))
        svg.append(f'<line x1="{X(nx,k):.1f}" x2="{X(nx,k):.1f}" y1="{y:.1f}" y2="{y-26:.1f}" stroke="#d00" stroke-width="2.5"/><polygon points="{X(nx,k):.1f},{y-26:.1f} {X(nx,k)+12:.1f},{y-21:.1f} {X(nx,k):.1f},{y-16:.1f}" fill="#d00"/><text x="{X(nx,k):.1f}" y="{y+24:.1f}" font-size="11" font-weight="bold" fill="#d00" text-anchor="middle">{nx}</text>')
    if k == 0:
        svg.append(f'<text x="{X(lay["spawn"]["x"],0):.1f}" y="{Y(ringY(0))-30:.1f}" font-size="10" text-anchor="middle">spawn</text>')
    if k == 6:
        svg.append(f'<text x="{X(lay["exit"]["x"],6):.1f}" y="{Y(ringY(7))-6:.1f}" font-size="10" fill="#b8860b" text-anchor="middle">her door (exit {lay["exit"]["x"]})</text>')
H = 40 + 7 * RH + 60
legend = '<text x="8" y="%d" font-size="12">BLACK flag: laid today (one a ring). RED flag: proposed (step 2a). green shelf: the ring; brown: ground block/pillar; grey: the ring below (catch zones); orange: crumbling ledge; blue: gust lane; purple: buttress / door; dashed: climbing vine</text>' % (H - 20)
open(out, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" style="background:#fff;font-family:sans-serif"><text x="8" y="22" font-size="15" font-weight="bold">4-9 {setting}: the flags, each ring\'s own stretch (each ring scaled to fit)</text>' + ''.join(svg) + legend + '</svg>')
