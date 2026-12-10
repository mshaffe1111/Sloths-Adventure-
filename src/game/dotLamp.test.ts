/**
 * DOT CARRIES THE LIGHT (ENG-36L): the light query (lightField.ts), the lamp's shape (dotLamp.ts), the no-blind-jump check
 * (lampCheck.ts) and the piece on the REAL engine on its toy (direct/lampHarness.ts, 3-89), both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOLE_STOPS, LAMP_FULL, holeProfile, lightAt, type VeilLight } from './lightField.ts';
import { LAMP, heroMid, inLampFull, lampLight, lampPlace, lampShape, newLamp, stepLamp, type LampHero } from './dotLamp.ts';
import { lampFaults, lampHazards, selfGlows, SEEN_BEFORE } from './lampCheck.ts';
import { layDirect, type Setting } from './direct/lay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { LAMP_ROW, LAMP_TOY, lampPlantedLayout, lampToyLayout } from './direct/lampHarness.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { offLight } from './dotLight.ts';
import { zoneLine, zoneLineHushed } from './dotTips.ts';
import { PIECE_KINDS } from './pieces/index.ts';
import type { StagePiece } from './stagePiece.types.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const hero = (o: Partial<LampHero> = {}): LampHero => ({ x: 1000, y: 770, width: 44, height: 48, facing: 1, vy: 0, climbing: false, ...o });

test('the light query: each hole profile is its baked picture\'s stops; no light leaves the veil at its strength; no veil is all light', () => {
  for (const edge of ['soft', 'ring', 'lamp'] as const) {
    const { from, stops } = HOLE_STOPS[edge];
    for (const [at, a] of stops) assert.ok(Math.abs(holeProfile(edge, from + at * (1 - from)) - a) < 1e-9, `${edge} at ${at}`);
    assert.equal(holeProfile(edge, 1), 0);
  }
  assert.equal(lightAt(10, 10, [], 0.85), 1 - 0.85);
  assert.equal(lightAt(10, 10, [{ x: 10, y: 10, r: 100 }], 0), 1);
  // (two holes multiply the veil left, as destination-out does)
  const l: VeilLight[] = [{ x: 0, y: 0, r: 100, a: 0.5, edge: 'ring' }, { x: 0, y: 0, r: 100, a: 0.5, edge: 'ring' }];
  assert.ok(Math.abs(lightAt(0, 0, l, 1) - (1 - 0.25)) < 1e-9);
});

test('the lamp\'s shape: upright 220/120/320/280 and sideways 360/160/200/220 from her, Easy 25% bigger; full light inside, the faint glow outside', () => {
  assert.deepEqual(lampShape(true, false), { ahead: 220, behind: 120, up: 320, down: 280 });
  assert.deepEqual(lampShape(false, false), { ahead: 360, behind: 160, up: 200, down: 220 });
  assert.deepEqual(lampShape(true, true), { ahead: 275, behind: 150, up: 400, down: 350 });
  assert.deepEqual(lampShape(false, true), { ahead: 450, behind: 200, up: 250, down: 275 });
  for (const up of [true, false]) for (const easy of [false, true]) for (const f of [1, -1]) {
    const sh = lampShape(up, easy);
    const st = { x: 500, y: 400, lean: f };
    const L = lampLight(st, sh);
    // (the oval's reach from her, along its own axes: exactly the shape)
    const cx = L.x, cy = L.y, rx = L.r * LAMP_FULL, ry = L.ry! * LAMP_FULL;
    assert.ok(Math.abs(cx + f * rx - (st.x + f * sh.ahead)) < 1e-9 && Math.abs(cx - f * rx - (st.x - f * sh.behind)) < 1e-9, 'ahead/behind');
    assert.ok(Math.abs(cy - ry - (st.y - sh.up)) < 1e-9 && Math.abs(cy + ry - (st.y + sh.down)) < 1e-9, 'up/down');
    const at = (x: number, y: number) => lightAt(x, y, [L], 1 - LAMP.ambient);
    // full light just inside each end, the faint glow (never black) past a quarter more
    for (const [dx, dy] of [[rx - 1, 0], [-(rx - 1), 0], [0, -(ry - 1)]]) assert.equal(at(cx + dx, cy + dy), 1, `${up} ${easy} ${dx},${dy}`);
    for (const [dx, dy] of [[rx * 1.26, 0], [0, -ry * 1.26], [0, ry * 1.26]]) assert.ok(Math.abs(at(cx + dx, cy + dy) - LAMP.ambient) < 1e-9);
    // (THE GROUND GLARE, the lead 12-10: under his feet her light falls off fast: 60 px under the floor line, under half of it at his feet)
    const feet = st.y + LAMP.feet;
    assert.equal(at(st.x, feet), 1, 'his feet: full light');
    assert.ok(at(st.x, feet + 60) <= at(st.x, feet) / 2, `60 px under his feet: ${at(st.x, feet + 60).toFixed(3)}`);
    assert.ok(Math.abs(at(st.x, feet + 200) - LAMP.ambient) < 1e-9, 'deep under him: the faint glow');
    assert.ok(inLampFull(sh, st.x, st.y, f, st.x + f * (sh.ahead - 1), cy) && !inLampFull(sh, st.x, st.y, f, st.x + f * (sh.ahead + 1), cy));
  }
});

test('the floor in front of his feet is in full light at least 160 px, both ways up, both settings, facing either way', () => {
  for (const up of [true, false]) for (const easy of [false, true]) for (const f of [1, -1]) {
    const h = hero({ facing: f });
    const s = newLamp(h);
    const L = lampLight(s, lampShape(up, easy));
    const front = f > 0 ? h.x + h.width : h.x;
    for (let d = 0; d <= LAMP.floor; d += 8) assert.equal(lightAt(front + f * d, h.y - 2, [L], 0.85), 1, `${up} ${easy} ${f} ${d}`);
  }
});

test('never fully black: with nothing else lit, the darkest point in the lamp\'s stretch is the grotto\'s faint glow (15%)', () => {
  const s = newLamp(hero());
  const L = lampLight(s, lampShape(true, false));
  let least = 1;
  for (let x = -2000; x <= 4000; x += 50) for (let y = -1000; y <= 2000; y += 50) least = Math.min(least, lightAt(x, y, [L], 1 - LAMP.ambient));
  assert.ok(least >= LAMP.ambient - 1e-9 && least < LAMP.ambient + 1e-9, String(least));
});

test('Dot keeps close: never more than her leash from his middle (walking, turning, a drop, up and down a vine, along a root, a respawn); a vine\'s next grip lit', () => {
  let h = hero();
  const s = newLamp(h);
  const dt = 1 / 30;
  let worst = 0;
  const check = () => {
    const m = heroMid(h);
    worst = Math.max(worst, Math.hypot(s.x - m.x, s.y - m.y));
  };
  // walk right fast, turn, walk back
  for (let i = 0; i < 60; i++) { h = { ...h, x: h.x + 9 }; stepLamp(s, h, dt); check(); }
  for (let i = 0; i < 30; i++) { h = { ...h, facing: -1, x: h.x - 9 }; stepLamp(s, h, dt); check(); }
  // a drop of 600 px in half a second
  for (let i = 0; i < 15; i++) { h = { ...h, y: h.y + 40 }; stepLamp(s, h, dt); check(); }
  // up a vine, then down it
  for (let i = 0; i < 60; i++) { h = { ...h, climbing: true, vy: -120, y: h.y - 4 }; stepLamp(s, h, dt); check(); }
  assert.ok(s.y < h.y - h.height - 30, 'climbing up, she lights the grip over his head');
  for (let i = 0; i < 60; i++) { h = { ...h, climbing: true, vy: 120, y: h.y + 4 }; stepLamp(s, h, dt); check(); }
  assert.ok(s.y > h.y, 'climbing down, she lights the grip under his feet');
  // along a root, hanging
  for (let i = 0; i < 60; i++) { h = { ...h, climbing: false, hanging: true, vy: 0, facing: 1, x: h.x + 3 }; stepLamp(s, h, dt); check(); }
  assert.ok(s.x > heroMid(h).x + 40, 'under a root she goes a step ahead');
  // a respawn 2000 px away
  h = hero({ x: h.x - 2000 });
  stepLamp(s, h, dt);
  check();
  assert.ok(worst <= LAMP.leash + 1e-6, `furthest ${worst.toFixed(1)} > ${LAMP.leash}`);
  // and on the ground she is at her place over his front shoulder
  for (let i = 0; i < 90; i++) stepLamp(s, h, dt);
  const p = lampPlace(h);
  assert.ok(Math.hypot(s.x - p.x, s.y - p.y) < 1);
});

test('no blind jump: the toy lays clean on both settings; its pits and crumbling shelves glow on their own', () => {
  for (const setting of SETTINGS) {
    const st = buildThreadFixtureStage(threadFixtureLevel(LAMP_TOY), setting);
    assert.deepEqual(st.lamp, [{ x0: LAMP_ROW.lampFrom, x1: LAMP_ROW.width }]);
    const hz = lampHazards({ ...st, width: LAMP_ROW.width });
    assert.equal(hz.filter((h) => h.kind === 'pit').length, 1);
    assert.equal(hz.filter((h) => h.kind === 'crumble').length, 3);
    assert.ok(hz.every(selfGlows));
    assert.deepEqual(lampFaults({ ...st, width: LAMP_ROW.width }, setting === 'easy'), []);
  }
});

test('no blind jump: a planted dark hazard (an animal under a drop, out of her reach 200 px before it) is NAMED, and the level is refused', () => {
  for (const setting of SETTINGS) {
    assert.throws(() => layDirect(threadFixtureLevel(LAMP_TOY), lampPlantedLayout(setting), setting), /the ocelot at x 3420 in Dot's light is neither glowing on its own nor in her full light 200 px/);
  }
  // the same animal on his own floor is in her full light from 200 px: not named
  const L = lampToyLayout('normal');
  L.beats[4].animals = [{ kind: 'ocelot', x: 3300, floor: LAMP_ROW.up, min: 3300, max: 3400, facing: -1 }];
  const st = layDirect(threadFixtureLevel(LAMP_TOY), L, 'normal');
  assert.equal(lampHazards({ ...st, width: LAMP_ROW.width }).filter((h) => h.kind === 'animal').length, 1);
  assert.ok(SEEN_BEFORE === 200);
});

/** the toy on the real engine */
function withToy<T>(setting: Setting, fn: (sim: RealPlay) => T): T {
  DIRECT_LEVELS[LAMP_TOY] = { id: LAMP_TOY, layouts: [{ normal: lampToyLayout('normal'), easy: lampToyLayout('easy') }] };
  setDifficulty(setting);
  try {
    return withFixtureConfig(threadFixtureLevel(LAMP_TOY), () => fn(new RealPlay(LAMP_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[LAMP_TOY];
    setDifficulty('normal');
  }
}
type Eng = { pieces: StagePiece[]; pieceHost: import('./stagePiece.types.ts').PieceHost; guideView(out: unknown): { light?: { on: boolean; x: number; y: number } } };

test('on the engine (both settings): the lamp starts at its x, Dot rests at it, keeps close up the vine, cuts one oval and caps the veil at 85%', () => {
  assert.ok(PIECE_KINDS.some((k) => k.id === 'lamp'));
  for (const setting of SETTINGS) withToy(setting, (sim) => {
    const e = sim.e as unknown as Eng;
    const lamp = e.pieces.find((p) => p.kind === 'lamp');
    assert.ok(lamp, 'the toy lays the lamp');
    const out = offLight();
    lamp!.dotLight!(e.pieceHost, out);
    assert.equal(out.on, false, 'before its x: no lamp (the cave mouth)');
    let worst = 0;
    const near = () => {
      const p = sim.p;
      const o = offLight();
      lamp!.dotLight!(e.pieceHost, o);
      if (o.on) worst = Math.max(worst, Math.hypot(o.x - (p.x + p.width / 2), o.y - (p.y - p.height / 2)));
      return o;
    };
    for (let i = 0; i < 400 && sim.p.x < LAMP_ROW.vine - 60; i++) { sim.frame({ right: true }); near(); }
    const o = near();
    assert.ok(o.on, 'in the stretch: Dot carries the light');
    assert.equal(o.lamp, true, 'the glowworm rides on her back (DotGuide reads DotLight.lamp)');
    const veil: VeilLight[] = [];
    const cap = lamp!.veil!(e.pieceHost, veil);
    assert.equal(veil.filter((l) => l.edge === 'lamp').length, 1, 'one oval: hers');
    assert.ok(veil.filter((l) => l.edge !== 'lamp').every((l) => l.still && (l.a ?? 1) <= 0.6), 'the rest: the pit and shelves glowing on their own, soft');
    assert.equal(cap, 1 - LAMP.ambient);
    // up the vine
    const vine = sim.vines.find((v) => Math.abs(v.x - LAMP_ROW.vine) < 2)!;
    sim.climb(vine, LAMP_ROW.step - 30);
    for (let i = 0; i < 40 && sim.p.climbing; i++) { sim.frame({ up: true }); near(); }
    assert.ok(worst <= LAMP.leash + 1e-6, `${setting}: furthest ${worst.toFixed(1)}`);
    // headless, no veil is drawn: everything reads lit
    assert.equal(e.pieceHost.lightAt(sim.p.x, sim.p.y), 1);
  });
});

test('a dark Dot\'s light runs through never says the fallback "stand still" line (the lamp is the light); other darks still do', () => {
  const st = buildThreadFixtureStage(threadFixtureLevel(LAMP_TOY), 'normal');
  const dark = st.zones!.find((z) => z.kind === 'dark')!;
  assert.equal(zoneLine(dark, [], () => false)?.kind, 'darkStill', 'the toy\'s dark has sleeping glowworms: its line is the stand-still one');
  assert.equal(zoneLineHushed(dark, st.lamp), true, 'the dark her light runs through: hushed');
  assert.equal(zoneLineHushed(dark, [{ x0: dark.x1 + 10, x1: dark.x1 + 500 }]), false, 'a lamp stretch past this dark: its line still comes');
  assert.equal(zoneLineHushed(dark, undefined), false, 'a stage with no lamp: unchanged');
  assert.equal(zoneLineHushed({ ...dark, kind: 'spore' }, st.lamp), false, 'other zones\' lines are not hushed');
  // on the engine: from the spawn, into the dark and on into her light, the line is never said
  withToy('normal', (sim) => {
    for (let i = 0; i < 300 && sim.p.x < LAMP_ROW.ledges[1]; i++) sim.frame({ right: true });
    assert.ok(!sim.said.some((s) => /Stand still\. The glowworms will wake/.test(s.text)), sim.said.map((s) => s.text).join(' | '));
  });
});
