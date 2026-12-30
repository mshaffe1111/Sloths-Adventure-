import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
const { chairToy } = await import('/home/user/Sloths-Adventure-/src/game/direct/chairsToy.ts');
const { RISE_TOY, riseLayout } = await import('/home/user/Sloths-Adventure-/src/game/direct/riseHarness.ts');
const way = process.argv[2] ?? 'one', set = (process.argv[3] ?? 'normal') as any, N = Number(process.argv[4] ?? 20), cap = Number(process.argv[5] ?? 120);
const rnd = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const out: any[] = [], secs: number[][] = [];
const from = Number(process.env.FROM ?? 1);
for (let seed = from; seed < from + N; seed++) {
  const r: any = chairToy(RISE_TOY, (s: any) => riseLayout(way, s), set), R = r.e.pieces.find((q: any) => q.kind === 'rise'), q = rnd(seed * 7919), X = R.laid.row.x, W = R.laid.row.floors[0].cells.length * 140, top = R.ys.length - 1;
  r.useRealInput?.(); r.safe = false; const hp0 = r.p.hp;
  let t = 0, first = NaN, line = NaN, dir = 1, till = 0, jumps: number[] = [];
  // (to the shaft, as anybody goes)
  while (r.p.x < X + 40 && t < 20) { r.frame({ right: true }); t += 1 / 30; }
  const t0 = t; const at0: number[] = []; let b0 = -1; let still = 0, longest = 0, px = r.p.x, py = r.p.y;
  for (; t - t0 < cap && !(r.p.grounded && (Math.abs(r.p.y - R.ys[top]) < 4)); t += 1 / 30) {
    if (R.best > b0) { b0 = R.best; at0[b0] = t; }
    if (t >= till) { const u = q(); dir = u < 0.38 ? 1 : u < 0.76 ? -1 : 0; till = t + 0.3 + q() * 0.7; if (q() < 0.62) { jumps = [t + q() * 0.2]; if (q() < 0.6) jumps.push(jumps[0] + 0.18 + q() * 0.25); } }
    const press = jumps.length > 0 && t >= jumps[0]; if (press) jumps.shift();
    if (r.p.x < X + (R.at === R.laid.row.rest ? -290 : 24)) dir = 1; if (r.p.x > X + W + (R.at === R.laid.row.rest ? 300 : 40)) dir = -1;
    r.frame({ right: dir > 0, left: dir < 0, press, jump: press });
    for (const e of R.log) { if (e.what === 'thrown' && first !== first) first = e.t; if (e.what === 'hole' && e.n > 1 && line !== line) line = e.t; }
  }
  if (!(r.p.grounded && Math.abs(r.p.y - R.ys[top]) < 4) || process.env.LOG) console.log('seed', seed, R.log.slice(-60).map((e: any) => `${e.t.toFixed(0)}${e.what}${e.f}.${e.c}`).join(' '));
  { const L=R.log.filter((q:any)=>q.what!=='petal'); L.forEach((e:any,k:number)=>{ if(e.what==='fell'&&e.c>2) console.log('FELL3',seed,'floor',e.f,L.slice(Math.max(0,k-20),k+3).map((q:any)=>`${q.t.toFixed(1)}${q.what}${q.f}.${q.c}`).join(' ')); }); }
  const c = (w: string) => R.log.filter((e: any) => e.what === w).length;
  secs.push(at0); out.push({ hurt: hp0 - r.p.hp, seed, s: +(t - t0).toFixed(1), top: r.p.grounded && (Math.abs(r.p.y - R.ys[top]) < 4), line: +(line - t0).toFixed(1), thrown: +(first - t0).toFixed(1), n: c('thrown'), holes: c('hole'), fell: c('fell'), at: R.at, sits: c('sits'), most: Math.max(0, ...R.log.filter((e: any) => e.what === 'fell').map((e: any) => e.c)) });
}
for (const o of out) console.log(JSON.stringify(o));
const s = out.map((o) => o.s).sort((a, b) => a - b); console.log(way, set, 'up', out.filter((o) => o.top).length, 'of', N, 'median', s[N >> 1], 'worst', s[N - 1], 'worst fall', Math.max(...out.map((o) => o.most)));

const ends=[0,3,6,9,13,16,19,23,24,28,31,34,37,40,44], names=['1 line','2 there','3 cork','4 which two','5 ask','A copies','A2 no middle','6 rest','7 quick','8 down','B chick','C keeps it','9 who can','10 all'];
if (way==='level') for(let i=0;i<14;i++){ const v=secs.map(a=>{const f=(k:number)=>{for(let j=k;j<=44;j++) if(a[j]!==undefined) return a[j]; return NaN;}; return f(ends[i+1])-f(ends[i]);}).filter(x=>x===x).sort((a,b)=>a-b); console.log(names[i].padEnd(12),'median',v[v.length>>1]?.toFixed(0),'p90',v[Math.floor(v.length*.9)]?.toFixed(0),'worst',v.at(-1)?.toFixed(0)); }

console.log('hearts lost: none', out.filter((o) => o.hurt === 0).length, 'one', out.filter((o) => o.hurt === 1).length, 'more', out.filter((o) => o.hurt > 1).length, 'most', Math.max(...out.map((o) => o.hurt)));
