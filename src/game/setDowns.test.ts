/**
 * WHO SETS HIM DOWN, AND WHY (DIRECT-59; the lead, 12-24). A put-back with his thumb down makes that thumb an old one: it does nothing till it is a new push (freshThumb.ts). In 7-9 the doors set him
 * down by the same road, and a held thumb was dead behind every one of them (ENG-BOTS2 found it: 0 of 12 plays to the end). So everyone who sets him down says which it is: a 'loss' (a fall, a heart, a
 * life, caught), or the 'way' (a door, a hall, a lift: he walks on). NOBODY SETS HIM DOWN WITHOUT A ROW HERE: a new caller is red till it says which, and why.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RealPlay, levelConfig } from './realPlay.ts';
import type { PieceHost } from './stagePiece.types.ts';
import type { Platform } from './types.ts';

/** file, the call as it is written (it says 'loss' or 'way' itself; `as`: it hands on what it was told), how many times, who it is */
const SAYS: ReadonlyArray<readonly [file: string, call: string, n: number, who: string]> = [
  ['engine.ts', "softFall('loss')", 3, 'a fall off the bottom, on Easy; off a rope or a cliff wind there; a soft gap'],
  ['engine.ts', 'softFall(as)', 1, 'lanternSetBack hands it on'],
  ['engine.ts', "respawnAtCheckpoint(d.reason, true, true, 'loss')", 1, 'a life lost'],
  ['engine.ts', "respawnAtCheckpoint('hurt', false, true, 'loss')", 1, 'Continue, after the last life'],
  ['engine.ts', "respawnAtCheckpoint('pit', true, true, 'way')", 1, 'a run the phone cut off starts at its flag: a start, nothing was lost'],
  ['engine.ts', "respawnAtCheckpoint('pit', true, false, 'loss')", 3, 'a fall with a price, back at his last rest; caught by a chase: a heart; the hunter\'s tangle: a heart'],
  ['engine.ts', "lanternSetBack(this.checkpoint.x, this.checkpoint.y, 'loss')", 1, 'stuck in a valley of the moss'],
  ['engine.ts', "lanternSetBack(this.softAt.x, this.softAt.y, 'loss')", 1, 'a fall that costs a heart'],
  ['engine.ts', "lanternSetBack(x, y, 'loss')", 1, 'a fall with a price, back on the ledge he left'],
  ['engine.ts', 'lanternSetBack(x, y, as)', 1, 'PieceHost.setBack hands it on'],
  // by their own hand, past softFall and respawnAtCheckpoint: they say it to his thumb themselves
  ['engine.ts', 'setDownThumb(as)', 2, 'softFall and respawnAtCheckpoint hand it on'],
  ['engine.ts', "setDownThumb('loss')", 3, 'a splash in a teaching pool; in a teaching river; 8-1\'s sleeping bats scare him back'],
  ['engine.ts', "setDownThumb('way')", 2, 'a one-screen room\'s door (World 5); PieceHost.setDown: 7-6\'s hall falls and he stands beside it'],
  ['pieces/basketPiece.ts', "setBack(at.x, at.y, 'loss', !this.easy)", 1, 'an otter caught him: back in his basket'],
  ['pieces/basketPiece.ts', "setBack(x, floorUnder(host.platforms, x, p.y - 160, 400)?.y ?? p.y, 'loss', !this.easy)", 1, 'caught, and he never had a basket: a little way back'],
  ['pieces/ferryPiece.ts', "setBack(back.x, back.y, 'loss')", 1, '2-10: he went over the jaws into the river: back on the bank, or out there on his back'],
  ['pieces/behindHimPiece.ts', "setBack(K.x, K.floor, 'loss')", 1, 'what followed him has him: the thread is burnt back to his last knot, and he with it'],
  ['pieces/flipPiece.ts', "setBack(b.x, b.y, 'loss', !this.easy && !r.row.free)", 1, '9-5: the lava, or the lump on the long road: back on the plate or rock that held him last'],
  ['pieces/gaitPiece.ts', "setBack(r.knock.to.x, r.knock.to.y, 'loss')", 1, 'a great foot came down on him'],
  ['pieces/hallPiece.ts', "setBack(x, y, 'way')", 1, 'HE WALKED THROUGH A DOOR, into the next hall or the last room'],
  ['pieces/hallPiece.ts', "setBack(r.x + by.x, r.y + s.g * HALL.floor, 'loss')", 1, 'he fell into the dark under the lowest floor'],
  ['pieces/alongPiece.ts', "setBack(x, this.stood.y, 'loss')", 1, '8-5: he fell on the walk with her: back on the bank he left'],
  ['pieces/mothLightPiece.ts', "setBack(Math.max(this.stood.x0 + 90, this.stood.x1 - MOTH_LIGHT.back), this.stood.y, 'loss')", 1, '8-5: he fell at a light: back on his bank'],
  ['pieces/mothFlyPiece.ts', "setBack(Math.max(this.stood.x0 + 90, this.stood.x1 - FLY.back), this.stood.y, 'loss')", 1, '8-5: he let go of her too early, or never: back on his bank'],
  ['pieces/mothPiece.ts', "setBack(this.stood.x - FREE.back, this.stood.y, 'loss')", 2, '8-5: he fell in a gap; past the last moth, at the great one'],
  ['pieces/homeFlowersPiece.ts', "setBack(b.x, b.floor, 'loss')", 1, '8-4: he fell in the water, or the dark shut on him'],
  ['pieces/homeFlowersPiece.ts', "setBack(q.x, q.floor, 'way')", 1, '8-4: the app was closed on the way home, and opens at his flower: a start, nothing was lost'],
  ['pieces/stickPiece.ts', "setBack(c.x, c.y, 'way')", 1, '9-1: he goes back for a stick himself, and no way on foot begins there: no life is lost, the thumb counts (the lead, 12-28)'],
  ['pieces/stickPiece.ts', "setBack(h.to.x, h.to.y, 'way')", 1, '9-1: he ran back for a stick, and something too high stood in his way: no life is lost, the thumb counts (the lead, 12-28)'],
  ['pieces/strokePiece.ts', "setBack(fell.x, fell.y, 'loss')", 1, 'he fell off the paper birds'],
  ['pieces/troopPiece.ts', "setBack(h.at, h.y, 'loss', pays)", 1, 'the night monkeys lost him over the dark: back on his last bough'],
  ['pieces/sunPiece.ts', "setBack(from.x, from.y, 'loss')", 1, 'he fell between two trees of 8-1: back at the last one'],
];
/** the call that opens at `i`, to its own closing bracket */
const call = (src: string, i: number): string => { let d = 0; for (let k = i; k < src.length; k++) { if (src[k] === '(') d++; else if (src[k] === ')' && --d === 0) return src.slice(i, k + 1); } return src.slice(i); };
test('everyone who sets him down is listed, and says whether it is a loss or the way on', () => {
  const root = new URL('./', import.meta.url), stands = new Map<string, number>();
  for (const f of fs.readdirSync(root, { recursive: true, encoding: 'utf8' })) {
    if (!f.endsWith('.ts') || f.endsWith('.test.ts')) continue;
    const src = fs.readFileSync(new URL(f, root), 'utf8').replace(/^\s*(\*|\/\/|\/\*).*$/gm, '');
    for (const m of src.matchAll(/(\w+)[?!]?\.(softFall|respawnAtCheckpoint|lanternSetBack|setDownThumb|setBack)(?:\?\.)?\(/g)) {
      // (the line that follows him, a sheet's own put-back, a FreshThumb: they set nobody down)
      if (m[2] === 'setBack' && m[1] !== 'host') continue;
      const k = `${f.replaceAll('\\', '/')} ${call(src, m.index + m[0].indexOf(m[2]))}`;
      stands.set(k, (stands.get(k) ?? 0) + 1);
    }
  }
  assert.deepEqual([...stands].map(([k, n]) => `${k} x${n}`).sort(), SAYS.map(([f, c, n]) => `${f} ${c} x${n}`).sort());
  for (const [f, c] of SAYS) assert.match(c, /'loss'|'way'|\bas\)$/, `${f}: ${c} does not say which`);
});

/** he runs right, holding it, is set down at 900, and holds on for `secs` */
function held(as: 'loss' | 'way', secs: number, first?: 'loss') {
  const r = new RealPlay('1-1', 1), host = (r.e as unknown as { pieceHost: PieceHost }).pieceHost, run = (n: number) => { for (let i = 0; i < n; i++) r.frame({ right: true }); };
  r.bare([{ id: 1, x: 0, y: 800, width: 6000, height: 40, type: 'solid' } as Platform]);
  r.stand(400, 800);
  run(20);
  if (first) { host.setBack(900, 800, first); run(30); }
  host.setBack(900, 800, as);
  run(Math.round(secs * 30));
  return r.p.x - 900;
}
test('through a door the thumb that is down walks him on, also one that was old before it; after a loss it does not', () => {
  assert.ok(held('way', 1.5) > 200, `${held('way', 1.5)}`);
  assert.ok(held('way', 1.5, 'loss') > 200, 'an old thumb is forgotten at a door');
  assert.ok(Math.abs(held('loss', 1.5)) < 3);
});
test('a splash in a teaching pool is a loss: held on, he falls in once and stands on the bank; a new push goes at once', () => {
  const r = new RealPlay('1-1', 1), e = r.e as unknown as { currentStage: { waterY?: number; safeWater?: unknown[] } };
  r.bare([{ id: 1, x: 0, y: 800, width: 600, height: 40, type: 'solid' } as Platform, { id: 2, x: 900, y: 800, width: 2000, height: 40, type: 'solid' } as Platform]);
  e.currentStage.waterY = 840;
  e.currentStage.safeWater = [{ x0: 600, x1: 900, backX: 520, backY: 800 }];
  r.stand(400, 800);
  let splashes = 0, was = r.p.x;
  for (let i = 0; i < 30 * 8; i++) { r.frame({ right: true }); if (was - r.p.x > 60) splashes++; was = r.p.x; }
  assert.equal(splashes, 1);
  assert.ok(Math.abs(r.p.x - 520) < 6, `${r.p.x}`);
  r.frame({});
  for (let i = 0; i < 3; i++) r.frame({ right: true });
  assert.ok(r.p.vx > 5, `${r.p.vx}`);
});
type Real = { currentStage: { rivers: Array<{ safe?: { backX: number; backY: number }; x0: number; x1: number; dir: number }> }; proto: { watch: Array<{ x0: number; x1: number; setback?: number }>; bushes: unknown[] }; watch: object; updateWatch(dt: number): void; enemies: unknown[] };
/** held on where he is for `secs`: how often he is moved back more than 60 px in one frame, and where he ends */
const on = (r: RealPlay, secs: number, pad: object) => { let n = 0, was = r.p.x; for (let i = 0; i < secs * 30; i++) { r.frame(pad); if (Math.abs(r.p.x - was) > 60) n++; was = r.p.x; } return n; };
/** ... and a new push takes him along at once */
const goes = (r: RealPlay) => { const x = r.p.x; r.frame({}); for (let i = 0; i < 4; i++) r.frame({ right: true }); assert.ok(r.p.vx > 5 && r.p.x > x, `a new push: vx ${r.p.vx}`); };
test('a teaching river (2-1\'s own water, its vine taken away) is a loss: held on, he splashes in once and stands on the bank', () => {
  const r = new RealPlay('2-1', 1, levelConfig('2-1')), e = r.e as unknown as Real, v = e.currentStage.rivers.find((q) => q.safe)!, back = v.safe!;
  r.bare([{ id: 1, x: v.x0 - 900, y: back.backY, width: 900, height: 400, type: 'solid' } as Platform, { id: 2, x: v.x1, y: back.backY, width: 900, height: 400, type: 'solid' } as Platform]);
  e.currentStage.rivers = [v];
  r.stand(back.backX, back.backY);
  assert.equal(on(r, 9, { right: true }), 1, 'splashes');
  assert.ok(Math.abs(r.p.x - back.backX) < 6, `${r.p.x} on the bank at ${back.backX}`);
  goes(r);
});
test('sleeping bats (8-1\'s, till it was laid by hand) are a loss: scared back with the thumb held on, he stands at the bough\'s start', () => {
  // (their stretch laid here by hand, on 1-2's first bank: no stage rolls one any more, 8-1 is laid by hand since 12-25; fallsCount.test.ts does the same)
  const r = new RealPlay('1-2', 1, levelConfig('1-2')), e = r.e as unknown as Real, bank = r.platforms.find((q) => r.p.x >= q.x && r.p.x <= q.x + q.width && q.width > 600)!, z = { x0: r.p.x + 40, x1: r.p.x + 400, setback: r.p.x, calm: [3, 5] } as unknown as Real['proto']['watch'][number]; assert.ok(bank);
  e.proto.watch = [z];
  const floor = r.platforms.find((q) => z.setback! >= q.x && z.setback! <= q.x + q.width && q.x + q.width >= z.x0 + 200)!;
  e.enemies.length = 0;
  r.stand(z.x0 + 150, floor.y);
  for (let i = 0; i < 6; i++) r.frame({ right: true });
  Object.assign(e.watch, { phase: 'pass', seen: true, diveT: 0 });
  e.proto.bushes = [];
  for (let i = 0; i < 90 && r.p.x > z.setback! + 5; i++) e.updateWatch(1 / 30);
  assert.ok(Math.abs(r.p.x - z.setback!) < 5, 'they scared him back');
  on(r, 3, { right: true });
  assert.ok(Math.abs(r.p.x - z.setback!) < 6, `${r.p.x}, set back at ${z.setback}`);
  goes(r);
});
