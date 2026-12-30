/** 9-10, THE MAGMA DRAKE, PLAYED TO HIS CARD, for blanks.mjs (ENG-W5F, 12-30): one who knows it (GuardianCast.knows), a little late, and before that a while of nobody doing anything and of a hand that never gets off a red stone, so that his shy eyes, the sinking stone and a lost heart are
 *  drawn too. Steps the page's own engine and draws every third step. Throws if he does not get home. */
export async function tour(p) {
  const run = (who, secs) => p.evaluate(([who, secs]) => {
    const e = window.__toy.engine(), q = e.pieces.find((k) => k.kind === 'guardian'), I = e.input, pl = e.player; let t = 0, at = -9, key = '', since = 0, dir = 0, duck = false; const seen = new Set();
    for (let n = 0; t < secs && q.g.part !== 'over'; n++, t += 1 / 30) {
      const g = q.g, d = who === 'nobody' ? {} : q.cast.knows(g, { x: pl.x, y: pl.y, vx: pl.vx, vy: pl.vy, grounded: pl.grounded, facing: pl.facing, thumb: true, pushes: 0 }), k = JSON.stringify(d); if (k !== key) { key = k; since = t; } const now = t - since > 0.22 ? d : {}, stays = who === 'stays' && g.i === 1;
      const go = stays ? 0 : now.goes ?? 0; if (go !== dir) { dir = go; I.triggerTouchMove(go > 0 ? 'right' : go < 0 ? 'left' : 'none'); } if (!!now.ducks !== duck) { duck = !!now.ducks; I.triggerTouchDuck(duck); }
      if (t - at > 0.55 && now.punch && !(stays && g.round.hits > 1)) { at = t; I.triggerTouchPunch(); } if (t - at > 0.7 && now.jump) { at = t; I.triggerTouchUp(); }
      e.isPaused = false; e.update(1 / 30); if (n % 3 === 0) e.render(); e.isPaused = true; seen.add(`${g.i + 1} ${g.part === 'end' && g.round.scene?.on ? g.round.scene.part : g.part}`);
    }
    I.triggerTouchMove('none'); I.triggerTouchDuck(false); e.isPaused = false; return { part: q.g.part, i: q.g.i, have: q.g.have, t: Math.round(t), hp: pl.hp, seen: [...seen] };
  }, [who, secs]);
  await run('nobody', 14); await p.evaluate(() => window.__toy.start({ r: 1 })); await p.waitForTimeout(400); await run('stays', 32);
  await p.evaluate(() => window.__toy.start()); await p.waitForTimeout(400); const s = await run('knows it', 240); if (s.part !== 'over') throw new Error(`he did not get home: ${JSON.stringify(s)}`);
  await p.waitForTimeout(3600); return `home in ${s.t} s, ${s.seen.length} parts seen`; // (the card stands 3 s)
}
