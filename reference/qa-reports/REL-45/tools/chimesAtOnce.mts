// REL-45: how many chimes ring AT ONCE on a stage (ENG-CHIME2's added bar). For every x along the stage (chimeHeard reads only his x)
// and every 1/30 s over 180 s of the lanes' clocks, the chimes that are heard there AND ringing (w4Kit chimeLean) together.
// The same counting on main and on the union: the engine's own functions from the root given.
// Usage: npx tsx chimesAtOnce.mts <root> <stage> [normal|easy]
const root = process.argv[2], stage = process.argv[3] || '4-2', setting = (process.argv[4] || 'normal') as 'normal' | 'easy';
await import(root + '/src/game/headlessDom.ts');
const { generateStage } = await import(root + '/src/game/stageGenerator.ts');
const { levelConfig } = await import(root + '/src/game/realPlay.ts');
const kit: any = await import(root + '/src/game/w4Kit.ts');
const { setDifficulty } = await import(root + '/src/game/difficulty.ts');
setDifficulty(setting);
const st: any = generateStage({ ...levelConfig(stage), unlocked: true }, setting);
const chimes: any[] = st.proto?.w4?.chimes ?? [];
const zones: any[] = st.zones ?? [];
let most = 0, at: any = null;
const hist = new Map<number, number>();
const W = st.config.levelWidth;
for (let x = 0; x <= W; x += 20) {
  // (main before ENG-CHIME2 hears a chime by its pole only, within 700 px: w4Play.ts:513 at a2f042a6d)
  const heardBy = kit.chimeHeard ?? ((c: any, _z: any, px: number) => Math.abs(c.x - px) <= 700);
  const heard = chimes.map((c, i) => ({ c, i })).filter(({ c }) => zones[c.zone] && heardBy(c, zones[c.zone], x));
  if (!heard.length) continue;
  for (let f = 0; f < 180 * 30; f++) {
    const t = f / 30;
    const n = heard.filter(({ c }) => kit.chimeLean(zones[c.zone], t).ringing).length;
    if (n > most) { most = n; at = { x, t: +t.toFixed(2), which: heard.filter(({ c }) => kit.chimeLean(zones[c.zone], t).ringing).map(({ i, c }) => `#${i} pole ${Math.round(c.x)} lane ${Math.round(zones[c.zone].x0)}-${Math.round(zones[c.zone].x1)}`) }; }
  }
  const h = heard.length; hist.set(h, (hist.get(h) ?? 0) + 1);
}
console.log(JSON.stringify({ rule: kit.chimeHeard ? 'chimeHeard (lane or pole)' : 'pole within 700', stage, setting, chimes: chimes.length, lanes: [...new Set(chimes.map((c) => c.zone))].length, mostRingingAtOnce: most, at, heardAtOncePlaces: Object.fromEntries([...hist].sort()) }));
