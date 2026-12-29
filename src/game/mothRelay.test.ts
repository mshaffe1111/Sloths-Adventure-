/** LAMP, FLOWER, LAMP (pieces/mothLightPiece.ts RELAY; ENG-W5F; the lead's yes, 12-26), on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { LIGHT_WAY, MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import { budUnder } from './moth.ts';
import type { MothLightPiece } from './pieces/mothLightPiece.ts';

type Set = 'normal' | 'easy';
const GAP = LIGHT_WAY.gaps.length - 1, FIRST = LIGHT_WAY.gaps.slice(0, GAP).reduce((n, q) => n + q.lamps.length, 0);
/** at the first lamp he lets go after `deg` degrees; over the flower `late` s after it is under her (undefined: never; under 0: so long after she has him in the dark); at the second after 175 degrees */
function play(set: Set, deg: number, late: number | undefined, steer: -1 | 0 | 1) {
  const sim = chairToy(MOTH_TOY, (z) => mothLayout('light', z), set), p = sim.p, q = (sim.e.pieces as unknown as Array<{ kind: string }>).find((z) => z.kind === 'mothLight') as unknown as MothLightPiece, big = sim.platforms.filter((z) => z.height > 120).sort((a, b) => a.x - b.x), b = big[GAP], edge = b.x + b.width;
  sim.stand(edge - 260, b.y); let n = -1, under = 0, dark = 0, litInDark = false, off = -1, fell = -1;
  for (let t = 0; t < 30; t += DT) {
    const a = Number.isNaN(q.a) ? 0 : (Math.abs(q.a - Math.PI) * 180) / Math.PI, what = q.log.map((l) => l.what); let press = false;
    if (q.has && q.dark) { dark += DT; if (budUnder(q.m) >= 0) under += DT; if ((q as unknown as { lits: number[] }).lits[FIRST + 1] > 0) litInDark = true; if (late !== undefined && (late < 0 ? dark >= -late : under >= late)) press = true; }
    else if (q.has && ((q.at === FIRST && a >= deg) || (q.at === FIRST + 1 && a >= 175))) press = true;
    if (press && n < 0) { n = 0; if (q.dark && q.at > FIRST) off = t; } else press = false;
    if (n >= 0 && ++n > 8) n = -1;
    sim.frame({ right: q.has || !p.grounded ? steer > 0 : fell < 0 && p.x < edge - 45, left: (q.has || !p.grounded) && steer < 0, press, jump: n >= 0 });
    if (fell < 0 && what.includes('fell')) fell = t; if (fell >= 0 && p.grounded && q.m.mode === 'wait' && q.at === FIRST) return { over: false, back: t - (off >= 0 ? off : fell), what, dark, litInDark, stood: p.x < edge };
    if (p.grounded && p.x > big[GAP + 1].x) return { over: true, back: 0, what, dark, litInDark, stood: true };
  }
  return { over: false, back: 99, what: q.log.map((l) => l.what), dark, litInDark, stood: false };
}

for (const set of ['normal', 'easy'] as const) test(`${set}: wherever he let go of the first lamp, whichever way his thumb points: pushed off over the flower, sooner or later, she is thrown up to him, the dark jar lights up, and he is over`, () => {
  for (const deg of [45, 95, 150]) for (const late of [0.05, 0.25, 0.5]) for (const steer of [1, 0] as const) {
    const r = play(set, deg, late, steer), where = `let go at ${deg}, ${late} s late, thumb ${steer}`; assert.ok(r.over, `${where}: ${r.what.join(' ')}`); assert.ok(!r.litInDark, where); assert.ok(r.dark > 0.6, `${where}: ${r.dark.toFixed(1)} s in the dark, time to see the flower`);
    const s = r.what.slice(r.what.indexOf('dark')); assert.deepEqual(s.slice(0, 3), ['dark', 'flower', 'again'], where);
  }
});
test('before the flower, or never: he falls, and stands on his bank with her before the first lamp again; the second jar never lit', () => {
  for (const [late, most] of [[-0.25, 3], [undefined, 1.6]] as const) { const r = play('normal', 95, late, 1); assert.ok(!r.over && r.stood && !r.litInDark && !r.what.includes('again'), `${late}: ${r.what.join(' ')}`); assert.ok(r.back <= most, `${late}: ${r.back.toFixed(1)} s`); }
});
