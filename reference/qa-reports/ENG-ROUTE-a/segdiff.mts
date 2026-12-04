// one roll's quick route on two trees, seg by seg, where they part: npx tsx segdiff.mts <base tree> <fix tree> <stage> <variant> [easy]
const [, , TB, TF, id, v, set] = process.argv;
async function segs(T: string) {
  await import(`${T}/src/game/headlessDom.ts`);
  const { generateAllLevels } = await import(`${T}/src/game/worldsData.ts`);
  const { buildRoll, pickRoute } = await import(`${T}/tools/inspect/eraRoll.ts`);
  const c = generateAllLevels().find((x: any) => x.id === id);
  const st = buildRoll(c, Number(v), set === 'easy');
  return pickRoute(c.objectiveType, st).quick.route.segs.map((s: any) => `${s.kind.padEnd(8)} (${Math.round(s.x0)},${Math.round(s.y0)})->(${Math.round(s.x1)},${Math.round(s.y1)}) ${s.dt.toFixed(2)}s${s.from ? ` from #${s.from.id}` : ''}${s.plat ? ` onto #${s.plat.id} [${Math.round(s.plat.x)}..${Math.round(s.plat.x + s.plat.width)} y${s.plat.y} ${s.plat.type}]` : ''}`) as string[];
}
const a = await segs(TB), b = await segs(TF);
const key = (l: string) => l.replace(/ \d+\.\d+s/, '');
let i = 0;
while (i < a.length && i < b.length && key(a[i]) === key(b[i])) i++;
let ea = a.length - 1, eb = b.length - 1;
while (ea >= i && eb >= i && key(a[ea]) === key(b[eb])) { ea--; eb--; }
console.log(`${id} v${v}: ${a.length} segs before, ${b.length} after; they part at seg ${i}`);
console.log('BEFORE'); for (const l of a.slice(Math.max(0, i - 1), Math.min(ea + 2, i + 14))) console.log('  ', l);
console.log('AFTER'); for (const l of b.slice(Math.max(0, i - 1), Math.min(eb + 2, i + 14))) console.log('  ', l);
// (and every seg whose time alone moved)
const moved = a.map((l, k) => [l, b[k]]).filter(([x, y]) => y && key(x) === key(y) && x !== y).slice(0, 6);
if (moved.length) { console.log('TIME ONLY'); for (const [x, y] of moved) console.log('  ', x, '=>', y.match(/ (\d+\.\d+s)/)![1]); }
