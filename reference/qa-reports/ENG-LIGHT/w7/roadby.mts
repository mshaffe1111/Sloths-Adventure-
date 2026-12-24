// a road from a level's own driver: npx tsx tools/perf/roadby.mts <id> ; every frame [x,y,grounded,pad as object]; then played back headless from the pads alone and held against itself
import fs from 'node:fs';
import '../../src/game/headlessDom.ts';
const { RealPlay, withFixtureConfig } = await import('../../src/game/realPlay.ts');
const { DIRECT_LEVELS } = await import('../../src/game/direct/registry.ts');
const { threadFixtureLevel } = await import('../../src/game/threadFixtureStage.ts');
const { setDifficulty } = await import('../../src/game/difficulty.ts');
const id = process.argv[2], was = RealPlay.prototype.frame, all = new Map<any, any[]>();
let rec = true;
(RealPlay.prototype as any).frame = function (pad: any, ...a: any[]) { const src = (this as any).input?.source; const p = this.p, before = JSON.parse(JSON.stringify(pad ?? {})), G = (this.e as any).pieces?.find((q: any) => q.kind === 'copyHand' && q.fight), op = G && G.fight.part !== (all.get(this) as any)?.part && (all.get(this) as any ?? { part: 'x' }).part !== undefined && ((all.get(this) as any)?.part !== undefined || G.fight.awake && G.fight.part === 'broken') ? G.fight.part : ''; const r = (was as any).call(this, pad, ...a); if (rec) { const q = all.get(this) ?? all.set(this, Object.assign([], { src, seed: 1 }) as any).get(this)!; q.push([Math.round(p.x), Math.round(p.y), p.grounded ? 1 : 0, op ? { ...before, op } : before]); (q as any).src = src; if (G) (q as any).part = G.fight.part; } return r; };
let how = '';
if (id === '7-54') { const m = await import('../../tools/difficulty/level74Hand.ts'); for (const who of ['late', 'sure'] as const) { all.clear(); const r = m.ride74('normal', who, true, 1); how = `${who}: ${JSON.stringify({ out: r.out, s: r.s, lost: r.lost, at: r.at })}`; if (r.out) break; } }
else if (id === '7-53') { const { layout73 } = await import('../../src/game/direct/level73.ts'), { castRun } = await import('../inspect/castBots.ts'); setDifficulty('normal'); DIRECT_LEVELS[id] = { id, layouts: [{ normal: (layout73 as any)('normal', 1), easy: (layout73 as any)('easy', 1) }] }; for (const bot of ['middle', 'expert', 'adult']) { all.clear(); const r: any = withFixtureConfig(threadFixtureLevel(id), () => castRun(bot as never, 'normal' as never, id, 1)); how = `${bot}: ${r.pass} ${r.end} ${r.time}`; if (r.pass) break; } }
else if (id === '7-55') { process.argv.push('--setting', 'normal'); await import('../engine/d75play.ts'); how = 'd75play'; }
else if (id === '7-76') { const m = await import('../inspect/golemRing.ts') as any; const [play, H] = ({ '1': [m.ringPlay, m.HANDS], '2': [m.holesPlay, m.HANDS2], '3': [m.saidPlay, m.HANDS3] } as any)[process.argv[3]]; for (const h of Object.keys(H)) { all.clear(); const r = play(h, 'normal', 1); how = `round ${process.argv[3]} ${h}: ${JSON.stringify(r).slice(0, 160)}`; if (r.home) break; } }
rec = false;
const road = [...all.values()].sort((a, b) => b.length - a.length)[0];
console.log(`${id} ${how}; ${all.size} engines; ${road.length} frames (${(road.length / 30).toFixed(0)} s), x ${road[0][0]} to ${road.at(-1)![0]}; source ${(road as any).src}; keys ${[...new Set(road.flatMap((q: any) => Object.keys(q[3])))].join(' ')}`);
// played back from the pads alone
const lay = id === '7-54' ? (await import('../../src/game/direct/level74.ts') as any).level74Layout : id === '7-53' ? (await import('../../src/game/direct/level73.ts') as any).layout73 : id === '7-55' ? (await import('../../src/game/direct/hall75Harness.ts') as any).hall75Layout : (await import('../../src/game/direct/golemRingHarness.ts') as any).golemRingLayout;
setDifficulty('normal'); DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
const sim: any = withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1)); sim.safe = false; if ((road as any).src) sim.input.source = (road as any).src;
let worst = 0, at = -1, first = -1; road.forEach((q: any, i: number) => { const G = sim.e.pieces.find((z: any) => z.kind === 'copyHand' && z.fight); if (q[3].op) { if (q[3].op === 'broken') G.fight.awake = true; if (q[3].op === 'after') G.holes.done = true; G.fight.part = q[3].op; } sim.frame(q[3]); const d = Math.hypot(sim.p.x - q[0], sim.p.y - q[1]); if (d > 4 && first < 0) first = i; if (d > worst) { worst = d; at = i; } });
console.log(`played back: first off the road by 4 px at ${first}, most ${worst.toFixed(0)} px at ${at}`);
const { setOff } = await import('./walklist.mjs'); console.log('SETS OFF: ' + [...new Set(setOff(sim.e))].join(' ')); console.log('PIECES: ' + sim.e.pieces.map((q: any) => q.kind).join(' '));
fs.mkdirSync('tools/perf/roads', { recursive: true }); fs.writeFileSync(`tools/perf/roads/${id}${process.argv[3]?.match(/^[123]$/) ? '-' + process.argv[3] : ''}.json`, JSON.stringify(road));
