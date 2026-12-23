# plants for spireWays / spireMoves: each fault put into a copy of the game, the test must go red. python3 plants.py <repo> <copy dir> > plants.txt
import subprocess, sys, os, shutil
R, C = sys.argv[1], sys.argv[2]
A, B, X = 'src/game/spire/spireArt.ts', 'src/game/engine.ts', 'src/game/spire/spireCtx.ts'
L = 'src/game/spire/spireClimb.ts'
V = 'src/game/direct/level49.ts'
P = [
 ('the climbs not drawn', B, "    drawSpireClimbs(w, this.vines, view);\n", "", 'spireWays'),
 ('one climb left out (the last)', L, "  for (const v of vines) {\n    if (v.vineType !== 'tree_climb' || v.off) continue;", "  for (const v of vines) {\n    if (v.vineType !== 'tree_climb' || v.off || v === vines[vines.length - 1]) continue;", 'spireWays'),
 ('a ladder that stops short of the ledge it leads to', L, "const top = v.topY - LADDER.over,", "const top = v.topY + 40,", 'spireWays'),
 ('the walls not drawn', A, "  if (b?.column) drawColumns(ctx, s, v, b.column, ledges, false);\n", "", 'spireWays'),
 ('a wall that runs on down past its ledge', A, "end = q.floor === null ? bed : Math.min(bed, q.floor)", "end = bed", 'spireWays'),
 ('the feet left out', A, "  if (b?.column) drawColumns(ctx, s, v, b.column, ledges, true);\n", "", 'spireWays'),
 ('the feet behind the ledges', A, "  if (b?.ledges) drawLedges(ctx, s, v, b, b.ledges, drawn, false);\n", "  if (b?.column) drawColumns(ctx, s, v, b.column, ledges, true);\n  if (b?.ledges) drawLedges(ctx, s, v, b, b.ledges, drawn, false);\n  if (1 > 0) { ctx.restore(); return; }\n", 'spireWays'),
 ('a ledge cut at a wall', A, "p.type !== 'fragile' && !isColumn(p));", "p.type !== 'fragile' && !isColumn(p)).slice(0, -1);", 'spireWays'),
 ('a wall with no side', A, "    if (near !== null) sideStone(ctx, s, v, pics.side, near, 0, y0, end - y0, COLUMN.flank, v0, vh, band);\n", "", 'spireWays'),
 ("a ledge's own end not drawn", A, "  if (b?.ledgeEnd) drawLedgeEnds(ctx, s, v, b.ledgeEnd, drawn);\n", "", 'spireWays'),
 ("a hair of the wall's front down its edge", A, "  if (!faceSeen(s, a0, a1)) return;\n", "", 'spireWays'),
 ("the backdrop's foot bare", B, "    drawFarCloud(ctx, this.camera.x", "    if (vh < 0) drawFarCloud(ctx, this.camera.x", 'spireWays'),
 ('the look down a bare tower', B, 'look: !!this.panelLook }', 'look: false }', 'spireWays'),
 ('the climbed rings drawn in play', B, 'look: !!this.panelLook }', 'look: true }', 'spireWays'),
 ('the faces not drawn', A, "  if (b?.faces && s.faces) drawFaces(ctx, s, v, b.faces);\n", "", 'spireWays'),
 ('the faces over the ledges', A, "  if (b?.ledgeEnd) drawLedgeEnds(ctx, s, v, b.ledgeEnd, drawn);\n", "  if (b?.faces && s.faces) drawFaces(ctx, s, v, b.faces);\n  if (b?.ledgeEnd) drawLedgeEnds(ctx, s, v, b.ledgeEnd, drawn);\n", 'spireWays'),
 ('a window across a door', V, "['windowTwin', 337, 134]", "['windowTwin', 420, 134]", 'spireWays'),
 ('one banner on two rings', V, "['bannerTorn', 512, 114]", "['nestHole', 512, 126]", 'spireWays'),
 ('the old wall of eight courses', A, 'WALL_H = 16 * COURSE;', 'WALL_H = 6 * COURSE;', 'spireWays'),
 ("a ledge's side by a gap at the front", A, 'shows: [0.95, 1.2]', 'shows: [0, 0.01]', 'spireWays'),
 ('a ledge whose end stone begins too soon', A, "out.u = (LIP.cap + LIP.mid + LIP.cap - (w - d)) * TS;", "out.u = (LIP.cap + LIP.mid + LIP.cap - (w - d) - 12) * TS;", 'spireWays'),
 ('a wide picture placed whole', X, "    if (this.round(img, a)) return;\n", "", 'spireMoves'),
 ('a picture lifted 1.5 px at the rim alone', X, "Y = (q: number) => (m[5] - v.camY - R * (1 - Math.cos(q)) * TILT_SIN) * k;", "Y = (q: number) => (m[5] - v.camY - R * (1 - Math.cos(q)) * TILT_SIN) * k - (q > 1.17 ? 1.5 : 0);", 'spireMoves'),
 ('the slices laid flat (no lift)', X, "Y = (q: number) => (m[5] - v.camY - R * (1 - Math.cos(q)) * TILT_SIN) * k;", "Y = (q: number) => (m[5] - v.camY + 0 * q) * k;", 'spireMoves'),
]
COPIES = [f'{C}/{i}' for i in range(3)]
for c in COPIES:
    shutil.rmtree(c, ignore_errors=True); os.makedirs(c); shutil.copytree(R + '/src', c + '/src')
    for d in ('node_modules', 'tools', 'reference'): os.symlink(f'{R}/{d}', f'{c}/{d}')
    for f in ('package.json', 'tsconfig.json'): shutil.copy(R + '/' + f, c)
only = {'spireMoves': ['--test-name-pattern=stands on a ledge|words stay level|projecting context']}
def run(c, t):
    r = subprocess.run(['node', '--import', 'tsx', '--test', *only.get(t, []), f'src/game/{t}.test.ts'], cwd=c, capture_output=True, text=True, timeout=100).stdout
    return [l.strip()[:230] for l in r.split('\n') if l.startswith('not ok')], [l.strip()[:260] for l in r.split('\n') if l.strip().startswith("error:")]
def work(i):
    out = []
    for name, f, old, new, t in P[i::3]:
        src = open(f'{R}/{f}').read()
        if src.count(old) != 1: out.append(f'NOT PLANTED ({src.count(old)} places) {name}'); continue
        open(f'{COPIES[i]}/{f}', 'w').write(src.replace(old, new)); bad, err = run(COPIES[i], t); open(f'{COPIES[i]}/{f}', 'w').write(src)
        out.append(f"{'RED ' if bad else 'GREEN (THE TEST MISSED IT)'} {name}: {len(bad)} of {t} | {err[0] if err else ''}")
    return out
for t in ('spireWays', 'spireMoves'): print(f'unplanted {t}:', run(COPIES[0], t)[0] or 'green', flush=True)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(3) as ex:
    for o in ex.map(work, range(3)): print('\n'.join(o), flush=True)
