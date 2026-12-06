import '/tmp/claude-0/-home-user-Sloths-Adventure-/7e583671-8a54-5bea-9b2d-f6135a0aafe3/scratchpad/tm/src/game/headlessDom.ts';
import { buildListed, listedEntries } from '/tmp/claude-0/-home-user-Sloths-Adventure-/7e583671-8a54-5bea-9b2d-f6135a0aafe3/scratchpad/tm/tools/engine/libstage.ts';
const W3_CAP = { w: 70, up: 30 };
const capShelf = (p: any, all: readonly any[]) =>
  p.type === 'bouncy' && Math.round(p.width) === W3_CAP.w
    ? all.find((q) => q !== p && q.type !== 'bouncy' && Math.abs(q.y - (p.y + W3_CAP.up)) <= 1 && q.x <= p.x && q.x + q.width >= p.x + p.width)
    : undefined;
function hits(P: readonly any[]) {
  const out: any[] = [];
  for (const a of P) for (const b of P) {
    const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), over = a.y - b.y;
    if (across > 30 && over > 1 && over < 84 && capShelf(b, P) !== a) out.push({ a, b, over });
  }
  return out;
}
const only = process.argv[2] ? new Set(process.argv[2].split(',').map(Number)) : undefined;
const all = listedEntries('3-1', 1000);
for (const d of ['normal', 'easy'] as const) for (const e of all) {
  if (only && !only.has(e.seed)) continue;
  (globalThis as any).__mends = [];
  const st = buildListed('3-1', e.i, d) as any;
  const mends = [...((globalThis as any).__mends)];
  const P = st.platforms.filter((p: any) => p.type !== 'fragile' && p.type !== 'block' && p.y < st.gen2.tower!.floorY - 1);
  for (const h of hits(P)) {
    const who = (p: any) => { const m = mends.find((m: any) => Math.abs(m.to[2] - p.y) <= 1 && Math.abs(m.to[0] - p.x) <= 1 && Math.abs(m.to[1] - (p.x + p.width)) <= 1); return m ? `${m.kind} side ${m.side} from ${m.from[0]}-${m.from[1]}` : 'no mend'; };
    console.log(`seed ${e.seed} ${d}: lower id ${h.a.id} ${h.a.x}-${h.a.x + h.a.width} @${h.a.y} [${who(h.a)}] under upper id ${h.b.id} ${h.b.x}-${h.b.x + h.b.width} @${h.b.y} [${who(h.b)}] over ${h.over}`);
  }
  if (only) console.log(`seed ${e.seed} ${d}: mends ${JSON.stringify(mends)}`);
}
