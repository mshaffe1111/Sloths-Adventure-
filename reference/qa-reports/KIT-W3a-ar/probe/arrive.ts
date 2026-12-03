// KIT-W3a-ar (R-165.664): Dot's REAL queue (DotSay + GuideQueue, as teachFirstScan.walkSaid drives it) on 3-1, a fresh device, the
// setting's default help, the phone's reading (fadeK 3, readDone, as DotGuide.tsx sets them): Pokey walks the brisk route to the FIRST
// way-down trunk top, then STANDS STILL there 16 s. Prints every line's start/end with where he was, and the climb-down line's delay
// after his arrival. Run from the repo root: npx tsx reference/qa-reports/KIT-W3a-ar/probe/arrive.ts <seed> <normal|easy> <up|side>
import '../../../../src/game/headlessDom.ts';
const [seedA, setting, orient] = process.argv.slice(2) as [string, 'normal' | 'easy', 'up' | 'side'];
const seed = Number(seedA), id = '3-1';
const { RealPlay } = await import('../../../../src/game/realPlay.ts');
const { GameEngine } = await import('../../../../src/game/engine.ts');
const { GuideQueue, FADE_K } = await import('../../../../src/game/dotGuide.ts');
const { engineGuideLine } = await import('../../../../src/game/dotLines.ts');
const { lessonDotLine } = await import('../../../../src/game/lessons.ts');
const { dotHelp, movesDone, seenSkills } = await import('../../../../src/game/dotGuideHelp.ts');
const { DotSay } = await import('../../../../src/game/dotSay.ts');
const { setDifficulty } = await import('../../../../src/game/difficulty.ts');
const { stageList } = await import('../../../../tools/inspect/stages.ts');
const { findRoute } = await import('../../../../tools/inspect/route.ts');
const { sampleRoute } = await import('../../../../tools/inspect/beats.ts');
const { wayDownTrunk } = await import('../../../../src/game/vinePair.ts');
try { localStorage.clear(); } catch { /* */ }
setDifficulty(setting);
const help = dotHelp();
const entry = stageList([3], seed).stages.find((q: { id: string }) => q.id === id)!;
const samples = sampleRoute(findRoute(entry.build(false)));
const win = globalThis as unknown as { window: { innerWidth: number; innerHeight: number } };
Object.assign(win.window, orient === 'up' ? { innerWidth: 390, innerHeight: 844 } : { innerWidth: 844, innerHeight: 390 });
const sim = new RealPlay(id, seed);
const e = sim.e as unknown as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
sim.safe = false;
e.damagePlayer = () => {};
const proto = GameEngine.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
e.lessonTick = proto.lessonTick.bind(e);
e.updateCamera = proto.updateCamera.bind(e);
e.resizeCanvas();
const said: Array<{ text?: string; o?: Record<string, unknown>; lesson?: string; passed?: boolean }> = [];
e.callbacks.onLesson = (l: string) => said.push({ lesson: l });
e.callbacks.onGuide = (text: string, _s: number, passed?: boolean, go?: Record<string, unknown>) => { if (text) said.push({ text, o: go, passed }); };
const q = new GuideQueue(true); q.fadeK = FADE_K; q.readDone = true;
const dot = new DotSay(q, help, seenSkills(), movesDone());
const moves: Record<string, number> = {};
const MOVE_OF: Record<string, string[]> = { walk: ['run'], hop: ['jump'], jump: ['jump'], timedHop: ['jump'], bounce: ['bounce'], climb: ['grab', 'climb'], swing: ['grab', 'leap'], rope: ['grab'], glide: ['jump', 'glide'] };
const P = () => (e.platforms as any[]).filter((p) => !p.broken);
const tops = (e.vines as any[]).filter((v) => wayDownTrunk(v, P())).sort((a, b) => a.topY - b.topY);
const first = tops[0];
console.log(`3-1 seed ${seed} ${setting} ${orient} help ${help}: first way-down trunk x ${Math.round(first.x)} top ${Math.round(first.topY)} (of ${tops.length})`);
let k = 0, lastSeg: unknown = null, arrived = -1, cdShown = -1;
const end = samples[samples.length - 1].base;
const fmt = (t: number) => t.toFixed(1).padStart(6);
for (let t = 0; t <= end + 3; t += 1 / 30) {
  if (arrived < 0) {
    while (k + 1 < samples.length && samples[k + 1].base <= t) k++;
    const sm = samples[k];
    if (sm && sm.seg !== lastSeg) { lastSeg = sm.seg; for (const mv of MOVE_OF[sm.seg.kind] ?? []) moves[mv] = (moves[mv] ?? 0) + 1; }
    if (sm) Object.assign(e.player, { x: sm.x, y: sm.y, vx: 0, vy: 0, grounded: true, invincibleTimer: 0, hp: e.player.maxHp });
    const feet = e.player.y + e.player.height;
    if (Math.abs(e.player.x + e.player.width / 2 - first.x) <= 120 && Math.abs(feet - first.topY) <= 14) { arrived = t; console.log(`${fmt(t)}s ARRIVED at the first trunk-down (x ${Math.round(e.player.x)}, feet ${Math.round(feet)}); now he stands still`); }
  } else {
    Object.assign(e.player, { vx: 0, vy: 0, grounded: true, invincibleTimer: 0, hp: e.player.maxHp });
    if (t - arrived > 16) break;
  }
  sim.frame();
  for (const x of said.splice(0)) {
    if (x.passed) { const l = engineGuideLine(x.text!, id, { dot: true }); if (l) { console.log(`${fmt(t)}s   passed: ${x.text}`); q.clear((g) => g.key === l.key, t * 1000); } continue; }
    const l = x.lesson ? lessonDotLine(x.lesson as never, 'screen') : engineGuideLine(x.text!, id, { dot: true, ...(x.o ?? {}) });
    if (!l) continue;
    console.log(`${fmt(t)}s   sent: ${l.text}  [${l.kind}${l.move ? ' move ' + l.move : ''}] at y ${Math.round(e.player.y)}`);
    dot.say(l, t * 1000);
  }
  q.tick(t * 1000, { danger: false, hold: t < 1.5, moveCount: (mv: string) => moves[mv] ?? 0 } as never);
  if (q.cur) q.onScreen(t * 1000);
  dot.keep(t * 1000);
  for (const ev of q.drain()) {
    console.log(`${fmt(t)}s ${ev.type === 'start' ? 'SHOW' : 'end '} ${ev.show.line.text}${ev.type === 'end' ? ' (' + (ev as any).why + ')' : ''} at y ${Math.round(e.player.y)}`);
    if (ev.type === 'start' && /climb down/.test(ev.show.line.text) && arrived >= 0 && cdShown < 0) cdShown = t;
  }
}
console.log(arrived < 0 ? 'NEVER ARRIVED' : cdShown < 0 ? `climb-down line NOT shown in 16 s after arrival (up: ${q.cur?.line.text ?? 'nothing'})` : `climb-down line shown ${(cdShown - arrived).toFixed(1)} s after arrival`);
