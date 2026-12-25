import fs from 'node:fs';
await import('../../src/game/headlessDom.ts');
const { RealPlay } = await import('../../src/game/realPlay.ts'); const { packPad } = await import('./walkpad.mjs'); const { readList, setOff } = await import('./walklist.mjs'); const { hand } = await import('../testlink/sleephand.ts');
const { chairToy } = await import('../../src/game/direct/chairsToy.ts'), { sleepPainted } = await import('../../src/game/direct/sleepwalkHarness.ts');
const sim = chairToy('8-70', (k: any) => sleepPainted('level', k), 'normal'), e: any = sim.e, p: any = sim.p, q = e.pieces.find((k: any) => k.kind === 'sleepwalk'); sim.safe = false;
const think = hand(4), road: number[][] = [], seen = new Set<string>(); let act: any = { do: 'stand' }, next: any = act, due = 0, queue: any[] = [], hung = false, f = 0, after = 0;
const frame = (pad: any) => { sim.frame(pad); road.push([Math.round(p.x), Math.round(p.y), p.grounded ? 1 : 0, packPad(pad)]); for (const m of setOff(e)) seen.add(m); f++; };
for (; f < 30 * 260 && after < 90; ) {
  const r = q.run; if (r.done && r.row.last) { after++; frame({}); continue; }
  const s = { t: r.t, x: p.x, y: p.y, vx: p.vx, g: p.grounded, hangs: r.hangs?.gap ?? null, walkers: r.walkers.map((w: any) => ({ ...w })), crossed: [...r.crossed], row: r.row, easy: r.easy, noses: r.noses };
  if (queue.length) { frame(queue.shift()); continue; }
  if (s.hangs !== null && !hung && act.do === 'run') { act = next = { do: 'stand' }; } hung = s.hangs !== null;
  const w: any = think(s as any); if (w.do === next.do && w.dir === next.dir) Object.assign(next, w); else if (w.do !== 'keep') { next = w; due = f + 6; }
  if (f >= due && next !== act) act = next;
  const d = (n: number) => (n > 0 ? { right: true } : n < 0 ? { left: true } : {}), fl = (n: number) => [{ ...d(n), press: true, jump: true }, ...Array(6).fill({ ...d(n), jump: true })];
  if (act.do === 'run') { if (act.stop !== undefined && (act.stop - p.x) * act.dir < 25) { act = next = { do: 'stand' }; frame({}); } else frame(d(act.dir)); }
  else if (act.do === 'flick') { queue = fl(act.dir); act = next = { do: 'stand' }; }
  else if (act.do === 'twice') { queue = [...fl(0), {}, ...fl(0), ...Array(5).fill({})]; act = next = { do: 'stand' }; }
  else if (act.do === 'slide' || act.do === 'down') frame({ down: true });
  else frame({});
}
const list = readList('8-70', seen); console.log(`${road.length} frames, ${(road.length / 30).toFixed(0)} s; done ${q.run.done}; ${list.line}`); console.log([...seen].join(' '));
if (!list.missing?.length) { fs.writeFileSync(new URL('./roads/8-70.json', import.meta.url), JSON.stringify(road)); console.log('road written'); } process.exit(0);
