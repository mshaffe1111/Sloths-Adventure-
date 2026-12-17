/**
 * THE HUNG PLATFORM (ENG-44A P4; 4-4 "Both Hands": "a soldiers' platform hung under a rope, a flag, a heart, Dot beside him"; direct/lay.ts
 * Beat.hung and hungFaults, pieces/hungPiece.ts (its hangers: a code stand-in, NOT READY until the paintings land); the hung toy
 * direct/linesHarness.ts, 4-74), on both settings:
 *   - a hung platform is a thin deck under its line, its hangers' row on the stage; hungFaults refuses one with no line over it, one too
 *     near its line to stand under, or a deck too deep (RED on the base: there was no hung platform);
 *   - in the REAL engine: on line A over the deck, Down drops him onto it and he stands there; its flag is his checkpoint (a respawn puts
 *     him on the deck); a jump from the deck catches line A again.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HUNG, hungFaults, layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HANG_DROP } from './rope.ts';
import { HUNG_ROW as T, HUNG_TOY, hungToyLayout } from './direct/linesHarness.ts';

type Setting = 'normal' | 'easy';

test('a hung platform is a thin deck under its line; hungFaults refuses no line, no room under it, a deep deck', () => {
  const st = layDirect(threadFixtureLevel(HUNG_TOY), hungToyLayout('normal'), 'normal');
  const deck = st.platforms.find((p) => p.x === T.deck.x0 && p.y === T.deck.y)!;
  assert.ok(deck, 'the deck is laid');
  assert.deepEqual([deck.width, deck.height, deck.type], [T.deck.x1 - T.deck.x0, HUNG.deck, 'solid']);
  assert.deepEqual(st.hung, [{ ...T.deck, line: T.a.y }]);
  const lines = [T.a, T.b];
  const h = { ...T.deck, line: T.a.y, beat: 'a' };
  assert.deepEqual(hungFaults(h, lines), []);
  assert.match(hungFaults({ ...h, line: 300 }, lines).join(), /no taut line at y 300/);
  assert.match(hungFaults({ ...h, y: T.a.y + 100 }, lines).join(), /under 150/);
  assert.match(hungFaults({ ...h, thin: 90 }, lines).join(), /not a hung deck/);
  const bad = hungToyLayout('normal');
  bad.beats[0].hung = [{ ...bad.beats[0].hung![0], line: 300 }];
  assert.throws(() => layDirect(threadFixtureLevel(HUNG_TOY), bad, 'normal'), /no taut line at y 300/);
});

for (const s of ['normal', 'easy'] as Setting[]) {
  test(`${s}: Down from line A drops him onto the deck; its flag is his checkpoint; a jump from it catches A again`, () => {
    setDifficulty(s);
    DIRECT_LEVELS[HUNG_TOY] = { id: HUNG_TOY, layouts: [{ normal: hungToyLayout('normal'), easy: hungToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(HUNG_TOY), () => {
        const r = new RealPlay(HUNG_TOY, 1);
        const A = r.ropes.find((q) => q.x0 === T.a.x0)!;
        const deck = r.platforms.find((p) => p.x === T.deck.x0 && p.y === T.deck.y)!;
        r.hang(A, T.flag + 20, A.y + HANG_DROP);
        r.frame({});
        for (let i = 0; i < 6; i++) r.frame({ down: true });
        for (let i = 0; i < 30 && !r.p.grounded; i++) r.frame({});
        assert.ok(r.p.grounded && r.standingOn === deck.id, `he stands on the deck (on ${r.standingOn}, y ${Math.round(r.p.y)})`);
        // (walk back over the flag, staying on the deck)
        for (let i = 0; i < 30 && r.p.x > T.flag - 20; i++) r.frame({ left: true });
        for (let i = 0; i < 10; i++) r.frame({});
        const e = r.e as unknown as { respawnAtCheckpoint(why: string): void };
        e.respawnAtCheckpoint('pit');
        for (let i = 0; i < 10; i++) r.frame({});
        assert.ok(r.p.grounded && r.standingOn === deck.id, `a respawn puts him on the deck (x ${Math.round(r.p.x)}, y ${Math.round(r.p.y)})`);
        r.frame({ press: true, jump: true });
        let hung = false;
        for (let i = 0; i < 30 && !hung; i++) { r.frame({ jump: i < 6 }); hung = !!r.p.hanging && r.e.ropeId === A.id; }
        assert.ok(hung, 'a jump from the deck catches line A');
      });
    } finally {
      delete DIRECT_LEVELS[HUNG_TOY];
      setDifficulty('normal');
    }
  });
}
