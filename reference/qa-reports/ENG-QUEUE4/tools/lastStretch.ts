/**
 * ENG-QUEUE4: a stage's last stretch played in the REAL engine (RealPlay, its own lessonTick and camera put back), through the page's path
 * (engineGuideLine, lessonDotLine, DotSay, GuideQueue as on the phone: readDone, FADE_K, seesScreen), cards NOT tapped (or TAP=1: tapped once
 * read), Tips, a FRESH save. He walks east on the floor under him from `from` to the shrine at `speed` px a second.
 *   npx tsx reference/qa-reports/ENG-QUEUE4/tools/lastStretch.ts 1-1 26000 250
 * A step onto another floor counts as a jump (the move tips that wait for one see it).
 * Every line that STARTS on the card (x, clock, how long it was up), every lesson the engine sent, and the shrine's x.
 */
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { engineGuideLine } from '../../../../src/game/dotLines.ts';
import { FADE_K, GuideQueue, readMs, type GuideLine } from '../../../../src/game/dotGuide.ts';
import { DotSay } from '../../../../src/game/dotSay.ts';
import { forgetSent } from '../../../../src/game/tipMemory.ts';
import { lessonDotLine, lessonOfLine, lessonSaidBy, lessonStale, type LessonId } from '../../../../src/game/lessons.ts';
import { thingBehind } from '../../../../src/game/dotBehind.ts';

type E = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const [id = '1-1', fromS = '26000', speedS = '250'] = process.argv.slice(2);
const from = +fromS, speed = +speedS, tap = process.env.TAP === '1';
try { localStorage.clear(); } catch { /* none */ }
forgetSent();
const sim = new RealPlay(id, 1);
const e = sim.e as unknown as E;
for (const m of ['lessonTick', 'updateCamera']) delete e[m];
(sim as unknown as { safe: boolean }).safe = false;
const exit = e.collectibles.find((c: E) => c.type === 'exit_totem');
const q = new GuideQueue(true);
q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
const dot = new DotSay(q, 'reminders', new Set(), new Set());
let clock = 0, x = from, y = 0, hops = 0;
const out: string[] = [];
e.callbacks.onGuide = (text: string, s: number, passed?: boolean, opts: E = {}) => {
  if (passed) { const pl = engineGuideLine(text, id, { dot: true }); if (pl) q.clear((w) => w.key === pl.key, clock); return; }
  if (!text) return;
  const gl = engineGuideLine(text, id, { dot: true, ms: s * 1000, ...opts });
  if (gl) dot.say(gl, clock);
};
e.callbacks.onLesson = (lid: LessonId, thingX?: number) => {
  out.push(`  LESSON ${lid} sent at x${Math.round(x)} t ${(clock / 1000).toFixed(1)}s (its thing x${thingX ?? '-'})`);
  const l0 = lessonDotLine(lid, 'screen', false);
  const ll = l0 && thingX !== undefined && l0.pastX === undefined ? { ...l0, pastX: thingX } : l0;
  if (ll) dot.say(lessonSaidBy(ll, true), clock);
};
/** the floor under x nearest his last height (the ground at the start) */
const floorAt = (px: number, prev: number): number | undefined => {
  const ps = (e.platforms as E[]).filter((p) => !p.broken && px >= p.x && px <= p.x + p.width && p.type !== 'drift');
  if (!ps.length) return undefined;
  ps.sort((a, b) => (prev ? Math.abs(a.y - prev) - Math.abs(b.y - prev) : b.y - a.y));
  return ps[0].y;
};
const said: { text: string; key: string; x: number; t: number; ms?: number }[] = [];
const end = exit.x + 60;
for (let i = 0; i < 30 * 600 && x < end; i++) {
  x = Math.min(end, x + speed / 30);
  // (a step onto another floor is a jump: the move tips that wait for a jump see it)
  { const ny = floorAt(x, y) ?? y; if (y && ny !== y) hops++; y = ny; }
  sim.stand(x, y);
  sim.frame({});
  clock += 1000 / 30;
  const view = { px: x, pw: 40, travel: 'right' } as never;
  q.tick(clock, {
    danger: false, moveCount: (m: string) => (m === 'jump' || m === 'double' ? hops : 0), behind: (gl: { pastX?: number }) => gl.pastX !== undefined && thingBehind(gl.pastX, view), px: x,
    stale: (gl: GuideLine) => { const lid = lessonOfLine(gl); return !!lid && lessonStale(lid, { enemies: e.enemies, collectibles: e.collectibles, hp: 3, maxHp: 3, hanging: false }); },
  } as never);
  q.onScreen(clock);
  dot.keep(clock);
  if (tap && q.cur && clock - q.cur.startedAt >= readMs(q.cur.line.text)) q.tap(clock);
  for (const ev of q.drain()) {
    if (ev.type === 'start') said.push({ text: ev.show.line.text, key: ev.show.line.key, x: Math.round(x), t: +(clock / 1000).toFixed(1) });
    else { const s0 = [...said].reverse().find((s) => s.key === ev.show.line.key && s.ms === undefined); if (s0) s0.ms = Math.round(clock - s0.t * 1000); }
  }
}
console.log(`# ${id} last stretch from x${from} at ${speed} px/s, ${tap ? 'tapped once read' : 'untapped'}, Tips, fresh save; shrine at x${Math.round(exit.x)}; camera view ${Math.round(e.camera.viewportWidth)} px wide; flags at ${(e.currentStage.checkpoints ?? []).map((c: E) => `x${Math.round(c.x)}`).join(' ')}`);
console.log(out.join('\n'));
for (const s of said) console.log(`  SAID ${s.t}s x${s.x} [${s.ms ?? 'up at the end'}${s.ms !== undefined ? ' ms' : ''}] ${s.text}`);
const g = said.find((s) => s.text.startsWith('Reach the shrine'));
console.log(`# GOAL LINE: ${g ? `shown at x${g.x}, ${Math.round(exit.x) - g.x} px before the shrine; up ${g.ms ?? 'to the end'}${g.ms !== undefined ? ' ms' : ''}` : 'NEVER SHOWN'}`);
