/** THE SHRINE'S LINE at the door: a world's own words as he steps in; none on a level that says so (lay.ts shrineQuiet): 6-8 ends on "She's waiting." (the lead, 12-23; ENG-W6A) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { SWIM_TOY, SWIM_TOYS } from './direct/swimHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

/** what stood over the picture as he walked into the door, and whether the level was won */
function atTheDoor(quiet: boolean): { won: boolean; texts: Set<string>; line?: { scale: number; maxLife: number } } {
  const lay = SWIM_TOYS.find(([t]) => t === SWIM_TOY)![1], quietly = quiet ? { shrineQuiet: true as const } : {};
  DIRECT_LEVELS[SWIM_TOY] = { id: SWIM_TOY, layouts: [{ normal: { ...lay('normal'), ...quietly }, easy: { ...lay('easy'), ...quietly } }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SWIM_TOY), () => {
      const r = new RealPlay(SWIM_TOY, 1), e = r.e as unknown as { currentStage: { exitTotemX: number; exitTotemY: number }; exitTotemReached: boolean; addFloatingText(t: string, ...a: unknown[]): void; floatingTexts: Array<{ text: string; scale: number; maxLife: number }> };
      const texts = new Set<string>(), add = e.addFloatingText.bind(e);
      let up = 0; e.addFloatingText = (t, ...a) => { texts.add(t); if (t === 'Out of the gray.') { up = Number(a[3] ?? 0); /* (the harness keeps no words in play: one is left for the door to set larger) */ e.floatingTexts.push({ text: t, scale: 1, maxLife: up }); return; } add(t, ...a); };
      r.p.x = e.currentStage.exitTotemX - 60; r.p.y = e.currentStage.exitTotemY; r.p.vx = r.p.vy = 0;
      for (let k = 0; k < 60 && !e.exitTotemReached; k++) r.frame({ right: true });
      const line = e.floatingTexts.find((q) => q.text === 'Out of the gray.'); return { won: e.exitTotemReached, texts, ...(line ? { line } : {}) };
    });
  } finally { delete DIRECT_LEVELS[SWIM_TOY]; }
}

test('the shrine says its world\'s line as he steps in, and nothing on a level that asks for quiet', () => {
  const loud = atTheDoor(false), quiet = atTheDoor(true);
  assert.ok(loud.texts.has('Out of the gray.'), [...loud.texts].join(' | '));
  assert.ok(loud.line && loud.line.maxLife >= 2 && loud.line.scale > 1.2, 'the last word of a level: larger than the words in play, and long enough to be read (READ-1, 8-1)');
  assert.ok(quiet.won, 'he is at the door');
  assert.ok(!quiet.texts.has('Out of the gray.') && !quiet.texts.has('Onward.'), [...quiet.texts].join(' | '));
});
