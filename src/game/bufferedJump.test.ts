/**
 * AUDIT A-04 (2026-11-11): the engine has TWO ground-jump paths and only one got the later fixes.
 *   engine.ts ~2241 (a press on the ground):   p.vy = -PHYS.jumpV * drowsyJump(this.drowsy) * this.dragJump
 *   engine.ts ~2471 (a press just before landing, "Jump Buffering"):   p.vy = -PHYS.jumpV
 * The buffered path ignores World 5's webs (WEB_JUMP), World 3's spore clouds (drowsyJump) and every later jump modifier; it also
 * skips the landing step below it, so a crumbling platform landed on with a buffered press never starts to crumble.
 *
 * Proves, in the real engine inside a web: the same jump is weaker pressed on the ground than pressed 2 frames before landing.
 * Fixed looks like: one take-off function used by both paths (same vy for the same place and state), and the landing effects
 * (crumble timer, bounce) run before a buffered jump leaves.
 *
 * Run: npx tsx --test src/game/bufferedJump.test.ts
 */
import { makeEngine, standOn, step, type Eng } from './engineCoreHarness.ts';
import { zoneDrag, inZone } from './zones.ts';
import { PHYS } from './physics.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

/** a solid platform whose top is inside a web, and an x on it inside that web */
function spotIn(zones: any[], platforms: any[]) {
  for (const z of zones.filter((q) => q.kind === 'web')) {
    for (const pl of platforms) {
      if (pl.type !== 'solid' || pl.width < 80) continue;
      for (let x = pl.x + 30; x < pl.x + pl.width - 30; x += 10) {
        if (inZone(z, x, pl.y - 30) && zoneDrag(zones, x, pl.y - 30, 0).jump < 1) return { pl, x, k: zoneDrag(zones, x, pl.y - 30, 0).jump };
      }
    }
  }
  return null;
}
/** the stage it is played on: the first ordinary one with a web over a solid floor; with none (12-22: the old generated 5-6 held the last such webs, and
 *  its new hand-made level has none), an ordinary stage with the engine's own web zone laid over its widest floor. The rule is the zone's, not a stage's */
const WEB_STAGE = generateAllLevels().filter((l) => /^\d+-\d+$/.test(l.id) && l.objectiveType !== 'boss_lair' && !l.secret).find((l) => { const st = generateStage(l); return !!spotIn(st.zones ?? [], st.platforms); })?.id;
const STAGE = WEB_STAGE ?? '2-1';
function webSpot(e: Eng) {
  if (!WEB_STAGE) {
    const pl = e.platforms.filter((q: any) => q.type === 'solid' && q.width < 1200).sort((a: any, b: any) => b.width - a.width)[0];
    e.currentStage.zones = [{ kind: 'web', x0: pl.x, x1: pl.x + pl.width, top: pl.y - 120, bottom: pl.y + 40, baseY: pl.y, dir: 1, period: 1, warn: 0, active: 1, offset: 0, force: 0 }];
  }
  const spot = spotIn(e.currentStage.zones, e.platforms);
  if (!spot) throw new Error(`${STAGE} has no platform inside a web`);
  return spot;
}

test('A-04 a jump pressed just before landing in a web is the same jump as one pressed standing in it', () => {
  // pressed standing on the ground
  const a = makeEngine(STAGE);
  const sa = webSpot(a.e);
  standOn(a.e, sa.pl, sa.x);
  step(a.e, 3);
  a.input.state.jumpPressed = true;
  a.input.state.jumpHeld = true;
  let vyGround = 0;
  for (let i = 0; i < 3 && vyGround === 0; i++) {
    step(a.e, 1);
    if (!a.e.player.grounded && a.e.player.vy < 0) vyGround = a.e.player.vy;
  }

  // pressed in the air just above the same spot, with no second jump left: the press is buffered and fires as he lands
  const b = makeEngine(STAGE);
  const sb = webSpot(b.e);
  standOn(b.e, sb.pl, sb.x);
  step(b.e, 3);
  Object.assign(b.e.player, { y: sb.pl.y - 6, vy: 120, grounded: false, jumpsLeft: 0 });
  b.e.coyoteTimer = 0;
  b.input.state.jumpPressed = true;
  b.input.state.jumpHeld = true;
  let vyBuffered = 0;
  for (let i = 0; i < 6 && vyBuffered === 0; i++) {
    step(b.e, 1);
    if (b.e.player.vy < -200) vyBuffered = b.e.player.vy;
  }

  assert.ok(vyGround < 0 && vyBuffered < 0, `both jumps left the ground (ground ${vyGround}, buffered ${vyBuffered})`);
  // (one frame of gravity may separate the two readings: allow it)
  assert.ok(
    Math.abs(vyGround - vyBuffered) < PHYS.gravUp / 30 + 1,
    `in a web (jump x${sa.k}): pressed on the ground he leaves at ${Math.round(vyGround)} px/s, pressed just before landing at ${Math.round(vyBuffered)} px/s (the full ${-PHYS.jumpV})`,
  );
});

test('A-04b a crumbling platform landed on with a buffered jump still starts to crumble', () => {
  const { e, input } = makeEngine('10-2');
  const frag = e.platforms.find((p: any) => p.type === 'fragile')!;
  // five landings in a row, each with the jump pressed just before his feet touch
  for (let n = 0; n < 5; n++) {
    Object.assign(e.player, { x: frag.x + frag.width / 2, y: frag.y - 6, vx: 0, vy: 120, grounded: false, jumpsLeft: 0, climbing: false });
    e.coyoteTimer = 0;
    input.state.jumpPressed = true;
    step(e, 3);
    input.state.jumpPressed = false;
  }
  assert.notEqual(frag.fragileTimer, undefined, 'five buffered landings on a crumbling platform never started its crumble timer');
});

test('A-04c a jump buffered into a spore cloud is judged drowsy at its take-off, like one pressed standing in it', () => {
  // the fog decides at the take-off ("awake when he leaves the ground means the whole flight is awake"): a buffered jump leaves on the
  // landing frame, so it must be judged there, not keep the flag of the flight that brought him down
  const { e, input } = makeEngine('1-2');
  const pl = e.platforms.find((q: any) => q.type === 'solid' && q.width >= 200)!;
  const x = pl.x + pl.width / 2;
  // a cloud that is always puffing, over this platform only
  e.currentStage.zones = [{ kind: 'spore', x0: pl.x, x1: pl.x + pl.width, top: pl.y - 400, bottom: pl.y + 10, baseY: pl.y, dir: 1, period: 10, warn: 0, active: 10, offset: 0, force: 0 }];
  standOn(e, pl, x);
  step(e, 2);
  assert.ok(e.drowsy > 0, 'the test cloud makes him drowsy');
  // he comes down into it from a flight that left awake, with a press buffered just before his feet touch
  Object.assign(e.player, { y: pl.y - 6, vy: 120, grounded: false, jumpsLeft: 0 });
  e.coyoteTimer = 0;
  e.flightClear = true;
  input.state.jumpPressed = true;
  input.state.jumpHeld = true;
  let left = false;
  for (let i = 0; i < 6 && !left; i++) {
    step(e, 1);
    left = e.player.vy < -200;
  }
  assert.ok(left, 'the buffered jump left');
  assert.equal(e.flightClear, false, 'a jump buffered into a spore cloud kept the earlier flight\'s "awake" flag, so its second jump is not slowed');
});
