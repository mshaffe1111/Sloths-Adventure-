// at each give-up's last second: the rim he gave up on (glowRims of the bot: dir, piece, light, runOff), the light's wake state and
// whether a stop where he stands, facing as he faces, reaches it (glowReaches); W = worktree
const W = process.env.W!;
const R = `/home/user/wt/${W}`;
await import(`${R}/src/game/headlessDom.ts`);
const { readyDraft } = await import(`${R}/tools/engine/draft.ts`); readyDraft('3-1');
const { firstTimer } = await import(`${R}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${R}/tools/inspect/castBots.ts`);
const { glowReaches } = await import(`${R}/src/game/zones.ts`);
for (const [s, t1, rx, ry] of [[23, 123.6, 876, 5509], [24, 249.5, 208, 9805], [57, 205.9, 210, 9244]] as const) {
  let done = false;
  firstTimer('3-1', s, CAST_BOTS.child.easy!, { cap: t1 + 1, dotSetting: true, onFrame(sim: any, b: any) {
    if (done || sim.e.gameTime < t1) return; done = true;
    const p = sim.p, rims = (b.glowRims ?? []).filter((r: any) => r.x === rx && Math.round(r.y) === ry);
    for (const r of rims) {
      const l = r.light, w = sim.e.glowWake as Map<number, number>;
      console.log(`seed ${s} t ${sim.e.gameTime.toFixed(2)} at x${Math.round(p.x)} y${Math.round(p.y)} f${p.facing} | rim ${r.x},${Math.round(r.y)} dir ${r.dir} runOff ${!!r.runOff} piece ${Math.round(r.piece.x)}-${Math.round(r.piece.x + r.piece.width)}@${Math.round(r.piece.y)} land ${r.land.x},${Math.round(r.land.y)} | light ${l?.x},${l?.y} id ${l?.id} sleep ${l?.sleep} woken ${l?.id !== undefined && w.has(l.id)} | reaches as he stands ${glowReaches(l, p.x, p.y, p.facing)} facing the rim ${glowReaches(l, p.x, p.y, r.dir)} | woke at ${w.get(l?.id)?.toFixed(2)} stop since ${b.glowStop?.since?.toFixed(2)} turn ${b.glowStop?.turn} lead ${b.who.setting} stopReact ${b.who.stopReact}`);
    }
    if (!rims.length) console.log(`seed ${s}: no glowRim at ${rx},${ry}; he is at x${Math.round(p.x)} y${Math.round(p.y)}`);
  } });
}
