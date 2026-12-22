/**
 * OFF THE TOP OF A CLIMB, TO ITS LEDGE (ENG-VAULT; the lead, 12-21, after ENG-BOTS2's trace). A climb with a ledge on ONE side only, and
 * nothing to catch on the other: he goes to that ledge, whatever side was already held as he got to the top; the side AWAY from the ledge,
 * held since before the top, does not steer him, in the air or on the ledge, until it is let go or pressed anew (landing alone does not
 * end it: he walked back to the climb and vaulted again every 0.4 s). A side held toward the ledge runs him on along it. A child who means
 * it keeps it: a push or a flick away, made at the top or in the air, still takes him that way; and anything else he does ends it. With ledges on both sides, or none, or another climb in reach on the bare side: as before.
 * Played through the phone's own chain (touchRig.ts: TouchGestures -> InputEngine -> the engine), the keys' state and the Pad.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { TouchRig, stroke } from './touchRig.ts';
import { PadInput } from './padControl.ts';
import { setDifficulty } from './difficulty.ts';
import { GRAB_REACH } from './vinePair.ts';
import { bareTop, vaultCarry } from './vineTop.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SPIRE_DOOR_TOY, spireDoorLayout, spireDoorSpec } from './direct/spireDoorHarness.ts';
import type { Platform, Vine } from './types.ts';

const Y = 2000, TOP = Y - 270, VX = 1500;
const plank = (id: number, x0: number, x1: number, y: number, height = 46): Platform => ({ id, x: x0, y, width: x1 - x0, height, type: 'solid' }) as Platform;
const trunk = (id: number, x: number, topY = TOP, bottomY = Y): Vine => ({ id, x, topY, bottomY, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' }) as unknown as Vine;
const FLOOR = plank(1, 0, 4000, Y, 600), RIGHT = plank(2, VX + 20, VX + 900, TOP), LEFT = plank(3, VX - 900, VX - 20, TOP);

const SETTINGS = ['normal', 'easy'] as const;
const PHONES = [['upright', 390], ['sideways', 844]] as const;

interface End { on: 'ledge' | 'floor' | 'other' | 'air'; x: number; vault: number }
/** a rig standing at `x` on the floor; `play` queues the fingers (or drives the Pad each frame); runs until he is down again off the top */
function run(o: { setting: (typeof SETTINGS)[number]; width: number; P: Platform[]; V: Vine[]; x: number; begin: (rig: TouchRig) => void; each?: (rig: TouchRig, s: { climbed: boolean; vaulted: boolean }) => void; ms?: number }): End {
  setDifficulty(o.setting);
  try {
    const rig = new TouchRig('1-1', 1, o.width);
    rig.r.bare(o.P.map((q) => ({ ...q })), o.V.map((v) => ({ ...v })));
    rig.r.stand(o.x, Y);
    rig.clear();
    rig.runFrames(20);
    o.begin(rig);
    const s = { climbed: false, vaulted: false };
    let end: End | null = null, vault = 0;
    rig.run(o.ms ?? 5000, () => {
      const p = rig.p;
      if (end) return;
      if (p.climbing) s.climbed = true;
      else if (s.climbed && !s.vaulted) { s.vaulted = true; vault = Math.sign(p.vx); }
      else if (s.vaulted && p.grounded) end = { on: Math.abs(p.y - TOP) < 4 ? 'ledge' : Math.abs(p.y - Y) < 4 ? 'floor' : 'other', x: p.x, vault };
      o.each?.(rig, s);
    });
    return end ?? { on: 'air', x: rig.p.x, vault };
  } finally {
    setDifficulty('normal');
  }
}
const ONE = { P: [FLOOR, RIGHT], V: [trunk(10, VX)] };

/** two thumbs: the left one runs him left to the climb and stays held; the right one flicks straight up there and stays */
const twoThumbs = (rig: TouchRig) => {
  const w = rig.width;
  rig.push(stroke(1, [[0, 120, 300], [80, 70, 300]], false));
  let up = false;
  return { each: () => { if (!up && rig.p.x < VX + 50) { up = true; rig.push(stroke(2, [[0, w - 90, 320], [70, w - 90, 245]], false)); } } };
};
/** one thumb under the climb: straight up, then near the top it slides left by `px` in `ms` */
const slides = (rig: TouchRig, px: number, ms: number) => {
  rig.push(stroke(1, [[0, 130, 320], [80, 130, 245]], false));
  let slid = false;
  return { each: () => { if (!slid && rig.p.climbing && rig.p.y < TOP + 100) { slid = true; const n = Math.round(ms / 8); rig.push(Array.from({ length: n + 40 }, (_, i) => ({ t: (i + 1) * 8, k: 'm' as const, id: 1, x: 130 - px * Math.min(1, (i + 1) / n), y: 245 }))); } } };
};
const played = (make: (rig: TouchRig) => { each: () => void }, o: Omit<Parameters<typeof run>[0], 'begin' | 'each'>) => {
  let h: { each: () => void } | null = null;
  return run({ ...o, begin: (rig) => { h = make(rig); }, each: () => h!.each() });
};

for (const setting of SETTINGS) for (const [phone, width] of PHONES) {
  test(`${setting}, ${phone}: the ledge on the right only: each way a thumb still leans left at the top, he lands on the ledge`, () => {
    const cases: Array<[string, End]> = [
      ['two thumbs, the left one still held left', played(twoThumbs, { ...ONE, setting, width, x: VX + 180 })],
      ['one thumb slides left 50 px, quick', played((r) => slides(r, 50, 60), { ...ONE, setting, width, x: VX + 5 })],
      ['one thumb slides left 24 px', played((r) => slides(r, 24, 120), { ...ONE, setting, width, x: VX + 5 })],
    ];
    assert.deepEqual(cases.filter(([, e]) => e.on !== 'ledge' || e.vault !== 1).map(([n, e]) => `${n}: vaulted ${e.vault < 0 ? 'left' : 'right'}, down on the ${e.on} at x ${Math.round(e.x)}`), []);
  });
}

for (const setting of SETTINGS) for (const [phone, width] of PHONES) {
  test(`${setting}, ${phone}: a child who means it keeps it: a push away made at the top or in the air takes him off the bare side`, () => {
    // (in the air: the thumb, up and still, slides left once he is off the top; two thumbs: the left one lifts and pushes left again)
    const airSlide = played((rig) => {
      rig.push(stroke(1, [[0, 130, 320], [80, 130, 245]], false));
      let slid = false, was = false;
      return { each: () => { const c = rig.p.climbing; if (was && !c && !slid) { slid = true; rig.push(stroke(1, [[0, 130, 245], [50, 80, 245]], false).slice(1)); } was = c; } };
    }, { ...ONE, setting, width, x: VX + 5 });
    assert.equal(airSlide.on, 'floor', `a slide left in the air: ${JSON.stringify(airSlide)}`);
    const again = played((rig) => {
      const two = twoThumbs(rig);
      let was = false, done = false;
      return { each: () => { two.each(); const c = rig.p.climbing; if (was && !c && !done) { done = true; rig.push([{ t: 1, k: 'u', id: 1, x: 70, y: 300 }, ...stroke(3, [[10, 120, 300], [60, 60, 300]], false)]); } was = c; } };
    }, { ...ONE, setting, width, x: VX + 180 });
    assert.equal(again.on, 'floor', `the left thumb let go and pressed again: ${JSON.stringify(again)}`);
  });
}

/** the keys as InputEngine takes them (its own handlers, no window needed) */
const key = (rig: TouchRig, code: string, down: boolean) => (rig.input as unknown as Record<string, (e: unknown) => void>)[down ? 'handleKeyDown' : 'handleKeyUp']({ code, preventDefault() {}, repeat: false, target: null });

for (const setting of SETTINGS) {
  test(`${setting}: the keys: Left held since before the top goes to the ledge; Left pressed at the top or in the air goes left`, () => {
    const keys = (mode: 'held' | 'air') => {
      let was = false;
      return run({ ...ONE, setting, width: 844, x: VX + 120, begin: (rig) => key(rig, 'ArrowLeft', true), each: (rig) => {
        const p = rig.p, c = p.climbing;
        if (!c && !was && p.x < VX + 40 && p.y > TOP + 100 && !rig.input.state.up) key(rig, 'ArrowUp', true);
        if (mode === 'air' && c && !was) key(rig, 'ArrowLeft', false);
        if (mode === 'air' && was && !c) key(rig, 'ArrowLeft', true);
        was = c;
      } });
    };
    assert.deepEqual([keys('held').on, keys('held').vault], ['ledge', 1]);
    assert.equal(keys('air').on, 'floor');
  });

  test(`${setting}: the Pad: a thumb up and leaning left all the climb lands on the ledge; pushed further left in the air, it takes him left`, () => {
    const pad = (further: boolean) => {
      let was = false, P: PadInput | null = null, off = false;
      return run({ ...ONE, setting, width: 844, x: VX + 5, begin: (rig) => { P = new PadInput(rig.input); rig.input.onBareTop = (b) => P!.bareTop(b); P.pad(0, -45); }, each: (rig) => {
        const c = rig.p.climbing;
        if (was && !c) off = true;
        P!.pad(off && further ? -44 : c || off ? -26 : 0, off ? -30 : -38);
        was = c;
      } });
    };
    assert.deepEqual([pad(false).on, pad(false).vault], ['ledge', 1]);
    assert.equal(pad(true).on, 'floor');
  });
}

test('with ledges on both sides, none, or another climb in reach on the bare side, a held side goes that way as before', () => {
  const held = (P: Platform[], V: Vine[]) => played(twoThumbs, { P, V, setting: 'normal', width: 844, x: VX + 180, ms: 3500 }).vault;
  assert.equal(held([FLOOR, RIGHT, LEFT], [trunk(10, VX)]), -1, 'ledges both sides');
  assert.equal(held([FLOOR], [trunk(10, VX)]), -1, 'no ledge');
  // (3-7's x 544 and 1-10's x 780: the next climb 40 and 60 px off the bare side)
  for (const d of [40, 60]) assert.equal(held([FLOOR, RIGHT], [trunk(10, VX), trunk(11, VX - d, TOP - 250, TOP + 20)]), -1, `a climb ${d} px off the bare side`);
});

test('the bare side: read from the ledges and the engine\'s own reach, the vault\'s carry and a grab', () => {
  const v = trunk(10, VX), reach = vaultCarry() + GRAB_REACH;
  assert.equal(bareTop(v, [FLOOR, RIGHT], [v]), -1);
  assert.equal(bareTop(v, [FLOOR, LEFT], [v]), 1);
  assert.equal(bareTop(v, [FLOOR, RIGHT, LEFT], [v]), 0);
  assert.equal(bareTop(v, [FLOOR], [v]), 0);
  assert.equal(bareTop(v, [FLOOR, RIGHT], [v, trunk(11, VX - reach + 1)]), 0, 'a climb just inside the reach');
  assert.equal(bareTop(v, [FLOOR, RIGHT], [v, trunk(11, VX - reach - 1)]), -1, 'just past it');
  console.log(`# the vault carries him ${vaultCarry().toFixed(1)} px out before he is back at the top's height; with a grab's ${GRAB_REACH}: ${reach.toFixed(1)} px`);
});

test('straight up always climbs, and with nothing held the vault goes to the ledge as before', () => {
  for (const setting of SETTINGS) {
    const e = run({ ...ONE, setting, width: 844, x: VX + 5, begin: (rig) => rig.push(stroke(1, [[0, 130, 320], [80, 130, 245]], false)) });
    assert.deepEqual([e.on, e.vault], ['ledge', 1]);
  }
});

/** a rig off the top on the ledge, the left thumb held left all along (twoThumbs); then `then` plays, and where he is each frame is kept */
function onLedge(o: { P?: Platform[]; V?: Vine[]; liftUp?: boolean; then?: (rig: TouchRig) => void; ms?: number }): { rig: TouchRig; xs: number[]; ys: number[]; vaults: number } {
  const rig = new TouchRig('1-1', 1, 844);
  rig.r.bare((o.P ?? ONE.P).map((q) => ({ ...q })), (o.V ?? ONE.V).map((v) => ({ ...v })));
  rig.r.stand(VX + 180, Y);
  rig.clear();
  rig.runFrames(20);
  const two = twoThumbs(rig);
  let was = false, vaults = 0, landed = false;
  const xs: number[] = [], ys: number[] = [];
  const each = () => {
    two.each();
    const p = rig.p;
    if (was && !p.climbing) { vaults++; if (o.liftUp && vaults === 1) rig.push([{ t: 1, k: 'u', id: 2, x: rig.width - 90, y: 245 }]); }
    was = p.climbing;
    if (!landed && vaults && p.grounded) landed = true;
    if (landed) { xs.push(p.x); ys.push(p.y); }
  };
  for (let i = 0; i < 200 && !landed; i++) rig.runFrames(1, each);
  assert.ok(landed && Math.abs(rig.p.y - TOP) < 4, `on the ledge (${Math.round(rig.p.x)}, ${Math.round(rig.p.y)})`);
  xs.length = ys.length = 0;
  o.then?.(rig);
  rig.run(o.ms ?? 2000, each);
  return { rig, xs, ys, vaults };
}

for (const liftUp of [false, true]) test(`the left thumb kept held after the landing, the up thumb ${liftUp ? 'lifted' : 'kept down'}: he stands on the ledge, no walk off it, no second vault`, () => {
  const { xs, ys, vaults } = onLedge({ liftUp });
  assert.equal(vaults, 1);
  assert.ok(ys.every((y) => Math.abs(y - TOP) < 4) && Math.min(...xs) > VX + 20, `x ${Math.round(Math.min(...xs))}..${Math.round(Math.max(...xs))}, y down to ${Math.round(Math.max(...ys))}`);
  assert.ok(Math.abs(xs[xs.length - 1] - xs[10]) < 1, 'standing');
});

test('on the ledge the same thumb pressed anew, without lifting, moves him from that change on: across to the other side, or back to the middle and out again', () => {
  // (across: he runs right along the ledge)
  const across = onLedge({ then: (rig) => rig.push(stroke(1, [[0, 70, 300], [60, 150, 300]], false).slice(1)), ms: 600 });
  assert.ok(across.xs[across.xs.length - 1] > across.xs[0] + 80, `across: ${across.xs.map(Math.round).join(' ')}`);
  // (the middle and out again, the up thumb still down: he runs left past the climb's top and off the ledge, as he asks)
  const again = onLedge({ then: (rig) => rig.push([...stroke(1, [[0, 70, 300], [60, 105, 300]], false).slice(1), ...stroke(1, [[70, 105, 300], [130, 60, 300]], false).slice(1)]), ms: 900 });
  assert.ok(Math.min(...again.xs) < VX - 30, `out again: ${again.xs.map(Math.round).join(' ')}`);
  // (and from the frame it changes: the recogniser's word and his first step are one frame apart at most)
  const rig = onLedge({ ms: 100 }).rig, x0 = rig.p.x;
  rig.input.triggerTouchMove('none');
  rig.input.triggerTouchMove('left');
  rig.runFrames(1);
  assert.ok(rig.p.x < x0 - 0.5, `let go and pressed inside one frame: x ${x0.toFixed(1)} -> ${rig.p.x.toFixed(1)}`);
});

test('a side held TOWARD the ledge since before the top steers him all the way: through the vault and on along the ledge, no stop', () => {
  const rig = new TouchRig('1-1', 1, 844);
  rig.r.bare(ONE.P.map((q) => ({ ...q })), ONE.V.map((v) => ({ ...v })));
  rig.r.stand(VX - 180, Y);
  rig.clear();
  rig.runFrames(20);
  rig.push(stroke(1, [[0, 70, 300], [80, 120, 300]], false));
  let up = false, off = false, was = false, last = 0;
  const steps: number[] = [];
  rig.run(3000, () => {
    if (!up && rig.p.x > VX - 50) { up = true; rig.push(stroke(2, [[0, 754, 320], [70, 754, 245]], false)); }
    if (was && !rig.p.climbing) off = true;
    if (off && steps.length < 40) steps.push(rig.p.x - last);
    was = rig.p.climbing;
    last = rig.p.x;
  });
  assert.ok(steps.slice(1).every((d) => d > 4), `each frame's step from the vault on: ${steps.map((d) => d.toFixed(1)).join(' ')}`);
  assert.ok(Math.max(...steps) > 8, 'at his run');
});

test('anything else he does ends it, left still held: a jump, a hit, a respawn; and it never carries into the next climb', () => {
  const ends = (what: string, act: (rig: TouchRig) => void) => {
    const { rig } = onLedge({ ms: 300 });
    // (clear of the climb, or the jump catches it again)
    rig.p.x += 90;
    rig.runFrames(1);
    const held = () => (rig.r.e as unknown as { offTop: { held: boolean } | null }).offTop;
    assert.ok(held()?.held, `${what}: held back before it`);
    act(rig);
    rig.runFrames(2);
    assert.equal(held(), null, `${what}: over`);
  };
  ends('a jump', (rig) => rig.input.triggerTouchUp());
  ends('a hit', (rig) => { rig.p.invincibleTimer = 0; (rig.r.e as unknown as { damagePlayer(n: number, x?: number): void }).damagePlayer(1, rig.p.x + 30); });
  // (at a flag 40 px from where he stands: nearer than any jump in place would show)
  ends('a respawn at a flag beside him', (rig) => {
    const e = rig.r.e as unknown as { checkpoint: { x: number; y: number }; respawnAtCheckpoint(why: string): void };
    e.checkpoint = { x: rig.p.x + 40, y: TOP };
    e.respawnAtCheckpoint('hurt');
  });
  // (the next climb: taken with left still held, its ledge on the left, he goes left at its top at a run, nothing held back)
  const next = onLedge({ P: [FLOOR, RIGHT, plank(4, VX - 600, VX + 80, TOP - 270)], V: [trunk(10, VX), trunk(11, VX + 100, TOP - 270, TOP)], ms: 100 });
  next.rig.r.stand(VX + 100, TOP);
  next.rig.input.triggerTouchUp();
  next.rig.input.triggerTouchClimb(-1);
  next.rig.run(2200);
  assert.ok(Math.abs(next.rig.p.y - (TOP - 270)) < 4 && next.rig.p.x < VX, `on the next ledge, run on left: ${Math.round(next.rig.p.x)}, ${Math.round(next.rig.p.y)}`);
});

/**
 * 3-7 as built, its climb at x 7,924 (the rope he lets down from the roof, the way back up after a fall; its ledge on the left, on the right
 * the gap the shimmy root crosses, a petal 214 px out and 94 over the top): the way on is along the root, and the petal is his from there. A child who goes for it straight off the
 * climb's top, sliding right and flicking up as he gets there, still takes it.
 */
for (const setting of SETTINGS) test(`3-7 ${setting}, the climb at x 7,924: a fresh push right and a flick at the top take the petal over the bare side, on touch`, () => {
  setDifficulty(setting);
  try {
    const rig = new TouchRig('3-7', 1, 844);
    const petal = (rig.r.e as unknown as { collectibles: Array<{ x: number; y: number; type: string; collected: boolean }> }).collectibles.find((c) => c.type === 'flower' && c.x > 7924 + 24 && c.x < 7924 + 340 && c.y < 850)!;
    const climb = rig.r.e.vines.find((v: Vine) => v.vineType === 'tree_climb' && Math.abs(v.x - 7924) < 2)!;
    assert.ok(petal && climb, 'the petal and the climb stand where they did');
    assert.equal(bareTop(climb, rig.r.e.platforms, rig.r.e.vines), 1, 'its right side is bare');
    // (the rope let down from the roof, as after its knot is loosened: until then it is off, and there is no climb)
    climb.off = false;
    rig.r.stand(climb.x, climb.bottomY);
    rig.clear();
    rig.runFrames(20);
    rig.push(stroke(1, [[0, 130, 320], [80, 130, 245]], false));
    let was = false, went = false;
    rig.run(7000, () => {
      if (was && !rig.p.climbing && !went) {
        went = true;
        rig.push([...stroke(1, [[0, 130, 245], [50, 190, 245]], false).slice(1), ...stroke(2, [[60, 700, 320], [120, 700, 230]]), ...stroke(3, [[330, 700, 320], [390, 700, 230]])]);
      }
      was = rig.p.climbing;
    });
    assert.ok(went, 'he got to the top');
    assert.ok(petal.collected, `the petal at ${Math.round(petal.x)}, ${Math.round(petal.y)} (he is at ${Math.round(rig.p.x)}, ${Math.round(rig.p.y)})`);
  } finally {
    setDifficulty('normal');
  }
});

test('a gamepad the same: the stick held left since before the top goes to the ledge and stands there; let go and pushed left in the air goes left', () => {
  const nav = globalThis.navigator as unknown as { getGamepads?: () => unknown[] };
  const was = Object.getOwnPropertyDescriptor(nav, 'getGamepads');
  const axes = [0, 0];
  Object.defineProperty(nav, 'getGamepads', { configurable: true, value: () => [{ axes, buttons: [] }] });
  try {
    const play = (again: boolean) => {
      axes[0] = axes[1] = 0;
      let on = false, off = 0;
      return run({ ...ONE, setting: 'normal', width: 844, x: VX + 120, begin: () => { axes[0] = -1; }, each: (rig) => {
        const c = rig.p.climbing;
        if (!on && rig.p.x < VX + 40) axes[1] = -1;
        if (c) on = true;
        if (on && !c && again) axes[0] = ++off === 1 ? 0 : -1;
      } });
    };
    const held = play(false);
    assert.deepEqual([held.on, held.vault], ['ledge', 1]);
    assert.equal(play(true).on, 'floor');
  } finally {
    if (was) Object.defineProperty(nav, 'getGamepads', was);
    else delete nav.getGamepads;
  }
});

test('a door ends it, a dead end too: nothing held back is carried in', () => {
  DIRECT_LEVELS[SPIRE_DOOR_TOY] = { id: SPIRE_DOOR_TOY, layouts: [{ normal: spireDoorLayout('normal'), easy: spireDoorLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(SPIRE_DOOR_TOY), () => {
      for (const dead of [false, true]) {
        const d = spireDoorSpec().doors!.find((q) => (q.to === null) === dead)!;
        const r = new RealPlay(SPIRE_DOOR_TOY, 1), e = r.e as unknown as { offTop: unknown; doorRun: unknown };
        r.stand(d.x, d.y);
        for (let i = 0; i < 10; i++) r.frame({ left: false });
        r.p.x = d.x;
        e.offTop = { bare: -1, held: true, n: 0, x: r.p.x, y: r.p.y };
        r.frame({ left: true, up: true });
        assert.ok(e.doorRun, `${dead ? 'the dead end' : 'the way through'}: he is in the door`);
        assert.equal(e.offTop, null, `${dead ? 'the dead end' : 'the way through'}: over`);
      }
    });
  } finally {
    delete DIRECT_LEVELS[SPIRE_DOOR_TOY];
  }
});
