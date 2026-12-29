/** 8-6 FROM THE FIRST STEP TO THE DOOR, for blanks.mjs: seven seconds of a flight of two minutes show nothing of its woods, its sleepers, its end or its way out (ENG-SWIM, 12-25). A hand of numbers flies it
 *  (tools/inspect/swoopPeople.ts), every third frame is drawn. Returns how far he came; throws if not to the door */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { buildSync } = createRequire(import.meta.url)('esbuild');
export async function tour(p) {
  const people = buildSync({ entryPoints: [path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../inspect/swoopPeople.ts')], bundle: true, write: false, format: 'iife', globalName: 'SWOOP_PEOPLE' }).outputFiles[0].text;
  await p.evaluate(`${people};window.SWOOP_PEOPLE = SWOOP_PEOPLE;`);
  await p.evaluate(() => { const P = window.SWOOP_PEOPLE; window.__hand = P.person(P.PEOPLE['an ordinary hand, 0.3 s'], 3); window.__engineOf = () => window.__toy.engine(); });
  await p.keyboard.down('ArrowRight');
  let was = '', still = 0, x = NaN, s = null, foot = 0;
  for (let i = 0; i < 900; i++) {
    // (ten frames at a time)
    s = await p.evaluate(() => {
      const e = window.__engineOf(), q = e.pieces.find((z) => z.kind === 'swoop');
      for (let j = 0; j < 10; j++) { if (q.part === 'flies') { if (window.__hand(q, e.gameTime)) q.thumb.down(1); else q.thumb.up(1); } e.isPaused = false; e.update(1 / 30); if (j % 3 === 0) e.render(); e.isPaused = true; }
      return { part: q.part, crest: q.crest, of: q.crests.length - 1, lost: q.lost, x: e.player.x, ground: e.player.grounded, over: !!document.querySelector('.ft-over'), door: !!e.exitOn };
    });
    if (s.over) break;
    if (s.part !== was) { was = s.part; if (was === 'foot') await p.keyboard.up('ArrowRight'); }
    // (on his own feet: he walks right, and jumps where he cannot)
    if (was === 'foot' && ++foot === 6) await p.keyboard.down('ArrowRight');
    still = was === 'walks' && s.ground && Math.abs(s.x - x) < 1 ? still + 1 : 0; x = s.x;
    if (still > 1) { still = 0; await p.keyboard.down('Space'); await p.evaluate(() => { const e = window.__engineOf(); e.isPaused = false; for (let j = 0; j < 6; j++) e.update(1 / 30); e.isPaused = true; }); await p.keyboard.up('Space'); }
  }
  await p.keyboard.up('ArrowRight'); await p.evaluate(() => { window.__engineOf().isPaused = false; });
  // (and under its own sky: the page once took the gray toy's number, and with it World 8's ordinary night. Two moons, and no picture was missing)
  const sky = await p.evaluate(() => window.__toy.sky?.() ?? null);
  if (sky !== 'w8glide') throw new Error(`8-6 flies under the sky of ${sky ?? 'the world'}, not its own (w8glide)`);
  if (!s?.over) throw new Error(`8-6's flight did not come to its end: ${JSON.stringify(s)}`);
  return `to the end, ${s.lost} lost`;
}
