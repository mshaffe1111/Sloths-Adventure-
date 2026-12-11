/**
 * THE GLOW-BEAD on the bead hall (ENG-38A P1, P2; puzzleKit.ts ITEM.bead and BEAD, puzzlePlay.ts lose/rollStep, direct/lay.ts Beat.beads,
 * the toy direct/beadHarness.ts, 3-83). On the REAL engine (RealPlay) with the game's own touch layer (InputEngine: a tap picks up and
 * sets down, the jump flick tosses it up, the double tap throws it forward), both settings. Every arc is the game's own flight:
 *   P1  carried it is dim: it lights no ledge however near (a key, not a lantern), and he cannot jump with it (the flick tosses it);
 *       set down at the stair's foot, its light shows both ledges (solid)
 *   P2  tossed up from the floor, it lands on the top ledge its own light shows, and keeps both lit while he stands on the lower one;
 *       thrown forward from the shelf it lands on the pit's middle ledge, lighting it; he jumps to it, picks it up, throws it on to the
 *       far floor and jumps after it; a throw from too far back falls in the pit and ROLLS BACK to his feet on the shelf (never to the
 *       drip, never gone); a pebble lost the same way still goes back to its pile (every other thing keeps its source)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BEAD_TOY, BEAD_ROW as T, beadToyLayout } from './direct/beadHarness.ts';
import { BEAD, ITEM, KIT } from './puzzleKit.ts';

type Setting = 'easy' | 'normal';
type It = { variant: string; mode: string; x: number; y: number; plat: number };
type Room = { items: It[]; ledges: Array<{ lit: boolean; plat: { id: number; x: number; y: number; width: number; broken?: boolean } }> };
type Kit = { rooms: Room[]; held: unknown; lights(): Array<{ x: number; y: number; r: number }> };
type Eng = { kit: Kit; player: { x: number; y: number; vy: number; grounded: boolean; facing: 1 | -1 }; stop(): void };

function hall(setting: Setting) {
  setDifficulty(setting);
  DIRECT_LEVELS[BEAD_TOY] = { id: BEAD_TOY, layouts: [{ normal: beadToyLayout('normal'), easy: beadToyLayout('easy') }] };
  const r = withFixtureConfig(threadFixtureLevel(BEAD_TOY), () => new RealPlay(BEAD_TOY, 1));
  r.useRealInput(undefined, true);
  const e = r.e as unknown as Eng;
  const room = e.kit.rooms[0];
  const bead = room.items.find((q) => q.variant === 'bead')!;
  const lit = () => room.ledges.map((l) => (l.lit && !l.plat.broken ? 1 : 0)).join('');
  const go = (x: number) => {
    const dir = x > e.player.x ? 1 : -1;
    for (let i = 0; i < 600 && (x - e.player.x) * dir > 4; i++) r.frame(dir > 0 ? { right: true } : { left: true });
    for (let i = 0; i < 12; i++) r.frame();
  };
  /** up to the bead from whichever side he is on, facing it */
  const toBead = () => go(e.player.x < bead.x ? bead.x - 24 : bead.x + 24);
  const n = (k: number) => { for (let i = 0; i < k; i++) r.frame(); };
  const tap = () => { r.frame({ punch: true }); n(20); };
  const toss = () => { r.frame({ press: true }); r.frame({ jump: true }); n(50); };
  const thro = () => { r.frame({ kick: 1 }); n(50); };
  /** a real jump to the right (the flick, held), until he stands again */
  const hop = () => {
    r.frame({ press: true, right: true });
    for (let i = 0; i < 12; i++) r.frame({ jump: true, right: true });
    for (let i = 0; i < 60 && !e.player.grounded; i++) r.frame({ right: true });
    n(10);
  };
  const ledgeId = (k: number) => room.ledges[k].plat.id;
  return {
    r, e, room, bead, lit, go, toBead, n, tap, toss, thro, hop, ledgeId,
    done() { e.stop(); delete DIRECT_LEVELS[BEAD_TOY]; setDifficulty('normal'); },
  };
}

for (const setting of ['easy', 'normal'] as const) {
  test(`P1 ${setting}: carried, the bead lights nothing and he cannot jump with it; set down at the stair's foot, it shows both ledges`, () => {
    const h = hall(setting);
    try {
      assert.equal(h.bead.mode, 'rest', 'the bead lies under its drip');
      h.go(T.drip - 30);
      h.tap();
      assert.equal(h.bead.mode, 'held', 'a tap picks it up');
      // walking it to the stair's foot: not one frame of light from it, and every ledge dark
      const x0 = h.e.player.x;
      for (let i = 0; i < 600 && h.e.player.x < 1170; i++) {
        h.r.frame({ right: true });
        assert.equal(h.lit(), '0000', `carried, it shows no ledge (x ${Math.round(h.e.player.x)})`);
        assert.ok(!h.e.kit.lights().length, 'carried, it gives no light that finds a ledge');
      }
      assert.ok(h.e.player.x - x0 > 700, 'he carried it to the stair');
      assert.equal(ITEM.bead.carried, 0);
      h.tap();
      assert.equal(h.bead.mode, 'rest', 'a tap sets it down');
      assert.ok(Math.abs(h.bead.x - (h.e.player.x + KIT.setDown)) < 3, 'in front of his feet');
      h.n(10);
      assert.equal(h.lit(), '1100', 'set down, its light shows both ledges of the stair (and not the pit\'s)');
    } finally {
      h.done();
    }
  });

  test(`P2 ${setting}: tossed up, it lands on the top ledge its own light shows and keeps the stair lit while he climbs; tossed on to the shelf`, () => {
    const h = hall(setting);
    try {
      h.go(T.drip - 30);
      h.tap();
      h.go(1265);
      const y0 = h.e.player.y;
      h.toss();
      assert.equal(h.e.player.y, y0, 'the flick tossed it: he did not jump');
      assert.equal(h.bead.mode, 'rest');
      assert.equal(h.bead.plat, h.ledgeId(1), 'it came down on the top ledge (its own light made it solid under it)');
      assert.equal(h.lit(), '1100', 'lying there it lights both');
      // he climbs: back to the foot, a jump onto the lower ledge, where he stands a while: both stay lit
      h.go(1150);
      h.hop();
      assert.equal(h.r.standingOn, h.ledgeId(0), 'he stands on the lower ledge');
      for (let i = 0; i < 90; i++) {
        h.r.frame();
        assert.equal(h.lit(), '1100', 'the landed bead keeps the stair lit while he climbs to it');
      }
      h.hop();
      assert.equal(h.r.standingOn, h.ledgeId(1), 'and the top ledge');
      h.toBead();
      h.tap();
      assert.equal(h.bead.mode, 'held', 'picked up off the ledge');
      h.go(1360);
      h.go(1400);
      assert.equal(h.e.player.facing, 1, 'facing on up the way');
      h.toss();
      assert.equal(h.bead.mode, 'rest');
      assert.ok(h.bead.y === T.shelf && h.bead.x > T.shelf0, `tossed on up onto the shelf (${Math.round(h.bead.x)}, ${Math.round(h.bead.y)}; he at ${Math.round(h.e.player.x)}, ${Math.round(h.e.player.y)})`);
    } finally {
      h.done();
    }
  });

  test(`P2 ${setting}: thrown forward from the shelf it lands on the pit's first ledge, then the second, then the far floor; he follows each`, () => {
    const h = hall(setting);
    try {
      h.go(T.drip - 30);
      h.tap();
      // (to the shelf by the toy's own steps is the stair test's; here he is set on the shelf with it in his hands)
      h.r.stand(2500, T.shelf);
      h.n(5);
      h.go(2520);
      assert.equal(h.bead.mode, 'held');
      assert.equal(h.lit().slice(2), '00', 'the pit\'s ledges are dark');
      h.thro();
      assert.equal(h.bead.mode, 'rest');
      assert.equal(h.bead.plat, h.ledgeId(2), 'it landed on the middle ledge, lit by itself');
      assert.equal(h.lit()[2], '1');
      h.go(T.pit[0] - 14);
      h.hop();
      assert.equal(h.r.standingOn, h.ledgeId(2), 'he jumped to the ledge its light shows');
      h.toBead();
      h.tap();
      assert.equal(h.bead.mode, 'held');
      h.go(T.mid.x - 20);
      h.thro();
      assert.equal(h.bead.mode, 'rest');
      assert.equal(h.bead.plat, h.ledgeId(3), 'thrown on to the second ledge, lit by itself');
      h.go(T.mid.x + T.mid.w / 2 - 14);
      h.hop();
      assert.equal(h.r.standingOn, h.ledgeId(3), 'he followed it');
      h.toBead();
      h.tap();
      assert.equal(h.bead.mode, 'held');
      h.go(T.mid2.x - 20);
      h.thro();
      assert.equal(h.bead.mode, 'rest');
      assert.ok(h.bead.x > T.pit[1] && h.bead.y === T.shelf, `thrown on to the far floor (${Math.round(h.bead.x)})`);
      h.go(T.mid2.x + T.mid2.w / 2 - 14);
      h.hop();
      assert.ok(h.e.player.x > T.pit[1] && h.e.player.y === T.shelf, 'he followed it over');
    } finally {
      h.done();
    }
  });

  test(`P2 ${setting}: a throw from too far back falls in the pit and rolls back to his feet; never to the drip, never gone`, () => {
    const h = hall(setting);
    try {
      h.go(T.drip - 30);
      h.tap();
      h.r.stand(2380, T.shelf);
      h.n(5);
      h.go(2420);
      const at = h.e.player.x;
      h.r.frame({ kick: 1 });
      const modes = new Set<string>();
      let rolled = 0;
      for (let i = 0; i < 30 * 4 && !(h.bead.mode === 'rest' && rolled); i++) {
        h.r.frame();
        modes.add(h.bead.mode);
        if (h.bead.mode === 'roll') rolled++;
        if (h.bead.y > T.shelf + 100) modes.add('in the pit');
      }
      assert.ok(modes.has('in the pit'), 'it fell into the pit');
      assert.ok(!modes.has('wait') && !modes.has('gone'), `never back to the drip, never gone (${[...modes]})`);
      assert.ok(rolled >= Math.floor(BEAD.roll * 30) - 1 && rolled <= Math.ceil(BEAD.roll * 30) + 1, `it rolled home over ${BEAD.roll} s (${rolled} frames)`);
      assert.equal(h.bead.mode, 'rest');
      assert.equal(h.bead.y, T.shelf);
      assert.ok(Math.abs(h.bead.x - (at + KIT.setDown)) < 3, `at his feet (${Math.round(h.bead.x)} by ${Math.round(at)})`);
      h.tap();
      assert.equal(h.bead.mode, 'held', 'and he picks it up again');
    } finally {
      h.done();
    }
  });
}

for (const setting of ['easy', 'normal'] as const) {
  test(`P2 ${setting}: a life lost with the bead out on a pit ledge: at the flag it rolls home to his feet (Easy: a soft fall, it stays lit)`, () => {
    const h = hall(setting);
    // (the engine's own loseLife, not RealPlay's stub: a fall into the pit is a lost life and a respawn at the flag)
    delete (h.r.e as unknown as { loseLife?: unknown }).loseLife;
    (h.r.e as unknown as { lives: number; maxLives: number }).lives = 9;
    try {
      h.go(T.drip - 30);
      h.tap();
      h.r.stand(1600, T.shelf);
      h.n(5);
      h.go(2520);
      h.thro();
      assert.equal(h.bead.plat, h.ledgeId(2), 'the bead lies out on the first pit ledge');
      if (setting === 'easy') {
        // (Easy: a fall into the pit is a soft fall, no life lost: he is put back on the shelf, the bead still lit where he can jump to it)
        for (let i = 0; i < 150 && h.e.player.y < T.shelf + 400; i++) h.r.frame({ right: true });
        h.n(90);
        assert.ok(h.e.player.y === T.shelf && h.e.player.x < T.pit[0], 'put back on the shelf');
        assert.ok(h.bead.mode === 'rest' && h.bead.plat === h.ledgeId(2) && h.lit()[2] === '1', 'the bead still lit on the ledge');
        return;
      }
      // he walks off the shelf's lip into the pit
      for (let i = 0; i < 150 && h.e.player.y < T.shelf + 400; i++) h.r.frame({ right: true });
      let rolled = false;
      for (let i = 0; i < 30 * 5 && !(rolled && h.bead.mode === 'rest'); i++) {
        h.r.frame();
        if (h.bead.mode === 'roll') rolled = true;
      }
      assert.ok(rolled, `it rolled home (he at ${Math.round(h.e.player.x)}, ${Math.round(h.e.player.y)}, lives ${(h.r.e as unknown as { lives: number }).lives}, bead ${h.bead.mode} ${Math.round(h.bead.x)})`);
      assert.equal(h.bead.mode, 'rest');
      assert.ok(Math.abs(h.e.player.x - 1700) < 80 && h.e.player.y === T.shelf, `he is back at the flag (${Math.round(h.e.player.x)}, ${Math.round(h.e.player.y)})`);
      assert.ok(Math.abs(h.bead.x - (h.e.player.x + h.e.player.facing * KIT.setDown)) < 3 && h.bead.y === T.shelf, `at his feet (${Math.round(h.bead.x)})`);
    } finally {
      h.done();
    }
  });
}

test('every other thing keeps its source: only the glow-bead rolls home (a pebble, a mushroom, an acorn lost go back to where they came from)', () => {
  for (const [v, info] of Object.entries(ITEM)) assert.equal(!!info.rollHome, v === 'bead', v);
});

// ───────────── the level check knows the bead's light (ENG-38C) ─────────────
// validateStage's dark-zone rule ("every gap in the dark must have a light on it") read only the zone's own lights; in a bead room the bead
// is how a gap is seen. A gap inside a bead room's box counts as lit where the bead, lying where it can lie (landed on a ledge where
// beadCheck lands it, or set down on the room's ground), lights its middle; outside bead rooms the rule is as it was.
{
  const { layDirect } = await import('./direct/lay.ts');
  const { validateStage } = await import('./levelCheck.ts');
  const { beadLight } = await import('./beadCheck.ts');
  const laid = (s: Setting) => {
    setDifficulty(s);
    DIRECT_LEVELS[BEAD_TOY] = { id: BEAD_TOY, layouts: [{ normal: beadToyLayout('normal'), easy: beadToyLayout('easy') }] };
    const cfg = threadFixtureLevel(BEAD_TOY);
    return withFixtureConfig(cfg, () => layDirect(cfg, beadToyLayout(s), s));
  };
  /** cut [x0, x1) out of the solid floor under it at height y (a new pit), as a level might lay one */
  const cut = (st: ReturnType<typeof laid>, y: number, x0: number, x1: number) => {
    const f = st.platforms.find((p) => p.type === 'solid' && p.y === y && p.x < x0 && p.x + p.width > x1)!;
    const tail = { ...f, id: Math.max(...st.platforms.map((p) => p.id)) + 1, x: x1, width: f.x + f.width - x1 };
    f.width = x0 - f.x;
    st.platforms.push(tail);
  };
  const darkGaps = (errs: string[]) => errs.filter((e) => /^dark zone .* has no light on it$/.test(e));

  for (const s of ['normal', 'easy'] as const) {
    test(`ENG-38C ${s}: the bead hall (3-83) validates CLEAN: its pit's gaps are lit by the bead, landed on the ledges or set down beside them`, () => {
      const st = laid(s);
      assert.deepEqual(validateStage(st).errors, [], s);
      // (and the light is the bead's: every gap of the pit lies inside the room, lit by it)
      const b = beadLight(st.kit!.rooms[0], 0, st.platforms)!;
      assert.ok(b, 'the room has a bead');
      for (const x of [2670, 2920, 3170]) assert.ok(b.lights(x, T.shelf), `${s}: the gap at x ${x} lit by the bead`);
    });
  }

  test('ENG-38C a gap in a bead room the bead cannot light still fails (a 500 px pit in the far floor: no ledge, its middle out of the bead\'s light)', () => {
    const st = laid('normal');
    cut(st, T.shelf, 3300, 3800);
    const b = beadLight(st.kit!.rooms[0], 0, st.platforms)!;
    assert.equal(b.lights(3550, T.shelf), false, 'set down at the lip, the bead lies 250 px off the middle (its light is 200)');
    assert.ok(3550 >= b.box.x0 && 3550 <= b.box.x1, 'inside the room');
    assert.ok(darkGaps(validateStage(st).errors).some((e) => e.includes('500px gap at x=3550')), validateStage(st).errors.join('; '));
  });

  test('ENG-38C a dark gap OUTSIDE any bead room with no zone light still fails, as it always did', () => {
    const st = laid('normal');
    const box = beadLight(st.kit!.rooms[0], 0, st.platforms)!.box;
    assert.ok(box.x0 > 196 && T.spawn < 150, 'the room starts past the cut, and he starts before it');
    cut(st, T.low, 150, 196);
    assert.ok(darkGaps(validateStage(st).errors).some((e) => e.includes('46px gap at x=173')), validateStage(st).errors.join('; '));
  });
}
