// probe: roll 32 Normal of the dark toy draft: the vines near x 1055 (vine 18, the way down to the walled catch) as the bot's sim holds
// them (vineType, topY, bottomY, off), and downEnd's downVines read at the kid's stand (977, 8059)
const R = '/home/user/Sloths-Adventure-/';
const { onDarkToy } = await import(R + 'src/game/gen2/darkHarness.ts');
const { readyDraft } = await import(R + 'tools/engine/draft.ts');
readyDraft('3-1');
await onDarkToy(async () => {
  const { firstTimer } = await import(R + 'tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import(R + 'tools/inspect/castBots.ts');
  let done = false;
  firstTimer('3-1', 32, CAST_BOTS.kid.normal!, { cap: 117.4, onFrame(sim: any, bot: any) {
    if (done || sim.t < 117.3) return;
    done = true;
    for (const v of sim.vines) if (Math.abs(v.x - 1055) < 200) console.log('vine', JSON.stringify(v, (k, x) => (typeof x === 'object' && x && k ? undefined : x)));
    const p = { x: 977, y: 8059 };
    console.log('downVines', JSON.stringify(sim.vines.filter((v: any) => v.vineType === 'tree_climb' && !v.off && Math.abs(v.topY - p.y) <= 20 && v.bottomY > p.y + 40).map((v: any) => v.id)));
    const pts = bot.prog.pts;
    console.log('prog.cur', bot.prog.cur, 'pts', JSON.stringify(pts.slice(bot.prog.cur, bot.prog.cur + 14).map((q: any) => [Math.round(q.x), Math.round(q.y)])));
  } });
});
