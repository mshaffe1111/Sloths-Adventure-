/**
 * THE FIND'S WORDS AND DOT (ENG-36Z; the lead's call, 12:38 PM): carrying the light, Dot rests over his front shoulder (36L's lamp,
 * dotLamp.ts), right where a find's words rise (36F's "GRANDMA'S LOCKET!", engine.ts addFloatingText). The words must read whole: none is
 * drawn on her or her glowworm's glow (DOT_WORDS_CLEAR, engine.ts drawPopups). On the real engine, the fern toy (3-88) with the lamp, both
 * ways up: he finds the door fern's thing, and every word drawn (a recording canvas) is checked against her box.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { GameEngine, DOT_WORDS_CLEAR } from './engine.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FERNS, FERN_TOY, fernToyLayout } from './direct/fernHarness.ts';
import { offLight } from './dotLight.ts';
import { piecesLight } from './pieces/index.ts';
import type { StagePiece, PieceHost } from './stagePiece.types.ts';

type Eng = {
  drawPopups(ctx: unknown): void;
  floatingTexts: Array<{ text: string }>;
  zoom: number;
  pieces: StagePiece[];
  pieceHost: PieceHost;
  canvas: { getBoundingClientRect: () => object };
  resizeCanvas(): void;
  updateCamera: unknown;
};

/** a canvas that draws nothing and keeps every fillText */
function recorder() {
  const said: Array<{ text: string; x: number; y: number }> = [];
  const ctx: Record<string, unknown> = {
    save() {}, restore() {}, strokeText() {}, beginPath() {}, fill() {}, stroke() {}, moveTo() {}, lineTo() {}, arc() {}, closePath() {},
    drawImage() {}, fillRect() {}, translate() {}, scale() {}, setTransform() {}, roundRect() {}, quadraticCurveTo() {},
    measureText: (t: string) => ({ width: t.length * 9 }),
    fillText: (text: string, x: number, y: number) => void said.push({ text, x, y }),
  };
  return { ctx, said };
}

function findWords(upright: boolean): string[] {
  const bad: string[] = [];
  const id = FERN_TOY;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: fernToyLayout('normal'), easy: fernToyLayout('easy') }] };
  setDifficulty('normal');
  try {
    withFixtureConfig(threadFixtureLevel(id), () => {
      const sim = new RealPlay(id, 1);
      const e = sim.e as unknown as Eng;
      e.canvas.getBoundingClientRect = () => (upright ? { width: 390, height: 844, left: 0, top: 0 } : { width: 844, height: 390, left: 0, top: 0 });
      e.resizeCanvas();
      e.updateCamera = (GameEngine.prototype as unknown as { updateCamera: unknown }).updateCamera;
      // (the harness skips the floating words as cosmetic: here they are the point)
      (e as unknown as { addFloatingText: unknown }).addFloatingText = (GameEngine.prototype as unknown as { addFloatingText: unknown }).addFloatingText;
      const tag = upright ? 'upright' : 'sideways';
      // beside the door fern, in her light: crouch till its thing is found
      // (as fernPiece.test.ts c: walk up to the shut door, then crouch)
      sim.stand(FERNS.door - 300, FERNS.y);
      for (let i = 0; i < 90; i++) sim.frame({ right: true });
      for (let i = 0; i < 60 && !e.floatingTexts.some((f) => /GRANDMA'S/.test(f.text)); i++) sim.frame({ down: true });
      if (!e.floatingTexts.some((f) => /GRANDMA'S/.test(f.text))) { bad.push(`${tag}: the door fern's thing was never found`); return; }
      // every frame the words are up: where they are drawn against where she rests
      const dot = offLight();
      let frames = 0;
      for (let i = 0; i < 40; i++) {
        sim.frame({});
        piecesLight(e.pieces, e.pieceHost, dot);
        if (!dot.on || !dot.lamp) { bad.push(`${tag}: she is not carrying the light at the find`); return; }
        const { ctx, said } = recorder();
        e.drawPopups(ctx);
        const w = said.find((s) => /GRANDMA'S/.test(s.text));
        if (!w) break;
        frames++;
        const hw = DOT_WORDS_CLEAR.w / e.zoom, hh = DOT_WORDS_CLEAR.h / e.zoom, half = w.text.length * 4.5 + 6;
        const fs = 15;
        if (w.x - half < dot.x + hw && w.x + half > dot.x - hw && w.y > dot.y - hh && w.y - fs < dot.y + hh) bad.push(`${tag}: frame ${i}: "${w.text}" drawn at y ${w.y.toFixed(0)} over Dot (${dot.x.toFixed(0)}, ${dot.y.toFixed(0)}, box +-${hw.toFixed(0)} x +-${hh.toFixed(0)})`);
      }
      if (frames < 10) bad.push(`${tag}: the words were up only ${frames} frames`);
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
  return bad;
}

test('a find\'s words are never drawn on Dot carrying the light (her glowworm\'s glow included), upright and sideways', () => {
  for (const up of [true, false]) {
    const bad = findWords(up);
    assert.deepEqual(bad.slice(0, 3), [], `${bad.length} frames over her`);
  }
});
