/**
 * DOES A THUMB ON A TREE SAY WHAT IT SAID BEFORE? (ENG-W7DIG; the lead, 12-24): npx tsx tools/qa/climbSame.ts <rev> [strokes, 20000]
 * The touch reader and the Pad of `rev` (git) beside those that stand here: the same random strokes to both while he holds a tree, a liana or a net, and every word they say to the game, and its moment,
 * is compared. One finger, or more; he may take hold, or let go, in the middle of a stroke. It exits 1 on a difference, and prints how many of what kind, and the first of each.
 * No dug hold is ever asked for: there they are meant to differ (climbPush.test.ts).
 */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TouchGestures } from '../../src/game/touchGestures.ts';
import { PadInput } from '../../src/game/padControl.ts';

const rev = process.argv[2], N = Number(process.argv[3] ?? 20000), root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
if (!rev) throw new Error('which version? npx tsx tools/qa/climbSame.ts <rev>');
type Touch = typeof TouchGestures;
type Pad = typeof PadInput;
/** a file of that version, beside its own neighbours so that its imports find them; gone again as soon as it is read */
async function was(name: string): Promise<Record<string, unknown>> {
  const f = path.join(root, `src/game/${name}.was-${process.pid}.ts`);
  fs.writeFileSync(f, execFileSync('git', ['show', `${rev}:src/game/${name}.ts`], { cwd: root, maxBuffer: 1 << 26 }));
  try { return await import(pathToFileURL(f).href) as Record<string, unknown>; } finally { fs.unlinkSync(f); }
}

let R = 7;
const rnd = () => (R = (R * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const HOLDS = ['a tree', 'a liana', 'a net', 'a tree he lets go of', 'a tree he takes hold of'], bad = new Map<string, { n: number; first: string }>();
let words = 0;
function compare(kind: string, a: string[], b: string[], what: string) {
  words += a.length;
  const i = a.findIndex((w, k) => w !== b[k]), at = i >= 0 ? i : a.length === b.length ? -1 : a.length;
  if (at < 0) return;
  const q = bad.get(kind) ?? { n: 0, first: `${what}: ${rev} says '${a[at] ?? 'nothing more'}', here '${b[at] ?? 'nothing more'}'` };
  q.n++; bad.set(kind, q);
}
async function main() {
  const OT = (await was('touchGestures')).TouchGestures as Touch, OP = (await was('padControl')).PadInput as Pad;
  for (let k = 0; k < N; k++) {
    const kind = k % HOLDS.length, fingers = 1 + (k % 7 === 0 ? 1 : 0) + (k % 21 === 0 ? 1 : 0), W = k % 2 ? 844 : 390, evs: Array<{ e: 'd' | 'm' | 'u' | 't'; id: number; x: number; y: number; t: number }> = [];
    let t = 1000;
    for (let f = 1; f <= fingers; f++) {
      let x = 20 + rnd() * (W - 40), y = 80 + rnd() * 250;
      evs.push({ e: 'd', id: f, x, y, t });
      for (let s = 1 + Math.floor(rnd() * 4); s > 0; s--) {
        const v = () => (rnd() - 0.5) * (rnd() < 0.5 ? 6 : 30), vx = v(), vy = v();
        for (let i = 1 + Math.floor(rnd() * 12); i > 0; i--) { t += 16; if (rnd() < 0.7) { x += vx; y += vy; evs.push({ e: 'm', id: f, x, y, t }); } evs.push({ e: 't', id: 0, x: 0, y: 0, t }); }
        for (let i = rnd() * 45; i > 0; i--) { t += 16; evs.push({ e: 't', id: 0, x: 0, y: 0, t }); }
      }
      if (rnd() < 0.8) evs.push({ e: 'u', id: f, x, y, t });
      t += 20;
    }
    const flip = 1000 + rnd() * 1500;
    const says = (C: Touch): string[] => {
      let now = 0;
      const log: string[] = [], on = () => (kind === 4 ? now > flip : kind !== 3 || now < flip);
      const sink = new Proxy({}, { get: (_q, p) => (...a: unknown[]) => { log.push(`${now - 1000} ms ${String(p)} ${a.join()}`); } }) as ConstructorParameters<Touch>[0];
      const g = new C(sink, () => W, { assist: () => false, air: () => !on(), refined: () => true, kickNear: () => false, onVine: on, onSwing: () => kind === 1, onNet: () => kind === 2 } as ConstructorParameters<Touch>[2]);
      for (const q of evs) { now = q.t; if (q.e === 'd') g.down(q.id, q.x, q.y, q.t); else if (q.e === 'm') g.move(q.id, q.x, q.y, q.t); else if (q.e === 'u') g.up(q.id, q.x, q.y, q.t); else g.tick(q.t); }
      return log;
    };
    compare(`touch, ${HOLDS[kind]}, ${fingers === 1 ? 'one finger' : 'more fingers'}`, says(OT), says(TouchGestures), `stroke ${k}`);
  }
  for (let k = 0; k < N; k++) {
    const pts: Array<[number, number, boolean]> = [];
    let x = 0, y = 0, on = rnd() < 0.7;
    for (let i = 0; i < 40; i++) { x += (rnd() - 0.5) * 24; y += (rnd() - 0.5) * 24; if (rnd() < 0.05) on = !on; pts.push([x, y, on]); }
    const says = (C: Pad): string[] => {
      const log: string[] = [], own: Record<string, unknown> = { onVine: false, onNet: k % 3 === 0, onDug: false };
      const inp = new Proxy(own, { get: (o, p) => (p in o ? o[p as string] : (...a: unknown[]) => { log.push(`${String(p)} ${a.join()}`); }) }), q = new C(inp as unknown as ConstructorParameters<Pad>[0]);
      for (const [a, b, v] of pts) { own.onVine = v; q.pad(a, b); }
      q.padUp();
      return log;
    };
    compare(`the Pad, ${k % 3 === 0 ? 'a net' : 'a tree'}`, says(OP), says(PadInput), `push ${k}`);
  }
  console.log(`climbSame against ${rev}: ${N} strokes, ${N} pushes on the Pad, ${words} words: ${bad.size ? 'DIFFERENT' : 'the same, word for word'}`);
  for (const [kind, q] of bad) console.log(`  ${kind}: ${q.n}; ${q.first}`);
  process.exit(bad.size ? 1 : 0);
}
void main();
