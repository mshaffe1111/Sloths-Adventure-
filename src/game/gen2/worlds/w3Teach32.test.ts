/**
 * 3-2's TEACH lines reach the built stage (R-165.632). 3-2 IS BUILT DIRECTLY (src/game/direct/level32.ts, DIRECT-32), so this judges
 * the stage the game builds, on both settings: for EVERY id in W3_TEACH32 (w3.ts), the built stage says it once, in the kit's words
 * (W3_TIPS, the story keeper's), marked the stage's own TEACH; and (level.md rule 6) each is said 800+ px before its THING, nothing that
 * hurts between, after the line before it. The things, read from the BUILT stage (rule 27):
 *   hang  -> the first root's start (st.ropes look 'root', its x0);
 *   still -> the near rim of the floor the first prowler walks (the platform under the first laid ocelot);
 *   glow  -> the near edge of the first lit root patch (a zone light, not asleep, hung on a root: inside its span, its ring reaching the
 *            root's line) or its watcher (an ocelot under that root before the edge), whichever is first (the lead's ruling 11-30).
 * Hurts: every hurt hollow (platform pit 'hurt') and every laid ocelot between the said point and the thing.
 *
 * ENG-REDS 12-04: this read 16 ROLLS of the level maker's draft row for 3-2 (DRAFT_TABLE '3-2', kit 'w3-32'), from which no stage is
 * built: 3-2's build went direct. That row's rolls are red for two faults of the row and the engine, NOT of 3-2 (READY-32 REPORT §4 D1:
 * 'still' on no laid tip socket, 10 of 16 rolls; R-165.638: a top-up ocelot inside the glow line's teach window, 6 of 16). Both stay
 * open on the engine line for the next level the maker rolls; neither is judged here any more, and R-165.638 needs a toy of its own
 * when it is fixed. If 3-2 is ever rolled from its row again this fails by name (the stage is no direct level) and the roll reading returns.
 *   npx tsx --test src/game/gen2/worlds/w3Teach32.test.ts
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from '../../worldsData.ts';
import { generateStage } from '../../stageGenerator.ts';
import { STAGE_32, W3_TEACH32, W3_TIPS } from './w3.ts';
import { DIRECT_LEVELS } from '../../direct/registry.ts';
import { layDirect } from '../../direct/lay.ts';

type Hint = { x: number; text: string; teach?: boolean };
const short = (id: string) => id.replace('3-2.teach.', '');

test("every W3_TEACH32 line has words in the kit, the keeper's verbatim (the socket test's premise)", () => {
  assert.deepEqual([...W3_TEACH32], ['3-2.teach.hang', '3-2.teach.still', '3-2.teach.glow']);
  assert.equal(W3_TIPS['3-2.teach.hang'], 'Jump up, grab a root, and creep along!');
  assert.equal(W3_TIPS['3-2.teach.still'], 'Prowlers on the floor! Hold still, they lose you!');
  assert.equal(W3_TIPS['3-2.teach.glow'], 'Mind the glow! In the light, they see you.');
  assert.equal(W3_TIPS['3-2.dot.note'], 'Her note! Too dark for me. You read it.');
});

test("on the 3-2 the game builds (the direct level), EVERY layout of DIRECT_LEVELS['3-2'], both settings: every W3_TEACH32 line is said once as TEACH, 800+ px before its thing, nothing that hurts between, in order", () => {
  const cfg = generateAllLevels().find((c) => c.id === STAGE_32 && !c.secret)!;
  const misses: string[] = [], lines: string[] = [];
  // (the lead's ruling 12-04: every layout the level holds is judged, laid by the game's own layDirect, not only the one the loader
  //  picks today; a second layout added to level32.ts is judged the day it lands)
  const layouts = DIRECT_LEVELS[STAGE_32]?.layouts ?? [];
  assert.ok(layouts.length >= 1, '3-2 holds no direct layout: judge its rolls (this file\'s header)');
  for (const d0 of ['normal', 'easy'] as const) {
    // (and the stage the loader hands the game IS the direct level, its first layout)
    const built = generateStage({ ...cfg, unlocked: true }, d0);
    assert.equal((built as { direct?: boolean }).direct, true, `${d0}: 3-2 is not the direct level any more: judge its rolls (this file's header)`);
    assert.deepEqual((built as { proto?: { hints?: unknown } }).proto?.hints, (layDirect({ ...cfg, unlocked: true }, layouts[0][d0]) as { proto?: { hints?: unknown } }).proto?.hints, `${d0}: the loader's stage is not layout 1`);
  }
  for (const [li, lay] of layouts.entries()) for (const d0 of ['normal', 'easy'] as const) {
    const d = `layout ${li + 1} ${d0}`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const st: any = layDirect({ ...cfg, unlocked: true }, lay[d0]);
    // (the things, from the built stage)
    type Rope = { look?: string; x0: number; x1: number; y: number };
    type Foe = { type: string; x: number; y: number };
    type Plat = { x: number; y: number; width: number; pit?: string };
    type Light = { x: number; y: number; r: number; sleep?: boolean };
    const roots = ((st.ropes ?? []) as Rope[]).filter((r) => r.look === 'root').sort((a, b) => a.x0 - b.x0);
    const foes = ((st.enemies ?? []) as Foe[]).filter((e) => e.type === 'ocelot').sort((a, b) => a.x - b.x);
    const floor = foes[0] && (st.platforms as Plat[]).filter((p) => p.x - 2 <= foes[0].x && foes[0].x <= p.x + p.width + 2 && p.y >= foes[0].y - 4 && p.y - foes[0].y < 120).sort((a, b) => a.y - b.y)[0];
    const onRoot = (l: Light) => roots.find((r) => r.x0 <= l.x && l.x <= r.x1 && Math.abs(l.y - r.y) < l.r);
    const lit = ((st.zones ?? []) as Array<{ lights?: Light[] }>).flatMap((z) => z.lights ?? []).filter((l) => !l.sleep && onRoot(l)).sort((a, b) => a.x - a.r - (b.x - b.r));
    const litRoot = lit[0] && onRoot(lit[0]);
    const edge = lit[0] ? lit[0].x - lit[0].r : NaN;
    const watcher = litRoot && foes.filter((f) => f.x >= litRoot.x0 - 300 && f.x < edge)[0];
    const thing: Record<string, number> = {
      '3-2.teach.hang': roots[0] ? roots[0].x0 : NaN,
      '3-2.teach.still': floor ? floor.x : NaN,
      '3-2.teach.glow': watcher ? watcher.x : edge,
    };
    const hurts = [...(st.platforms as Plat[]).filter((p) => p.pit === 'hurt').map((p) => p.x + p.width / 2), ...foes.map((f) => f.x)];
    const hints = (st.proto?.hints ?? []) as Hint[];
    let before = -Infinity;
    const got: string[] = [];
    for (const id of W3_TEACH32) {
      const said = hints.filter((q) => q.text === W3_TIPS[id]);
      if (said.length !== 1) { misses.push(`${d}: '${id}' is said ${said.length} times in the kit's words`); got.push(`${short(id)} NONE`); continue; }
      const h = said[0], to = thing[id];
      if (!h.teach) misses.push(`${d}: '${id}' is said at x ${Math.round(h.x)} but not as the stage's TEACH`);
      if (!Number.isFinite(to)) { misses.push(`${d}: '${id}': its thing is not on the built stage`); continue; }
      const gap = Math.round(to - h.x), between = hurts.filter((x) => x > h.x && x < to).length;
      if (!(gap >= 800)) misses.push(`${d}: '${id}' said x ${h.x}, its thing x ${Math.round(to)}: ${gap} px, under 800`);
      if (between) misses.push(`${d}: '${id}' has ${between} hurting thing(s) between its said point and its thing`);
      if (!(h.x > before)) misses.push(`${d}: '${id}' said x ${h.x}, not after the line before it (x ${before})`);
      before = h.x;
      got.push(`${short(id)} x${h.x}->${Math.round(to)} (${gap}, hurts ${between})`);
    }
    // (and no other line is marked TEACH: the stage teaches these three)
    const extra = hints.filter((q) => q.teach && !W3_TEACH32.some((id) => W3_TIPS[id] === q.text));
    if (extra.length) misses.push(`${d}: a TEACH line that is not one of W3_TEACH32: ${extra.map((q) => q.text).join(' | ')}`);
    lines.push(`${d}: ${got.join('; ')}`);
  }
  console.log(`TEACH32 counts: ${layouts.length} layout(s) x 2 settings = ${lines.length} builds (the direct level, layDirect each) x ${W3_TEACH32.length} lines, ${misses.length} misses\n  ${lines.join('\n  ')}`);
  assert.equal(lines.length, layouts.length * 2, 'a layout was not judged');
  assert.deepEqual(misses, [], "3-2's teach lines missing, too close, or with a hurt between");
});
