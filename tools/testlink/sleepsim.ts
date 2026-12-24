/** the sleepwalkers' toy played by sleephand.mjs's hand in the bare engine, many plays a second (ENG-W6HERD): npx tsx tools/testlink/sleepsim.ts [way] [--n 10] [--say]. Real touches: sleepplay.mjs */
await import('../../src/game/headlessDom.ts');
const { chairToy } = await import('../../src/game/direct/chairsToy.ts'), { SLEEP_TOY, sleepLayout } = await import('../../src/game/direct/sleepwalkHarness.ts'), { plan } = await import('./sleephand.mjs') as unknown as { plan: () => (s: unknown) => { do: string; dir?: number } };
const argv = process.argv.slice(2), way = (argv[0]?.startsWith('--') ? undefined : argv[0]) ?? 'bridge', opt = (k: string, d: number) => (argv.includes(`--${k}`) ? +argv[argv.indexOf(`--${k}`) + 1] : d);
type Run = InstanceType<typeof import('../../src/game/sleepwalk.ts')['Sleepwalk']>;
const dice = (n: number) => () => { n = (n * 1103515245 + 12345) & 0x7fffffff; return n / 0x7fffffff; };
for (const [set, late] of [['normal', 0.2], ['normal', 0.3], ['normal', 0.5], ['easy', 0.5]] as const) {
  const all: Array<{ t: number; fell: number; idle: number; done: boolean; log: string }> = [];
  for (let seed = 1; seed <= opt('n', 10); seed++) {
    const r = chairToy(SLEEP_TOY, (s) => sleepLayout(way as never, s), set), run = () => (r.e as unknown as { pieces: Array<{ kind: string; run: Run }> }).pieces.find((q) => q.kind === 'sleepwalk')!.run, d = dice(seed * 91), hand = plan();
    const seen: unknown[][] = []; let was = '', last = 0, idle = 0, wait = 0, act: { do: string; dir?: number } = { do: 'stand' }, next = act;
    for (let k = 0; k < 30 * 200 && !run().done; k++) {
      const q = run(), p = r.p; seen.push(q.walkers.map((w) => ({ x: w.x, y: w.y, dir: w.dir, how: w.how }))); const old = seen[Math.max(0, seen.length - 1 - Math.round(late * 30))];
      const want = hand({ t: q.t, x: p.x, y: p.y, vx: p.vx, vy: p.vy, g: p.grounded, c: p.climbing, hangs: q.hangs?.gap ?? null, gaps: q.row.gaps, ladders: (q.row as { ladders?: unknown }).ladders, nest: q.row.nest, boxes: q.row.boxes, enough: q.row.enough, w: old });
      // (a new thought reaches the thumb a little later, never twice alike)
      if (JSON.stringify(want) !== JSON.stringify(next)) { next = want; wait = Math.round((late * 0.35 + d() * late * 0.5) * 30); } if (wait-- <= 0) { const key = JSON.stringify(next); if (key !== was) { idle = Math.max(idle, q.t - last); last = q.t; was = key; act = next; if (act.do === 'flick') { r.frame({ ...(act.dir === 1 ? { right: true } : act.dir === -1 ? { left: true } : {}), press: true, jump: true }); continue; } } }
      r.frame({ ...(act.do !== 'stand' && act.dir === 1 ? { right: true } : act.do !== 'stand' && act.dir === -1 ? { left: true } : {}), jump: act.do === 'flick' || act.do === 'up', ...(act.do === 'up' ? { up: true } : {}) });
    }
    const q = run(); all.push({ t: q.t, fell: q.log.filter((e) => e.what === 'falls').length, idle, done: q.done, log: q.log.filter((e) => !['on', 'off'].includes(e.what)).map((e) => `${e.t.toFixed(1)} ${e.what}${e.who ?? ''}${e.n !== undefined ? `/${e.n}` : ''}`).join(', ') });
  }
  const mid = (f: (a: (typeof all)[0]) => number) => all.map(f).sort((a, b) => a - b)[Math.floor(all.length / 2)];
  console.log(`${way} ${set}, hand ${late} s: ${all.filter((a) => a.done).length} of ${all.length} home, ${mid((a) => a.t).toFixed(0)} s, fell ${mid((a) => a.fell)} (${all.map((a) => a.fell).sort((a, b) => a - b).join(' ')}), longest without a move ${mid((a) => a.idle).toFixed(1)} s`);
  if (argv.includes('--say')) console.log('  ', all[0].log);
}
