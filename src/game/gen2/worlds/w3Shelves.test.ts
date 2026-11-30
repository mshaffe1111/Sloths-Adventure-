/**
 * THE STONE SHELVES (R-165.629, KIT-W3b-e/f): World 3's first LEVEL floating brick (w3.ts w3Shelves / w3ShelvesDark, W3_FLOATS, in
 * W3_LEVEL), rolled through the real pipeline (buildGen2Stage) on 3-2's stage config with World 3's kit under 3-2's parked string
 * (CODE below), both of its floating asks: 'Pf1<' (the shelves, no animal) and 'Wf1&>:&ocelot*1' (the ocelot on the brick's floor socket). On seeds 1-4 and both settings: each f node lays a shelves section; its three
 * shelves stand free (nothing under them but the cave floor, SHELF.first or more below), each SHELF.rise over the last; the exit bank
 * stands out of reach from the floor (over ROOT_UP's 190 px caught jump), so the shelves are the way; the asked ocelot stands on the
 * brick's OWN floor socket (R-165.629's ocelot socket, the lead's ask).
 * PLANT: the pool without the shelves -> every roll refuses the f node 'no f section in the pool' (the R1 family box 4 and box 5 counted
 * 16/16 before the brick); and the brick without its ocelot socket -> the W node's ocelot is not on the brick's socket.
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from '../../worldsData.ts';
import { buildGen2Stage } from '../pipeline.ts';
import { parseCode } from '../nodeCode.ts';
import { TYPE_OF_LETTER } from '../nodeAsks.ts';
import type { ContentType, GraphBrief, SectionTemplate, WorldKit } from '../types.ts';
import { SHELF, W3_FLOATS, W3_LEVEL, w3World } from './w3.ts';

const STAGE = '3-2';
/** 3-2's trimmed string as World 3's line can lay it (w3Level.test CODE_32's nodes; KIT-W3-SHARED-a: t-eng-w3 has no root bricks, so
 *  the parked ARC_32 string's 'r' nodes, t-kit-w3b's, are its ground and climb nodes here, and its S a climb, the shelves' cap being 2),
 *  so both f asks are rolled: 'Pf1<' (no animal) and 'Wf1&>:&ocelot*1' (the brick's floor socket); no two neighbours share a content
 *  letter and no letter passes its cap (V11) */
const CODE = 'A Tc1< Pg1> Pf1< Xc1&<:&ocelot*1 R Pg1< Wf1&>:&ocelot*1 R Pc1&<:&ocelot*1 Cg1&>:&ocelot*2 R Sc1&<:&ocelot*3 E';
const SEEDS = [1, 2, 3, 4];
const SHELF_IDS = new Set(W3_FLOATS.map((s) => s.id));
const config = { ...generateAllLevels().find((c) => c.id === STAGE && !c.secret)!, unlocked: true };

/** World 3's kit (its whole manifest, W3_LEVEL with it) under a graph of CODE, its length by COUNT the way 3-2's parked row reads it
 *  (t-kit-w3b-row32 kitLib32: chunkSeconds 60), `own` in place of W3_LEVEL (the plants take pieces out) */
function kitWith(own: readonly SectionTemplate[]): WorldKit {
  const k = w3World(), M = k.manifest;
  const level = new Set(W3_LEVEL.map((q) => q.id));
  const deal: Partial<Record<ContentType, number>> = {};
  for (const t of parseCode(CODE)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
  const brief: GraphBrief = { ends: 'quiet', trend: 'level', branching: 'none', teaches: [], deal, dealExact: true };
  return { ...k, manifest: { ...M, sections: [...M.sections.filter((q) => !level.has(q.id)), ...own],
    graphs: { chunkSeconds: 60, list: [{ id: `lv-shelves-${STAGE}`, archetype: 'stealth', code: CODE }], briefs: { [STAGE]: brief } } } };
}
const roll = (own: readonly SectionTemplate[], seed: number, difficulty: 'normal' | 'easy') => buildGen2Stage({ config, kit: kitWith(own), seed, difficulty });
type Gen2 = { errors?: string[]; sections: Array<{ uid: string; template: string; node?: string; x0: number; x1: number }>;
  fills: Array<{ role: string; section: string; socket: string; what?: string }>; nodes: Array<{ token: string }>; graph: { nodes: Array<{ id: string }> } };

test("3-2's f asks ('Pf1<', 'Wf1&>:&ocelot*1') lay the stone shelves on every roll: three free shelves rising SHELF.rise each, the exit out of the floor's reach, the ocelot on the brick's floor socket", () => {
  const bad: string[] = [];
  for (const seed of SEEDS) for (const d of ['normal', 'easy'] as const) {
    const st = roll(W3_LEVEL, seed, d);
    const g = st.gen2 as unknown as Gen2;
    if (g.errors?.length) bad.push(`${d} ${seed}: refused ${g.errors.join(' | ')}`);
    for (const at of ['Pf1<', 'Wf1&']) {
      // (the node by its place in CODE: a node the pool cannot fill is laid under another letter, so its laid token is not read)
      const i = CODE.split(' ').findIndex((t) => t.startsWith(at));
      const sec = i < 0 ? undefined : g.sections.find((s) => s.node === g.graph.nodes[i].id && SHELF_IDS.has(s.template));
      if (!sec) { bad.push(`${d} ${seed} ${at}: no shelves section (laid ${g.sections.map((s) => s.template).join(', ')})`); continue; }
      const inSec = st.platforms.filter((p) => p.x >= sec.x0 - 2 && p.x + p.width <= sec.x1 + 2);
      // (a shelf is a thin free ledge: Easy widens them, so they are read by build, never by Normal's width)
      const shelves = inSec.filter((p) => p.height <= 30 && p.width >= SHELF.w[0] - 2).sort((a, b) => a.x - b.x);
      if (shelves.length !== 3) { bad.push(`${d} ${seed} ${at}: ${shelves.length} shelves in ${Math.round(sec.x0)}-${Math.round(sec.x1)}`); continue; }
      const floor = inSec.filter((p) => !shelves.includes(p)).sort((a, b) => b.y - a.y)[0];
      for (let k = 0; k < 3; k++) {
        const s = shelves[k];
        const under = inSec.filter((p) => p !== s && p.y > s.y && p.y - s.y < SHELF.first - 2 && p.x < s.x + s.width && p.x + p.width > s.x);
        if (under.length) bad.push(`${d} ${seed} ${at}: shelf ${k} at x ${Math.round(s.x)} has a piece ${Math.round(under[0].y - s.y)} px under it (not free)`);
        if (k && Math.abs(shelves[k - 1].y - s.y - SHELF.rise) > 2) bad.push(`${d} ${seed} ${at}: shelf ${k} rises ${Math.round(shelves[k - 1].y - s.y)} px, not ${SHELF.rise}`);
      }
      const out = inSec.filter((p) => p.x > shelves[2].x && !shelves.includes(p)).sort((a, b) => a.y - b.y)[0];
      if (!out || floor.y - out.y <= 190) bad.push(`${d} ${seed} ${at}: exit bank ${out ? Math.round(floor.y - out.y) : '-'} px over the floor (must be out of a 190 px jump)`);
      const cats = g.fills.filter((f) => f.role === 'enemy' && f.what === 'ocelot' && f.section === sec.uid && f.socket === 'ocelot').length;
      if (at === 'Wf1&' && d === 'normal' && cats !== 1) bad.push(`${d} ${seed} ${at}: ${cats} ocelots on the brick's floor socket (asked 1)`);
    }
  }
  assert.deepEqual(bad, []);
});

test("PLANTS: the pool without the shelves refuses the f node on every roll; the shelves without their ocelot socket put no ocelot on it", () => {
  const noShelves = W3_LEVEL.filter((s) => !SHELF_IDS.has(s.id));
  const missed = SEEDS.filter((seed) => !((roll(noShelves, seed, 'normal').gen2 as unknown as Gen2).errors ?? []).some((e) => /no f section in the pool|content 'f'|floating/.test(e)));
  assert.deepEqual(missed, [], 'a roll without the shelves did not refuse the f node');
  const noCat = W3_LEVEL.map((s) => (SHELF_IDS.has(s.id) ? { ...s, sockets: s.sockets.filter((q) => q.role !== 'enemy') } : s));
  const onSocket = SEEDS.filter((seed) => {
    const g = roll(noCat, seed, 'normal').gen2 as unknown as Gen2;
    const shelves = new Set(g.sections.filter((s) => SHELF_IDS.has(s.template)).map((s) => s.uid));
    return g.fills.some((f) => f.role === 'enemy' && shelves.has(f.section) && f.socket === 'ocelot');
  });
  assert.deepEqual(onSocket, [], 'an ocelot stood on a socket the brick no longer has');
});
