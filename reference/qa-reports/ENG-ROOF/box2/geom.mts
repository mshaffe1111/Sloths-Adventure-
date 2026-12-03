// (b) groundwork: on the base kit e42e28bc1 (roll 0 = the asked seed), each class-B refused end (box2/classB-why-rerolled.txt) with the
// bounce pieces near it (their throw column = span +-22) and the wood under it within 520 px: is the end's fall line inside a column?
const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { readyDraft } = await import(R + '/tools/engine/draft.ts');
const { buildGen2Stage } = await import(R + '/src/game/gen2/pipeline.ts');
const { LISTED } = await import(R + '/src/game/gen2/listed.ts');
const { generateAllLevels } = await import(R + '/src/game/worldsData.ts');
readyDraft('3-1');
const cfg = generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!;
const ENDS = 'normal:2:345:569:9681 normal:7:450:669:2945 normal:22:521:701:3875 normal:23:344:524:3669 normal:24:554:734:3176 easy:3:500:660:5720 easy:4:607:787:8884 easy:6:607:750:2936 easy:9:737:917:5761 easy:10:604:784:7091 easy:15:521:674:6457 easy:20:603:761:2926';
for (const e of ENDS.split(' ')) {
  const [d, s, x0, x1, y] = e.split(':'); const X0 = +x0, X1 = +x1, Y = +y;
  const st: any = buildGen2Stage({ config: cfg, kit: LISTED['3-1'].kit(), seed: +s, difficulty: d as any });
  const r = (n: number) => Math.round(n);
  const end = st.platforms.find((p: any) => Math.abs(p.y - Y) <= 1 && Math.abs(p.x - X0) <= 2);
  const bs = st.platforms.filter((p: any) => p.type === 'bouncy' && p.x < X1 + 260 && p.x + p.width > X0 - 260 && p.y > Y && p.y < Y + 520).map((b: any) => `bounce ${r(b.x)}-${r(b.x + b.width)}@${r(b.y)} column ${r(b.x - 22)}-${r(b.x + b.width + 22)} (${r(b.y - Y)} under the end)`);
  const under = st.platforms.filter((p: any) => p.type === 'solid' && p.x < X1 + 200 && p.x + p.width > X0 - 200 && p.y > Y && p.y < Y + 520).map((p: any) => `${r(p.x)}-${r(p.x + p.width)}@${r(p.y)}`);
  console.log(`${d} ${s} end ${X0}-${X1}@${Y} ${end ? 'found on base' : 'NOT on base'} (used ${st.gen2.seed}) | ${bs.join('; ') || 'no bounce near'} | wood under: ${under.join(' ')}`);
}
