// ENG-INTRO31-d step 1 (ruling 4): on the 3-1 draft's raw rolls, seeds 1-24 x both settings, each towerLids hit classed by whose wood it is:
// the lay's own (an id towerCatches laid: the stage's tower.lay) or a section piece / storey (any other id). Also the room over each risen
// top (floor y minus the lowest wood over it in the vine's room) and what rise it would allow (room - ROOF). Read-only: builds and counts.
import '../../src/game/headlessDom.ts';
import { readyDraft } from './draft.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../src/game/gen2/listed.ts';
import { hopRooms, inRoom, ROOF, towerLids, TOWER } from '../../src/game/gen2/tower.ts';
import { BODY_H } from '../../src/game/narrowBank.ts';
import type { Platform, Vine } from '../../src/game/types.ts';

const DRAFT = '3-1';
readyDraft(DRAFT);
const cfg = generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;
const seeds = Array.from({ length: 24 }, (_, i) => i + 1);
const tally: Record<string, { rolls: number; clean: number; lidRolls: number; lay: number; section: number; risenTops: number; risenHit: number; unrisenHit: number; full: number; capped: number; flush: number; minCap: number }> = {};
for (const d of ['normal', 'easy'] as const) {
  const t = (tally[d] = { rolls: 0, clean: 0, lidRolls: 0, lay: 0, section: 0, risenTops: 0, risenHit: 0, unrisenHit: 0, full: 0, capped: 0, flush: 0, minCap: Infinity });
  for (const seed of seeds) {
    const st = buildGen2Stage({ config: cfg, kit: LISTED[DRAFT].kit(), seed, difficulty: d }) as unknown as { platforms: Platform[]; vines: Vine[]; gen2: { errors?: string[]; tower?: { lay?: number[]; flow: string } } };
    t.rolls++;
    const errs = st.gen2.errors ?? [];
    if (!errs.length) t.clean++;
    const lay = new Set(st.gen2.tower?.lay ?? []);
    const rooms = hopRooms(st.platforms, st.vines).filter((r) => r.what === 'vine');
    const lines: string[] = [];
    let hits = 0;
    for (const q of st.platforms) {
      if (q.type !== 'solid') continue;
      const r = inRoom(rooms, q.x, q.x + q.width, q.y);
      if (!r) continue;
      const v = st.vines.find((w) => w.vineType === 'tree_climb' && Math.abs(w.x - r.at) < 0.5 && Math.abs(w.topY - r.y) < 0.5);
      const whose = lay.has(q.id) ? 'lay' : 'section';
      hits++;
      t[whose]++;
      if (v?.risen) t.risenHit++; else t.unrisenHit++;
      lines.push(`  hit: ${whose} wood id ${q.id} x ${Math.round(q.x)}-${Math.round(q.x + q.width)} y ${Math.round(q.y)}, ${Math.round(r.y - q.y)} px over the ${v?.risen ? `risen (${v.risen})` : 'unrisen'} top of vine ${v?.id ?? '?'} at x ${Math.round(r.at)} (y ${Math.round(r.y)})`);
    }
    // (each risen top: the room over its floor (the lowest solid wood over the floor in its vine room, any owner, and the non-lay only))
    for (const v of st.vines) {
      if (!v.risen) continue;
      t.risenTops++;
      const floor = v.topY + v.risen;
      const over = (keep: (q: Platform) => boolean) => st.platforms.filter((q) => q.type === 'solid' && keep(q) && q.x < v.x + 21 && q.x + q.width > v.x - 21 && q.y < floor - 4).reduce((m, q) => Math.max(m, q.y), -Infinity);
      const yAll = over(() => true), ySec = over((q) => !lay.has(q.id));
      const capSec = ySec === -Infinity ? Infinity : floor - ySec - ROOF;
      const rise = Math.min(TOWER.rise, capSec);
      if (rise >= TOWER.rise) t.full++; else if (rise >= BODY_H) { t.capped++; t.minCap = Math.min(t.minCap, rise); } else t.flush++;
      lines.push(`  risen vine ${v.id} x ${Math.round(v.x)} floor y ${Math.round(floor)}: lowest wood over (any) ${yAll === -Infinity ? 'none' : `${Math.round(floor - yAll)} px up`}, over (not the lay's) ${ySec === -Infinity ? 'none' : `${Math.round(floor - ySec)} px up`}: rise by ruling (3) ${rise === Infinity ? TOWER.rise : Math.round(rise)}${rise < BODY_H ? ' -> FLUSH' : rise < TOWER.rise ? ' -> CAPPED' : ' -> FULL'}`);
    }
    if (hits) t.lidRolls++;
    const lidErr = errs.filter((e) => e.includes("a roof over a vine's top")).length;
    console.log(`${d} seed ${seed}: errors ${errs.length} (roof-over-a-vine's-top lines ${lidErr}); lid hits ${hits}${errs.length ? `; first error: ${errs[0].slice(0, 200)}` : ''}`);
    for (const l of lines) console.log(l);
  }
}
for (const [d, t] of Object.entries(tally)) console.log(`TOTAL ${d}: rolls ${t.rolls}, clean ${t.clean}, rolls with a lid hit ${t.lidRolls}; hits: lay's own ${t.lay}, section piece/storey ${t.section} (over a risen top ${t.risenHit}, over an unrisen top ${t.unrisenHit}); risen tops ${t.risenTops}: by ruling (3) (cap by non-lay wood) full ${t.full}, capped ${t.capped}, flush ${t.flush}, smallest capped rise ${t.minCap === Infinity ? 'none' : Math.round(t.minCap)}`);
console.log(`ROOF ${ROOF}, BODY_H ${BODY_H}, TOWER.rise ${TOWER.rise}`);
