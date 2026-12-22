/**
 * ENG-47FIX job 1's table: every stage, its climb trunks the OLD test calls a way down (a floor at the top: the base's wayDownTrunk, now
 * floorTopTrunk, unchanged) and the ones the NEW rule keeps (wayDownTrunk: the foot's floor goes on further along the travel), and an
 * independent check on the level check's OWN reach graph (levelCheck.ts validateStage inspect: the jumps, drops, vines it accepts), with
 * THIS trunk's node taken out: footGoes = the exit is reachable from the floor at its foot (he can stand there and go on, not only back up
 * it); topGoes = the exit is reachable from the floor at its top (printed). LOST = a trunk the head drops whose foot floor goes on
 * (footGoes: each read by hand: a way on, or only a way back?). FALSE-KEPT = a trunk the head keeps whose foot is a dead end (!footGoes: a fail).
 * "first" = the first such top along the travel (where the lesson can first fire on a fresh save; a static reading, no play).
 *   npx tsx reference/qa-reports/ENG-47FIX/waydownTable.mts [normal|easy] [ids,comma] [layout]
 */
import '../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { floorTopTrunk, wayDownTrunk, GRAB_REACH, FOOT_FLOOR_DROP } from '../../../src/game/vinePair.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { validateStage, type CheckGraph } from '../../../src/game/levelCheck.ts';

const setting = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
const layout = Number(process.argv[4] ?? 1);
setDifficulty(setting);
const ids = process.argv[3] ? process.argv[3].split(',') : generateAllLevels().filter((l: any) => !l.secret).map((l: any) => l.id);
let nOld = 0, nNew = 0, lost = 0, keptNoRoute = 0, stagesOld = 0, stagesNew = 0;
for (const id of ids) {
  let r: any;
  try { r = new RealPlay(id, layout); } catch (err) { console.log(`${id}\tERR ${String(err).slice(0, 80)}`); continue; }
  const e = r.e as any;
  const travel = e.mode.travel;
  const P = (r.platforms as any[]).filter((p) => !p.broken);
  const olds = (e.vines as any[]).filter((v) => floorTopTrunk(v, P));
  if (!olds.length) continue;
  let g: CheckGraph | null = null;
  try { validateStage(e.currentStage, { inspect: (x: CheckGraph) => { g = x; }, rooms: false, slots: false }); } catch { g = null; }
  const G = g as CheckGraph | null;
  const st = e.currentStage;
  const spans = (p: any, x: number) => x >= p.x - 4 && x <= p.x + p.width + 4;
  const goals = new Set<string>(G ? G.plats.filter((p: any) => spans(p, st.exitTotemX) && (st.exitTotemY === undefined || Math.abs(p.y - st.exitTotemY) <= 40)).map((p: any) => G.key(p)) : []);
  const reach = (from: any[], without: string): boolean | null => {
    if (!G || !goals.size) return null;
    const todo = from.map((p) => G.key(p)).filter((k) => G.adj.has(k) || goals.has(k));
    const seen = new Set<string>(todo);
    while (todo.length) { const k = todo.pop()!; if (goals.has(k)) return true; for (const n of G.adj.get(k) ?? []) if (n !== without && !seen.has(n)) { seen.add(n); todo.push(n); } }
    return false;
  };
  const near = (v: any, y: number, lo: number, hi: number) => P.filter((p) => p.y >= y - lo && p.y <= y + hi && v.x >= p.x - GRAB_REACH && v.x <= p.x + p.width + GRAB_REACH);
  const along = (v: any) => (travel === 'left' ? -v.x : travel === 'up' ? -v.topY : travel === 'down' ? v.topY : v.x);
  const rows = olds.map((v) => {
    const nw = wayDownTrunk(v, P, travel);
    const footGoes = reach(near(v, v.bottomY, 14, FOOT_FLOOR_DROP), `v${v.id}`);
    const topGoes = reach(near(v, v.topY, 14, 14), `v${v.id}`);
    const routeDown = footGoes === true;
    const deadFoot = footGoes === false;
    return { v, nw, routeDown, deadFoot };
  }).sort((a, b) => along(a.v) - along(b.v));
  const news = rows.filter((q) => q.nw);
  const L = rows.filter((q) => q.routeDown && !q.nw);
  const K = rows.filter((q) => q.nw && q.deadFoot);
  nOld += rows.length; nNew += news.length; lost += L.length; keptNoRoute += K.length; stagesOld++; if (news.length) stagesNew++;
  const xy = (q: any) => `x${Math.round(q.v.x)} top${Math.round(q.v.topY)}`;
  console.log(`${id}\t${travel}\tgraph ${G && goals.size ? 'yes' : 'NONE'}\tbase ${rows.length} first ${xy(rows[0])}\thead ${news.length}${news.length ? ' first ' + xy(news[0]) : ' (none)'}\tfoot-goes-on ${rows.filter((q) => q.routeDown).length}\tLOST ${L.length}${L.length ? ' [' + L.map(xy).join('; ') + ']' : ''}\tFALSE-KEPT ${K.length}${K.length ? ' [' + K.map(xy).join('; ') + ']' : ''}`);
}
console.log(`COUNTS ${setting} layout ${layout}: stages with a way-down trunk base ${stagesOld} head ${stagesNew}; trunks base ${nOld} head ${nNew}; LOST (head drops, its foot goes on: read each) ${lost}; FALSE-KEPT (head keeps, foot a dead end) ${keptNoRoute}`);
