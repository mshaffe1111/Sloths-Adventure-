/**
 * THE KNOCK AT THE FOOT OF A SMALL CLIMB, AND HIS FRIEND ASLEEP AT HIS DOOR (twoWays.ts StoneRow.climb, WaysRow.asleep, ChangeRow.foot; ENG-W78, the lead 12-23), the rule and the real engine (toy 7-43).
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { harks, newWays, restWays, shutHolds, stepWays, WAYS, waysFaults, waysMoments, type Him, type WaysEvent, type WaysRow } from './twoWays.ts';
import { layDirect } from './direct/lay.ts';
import { FOOT, FOOT_TOY, footLayout, footRow } from './direct/footHarness.ts';
import { TOWER, WAYS_ROW } from './direct/waysHarness.ts';
import { missFaults } from './missFall.ts';
import { breathNow } from './faceStone.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { NINE, NINE_TOY, nineLayout } from './direct/nineHarness.ts';
import { cheat, climbs, climber, onFoot } from '../../tools/inspect/footPlay.ts';

const DT = 1 / 30, { x, y } = FOOT, BOTH = [false, true];
function play(easy = false, change: Partial<WaysRow> = {}) {
  const row = { ...footRow(easy ? 'easy' : 'normal'), ...change }, s = newWays(row), log: Array<{ t: number; what: WaysEvent; id: string }> = [], him: Him = { x: x(-60), y: y(0), grounded: true, facing: 1, pushes: false, taps: false, stone: -1, crack: -1 };
  const run = (secs: number, more: Partial<Him> = {}) => { Object.assign(him, { pushes: false, taps: false, stone: -1, sees: undefined }, more); for (let k = 0; k < Math.round(secs / DT); k++) { stepWays(row, s, DT, him, easy, (what, id) => log.push({ t: s.t, what, id })); him.taps = him.pushes = false; } };
  return { row, s, log, run, at: (w: WaysEvent, id?: string) => log.find((q) => q.what === w && (id === undefined || q.id === id))?.t ?? NaN, n: (w: WaysEvent) => log.filter((q) => q.what === w).length };
}
/** his friend is where he pushes from, awake, and nothing else has happened */
function ready(easy = false) { const p = play(easy, { asleep: undefined }); Object.assign(p.s, { at: 'in1', x: x(510), y: y(FOOT.his) }); p.s.shut[0] = 1; p.s.liftY[0] = y(FOOT.his); return p; }
const KNOCK = { x: x(272), y: y(0), facing: 1, pushes: true }, LEDGE = { x: x(50), y: y(150), facing: 1 };

test('he sleeps until he is knocked on, or any wall by him is: a breath, his eyes, a look, and he goes in by himself; his door is shut to Pokey from the start, and shuts behind him', () => {
  for (const easy of BOTH) for (const wall of [false, true]) {
    const p = play(easy); p.run(6, { x: x(180) }); assert.ok(p.s.doing === 'sleeps' && p.s.eyes === 0 && shutHolds(p.s, 0, p.row), 'he sleeps on, however long Pokey stands there');
    p.run(0.1, { x: x(100), taps: true }); p.run(0.1, { x: x(180), facing: -1, taps: true }); assert.equal(p.n('hears'), 0, 'too far off, or his back to him');
    p.run(DT, wall ? KNOCK : { x: x(180), facing: 1, taps: true }); assert.equal(p.n('hears'), 1); p.run(12, { x: x(180), facing: 1 });
    assert.ok(Math.abs(p.at('wakes') - p.at('hears') - breathNow(easy)) < 0.1 && Math.abs(p.at('changes') - p.at('wakes') - (wall ? WAYS.looked : WAYS.looks)) < 0.12, `${p.log.map((q) => `${q.t.toFixed(1)} ${q.what}`)}`);
    assert.ok(p.s.at === 'in1' && p.s.y === y(FOOT.his) && Math.abs(p.at('lifts') - p.at('there', 'in0')) < 0.05 && (p.s.doing as string) === 'waits' && p.s.shut[0] === 1 && p.at('shut') >= p.at('there', 'in0'), `in, and it is shut: ${p.s.at} ${p.s.doing} ${p.s.shut[0]}, ${p.log.map((q) => `${q.t.toFixed(1)} ${q.what} ${q.id}`)}`); assert.equal(p.n('hears'), 1);
  }
  // (awake already, thanked in 7-5: he looks at Pokey when he comes, and goes; not while he is far off)
  const w = play(false, { asleep: undefined }); w.run(5, { x: x(-300) }); assert.equal(w.s.at, 'out0'); w.run(4, { x: x(110) }); assert.equal(w.s.at, 'in1'); assert.ok(!waysMoments([w.row]).includes('ways:foot:awake') && waysMoments([play().row]).includes('ways:foot:awake'));
});

test('whatever he is asked for while he sleeps, or before he is there, is kept: the stone; and, where his floor does not go by itself, the face', () => {
  const q = footRow('normal'), p = play(false, { changes: q.changes.map((c) => ({ ...c, foot: true })), treads: [{ id: 'in', x0: x(20), x1: x(80), floor: y(0), by: 'in0' }, ...q.treads] }); p.run(DT, KNOCK); assert.ok(p.n('kept') === 1 && p.n('hears') === 1, 'one knock for both'); p.run(0.2, { x: x(50) }); assert.equal(p.n('tread'), 1); p.run(14, LEDGE);
  assert.ok(p.at('there', 'in1') > p.at('there', 'in0') && p.at('pushes', 'S') > p.at('there', 'in1') && p.s.stones[0].out === 1, p.log.map((q) => `${q.t.toFixed(1)} ${q.what} ${q.id}`).join(', '));
});

test('knocked awake at the wall he hurries, that once: whoever climbs at once has under four seconds to stand up there, on Easy too', () => {
  for (const easy of BOTH) { const p = play(easy); p.run(DT, KNOCK); p.run(1.9, { x: x(150), y: y(0) }); const there = p.s.t; p.run(9, LEDGE); const t = p.at('out', 'S') - there; assert.ok(t < 3.9 && t > 2, `${easy}: ${t.toFixed(1)} s`); }
  // (knocked on himself, with nothing asked, he looks at Pokey and walks)
  const w = play(); w.run(DT, { x: x(180), facing: 1, taps: true }); w.run(9, { x: x(180) }); assert.ok(Math.abs(w.at('there', 'in0') - w.at('changes') - (510 - FOOT.friend) / 190) < 0.1);
});

test('WHO HEARD IT: he looks down at once to where Pokey knocked under him, and up to a knock over him', () => {
  const p = ready(); p.run(DT, KNOCK); assert.equal(harks(p.row, p.s), 1); p.run(WAYS.hark + 0.1, LEDGE); assert.equal(harks(p.row, p.s), 0, 'then to the wall'); assert.equal(p.s.face, -1);
});

test('YOU FIRST: knocked for from a floor he is not on yet, he looks up to where he is wanted, and the face that would send him there stirs, till Pokey treads on it; then he goes, and answers', () => {
  const r = footRow('normal'), row = { asleep: undefined, changes: r.changes.map((c) => ({ ...c, foot: true as const })), treads: [{ id: 'in', x0: x(20), x1: x(80), floor: y(0), by: 'in0' }, ...r.treads] }, there = () => { const p = play(false, row); Object.assign(p.s, { at: 'in0', x: x(510), y: y(0) }); p.s.shut[0] = 1; return p; };
  const p = there(); p.run(3, { x: x(150) }); assert.ok((p.s.first as number) === -1 && p.n('you first') === 0, 'nobody has knocked'); p.run(DT, KNOCK); p.run(0.4, LEDGE); assert.equal(p.s.first as number, -1, 'not at once'); p.run(20, LEDGE);
  assert.ok((p.s.first as number) === 0 && harks(p.row, p.s) === -1 && p.n('you first') === 1 && p.s.idle < 0.1 && p.n('pushes') === 0, `${p.s.first}, ${harks(p.row, p.s)}`); assert.ok(waysMoments([p.row]).includes('ways:foot:first:in'));
  p.run(0.2, { x: x(50), y: y(0) }); assert.equal(p.s.first as number, -1, 'he has trodden on it'); p.run(6, LEDGE); assert.ok(p.at('pushes', 'S') > p.at('there', 'in1') && harks(p.row, p.s) === 0);
  // (trodden on first, as it should be: nobody says a thing)
  const q = there(); q.run(0.2, { x: x(50), y: y(0) }); q.run(DT, KNOCK); q.run(9, LEDGE); assert.ok(q.n('you first') === 0 && q.n('out') === 1);
});

test('THE STONE AT THE END OF HIS CLIMB comes a breath after the knock; as long as he is on the climb it stays, however slow he is; back at the foot its time runs, and a knock brings it again', () => {
  for (const easy of BOTH) {
    const p = ready(easy); p.run(DT, KNOCK); p.run(60, LEDGE); assert.ok(Math.abs(p.at('out', 'S') - p.at('knock', 'S') - breathNow(easy) - WAYS.slide) < 0.12 && p.n('in') === 0 && p.s.stones[0].out === 1, 'a minute on the ledge');
    p.run(WAYS.out - 0.5, { x: x(230), y: y(0) }); assert.equal(p.n('in'), 0); p.run(1.2, { x: x(230), y: y(0) }); assert.equal(p.n('in'), 1); p.run(DT, KNOCK); p.run(4, LEDGE); assert.equal(p.s.stones[0].out, 1);
    // (up on the next floor he is on no climb of its any more)
    p.run(WAYS.out + 1, { x: x(50), y: y(FOOT.stone[2]) - 260 }); assert.equal(p.n('in'), 2);
  }
  // (one that is not at a climb's end goes in as ever)
  const q = play(false, { asleep: undefined, stones: [{ ...footRow('normal').stones[0], climb: undefined, ahead: true }] }); Object.assign(q.s, { at: 'in1', x: x(510), y: y(FOOT.his) }); q.run(DT, KNOCK); q.run(9, LEDGE); assert.equal(q.n('in'), 1);
});

test('it does not come before it is in the picture; but he is never left without it', () => {
  for (const easy of BOTH) {
    const low = { sees: y(FOOT.stone[2]) + 10 }, high = { sees: y(FOOT.stone[2]) - 60 };
    const a = ready(easy); a.run(DT, KNOCK); a.run(breathNow(easy) + 0.8, { x: x(230), y: y(0), ...low }); assert.equal(a.n('pushes'), 0); a.run(0.1, { ...LEDGE, ...high }); assert.equal(a.n('pushes'), 1, 'as soon as he can see it');
    const b = ready(easy); b.run(DT, KNOCK); b.run(9, { x: x(230), y: y(0), ...low }); const t = b.at('pushes', 'S') - b.at('knock', 'S') - breathNow(easy); assert.ok(t > WAYS.unseen - 0.1 && t < WAYS.unseen + 0.1, `${t.toFixed(2)} s`);
    // (a kept knock too)
    const c = play(easy); c.run(DT, KNOCK); c.run(0.2, { x: x(50), ...low }); c.run(20, { x: x(230), y: y(0), ...low }); assert.ok(c.at('pushes', 'S') > 0);
  }
});

test('ON THE ENGINE every hand gets up, both settings, both ways up, whether he climbs at once or watches from the foot; who climbs at once stands under a second for it; his friend is beside the stone he pushes', () => {
  for (const s of ['normal', 'easy'] as const) for (const held of ['upright', 'sideways'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) for (const late of [false, true]) for (const seed of [1, 2, 3]) {
    const r = climbs(who, s, seed, late, held); assert.ok(r.up && r.falls === 0 && r.knocks === 1, `${s} ${held} ${who} ${late} ${seed}: ${JSON.stringify(r)}`); if (!late) assert.ok(r.waited < 1, `${s} ${held} ${who}: ${r.waited.toFixed(1)} s`);
  }
  onFoot('normal', () => { const q = climber(), r = q.k.rows[0], by = r.stands.find((k) => k.id === r.stones[0].by)!; assert.ok(by.floor - r.stones[0].y > 0 && by.floor - r.stones[0].y < 74, 'at the height of his spear'); });
});

test('NOBODY GETS UP WITHOUT IT: any thumb, the stone never out; on Easy neither. And he does not get through the low door', () => {
  for (const s of ['normal', 'easy'] as const) for (let i = 1; i <= 12; i++) { const c = cheat(s, i, 25); assert.ok(c.stood < FOOT.storey - 100 && c.stood > 100, `${s} ${i}: he stood ${c.stood} up`); assert.ok(c.right < 300, `${s} ${i}: he was at ${c.right.toFixed(0)}, in the wall`); }
});

test('PUT BACK AT A FLAG halfway up: his friend stands awake at that flag\'s place, and all under them is as they left it; at the foot all is as at first', () => {
  onFoot('normal', () => {
    const q = climber(), host = (q.r.e as unknown as { pieceHost: Parameters<typeof q.k.respawn>[0] }).pieceHost, back = (h: number) => { Object.assign(q.p, { x: x(120), y: y(h), vx: 0, vy: 0, grounded: true }); q.k.respawn(host); };
    back(FOOT.storey); let s = q.s(); assert.ok(s.at === 'in1' && s.doing === 'waits' && s.eyes === 1 && s.shut[0] === 1 && s.liftY[0] === y(FOOT.his) && !s.stones[0].good, `${s.at} ${s.doing}`); for (let i = 0; i < 45; i++) q.frame(); assert.equal(q.s().at, 'in1');
    // (and on they go: the face up there, and he comes)
    for (let i = 0; i < 150 && q.s().at !== 'in2'; i++) q.frame(q.X() > 55 ? { left: true } : {}); assert.equal(q.s().at, 'in2'); assert.ok(q.s().stones[0].good); back(0); s = q.s(); assert.ok(s.at === 'out0' && s.doing === 'sleeps' && s.shut[0] === 0);
  });
});

test('put back high up the tower: every stone under that flag is out for good, every face done, every window under him shut; above him all is as at first', () => {
  const r: WaysRow = { ...WAYS_ROW, rests: [{ floor: TOWER.y(720), at: 'out3' }] }, s = restWays(r, TOWER.y(720)), i = (id: string) => r.stands.findIndex((q) => q.id === id), under = (by: string) => i(by) < i('out3');
  r.stones.forEach((q, k) => assert.ok(s.stones[k].good === under(q.by) && s.stones[k].out === (under(q.by) ? 1 : 0), q.id)); r.treads.forEach((q, k) => assert.equal(s.treads[k].done, under(q.by), q.id)); assert.deepEqual([s.at, s.shut[0], s.liftY[0], s.liftY[1]], ['out3', 1, TOWER.y(480), TOWER.y(720)]);
  assert.equal(restWays(r, TOWER.y(0)).at, 'in0', 'no flag of theirs here');
});

test('STOREY 9: down past its first tile costs the climb back, and a heart on Normal, none on Easy; the heart under it stays for whoever is hurt, and comes again after every second fall that cost him one (the lead, 12-23); earned while the last still lies there, it is kept for him; never under his feet', () => {
  for (const s of BOTH) {
    setDifficulty(s ? 'easy' : 'normal'); DIRECT_LEVELS[NINE_TOY] = { id: NINE_TOY, layouts: [{ normal: nineLayout('normal'), easy: nineLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(NINE_TOY), () => {
        const sim = new RealPlay(NINE_TOY, 1), p = sim.p, e = sim.e as unknown as { collectibles: Array<{ type: string; collected: boolean }>; loseLife: (w: string) => void }, G = NINE.foot, X = NINE.x, full = p.hp, H = () => e.collectibles.filter((c) => c.type === 'heart'); sim.safe = false; sim.wait(0.5);
        const falls = (h: number) => { sim.stand(X(180), G - h); sim.frame({}); sim.wait(2.2); assert.ok(p.grounded && p.y === G, `down at ${G - p.y}`); }, hard = NINE.tiles[2][2];
        // (at full health he walks past it, and it stays)
        assert.equal(H().length, 1); const over = () => { sim.stand(X(80), G); for (let i = 0; i < 20; i++) sim.frame({ left: true }); }, lies = () => !H()[0].collected; over(); assert.ok(lies());
        for (let i = 0; i < 3; i++) falls(NINE.tiles[0][2]); assert.equal(p.hp, full, 'off the first tile nothing');
        if (s) { for (let i = 0; i < 4; i++) falls(hard); assert.equal(p.hp, full); p.hp = full - 2; over(); assert.ok(!lies()); falls(hard); assert.ok(!lies(), 'on Easy no fall costs, and none earns one'); return; }
        falls(hard); assert.equal(p.hp, full - 1); over(); assert.ok(!lies() && p.hp === full, 'after the first he has it'); sim.stand(X(200), G); sim.wait(1); assert.ok(!lies(), 'one fall, one heart');
        falls(hard); assert.ok(lies(), 'the second fall'); assert.equal(p.hp, full - 1); falls(hard); falls(hard); assert.equal(p.hp, full - 3); over(); assert.ok(p.hp === full - 2 && !lies(), 'not under his feet'); sim.stand(X(200), G); sim.wait(0.2); assert.ok(lies(), 'and the one that was kept for him'); over(); assert.equal(p.hp, full - 1);
        // (six falls and none taken: three are his, one after the other)
        for (let i = 0; i < 6; i++) { p.hp = full; falls(hard); } p.hp = full - 3; for (let i = 0; i < 3; i++) { assert.ok(lies(), `the ${i + 1}. of three`); over(); sim.stand(X(200), G); sim.wait(0.2); } assert.equal(p.hp, full);
        sim.stand(X(200), G); sim.wait(1); assert.ok(!lies()); e.loseLife('pit'); sim.wait(3); assert.ok(!lies(), 'a lost life brings none');
      });
    } finally { setDifficulty('normal'); delete DIRECT_LEVELS[NINE_TOY]; }
  }
  const row = { x0: 0, x1: 300, y: 0 }, fl = [{ x0: 0, x1: 300, y: 0 }]; assert.deepEqual(missFaults({ ...row, heart: { x: 30, every: 2 } }, fl), []); assert.match(missFaults({ ...row, heart: { x: 400, every: 2 } }, fl).join(), /does not lie on it/); assert.match(missFaults({ ...row, heart: { x: 30, every: 0 } }, fl).join(), /1 or more/);
});

test('THE TOP: side by side he looks down once, turns, and his friend is there; the breath over, the moss, and the door goes in; only then does the level end, as he walks into it; whatever his thumbs do', () => {
  for (const s of ['normal', 'easy'] as const) for (const mash of [false, true]) onFoot(s, () => {
    const q = climber(), e = q.r.e as unknown as { pieceHost: Parameters<typeof q.k.respawn>[0]; exitTotemReached: boolean }; Object.assign(q.p, { x: x(120), y: y(FOOT.storey), vx: 0, vy: 0, grounded: true }); q.k.respawn(e.pieceHost); let n = 0;
    // (his friend not there yet: over at the door nothing happens, however long)
    Object.assign(q.p, { x: x(FOOT.last), y: y(FOOT.storey), vx: 0, vy: 0, grounded: true }); for (let i = 0; i < 90; i++) q.frame(); assert.ok(!e.exitTotemReached && q.s().inward === 0 && !q.k.stops()); Object.assign(q.p, { x: x(120), y: y(FOOT.storey) });
    while (q.s().at !== 'in2' && n++ < 200) q.frame(q.X() > 55 ? { left: true } : {}); Object.assign(q.p, { x: x(400), y: y(FOOT.storey), vx: 0, vy: 0, grounded: true }); while (!(q.s().end >= 0) && n++ < 400) q.frame({ right: true });
    const t0 = q.t, at = q.X(), faces: Array<[number, number]> = []; let walked = 0; for (let i = 0; i < 200 && !e.exitTotemReached; i++) { q.frame({ right: true, ...(mash ? { press: i % 5 === 0, jump: i % 5 < 3 } : {}) }); if (!q.s().ended) { faces.push([q.t - t0, q.p.facing]); walked = Math.max(walked, Math.abs(q.X() - at)); assert.ok(q.s().idle < 0.1 && q.s().face === -1, 'he is on his feet, and looks at him'); } }
    const when = (w: string) => q.k.log.find((l) => l.what === w)!.t, L = ['looks down', 'turns', 'both up', 'door'].map(when); assert.ok(L.every((t, i) => !i || t > L[i - 1])); assert.ok(Math.abs(L[2] - L[0] - breathNow(s === 'easy')) < 0.1 && Math.abs(L[1] - L[0] - WAYS.down) < 0.1 && Math.abs(L[3] - L[2] - WAYS.door) < 0.1);
    assert.ok(faces.filter(([t]) => t > 0.1 && t < WAYS.down - 0.1).every(([, f]) => f === -1) && faces.filter(([t]) => t > WAYS.down + 0.1).every(([, f]) => f === 1), `${s} ${mash}`); assert.ok(walked < 12, `he stands: ${walked.toFixed(0)} px`); assert.ok(e.exitTotemReached && q.t - t0 < 4.8, `${s} ${mash}: over after ${(q.t - t0).toFixed(1)} s`);
  });
});

test('rows laid wrong say so', () => {
  const r = footRow('normal'); assert.deepEqual(waysFaults(r), []); assert.match(waysFaults({ ...r, starts: 'in0' }).join(), /his own door at the foot is at 'out0', and he waits at 'in0'/); assert.match(waysFaults({ ...r, stones: r.stones.map((q) => ({ ...q, climb: undefined })) }).join(), /over 151 he does not get up safely/);
  assert.match(waysFaults({ ...r, ends: { ...r.ends, door: { x: x(540), edge: 1 } } }).join(), /his friend stands in it/); const L = footLayout('normal'); assert.throws(() => layDirect(threadFixtureLevel(FOOT_TOY), { ...L, endsSelf: undefined }, 'normal'), /a tower's last door ends its level by itself/);
  assert.match(waysFaults({ ...r, lifts: [{ ...r.lifts[0], through: ['in1', 'in2'] }] }).join(), /no lift goes up from 'in0'/); assert.match(waysFaults({ ...r, rests: [{ floor: 0, at: 'no' }] }).join(), /the flag at y 0: he has no stand 'no'/); assert.match(waysFaults({ ...r, changes: r.changes.map((c) => ({ ...c, foot: true as const })) }).join(), /he would stay at 'in0' for good/);
});
