/**
 * ENG-47FIX job 1, the lead's 3:10 PM column: every trunk the head DROPS (floorTopTrunk yes, wayDownTrunk no) whose climb DOWN is the
 * ONLY way to a petal, find, golden seed or trail mark. On the level check's own reach graph (levelCheck validateStage inspect): from
 * the start, everything reachable; then again with only the edges from this trunk's TOP floor(s) into the trunk taken out (he can no
 * longer climb down it from its top; climbing up it is kept). A collectible reachable the first way and not the second = ONLY-WAY.
 * A collectible counts as reached from a piece that spans its x (+-40) with its y at most 300 above the piece's top (a jump), or from
 * the trunk/vine it hangs on.   npx tsx reference/qa-reports/ENG-47FIX/waydownFinds.mts [normal|easy] [ids|all] [layout]
 */
import '../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { floorTopTrunk, wayDownTrunk, GRAB_REACH } from '../../../src/game/vinePair.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { validateStage, type CheckGraph } from '../../../src/game/levelCheck.ts';

const setting = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
const layout = Number(process.argv[4] ?? 1);
setDifficulty(setting);
const ids = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',') : generateAllLevels().filter((l: any) => !l.secret).map((l: any) => l.id);
const KINDS = new Set(['flower', 'fruit', 'leaf', 'find', 'seed', 'relic']);
let dropped = 0, onlyWay = 0, noGraph = 0;
for (const id of ids) {
  let r: any;
  try { r = new RealPlay(id, layout); } catch { continue; }
  const e = r.e as any, st = e.currentStage, travel = e.mode.travel;
  const P = (r.platforms as any[]).filter((p) => !p.broken);
  const tops0 = (e.vines as any[]).filter((v) => floorTopTrunk(v, P));
  const drops = tops0.filter((v) => !wayDownTrunk(v, P, travel));
  if (!tops0.length) continue;
  let g: CheckGraph | null = null;
  try { validateStage(st, { inspect: (x: CheckGraph) => { g = x; }, rooms: false, slots: false }); } catch { g = null; }
  const G = g as CheckGraph | null;
  if (!G) { noGraph++; console.log(`${id}\tNO GRAPH\tdropped ${drops.length}`); continue; }
  const start = G.plats.filter((p: any) => st.spawnX >= p.x - 4 && st.spawnX <= p.x + p.width + 4 && p.y >= st.spawnY - 4).sort((a: any, b: any) => a.y - b.y)[0];
  if (!start) { noGraph++; console.log(`${id}\tNO START`); continue; }
  const byKey = new Map<string, any>(G.plats.map((p: any) => [G.key(p), p]));
  const vines = new Map<string, any>((e.vines as any[]).map((v) => [`v${v.id}`, v]));
  const reach = (cut: (a: string, b: string) => boolean): Set<string> => {
    const seen = new Set([G.key(start)]), todo = [G.key(start)];
    while (todo.length) { const k = todo.pop()!; for (const n of G.adj.get(k) ?? []) if (!seen.has(n) && !cut(k, n)) { seen.add(n); todo.push(n); } }
    return seen;
  };
  const cols = (e.collectibles as any[]).filter((c) => KINDS.has(c.type));
  const got = (R: Set<string>) => new Set(cols.filter((c) => [...R].some((k) => {
    const p = byKey.get(k);
    if (p) return c.x >= p.x - 40 && c.x <= p.x + p.width + 40 && c.y <= p.y + 10 && c.y >= p.y - 300;
    const v = vines.get(k);
    return !!v && Math.abs(c.x - v.x) <= 60 && c.y >= v.topY - 60 && c.y <= v.bottomY + 20;
  })));
  const all = got(reach(() => false));
  // (REQUIRED: the exit is reachable, and not without climbing down this trunk from its top)
  const goals = new Set(G.plats.filter((p: any) => st.exitTotemX >= p.x - 4 && st.exitTotemX <= p.x + p.width + 4 && Math.abs(p.y - (st.exitTotemY ?? p.y)) <= 40).map((p: any) => G.key(p)));
  const exitIn = (R: Set<string>) => [...goals].some((k) => R.has(k));
  const full = exitIn(reach(() => false));
  for (const v of tops0) {
    const tops = new Set(G.plats.filter((p: any) => Math.abs(p.y - v.topY) <= 22 && v.x >= p.x - GRAB_REACH && v.x <= p.x + p.width + GRAB_REACH).map((p: any) => G.key(p)));
    if (full && !exitIn(reach((a, b) => b === `v${v.id}` && tops.has(a)))) console.log(`${id}	${travel}	x${Math.round(v.x)} top${Math.round(v.topY)}	REQUIRED climb-down; head way-down ${wayDownTrunk(v, P, travel)}`);
  }
  for (const v of drops) {
    dropped++;
    const tops = new Set(G.plats.filter((p: any) => Math.abs(p.y - v.topY) <= 22 && v.x >= p.x - GRAB_REACH && v.x <= p.x + p.width + GRAB_REACH).map((p: any) => G.key(p)));
    // (PLANT=1: every way into the trunk cut, up as well: proves the check sees a loss when there is one)
    const without = got(reach((a, b) => b === `v${v.id}` && (!!process.env.PLANT || tops.has(a))));
    const only = [...all].filter((c) => !without.has(c));
    if (only.length) onlyWay++;
    console.log(`${id}\t${travel}\tx${Math.round(v.x)} top${Math.round(v.topY)}\tONLY-WAY ${only.length}${only.length ? ' [' + only.map((c: any) => `${c.type} x${Math.round(c.x)} y${Math.round(c.y)}`).join('; ') + ']' : ''}`);
  }
}
console.log(`COUNTS ${setting} layout ${layout}: trunks the head drops ${dropped}; whose climb down is the only way to a petal/find/seed/mark ${onlyWay}; stages with no graph ${noGraph}`);
