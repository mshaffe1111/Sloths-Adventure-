// ENG-LINE31-i probe: roll 32 Normal of the dark toy draft, the kid: his place, the route cursor, prog.target (and at 240 px) and the route points near the cursor, frames [a, b]. Args: roll a b cap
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
      if (0) for (const q of sim.stage.platforms) if (q.y > 6200 && q.y < 6700 && q.x < 1400) console.log('P', q.id, q.type, q.x, q.x + q.width, q.y);
      for (const v of sim.stage.vines) if (v.x > 800 && v.x < 1300 && v.bottomY > 6100 && v.y < 6700) console.log('V', v.id, v.x, v.y, v.bottomY);
      const rims = bot.glowRims ?? [];
      if (0) for (const r of rims) if (Math.abs(r.y - 6450) < 60 || (r.piece.y > 6200 && r.piece.y < 6700 && r.x < 1400)) console.log('RIM piece', r.piece.id, 'dir', r.dir, 'x', r.x, 'y', r.y, 'land', JSON.stringify(r.land), 'onto', r.onto?.id, 'light', r.light?.id, 'runOff', !!r.runOff, 'wake', sim.e.glowWake.get(r.light?.id));
    }
    if (t < a || t > b) return;
    const tg = bot.prog.target(sim.p), far = bot.prog.target(sim.p, 240);
    console.log('T', t.toFixed(2), Math.round(sim.p.x) + ',' + Math.round(sim.p.y), 'cur', bot.prog.cur, 'tgt', tg && Math.round(tg.x) + ',' + Math.round(tg.y), 'far240', far && Math.round(far.x) + ',' + Math.round(far.y), 'pts', JSON.stringify(bot.prog.pts.slice(Math.max(0, bot.prog.cur - 3), bot.prog.cur + 6).map((q: any) => [Math.round(q.x), Math.round(q.y)])));
  } });
});
