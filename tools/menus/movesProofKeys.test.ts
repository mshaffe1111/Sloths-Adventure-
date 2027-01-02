/**
 * THE SAME PAGES BY THE DRAWN PAD AND BY THE KEYS (movesProof.test.ts has the thumb's): every pad and keys line of src/game/movesRoad.ts, and two lines of movesJournal.ts (shimmy, still), done on the running stage.
 * Each test goes through both: thumbRig.ts Hands makes the calls PadController.tsx makes (PadFingers, PadInput, and the whole glass handed on), and the input's own key handlers. A line that is not true as it stands says so in its name.
 *   npx tsx --test --test-name-pattern="^net" tools/menus/movesProofKeys.test.ts
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Hands, Thumb, type Device } from './thumbRig.ts';

/** a quick press of a button or a key, and one held on (ms) */
const TAP = 90, HOLD = 260;
const both = (name: string, fn: (mk: (stage: string) => Hands, dev: Device) => void) => test(name, () => { for (const dev of ['pad', 'keys'] as const) { try { fn((s) => new Hands(s, dev), dev); } catch (e) { (e as Error).message = `${dev}: ${(e as Error).message}`; throw e; } } });

// ───────────── the riskiest ─────────────
both('caught (8-3): Jump near the top of the swing and the next one has him, a quick press or a held one; a side held swings wider, and Jump throws him all the same', (mk) => {
  for (const ms of [TAP, HOLD]) { const r = mk('8-3'), t = r.piece('chains'), m = t.row.monkeys[2], f = r.r.platforms.filter((q) => m.x > q.x && m.x < q.x + q.width && q.y > m.y).sort((a, b) => a.y - b.y)[0], wide = () => { let a = 0; r.run(1700, () => { a = Math.max(a, Math.abs(r.p.x - m.x)); }); return a; };
    r.put(m.x - 70, f.y); r.run(300); r.walks(1, 2000, () => t.by === 2); r.run(500); const plain = wide(); r.way(ms === TAP ? -1 : 1); r.run(700); assert.ok(wide() > plain + 15, 'wider'); assert.ok(r.till(3000, () => t.cue)); const n = t.log.length; r.press('jump', ms); r.till(3000, () => t.log.slice(n).some((q: any) => /catch|down|miss|set/.test(q.what))); assert.equal(t.by, 3); }
});
both('over (9-3): Punch on top and he is under it, Punch underneath and he is back, quick, slow or held', (mk) => {
  for (const ms of [70, 200, 450]) { const r = mk('9-3'); r.put(700, 760); r.run(400); r.press('punch', ms); r.run(700); assert.ok(r.p.hanging, `${ms} ms: under`); r.press('punch', ms); assert.ok(r.till(2000, () => r.p.grounded && !r.p.hanging && r.p.y === 760), `${ms} ms: on top`); }
});
both('hands (9-9): Punch puts down his last, the next one the other; at the shape it fits the lid in, and the door is open', (mk) => {
  const r = mk('9-9'), it = r.piece('rooms').now.it, kinds = () => it.held.map((i: number) => it.things[i].kind).join(' '); r.put(1240, 1000); r.run(200); r.walks(1, 2000, () => r.p.x > 1370); r.put(1640, 770); r.run(200); r.walks(1, 2000, () => it.held.length === 2); assert.equal(kinds(), 'stick lid'); r.press('punch', 70); r.run(600); assert.equal(kinds(), 'stick'); r.press('punch', 70); r.run(600); assert.equal(kinds(), '');
  const q = mk('9-9'), jt = q.piece('rooms').now.it; q.put(1640, 770); q.run(200); q.walks(1, 6000, () => q.p.x > 2250); q.press('punch', 70); q.run(600); assert.equal(jt.things[2].is, 'in'); assert.ok(jt.open(0));
});
// (ENG-W6MUD's cure, f33352b6a: the pad steps aside while a piece has the thumbs, so its player flicks like everybody; the keys have a reading of their own)
test('flip (9-5) by the keys: one press, one step to that side; held, with W pressed, a slanting one; each landing turns the step over', () => {
  const r = new Hands('9-5', 'keys'), q = r.piece('walls'); r.run(300); r.put(2780, 6200); r.run(300); assert.ok(r.runs(1, 5000, () => !!r.input.thumbs)); r.letGo(); r.run(800); const W = q.walls[0], red = (i: number) => W.steps[i].red;
  const go = (to: number, f: () => void) => { const was = red(to); f(); r.run(700); assert.equal(W.at, to); assert.equal(red(to), !was, 'turned over'); };
  go(0, () => { r.way(1); r.run(90); r.way(0); }); go(2, () => { r.way(1); r.run(40); r.way(1, -1); r.run(90); r.way(0); }); go(0, () => { r.way(-1); r.run(90); r.way(0); });
});
test('bend (9-7) by the keys: held, the tree bends that way and stays so; Space, and he flies the other way', () => {
  const r = new Hands('9-7', 'keys'), q = r.piece('shots'); r.run(300); r.put(1900, 12800); r.run(200); assert.ok(r.runs(1, 6000, () => q.state === 'on')); r.letGo(); r.run(600); r.way(-1); r.run(1300); assert.ok(q.bend.k * q.bend.side < -0.6, 'bent back'); r.way(0); r.run(500); assert.equal(q.state, 'on', 'let go of the key: he sits there still');
  r.press('jump', TAP); r.run(200); assert.equal(q.state, 'flies'); assert.ok(r.p.vx > 200);
});
test('flip and bend with the pad chosen: the pad is away there, and the glass is the thumb\'s (movesProof.test.ts has the flick and the slide)', () => {
  for (const [s, x, y] of [['9-5', 2780, 6200], ['9-7', 1900, 12800]] as const) { const r = new Hands(s, 'pad'); r.run(300); r.put(x, y); r.run(200); assert.ok(r.runs(1, 6000, () => !!r.input.thumbs)); r.letGo(); r.run(600); assert.ok(r.padAway, `${s}: no pad`); }
});
both('swoop (8-6): Jump let go he dives, pressed again and held he swoops up. HALF on the pad: there is no Jump button to see there, any finger anywhere on the glass is the answer', (mk, dev) => {
  const r = mk('8-6'), q = r.piece('crests'), f = () => q.f; r.run(300); assert.ok(r.runs(1, 15000, () => !!r.input.thumbs)); r.letGo(); r.run(1500); if (dev === 'pad') assert.ok(r.padAway, 'the pad and its buttons are away');
  r.button('jump', true); assert.ok(r.till(15000, () => f().mode === 'perch' && f().x > 3300)); r.button('jump', false); r.run(700); r.button('jump', true); r.till(8000, () => f().x > 3880); assert.equal(f().mode, 'glide'); r.button('jump', false); r.run(450); assert.equal(f().mode, 'dive'); r.button('jump', true); let low = 0, top = Infinity; r.till(1500, () => { const u = f(); low = Math.max(low, u.y); if (u.y < low) top = Math.min(top, u.y); return u.mode === 'perch'; }); assert.ok(low - top > 120, `up again ${(low - top) | 0} px`);
});
both('stick (9-1): Jump held bounces; down in the air, let go again or held, pushes it in: far higher off hard ground, a tree in soft earth; Jump let go, he stands', (mk) => {
  const at = (x: number) => { const r = mk('9-1'), q = r.piece('trees'); r.put(700, 2820); r.run(300); r.walks(1, 2000, () => q.run.has); r.run(400); if (x !== 700) { r.put(x, 2820); r.run(300); } return { r, q }; }, hops = (r: Thumb, ms: number) => { const o: number[] = []; let g = r.p.grounded, t = Infinity; r.run(ms, () => { t = Math.min(t, r.p.y); if (r.p.grounded && !g) { o.push(2820 - t); t = Infinity; } g = r.p.grounded; }); return o; };
  { const { r, q } = at(700); r.button('jump', true); const h = hops(r, 3500); assert.ok(h.length >= 3 && h.slice(1).every((v) => v > 120 && v < 145), `${h}`); r.button('jump', false); r.run(1500); assert.ok(r.p.grounded && !q.run.on); }
  for (const keep of [false, true]) { const { r } = at(700); r.button('jump', true); r.run(1800); r.till(2000, () => !r.p.grounded && r.p.vy > 0); r.way(0, 1); if (!keep) { r.run(150); r.way(0); } assert.ok(Math.max(...hops(r, 2500)) > 220); }
  { const { r, q } = at(7110); r.button('jump', true); r.run(1000); r.till(2000, () => !r.p.grounded && r.p.vy > 0); r.way(0, 1); r.run(150); r.way(0); r.run(2500); assert.equal(q.trees.length, 1); }
});
both('bloom (8-2): a jump to the stem and Jump held, he hangs on; everything let go, he is asleep, and at the next one awake', (mk) => {
  const r = mk('8-2'), q = r.piece('tapir'); r.put(3250, 3498); r.run(300); r.runs(1, 3000, () => r.p.x > 3290); r.button('jump', true); assert.ok(r.till(1500, () => !!q.hangs)); r.way(0); r.run(4000); assert.ok(q.hangs && q.world === 'awake'); r.button('jump', false); assert.ok(r.till(5000, () => q.world === 'dream' && r.p.grounded));
  r.runs(1, 6000, () => r.p.x > 3590); r.press('jump', HOLD); r.till(2000, () => r.p.x > 3700 && r.p.grounded); r.till(4000, () => r.p.x > 3935); r.button('jump', true); assert.ok(r.till(2000, () => !!q.hangs)); r.letGo(); assert.ok(r.till(5000, () => q.world === 'awake' && r.p.grounded));
});
both('bridge (8-7): let go in their way, they turn; a step off the edge and he hangs, and they cross', (mk) => {
  const r = mk('8-7'), q = r.piece('land_'); r.run(300); r.put(1560, 1500); r.run(300); const w = q.run.walkers[0]; r.walks(1, 3000, () => r.p.x > 1640); r.run(1500); assert.equal(w.dir, -1); r.run(2500); assert.ok(r.runs(-1, 4000, () => !!q.run.hangs)); r.way(0); r.run(3500); assert.ok(q.run.hangs); assert.equal(q.run.crossed[0], 1);
});
both('basket (6-5): a side shuffles him; let go he is lunch, and no look catches him; Jump and then a side, and he is out of it', (mk) => {
  for (const ms of [TAP, HOLD]) { const r = mk('6-5'), B = r.piece('baskets'); r.put(4160, 1480); r.run(300); assert.ok(r.runs(1, 3000, () => !!B.worn)); r.run(400); assert.ok(r.p.vx > 90 && r.p.vx < 160); r.way(0); let caught = false; r.run(7000, () => { caught ||= !!B.caught; }); assert.ok(!caught && B.worn); r.press('jump', ms); r.way(1); r.run(900); assert.ok(!B.worn && r.p.x > 4300); }
});
both('call (8-9): Punch is his voice, no fist goes out, and the little one comes to him', (mk) => {
  const r = mk('8-9'), w = r.piece('wood').wood; r.run(500); r.walks(1, 5000, () => r.p.x > 380); r.run(300); let fist = false; r.press('punch', 80); r.run(2400, () => { fist ||= !!r.p.punching; }); assert.ok(!fist && Math.abs(w.kids[0].x - r.p.x) < 80);
});
both('moth (8-5): a jump up to her and he holds on, nothing pressed; Jump, quick or held, and he is off her; over the bud she is back in his hands', (mk) => {
  for (const ms of [TAP, HOLD]) { const r = mk('8-5'), q = r.piece('legs'); r.run(200); r.put(2480, 3300); r.run(500); const L = q.legs.find((l: any) => l.moths), m = L.moths[0]; r.runs(1, 3000, () => r.p.x > 2500); r.press('jump', HOLD); assert.ok(r.till(1500, () => !!L.on)); r.way(0); r.run(300); assert.ok(L.on); r.till(4000, () => m.x > 2832); r.press('jump', ms); assert.ok(r.till(600, () => !L.on)); assert.ok(r.till(1500, () => !!L.on)); }
});
both('mud (9-6): run into the puddle he has it; stopped beside a hot one it is given; jumped twice over a little one he keeps it, each press held a moment (0.2 s)', (mk) => {
  { const r = mk('9-6'), q = r.piece('splat'); r.run(300); r.put(300, 3946); r.run(200); assert.ok(r.runs(1, 3000, () => !!q.run.on)); r.till(6000, () => r.p.x > 1050); r.way(0); const t = r.now; assert.ok(r.till(4000, () => !q.run.on) && r.now - t < 1200); }
  for (const at of [-160, -100, -60]) { const r = mk('9-6'), q = r.piece('splat'); r.run(300); r.put(1360, 3728); r.run(200); r.runs(1, 3000, () => !!q.run.on); r.till(5000, () => r.p.x > 1800 + at); r.press('jump', 200); r.run(120); r.press('jump', 200); r.till(3000, () => r.p.x > 1990); assert.ok(q.run.on, `jumped ${-at} px before him`); }
});

// ───────────── the rest ─────────────
both('bump (8-8): Jump right under one, a quick press too, and over it goes; run into, it rolls to bed', (mk) => {
  const r = mk('8-8'), q = r.piece('tree'); r.run(300); r.put(760, 1200); r.run(200); r.put(590, 1045); const b = q.tree.beasts[0]; assert.ok(r.till(30000, () => b.mode === 'stroll' && Math.abs(b.y - 890) < 3 && Math.abs(b.x - 590) < 25)); r.press('jump', TAP); r.run(400); assert.equal(b.mode, 'over');
  r.walks(1, 2000, () => r.p.x > 678); r.press('jump', HOLD); r.run(70); r.press('jump', HOLD); r.way(-1); assert.ok(r.till(3500, () => b.mode === 'bed'));
});
both('crust (9-2): Jump under the pale floor and there is a hole, a quick press too; a second in line, and the heat throws him through both', (mk) => {
  const r = mk('9-2'), q = r.piece('ys'); r.run(1200); r.press('jump', TAP); r.run(600); assert.equal(q.run.holes[1], 0); r.run(1900); r.press('jump', HOLD); r.run(60); r.press('jump', HOLD); assert.ok(r.till(9000, () => q.log.some((z: any) => z.what === 'thrown')));
});
both('net (4-5, 5-7): Jump into it holds him; the pad or the keys climb up, down, across and slantwise; let go, he hangs there', (mk) => {
  for (const [s, x, y] of [['4-5', 1480, 4200], ['5-7', 468, 5900]] as const) { const r = mk(s); r.put(x, y); r.run(300); r.press('jump', TAP); r.run(900); assert.ok(r.p.netId); r.way(0, -1); r.run(2000); r.way(0); r.run(200);
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [1, -1]] as const) { const a = { x: r.p.x, y: r.p.y }; r.way(dx, dy); r.run(600); r.way(0); r.run(200); const b = { x: r.p.x, y: r.p.y }; if (dx) assert.ok((b.x - a.x) * dx > 30); if (dy) assert.ok((b.y - a.y) * dy > 30); r.run(1000); assert.ok(r.p.netId && Math.hypot(r.p.x - b.x, r.p.y - b.y) < 2); } }
});
both('moss (4-7): Jump takes none of his speed; right at the edge and held it takes the high road, at both forks; a quick press at neither', (mk) => {
  const ride = (x0: number, y0: number, from: number, at: number, ms: number) => { const r = mk('4-7'); r.put(x0, y0); r.run(300); r.walks(1, 3000, () => r.p.x > from); assert.ok(r.till(9000, () => r.p.x >= at - 40)); const v = r.p.vx; r.button('jump', true); r.run(TAP); if (ms === TAP) r.button('jump', false); r.run(110); assert.ok(r.p.vx >= v - 1 && v > 590); r.run(Math.max(0, ms - 200)); r.button('jump', false); r.till(9000, () => r.p.x > from + 1050 && r.p.grounded); return Math.round(r.p.y); };
  assert.equal(ride(13100, 3170, 13380, 14190, 1500), 3470); assert.equal(ride(17250, 4000, 17480, 18300, 1500), 4360); assert.notEqual(ride(13100, 3170, 13380, 14190, TAP), 3470); assert.notEqual(ride(17250, 4000, 17480, 18300, TAP), 4360);
});
both('feed (6-2): Punch beside the second and the third fruit, or a jump into the first, and it is in the water', (mk) => {
  const V = (r: Thumb) => r.piece('bellies').now; { const r = mk('6-2'); r.put(6300, 734); r.run(300); r.runs(1, 3000, () => r.p.x > 6405); r.press('jump', TAP); r.run(1300); assert.equal(V(r)[2].fruit[0].state, 'in'); } { const r = mk('6-2'); r.put(11925, 628); r.run(300); r.way(0, 1); r.run(900); r.way(0); r.run(200); assert.ok(r.p.hanging); r.press('punch', 70); r.run(1000); assert.equal(V(r)[4].fruit[0].state, 'in'); } { const r = mk('6-2'); r.put(17440, 628); r.run(300); r.p.facing = 1; r.press('punch', 70); r.run(1000); assert.equal(V(r)[6].fruit[0].state, 'in'); }
});
both('coals (9-4): Jump hops a low one and down held ducks a high one; each lights the lamp', (mk) => {
  const r = mk('9-4'), q = r.piece('flares'), F = q.fires, lit = () => q.log.filter((z: any) => z.what === 'lamp').length, meet = (act: () => void, d: number) => { let did = false; const n = F.log.length, l = lit(); r.till(9000, () => { for (const c of F.list) if (!did && c.phase === 'fly' && c.x > r.p.x && c.x - r.p.x < d) { did = true; act(); } return F.log.slice(n).some((z: any) => z.what === 'touch') || lit() > l; }); r.run(300); return lit() > l; };
  r.put(640, 1000); r.run(200); r.walks(1, 3000, () => r.p.x > 690); assert.ok(meet(() => r.press('jump', TAP), 60), 'hopped'); r.run(800); r.put(1320, 1000); r.run(200); r.walks(1, 6000, () => r.p.x > 1400); assert.ok(r.till(6000, () => F.list.some((c: any) => c.spec.kind === 'high'))); assert.ok(meet(() => r.way(0, 1), 130), 'ducked');
});
both('head (7-4): a side pushed while he rides is the way it goes on the next floor; down held at a bar he stays on, nothing done he is off', (mk) => {
  const ride = (duck: boolean) => { const r = mk('7-4'), q = r.piece('tops'), P = q.row.path, dirs: number[] = []; r.run(100); r.put(5510, 560); r.run(800); let last = -1, off = 0; const say = (d: 1 | -1) => { r.way(d); r.run(400); r.way(0); }; say(1);
    r.till(60000, () => { const b = q.ball; if (q.on === 'off') off++; if (b.k !== last && !b.air) { last = b.k; r.run(300); dirs[last] = b.dir; say(P[last + 1].way); } const f = P[b.k], d = f?.bar ? (f.x + f.way * f.bar - b.x) * b.dir : NaN; if (duck && !b.air && d < 110 && d > 90) { r.way(0, 1); r.run(1200); r.way(0); } return last >= 11; }); assert.deepEqual(dirs.slice(1, 8), P.slice(1, 8).map((f: any) => f.way)); return off; };
  assert.equal(ride(true), 0); assert.ok(ride(false) > 0);
});
both('flowers (8-4): a hop into one wakes the jar, and Jump as the tall one bows throws him on', (mk) => {
  const r = mk('8-4'), q = r.piece('runs'), R = () => q.runs[q.at]; r.run(3500); r.put(12600, 2150); r.run(3000); r.put(13900, 2200); r.run(200); assert.ok(R().awake < 4); r.runs(1, 6000, () => r.p.x > 14020); r.press('jump', HOLD); r.run(900); r.way(0); assert.equal(R().awake, 4); r.run(3000); assert.ok(r.runs(-1, 5000, () => R().lift >= 0)); r.way(0); assert.ok(r.till(4000, () => R().sits)); const n = q.log.length; r.press('jump', TAP); r.run(1700); assert.ok(q.log.slice(n).some((z: any) => z.what === 'throws'));
});
both('cracked, wheel, push (7-1, 6-7, 7-7): a direction held and let go does what the thumb\'s slide does: crosses, drops a tile, turns the wheel, rolls the stone and lets it settle', (mk) => {
  { const r = mk('7-1'); r.put(2120, 1780); r.run(300); r.runs(1, 4000, () => r.p.x > 2480); assert.ok(r.p.y <= 1781 && r.p.x > 2480); }
  { const r = mk('7-1'), q = r.piece('tiles'); r.put(1680, 1780); r.run(300); const t = q.tiles[0]; r.runs(1, 3000, () => r.p.x > t.x + 25); r.way(-1); r.till(2000, () => r.p.x < t.x - 30); r.way(0); r.run(2000); assert.equal(q.runs[0].phase, 'down'); assert.equal(r.p.y, 1780); }
  { const r = mk('6-7'), w = r.piece('wheels').wheels[0], d = r.piece('tides').tides[0]; r.put(3980, 1500); r.run(300); assert.ok(r.runs(-1, 8000, () => w.done)); r.way(0); r.run(6000); assert.ok(d.y < 1530); }
  { const r = mk('7-7'), s = r.piece('stones').stones[0].r; r.put(340, 840); r.run(300); assert.ok(r.runs(1, 6000, () => s.phase === 'roll')); assert.ok(r.till(3000, () => s.x > 430)); r.way(0); r.run(1500); assert.equal(s.phase, 'sleep'); }
});
both('still, the pod (6-6): everything let go beside it, and Flicker comes and sits in it', (mk) => {
  const r = mk('6-6'), q = r.piece('lanterns'); r.run(300); r.put(6960, 770); r.run(200); r.runs(1, 3000, () => r.p.x > 7120); r.way(0); assert.ok(r.till(5000, () => q.mode === 'sit')); assert.equal(q.seat, 0);
});
both('shimmy (2-5, 3-5, 4-4): down lets go, and so does Jump. HALF on 4-4: a jump straight up off its lines comes down into the line again', (mk) => {
  for (const s of ['2-5', '3-5', '4-4']) for (const how of ['down', 'jump'] as const) { const r = mk(s), q = r.r.ropes[0]; r.r.hang(q, (q.x0 + q.x1) / 2, q.y + 60); r.clear(); r.input.source = r.dev; r.run(400); assert.ok(r.p.hanging); if (how === 'down') { r.way(0, 1); r.run(300); r.way(0); } else r.press('jump', TAP); let left = false; r.run(1600, () => { left ||= !r.p.hanging; }); assert.ok(left, 'off it'); assert.equal(!!r.p.hanging, s === '4-4' && how === 'jump', `${s}, ${how}, a moment later`); }
});
