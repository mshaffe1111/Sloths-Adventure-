/** WHO HAS A LINE IS THERE TO SAY IT (wayside.ts flickerSpeaks, pieces/firefliesPiece.ts; ENG-W6MUD, 12-30): 10-3's Flicker and two of 10-6's three lines had never been said, for he was not in the picture. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { speakerOn, SPEAKER_KIND } from './speaker.ts';
import { flickerSpeaks, hurtLine, stageLine, WAYSIDE } from './wayside.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { setDifficulty } from './difficulty.ts';
type E = { viewCssW: number; viewCssH: number; applyZoom(): void; updateCamera?: unknown; pieces: Array<{ kind: string }>; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; guideView(o: object): { w5?: never[]; dotAway?: boolean } };

test('every line and every answer of Flicker\'s along the way, all ten worlds: he is in the picture from the start and wherever a flag stands, both ways up, both settings; and where he has none and the level does not seat him, he is not', () => {
  const his: string[] = [];
  try {
    for (const set of ['normal', 'easy'] as const) for (let w = 1; w <= 10; w++) for (let m = 1; m <= 9; m++) {
      const id = `${w}-${m}`, l = stageLine(w, m), speaks = !!l && [l, ...(l.more ?? [])].some((q) => SPEAKER_KIND[q.who] === 'flicker'); assert.equal(flickerSpeaks(w, m), speaks, id);
      if (!speaks) continue; if (set === 'normal') his.push(id); setDifficulty(set);
      for (const [cw, ch] of [[390, 844], [844, 390]]) {
        const r = new RealPlay(id, 1), e = r.e as unknown as E; delete e.updateCamera; e.viewCssW = cw; e.viewCssH = ch; e.applyZoom();
        for (const c of [{ x: r.stage.spawnX, y: r.stage.spawnY }, ...(w === 6 /* (6-6: there he goes ahead, into the lanterns; his line waits for that moment) */ ? [] : r.stage.checkpoints ?? [])]) { r.stand(c.x, c.y); for (let k = 0; k < 90; k++) r.frame({}); const v = e.guideView({ flags: {} }), q = e.camera; assert.ok(speakerOn('Flicker', v.w5 ?? [], r.p.x, { x0: q.x, x1: q.x + q.viewportWidth, y0: q.y, y1: q.y + q.viewportHeight }), `${id} ${set} ${cw}: not in the picture at ${Math.round(c.x)}`); }
      }
    }
    assert.deepEqual(his, ['6-6', '9-9', '10-3', '10-6'], 'by name: one that comes or goes is written down here');
    // (and nowhere else by himself)
    for (const id of ['10-2', '10-4', '10-7', '7-1', '1-2']) assert.equal((new RealPlay(id, 1).e as unknown as E).pieces.some((q) => q.kind === 'fireflies'), false, id);
    assert.ok(!DIRECT_LEVELS['10-3'] && !DIRECT_LEVELS['10-6'], 'rolled still: laid by hand they seat him themselves, or here');
  } finally { setDifficulty('normal'); }
});

test('AN ASIDE AFTER A FALL is never given to somebody who has to stand in the picture: it may come on any stage of its world, and unsaid it takes the place of one that would be heard; 7-2 and 7-6 have a word again, 12 at most', () => {
  for (const [w, W] of Object.entries(WAYSIDE)) for (const h of W.hurt) assert.ok(!SPEAKER_KIND[h.who], `World ${w}: ${h.who}: "${h.text}"`);
  for (const m of [2, 6]) { const l = hurtLine(7, m)!; assert.equal(l.who, 'Petal'); assert.match(l.text, /^Dot would know what to say\./); assert.ok(l.text.split(' ').length <= 12, l.text); }
});
