/**
 * 3-2's TEACH lines reach the built stage (R-165.632, KIT-W3b-g step 2): for EVERY id in W3_TEACH32 (w3.ts, kitLib32's teachTips), each roll
 * of 3-2's REAL row (level.md rule 23: buildStage on DRAFT_TABLE '3-2' kit 'w3-32', never a toy), seeds 1-8 (R1's 16 rolls) on both
 * settings, carries a laid tip socket allowing it, said (not `unsaid`), its hint in the kit's words, marked the stage's own TEACH; and
 * (level.md rule 6) each is said 800+ px of route before its THING, nothing that hurts between, after the line before it. Said = the
 * pipeline's own tipReach (pipeline.ts). The things, read from the BUILT stage (rule 27):
 *   hang  -> the first root's start (st.ropes look 'root', its x0): T's root;
 *   still -> the near rim of the floor X's ocelot walks (the platform under the test node's laid ocelot): his first floor with a prowler;
 *   glow  -> the near edge of the first lit root patch (an awake zone light inside a root's span, x - r) or its socketed watcher before
 *            it, whichever is first (the lead's ruling 11-30): C's w3-root-lit on ARC_32.
 * Hurts: every hurt hollow (platform pit 'hurt') and every laid ocelot between the said point and the thing.
 * PLANTS (reference/qa-reports/KIT-W3b/box7/plant-*.txt): kitLib32 without its climb copies -> 'still' on no socket on every roll -> red;
 * the hang socket at 0.9 of the arrival ledge -> said under 800 px before the root -> red.
 *   npx tsx --test src/game/gen2/worlds/w3Teach32.test.ts
 */
import '../../headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_32, W3_TEACH32, W3_TIPS } from './w3.ts';

type Fill = { role: string; what?: string | null; unsaid?: boolean; x: number; y: number; section: string; socket?: string };
type Hint = { x: number; text: string; teach?: boolean };

if (readied !== STAGE_32) readyDraft(STAGE_32);
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const short = (id: string) => id.replace('3-2.teach.', '');

test("every W3_TEACH32 line has words in the kit, the keeper's verbatim (the socket test's premise)", () => {
  assert.deepEqual([...W3_TEACH32], ['3-2.teach.hang', '3-2.teach.still', '3-2.teach.glow']);
  assert.equal(W3_TIPS['3-2.teach.hang'], 'Jump up, grab a root, and creep along!');
  assert.equal(W3_TIPS['3-2.teach.still'], 'Prowlers on the floor! Hold still, they lose you!');
  assert.equal(W3_TIPS['3-2.teach.glow'], 'Mind the glow! In the light, they see you.');
  assert.equal(W3_TIPS['3-2.dot.note'], 'Her note! Too dark for me. You read it.');
});

test("on every roll of 3-2's real row, both settings, every W3_TEACH32 line is laid on a tip socket, said as TEACH, 800+ px before its thing, nothing that hurts between, in order", async () => {
  const { tipReach } = await import('../pipeline.ts');
  const { routeAt } = await import('../tower.ts');
  const misses: string[] = [], lines: string[] = [];
  for (const seed of SEEDS) for (const d of ['normal', 'easy'] as const) {
    let st: any;
    try { st = buildStage(STAGE_32, seed, d); } catch (e) { misses.push(`${d} ${seed}: the roll threw: ${(e as Error).message.slice(0, 160)}`); continue; }
    const route = st.gen2.tower?.route;
    const at = (x: number, y: number) => (route ? routeAt(route, x, y) : x - st.spawnX);
    const fills = st.gen2.fills as Fill[], secs = st.gen2.sections as any[], nodes = st.gen2.graph.nodes as any[];
    const tpl = new Map(secs.map((s) => [s.uid, s.template]));
    // (the things, from the built stage)
    const roots = ((st.ropes ?? []) as any[]).filter((r) => r.look === 'root').sort((a, b) => a.x0 - b.x0);
    const xSec = secs.find((s) => nodes.find((n) => n.id === s.node)?.job === 'test');
    const xFoe = fills.find((f) => f.role === 'enemy' && f.what === 'ocelot' && f.section === xSec?.uid);
    const xFloor = xFoe && (st.platforms as any[]).find((p) => p.x - 2 <= xFoe.x && xFoe.x <= p.x + p.width + 2 && Math.abs(p.y - xFoe.y) < 60);
    const lit = ((st.zones ?? []) as any[]).flatMap((z) => (z.lights ?? []) as any[]).filter((l) => !l.sleep && roots.some((r) => r.x0 <= l.x && l.x <= r.x1)).sort((a, b) => a.x - a.r - (b.x - b.r));
    // (glow's thing, the lead's ruling 11-30: the line teaches 'in the light, THEY see you', so it is the first lit patch's ring edge OR
    //  its watcher (a socketed ocelot on that patch's root floor before the edge), whichever comes first. A 'topup' ocelot is never the
    //  watcher: the ask's top-up is no socket of the brick's, and it counts as a hurt like any other animal)
    const litRoot = lit[0] && roots.find((r) => r.x0 <= lit[0].x && lit[0].x <= r.x1);
    const edge = lit[0] ? lit[0].x - lit[0].r : NaN;
    const watcher = litRoot && fills.filter((f) => f.role === 'enemy' && f.socket !== 'topup' && f.x >= litRoot.x0 - 300 && f.x < edge).sort((a, b) => a.x - b.x)[0];
    const thing: Record<string, number> = {
      '3-2.teach.hang': roots[0] ? at(roots[0].x0, roots[0].y) : NaN,
      '3-2.teach.still': xFloor ? at(xFloor.x, xFloor.y) : NaN,
      '3-2.teach.glow': watcher ? at(watcher.x, watcher.y) : lit[0] ? at(edge, lit[0].y) : NaN,
    };
    const hurts = [
      ...(st.platforms as any[]).filter((p) => p.pit === 'hurt').map((p) => at(p.x + p.width / 2, p.y)),
      ...fills.filter((f) => f.role === 'enemy').map((f) => at(f.x, f.y)),
    ];
    const reach = tipReach(st);
    let before = -Infinity;
    const got: string[] = [];
    for (const id of W3_TEACH32) {
      const f = fills.find((q) => q.role === 'tip' && q.what === id);
      const h = (st.proto?.hints ?? [] as Hint[]).find((q: Hint) => q.text === W3_TIPS[id]);
      if (!f) { misses.push(`${d} ${seed}: '${id}' is on no laid tip socket`); got.push(`${short(id)} NONE`); continue; }
      if (f.unsaid) misses.push(`${d} ${seed}: '${id}' is laid but unsaid`);
      else if (!h) misses.push(`${d} ${seed}: '${id}' is laid at x ${Math.round(f.x)} but no hint says it`);
      else if (!h.teach) misses.push(`${d} ${seed}: '${id}' is said at x ${Math.round(h.x)} but not as the stage's TEACH`);
      const q = reach.find((r) => r.what === id), to = thing[id];
      if (!q) { misses.push(`${d} ${seed}: '${id}' has no said point`); continue; }
      if (!Number.isFinite(to)) { misses.push(`${d} ${seed}: '${id}': its thing is not on the built stage`); continue; }
      const gap = Math.round(to - q.at), between = hurts.filter((x) => x > q.at && x < to).length;
      if (!(gap >= 800)) misses.push(`${d} ${seed}: '${id}' said r${q.at}, its thing r${Math.round(to)}: ${gap} px, under 800`);
      if (between) misses.push(`${d} ${seed}: '${id}' has ${between} hurting thing(s) between its said point and its thing`);
      if (!(q.at > before)) misses.push(`${d} ${seed}: '${id}' said r${q.at}, not after the line before it (r${before})`);
      before = q.at;
      got.push(`${short(id)} ${tpl.get(f.section) ?? '?'} r${q.at}->${Math.round(to)} (${gap}, hurts ${between})`);
    }
    lines.push(`${d} ${seed}: ${got.join('; ')}`);
  }
  console.log(`TEACH32 counts: ${SEEDS.length * 2} rolls x ${W3_TEACH32.length} lines, ${misses.length} misses\n  ${lines.join('\n  ')}`);
  assert.deepEqual(misses, [], "3-2's teach lines off the screen, too close, or with a hurt between");
});
