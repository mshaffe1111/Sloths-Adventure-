// probe: roll 32 Normal of the dark toy draft, the kid (CAST_BOTS.kid.normal): what holds him at 977,8059 (the top of vine 18).
// Prints, for frames in [a, b] s, his place, the bot's glowStop (its rim: piece, end, x, y, landing, light and whether lit), meant pad
// and the stage around piece 48. Args: roll a b cap [walledOff]  (walledOff=1 plants tower.ts walledEnd false via the bot's own read? no:
// it only prints the rims' held state)
const R = '/home/user/Sloths-Adventure-/';
const { onDarkToy } = await import(R + 'src/game/gen2/darkHarness.ts');
const { readyDraft } = await import(R + 'tools/engine/draft.ts');
readyDraft('3-1');
const roll = +(process.argv[2] ?? 32), a = +(process.argv[3] ?? 117.2), b = +(process.argv[4] ?? 117.5), cap = +(process.argv[5] ?? 118);
await onDarkToy(async () => {
  const { firstTimer } = await import(R + 'tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import(R + 'tools/inspect/castBots.ts');
  let shown = false;
  firstTimer('3-1', roll, CAST_BOTS.kid.normal!, { cap, onFrame(sim: any, bot: any) {
    const t = sim.t;
    if (!shown && t >= a) {
      shown = true;
      for (const q of sim.stage.platforms) if (q.y > 6200 && q.y < 6700 && q.x < 1400) console.log('P', q.id, q.type, q.x, q.x + q.width, q.y);
      for (const v of sim.stage.vines) if (v.x > 800 && v.x < 1300 && v.bottomY > 6100 && v.y < 6700) console.log('V', v.id, v.x, v.y, v.bottomY);
      const rims = bot.glowRims ?? [];
      for (const r of rims) if (Math.abs(r.y - 6450) < 60 || (r.piece.y > 6200 && r.piece.y < 6700 && r.x < 1400)) console.log('RIM piece', r.piece.id, 'dir', r.dir, 'x', r.x, 'y', r.y, 'land', JSON.stringify(r.land), 'onto', r.onto?.id, 'light', r.light?.id, 'runOff', !!r.runOff, 'wake', sim.e.glowWake.get(r.light?.id));
    }
    if (t < a || t > b) return;
    const gs = bot.glowStop;
    console.log('f', t.toFixed(2), Math.round(sim.p.x) + ',' + Math.round(sim.p.y), 'g' + (sim.p.grounded ? 1 : 0), 'vx' + Math.round(sim.p.vx), 'meant', JSON.stringify(bot.meantPad),
      'glowStop', gs ? `piece ${gs.rim.piece.id} dir ${gs.rim.dir} x ${gs.rim.x} y ${gs.rim.y} land ${JSON.stringify(gs.rim.land)} light ${gs.rim.light?.id} wake ${sim.e.glowWake.get(gs.rim.light?.id)} since ${gs.since?.toFixed?.(2)} runOff ${!!gs.rim.runOff}` : 'none',
      'gave', bot.glowGaveUp?.size, 'tu', bot.travelUntil?.toFixed?.(2), 'du', bot.driftUntil?.toFixed?.(2), 'gap', bot.gapUntil?.toFixed?.(2), 'su', bot.steerUntil?.toFixed?.(2), 'last', bot.lastSteer, 'rel', bot.releaseLeft, 'standing', JSON.stringify(bot.standing), 'jump', !!bot.jump, 'pending', !!bot.pending, 'chased', bot.chased?.(), 'game', sim.e.gameTime.toFixed(2));
  } });
});
