#!/usr/bin/env python3
# split8.py: GitHub's whole candidate run (candidate.yml + gates.yml) in 8 parts of equal time, one a machine; part 0 is REL-52's. Written by no hash: the tree it is started in says what there is.
#   python3 split8.py plan           the parts, the sum check, the plan's id (the same id on every machine = the same cut)
#   python3 split8.py run N OUT      runs part N; started again it goes on where it stopped; red ones are named as they come; the last lines are the report
#   python3 split8.py add OUT...     adds up all parts (REL-52)
import sys, os, re, json, subprocess, hashlib, time, threading
N = 8
TIMES = '''
tools/engine/libstage.test.ts 2119, gen2/darkBotsLip 1437, gen2/darkBotsCatch 1416, gen2/worlds/w3Sig31w 1400, gen2/worlds/w3Sig31v 1389
gen2/worlds/w3Puff31 1334, gen2/worlds/w3Sig31t 1275, gen2/worlds/w3Sig31 1237, gen2/worlds/w3Tower 1200, gen2/worlds/w3TowerDark 1200, gen2/dark 1136
w1Overhang 1037, tools/engine/registrycheck.test.ts 972, stageQuality 786, tools/inspect/tierBots.test.ts 707, w5RealReachEasy 675, gen2/darkBots 628
easyMode 623, gen2/hazardAsks 618, gen2/worlds/w3Teach31 556, gen2/graph 544, fallEnds 489, gen2/flagClear 489, tools/inspect/riverRide.test.ts 475
gen2/softDip 450, tools/engine/seedlist.test.ts 449, gen2/worlds/w3Noise 446, w5RealReach 441, dressLookalike 420, skills 388
tools/engine/finishProbe.test.ts 371, levels 365, tools/inspect/gaitBare.test.ts 353, handMadePace 311, behindHimPlay 301, gen2/nodeMix 275
gen2/worlds/w3Sky31 275, zones 265, petals 259, padsRow 256, heldBots 248, bentTree 240, directLevel95 240, directLevel97 240, flipStep 240
hoardRooms 240, mudCoat 240, plateRoad 240, tools/inspect/padRide.test.ts 233, gen2/worlds/w3 230, tools/inspect/snapperTaught.test.ts 226
w4Stage46 216, directLevel67 213, gen2/worlds/w3ThornGaps31 213, tools/inspect/lianaRide.test.ts 206, gen2/w3HazardAsks 205, riseRooms 201
vineSelfSwing 195, gen2/game 194, gen2/rootBots 186, gen2/worlds/w3Thorns 184, rollGuard 181, directLevel71 175, tools/inspect/gaitLearn.test.ts 168
troopLevel 167, tools/inspect/wheelRide.test.ts 166, gen2/worlds/w3HurtShelf 158, finds 157, directLevel38 156, gen2/worlds/w1Chain 150
gen2/chaseLay 147, w4RealReach 146, flowerReach 138, directLevel74 133, gen2/worlds/w3Root 132, tools/inspect/pacerRespawn.test.ts 132, tipBand 131
directLevel77 130, gen2/worlds/w3HurtLine 129, gen2/worlds/w3Level 129, gen2/wheel 119, realPlay 119, airBound 118, meecaWall 118, gen2/lureBots 116
walkUnderSlot 116, anyLayout 113, emberBranch 113, w4Water 112, directLevel34 109, wayBack 109, artUse 108, gen2/judgedDrop 107
tools/inspect/snapperBonk.test.ts 102, neighbours 101, gen2/w8Swing 99, w1BounceTeach 99, ascentFair 98, w5ReachPieces 96, leap 94, gen2/sporeBots 89
gen2/tower 89, w4Catch 89, gen2/rootRow 88, letGoCue 88, w4Puzzles 88, gen2/towerFoot 87, moonRow 86, gen2/w6SwingRoute 85, stickInsect 84, routeTime 83
firsttimerKnows 82, tools/inspect/hopJudged.test.ts 81, botsWorld5Air 80, gen2/w6Swing 80, w4Stage44 80, fxLoad 79, gen2/legsLay 77
tools/inspect/gaitBots.test.ts 77, tools/inspect/snapRide.test.ts 76, gen2/softFalls11 75, swoop 74, waitedFor 74, openWater 73, w5ChairsHard 73
botsRoomSkills 70, lightRow 69, rolling 69, waysCheck 68, gen2/pacerLay 67, tools/inspect/rowWheels.test.ts 67, plainWalk 66, w4Stage49 66
gen2/w8Game 65, hall 64, rudeRow 64, art/invDress 63, gen2/towerBeds 63, directLevel57 62, directLevel76 62, dressLoad 62, rockEdgeAll 62
gen2/pitJoinWall 61, pickups 61
'''
T = {}
for w in TIMES.replace('\n', ', ').split(', '):
    if w.strip(): n, s = w.strip().rsplit(' ', 1); T[n if '/' in n and '.' in n else 'src/game/' + n + '.test.ts'] = int(s)
sh = lambda *a: subprocess.run(a, capture_output=True, text=True, check=True).stdout
def die(m): print('STOP: ' + m); sys.exit(1)
def plan():
    files = sh('git', 'ls-files').split('\n'); Y = lambda f: open('.github/workflows/' + f).read()
    ask = lambda f: [t for t in next(l for l in Y(f).split('\n') if '--test-shard' in l).split() if t.endswith('.ts')]
    if ask('candidate.yml') != ask('deploy.yml'): die('candidate.yml and deploy.yml ask different tests')
    tests = set()
    for g in ask('candidate.yml'):
        m = [f for f in files if re.match('^' + re.escape(g).replace(r'\*\*', '[^/]+').replace(r'\*', '[^/]*') + '$', f)]
        if not m: die('no file for ' + g)
        tests |= set(m)
    units = json.load(open('tools/engine/rolled.units.json'))['units']; tests |= {u['test'] for u in units if 'test' in u}; tests.add('tools/testlink/toyblank.test.ts')
    tests |= {f for f in files if re.match(r'^tools/(perf/|store/)?[^/]+\.test\.(mjs|ts)$', f)}
    if [f for f in tests if f not in files]: die('missing: ' + str([f for f in tests if f not in files]))
    n = len(json.loads(sh('npx', 'tsx', 'tools/engine/registrycheck.ts', '--shards').strip().split('\n')[-1]))
    jobs = [('seedlists %d/%d' % (i, n), 9200 // n, 'set -o pipefail; L=$(npx tsx tools/engine/registrycheck.ts --lists --shard %d/%d) || exit 1; while read -r s p <&3; do echo "== $s${p:+ $p}"; npx tsx tools/engine/seedlist.ts "$s" --check ${p:+--part "$p"} || exit 1; done 3<<< "$L"' % (i, n)) for i in range(1, n + 1)]
    jobs += [('paintcheck %d/3' % i, 540, 'npx tsx tools/engine/paintcheck.ts --part %d/3' % i) for i in range(3)] + [('slotcheck', 420, 'npx tsx tools/engine/slotcheck.ts --layouts 16')]
    jobs += [(u['id'], int(u['minutes'] * 60), u['run']) for u in units if 'run' in u and u['id'] != 'buildcheck'] + [('coverage', 138, 'npx tsx tools/difficulty/coveragecheck.ts'), ('greencheck', 47, 'node tools/perf/greencheck.mjs')]
    B = 'RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build && CHUNKCHECK_BASE=/Sloths-Adventure-/ node tools/perf/chunkcheck.mjs && node tools/perf/filelist.mjs dist --walk'
    alone = {1: [('drawcheck', 1380, 'node tools/perf/drawcheck.mjs')], 2: [('clipcheck', 900, 'CLIPCHECK_OUT=$O/clip node tools/perf/clipcheck.mjs')], 3: [('build, chunkcheck, picture lists walked', 330, B), ('kbdcheck', 181, 'node tools/perf/kbdcheck.mjs'), ('buildcheck', 30, 'node tools/perf/buildcheck.mjs')]}
    # REL-52's own: they read the whole history, or the art branches
    P = {0: [('tsc', 12, 'npx tsc --noEmit'), ('artcheck', 7, 'node tools/perf/artcheck.mjs'), ('knowncheck', 2, 'node tools/perf/knowncheck.mjs'), ('generality', 2, 'npx tsx tools/engine/generalitycheck.ts'), ('roadmap', 36, 'node tools/roadmapcheck.mjs'), ('timecheck', 9, 'node tools/timecheck.mjs')]}
    # every line gates.yml runs is one of these jobs, or sets a runner up
    known = ['npx tsc', 'artcheck', 'vite build', 'chunkcheck', 'knowncheck', 'generalitycheck', 'coveragecheck', 'roadmapcheck', 'timecheck', 'filelist.mjs dist --walk', 'toyblank', 'greencheck', 'clipcheck', 'kbdcheck', 'drawcheck', '--shards --print', 'seedlist.ts "$s" --check', 'paintcheck.ts --part', 'slotcheck.ts --layouts 16', 'rolledplan.ts --run', 'npm install --no-']
    for l in Y('gates.yml').split('\n'):
        m = re.match(r'^\s+(- )?run: (.*)', l)
        if m and not any(k in m.group(2) for k in known): die('gates.yml runs what no part has: ' + m.group(2))
    mine = {'src/game/art/inventory.test.ts', 'tools/engine/seedlist.test.ts'}  # (the second one makes a whole second checkout: 5 GB)
    cost = lambda f: T.get(f, 7) if f in T or not re.search(r'directLevel9[5-9]|hoardRooms|plateRoad|mudCoat|bentTree|flipStep', f) else 200
    rows = [('test', f, cost(f), 'npx tsx --test ' + f) for f in tests - mine] + [('job',) + j for j in jobs]; rows.sort(key=lambda r: (-r[2], r[1]))
    pool = {i: 0 for i in range(1, N + 1)}; last = {i: sum(j[1] for j in alone.get(i, [])) for i in pool}; out = {i: [] for i in pool}
    for r in rows:
        i = min(pool, key=lambda i: (pool[i] / 4 + last[i], i)); pool[i] += r[2]; out[i].append(r)
    for i in out: out[i] += [('alone',) + j for j in alone.get(i, [])]
    out[0] = [('job',) + j for j in P[0]] + [('test', f, 5, 'npx tsx --test ' + f) for f in sorted(mine)]
    names = [r[1] for i in out for r in out[i]]
    if len(names) != len(set(names)) or {r[1] for i in out for r in out[i] if r[0] == 'test'} != tests: die('the sum is wrong')
    return out, tests, {i: (pool[i] / 4 + last[i]) / 60 for i in pool}, hashlib.sha256('\n'.join('%d\t%s\t%s' % (i, r[1], r[3]) for i in sorted(out) for r in out[i]).encode()).hexdigest()[:12]
def head(): return sh('git', 'rev-parse', 'HEAD').strip()
def said(o): return [l.rstrip('\n').split('\t') for l in open(o + '/results.tsv')] if os.path.exists(o + '/results.tsv') else []
def report(k, o, rows, pid):
    R = {r[2]: r for r in said(o)}; red = [r for r in R.values() if r[3] != '0']; lack = [r[1] for r in rows if r[1] not in R]
    print('PART %d of tree %s, plan %s: asked %d, answered %d, red %d, tests passed in them %d, seconds of work %d' % (k, head(), pid, len(rows), len(R), len(red), sum(int(r[4]) for r in R.values()), sum(int(r[6]) for r in R.values())))
    for r in red: print('RED  exit %s  %s  (%s of its tests)  %s/red/' % (r[3], r[2], r[5], o))
    if lack: print('NOT ANSWERED: ' + ', '.join(lack[:20]))
    print('WHOLE, GREEN' if not red and not lack else 'NOT WHOLE' if lack else 'WHOLE, WITH RED')
def run(k, o):
    dirty = [l for l in sh('git', 'status', '--porcelain', '--untracked-files=no', '--', 'src', 'tools', '.github', 'package.json', 'index.html').split('\n') if l]
    if dirty: die('the tree is not clean: ' + str(dirty[:5]))
    o = os.path.abspath(o); os.makedirs(o + '/red', exist_ok=True); out, tests, mins, pid = plan(); rows = out[k]; at = head()
    if any(r[0] != at or r[1] != str(k) for r in said(o)): die(o + ' holds another tree or part')
    done = {r[2] for r in said(o)}; todo = [r for r in rows if r[1] not in done]; lock = threading.Lock(); env = dict(os.environ, O=o)
    print('tree %s, plan %s, part %d: %d to do, about %.0f min' % (at, pid, k, len(todo), mins.get(k, 1.5)), flush=True)
    def one(r):
        t = time.time(); lg = o + '/red/' + re.sub(r'[^\w.-]', '_', r[1]) + '.log'
        with open(lg, 'w') as f:
            try: c = subprocess.run(['bash', '-c', r[3]], stdout=f, stderr=subprocess.STDOUT, env=env, timeout=7000).returncode
            except subprocess.TimeoutExpired: c = 124
        x = open(lg, errors='replace').read(); g = lambda w: (re.findall(r'^(?:# |ℹ )' + w + r' (\d+)', x, re.M) or ['0'])[-1]
        if r[0] == 'test' and c == 0 and g('pass') == '0': c = 99  # (it ran nothing)
        with lock:
            open(o + '/results.tsv', 'a').write('\t'.join([at, str(k), r[1], str(c), g('pass'), g('fail'), '%d' % (time.time() - t)]) + '\n')
            if c: print('RED  exit %d  %s\n%s' % (c, r[1], '\n'.join([l[:240] for l in x.split('\n') if re.search(r'^\s*not ok|✗|^\s+error:|Error:', l)][:8])), flush=True)
            else: os.remove(lg)
    q = [r for r in todo if r[0] != 'alone']
    def work():
        while True:
            with lock:
                if not q: return
                r = q.pop(0)
            one(r)
    w = [threading.Thread(target=work) for _ in range(4)]; [x.start() for x in w]; [x.join() for x in w]
    for r in todo:
        if r[0] == 'alone': one(r)
    if head() != at: die('the tree moved while it ran')
    report(k, o, rows, pid)
def add(dirs):
    out, tests, mins, pid = plan(); all_ = [r for d in dirs for r in said(d)]; trees = {r[0] for r in all_}; want = [(str(i), r[1]) for i in out for r in out[i]]; got = [(r[1], r[2]) for r in all_]
    print('trees %s, plan %s: asked %d (%d test files), answered %d, twice %d, not answered %d, not asked %d, red %d' % (sorted(trees), pid, len(want), len(tests), len(set(got)), len(got) - len(set(got)), len(set(want) - set(got)), len(set(got) - set(want)), sum(r[3] != '0' for r in all_)))
    for r in all_:
        if r[3] != '0': print('RED part %s exit %s %s' % (r[1], r[3], r[2]))
    for p, n in sorted(set(want) - set(got))[:40]: print('NOT ANSWERED part %s %s' % (p, n))
if len(sys.argv) < 2 or sys.argv[1] == 'plan':
    out, tests, mins, pid = plan(); print('tree %s, plan %s: %d test files and %d other jobs, each in exactly one part' % (head(), pid, len(tests), sum(r[0] != 'test' for i in out for r in out[i])))
    for i in sorted(out): print('part %d: %d test files, about %.0f min; %s' % (i, sum(r[0] == 'test' for r in out[i]), mins.get(i, 1.5), ', '.join(r[1] for r in out[i] if r[0] != 'test') or 'tests only'))
elif sys.argv[1] == 'run': run(int(sys.argv[2]), sys.argv[3])
elif sys.argv[1] == 'add': add(sys.argv[2:])
