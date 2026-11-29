/**
 * 3-1's SIGNATURE falling bricks, box w's two (w3Sig31Lip.ts: a soft drop, a hop UP to the glowing lip, then the long fall;
 * w3Sig31Ledge.ts: two walk-off steps down the ledge, then the wide dark leap), THE TOY (KIT-W3a box w; level.md rules 21, 23, 27:
 * proven on the REAL pipeline, read from the BUILT stage). Box v's toy (w3Sig31v.test.ts) for these two, with the signature pool
 * narrowed to them (the other seven signature bricks dropped from the toy kit), so the signature node MUST lay each:
 *   - the signature node holds both, falling (each built exit below its entry), none twice, no refusal names either;
 *   - each brick's built span sits inside one dark (darkEnds 'glow': the whole descent past the mouth is dark, 3-1.md :17-18);
 *   - each built drop is inside the down tower's sight (tower.ts TOWER.see): the drop as BUILT, after the roll's tempo (R-165.612);
 *   - each declares its widest roll inside the down tower's bar (w3.ts W3_TOWER_WIDEST of the 1140 storey, Easy's pads), pieces 120+;
 *     all NINE signature shapes distinct (each step's kind, drop band and gap band);
 *   - PLANT: both dropped too -> neither is laid, the slots they filled are gone, and the signature goes (more) short.
 */
import '../../headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildGen2Stage } from '../pipeline.ts';
import { LISTED } from '../listed.ts';
import { parseCode } from '../nodeCode.ts';
import { TYPE_OF_LETTER } from '../nodeAsks.ts';
import { generateAllLevels } from '../../worldsData.ts';
import { TOWER } from '../tower.ts';
import { EASY_LANDING, type ContentType, type SectionTemplate, type WorldKit } from '../types.ts';
import { STAGE_31, W3_TOWER_WIDEST } from './w3.ts';
import { W3_31_SIG_LIP } from './w3Sig31Lip.ts';
import { W3_31_SIG_LEDGE } from './w3Sig31Ledge.ts';
import { W3_31_SIG_FUNGUS } from './w3Sig31Fungus.ts';
import { W3_31_SIG_ROOTS } from './w3Sig31Roots.ts';
import { W3_31_SIG_SPRAY } from './w3Sig31Spray.ts';
import { W3_31_SIG_THORN } from './w3Sig31Thorn.ts';
import { W3_31_SIG_PUFF } from './w3Sig31PuffLit.ts';
import { W3_31_SIG_CURTAIN } from './w3Sig31Curtain.ts';
import { W3_31_SIG_POOL } from './w3Sig31Pool.ts';

const CODE = 'A Tg1:#soft Xf1> R Wf1>:#dark@puff R Sg1_<:#dark E';
const SEEDS = [1, 2];
const BOTH = ['normal', 'easy'] as const;
const MINE = [...W3_31_SIG_LIP, ...W3_31_SIG_LEDGE];
const IDS = MINE.map((t) => t.id);
/** the other seven signature bricks (boxes s, t and v), out of the toy's pool so the signature must lay box w's */
const SEVEN = [...W3_31_SIG_FUNGUS, ...W3_31_SIG_ROOTS, ...W3_31_SIG_SPRAY, ...W3_31_SIG_THORN, ...W3_31_SIG_PUFF, ...W3_31_SIG_CURTAIN, ...W3_31_SIG_POOL];
const OTHERS = SEVEN.map((t) => t.id);

/** 3-1's real kit with the toy code as its one graph (its deal the toy code's); `plant` drops box w's two too */
function toyKit(plant = false): WorldKit {
  const k = LISTED[STAGE_31].kit(), G = k.manifest.graphs!;
  const deal: Partial<Record<ContentType, number>> = {};
  for (const t of parseCode(CODE)) {
    const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined;
    if (ty) deal[ty] = (deal[ty] ?? 0) + 1;
  }
  const drop = new Set(['w3-31-thorn-gaps', ...OTHERS, ...(plant ? IDS : [])]);
  return { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.filter((t) => !drop.has(t.id)), graphs: { ...G, list: [{ ...G.list[0], code: CODE }], briefs: { [STAGE_31]: { ...G.briefs[STAGE_31], deal } } } } };
}
const config = () => generateAllLevels().find((c) => c.id === STAGE_31 && !c.secret)!;
type Plat = { x: number; y: number; width: number } & Record<string, unknown>;
type Zone = { kind: string; x0?: number; x1?: number; baseY?: number };
type Built = { platforms: Plat[]; zones?: Zone[]; gen2: { errors?: string[]; sections: Array<{ uid: string; template: string; node: string; x0?: number; x1?: number }>; graph: { nodes: Array<{ id: string; job?: string }> } } };
const rolls = new Map<string, Built>();
function roll(seed: number, d: (typeof BOTH)[number], plant = false): Built {
  if (readied !== STAGE_31) readyDraft(STAGE_31);
  const key = `${plant}:${seed}:${d}`;
  if (!rolls.has(key)) rolls.set(key, buildGen2Stage({ config: config(), kit: toyKit(plant), seed, difficulty: d }) as unknown as Built);
  return rolls.get(key)!;
}
const sigNode = (st: Built) => st.gen2.graph.nodes.find((n) => n.job === 'signature')?.id ?? 'none';
/** a built section's pieces, top first (box t's measure, w3Sig31t.test.ts): the moss_stone platforms inside the section's built x span,
 *  the one run of the template's piece count laid one after another (consecutive ids), each inside its declared width band (Easy's pad
 *  on a landing on Easy, 2 px either way), each no higher than the one before (a level jump, dy 0, counts) but by its declared hop up */
const piecesOf = (st: Built, s: { x0?: number; x1?: number; template: string }, d: (typeof BOTH)[number]) => {
  const t = MINE.find((q) => q.id === s.template)!, n = t.pieces.length;
  const band = (k: number) => { const w = t.pieces[k].w; return Array.isArray(w) ? w : [w, w]; };
  const pad = (k: number) => (d === 'easy' && t.pieces[k].landing ? EASY_LANDING : 0);
  // (a step may rise only by its declared up band (the lip's hop up): a dyPx band is laid exactly (R-165.612), a dy band times 1.5 for the roll's tempo)
  const up = (k: number) => { const pl = t.pieces[k].place as { dy?: [number, number]; dyPx?: [number, number] }; const b = pl.dyPx ?? pl.dy; return b && b[0] < 0 ? -b[0] * (pl.dyPx ? 1 : 1.5) : 0; };
  const fits = (p: Plat, k: number) => p.width >= band(k)[0] + pad(k) - 2 && p.width <= band(k)[1] + pad(k) + 2;
  const ps = st.platforms.filter((p) => p.style === 'moss_stone' && p.x >= s.x0! - 1 && p.x + p.width <= s.x1! + 1).sort((a, b) => Number(a.id) - Number(b.id));
  const runs: Plat[][] = [];
  for (let i = 0; i + n <= ps.length; i++) {
    const w = ps.slice(i, i + n);
    if (w.every((p, k) => fits(p, k) && (k === 0 || (Number(p.id) === Number(w[k - 1].id) + 1 && p.y >= w[k - 1].y - 1 - up(k))))) runs.push(w);
  }
  assert.equal(runs.length, 1, `${s.template}: ${runs.length} runs of ${n} consecutive moss_stone pieces of its declared widths in its span ${s.x0}-${s.x1} (of ${ps.length})`);
  return runs[0];
};

test("the toy's signature node holds both of box w's falling bricks, none twice, no refusal names any, each falls and sits in the dark", () => {
  for (const seed of SEEDS) for (const d of BOTH) {
    const st = roll(seed, d);
    const at = st.gen2.sections.filter((s) => s.node === sigNode(st)).map((s) => s.template);
    for (const id of IDS) assert.equal(at.filter((t) => t === id).length, 1, `${d} ${seed}: the signature ${sigNode(st)} holds ${at.join(', ')}: ${id} not once`);
    const named = (st.gen2.errors ?? []).filter((e) => IDS.some((id) => e.includes(id)));
    assert.deepEqual(named, [], `${d} ${seed}: a refusal names a box w brick`);
    for (const s of st.gen2.sections.filter((q) => IDS.includes(q.template))) {
      const ps = piecesOf(st, s, d);
      assert.ok(ps[ps.length - 1].y > ps[0].y, `${d} ${seed}: ${s.template} falls (built ${ps.map((p) => p.y).join(' -> ')})`);
      const x0 = Math.min(...ps.map((p) => p.x)), x1 = Math.max(...ps.map((p) => p.x + p.width));
      const dark = (st.zones ?? []).filter((z) => z.kind === 'dark' && z.x0! <= x0 + 1 && z.x1! >= x1 - 1);
      assert.ok(dark.length >= 1, `${d} ${seed}: ${s.template} (${Math.round(x0)}-${Math.round(x1)}) is not inside one dark`);
    }
  }
});

test("each of box w's built drops is inside the down tower's sight (TOWER.see), as BUILT after the roll's tempo", () => {
  const past: string[] = [];
  for (const seed of SEEDS) for (const d of BOTH) {
    const st = roll(seed, d);
    for (const s of st.gen2.sections.filter((q) => IDS.includes(q.template))) {
      const ps = piecesOf(st, s, d);
      console.log(`BUILT ${d} ${seed} ${s.template}: ${ps.map((p) => `${Math.round(p.x)}-${Math.round(p.x + p.width)} y${Math.round(p.y)}`).join(' | ')}; drops ${ps.slice(1).map((p, i) => Math.round(p.y - ps[i].y)).join(', ')}`);
      for (let i = 1; i < ps.length; i++) {
        const dy = ps[i].y - ps[i - 1].y;
        if (dy > TOWER.see) past.push(`${d} ${seed}: ${s.template} drop ${i} built ${Math.round(dy)} px`);
      }
    }
  }
  assert.deepEqual(past, [], `past the tower's sight ${TOWER.see}: ${past.join('; ')}`);
});

/** a brick's widest roll as its template declares it (box t's measure: widest widths and gap bands, Easy's pad on each landing) */
function declaredWidest(t: SectionTemplate): number {
  const at = new Map<string, { x: number; w: number }>();
  for (const pc of t.pieces) {
    const pl = pc.place;
    const w = (Array.isArray(pc.w) ? pc.w[1] : pc.w) + (pc.landing && pl.kind !== 'start' ? EASY_LANDING : 0);
    if (pl.kind === 'start') { at.set(pc.key, { x: 0, w }); continue; }
    assert.ok(pl.kind === 'walk' || (pl.kind === 'jump' && pl.gapPx), `${t.id}: ${pc.key} is a ${pl.kind} with no pixel band`);
    const a = at.get((pl as { after: string }).after)!;
    at.set(pc.key, { x: a.x + a.w + (pl.kind === 'jump' ? pl.gapPx![1] : 0), w });
  }
  const ps = [...at.values()];
  return Math.max(...ps.map((p) => p.x + p.w)) - Math.min(...ps.map((p) => p.x));
}

test("box w's signature bricks declare their widest roll inside the down tower's bar, every piece 120 px+, each a different shape", () => {
  const bar = Math.floor(W3_TOWER_WIDEST * (TOWER.width - 2 * TOWER.wall));
  for (const t of MINE) {
    console.log(`WIDEST ${t.id}: ${declaredWidest(t)} of ${bar}`);
    assert.ok(declaredWidest(t) <= bar, `${t.id} declares ${declaredWidest(t)} px, past the ${bar} px bar`);
    for (const pc of t.pieces) assert.ok((Array.isArray(pc.w) ? pc.w[0] : pc.w) >= 120, `${t.id}: ${pc.key} under 120 px`);
  }
  // (a shape: each step's kind, asked drop band and gap band, in order; no two of the nine signature bricks alike)
  const shape = (t: SectionTemplate) => JSON.stringify(t.pieces.map((p) => { const pl = p.place as { kind: string; dy?: unknown; dyPx?: unknown; gapPx?: unknown }; return [pl.kind, pl.dy ?? pl.dyPx ?? null, pl.gapPx ?? null]; }));
  const all = [...MINE, ...SEVEN];
  assert.equal(all.length, 9, `nine signature bricks, not ${all.length}`);
  assert.equal(new Set(all.map(shape)).size, all.length, 'two signature bricks share a shape');
});

/** the signature's slots the pool could not fill (pipeline.ts 'pool short at slot N (nK signature: ...)') */
const sigShort = (st: Built) => (st.gen2.errors ?? []).filter((e) => /^pool short at slot \d+ \(n\d+ signature: /.test(e)).length;

// (the plant's measure, box v's (w3Sig31v.test.ts :140): under the toy's old clock S's asked total moves with what is laid and the tower's
//  repeat bricks refill freed slots, so: the slots box w's bricks fill go 2 -> 0, and S still goes short without them. The full plant,
//  where the base is green, is the real row with ENG-TIME's clock (boxw/REPORT.md: sig-plant).)
test("PLANTED: box w's two dropped from the toy's pool too -> none is laid, the 2 slots they filled are gone, and the signature goes short", () => {
  for (const d of BOTH) {
    const st = roll(SEEDS[0], d, true), base = roll(SEEDS[0], d);
    const laid = st.gen2.sections.filter((s) => IDS.includes(s.template));
    assert.deepEqual(laid, [], `${d}: a dropped brick was laid`);
    const mine = (b: Built) => b.gen2.sections.filter((s) => s.node === sigNode(b) && IDS.includes(s.template)).length;
    const asked = (b: Built) => b.gen2.sections.filter((s) => s.node === sigNode(b)).length + sigShort(b);
    console.log(`PLANT ${d} ${SEEDS[0]}: box w's bricks in S ${mine(base)} with, ${mine(st)} without; S short ${sigShort(base)} with, ${sigShort(st)} without; S asked ${asked(base)} with, ${asked(st)} without`);
    assert.equal(mine(base), IDS.length, `${d}: with them, S holds ${mine(base)} of box w's ${IDS.length}`);
    assert.ok(sigShort(st) >= 1 && sigShort(st) > sigShort(base), `${d}: without them the signature short ${sigShort(st)} vs ${sigShort(base)} with them`);
  }
});
