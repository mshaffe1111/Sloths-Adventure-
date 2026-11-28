// the give-up rims: which light darkRims gives each, and does a stop at the rim reach it (zones.ts glowReaches)?
const W = process.env.W!;
const R = `/home/user/wt/${W}`;
await import(`${R}/src/game/headlessDom.ts`);
const { readyDraft } = await import(`${R}/tools/engine/draft.ts`); readyDraft('3-1');
const { generateAllLevels } = await import(`${R}/src/game/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${R}/src/game/stageGenerator.ts`);
const { darkRims, runOffRims } = await import(`${R}/src/game/gen2/dark.ts`);
const { glowReaches } = await import(`${R}/src/game/zones.ts`);
const built = (seed: number, d: string) => { setLayoutVariant(seed); try { return generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true }, d); } finally { setLayoutVariant(null); } };
for (const [s, d, X, Y] of [[23, 'easy', 876, 5509], [24, 'easy', 208, 9805], [57, 'easy', 210, 9244]] as const) {
  const st: any = built(s, d);
  for (const r of runOffRims(st, d).filter((r: any) => Math.abs(r.x - X) <= 4 && Math.abs(r.y - Y) <= 4)) {
    const l = r.light;
    const stops = [r.x - r.dir * 10, r.x - r.dir * 40, r.x - r.dir * 80].map((sx) => `${Math.round(sx)}:${l ? glowReaches(l, sx, r.y, r.dir) : '-'}`);
    console.log(`${W} RUNOFF ${d} ${s} rim x ${r.x} y ${Math.round(r.y)} dir ${r.dir} land ${Math.round(r.land.x)},${Math.round(r.land.y)} onto ${Math.round(r.onto.x)}-${Math.round(r.onto.x + r.onto.width)}@${Math.round(r.onto.y)} light ${l ? `${Math.round(l.x)},${Math.round(l.y)}${l.sleep ? ' asleep' : ' AWAKE'}${l.clock ? ' clocked' : ''}` : 'none'} reached from stops ${stops.join(' ')}`);
  }
}
