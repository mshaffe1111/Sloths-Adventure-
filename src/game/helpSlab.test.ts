/** A SLAB COMES OUT OF THE WALL FOR WHOEVER FALLS AGAIN AND AGAIN (helpSlab.ts, pieces/helpSlabPiece.ts; DIRECT-63's row for 7-5, ENG-W7SENTRY, 12-23): the rule, and on the real engine in 7-5's own last hole, his three friends with him. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { HELP, helpFaults, helpLong, newHelp, stepHelp, type HelpHim, type HelpLaid, type HelpRow } from './helpSlab.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from './direct/hall75Harness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import type { HelpSlabPiece } from './pieces/helpSlabPiece.ts';
import type { SentryPiece } from './pieces/sentryPiece.ts';

const DT = 1 / 30, ROW: HelpLaid = { hole: [1000, 1700], after: 2, x0: 1000, x1: 1400, y: 800, id: 9, low: 884 };
function play(row = ROW) {
  const s = newHelp(), him: HelpHim = { x: 900, y: 800, grounded: true }; let came = 0;
  const run = (secs: number, more: Partial<HelpHim> = {}, sees = true) => { Object.assign(him, more); for (let k = 0; k < Math.round(secs / DT); k++) if (stepHelp(row, s, DT, him, sees)) came++; };
  const falls = (): number => s.falls, out = (): number => s.out;
  return { s, falls, out, run, fall: () => { run(0.3, { x: 1100, y: 850, grounded: false }); run(0.6, { x: 1100, y: 1000 }); }, back: (secs = 1, sees = true) => run(secs, { x: 900, y: 800, grounded: true }, sees), came: () => came };
}
test('after the second fall, not the first, as he stands again; it slides out, once, and stays; two frames deep in the hole are one fall, and a leap over it is none', () => {
  const p = play(); p.fall(); p.back(3); assert.ok(p.falls() === 1 && p.out() === 0); p.run(1, { x: 1300, y: 700, grounded: false }); p.run(1, { x: 1300, y: 860, grounded: false }); p.back(2); assert.equal(p.s.falls, 1, 'over it, and on a low hold in it');
  p.fall(); assert.ok(p.falls() === 2 && p.out() === 0, 'not while he is falling'); p.back(DT); p.back(HELP.slides / 2); const half = helpLong(ROW, p.s); assert.ok(half > 200 && half < 400, `${half}`); p.back(HELP.slides); assert.ok(helpLong(ROW, p.s) === 400 && p.came() === 1);
  p.fall(); p.back(9); assert.ok(p.came() === 1 && p.out() === 1);
});
test('it waits till its near end is in the picture, or he is near it; and never comes out into him', () => {
  const p = play(); p.fall(); p.back(); p.fall(); p.run(1, { x: 700, y: 800, grounded: true }, false); assert.equal(p.out(), 0); p.run(DT, {}, true); assert.ok(p.out() > 0); const q = play(); q.fall(); q.back(); q.fall(); q.run(9, { x: 500, y: 800, grounded: true }, false); assert.equal(q.out(), 0, 'far off, at his flag'); q.run(0.2, { x: 1000 - HELP.near + 5 }, false); assert.ok(q.out() > 0);
  const r = play(); r.fall(); r.back(); r.fall(); r.run(3, { x: 1200, y: 830, grounded: true }); assert.equal(r.out(), 0, 'he hangs on something right where it comes'); r.run(0.2, { x: 1200, y: 716 }); assert.ok(r.out() > 0, 'over it he may stand');
});
test('a row laid wrong says so', () => {
  const F = [{ x0: 0, x1: 1000, y: 800 }, { x0: 1700, x1: 3000, y: 800 }], r: HelpRow = { hole: [1000, 1700], after: 2, x0: 1000, x1: 1400, y: 800 }, says = (m: Partial<HelpRow>) => helpFaults({ ...r, ...m }, F).join(); assert.equal(says({}), '');
  assert.match(says({ after: 0 }), /after 0 falls/); assert.match(says({ x0: 1100 }), /near lip/); assert.match(says({ y: 700 }), /near lip/); assert.match(says({ x1: 1690 }), /10 px of the hole are left/); assert.match(says({ x1: 1800 }), /does not lie in its hole/); assert.match(says({ hole: [1700, 1000] }), /no width/);
});

/** 7-5 with the slab in its last hole */
const with75 = (s: Setting): DirectLayout => { const L = hall75Layout(s), M = MARKS_75[s], hole = M.holes[M.holes.length - 1] as [number, number], b = L.beats.find((q) => hole[0] >= q.x0 && hole[0] < q.x1)!; b.helps = [{ hole, after: 2, x0: hole[0], x1: hole[0] + (s === 'easy' ? 386 : 460), y: 1000, thin: 24 }]; return L; };
function on75<T>(s: Setting, fn: (q: { r: RealPlay; help: HelpSlabPiece; k: SentryPiece; hole: [number, number]; p: RealPlay['p']; falls: () => void }) => T): T {
  const had = DIRECT_LEVELS[HALL75_TOY]; setDifficulty(s); DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: with75('normal'), easy: with75('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
      const r = new RealPlay(HALL75_TOY, 1), P = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces, k = P.find((q) => q.kind === 'sentry') as unknown as SentryPiece, help = P.find((q) => q.kind === 'helpSlab') as unknown as HelpSlabPiece, p = r.p, M = MARKS_75[s], hole = M.holes[M.holes.length - 1] as [number, number]; r.safe = false;
      for (const h of k.halls.slice(0, 2)) h.staysOpen(); let n = 0; for (const m of k.men.men) if (m.row.comes) Object.assign(m, { phase: 'awake', eyes: 1, x: hole[0] - 60 - 32 * n++, y: 1000 });
      // (he touches the flag before it, as he comes)
      const F = [...hall75Layout(s).beats.flatMap((b) => b.flags ?? [])].map((f) => f.x).filter((x) => x < hole[0]).sort((a, b) => b - a)[0]; r.stand(F, 1000); for (let i = 0; i < 20; i++) r.frame({}); r.stand(hole[0] - 40, 1000); for (let i = 0; i < 30; i++) r.frame({});
      const falls = () => { p.hp = 5; Object.assign(p, { x: hole[0] + 100, y: 1010, vx: 0, vy: 50, grounded: false }); for (let i = 0; i < 240 && !(i > 20 && p.grounded && p.y <= 1000); i++) r.frame({}); assert.ok(p.grounded && p.y <= 1000, `back, at ${p.x.toFixed(0)}, ${p.y.toFixed(0)}`); r.wait(0.7); };
      return fn({ r, help, k, hole, p, falls });
    });
  } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[HALL75_TOY] = had; else delete DIRECT_LEVELS[HALL75_TOY]; }
}
test('IN 7-5: after the second fall in its last hole it is there, floor for him as far as it is long; whoever falls at the first leaps stands on it, walks back, and has lost nothing; it stays through every put-back', () => {
  for (const s of ['normal', 'easy'] as const) on75(s, ({ r, help, hole, p, falls }) => {
    const [row] = help.rows, now = (): { falls: number; out: number } => help.runs[0]; assert.ok(row.low > 1050 && row.low < 1100); falls(); r.wait(2); assert.ok(now().falls === 1 && now().out === 0); falls(); r.wait(3); assert.equal(now().out, 0, 'his flag is far before it'); r.stand(hole[0] - 150, 1000); const wide = () => (r.e as unknown as { platforms: Array<{ id: number; width: number }> }).platforms.find((q) => q.id === row.id)!.width; for (let i = 0; i < 40 && !(now().out > 0.2); i++) r.frame({}); assert.ok(Math.abs(wide() - helpLong(row, help.runs[0])) < 0.01 && wide() < (row.x1 - row.x0) * 0.9, 'it holds him only as far as it is out'); r.wait(1.2); assert.ok(now().out === 1 && (r.e as unknown as { moments: string[] }).moments.includes('help:1'), JSON.stringify(help.runs[0]));
    const hp = p.hp; for (const at of [60, 200, row.x1 - row.x0 - 30]) { Object.assign(p, { x: hole[0] + at, y: 990, vx: 0, vy: 20, grounded: false }); r.wait(0.5); assert.ok(p.grounded && p.y === 1000 && p.hp === hp, `${s}: at ${at} he stands at ${p.y}`); }
    let n = 0; while (p.x > hole[0] - 40 && n++ < 200) r.frame({ left: true }); assert.ok(p.x <= hole[0] - 40 && p.y === 1000, `${s}: back at the lip, ${(p.x - hole[0]).toFixed(0)}`);
    Object.assign(p, { x: row.x1 + 60, y: 1010, vx: 0, vy: 50, grounded: false }); for (let i = 0; i < 240 && !(i > 20 && p.grounded && p.y <= 1000); i++) r.frame({}); assert.ok(now().falls === 3 && now().out === 1, 'past its end he falls as ever, and it stays');
  });
});
test('HIS FRIENDS NEVER SET FOOT ON IT: he walks up and down it, stands on it, falls, is put back on it; they are in the wall or on sound floor', () => {
  for (const s of ['normal', 'easy'] as const) on75(s, ({ r, k, help, hole, p, falls }) => {
    falls(); falls(); r.stand(hole[0] - 60, 1000); r.wait(2); assert.equal(help.runs[0].out, 1); const row = k.men.men.filter((m) => m.row.comes), ok = (w: string) => { for (const m of row) assert.ok(m.phase === 'inside' || m.x <= hole[0] || m.x >= hole[1], `${s}, ${w}: ${m.phase} at ${(m.x - hole[0]).toFixed(0)} in the hole, y ${m.y}`); }, go = (x: number, w: string) => { for (let i = 0; i < 300 && Math.abs(p.x - x) > 9; i++) { r.frame(p.x < x ? { right: true } : { left: true }); ok(w); } for (let i = 0; i < 60; i++) { r.frame({}); ok(w); } };
    go(hole[0] - 30, 'at the lip'); go(hole[0] + 300, 'on it'); go(hole[0] + 60, 'back'); go(hole[0] - 150, 'off it'); go(hole[0] + 350, 'on it again');
    const host = (r.e as unknown as { pieceHost: Parameters<typeof k.respawn>[0] }).pieceHost; for (const at of [30, 200, 340]) { Object.assign(p, { x: hole[0] + at, y: 1000, vx: 0, vy: 0, grounded: true }); k.respawn(host); for (let i = 0; i < 60; i++) { r.frame({}); ok(`put back at ${at}`); } }
    assert.ok(row.every((m) => m.phase === 'inside'), 'he is over the hole: they are in the wall');
  });
});
test('THE LEVEL BEGUN ANEW has none: he begins at no falls', () => { on75('normal', ({ help, falls }) => { falls(); falls(); assert.equal(help.runs[0].falls, 2); }); on75('normal', ({ help }) => assert.ok(help.runs[0].falls === 0 && help.runs[0].out === 0)); });
