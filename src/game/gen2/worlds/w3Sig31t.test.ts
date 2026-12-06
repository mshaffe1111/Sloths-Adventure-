/**
 * 3-1's SIGNATURE falling bricks, box t's two (w3Sig31Thorn.ts: the jump out past the thorn shelf; w3Sig31PuffLit.ts: the drop lit by
 * a puff), THE TOY (KIT-W3a box t; level.md rules 21, 23, 27: proven on the REAL pipeline, read from the BUILT stage). Box s's toy
 * (w3Sig31.test.ts on t-kit-w3a-puff e3dadc794) word for word for these two bricks, plus the puff's own check:
 *   - the signature node holds BOTH bricks, falling (each built exit below its entry), no refusal names either;
 *   - each built drop is inside the down tower's sight (tower.ts TOWER.see): the drop as BUILT, after the roll's tempo (R-165.612);
 *   - each declares its widest roll inside the down tower's bar (w3.ts W3_TOWER_WIDEST of the 1140 storey, Easy's pads counted);
 *   - the puff brick's lit shelf carries its spore zone and a CLOCKED light inside it (gen2/dark.ts: the landing takes the puff's light);
 *   - PLANT: both dropped from the pool -> neither is laid and the signature goes 2 slots MORE short (box s's wording 'no g section
 *     in the pool' never shows on this row: the pool keeps a ground signature section, 'no g section left (1 in the pool, 1 laid)').
 */
import '../../headlessDom.ts';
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
import { W3_31_SIG_THORN } from './w3Sig31Thorn.ts';
import { W3_31_SIG_PUFF, w3SigPuffDrop31 } from './w3Sig31PuffLit.ts';

const CODE = 'A Tg1:#soft Xf1> R Wf1>:#dark@puff R Sg1_<:#dark E';
const SEEDS = [1, 2];
const BOTH = ['normal', 'easy'] as const;
const MINE = [...W3_31_SIG_THORN, ...W3_31_SIG_PUFF];
const IDS = MINE.map((t) => t.id);

/** 3-1's real kit with the toy code as its one graph (its deal the toy code's); `plant` drops box t's two bricks */
function toyKit(plant = false): WorldKit {
  const k = LISTED[STAGE_31].kit(), G = k.manifest.graphs!;
  const deal: Partial<Record<ContentType, number>> = {};
  for (const t of parseCode(CODE)) {
    const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined;
    if (ty) deal[ty] = (deal[ty] ?? 0) + 1;
  }
  const drop = new Set(['w3-31-thorn-gaps', ...(plant ? IDS : [])]);
  return { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.filter((t) => !drop.has(t.id)), graphs: { ...G, list: [{ ...G.list[0], code: CODE }], briefs: { [STAGE_31]: { ...G.briefs[STAGE_31], deal } } } } };
}
const config = () => generateAllLevels().find((c) => c.id === STAGE_31 && !c.secret)!;
type Plat = { x: number; y: number; width: number } & Record<string, unknown>;
type Zone = { kind: string; x0?: number; x1?: number; baseY?: number; lights?: Array<{ x: number; y: number; clock?: unknown }> };
type Built = { platforms: Plat[]; zones?: Zone[]; gen2: { errors?: string[]; loosened?: string[]; sections: Array<{ uid: string; template: string; node: string; x0?: number; x1?: number }>; graph: { nodes: Array<{ id: string; job?: string }> } } };
const rolls = new Map<string, Built>();
function roll(seed: number, d: (typeof BOTH)[number], plant = false): Built {
  const key = `${plant}:${seed}:${d}`;
  if (!rolls.has(key)) rolls.set(key, buildGen2Stage({ config: config(), kit: toyKit(plant), seed, difficulty: d }) as unknown as Built);
  return rolls.get(key)!;
}
const sigNode = (st: Built) => st.gen2.graph.nodes.find((n) => n.job === 'signature')?.id ?? 'none';
/** a built section's pieces, top first. A platform carries no section uid, so: the moss_stone platforms inside the section's built x span,
 *  in lay order (id), and the one run of the template's piece count laid one after another (consecutive ids) that steps DOWN; no other
 *  toy section lays moss_stone, but other storeys' stone can sit in the same x span, so exactly one such run must exist (else it fails) */
const piecesOf = (st: Built, s: { x0?: number; x1?: number; template: string }, d: (typeof BOTH)[number]) => {
  const t = MINE.find((q) => q.id === s.template)!, n = t.pieces.length;
  // (box t: two of these bricks laid storey after storey chain into overlapping stepping-down runs, so a run must also be THIS brick's:
  //  each piece's built width inside its declared band, a landing's with Easy's pad on Easy, 2 px either way)
  const band = (k: number) => { const w = t.pieces[k].w; return Array.isArray(w) ? w : [w, w]; };
  const pad = (k: number) => (d === 'easy' && t.pieces[k].landing ? EASY_LANDING : 0);
  const fits = (p: Plat, k: number) => p.width >= band(k)[0] + pad(k) - 2 && p.width <= band(k)[1] + pad(k) + 2;
  const ps = st.platforms.filter((p) => p.style === 'moss_stone' && p.x >= s.x0! - 1 && p.x + p.width <= s.x1! + 1).sort((a, b) => Number(a.id) - Number(b.id));
  const runs: Plat[][] = [];
  for (let i = 0; i + n <= ps.length; i++) {
    const w = ps.slice(i, i + n);
    if (w.every((p, k) => fits(p, k) && (k === 0 || (Number(p.id) === Number(w[k - 1].id) + 1 && p.y > w[k - 1].y)))) runs.push(w);
  }
  assert.equal(runs.length, 1, `${s.template}: ${runs.length} runs of ${n} consecutive stepping-down moss_stone pieces of its declared widths in its span ${s.x0}-${s.x1} (of ${ps.length})`);
  return runs[0];
};

test("the toy's signature node holds both of box t's falling bricks, and no refusal names either", () => {
  for (const seed of SEEDS) for (const d of BOTH) {
    const st = roll(seed, d);
    const at = st.gen2.sections.filter((s) => s.node === sigNode(st)).map((s) => s.template);
    for (const id of IDS) assert.ok(at.includes(id), `${d} ${seed}: the signature ${sigNode(st)} holds ${at.join(', ')}, not ${id}`);
    const named = (st.gen2.errors ?? []).filter((e) => IDS.some((id) => e.includes(id)));
    assert.deepEqual(named, [], `${d} ${seed}: a refusal names a box t brick`);
    for (const s of st.gen2.sections.filter((q) => IDS.includes(q.template))) {
      const ps = piecesOf(st, s, d);
      assert.ok(ps.length >= 2 && ps[ps.length - 1].y > ps[0].y, `${d} ${seed}: ${s.template} falls (built ${ps.map((p) => p.y).join(' -> ')})`);
    }
  }
});

test("each built drop is inside the down tower's sight (TOWER.see), as BUILT after the roll's tempo", () => {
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
  // (every roll measured and printed first, then the one verdict: the drops past the tower's sight, tempo-scaled dy, R-165.612)
  assert.deepEqual(past, [], `past the tower's sight ${TOWER.see}: ${past.join('; ')}`);
});

/** a brick's widest roll as its template declares it (w3Puff31.test's measure: widest widths and gap bands, Easy's pad on each landing) */
function declaredWidest(t: SectionTemplate): number {
  const at = new Map<string, { x: number; w: number }>();
  for (const pc of t.pieces) {
    const pl = pc.place;
    const w = (Array.isArray(pc.w) ? pc.w[1] : pc.w) + (pc.landing && pl.kind !== 'start' ? EASY_LANDING : 0);
    if (pl.kind === 'start') { at.set(pc.key, { x: 0, w }); continue; }
    assert.ok(pl.kind === 'jump' && pl.gapPx, `${t.id}: ${pc.key} is a ${pl.kind} with no pixel band`);
    const a = at.get(pl.after)!;
    at.set(pc.key, { x: a.x + a.w + pl.gapPx[1], w });
  }
  const ps = [...at.values()];
  return Math.max(...ps.map((p) => p.x + p.w)) - Math.min(...ps.map((p) => p.x));
}

test("box t's signature bricks declare their widest roll inside the down tower's bar, every piece 120 px+", () => {
  const bar = Math.floor(W3_TOWER_WIDEST * (TOWER.width - 2 * TOWER.wall));
  for (const t of MINE) {
    assert.ok(declaredWidest(t) <= bar, `${t.id} declares ${declaredWidest(t)} px, past the ${bar} px bar`);
    for (const pc of t.pieces) assert.ok((Array.isArray(pc.w) ? pc.w[0] : pc.w) >= 120, `${t.id}: ${pc.key} under 120 px`);
  }
});

/** the signature's slots the pool could not fill (pipeline.ts 'pool short at slot N (nK signature: ...)') */
const sigShort = (st: Built) => (st.gen2.errors ?? []).filter((e) => /^pool short at slot \d+ \(n\d+ signature: /.test(e)).length;
/** the signature node's laid sections whose brick serves the signature (its own) */
let sigJob: Set<string> | undefined;
/** (read once 3-1's row is readied, roll(): LISTED holds the draft row only after readyDraft) */
const SIG_JOB = () => (sigJob ??= new Set(LISTED[STAGE_31].kit().manifest.sections.filter((t) => t.jobs?.includes('signature')).map((t) => t.id)));
const sigOwn = (st: Built) => st.gen2.sections.filter((q) => q.node === sigNode(st) && SIG_JOB().has(q.template)).length;
/** the signature's slots not filled by its own bricks: short, or loosely filled by another job's brick */
const sigMiss = (st: Built) => sigShort(st) + st.gen2.sections.filter((q) => q.node === sigNode(st) && !SIG_JOB().has(q.template)).length;
/** the signature node's slots, and those the pool filled AS ASKED: its slots less the lay's own list of the ones it could not
 *  (gen2.loosened, one line a slot; gen2.errors carries the same lines twice on Easy, Normal's plan's and its own) */
const sigSlots = (st: Built) => st.gen2.sections.filter((q) => q.node === sigNode(st)).length;
const sigFilled = (st: Built) => sigSlots(st) - (st.gen2.loosened ?? []).filter((l) => /^slot \d+ \(n\d+ signature: /.test(l)).length;

test("PLANTED: box t's two bricks dropped from 3-1's pool -> neither is laid, and the signature goes 2 slots MORE short than with them", () => {
  for (const d of BOTH) {
    const st = roll(SEEDS[0], d, true), base = roll(SEEDS[0], d);
    const laid = st.gen2.sections.filter((s) => IDS.includes(s.template));
    assert.deepEqual(laid, [], `${d}: a dropped brick was laid`);
    // (box af, by property, D151: the signature's slots WITHOUT one of its own bricks are those short plus those a loosened fill gave
    //  another job's brick (pipeline.ts 'filled by its phase': on 4d649195f normal 1, a freed slot took w3-drops, so 'short' alone rose
    //  5 -> 6 while the signature's own bricks fell 9 -> 7; reference/qa-reports/KIT-W3a/boxaf/sigpeek-base.txt))
    console.log(`PLANT ${d} ${SEEDS[0]}: signature slots short ${sigShort(base)} with box t's two, ${sigShort(st)} without; own bricks ${sigOwn(base)} vs ${sigOwn(st)}; not its own ${sigMiss(base)} vs ${sigMiss(st)}; slots ${sigSlots(base)} vs ${sigSlots(st)}; filled as asked ${sigFilled(base)} vs ${sigFilled(st)}`);
    assert.ok(sigOwn(st) <= sigOwn(base) - IDS.length, `${d}: the signature lays ${sigOwn(st)} of its own bricks without box t's two vs ${sigOwn(base)} with them`);
    // (ENG-REDS 12-04: 'not its own, without >= with + 2' compared two rolls whose signature nodes are not the same length. The kept
    //  roll is the roll's own (normal 1 today: 14 slots with the bricks, 11 without; not its own 10 and 8), and it moves with any lay
    //  rule, as it did with ENG-THORN's tower rules. Read slot for slot against each roll's own node: without the two bricks the
    //  signature is still short, and the slots the pool fills as asked fall by exactly the two (9 -> 7). On nodes of one length that
    //  is 2 more short and, with the own bricks' fall above, 2 or more not its own: the old line, and more)
    assert.ok(sigShort(st) >= 1, `${d}: without box t's two the signature is not short (${sigShort(st)})`);
    assert.equal(sigFilled(st), sigFilled(base) - IDS.length, `${d}: without box t's two the signature fills ${sigFilled(st)} of its ${sigSlots(st)} slots as asked vs ${sigFilled(base)} of ${sigSlots(base)} with them`);
  }
});

test("the puff brick's lit shelf b carries its spore zone, and a CLOCKED light sits inside it (the drop is made on the puff's light)", () => {
  const miss: string[] = [];
  for (const seed of SEEDS) for (const d of BOTH) {
    const st = roll(seed, d);
    for (const s of st.gen2.sections.filter((q) => q.template === w3SigPuffDrop31.id)) {
      const b = piecesOf(st, s, d)[1];
      const sp = (st.zones ?? []).filter((z) => z.kind === 'spore' && z.x0! >= b.x - 1 && z.x1! <= b.x + b.width + 1 && Math.abs(z.baseY! - b.y) < 2);
      const clocked = (st.zones ?? []).filter((z) => z.kind === 'dark').flatMap((z) => (z.lights ?? []).filter((l) => l.clock));
      const lit = clocked.filter((l) => sp.some((z) => l.x >= z.x0! && l.x <= z.x1!));
      console.log(`PUFF ${d} ${seed}: b ${Math.round(b.x)}-${Math.round(b.x + b.width)} y${Math.round(b.y)}; spore ${sp.map((z) => `${Math.round(z.x0!)}-${Math.round(z.x1!)}`).join(',') || 'none'}; clocked in it ${lit.map((l) => `${Math.round(l.x)},${Math.round(l.y)}`).join(' ') || 'none'}`);
      if (!sp.length || !lit.length) miss.push(`${d} ${seed}: spore ${sp.length}, clocked lights in it ${lit.length}`);
    }
  }
  assert.deepEqual(miss, [], `the puff brick's landing not lit by its puff: ${miss.join('; ')}`);
});
