import os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
H='/home/user/Sloths-Adventure-'; S='/tmp/claude-0/s/008938262845/scratchpad'
P=[
('turn: the rage gradient made each frame','lairKit.ts','fillAlong(ctx, keptGradient(owner, key * 2 + 1, () => make(1)), x0','fillAlong(ctx, make(1), x0'),
('turn: the rage laid at full, not at k','lairKit.ts',"  if (part) ctx.globalAlpha = was * k;\n  ctx.fillStyle","  ctx.fillStyle"),
('turn: the rage never kept apart from the calm (same key)','lairKit.ts','ctx.fillStyle = keptGradient(owner, key * 2 + 1, () => make(1));','ctx.fillStyle = keptGradient(owner, key * 2, () => make(1));'),
('boards: one shade for all','lairReaverObjects.ts','fillTurnRect(ctx, BOARDS, sd, k','fillTurnRect(ctx, BOARDS, 0, k'),
('boards 10-10: one shade for all','lairWarcampObjects.ts','fillTurnRect(ctx, BOARDS, sd, k','fillTurnRect(ctx, BOARDS, 0, k'),
('5-10 loam: the rage keeps the calm soil','lairQueenObjects.ts','keptGradient(p, hot ? 1 : 0,','keptGradient(p, 0,'),
('5-10 branch: the rage keeps the calm wood','lairQueenObjects.ts','keptGradient(BRANCH, k > 0.5 ? 1 : 0,','keptGradient(BRANCH, 0,'),
('vignette: its colour left out of the key','lairKit.ts','* 65536 + hue,','* 65536,'),
('vignette: its shape left out of the key','lairKit.ts','Math.round(r1 * 1000)) * 65536','0) * 65536'),
('crater: frozen glow','lairArt.ts','keptGradient(CRATER, hot,','keptGradient(CRATER, 0,'),
('eggs: frozen glow','lairArt.ts','keptGradient(EGG, glow,','keptGradient(EGG, 0,'),
('eyes: frozen flicker','bossEntrance.ts','keptGradient(er, flick,','keptGradient(er, 0,'),
('line glow: its colour left out','lairKit.ts','const key = `${color}|${blur}','const key = `${blur}'),
('line glow: its px left out','lairKit.ts','|${lineW}|${step}`','|${lineW}`'),
('line glow: a lost context never seen','lairKit.ts',"if (!b || canvasLost(b.cv, 'lair line glow'))",'if (!b)'),
('name glow: a new name keeps the old pictures alive','bossEntrance.ts','    for (const cv of nameGlows.values()) cv.width = cv.height = 0;\n',''),
('name glow: its size left out','bossEntrance.ts','const whose = `${color}|${step}`;','const whose = color;'),
('name glow: a lost context never seen','bossEntrance.ts',"if (!cv || canvasLost(cv, 'boss name glow'))",'if (!cv)'),
('name glow: shadowBlur back on the frame','bossEntrance.ts','      nameGlow(ctx, ln,','      ctx.shadowBlur = 24;\n      nameGlow(ctx, ln,'),
('fronds: a gradient a leaflet','artKit.ts','fillAlong(ctx, side < 0 ? pair[0] : pair[1], px, py, ex, ey);','leafletGrads.delete(t); fillAlong(ctx, leafletPair(ctx, t)[side < 0 ? 0 : 1], px, py, ex, ey);'),
('crown: merged when see-through','artKit.ts','const merge = opaqueMerge(ctx, t.dark, t.mid) && opaqueMerge(ctx, t.light);','const merge = true;'),
('fillAlong: not undone','artKit.ts','  ctx.transform(dy / q, dx / q, -dx / q, dy / q, (dx * y0 - dy * x0) / q, -(dx * x0 + dy * y0) / q);\n',''),
('trunks: made each frame','terrain.ts','  const g = keptGradient(t, Math.round(narrow * 100), () => {','  const g = keptGradient({}, Math.round(narrow * 100), () => {'),
]
def run(i):
    name,f,a,b=P[i]; d=f'{S}/mut/{i}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d+'/src')
    for x in ('package.json','tsconfig.json'): shutil.copy(f'{H}/{x}',d)
    for x in ('node_modules','reference','tools','public'): os.symlink(f'{H}/{x}',f'{d}/{x}')
    for x in os.listdir(f'{H}/src'):
        (shutil.copytree(f'{H}/src/{x}',f'{d}/src/{x}') if x=='game' else os.symlink(f'{H}/src/{x}',f'{d}/src/{x}'))
    p=f'{d}/src/game/{f}'; s=open(p).read()
    if s.count(a)!=1: return f'{i:2} BADPLANT {name}: found {s.count(a)}'
    open(p,'w').write(s.replace(a,b))
    r=subprocess.run(['npx','tsx','--test','src/game/drawCountsLair.test.ts'],cwd=d,capture_output=True,text=True,timeout=170).stdout
    bad=[l[7:] for l in r.split('\n') if l.startswith('not ok')]
    shutil.rmtree(d,ignore_errors=True)
    return f"{i:2} {'RED  ' if bad else 'GREEN'} {name} :: {' | '.join(b[:90] for b in bad)}"
pick=[int(x) for x in sys.argv[1:]] or range(len(P))
with ThreadPoolExecutor(3) as ex:
    for l in ex.map(run,pick): print(l,flush=True)
