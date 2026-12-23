import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { TOWER, WAYS_TOY, waysToyLayout } from './direct/waysHarness.ts';
DIRECT_LEVELS[WAYS_TOY] = { id: WAYS_TOY, layouts: [{ normal: waysToyLayout('normal'), easy: waysToyLayout('easy') }] };
withFixtureConfig(threadFixtureLevel(WAYS_TOY), () => {
  const r = new RealPlay(WAYS_TOY, 1); r.safe = false; const p: any = r.p, w: any = (r.e as any).pieces.find((q: any) => q.kind === 'ways'), rel = () => `${Math.round(p.x - TOWER.x0)},h${Math.round(TOWER.foot - p.y)}`;
  let t = 0, seen = 0; const f = (pad: any) => { r.frame(pad); t += 1 / 30; for (; seen < w.log.length; seen++) console.log(t.toFixed(1).padStart(5), w.log[seen].what, w.log[seen].id, ' he', rel(), ' man', w.runs[0].at, w.runs[0].doing); };
  /** walks to x (tower x), by the thumb */
  const go = (x: number, cap = 200) => { for (let k = 0; k < cap && Math.abs(p.x - TOWER.x0 - x) > 8; k++) f(p.x - TOWER.x0 < x ? { right: true } : { left: true }); f({}); f({}); f({}); };
  const wait = (c: () => boolean, cap = 300) => { let k = 0; for (; k < cap && !c(); k++) f({}); if (k === cap) console.log('GAVE UP at', rel()); };
  /** a hop toward x, twice if `two`, until he stands again */
  const hop = (x: number, two = true) => { let up = 0; for (let k = 0; k < 90; k++) { const d = x - (p.x - TOWER.x0); f({ ...(Math.abs(d) > 6 ? (d > 0 ? { right: true } : { left: true }) : {}), press: k === 0 || (two && k === 11), jump: k < 9 || (two && k >= 11 && k < 22) }); if (p.grounded && k > 6) { up = k; break; } } console.log('   hop', up, 'to', rel()); };
  const out = (i: number) => () => w.runs[0].stones[i].out >= 1;
  go(272); for (let k = 0; k < 4; k++) f({ right: true }); go(170); wait(out(0)); hop(240); hop(110); go(45); wait(() => w.runs[0].at === 'in1');
  hop(262); for (let k = 0; k < 4; k++) f({ right: true }); hop(40); wait(out(1)); hop(240); hop(110); go(90); wait(() => w.runs[0].at === 'in2'); hop(262); go(380); wait(() => w.runs[0].at === 'out2');
  go(368); for (let k = 0; k < 4; k++) f({ left: true }); go(470); wait(out(2)); hop(390); hop(530); go(600); f({}); hop(420); hop(370); console.log(rel()); for (let k = 0; k < 4; k++) f({ left: true }); hop(530); wait(out(3)); hop(390); hop(520); go(600); wait(() => w.runs[0].at === 'out4'); hop(300); go(280); wait(() => w.runs[0].ended); console.log('end', t.toFixed(1), rel(), 'lives', (r.e as any).lives);
});
process.exit(0);
