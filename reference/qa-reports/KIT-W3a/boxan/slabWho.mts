// KIT-W3a-an (the lead's fact 2): every field of the pieces around x 589-897, y 2380-2410 on 3-1 listed index I (argv[2]), Normal, and of
// its seed: which section, brick or tower rule laid them.  npx tsx slabWho.mts <listIndex> [repoRoot]
const root = process.argv[3] ?? '/home/user/Sloths-Adventure-';
await import(`${root}/src/game/headlessDom.ts`);
const { buildListed, listedEntries } = await import(`${root}/tools/engine/libstage.ts`);
const i = Number(process.argv[2]);
const e = listedEntries('3-1', 200).find((x: { i: number }) => x.i === i);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const st = buildListed('3-1', i, 'normal') as any;
console.log(`listed ${i} seed ${e?.seed} normal; tower floorY ${st.gen2.tower?.floorY}`);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
for (const p of st.platforms.filter((p: any) => p.y >= 2300 && p.y <= 2500 && p.x < 1000 && p.x + p.width > 500))
  console.log(JSON.stringify(p));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const secs = (st.gen2.sections ?? st.gen2.placed ?? []).map((s: any) => ({ id: s.id ?? s.section ?? s.name, x0: s.x0 ?? s.x, x1: s.x1, y: s.y, top: s.top, bottom: s.bottom }));
console.log('gen2 keys:', Object.keys(st.gen2).join(','));
console.log('sections:', JSON.stringify(secs).slice(0, 3000));
