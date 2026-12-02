// every listed 3-1 roll, both settings, on the tree R: a hash of the built platforms (or the refusal), and w3.test.ts' head-room bar
import { createHash } from 'node:crypto';
const R = process.argv[2];
await import(`${R}/src/game/headlessDom.ts`);
const { buildListed, listedEntries } = await import(`${R}/tools/engine/libstage.ts`);
const capShelf = (p: any, all: readonly any[]) => p.type === 'bouncy' && Math.round(p.width) === 70 ? all.find((q) => q !== p && q.type !== 'bouncy' && Math.abs(q.y - (p.y + 30)) <= 1 && q.x <= p.x && q.x + q.width >= p.x + p.width) : undefined;
const all = listedEntries('3-1', 1000);
let rolls = 0, bad = 0, pairs = 0, refused = 0;
for (const d of ['normal', 'easy'] as const) for (const e of all) {
  rolls++;
  let st: any;
  try { st = buildListed('3-1', e.i, d); } catch (err) { refused++; console.log(`ROLL ${d} ${e.seed} REFUSED ${String(err).slice(0, 300)}`); continue; }
  const h = createHash('sha1').update(JSON.stringify(st.platforms.map((p: any) => [p.x, p.y, p.width, p.type]))).digest('hex').slice(0, 12);
  console.log(`ROLL ${d} ${e.seed} ${h}`);
  const P = st.platforms.filter((p: any) => p.type !== 'fragile' && p.type !== 'block' && p.y < st.gen2.tower!.floorY - 1);
  let n = 0;
  for (const a of P) for (const b of P) { const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), over = a.y - b.y; if (across > 30 && over > 1 && over < 84 && capShelf(b, P) !== a) { n++; console.log(`HIT seed ${e.seed} ${d}: x ${a.x}-${a.x + a.width}, y ${a.y} lies ${over} px under x ${b.x}-${b.x + b.width}, y ${b.y}`); } }
  if (n) bad++; pairs += n;
}
console.log(`HEADROOM counts: ${bad} of ${rolls} listed rolls breach; ${pairs} pairs; ${refused} refused (listed ${all.length} seeds x 2 settings)`);
