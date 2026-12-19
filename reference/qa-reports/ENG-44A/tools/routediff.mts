// ENG-44A: the route (tools/inspect/route.ts findRoute) of named stages, both settings, layout 1, as JSON lines: run in a base worktree and
// a head worktree and diff the two outputs (route option A must move no route of a stage with no soldiers' line).
//   npx tsx <this> <worktree> 2-2,1-6,3-2
import { pathToFileURL } from 'node:url';
const [root, ids] = process.argv.slice(2);
const want = ids.split(',');
await import(pathToFileURL(`${root}/src/game/headlessDom.ts`).href);
const { stageList } = await import(pathToFileURL(`${root}/tools/inspect/stages.ts`).href);
const { findRoute } = await import(pathToFileURL(`${root}/tools/inspect/route.ts`).href);
const worlds = [...new Set(want.map((s) => Number(s.split('-')[0])))];
for (const e of stageList(worlds, 1).stages) {
  if (!want.includes(e.id)) continue;
  for (const easy of [false, true]) {
    const st = e.build(easy);
    const r = findRoute(st);
    console.log(JSON.stringify({ id: e.id, easy, traced: r.traced, ropes: (st.ropes ?? []).length, lines: (st.ropes ?? []).filter((q: { look?: string }) => q.look === 'line').length, segs: r.segs.map((s: { kind: string; x0: number; y0: number; x1: number; y1: number; dt: number }) => [s.kind, Math.round(s.x0), Math.round(s.y0), Math.round(s.x1), Math.round(s.y1), +s.dt.toFixed(3)]) }));
  }
}
