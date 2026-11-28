// W tree; Q = "seed,diff,x,y[;...]": the dark boxes over each point and the lights within 450 px (laid sleep flags)
const W = process.env.W!;
const R = `/home/user/wt/${W}`;
await import(`${R}/src/game/headlessDom.ts`);
const { readyDraft } = await import(`${R}/tools/engine/draft.ts`); readyDraft('3-1');
const { generateAllLevels } = await import(`${R}/src/game/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${R}/src/game/stageGenerator.ts`);
const built = (seed: number, d: string) => { setLayoutVariant(seed); try { return generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true }, d); } finally { setLayoutVariant(null); } };
for (const q of process.env.Q!.split(';')) {
  const [s, d, x, y] = q.split(','); const X = +x, Y = +y;
  const st: any = built(+s, d);
  const dk = (st.zones ?? []).filter((z: any) => z.kind === 'dark');
  const over = dk.filter((z: any) => X >= z.x0 - 50 && X <= z.x1 + 50 && Y >= z.top - 50 && Y <= z.bottom + 50);
  console.log(`${W} ${q}: ${dk.length} darks; over the point ${over.map((z: any) => `[x ${z.x0}-${z.x1} y ${z.top}-${z.bottom} ${z.lights?.length ?? 0} lights]`).join(' ')}`);
  for (const z of over) console.log(`   lights near: ${(z.lights ?? []).filter((l: any) => Math.hypot(l.x - X, l.y - Y) < 450).map((l: any) => `${Math.round(l.x)},${Math.round(l.y)} r${l.r}${l.sleep ? ' asleep' : ' AWAKE'}`).join(' | ')}`);
  const near = st.platforms.filter((p: any) => p.x < X + 350 && p.x + p.width > X - 350 && p.y > Y - 250 && p.y < Y + 450).map((p: any) => `${Math.round(p.x)}-${Math.round(p.x + p.width)}@${Math.round(p.y)}${p.type && p.type !== 'solid' ? ':' + p.type : ''}`);
  console.log(`   pieces near: ${near.join(' ')}`);
}
