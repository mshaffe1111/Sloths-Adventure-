/**
 * UP AND OVER IN ONE STROKE (touchGestures.ts flies, curls, settles; 2026-12-24, found on the real page after World 7). One finger flicks up and goes over sideways while it is still down. From the steering half that
 * always jumped and steered; from the other half he jumped straight up and the finger was deaf for as long as it was held, or he ran and never jumped; and a running thumb that flicked and slid back at once ran on
 * the old way for good. The line, from the players' recorded touches: a push he means (30 px over, still going or held once the flick is over) steers from either half, the flick's own curl does not, no jump is
 * lost, and a kick is a kick. Both hands (the glass mirrored), three phones, jump help off and on.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TouchGestures, type GestureEnv, type GestureSink } from './touchGestures.ts';
import { TouchRig, stroke } from './touchRig.ts';
import { RealPlay, type Pad } from './realPlay.ts';
import type { Platform } from './types.ts';

type Dir = 'left' | 'right' | 'none';
function glass(W: number, flip: boolean, help: boolean, near: boolean, on: { vine?: boolean; dug?: boolean } = {}) {
  const log: { t: number; a: string }[] = [], X = (x: number) => (flip ? W - x : x), at = new Map<number, [number, number]>(); let now = 1000;
  const put = (a: string) => log.push({ t: now, a }), turn = (d: Dir): Dir => (flip && d !== 'none' ? (d === 'left' ? 'right' : 'left') : d);
  const sink: GestureSink = { move: (d) => put(`move ${turn(d)}`), duck: (on) => put(`duck ${on}`), jumpPress: (_lean, slant) => { put('jump'); if (slant) put(`carried ${turn(slant > 0 ? 'right' : 'left')}`); }, jumpRelease: () => put('jumpUp'), punch: () => put('punch'), punchCancel: () => put('unpunch'), kick: () => put('kick'), mega: () => put('mega'), climb: () => put('climb'), feedback: () => {} };
  const env: GestureEnv = { assist: () => help, air: () => false, refined: () => true, kickNear: () => near, onVine: () => !!on.vine, onDug: () => !!on.dug, onSwing: () => false, steerHand: () => (flip ? 'right' : 'left') };
  const g = new TouchGestures(sink, () => W, env);
  const q = {
    W, get now() { return now; },
    down(id: number, x: number, y: number) { at.set(id, [x, y]); g.down(id, X(x), y, now); return q; },
    /** a stroke that curves: across late (px > 1), up early (py > 1), a point every `every` ms */
    curve(id: number, dx: number, dy: number, ms: number, px: number, py: number, every = 17) {
      const [x, y] = at.get(id)!, n = Math.max(2, Math.round(ms / every));
      for (let i = 1; i <= n; i++) { const u = i / n; now += every; g.move(id, X(x + dx * u ** px), y + dy * (1 - (1 - u) ** py), now); g.tick(now); }
      at.set(id, [x + dx, y + dy]); return q;
    },
    up(id: number) { const [x, y] = at.get(id)!; at.delete(id); g.up(id, X(x), y, now); return q; },
    wait(ms: number) { for (let k = 0; k < ms; k += 17) { now += 17; g.tick(now); } return q; },
    by(id: number, dx: number, dy: number, ms: number, bow = 0) {
      const [x, y] = at.get(id)!, n = Math.max(1, Math.round(ms / 17));
      for (let i = 1; i <= n; i++) { const u = i / n; now += 17; g.move(id, X(x + dx * u), y + dy * (bow > 0 ? 1 - (1 - u) ** (1 + bow) : u ** (1 - bow)), now); g.tick(now); }
      at.set(id, [x + dx, y + dy]); return q;
    },
    n: (a: string) => log.filter((l) => l.a === a).length, dir: () => log.filter((l) => l.a.startsWith('move ')).pop()?.a.slice(5) ?? 'none', when: (a: string, from: number) => (log.find((l) => l.t >= from && l.a === a)?.t ?? NaN) - from,
    runs: () => log.filter((l) => l.a === 'move left' || l.a === 'move right').length, said: () => log.map((l) => `${l.t - 1000}:${l.a}`).join('  '),
  };
  return q;
}
type Glass = ReturnType<typeof glass>;
const each = (play: (fresh: () => Glass, say: string) => void, near = false) => { for (const W of [320, 400, 844]) for (const flip of [false, true]) for (const help of [false, true]) play(() => glass(W, flip, help, near), `${W} px, ${flip ? 'left' : 'right'}-handed, help ${help ? 'on' : 'off'}`); };
/** where a finger lands: well inside the steering half, just past the middle, and out on the other side */
const spots = (W: number): [number, string][] => [[W * 0.3, 'steering half'], [W * 0.5 + 6, 'just past the middle'], [W * 0.72, 'other half']];
const all = (bad: string[]) => assert.deepEqual(bad.slice(0, 5), [], `${bad.length} of them`);

test('UP AND OVER, HELD: a flick up that goes 60 px over in the same stroke jumps once and runs him that way, from anywhere on the glass, at once or after a wait, however fast; it stops as the finger lifts', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const [x, where] of spots(fresh().W)) for (const s of [1, -1]) for (const up of [51, 85, 150]) for (const wait of [0, 34, 100, 250]) for (const lean of [34, 85, 150, 300]) {
    const q = fresh(); q.down(1, x, 560).by(1, 0, -56, up); if (wait) q.wait(wait); const from = q.now; q.by(1, s * 60, 0, lean).wait(700); const way = s > 0 ? 'right' : 'left', ms = q.when(`move ${way}`, from), held = q.dir(); q.up(1).wait(100);
    if (q.n('jump') !== 1 || held !== way || !(ms <= 330) || q.dir() !== 'none' || q.n('jumpUp') !== 1 || q.n('punch') + q.n('kick') + q.n('mega') > 0) bad.push(`${say}, ${where}, up in ${up}, ${wait} later over ${way} in ${lean} (heard after ${ms} ms, then ${held}): ${q.said()}`);
  } });
  all(bad);
});
test('THE JUMP IS NEVER LOST: a flick up, quick or slowish, straight or leaning up to 30 px as it rises, that goes over at once or a moment later, jumps once and then runs him that way', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const [x, where] of spots(fresh().W)) for (const s of [1, -1]) for (const [up, high] of [[51, 50], [85, 50], [102, 60], [136, 46], [153, 60], [204, 80]]) for (const lean of [0, 10, 18, 24, 30]) for (const wait of [0, 34]) for (const rest of [0, 153]) {
    const q = fresh(); q.down(1, x, 560); if (rest) q.wait(rest); q.by(1, s * lean, -high, up); if (wait) q.wait(wait); q.by(1, s * 56, 0, 85).wait(500); const way = s > 0 ? 'right' : 'left', d = q.dir(); q.up(1); if (q.n('jump') !== 1 || d !== way || q.n('punch') + q.n('kick') > 0) bad.push(`${say}, ${where}, ${high} px up in ${up}, ${s * lean} over, waits ${wait}, rested ${rest} (${d}): ${q.said()}`);
  } });
  all(bad);
});
test('A FLICK\'S OWN CURL IS NO PUSH: from the other half one that bends over by 20 to 110 px as it ends, and lifts within 130 ms of that end, jumps once and runs him nowhere', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const x of [0.5 * fresh().W + 6, 0.72 * fresh().W]) for (const s of [1, -1]) for (const up of [51, 85, 153]) for (const [over, more, ms] of [[0, 20, 51], [0, 60, 68], [0, 110, 119], [15, 40, 51], [30, 80, 119], [60, 50, 102]]) {
    if (up > 100 && over > 30) continue; // (slow and slanted from its start: that one runs him and jumps, as it always did)
    const q = fresh(); q.down(1, x, 560).by(1, s * over, -80, up).by(1, s * more, -4, ms).up(1).wait(400);
    if (q.n('jump') !== 1 || q.runs() || q.n('punch') + q.n('kick') > 0) bad.push(`${say}, from ${x}, ${over} px over in ${up}, ${s * more} more in ${ms}: ${q.said()}`);
  } });
  all(bad);
});
test('a flick UP AND ACROSS by a lone finger of the other half, about 40 degrees over, straight or steeper as it begins, and lifted, jumps and carries him the way it leaned', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const x of [0.5 * fresh().W + 6, 0.72 * fresh().W]) for (const s of [1, -1]) for (const [up, bow, deg] of [[51, 0, 40], [85, 0, 40], [136, 0.2, 38], [153, 0.3, 38], [187, 0.4, 42]]) for (const far of [60, 90]) { const q = fresh(), a = (deg * Math.PI) / 180; q.down(1, x, 560).by(1, s * far * Math.sin(a), -far * Math.cos(a), up, bow).up(1).wait(200); if (q.n('jump') !== 1 || q.n(`carried ${s > 0 ? 'right' : 'left'}`) !== 1) bad.push(`${say}, from ${x}, ${s * far} px in ${up}, bow ${bow}: ${q.said()}`); } });
  all(bad);
});
test('THE TURN BACK: a thumb that runs him, flicks up and slides back 60 px or more at once, or a little later, turns him round while it is held; one that slides back to where it began, a breath after the flick, stops him; the jump comes all the same', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const [x, where] of spots(fresh().W)) for (const s of [1, -1]) for (const run of [0, 34, 100, 400]) for (const wait of [0, 34, 85, 250]) for (const slide of [34, 119]) for (const back of [60, 90]) {
    const q = fresh(); q.down(1, x, 560).by(1, s * 40, 0, 51); if (run) q.wait(run); q.wait(34).by(1, 0, -56, 51); if (wait) q.wait(wait); const from = q.now; q.by(1, -s * (back + 10), 0, slide).wait(700); const way = s > 0 ? 'left' : 'right', ms = q.when(`move ${way}`, from);
    if (q.n('jump') !== 1 || q.dir() !== way || !(ms <= 240)) bad.push(`${say}, ${where}, ran ${run}, ${wait} after the flick back ${back} px in ${slide} (heard after ${ms}): ${q.said()}`);
    q.up(1); if (q.dir() !== 'none') bad.push(`${say}: runs on`);
  }
  for (const s of [1, -1]) { const q = fresh(); q.down(1, 0.3 * q.W, 560).by(1, s * 40, 0, 51).wait(100).by(1, 0, -56, 51).wait(17).by(1, -s * 40, 0, 34).wait(500); if (q.n('jump') !== 1 || q.dir() !== 'none') bad.push(`${say}, back to where it began: ${q.said()}`); } });
  all(bad);
});
test('THE FLICK BENDS HOME and the thumb stays on the glass: he runs on, whatever the bend, as he does in the game before this (a running thumb flicks 60 px up in 64 to 144 ms and bends 10 to 80 px home as it rises; in 208 ms, 10 to 40: live stops him there from 25)', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const [x, where] of spots(fresh().W)) for (const s of [1, -1]) for (const ms of [64, 96, 144, 208]) for (const bend of ms > 200 ? [10, 20, 30, 40] : [10, 20, 30, 36, 40, 45, 50, 60, 80]) for (const every of [8, 16]) { const q = fresh(); q.down(1, x, 600).by(1, s * 50, 0, 102).wait(400).curve(1, -s * bend, -60, ms, 2, 2, every).wait(900); if (q.n('jump') !== 1 || q.dir() !== (s > 0 ? 'right' : 'left') || q.runs() !== 1 || q.n('move none')) bad.push(`${say}, ${where}, ${s * bend} px in ${ms}, a point every ${every}: ${q.said()}`); } });
  all(bad);
});
test('the thumb that bent home CREEPS ON a little as it comes to rest, as real ones do (6 to 14 px in a quarter of a second, and still a little up): he runs on to the end', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const s of [1, -1]) for (const [bend, high, ms] of [[40, 80, 136], [50, 70, 119], [60, 100, 153], [90, 110, 136], [35, 90, 102]]) for (const creep of [6, 10, 14]) for (const up of [0, 12, 25]) { const q = fresh(); q.down(1, q.W / 2 + s * 20, 620).by(1, s * 48, 0, 102).wait(600).curve(1, -s * bend, -high, ms, 1.2, 1.5).by(1, -s * creep, -up, 255).wait(400); if (q.n('jump') !== 1 || q.runs() !== 1 || q.n('move none')) bad.push(`${say}, ${s * bend} px home and ${high} up in ${ms}, then ${creep} and ${up} more: ${q.said()}`); } });
  all(bad);
});
test('A SLIDE OF ITS OWN BEGINS WITH A CORNER: 50 to 90 px home in the very instant after a flick straight up, in one point of a slow phone or in two or three, turns him', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const s of [1, -1]) for (const far of [50, 60, 90]) for (const ms of [17, 34, 51]) { const q = fresh(); q.down(1, 0.3 * q.W, 560).by(1, s * 40, 0, 51).wait(200).by(1, 0, -56, 51).by(1, -s * far, 0, ms).wait(500); if (q.n('jump') !== 1 || q.dir() !== (s > 0 ? 'left' : 'right')) bad.push(`${say}, ${s * far} px in ${ms}: ${q.said()}`); } });
  all(bad);
});
test('THE TURN HE MEANS WINS OVER THE BEND: a slide home of 50 to 90 px turns him though the flick before it had bent 20 to 45 px home, at once, after a breath or after a rest; one of 35 px turns or stops him', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const s of [1, -1]) for (const bend of [0, 20, 32, 45]) for (const [far, ms] of [[35, 85], [50, 68], [50, 136], [70, 170], [90, 136]]) for (const wait of [34, 68, 119, 255]) { const q = fresh(); q.down(1, q.W / 2 + s * 20, 620).by(1, s * 48, 0, 102).wait(300).curve(1, -s * bend, -75, 102, 1.5, 1.4).wait(wait).by(1, -s * far, -far * 0.1, ms).wait(500); const back = s > 0 ? 'left' : 'right', d = q.dir(); if (q.n('jump') !== 1 || !(d === back || (far < 50 && d === 'none'))) bad.push(`${say}, bent ${s * bend}, ${wait} later ${far} px home in ${ms} (${d}): ${q.said()}`); } });
  all(bad);
});
test('a thumb that flicks and SWEEPS ON HOME in one go, 100 px and more, flatter than it rises, turns him, though nothing parts the sweep from the flick', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const s of [1, -1]) for (const bend of [20, 40]) for (const [far, up, ms] of [[100, 40, 204], [120, 0, 255], [160, 65, 255], [180, 80, 306]]) { const q = fresh(); q.down(1, q.W / 2 + s * 60, 640).by(1, s * 48, 0, 102).wait(300).curve(1, -s * bend, -60, 85, 1.5, 1.2).by(1, -s * far, -up, ms).wait(500); if (q.n('jump') !== 1 || q.dir() !== (s > 0 ? 'left' : 'right')) bad.push(`${say}, bent ${s * bend}, then ${far} home and ${up} up in ${ms}: ${q.said()}`); } });
  all(bad);
});
test('of flicks that bend home by 20 to 80 px, in any curve and no further across than up, at least 95 in 100 run on, on a phone that tells of its fingers every 8, 16 or 33 ms; and the slide home he means, a stroke of its own after the flick, even one that rises a little, turns him every time (99.5 in 100 at 33 ms)', () => {
  let seed = 11; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, U = (a: number, b: number) => a + rnd() * (b - a);
  for (const every of [8, 16, 33]) {
    let on = 0, turned = 0, n = 0, e = '';
    for (let i = 0; i < 1500; i++) {
      const s = rnd() < 0.5 ? 1 : -1, high = U(40, 90), bend = U(20, Math.min(80, high)), q = glass(400, false, false, false); if (high < 20) continue; n++;
      q.down(1, U(70, 330), 600).by(1, s * U(24, 60), 0, 68).wait(U(60, 500)).curve(1, -s * bend, -high, U(60, 190), U(1, 3), U(1, 2), every).wait(700); if (q.n('jump') === 1 && q.runs() === 1 && !q.n('move none')) on++;
      const m = glass(400, false, false, false), far = U(70, 120); m.down(1, U(70, 330), 600).by(1, s * U(24, 60), 0, 68).wait(200).curve(1, -s * U(0, 15), -U(45, 90), U(50, 150), 1, U(1, 1.6), every).wait(rnd() < 0.4 ? 0 : U(17, 300)).curve(1, -s * far, -far * U(0, 0.3), U(34, 200), 1, 1, every).wait(600); if (m.n('jump') === 1 && m.dir() === (s > 0 ? 'left' : 'right')) turned++; else e ||= m.said();
    }
    assert.ok(on >= n * 0.95, `a point every ${every} ms: ${on} of ${n} run on`); assert.ok(turned >= n * (every > 20 ? 0.995 : 1), `a point every ${every} ms, the turn he means, ${turned} of ${n}: ${e}`);
  }
});
test('a running thumb\'s small arc back as it flicks does not stop him', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const s of [1, -1]) for (const back of [8, 16, 24]) { const q = fresh(); q.down(1, 0.3 * q.W, 560).by(1, s * 60, 0, 85).wait(200).by(1, -s * back, -70, 85).wait(500); if (q.n('jump') !== 1 || q.dir() !== (s > 0 ? 'right' : 'left') || q.runs() !== 1) bad.push(`${say}, ${back}: ${q.said()}`); } });
  all(bad);
});
test('a push held by a thumb that trembles is a push: over by 34 to 60 px, 3 to 5 px to and fro, never quite still', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const s of [1, -1]) for (const over of [34, 51, 60]) for (const shake of [3, 5]) for (const gap of [0, 17, 34]) { const q = fresh(); q.down(1, 0.72 * q.W, 560).by(1, 0, -56, 51).by(1, s * over, 0, 51); for (let i = 0; i < 24; i++) { if (gap) q.wait(gap); q.by(1, i % 2 ? shake : -shake, 0, 17); } if (q.dir() !== (s > 0 ? 'right' : 'left') || q.runs() !== 1 || q.n('jump') !== 1) bad.push(`${say}, ${s * over} px, ${shake} px every ${gap + 17} ms: ${q.said()}`); } });
  all(bad);
});
test('a running thumb whose flick curls back 40 to 90 px on its way off the glass, and lifts up to a fifth of a second after it, does not turn him round for that moment', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const s of [1, -1]) for (const back of [40, 60, 90]) for (const ms of [51, 119, 153, 187]) { const q = fresh(); q.down(1, 0.3 * q.W, 560).by(1, s * 34, 0, 51).wait(200).by(1, 0, -56, 51).by(1, -s * back, 0, ms).up(1).wait(200); if (q.n('jump') !== 1 || q.runs() !== 1 || q.dir() !== 'none') bad.push(`${say}, ${s * back} back in ${ms}: ${q.said()}`); } });
  all(bad);
});
test('KICKS STILL KICK: with something near enough, a quick stroke across by the lone thumb or beside a running one, rising a little, early or late in it (24 px at most: more has always been a flick up), kicks once, jumps never and steers nobody', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const two of [false, true]) for (const s of [1, -1]) for (const wide of [50, 80, 110]) for (const rise of [0, 0.15, 0.33]) for (const bow of [-0.5, 0, 1]) for (const ms of [51, 85, 136]) {
    const q = fresh(); if (two) q.down(1, 0.25 * q.W, 600).by(1, 34, 0, 119).wait(200); const runs = q.runs(); q.down(2, 0.75 * q.W, 600).by(2, s * wide, -Math.min(24, wide * rise), ms, bow).up(2).wait(300);
    if (q.n('kick') !== 1 || q.n('jump') || (two && q.runs() !== runs) || (two && q.dir() !== 'right') || (!two && q.dir() !== 'none')) bad.push(`${say}, ${two ? 'one runs' : 'alone'}, ${s * wide} px, rises ${rise} of it, bow ${bow}, ${ms} ms: ${q.said()}`);
  } }, true);
  all(bad);
});
test('a kick that hooks (it shoots up as it begins and then goes across) is a kick, no jump, as it was', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const s of [1, -1]) for (const [wide, rise, ms, bow] of [[50, 0.84, 170, 1], [60, 0.84, 204, 1], [80, 0.84, 204, 1], [60, 0.5, 136, 2], [60, 0.7, 204, 2], [60, 0.5, 153, 3], [60, 0.7, 204, 3]]) { const q = fresh(); q.down(1, 0.72 * q.W, 600).by(1, s * wide, -rise * wide, ms, bow).up(1).wait(300); if (q.n('kick') !== 1 || q.n('jump')) bad.push(`${say}, ${s * wide} px, rises ${rise} of it in ${ms}, bow ${bow}: ${q.said()}`); } }, true);
  all(bad);
});
test('taps still punch: a lone tap that drifts a little', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const [dx, dy] of [[0, 0], [6, -5], [-8, 3]]) for (const ms of [34, 85]) { const q = fresh(); q.down(1, 0.75 * q.W, 560).by(1, dx, dy, ms).up(1).wait(300); if (q.n('punch') !== 1 || q.n('jump') || q.runs()) bad.push(`${say}, ${dx},${dy} in ${ms}: ${q.said()}`); } }, true);
  all(bad);
});
test('a finger that went up and over, ran him and came home to where it landed punches nothing as it lifts', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const s of [1, -1]) for (const home of [204, 238]) { const q = fresh(); q.down(1, 0.68 * q.W, 600).by(1, s * 8, -50, 51).by(1, s * 47, -6, 187).by(1, -s * 58, 38, home).up(1).wait(300); if (q.n('jump') !== 1 || q.n('punch') + q.n('kick') > 0 || q.dir() !== 'none') bad.push(`${say}, ${s}, home in ${home}: ${q.said()}`); } });
  all(bad);
});
test('THE SAME THUMB FLICKS AGAIN without leaving the glass: it sinks back and flicks, after he has landed too, and he jumps again', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const [x, where] of spots(fresh().W)) for (const rest of [0, 119, 400]) for (const wait of [51, 700]) { const q = fresh(); q.down(1, x, 560); if (rest) q.wait(rest); q.by(1, 0, -75, 68).wait(34).by(1, 0, 75, 119).wait(wait).by(1, 0, -75, 68).wait(34).up(1); if (q.n('jump') !== 2) bad.push(`${say}, ${where}, rested ${rest}, again after ${wait}: ${q.said()}`); } });
  all(bad);
});
test('THE STEERING THUMB HAS THE LAST WORD: a finger of the other half went up and over and steers; the steering half\'s thumb comes down and pushes the other way: he goes its way, and runs on when the first lifts', () => {
  const bad: string[] = [];
  each((fresh, say) => { for (const s of [1, -1]) for (const later of [51, 400]) { const q = fresh(); q.down(2, 0.72 * q.W, 560).by(2, 0, -60, 51).by(2, -s * 60, 0, 85).wait(300 + later).down(1, 0.25 * q.W, 600).wait(34).by(1, s * 44, 0, 119).wait(200); const way = s > 0 ? 'right' : 'left', a = q.dir(); q.up(2).wait(100); if (a !== way || q.dir() !== way || q.n('jump') !== 1 || q.n('punch') + q.n('kick') > 0) bad.push(`${say}, ${way}, ${later} (${a}): ${q.said()}`); q.up(1); if (q.dir() !== 'none') bad.push(`${say}: runs on`); } });
  all(bad);
});
test('beside a finger that flicked and stays, nothing is lost: it flicks again (in the air too, as the steering half\'s does), the steering thumb that landed meanwhile runs him, and a tap or a flick of a third place punches or jumps', () => {
  const bad: string[] = [];
  each((fresh, say) => {
    for (const home of [0, 119]) { const q = fresh(); q.down(2, 0.72 * q.W, 560).wait(34).by(2, 0, -75, 68); if (home) q.by(2, 0, 75, home); q.wait(51).down(1, 0.25 * q.W, 600).wait(34).by(1, 44, 0, 119).wait(600); if (!home) q.by(2, 0, 75, 119).wait(51); q.by(2, 0, -75, 68).wait(34); if (home && q.n('jump') !== 2) bad.push(`${say}, the steering thumb between, home in ${home}: ${q.said()}`); if (q.dir() !== 'right') bad.push(`${say}, he does not run: ${q.said()}`); q.up(2).up(1); if (q.dir() !== 'none' || q.n('punch')) bad.push(`${say}, lifted: ${q.said()}`); }
    for (const over of [0, 60]) for (const later of [51, 400]) { const q = fresh(), x = 0.55 * q.W; q.down(2, x, 560).by(2, 0, -60, 68).by(2, over, 0, 51).wait(later).down(3, x + 0.36 * q.W, 420).wait(68).up(3).wait(100); if (q.n('punch') !== 1) bad.push(`${say}, over ${over}, a tap ${later} later: ${q.said()}`); q.down(3, x + 0.36 * q.W, 420).by(3, 0, -60, 68).up(3).wait(50); if (q.n('jump') !== 2) bad.push(`${say}, over ${over}, a flick ${later} later: ${q.said()}`); }
  });
  all(bad);
});
test('HE TAKES HOLD in the middle of it: the curl of the flick that brought him to a wall he dug, or to a trunk, pushes him off it nowhere as it lifts; a push made after that does', () => {
  const bad: string[] = [];
  for (const W of [320, 400, 844]) for (const flip of [false, true]) for (const s of [1, -1]) for (const dug of [true, false]) for (const grab of [0, 34, 68]) for (const over of [24, 40, 60]) {
    const on = { vine: false, dug: false }, q = glass(W, flip, false, false, on), say = `${W}, ${flip}, ${dug ? 'dug wall' : 'trunk'}, ${s * over} px, grabs after ${grab}`; q.down(1, 0.72 * W, 560).by(1, 0, -56, 51); if (grab) q.wait(grab); on.vine = true; on.dug = dug; q.by(1, s * over, 0, 51).wait(17).up(1).wait(100); if (q.n('jump') !== 1 || q.runs()) bad.push(`${say}, lifted: ${q.said()}`);
    q.down(1, 0.72 * W, 560).wait(250).by(1, s * 60, 0, 85).wait(200); if (q.dir() !== (s > 0 ? 'right' : 'left')) bad.push(`${say}, a push after it: ${q.said()}`); q.up(1);
  }
  all(bad);
});
test('HE TAKES HOLD in the middle of it: a running thumb that flicked and slid back as he grabbed a trunk is read as a climbing thumb from there, no turn that drops him', () => {
  const bad: string[] = [];
  for (const W of [320, 400, 844]) for (const flip of [false, true]) for (const s of [1, -1]) for (const back of [30, 36, 45]) for (const after of [17, 51, 85]) {
    const on = { vine: false, dug: false }, q = glass(W, flip, false, false, on); q.down(1, 0.3 * W, 560).by(1, s * 40, 0, 68).wait(100).by(1, 0, -56, 51).by(1, -s * back, 0, 34).wait(after); on.vine = true; const a = q.runs(); q.by(1, 0, -10, 51).wait(300).by(1, 0, -20, 119).wait(200); if (q.runs() !== a) bad.push(`${W}, ${flip}, ${s}, ${back} back, grabs ${after} later: ${q.said()}`);
  }
  all(bad);
});
test('IN THE GAME: from either half one stroke up and over carries him that way through the air, near as far as from the steering half; the curl alone leaves him where he jumped', () => {
  const bad: string[] = [];
  for (const w of [390, 844]) for (const s of [1, -1]) {
    const flies = (fx: number, over: number, hold: number) => { const r = new TouchRig('1-1', 1, w); r.r.bare([{ id: 1, x: 0, y: 2000, width: 9000, height: 300, type: 'solid' } as never]); r.r.stand(3000, 2000); r.clear(); r.run(300); const x0 = r.p.x, x = w * fx; let top = r.p.y; const y0 = top;
      r.push(stroke(1, [[0, x, 332], [51, x, 276], [51 + 85, x + s * over, 274], [51 + 85 + hold, x + s * over, 274]])); r.run(700, () => { top = Math.min(top, r.p.y); }); return { x: Math.round((r.p.x - x0) * s), up: y0 - top }; };
    const near = flies(0.3, 60, 560); for (const fx of [0.53, 0.72]) { const far = flies(fx, 60, 560), curl = flies(fx, 60, 34); if (!(far.x > near.x * 0.55 && far.up > 60)) bad.push(`${w}, ${s}, from ${fx}: ${far.x} px over, ${far.up} up; from the steering half ${near.x}`); if (Math.abs(curl.x) > 4 || !(curl.up > 60)) bad.push(`${w}, ${s}, the curl from ${fx}: ${curl.x} px over, ${curl.up} up`); }
  }
  all(bad);
});

/**
 * PUT BACK WITH THE THUMB STILL DOWN, HE STANDS TILL IT IS A NEW PUSH (engine.ts oldThumb, freshThumb.ts; DIRECT-59, 12-24). The engine's two put-backs, the soft fall and the flag, on the real engine
 * at 30 fps. Before, the pause on his steering ended after 0.35 s whatever the thumb did: in 4-4 one held thumb ran him off the same edge three times in three seconds, and the game was over.
 * (Who sets him down, and why: setDowns.test.ts. What he is told if he holds on: liftAgain.test.ts)
 */
type Finger = { id: number; x: number } | null;
type Inside = { softOn: boolean; softAt: { x: number; y: number } | null; softFall(): boolean; checkpoint: { x: number; y: number }; respawnAtCheckpoint(why: string): void; input: { steerFinger: (() => Finger) | null } };
const HELD: Pad = { right: true };
/** a bare floor; he runs right, holding it, and the engine puts him back at 900 */
function back(by: 'soft fall' | 'flag', finger: Finger = null) {
  const r = new RealPlay('1-1', 1), e = r.e as unknown as Inside;
  r.bare([{ id: 1, x: 0, y: 800, width: 6000, height: 40, type: 'solid' } as Platform]);
  if (finger) e.input.steerFinger = () => ({ ...finger });
  r.stand(400, 800);
  const run = (frames: number, pad: Pad) => { for (let i = 0; i < frames; i++) r.frame(pad); return r.p.x; };
  run(20, HELD);
  if (by === 'flag') { e.checkpoint = { x: 900, y: 800 }; e.respawnAtCheckpoint('pit'); } else { e.softOn = true; e.softAt = { x: 900, y: 800 }; assert.ok(e.softFall()); }
  /** frames from this push till he moves */
  const answers = (pads: Pad[]) => { for (let i = 0; i < 60; i++) { r.frame(pads[Math.min(i, pads.length - 1)]); if (Math.abs(r.p.vx) > 5) return i + 1; } return Infinity; };
  return { r, run, answers };
}
for (const by of ['soft fall', 'flag'] as const) {
  test(`${by}: the push he was put back with does nothing, however long it is held`, () => {
    const t = back(by), x = t.run(1, HELD);
    assert.ok(Math.abs(t.run(30 * 20, HELD) - x) < 3, `${x} to ${t.r.p.x}`);
  });
  test(`${by}: a new push is answered at once, in the pause and long after it`, () => {
    for (const waited of [3, 30, 150]) for (const [name, pads] of [
      ['let go and pushed', [{}, HELD]], ['turned', [{ left: true }]], ['a flick', [{ right: true, press: true, jump: true }, { right: true, jump: true }]],
    ] as Array<[string, Pad[]]>) {
      const t = back(by);
      t.run(waited, HELD);
      const n = t.answers(pads);
      assert.ok(n <= pads.length + 1, `${name}, ${waited} frames after: ${n} frames`);
    }
  });
  test(`${by}: a flick frees the held push for good, not for the flick alone`, () => {
    const t = back(by);
    t.run(40, HELD);
    t.run(4, { right: true, press: true, jump: true });
    // (the finger that flicked may send him no way for a while, then the same way again: touchGestures.ts)
    t.run(8, {});
    const x = t.r.p.x;
    assert.ok(t.run(60, HELD) > x + 200, `${x} to ${t.r.p.x}`);
  });
  test(`${by}: the same thumb moved a clear 30 px is a new push; one that only creeps is not; another finger is`, () => {
    const f = { id: 1, x: 100 }, t = back(by), e = t.r.e as unknown as Inside;
    e.input.steerFinger = () => ({ ...f });
    // (put back once more, now that a finger is known)
    e.checkpoint = { x: 900, y: 800 };
    e.respawnAtCheckpoint('pit');
    const x = t.run(5, HELD);
    for (let i = 0; i < 180; i++) { f.x += 41 / 180; t.run(1, HELD); }
    assert.ok(Math.abs(t.r.p.x - x) < 3, `crept: ${x} to ${t.r.p.x}`);
    f.x += 16; t.run(1, HELD); f.x += 16;
    assert.ok(t.answers([HELD]) <= 2, 'moved 32 px');
    e.respawnAtCheckpoint('pit');
    t.run(20, HELD);
    f.id = 2;
    assert.ok(t.answers([HELD]) <= 2, 'another finger');
  });
}
test('put back with no thumb down: the first push is answered as ever', () => {
  const t = back('flag');
  t.run(30, {});
  assert.ok(t.answers([HELD]) <= 2);
});
/** the same by real fingers: he runs, thumb 1 held; set back at 900; the thumb lies dead still */
function lies(by: 'soft fall' | 'flag', ms: number) {
  const r = new TouchRig('1-1', 1, 390), e = r.r.e as unknown as Inside & { pieceHost: { setBack(x: number, y: number, as: 'loss'): void }; oldThumb: { holds(): boolean }; respawnAtCheckpoint(why: string, take: boolean, note: boolean, as: 'loss'): void };
  r.input.steerFinger = () => r.g.steerFinger();
  r.r.bare([{ id: 1, x: 0, y: 2000, width: 9000, height: 300, type: 'solid' } as Platform]);
  r.r.stand(1000, 2000); r.clear(); r.run(200);
  r.push(stroke(1, [[0, 90, 690], [60, 140, 690]], false)); r.run(600);
  assert.ok(r.p.vx > 100, 'he runs');
  const back = () => { if (by === 'flag') { e.checkpoint = { x: 900, y: 2000 }; e.respawnAtCheckpoint('pit', true, true, 'loss'); } else e.pieceHost.setBack(900, 2000, 'loss'); r.run(ms); };
  return { r, e, back };
}
test('LIFTED WITHOUT A TREMBLE, by real fingers: the thumb lay dead still since he was put back, and lifts where it lay; the game knows, and the next push moves him at once, by the same finger or another', () => {
  for (const by of ['soft fall', 'flag'] as const) for (const ms of [40, 200, 900, 4000]) for (const next of [1, 2]) {
    const { r, e, back } = lies(by, ms), say = `${by}, ${ms} ms, finger ${next}`;
    back();
    assert.ok(e.oldThumb.holds() && Math.abs(r.p.x - 900) < 3, `${say}: he stands`);
    r.push([{ t: 0, k: 'u', id: 1, x: 140, y: 690 }]); r.run(80);
    assert.equal(e.oldThumb.holds(), false, `${say}: it is off`);
    const t0 = r.now; let at = Infinity;
    r.push(stroke(next, [[0, 90, 690], [50, 140, 690]], false)); r.run(400, () => { if (at === Infinity && Math.abs(r.p.vx) > 5) at = r.now - t0; });
    assert.ok(at < 120, `${say}: he goes after ${at} ms`);
  }
});
test('A THUMB THAT LAY STILL WHILE A PIECE HAD THE THUMBS (thumbs.ts: a carved picture) is not heard till it moves: put back then, its first tremble is the old push all the same; lifted and put down, it is a new one', () => {
  const { r, e, back } = lies('soft fall', 500);
  (r.g as unknown as { env: { thumbs(): unknown } }).env.thumbs = () => r.input.thumbs;
  r.input.takeThumbs({ down() {}, move() {}, up() {}, reset() {} }); r.run(200); r.input.takeThumbs(null); r.run(100);
  back();
  r.push([{ t: 0, k: 'm', id: 1, x: 141, y: 690 }, { t: 30, k: 'm', id: 1, x: 142, y: 690 }]); r.run(2000);
  assert.ok(Math.abs(r.p.x - 900) < 3 && e.oldThumb.holds(), `a tremble ran him to ${r.p.x}`);
  r.push([{ t: 0, k: 'u', id: 1, x: 142, y: 690 }]); r.run(50);
  r.push(stroke(2, [[0, 90, 690], [50, 140, 690]], false)); r.run(300);
  assert.ok(r.p.x > 910, 'a new push');
});
