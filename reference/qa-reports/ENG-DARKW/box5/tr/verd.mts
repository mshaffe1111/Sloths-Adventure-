const W = process.env.W!;
const R = `/home/user/wt/${W}/src/game`;
await import(`${R}/headlessDom.ts`);
const { onDarkToy } = await import(`${R}/gen2/darkHarness.ts`);
const { generateAllLevels } = await import(`${R}/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${R}/stageGenerator.ts`);
const { darkGaps, darkFlags, darkLandings } = await import(`${R}/gen2/dark.ts`);
const built = (seed: number, d: string) => { setLayoutVariant(seed); try { return generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true }, d); } finally { setLayoutVariant(null); } };
const touch = (p: any, q: any) => p.x0 <= q.x1 && q.x0 <= p.x1 && p.top <= q.bottom && q.top <= p.bottom;
const run = (label: string) => {
  let bad = 0, touching = 0, darks = 0;
  for (let s = 1; s <= 40; s++) for (const d of ['normal', 'easy']) {
    const st: any = built(s, d);
    const dk = (st.zones ?? []).filter((z: any) => z.kind === 'dark');
    darks += dk.length;
    for (let i = 0; i < dk.length; i++) for (let j = i + 1; j < dk.length; j++) if (touch(dk[i], dk[j])) touching++;
    const v = [...darkGaps(st), ...darkFlags(st), ...darkLandings(st, d)];
    if (v.length) { bad++; console.log(`${W} ${label} ${d} ${s}: ${v[0].slice(0, 160)}`); }
  }
  console.log(`${W} ${label}: 80 rolls, verdicts red on ${bad}; darks ${darks}; touching dark pairs ${touching}`);
};
run('real-draft');
await onDarkToy(() => run('toy'));
