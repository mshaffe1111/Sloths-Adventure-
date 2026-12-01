// R-165.662 probe: on the REAL engine (realPlay.ts), for 3-1 roll(s), from every standable platform at or below the sky lip, walk off each
// end (hold left / right up to 4 s) and record where he comes to rest; then: does the lip reach the exit's platform by walk-offs alone?
//   npx tsx getdown.mts <layout variants, e.g. 0-9> [easy]
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { RealPlay, DT } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
import { loadSeedList } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
await loadSeedList('3-1');
const list = (process.argv[2] ?? '0').split(',').flatMap((r) => { const [x, y] = r.split('-').map(Number); return Array.from({ length: (y ?? x) - x + 1 }, (_, i) => x + i); });
if (process.argv[3] === 'easy') localStorage.setItem('sloth_difficulty', 'easy');
for (const v of list) {
  const rp = new RealPlay('3-1', v);
  const st = rp.stage as any;
  const sky = (st.zones ?? []).find((z: any) => z.kind === 'dark' && z.sky)?.sky;
  if (!sky) { console.log(`L${v}: no sky`); continue; }
  const stand = (p: any) => !p.broken && ['solid', 'bouncy', 'crumble', 'oneway', 'platform'].includes(p.type) || (p.type && !['decor'].includes(p.type) && p.height > 0 && !p.broken && p.type !== 'bouncy' && p.type !== 'hazard');
  const plats = (rp.platforms as any[]).filter((p) => p.type === 'solid' && !p.broken && p.y >= sky.lip.y - 2 && p.width >= 40);
  const exitP = (rp.platforms as any[]).find((p) => st.exitTotemX >= p.x && st.exitTotemX <= p.x + p.width && Math.abs(p.y - st.exitTotemY) < 6);
  const lipP = plats.find((p) => Math.abs(p.y - sky.lip.y) < 2 && p.x <= sky.lip.x1 && p.x + p.width >= sky.lip.x0);
  const edges = new Map<number, string[]>();
  const res: string[] = [];
  for (const p of plats) {
    const out: string[] = [];
    for (const dir of [-1, 1]) {
      rp.stand(dir < 0 ? p.x + 20 : p.x + p.width - 20, p.y);
      let landed = '', on = -1, held = 0;
      for (let f = 0; f < 150; f++) {
        rp.frame(dir < 0 ? { left: true } : { right: true });
        if (rp.died) { landed = 'died'; break; }
        const pp = rp.p as any;
        if (pp.grounded && rp.standingOn !== p.id && rp.standingOn >= 0) { if (on === rp.standingOn) held++; else { on = rp.standingOn; held = 0; } if (held > 6) { landed = String(on); break; } }
        if (pp.climbing || pp.hanging) { landed = `held-on-${pp.climbing ? 'vine' : 'rope'}@${Math.round(pp.x)},${Math.round(pp.y)}`; break; }
      }
      if (!landed) { const pp = rp.p as any; landed = rp.standingOn === p.id ? `BLOCKED@${Math.round(pp.x)}` : `air/other@${Math.round(pp.x)},${Math.round(pp.y)},on${rp.standingOn}`; }
      out.push(landed);
    }
    edges.set(p.id, out);
    res.push(`#${p.id}(${Math.round(p.x)}-${Math.round(p.x + p.width)}@${p.y})L:${out[0]} R:${out[1]}`);
  }
  // reach from the lip by walk-offs
  const seen = new Set<number>(), q = lipP ? [lipP.id] : [];
  while (q.length) { const id = q.shift()!; if (seen.has(id)) continue; seen.add(id); for (const t of edges.get(id) ?? []) { const n = Number(t); if (Number.isFinite(n) && !seen.has(n)) q.push(n); } }
  const ok = exitP && seen.has(exitP.id);
  const stuck = [...edges].filter(([id, o]) => o.every((t) => t.startsWith('BLOCKED') || Number(t) === id)).map(([id]) => id);
  console.log(`L${v} seed ${st.gen2?.seed}: lip #${lipP?.id} y ${sky.lip.y}, exit #${exitP?.id} (${Math.round(st.exitTotemX)},${Math.round(st.exitTotemY)}); ${plats.length} pieces at/below the lip; lip reaches exit by walk-offs: ${ok ? 'YES' : 'NO'}; pieces blocked both ways: ${JSON.stringify(stuck)}`);
  // (a climb trunk whose top is on a piece the lip reaches: going down it is held down at its top)
  const trunks = (rp.vines as any[]).filter((t) => t.vineType === 'tree_climb' && [...seen].some((id) => { const q = (rp.platforms as any[]).find((pp) => pp.id === id); return q && Math.abs(t.topY - q.y) <= 8 && t.x >= q.x - 4 && t.x <= q.x + q.width + 4; }));
  if (!ok) console.log(`   NO: ${trunks.length ? 'TRUNK-DOWN: ' + trunks.map((t: any) => `x ${Math.round(t.x)} top ${Math.round(t.topY)} to ${Math.round(t.bottomY)}`).join('; ') : 'no trunk top in reach (a hop or other)'}`);
}
