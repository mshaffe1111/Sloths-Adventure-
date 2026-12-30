/** WORLD 9'S FIRE FROM THE FIRST STEP TO THE DOOR, for blanks.mjs (ENG-W9FIRE, 12-28; the lead: the pages of 9-3 and 9-4 went out without their shells and sparks, and the check, which looked at the first seconds, was green).
 *  First a hand that does nothing right, so what a hit, a lost heart and the way back show is drawn too; then a child's (tools/difficulty/fireHands.ts, the hands of fireplay.mjs) all the way. Throws if not to the door */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { buildSync } = createRequire(import.meta.url)('esbuild');
export async function tour(p, { fails = 25, most = 330 } = {}) {
  const hands = buildSync({ entryPoints: [path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../difficulty/fireHands.ts')], bundle: true, write: false, format: 'iife', globalName: 'FIRE_HANDS' }).outputFiles[0].text;
  await p.evaluate(`${hands};window.FIRE_HANDS = FIRE_HANDS;`);
  const play = async (who, secs) => {
    await p.evaluate((w) => { window.__hand = { do: window.FIRE_HANDS.handFor(w), dir: 0, down: 0, jump: false, t: 0, hits: 0, hp: NaN }; }, who); let s = null;
    // (ten steps at a time, every third drawn)
    for (let i = 0; i < secs * 3; i++) {
      s = await p.evaluate(() => {
        const e = window.__toy.engine(), H = window.__hand, I = e.input;
        for (let j = 0; j < 10 && !window.FIRE_HANDS.won(e); j++) {
          const q = H.do(e), dir = q.left && !q.right ? -1 : q.right && !q.left ? 1 : 0, down = q.down ? 1 : 0;
          if (dir !== H.dir) I.triggerTouchMove(dir > 0 ? 'right' : dir < 0 ? 'left' : 'none'); if (down !== H.down) I.triggerTouchClimb(down); if (q.punch) I.triggerTouchPunch(); if (q.press) I.triggerTouchUp(0); else if (H.jump && !q.jump && !q.press) I.releaseTouchUp();
          H.dir = dir; H.down = down; H.jump = !!(q.jump || q.press); H.t += 1 / 30; e.isPaused = false; e.update(1 / 30); if (j % 3 === 0) e.render(); e.isPaused = true; if (e.player.hp < H.hp) H.hits++; H.hp = e.player.hp;
        }
        return { won: window.FIRE_HANDS.won(e), x: Math.round(e.player.x), t: H.t, hits: H.hits };
      });
      if (s.won) break;
    }
    await p.evaluate(() => { const e = window.__toy.engine(); e.input.triggerTouchMove('none'); e.input.triggerTouchClimb(0); e.input.releaseTouchUp(); e.isPaused = false; }); return s;
  };
  const bad = await play('never', fails), good = await play('child', most);
  if (!good?.won) throw new Error(`a child's hand did not come to the door: ${JSON.stringify(good)}`);
  await p.waitForTimeout(2500); // (the door, and what the page says after it)
  return `a hand that does nothing right for ${fails} s (${bad.hits} hits), then a child's to the door in ${Math.round(good.t)} s`;
}
