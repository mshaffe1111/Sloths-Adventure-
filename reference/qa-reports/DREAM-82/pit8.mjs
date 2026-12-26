/** from the ledge, awake, he hops down on to the twig, and has to come back by himself: thumbs only */
export async function hand({ page, look, steer, flick }) { const w = (ms) => page.waitForTimeout(ms);
  await page.evaluate(() => { const e = window.__toy.engine(), h = e.pieces.find(q => q.kind==='dream'); h.hangs = null; h.doors = 5; h.met = true; h.tapir.x = 3372; h.tapir.y = 1800; h.set(e.pieceHost, 'awake'); e.player.x = 3780; e.player.y = 1560; e.player.vx = 0; e.player.vy = 0; h.stood = null; });
  await w(500); let down = 0, back = 0;
  for (let n = 0; n < 6; n++) { await steer(1); let t = Date.now(); while (Date.now() - t < 6000) { const s = await look(); if (s.hang !== null) { await flick(150); } if (s.x > 4060) await steer(0); if (s.g && s.y === 1800) { down++; break; } await w(30); }
    await steer(0); await w(300); t = Date.now(); let next = 0; while (Date.now() - t < 12000) { const s = await look(); if (s.g && s.y === 1560 && s.x < 3925) { back++; await steer(0); break; } await steer(s.g && s.y === 1685 && s.x < 3950 ? 0 : -1); if (s.g && Date.now() > next) { await flick(180); setTimeout(() => flick(260), 340); next = Date.now() + 1100; } await w(30); } await w(400); }
  console.log('down on the twig', down, 'back on the ledge', back); }
