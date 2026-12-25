/** the sleepwalkers' toy played by sleephand.ts's hand in the bare engine, many plays a second (ENG-W6HERD): npx tsx tools/testlink/sleepsim.ts [way] [--n 10] [--say]. Real touches: sleepplay.mjs */
await import('../../src/game/headlessDom.ts');
const { chairToy } = await import('../../src/game/direct/chairsToy.ts'), { SLEEP_TOY, sleepLayout, TREE } = await import('../../src/game/direct/sleepwalkHarness.ts'), { hand: newHand } = await import('./sleephand.ts');
const argv = process.argv.slice(2), way = (argv[0]?.startsWith('--') ? undefined : argv[0]) ?? 'tree', opt = (k: string, d: number) => (argv.includes(`--${k}`) ? +argv[argv.indexOf(`--${k}`) + 1] : d);
type Run = InstanceType<typeof import('../../src/game/sleepwalk.ts')['Sleepwalk']>;
type Walk = import('../../src/game/sleepwalk.ts').Walker;
// --notes <file>: every note the first play of hand 0.3 s makes (s, semitones over the C of 523 Hz, +100: soft), for tools/audio/sleepNotes.mjs
const notes: Array<{ t: number; semi: number; after: string }> = [], { sound } = await import('../../src/game/audio.ts'), file = argv.includes('--notes') ? argv[argv.indexOf('--notes') + 1] : ''; let tell: (() => Run) | null = null;
if (file) sound.playSleepNote = (semi: number, soft = false) => { const q = tell?.(); if (q) notes.push({ t: +q.t.toFixed(3), semi: soft ? semi + 100 : semi, after: q.log.at(-1)?.what ?? '' }); };
const dice = (n: number) => () => { n = (n * 1103515245 + 12345) & 0x7fffffff; return n / 0x7fffffff; };
for (const [set, late, far] of [['normal', 0.2, 4], ['normal', 0.3, 4], ['normal', 0.5, 4], ['easy', 0.5, 4]] as const) {
  const all: Array<{ t: number; fell: number; idle: number; at: number; bed: number; hung: number; hungMax: number; done: boolean; log: string; end: string }> = [];
  for (let seed = 1; seed <= opt('n', 10); seed++) {
    const r = chairToy(SLEEP_TOY, (s) => sleepLayout(way as never, s), set), run = () => (r.e as unknown as { pieces: Array<{ kind: string; run: Run }> }).pieces.find((q) => q.kind === 'sleepwalk')!.run, d = dice(seed * 91), first = file && seed === 1 && set === 'normal' && late === 0.3, hand = newHand(far, argv.includes('--never') ? false : argv.includes('--never-up') ? 'ground' : true, argv.includes('--five'));
    tell = first ? run : null; let want0: unknown; const seen: Walk[][] = []; type A = { do: string; dir?: number; stop?: number }; let idleAt = 0, hung = false, was = '', last = 0, idle = 0, wait = 0, act: A = { do: 'stand' }, next = act, two = 0;
    for (let k = 0; k < 30 * opt('secs', 150) && !run().done; k++) {
      const q = run(), p = r.p; seen.push(q.walkers.map((w) => ({ ...w }))); const old = seen[Math.max(0, seen.length - 1 - Math.round(late * 30))];
      // (he hangs: the thumb that ran him in lifts)
      if (q.hangs && !hung && act.do === 'run') { act = next = { do: 'stand' }; was = ''; } hung = !!q.hangs;
      const want: A = hand({ t: q.t, x: p.x, y: p.y, vx: p.vx, g: p.grounded, hangs: q.hangs?.gap ?? null, walkers: old, crossed: q.crossed, row: q.row, easy: q.easy, noses: q.noses });
      if (argv.includes('--why') && seed === 1 && late === opt('hand', 0.3) && set === 'normal' && q.t > opt('from', 0) && q.t < opt('until', 12) && k % 6 === 0) console.log(q.t.toFixed(1), Math.round(p.x - TREE.x), Math.round(TREE.foot - p.y), p.grounded, q.hangs?.gap, JSON.stringify(want), JSON.stringify(next), JSON.stringify(act));
      want0 = want;
      // (a new thought reaches the thumb a little later, never twice alike)
      if (want.do !== 'keep' && JSON.stringify(want) !== JSON.stringify(next)) { next = want; wait = Math.round((late * 0.35 + d() * late * 0.5) * 30); } if (!(act.do === 'twice' && two > 0) && wait-- <= 0) { const key = JSON.stringify(next); if (key !== was) { if (argv.includes('--trace') && seed === 1 && set === 'normal' && late === opt('hand', 0.3) && q.t > opt('from', 0) && q.t < opt('until', 12)) console.log(q.t.toFixed(1), key, `him ${Math.round(p.x - TREE.x)},${Math.round(TREE.foot - p.y)} ${p.grounded ? 'on' : 'air'} ${q.hangs ? `hangs ${q.hangs.gap}` : ''} | ${q.walkers.map((z) => `${z.how.slice(0, 2)}${Math.round(z.x - TREE.x)},${Math.round(TREE.foot - z.y)}${z.dir > 0 ? '>' : '<'}`).join(' ')}`); if (q.t - last > idle) { idle = q.t - last; idleAt = last; } last = q.t; was = key; act = next; if (act.do === 'flick') { r.frame({ ...(act.dir === 1 ? { right: true } : act.dir === -1 ? { left: true } : {}), press: true, jump: true }); continue; } } }
      if (act.do === 'run' && act.stop !== undefined && (act.stop - p.x) * act.dir! < 25) { act = { do: 'stand' }; was = JSON.stringify(act); if (next.do === 'run') next = act; }
      if (act.do === 'flick' && q.t - last > 0.35) { act = next = { do: 'stand' }; was = ''; }
      if (act.do === 'twice') { if (q.hangs) two = 99; r.frame(two > 24 ? {} : { press: two === 0 || two === 10, jump: true }); if (++two > 24) { two = 0; act = next = { do: 'stand' }; was = ''; } continue; } two = 0;
      r.frame({ ...(act.do !== 'stand' && act.dir === 1 ? { right: true } : act.do !== 'stand' && act.dir === -1 ? { left: true } : {}), jump: act.do === 'flick', ...(act.do === 'down' || act.do === 'slide' ? { down: true } : {}) });
    }
    if (first) { for (let k = 0; k < 150; k++) r.frame({}); (await import('node:fs')).writeFileSync(file, JSON.stringify(notes)); } tell = null;
    const q = run(), hs = q.log.flatMap((e, i) => { const o = e.what === 'takes' && q.log.slice(i).find((z) => z.what === 'leaves'); return o && o.t - e.t > 0.6 ? [o.t - e.t] : []; }).sort((a, b) => a - b); all.push({ bed: q.log.find((e) => e.what === 'home' && e.n === 7)?.t ?? 999, hung: hs[hs.length >> 1] ?? 0, hungMax: hs.at(-1) ?? 0, t: q.t, fell: q.log.filter((e) => e.what === 'falls').length, idle, at: idleAt, done: q.done, end: q.done ? '' : `him ${Math.round(r.p.x - TREE.x)},${Math.round(TREE.foot - r.p.y)} ${q.hangs?.gap} ${JSON.stringify(want0)} | ${q.walkers.map((z) => `${z.how.slice(0, 2)}${z.nap ? '~' : ''}${Math.round(z.x - TREE.x)},${Math.round(TREE.foot - z.y)}${z.dir > 0 ? '>' : '<'}r${z.rung}a${z.across}`).join(' ')}`, log: q.log.filter((e) => !['on', 'off'].includes(e.what)).map((e) => `${e.t.toFixed(1)} ${e.what}${e.who ?? ''}${e.n !== undefined ? `/${e.n}` : ''}`).join(', ') });
  }
  const mid = (f: (a: (typeof all)[0]) => number) => all.map(f).sort((a, b) => a - b)[Math.floor(all.length / 2)];
  console.log(`${way} ${set}, hand ${late} s: ${all.filter((a) => a.done).length} of ${all.length} home, ${mid((a) => a.t).toFixed(0)} s, fell ${mid((a) => a.fell)} (${all.map((a) => a.fell).sort((a, b) => a - b).join(' ')}), longest without a move ${mid((a) => a.idle).toFixed(1)} s (from ${mid((a) => a.at).toFixed(0)} s), bed ${mid((a) => a.bed).toFixed(0)} s, hung ${mid((a) => a.hung).toFixed(1)} s at a time, ${mid((a) => a.hungMax).toFixed(1)} at most`);
  if (argv.includes('--say')) for (const a of all) if (a.end) console.log('   not done:', a.end, '\n     ', a.log.slice(0, 700));
  if (argv.includes('--say')) console.log('  ', all[0].log);
}
