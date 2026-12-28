/**
 * THE STEERING HAND'S THUMB IS NEVER DEAD (touchGestures.ts takesOver; found by DIRECT-63, 2026-12-24, in every level). A right thumb that rested a quarter second and then slid up
 * had become the steering one; the left thumb put down after it only punched, for as long as it stayed on the glass. And all that must read as it did before. Every order is
 * played with both hands (Steer with: Left and Right, the glass mirrored) on a small phone, an upright one and one held sideways.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TouchGestures, TUNING, type GestureEnv, type GestureSink } from './touchGestures.ts';
import { TouchRig, stroke } from './touchRig.ts';

interface World { help?: false; air?: boolean; vine?: boolean; swing?: boolean; near?: boolean }
/** `flip`: the same fingers on the other hand, the glass mirrored */
function rig(o: { flip?: boolean; w?: number; world?: World } = {}) {
  const W = o.w ?? 400, X = (x: number) => (o.flip ? W - x : x), log: string[] = [], world = o.world ?? {};
  const say = (d: 'left' | 'right' | 'none') => (o.flip && d !== 'none' ? (d === 'left' ? 'right' : 'left') : d);
  const sink: GestureSink = {
    move: (d) => log.push(`move:${say(d)}`), duck: (on) => log.push(`duck:${on}`), jumpPress: () => log.push('jump'), jumpRelease: () => log.push('jumpUp'), punch: () => log.push('punch'),
    punchCancel: () => log.splice(log.lastIndexOf('punch'), 1), kick: () => log.push('kick'), mega: () => log.push('mega'), climb: (d) => log.push(`climb:${d}`), feedback: () => {},
  };
  const env: GestureEnv = { assist: () => world.help !== false, air: () => !!world.air, refined: () => true, kickNear: () => !!world.near, onVine: () => !!world.vine, onSwing: () => !!world.swing, steerHand: () => (o.flip ? 'right' : 'left') };
  const g = new TouchGestures(sink, () => W, env); let now = 1000;
  const t = {
    log, world, w: W, R: W - 80,
    wait(ms: number) { for (let k = 0; k < ms; k += 16) { now += 16; g.tick(now); } },
    down: (id: number, x: number, y: number) => g.down(id, X(x), y, now), up: (id: number, x: number, y: number) => g.up(id, X(x), y, now),
    drag(id: number, x0: number, y0: number, x1: number, y1: number, ms: number) { const n = Math.max(1, Math.round(ms / 16)); for (let i = 1; i <= n; i++) { now += 16; g.move(id, X(x0 + ((x1 - x0) * i) / n), y0 + ((y1 - y0) * i) / n, now); g.tick(now); } },
    dir: () => log.filter((l) => l.startsWith('move:')).pop()?.slice(5) ?? 'none', count: (s: string) => log.filter((l) => l === s).length, said: () => log.join(' '),
    /** the right thumb rests, then slides up: the steering is its own now */
    rests(ms = 400) { t.down(1, t.R, 450); t.wait(ms); t.drag(1, t.R, 450, t.R, 380, 200); },
    /** it runs him right with a thumb on the right half */
    runs() { t.down(1, t.R - 30, 450); t.drag(1, t.R - 30, 450, t.R + 10, 450, 120); assert.equal(t.dir(), 'right'); },
  };
  return t;
}
type Rig = ReturnType<typeof rig>;
/** (jump help off, as the game has it unless chosen, and on) */
const everywhere = (play: (t: Rig, say: string) => void, world: () => World = () => ({})) => { for (const help of [false, undefined] as const) for (const flip of [false, true]) for (const w of [320, 400, 844]) { const q = world(), t = rig({ flip, w, world: 'help' in q ? q : { ...q, help } }); play(t, `${flip ? 'left-handed' : 'right-handed'}, ${w} px, help ${help ?? true}`); } };

test('a thumb that rested on the punching side and then slid up does not leave the steering thumb dead: slow or quick, at once or later, and it runs on when the other lifts', () => {
  for (const rest of [220, 250, 400, 900]) for (const later of [0, 100, 600]) for (const ms of [16, 160, 500]) everywhere((t, say) => {
    t.rests(rest); t.wait(later);
    t.down(2, 60, 500); t.drag(2, 60, 500, 110, 500, ms); t.wait(300);
    assert.equal(t.dir(), 'right', `${say}, rested ${rest}, ${later} later, in ${ms}: ${t.said()}`);
    t.up(1, t.R, 380); t.wait(60); assert.equal(t.dir(), 'right', `${say}: the other lifts, and he runs on`);
    t.drag(2, 110, 500, 50, 500, 160); assert.equal(t.dir(), 'left', `${say}: and turns`);
    t.up(2, 50, 500); assert.equal(t.dir(), 'none');
  });
});
test('a push that comes in jerks (a thumb that sticks and slips, a phone that stutters) is a push all the same', () => {
  for (const [step, gap] of [[6, 96], [6, 128], [4, 96], [10, 144], [3, 64]]) everywhere((t, say) => {
    t.rests(); t.down(2, 60, 500); let x = 60; for (; x < 112; x += step) { t.wait(gap - 16); t.drag(2, x, 500, x + step, 500, 16); }
    assert.equal(t.dir(), 'right', `${say}, ${step} px every ${gap} ms: ${t.said()}`);
  });
});
test('while the other thumb runs him, the steering hand has the last word all the same; the thumb that ran him is the punching one from there: it flicks a jump, and lifting it punches nothing and throws no mega', () => {
  everywhere((t, say) => {
    t.runs(); t.down(2, 130, 500); t.wait(200); t.drag(2, 130, 500, 80, 500, 200);
    assert.equal(t.dir(), 'left', `${say}: ${t.said()}`);
    const punches = t.count('punch'), jumps = t.count('jump'); t.wait(900); assert.equal(t.count('mega'), 0, say);
    t.drag(1, t.R + 10, 450, t.R + 10, 390, 60); assert.equal(t.count('jump'), jumps + 1, `${say}: ${t.said()}`); assert.equal(t.dir(), 'left');
    t.up(1, t.R + 10, 390); assert.equal(t.count('punch'), punches); assert.equal(t.dir(), 'left');
  });
});
test('a jump the other thumb holds is held on when the steering hand takes over, and let go when it lifts', () => {
  everywhere((t, say) => {
    t.rests(); const held = () => t.count('jump') - t.count('jumpUp'); assert.equal(held(), 1, `${say}: ${t.said()}`);
    t.down(2, 60, 500); t.drag(2, 60, 500, 110, 500, 300); assert.equal(t.dir(), 'right'); assert.equal(held(), 1, `${say}: ${t.said()}`);
    t.up(1, t.R, 380); assert.equal(held(), 0);
  });
});
test('what worked still does: beside a thumb that runs him from the other half, a tap is a punch, a flick a jump, a flick near somebody a kick, a held thumb a mega, and none of them turns him round', () => {
  const beside = (play: (t: Rig) => void, want: string, world?: () => World) => everywhere((t, say) => { t.runs(); const n = t.count(want); play(t); t.wait(400); assert.equal(t.count(want), n + 1, `${say}, ${want}: ${t.said()}`); assert.equal(t.dir(), 'right', `${say}, ${want}: ${t.said()}`); assert.equal(t.count('move:left') + t.count('move:none'), 0, `${say}, ${want}: ${t.said()}`); }, world);
  beside((t) => { t.down(2, 100, 500); t.wait(90); t.up(2, 100, 500); }, 'punch');
  beside((t) => { t.down(2, 100, 500); t.drag(2, 100, 500, 100, 420, 64); t.up(2, 100, 420); }, 'jump');
  beside((t) => { t.down(2, 120, 500); t.drag(2, 120, 500, 60, 500, 64); t.up(2, 60, 500); }, 'kick', () => ({ near: true }));
  beside((t) => { t.down(2, 100, 500); t.wait(700); t.up(2, 100, 500); }, 'mega');
  // (a flick up that bends over and stays on the glass, as Matt's left thumb does: the arc is the flick's)
  beside((t) => { t.down(2, 140, 520); t.drag(2, 140, 520, 80, 420, 80); t.drag(2, 80, 420, 30, 400, 96); t.wait(300); }, 'jump');
});
test('a stroke up that bends over is no push sideways, slow or quick, jump help on or off, lifted or held: he runs on the way he ran', () => {
  let n = 0;
  for (const help of [undefined, false] as const) for (const ms of [60, 120, 200, 300, 500]) for (const [over, bend] of [[30, 30], [30, 50], [0, 60], [40, 20]]) everywhere((t, say) => {
    t.runs(); t.down(2, 140, 520); t.drag(2, 140, 520, 140 - over, 430, ms); t.drag(2, 140 - over, 430, 140 - over - bend, 420, ms); t.wait(500); n++;
    assert.equal(t.dir(), 'right', `${say}, help ${help ?? true}, ${ms} ms, ${over} over, bends ${bend}: ${t.said()}`);
    t.up(2, 140 - over - bend, 420); assert.equal(t.dir(), 'right');
  }, () => ({ help }));
  assert.equal(n, 480);
});
test('and on a vine: the thumb that climbs him climbs on; the other one\'s quick flick sideways off a swing is still the leap', () => {
  everywhere((t, say) => {
    t.down(1, t.R, 450); t.drag(1, t.R, 450, t.R, 390, 300); assert.ok(t.said().endsWith('climb:-1'), `${say}: ${t.said()}`);
    t.down(2, 60, 500); t.drag(2, 60, 500, 120, 500, 400); assert.ok(!t.log.includes('climb:0') && t.dir() === 'none', `${say}: ${t.said()}`);
  }, () => ({ vine: true }));
  everywhere((t, say) => {
    t.down(1, t.R - 30, 450); t.drag(1, t.R - 30, 450, t.R + 10, 450, 200); const n = t.count('jump');
    t.down(2, 60, 500); t.drag(2, 60, 500, 130, 500, 64); assert.equal(t.count('jump'), n + 1, `${say}: ${t.said()}`);
  }, () => ({ vine: true, swing: true }));
});
test('a gripping hand that creeps is no push: it takes nothing over, and no thumb after it is dead (Sasa\'s, 25 s at the glass\'s edge)', () => {
  everywhere((t, say) => {
    t.runs(); t.down(2, 40, 300); t.drag(2, 40, 300, 60, 300, 6000); t.wait(200); assert.equal(t.dir(), 'right', `${say}: ${t.said()}`);
    t.up(1, t.R + 10, 450); assert.equal(t.dir(), 'none', `${say}: ${t.said()}`);
  });
  assert.ok(TUNING.takePx >= TUNING.moveDead * 0.99 && TUNING.takeFromPx > TUNING.takePx);
});

// ── the hand that holds the phone (TUNING.gripPx) ──
test('a finger that rests at the glass\'s edge counts as not there: a thumb on either half runs him, turns him, flicks a jump, taps a punch, as if it were alone', () => {
  for (const x of [5, 16, 30]) for (const far of [false, true]) everywhere((t, say0) => {
    const gx = far ? t.w - x : x, say = `${say0}, a grip at ${gx}`;
    for (const from of [100, t.R - 40]) {
      const n = `${say}, thumb from ${from}`; t.down(9, gx, 300); t.wait(900); assert.equal(t.count('jump'), t.count('jumpUp')); const jumps = t.count('jump'), punches = t.count('punch');
      t.down(1, from, 500); t.drag(1, from, 500, from + 40, 500, 100); assert.equal(t.dir(), 'right', `${n}: ${t.said()}`);
      t.drag(1, from + 40, 500, from - 30, 500, 160); assert.equal(t.dir(), 'left', n); t.up(1, from - 30, 500); assert.equal(t.dir(), 'none', n);
      t.wait(200); t.down(2, from, 500); t.drag(2, from, 500, from, 430, 64); t.up(2, from, 430); assert.equal(t.count('jump'), jumps + 1, `${n}: ${t.said()}`);
      t.wait(300); t.down(3, from, 500); t.wait(80); t.up(3, from, 500); assert.equal(t.count('punch'), punches + 1, `${n}: ${t.said()}`);
      t.up(9, gx, 300); t.wait(300); assert.equal(t.dir(), 'none');
    }
  });
});
test('and it is a thumb again as soon as it pushes: it steers as it did, over a thumb of the other half too; creeping it stays the hand\'s', () => {
  everywhere((t, say) => {
    t.down(1, 20, 500); t.wait(900); t.down(2, t.R, 450); t.wait(80); t.up(2, t.R, 450);
    t.drag(1, 20, 500, 60, 500, 100); assert.equal(t.dir(), 'right', `${say}: ${t.said()}`); t.up(1, 60, 500); assert.equal(t.dir(), 'none');
    // (the other half's thumb runs him meanwhile)
    t.wait(300); t.down(1, 20, 500); t.wait(900); t.down(2, t.R - 40, 450); t.drag(2, t.R - 40, 450, t.R, 450, 120); assert.equal(t.dir(), 'right');
    t.drag(1, 20, 500, 31, 512, 3000); assert.equal(t.dir(), 'right', `${say}: creeps ${t.said()}`);
    t.drag(1, 31, 512, 90, 512, 100); t.drag(1, 90, 512, 40, 512, 120); assert.equal(t.dir(), 'left', `${say}: ${t.said()}`);
  });
});
test('two fingers on one half: the one that pushes beats the one that only rests, whichever half, and the one that rested pushes later as well', () => {
  everywhere((t, say) => {
    for (const x of [90, t.R]) {
      t.down(1, x, 400); t.drag(1, x, 400, x, 340, 400); t.wait(500); t.down(2, x - 30, 520); t.wait(150); t.drag(2, x - 30, 520, x - 80, 520, 300); assert.equal(t.dir(), 'left', `${say}, at ${x}: ${t.said()}`);
      t.up(2, x - 80, 520); t.wait(300); assert.equal(t.dir(), 'none'); t.drag(1, x, 340, x + 50, 340, 200); assert.equal(t.dir(), 'right', `${say}, at ${x}: ${t.said()}`); t.up(1, x + 50, 340); t.wait(400);
    }
  });
});
test('a jump held by a thumb that rests goes on while another steers, and ends as it lifts', () => {
  for (const x of [20, 90]) everywhere((t, say) => {
    t.down(1, x, 450); t.drag(1, x, 450, x, 380, 100); t.wait(600); const held = () => t.count('jump') - t.count('jumpUp'); assert.equal(held(), 1, `${say}: ${t.said()}`);
    t.down(2, 130, 520); t.wait(200); t.drag(2, 130, 520, 170, 520, 200); assert.equal(t.dir(), 'right', `${say}: ${t.said()}`); assert.equal(held(), 1, `${say}: ${t.said()}`);
    t.up(1, x, 380); assert.equal(held(), 0, `${say}: ${t.said()}`); assert.equal(t.dir(), 'right');
  });
});
test('the other half\'s thumb steers and lifts while a finger of the steering hand is down: the next taps and flicks on the other half are punches and jumps', () => {
  everywhere((t, say) => {
    t.runs(); t.down(2, 100, 500); t.wait(200); t.up(1, t.R + 10, 450); t.wait(60); const p = t.count('punch'), j = t.count('jump');
    t.down(3, t.R, 460); t.wait(90); t.up(3, t.R, 460); assert.equal(t.count('punch'), p + 1, `${say}: ${t.said()}`);
    t.wait(100); t.down(4, t.R, 460); t.drag(4, t.R, 460, t.R, 390, 64); t.up(4, t.R, 390); assert.equal(t.count('jump'), j + 1, `${say}: ${t.said()}`);
    t.drag(2, 100, 500, 140, 500, 100); assert.equal(t.dir(), 'right', `${say}: ${t.said()}`);
  });
});
test('two fingers of the hand that holds the phone: no mega comes from them', () => {
  everywhere((t, say) => { t.down(8, 14, 300); t.wait(700); t.down(9, 22, 420); t.wait(1500); assert.equal(t.count('mega'), 0, `${say}: ${t.said()}`); });
});
test('beside a thumb that runs him a flick up is a jump, held or lifted, quick or as slow as the steering thumb may flick, in the few steps a busy phone reports; a slow slide is none with jump help off', () => {
  everywhere((t, say) => {
    for (const [ms, steps] of [[48, 3], [96, 3], [192, 3], [192, 4], [176, 11], [240, 5]]) for (const over of [0, 25]) for (const hold of [true, false]) {
      t.runs(); t.down(2, 100, 500); const j = t.count('jump'); for (let i = 1; i <= steps; i++) { t.wait(ms / steps - 16); t.drag(2, 100 + (over * (i - 1)) / steps, 500 - (90 * (i - 1)) / steps, 100 + (over * i) / steps, 500 - (90 * i) / steps, 16); }
      if (hold) t.wait(300); t.up(2, 100 + over, 410); assert.equal(t.count('jump'), j + 1, `${say}: 90 px in ${ms} ms, ${steps} steps, ${over} over, ${hold ? 'held' : 'lifted'}: ${t.said()}`); assert.equal(t.dir(), 'right'); t.up(1, t.R + 10, 450); t.wait(200);
    }
  });
  everywhere((t, say) => { t.runs(); const j = t.count('jump'); t.down(2, 100, 500); t.drag(2, 100, 500, 100, 440, 900); t.up(2, 100, 440); assert.equal(t.count('jump'), j, `${say}: ${t.said()}`); }, () => ({ help: false }));
});
test('a thumb of the other half that flicked up and stays runs him once the steering one has lifted; one that rested there first flicks its jump beside a thumb that landed later', () => {
  everywhere((t, say) => {
    t.runs(); t.up(1, t.R + 10, 450); t.wait(200);
    t.down(1, 90, 640); t.down(2, t.R, 660); t.drag(2, t.R, 660, t.R, 600, 350); t.drag(1, 90, 640, 150, 640, 200); assert.equal(t.dir(), 'right', say); t.up(1, 150, 640); t.wait(700);
    t.drag(2, t.R, 600, t.R - 70, 600, 280); assert.equal(t.dir(), 'left', `${say}: ${t.said()}`); t.up(2, t.R - 70, 600); t.wait(300);
    t.down(2, t.R, 640); t.wait(400); t.down(1, 90, 640); t.drag(1, 90, 640, 140, 640, 160); t.wait(100); const j = t.count('jump'); t.drag(2, t.R, 640, t.R, 560, 96); t.wait(300);
    assert.equal(t.count('jump'), j + 1, `${say}: ${t.said()}`); assert.equal(t.dir(), 'right');
  });
});
test('beside the hand that holds the phone a quick flick well over still jumps, as slanted as the slow slide that only runs him (Matt\'s #45620)', () => {
  everywhere((t, say) => { for (const s of [1, -1]) { t.down(9, 6, 300); t.wait(900); const x = t.w / 2 - 10; const j = t.count('jump'); t.down(1, x, 560); t.drag(1, x, 560, x + s * 116, 480, 112); t.up(1, x + s * 116, 480); assert.equal(t.count('jump'), j + 1, `${say}, ${s}: ${t.said()}`); t.up(9, 6, 300); t.wait(300); } });
});
test('one thumb alone on the other half: it flicks a jump, or slides down to duck, stays on the glass and then pushes: he runs (Cheddarbob, Mike, Steph and Matt did, 100 to 200 px, and he stood); the arc of the flick itself, or of a quick swipe down, runs him nowhere', () => {
  everywhere((t, say) => {
    for (const dy of [-80, 80]) for (const s of [1, -1]) {
      const x = t.w / 2 + 40 + (t.w > 400 ? 100 : 0); t.down(1, x, 520); t.drag(1, x, 520, x + s * 20, 520 + dy, 80); assert.equal(t.dir(), 'none', `${say}, ${dy}: ${t.said()}`);
      t.wait(400); t.drag(1, x + s * 20, 520 + dy, x + s * 90, 520 + dy, 260); assert.equal(t.dir(), s > 0 ? 'right' : 'left', `${say}, ${dy}: ${t.said()}`);
      t.up(1, x + s * 90, 520 + dy); assert.equal(t.dir(), 'none'); assert.equal(t.count('jump'), t.count('jumpUp')); assert.equal(t.count('duck:true'), t.count('duck:false')); t.wait(300);
      const runs = t.count('move:left') + t.count('move:right'); t.down(2, x, 520); t.drag(2, x, 520, x + s * 60, 520 + dy * 1.3, 96); t.drag(2, x + s * 60, 520 + dy * 1.3, x + s * 110, 520 + dy * 1.35, 190); t.up(2, x + s * 110, 520 + dy * 1.35); assert.equal(t.count('move:left') + t.count('move:right'), runs, `${say}, ${dy}, its arc: ${t.said()}`); t.wait(300);
    }
  });
});
test('a duck held by the other half\'s thumb is held through its drift, slow or quick, one way or to and fro; 70 px on purpose walks him out of it', () => {
  everywhere((t, say) => {
    const x = t.w / 2 + 60 + (t.w > 400 ? 60 : 0); for (const [d, ms] of [[30, 300], [30, 1200], [45, 600], [45, 6000], [-45, 900], [55, 400]]) {
      t.down(1, x, 480); t.drag(1, x, 480, x, 560, 90); t.wait(300); const on = t.count('duck:true') - t.count('duck:false'); assert.equal(on, 1, `${say}: ${t.said()}`);
      t.drag(1, x, 560, x + d, 560, ms); t.wait(300); t.drag(1, x + d, 560, x, 566, ms); assert.equal(t.dir(), 'none', `${say}, ${d} px in ${ms}: ${t.said()}`); assert.equal(t.count('duck:true') - t.count('duck:false'), 1);
      t.up(1, x, 566); assert.equal(t.count('duck:true'), t.count('duck:false')); t.wait(300);
    }
    t.down(1, x, 480); t.drag(1, x, 480, x, 560, 90); t.wait(400); t.drag(1, x, 560, x + 70, 560, 350); assert.equal(t.dir(), 'right', `${say}: ${t.said()}`); assert.equal(t.count('duck:true'), t.count('duck:false'));
  });
});
test('beside a finger of the steering hand a quick flick 56 degrees over that stays on the glass jumps (Matt\'s #45620: 180 px across and 121 up in 0.29 s)', () => {
  everywhere((t, say) => { t.down(2, 14, 500); t.wait(120); const x = t.w / 2 + 5, j = t.count('jump'); t.down(1, x, 560); t.drag(1, x, 560, x + 50, 520, 92); t.drag(1, x + 50, 520, x + 135, 462, 100); t.drag(1, x + 135, 462, x + 170, 439, 100); t.wait(300); assert.equal(t.count('jump'), j + 1, `${say}: ${t.said()}`); });
});

test('FLICK, THEN STEER, however lazily: a slowish flick by the other thumb that stays a while still jumps, and the steering thumb that pushes meanwhile runs him, whenever the first one lifts (by real touches on 8-8\'s toy, 12-24: the push was forgotten, or the jump never came)', () => {
  const bad: string[] = [];
  for (const w of [390, 844]) for (const side of [1, -1]) for (const [px, ms] of [[66, 90], [66, 130], [66, 170], [90, 170], [90, 220]]) for (const gap of [60, 150, 300]) for (const lift of [60, 120, 200, 500]) {
    const r = new TouchRig('1-1', 1, w); r.r.bare([{ id: 1, x: 0, y: 2000, width: 9000, height: 300, type: 'solid' } as never]); r.r.stand(3000, 2000); r.clear(); r.run(300);
    const t0 = ms + gap, sx = Math.round(w * 0.25), up = stroke(2, [[0, w * 0.78, 332], [ms, w * 0.78, 332 - px]], false), push = stroke(1, [[t0, sx, 312], [t0 + 100, sx + 44 * side, 312]], false);
    r.push([...up, ...push, { t: t0 + lift, k: 'u', id: 2, x: w * 0.78, y: 332 - px }]); r.run(t0 + 1100);
    const runs = side > 0 ? r.input.state.right : r.input.state.left, jumped = r.words().some((q) => q.startsWith('jump:'));
    if (!runs || !jumped) bad.push(`${w}, ${px} px in ${ms} ms, ${gap} ms later the push ${side}, up after ${lift}: ${runs ? '' : 'stands '}${jumped ? '' : 'no jump'}: ${r.words().join(' ')}`);
  }
  assert.deepEqual(bad.slice(0, 5), [], `${bad.length} of them`);
});
