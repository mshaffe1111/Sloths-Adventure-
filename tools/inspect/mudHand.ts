/**
 * THE HAND AND SOFT MUD (ENG-W6MUD): the shared hand's three people (tools/difficulty/hand.ts, version 1.1: a sure thumb up to 0.15 s late, an ordinary one
 * 0.35, a child 0.6; GUESSES, say "about") on the two moves mud asks for, which that tool cannot do: push and keep on, stand on it and hold down. Real
 * engine, touch input. He sees it, runs at it, and does it, every thing he does late by a random bit; now and then (one time in `early`) he does the wrong thing
 * first, a hop; and he lets go when he thinks it is done: `patience` s in all, or sooner, if nothing moves for a second.
 *   miss    he let go before it was open, or stopped beside the plug and held down on hard ground: how many of n, and how long it took who did it
 *   npx tsx tools/inspect/mudHand.ts [--n 300] [--setting normal|easy] [--hands sure,ordinary,child] [--plug 76,100,120]   (--plug: the plug's widths to try)
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { SOFT_MUD_ROW, SOFT_MUD_TOY, softMudToyLayout } from '../../src/game/direct/softMudHarness.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import type { MudPiece } from '../../src/game/pieces/mudPiece.ts';

const HANDS = { sure: { late: 0.15, early: 40 }, ordinary: { late: 0.35, early: 20 }, child: { late: 0.6, early: 12 } } as const;
type Who = keyof typeof HANDS;
const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const N = Number(arg('--n', '300')), setting = arg('--setting', 'normal') as 'normal' | 'easy', who = arg('--hands', 'sure,ordinary,child').split(',') as Who[], widths = arg('--plug', '76,120').split(',').map(Number);
const DT = 1 / 30, T = SOFT_MUD_ROW;
let seed = 1;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
/** he reads that nothing has moved for this long, and lets go (s) */
const GIVES_UP = 1;

function go(r: RealPlay, m: MudPiece['now'][number], h: Who, plug: boolean): { ok: boolean; secs: number; beside: boolean } {
  const p = r.p, H = HANDS[h], late = () => Math.round((rnd() * H.late) / DT), from = plug ? m.row.x0 - 170 - 60 * rnd() : m.row.x0 - 150 - 100 * rnd();
  // (the same play over and over: the mud whole again, him back before it)
  Object.assign(m.plat, { x: m.row.x0, y: m.row.top, width: m.row.x1 - m.row.x0, height: m.row.floor - m.row.top, broken: false });
  m.left = 3; m.u = 0; m.at = NaN; m.thing = null;
  p.x = from; p.y = (plug ? m.row.top : m.row.floor) - 2; p.vx = p.vy = 0; p.grounded = false; p.hp = p.maxHp ?? p.hp;
  for (let i = 0; i < 8; i++) r.frame({});
  let t = 0, still = 0, seen = `${m.left}`;
  const hop = rnd() < 1 / H.early;
  if (!plug) {
    // he runs into it and keeps his thumb there; a hop first now and then
    let wait = late();
    while (t < 12) {
      const gap = m.plat.x - p.x;
      r.frame(wait-- > 0 ? {} : hop && t < 1 && gap < 90 && p.grounded ? { right: true, press: true, jump: true } : { right: true });
      t += DT;
      if (m.left === 0) return { ok: true, secs: t, beside: false };
      const now = `${m.left},${m.push ? Math.floor(m.u * 8) : ''}`;
      still = now === seen || gap > 24 ? still + (gap > 24 ? 0 : DT) : 0; seen = now;
      if (still > GIVES_UP) return { ok: false, secs: t, beside: false };
    }
    return { ok: false, secs: t, beside: false };
  }
  // he runs, lets go late for the middle of it, stands, holds down
  const mid = (m.row.x0 + m.row.x1) / 2, stop = 24;
  while (p.x < mid - stop && t < 6) { r.frame({ right: true }); t += DT; }
  for (let i = late(); i > 0; i--) { r.frame({ right: true }); t += DT; }
  for (let i = 6 + late(); i > 0; i--) { r.frame(hop && i === 3 ? { press: true, jump: true } : {}); t += DT; }
  // (he sees he has run past it, or short of it, and walks back on: with a thumb as late)
  for (let k = 0; k < 6 && (p.x < m.row.x0 - 4 || p.x > m.row.x1 + 4); k++) {
    const d = p.x > mid ? -1 : 1;
    while ((mid - p.x) * d > stop && t < 12) { r.frame(d > 0 ? { right: true } : { left: true }); t += DT; }
    for (let i = Math.round(late() / 2); i > 0; i--) { r.frame(d > 0 ? { right: true } : { left: true }); t += DT; }
    for (let i = 6 + late(); i > 0; i--) { r.frame({}); t += DT; }
  }
  while (t < 20) {
    r.frame({ down: true }); t += DT;
    if (m.left === 0) return { ok: true, secs: t, beside: false };
    const now = `${m.left},${m.push ? Math.floor(m.u * 8) : ''}`;
    still = now === seen ? still + DT : 0; seen = now;
    if (still > GIVES_UP) return { ok: false, secs: t, beside: true };
  }
  return { ok: false, secs: t, beside: true };
}
setDifficulty(setting);
const lay = (w: number) => { const L = softMudToyLayout(setting); for (const b of L.beats) { b.digs = b.digs?.map((d) => (d.kind === 'plug' ? { ...d, x1: d.x0 + w } : d)); b.floors = b.floors?.map((f) => (f.x0 === T.plug.x1 ? { ...f, x0: T.plug.x0 + w } : f)); } return L; };
const say = (name: string, f: (h: Who) => ReturnType<typeof go>) => { for (const h of who) { const all = Array.from({ length: N }, () => f(h)), ok = all.filter((q) => q.ok).map((q) => q.secs).sort((a, b) => a - b); console.log(`${name}, ${setting}, ${h}: ${N - ok.length} of ${N} miss; done in ${ok[ok.length >> 1]?.toFixed(1)} s, the slowest ${ok[ok.length - 1]?.toFixed(1)} s`); } };
for (const w of [0, ...widths]) {
  DIRECT_LEVELS[SOFT_MUD_TOY] = { id: SOFT_MUD_TOY, layouts: [{ normal: lay(w || 120), easy: lay(w || 120) }] };
  withFixtureConfig(threadFixtureLevel(SOFT_MUD_TOY), () => {
    const r = new RealPlay(SOFT_MUD_TOY, 1), now = ((r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'mud') as unknown as MudPiece).now;
    if (!w) say('a wall 100 px thick', (h) => go(r, now[0], h, false)); else say(`a plug ${w} px wide`, (h) => go(r, now.find((q) => q.row.kind === 'plug')!, h, true));
  });
}
console.log('EXIT 0');
