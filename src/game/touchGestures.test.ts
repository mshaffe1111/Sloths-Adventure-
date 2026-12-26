import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TouchGestures, type GestureSink } from './touchGestures.ts';

/** a recording sink plus a scripted-finger helper (844 x 390 landscape phone) */
function rig() {
  const log: string[] = [];
  const sink: GestureSink = {
    move: (d) => log.push(`move:${d}`),
    duck: (on) => log.push(`duck:${on}`),
    jumpPress: () => log.push('jump'),
    jumpRelease: () => log.push('jumpUp'),
    punch: () => log.push('punch'),
    // (a jab thrown as a finger landed and taken back as it flicked off was never a punch: CT-17)
    punchCancel: () => void (log.includes('punch') && log.splice(log.lastIndexOf('punch'), 1)),
    kick: () => log.push('kick'),
    mega: () => log.push('mega'),
    feedback: () => {},
  };
  const g = new TouchGestures(sink, () => 844);
  let now = 1000;
  const api = {
    g,
    log,
    now: () => now,
    wait(ms: number) {
      now += ms;
      g.tick(now);
    },
    down(id: number, x: number, y: number) {
      g.down(id, x, y, now);
    },
    /** move a finger in steps over `ms` */
    drag(id: number, x0: number, y0: number, x1: number, y1: number, ms: number, steps = 8) {
      for (let i = 1; i <= steps; i++) {
        now += ms / steps;
        g.move(id, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, now);
        g.tick(now);
      }
    },
    up(id: number, x: number, y: number) {
      g.up(id, x, y, now);
    },
    has: (s: string) => log.includes(s),
    count: (s: string) => log.filter((l) => l === s).length,
  };
  return api;
}

test('steering on the left half runs and never attacks', () => {
  const t = rig();
  t.down(1, 200, 250);
  t.drag(1, 200, 250, 320, 252, 600);
  t.wait(800);
  t.drag(1, 320, 252, 120, 250, 700);
  t.up(1, 120, 250);
  assert.ok(t.has('move:right') && t.has('move:left'));
  assert.ok(!t.has('kick') && !t.has('punch') && !t.has('mega') && !t.has('jump'));
  assert.equal(t.log.filter((l) => l.startsWith('move:')).pop(), 'move:none');
});

test('steering with the RIGHT thumb is steering, not kicks (the old bug)', () => {
  const t = rig();
  t.down(1, 600, 250);
  t.drag(1, 600, 250, 760, 255, 700); // a steady slide right
  t.wait(900);
  t.drag(1, 760, 255, 560, 250, 900); // and back left
  t.up(1, 560, 250);
  assert.ok(t.has('move:right'), 'ran right');
  assert.ok(t.has('move:left'), 'ran left');
  assert.ok(!t.has('kick'), 'no kick');
  assert.ok(!t.has('punch'), 'no punch');
});

test('a quick, confident drag to start running on the right half does not kick if it keeps going', () => {
  const t = rig();
  t.down(1, 560, 250);
  t.drag(1, 560, 250, 640, 250, 260); // ~0.3 px/ms: brisk but not a flick
  t.drag(1, 640, 250, 760, 250, 500);
  t.up(1, 760, 250);
  assert.ok(!t.has('kick'));
  assert.ok(t.has('move:right'));
});

test('a real flick sideways on the right half is a kick', () => {
  const t = rig();
  t.down(1, 560, 250);
  t.drag(1, 560, 250, 640, 252, 70, 4);
  t.up(1, 640, 252);
  assert.equal(t.count('kick'), 1);
  assert.ok(!t.has('punch'));
});

test('a thumb flick that is quick out and quick off is a kick even at phone-realistic speed', () => {
  const t = rig();
  t.down(1, 600, 250);
  t.drag(1, 600, 250, 668, 250, 150, 5); // 68 px in 150 ms
  t.up(1, 668, 250);
  assert.equal(t.count('kick'), 1);
  // (the early drag starts a run on a clear sideways slide, Jump help on or off since CT-8; the flick's kick stops it: never left running)
  assert.equal(t.log.filter((l) => l.startsWith('move:')).pop() ?? 'move:none', 'move:none', 'not left running');
});

test('a short slow nudge is neither a kick nor a punch', () => {
  const t = rig();
  t.down(1, 600, 250);
  t.drag(1, 600, 250, 640, 250, 320, 8);
  t.up(1, 640, 250);
  assert.ok(!t.has('kick') && !t.has('punch'));
});

test('a flick up is a jump and releases on lift; a flick down ducks while held', () => {
  const t = rig();
  t.down(1, 600, 300);
  t.drag(1, 600, 300, 604, 240, 80, 4);
  t.up(1, 604, 240);
  assert.ok(t.has('jump') && t.has('jumpUp'));
  const u = rig();
  u.down(1, 600, 200);
  u.drag(1, 600, 200, 598, 270, 90, 4);
  assert.ok(u.has('duck:true'));
  u.up(1, 598, 270);
  assert.ok(u.has('duck:false'));
});

test('a clean tap punches once', () => {
  const t = rig();
  t.down(1, 650, 260);
  t.wait(90);
  t.up(1, 652, 261);
  assert.equal(t.count('punch'), 1);
});

test('a long press is a mega, once, and lifting afterwards does not also punch', () => {
  const t = rig();
  t.down(1, 650, 260);
  t.wait(300);
  t.wait(300);
  t.up(1, 650, 260);
  assert.equal(t.count('mega'), 1);
  assert.ok(!t.has('punch'));
});

test('re-planting the steering thumb right after lifting it does not punch', () => {
  const t = rig();
  t.down(1, 200, 250);
  t.drag(1, 200, 250, 300, 250, 400);
  t.up(1, 300, 250);
  t.wait(30); // lifted, and bouncing back down at once
  t.down(2, 220, 250);
  t.wait(70);
  t.up(2, 220, 250);
  assert.ok(!t.has('punch'), 'a quick re-plant is not a punch');
  // but a deliberate tap a moment later still punches
  t.wait(400);
  t.down(3, 650, 250);
  t.wait(80);
  t.up(3, 650, 250);
  assert.equal(t.count('punch'), 1);
});

test('two thumbs: steer with one, punch, kick and jump with the other', () => {
  const t = rig();
  t.down(1, 200, 250);
  t.drag(1, 200, 250, 300, 250, 300);
  t.wait(100);
  t.down(2, 650, 250);
  t.wait(80);
  t.up(2, 650, 250); // punch
  t.wait(300);
  t.down(3, 650, 250);
  t.drag(3, 650, 250, 730, 250, 70, 4); // kick
  t.up(3, 730, 250);
  t.wait(300);
  t.down(4, 650, 300);
  t.drag(4, 650, 300, 650, 240, 70, 4); // jump
  t.up(4, 650, 240);
  assert.equal(t.count('punch'), 1);
  assert.equal(t.count('kick'), 1);
  assert.equal(t.count('jump'), 1);
  assert.ok(t.has('move:right'));
  assert.ok(!t.log.includes('move:none'), 'steering never dropped while the other thumb worked');
});

test('a second finger planted on top of the steering thumb is ignored', () => {
  const t = rig();
  t.down(1, 200, 250);
  t.drag(1, 200, 250, 280, 250, 300);
  t.down(2, 250, 270); // knuckle / other finger of the same hand (36 px away: within palmPx since CT-15 made it 45)
  t.wait(60);
  t.up(2, 250, 270);
  assert.ok(!t.has('punch'));
});

test('steering hard sideways with a slightly drifting thumb does not duck', () => {
  const t = rig();
  t.down(1, 150, 220);
  t.drag(1, 150, 220, 300, 262, 600); // slides right and a little down
  t.up(1, 300, 262);
  assert.ok(!t.has('duck:true'));
  assert.ok(t.has('move:right'));
});

test('an undecided right-side finger that holds still then drags becomes steering', () => {
  const t = rig();
  t.down(1, 600, 250);
  t.wait(120);
  t.drag(1, 600, 250, 690, 250, 500);
  t.up(1, 690, 250);
  assert.ok(t.has('move:right'));
  assert.ok(!t.has('kick') && !t.has('punch'));
});

test('steering stays steady: no flapping at the dead-zone edge', () => {
  const t = rig();
  t.down(1, 200, 250);
  t.drag(1, 200, 250, 222, 250, 200);
  // jitter around the edge of the dead zone
  for (let i = 0; i < 20; i++) {
    t.wait(16);
    t.g.move(1, 214 + (i % 2) * 6, 250, t.now());
  }
  const flips = t.log.filter((l) => l.startsWith('move:')).length;
  assert.ok(flips <= 3, `direction changed ${flips} times`);
});

test('cancelling releases everything', () => {
  const t = rig();
  t.down(1, 200, 250);
  t.drag(1, 200, 250, 300, 190, 300);
  t.g.cancelAll();
  assert.equal(t.log[t.log.length - 1], 'jumpUp');
  assert.ok(t.has('move:none') && t.has('duck:false'));
});

test('a running thumb that rolls down the glass keeps running instead of ducking to a halt', () => {
  const t = rig();
  t.down(1, 150, 220);
  t.drag(1, 150, 220, 240, 220, 300); // running right
  t.drag(1, 240, 220, 250, 275, 400); // the thumb rolls ~55 px down while still pushed right
  assert.ok(t.has('move:right'));
  assert.ok(!t.has('duck:true'));
  t.up(1, 250, 275);
});

test('a thumb that slides straight down from standstill ducks, and easing back up lets go', () => {
  const t = rig();
  t.down(1, 150, 220);
  t.drag(1, 150, 220, 150, 275, 400);
  assert.ok(t.has('duck:true'));
  t.drag(1, 150, 275, 150, 240, 300); // eased back up
  assert.equal(t.log[t.log.length - 1], 'duck:false');
  t.up(1, 150, 240);
});

test('mashing taps on the left half punches every time (a tap is never a "re-plant" of the tap before it)', () => {
  for (const gap of [60, 120, 180, 250]) {
    const t = rig();
    for (let i = 0; i < 8; i++) {
      t.down(i + 1, 200, 250);
      t.wait(70);
      t.up(i + 1, 200, 250);
      t.wait(gap);
    }
    assert.equal(t.count('punch'), 8, `gap ${gap}ms`);
  }
});

test('the thumb bouncing straight back onto the glass after really steering is not a punch', () => {
  const t = rig();
  t.down(1, 200, 250);
  t.drag(1, 200, 250, 290, 250, 450);
  t.up(1, 290, 250);
  t.wait(30);
  t.down(2, 290, 250);
  t.wait(60);
  t.up(2, 290, 250);
  assert.equal(t.count('punch'), 0);
});

// ---- the touch-input fixes (feel-01, 03, 05) ----

function rigEnv(env: { megaReady?: () => boolean } = {}) {
  const log: string[] = [];
  const sink: GestureSink = {
    move: (d) => log.push(`move:${d}`),
    duck: (on) => log.push(`duck:${on}`),
    jumpPress: () => log.push('jump'),
    jumpRelease: () => log.push('jumpUp'),
    punch: () => log.push('punch'),
    // (a jab thrown as a finger landed and taken back as it flicked off was never a punch: CT-17)
    punchCancel: () => void (log.includes('punch') && log.splice(log.lastIndexOf('punch'), 1)),
    kick: () => log.push('kick'),
    mega: () => log.push('mega'),
    feedback: (k) => log.push(`fb:${k}`),
  };
  const g = new TouchGestures(sink, () => 844, { assist: () => false, air: () => false, ...env });
  let now = 1000;
  return {
    log,
    wait(ms: number) {
      now += ms;
      g.tick(now);
    },
    down(id: number, x: number, y: number) {
      g.down(id, x, y, now);
    },
    drag(id: number, x0: number, y0: number, x1: number, y1: number, ms: number, steps = 8) {
      for (let i = 1; i <= steps; i++) {
        now += ms / steps;
        g.move(id, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, now);
        g.tick(now);
      }
    },
    up(id: number, x: number, y: number) {
      g.up(id, x, y, now);
    },
  };
}

test('a thumb that rests on the right half (mega) can still steer afterwards', () => {
  const t = rigEnv();
  t.down(1, 600, 250);
  t.wait(700);
  assert.ok(t.log.includes('mega'));
  t.drag(1, 600, 250, 720, 250, 400);
  assert.ok(t.log.includes('move:right'), 'the thumb that threw the mega should steer once it slides');
  t.up(1, 720, 250);
  assert.equal(t.log.filter((l) => l === 'mega').length, 1, 'only one mega');
  assert.ok(!t.log.includes('punch'), 'lifting after a hold is not a punch');
});

test('a resting thumb throws one mega, not one every tick', () => {
  const t = rigEnv();
  t.down(1, 600, 250);
  t.wait(2000);
  t.up(1, 600, 250);
  assert.equal(t.log.filter((l) => l === 'mega').length, 1);
});

test('a quick flick on the LEFT half is a kick, not a stutter', () => {
  for (const [x1, dir] of [[390, 'right'], [210, 'left']] as const) {
    const t = rigEnv();
    t.down(1, 300, 250);
    t.drag(1, 300, 250, x1, 250, 90);
    t.up(1, x1, 250);
    assert.ok(t.log.includes('kick'), `left-half flick ${dir} kicks`);
    assert.equal(t.log.at(-1) === 'kick' || t.log.includes('move:none'), true);
  }
});

test('a nudge on the left half (a short, brisk slide, not a flick) still just steers', () => {
  const t = rigEnv();
  t.down(1, 300, 250);
  t.drag(1, 300, 250, 350, 250, 200);
  t.up(1, 350, 250);
  assert.ok(!t.log.includes('kick'));
  assert.ok(t.log.includes('move:right'));
});

test('slow steering on the left half never kicks', () => {
  const t = rigEnv();
  t.down(1, 300, 250);
  t.drag(1, 300, 250, 420, 250, 900);
  t.up(1, 420, 250);
  assert.ok(!t.log.includes('kick'));
});

test('while mega is cooling down a held thumb waits, then goes off the moment it is ready', () => {
  let ready = false;
  const t = rigEnv({ megaReady: () => ready });
  t.down(1, 600, 250);
  t.wait(700);
  assert.ok(!t.log.includes('mega') && !t.log.includes('fb:mega'), 'nothing announced while cooling down');
  ready = true;
  t.wait(40);
  assert.equal(t.log.filter((l) => l === 'mega').length, 1);
  t.up(1, 600, 250);
});

test('run up, let go, and tap a moment later: that tap punches (the re-plant rule used to eat it)', () => {
  const t = rig();
  t.down(1, 200, 250);
  t.drag(1, 200, 250, 300, 250, 400);
  t.up(1, 300, 250);
  t.wait(120);
  t.down(2, 300, 250);
  t.wait(70);
  t.up(2, 300, 250);
  assert.equal(t.count('punch'), 1);
});

test('a quick tap that slides a little sideways still punches', () => {
  const t = rig();
  t.down(1, 200, 250);
  t.drag(1, 200, 250, 222, 252, 120); // 22 px in 120 ms: the run starts, a step
  t.up(1, 222, 252);
  assert.equal(t.count('punch'), 1);
  // a real run that stops is not a punch
  t.wait(500);
  t.down(1, 200, 250);
  t.drag(1, 200, 250, 290, 250, 400);
  t.up(1, 290, 250);
  assert.equal(t.count('punch'), 1);
});

test("a steering thumb's swipe down and across as it turns does not duck; a slide straight down still does (Cheddarbob, one finger)", () => {
  // his fingers, replayed through these rules: running right, then a sweep left and down (138 px left, 115 down in 200 ms)
  const t = rig();
  t.down(1, 330, 190);
  t.drag(1, 330, 190, 380, 195, 250);
  assert.ok(t.has('move:right'));
  t.drag(1, 380, 195, 242, 310, 200, 12);
  t.drag(1, 242, 310, 238, 330, 120, 4);
  assert.ok(t.has('move:left'));
  assert.ok(!t.has('duck:true'), t.log.join(' '));
  t.up(1, 238, 330);
  // and the lift says nothing about ducking: it never ducked (a "duck off" on every lift was most of the log's 279 "toggles")
  assert.ok(!t.has('duck:false'), t.log.join(' '));
  // a thumb pulled straight down while running ducks
  const r = rig();
  r.down(1, 150, 200);
  r.drag(1, 150, 200, 230, 200, 300);
  r.drag(1, 230, 200, 234, 275, 250);
  assert.ok(r.has('duck:true'), r.log.join(' '));
  r.up(1, 234, 275);
  assert.equal(r.log[r.log.length - 1], 'duck:false');
});

test('out of a duck, a thumb wobbling about the line does not flicker him up and down', () => {
  const t = rig();
  t.down(1, 150, 200);
  t.drag(1, 150, 200, 150, 255, 300);
  assert.equal(t.count('duck:true'), 1);
  t.drag(1, 150, 255, 150, 222, 200); // eased back up: he stands
  assert.equal(t.log[t.log.length - 1], 'duck:false');
  // small slides about where he stood up: never a duck again
  for (let i = 0; i < 10; i++) t.drag(1, 150, i % 2 ? 245 : 222, 150, i % 2 ? 222 : 245, 120, 4);
  assert.equal(t.count('duck:true'), 1, t.log.join(' '));
  // a real slide down from there ducks again
  t.drag(1, 150, 222, 150, 275, 250);
  assert.equal(t.count('duck:true'), 2);
  t.up(1, 150, 275);
});

test('ONE THUMB FLICKS, THE OTHER LANDS AND PUSHES BEFORE THE FIRST HAS LIFTED: the push always runs him (8-2, 12-25: he stood still for minutes; lost about once in 45 before 0.10.25, DIRECT-65)', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 1500; k++) {
    let held = 'none', air = false, now = 0; const no = () => {}, d = rnd() < 0.5 ? 1 : -1, ev: Array<[number, 'down' | 'move' | 'up', number, number, number]> = [], gap = () => 15 + rnd() * 70;
    const g = new TouchGestures({ move: (m) => { held = m; }, duck: no, jumpPress: () => { air = true; }, jumpRelease: no, punch: no, punchCancel: no, kick: no, mega: no, feedback: no }, () => 844, { steerHand: () => 'left', assist: () => true, air: () => air, megaReady: () => true, refined: () => true, kickNear: () => false } as ConstructorParameters<typeof TouchGestures>[2]);
    let t = 10; ev.push([t, 'down', 2, 658, 320]); t += gap(); ev.push([t, 'move', 2, 658, 296]); t += gap(); ev.push([t, 'move', 2, 658, 264], [t + 80 + rnd() * 200, 'up', 2, 658, 264]);
    let a = t + rnd() * 260; ev.push([a, 'down', 1, 203, 320]); a += gap(); ev.push([a, 'move', 1, 203 + 25 * d, 320]); a += gap(); ev.push([a, 'move', 1, 203 + 50 * d, 320]);
    ev.sort((p, q) => p[0] - q[0]);
    const end = ev[ev.length - 1][0] + 900; let i = 0, tick = rnd() * 33;
    while (now < end) { if (i < ev.length && ev[i][0] <= tick) { const [at, what, id, x, y] = ev[i++]; now = at; g[what](id, x, y, now); } else { now = tick; g.tick(now); tick += 12 + rnd() * 45; } }
    assert.equal(held, d > 0 ? 'right' : 'left', `round ${k}: ${ev.map((q) => `${Math.round(q[0])} ${q[1]} ${q[2]}`).join(', ')}`);
  }
});
