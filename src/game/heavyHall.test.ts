/** WHOEVER WAKES COMES ALONG (heavyHall.ts, sentryMan.ts, pieces/sentryPiece.ts; ENG-W7SENTRY), on the real engine at 30 frames and its toy (7-95): SCOUT-W7's plan, w7-toys.md part 2. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALONG, ALONG_TOY, alongRoomsLayout, alongToyLayout, ROOMS } from './direct/alongHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { layDirect } from './direct/lay.ts';
import { dentsOf, HEAVY, heavyOver, type HeavyRow } from './heavyHall.ts';
import type { DirectLayout } from './direct/lay.ts';
import { along, AT, goer, onAlong } from '../../tools/inspect/alongPlay.ts';
import { SENTRY, Sentries } from './sentryMan.ts';
import { archesOf, GALLERY, litBy } from './sentryHall.ts';
import type { Platform } from './types.ts';

const BOTH = ['normal', 'easy'] as const, ONE = 0, DUSTY = 1, TWO = 2, C = ALONG.cracks;
const did = (q: ReturnType<typeof goer>, w: string) => q.k.log.filter((e) => e.what === w).length;

test('ONE AT A TIME: he stops on the firm step, and they come over one by one, each after a look down; never two of them on a tile, and nobody goes down', () => {
  assert.equal(HEAVY.holds, 1.1); assert.ok(heavyOver(110) < 0.8);
  for (const s of BOTH) onAlong(s, () => {
    let both = 0, looks = 0; const q: ReturnType<typeof goer> = goer(() => { for (const c of q?.k.hall!.tiles ?? []) if (q.k.men.men.filter((m) => !m.pit && Math.abs(m.y - c.floor) < 5 && m.x + 14 > c.x0 && m.x - 14 < c.x1).length > 1) both++; if (q?.k.men.men.some((m) => m.peer && m.down > 0.5)) looks++; });
    q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.knock(TWO); const over = (x: number) => () => [ONE, TWO].every((i) => q.k.men.men[i].x > x);
    for (const i of [3, 4, 5]) { q.to(C[i][1] + 95); const t = q.t; assert.ok(q.wait(over(C[i][1]), 6), `${s}: they come over tile ${i}`); assert.ok(q.t - t < 3.2, `${s}: he waits ${(q.t - t).toFixed(1)} s on the step`); }
    assert.ok(both === 0 && did(q, 'sinks') === 0 && did(q, 'breaks') === 0, `${s}: ${both} frames with two on a tile, ${did(q, 'sinks')} down`); assert.ok(looks > 10, 'he looks down before he steps on it'); q.to(AT); q.wait(() => q.k.hall!.count === 2, 5);
    const [a, b] = [ONE, TWO].map((i) => q.k.men.men[i].x - ALONG.plate[0]).sort((u, v) => u - v); assert.ok(Math.abs(a - dentsOf(2)[0]) < 2 && Math.abs(b - dentsOf(2)[1]) < 2, `each in his own dent: ${a.toFixed(0)}, ${b.toFixed(0)}`);
  });
});

test('HE RUNS, AND THEY ALL RUN AFTER HIM: two of them on one tile, and it goes: down in the sand, out by the ramp on the left, sand out of their ears, along again by themselves; nobody is hurt', () => {
  for (const s of BOTH) onAlong(s, () => {
    const q = goer(), hp = q.r.p.hp; q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.knock(TWO); const L = [q.k.men.men[ONE], q.k.men.men[TWO]];
    q.to(C[5][1] + 60); q.wait(() => did(q, 'sinks') > 0, 4); assert.equal(did(q, 'sinks'), 2, `${s}: both of them`); let deep = 0; q.wait(() => { deep = Math.max(deep, ...L.map((m) => m.y - ALONG.floor)); return !L[0].pit && !L[1].pit; }, 6);
    assert.ok(Math.abs(deep - HEAVY.deep) < 2 && L.every((m) => m.phase === 'awake' && m.y === ALONG.floor && m.x < C[3][0] - 14) && Math.abs(L[0].x - L[1].x) > 20, `${s}: ${deep.toFixed(0)} px down, out at x ${L.map((m) => m.x.toFixed(0))}`); assert.ok(L.some((m) => m.ears > 0.5), 'he shakes it out of his ears');
    const t0 = q.t; q.wait(() => !q.k.hall!.tiles[3].gone, 5); assert.ok(Math.abs(q.t - t0 - 1) < 0.2, `${s}: they stand there waiting: whole after ${(q.t - t0).toFixed(1)} s`); assert.ok(q.wait(() => L.every((m) => m.x > C[4][1]), 9), `${s}: and they come along, one by one, at ${L.map((m) => m.x.toFixed(0))}`); assert.equal(did(q, 'sinks'), 2); assert.equal(q.r.p.hp, hp);
  });
});

test('ONE FRIEND ALONE never goes down, hop or run: a tile bears him and settles; one Pokey trod on is gone before he comes, and he waits at its edge', () => {
  for (const s of BOTH) for (const hops of [true, false]) onAlong(s, () => {
    const q = goer(); q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.to(1560, () => hops); assert.ok(q.wait(() => q.k.men.men[ONE].x > C[2][1] + 24, 12), `${s} ${hops}: he is with him`); assert.equal(did(q, 'sinks'), 0); assert.equal(did(q, 'breaks'), hops ? 0 : 3); if (hops) assert.equal(did(q, 'settles'), 3);
  });
});

test('NOBODY STANDS AT THE DOOR FOR LONG: wherever they were and whatever they were doing, it is open four seconds after he stands there; out of the picture they are brought nearer, never in it', () => {
  for (const s of BOTH) for (const tile of [0, 2, 3, 4, 5]) for (const sand of [false, true]) onAlong(s, () => {
    const q = goer(), h = q.k.hall!, M = q.k.men, L = [ONE, TWO].map((i) => M.men[i]); q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.knock(TWO); L.forEach((m) => { m.row = { ...m.row, comes: undefined }; }); q.to(AT, undefined, 9);
    L.forEach((m, i) => { m.row = { ...m.row, comes: true }; Object.assign(m, { x: C[tile][0] - 20 - 34 * i + (sand ? 110 : 0), y: ALONG.floor }); if (sand) M.sink([ONE, TWO][i], { x0: C[tile][0], floor: ALONG.floor, deep: HEAVY.deep }); }); (q.k as unknown as { doorT: number }).doorT = 0;
    let t = 0, was = L.map((m) => m.x); while (!h.open && t < 9) { q.frame(); t += 1 / 30; L.forEach((m, i) => { if (Math.abs(m.x - was[i]) > 20) assert.ok(m.x < q.r.p.x - 450, `${s}: he pops up in the picture, at ${m.x.toFixed(0)}`); }); was = L.map((m) => m.x); }
    assert.ok(t < (s === 'easy' ? 4.6 : 4.35), `${s}, tile ${tile}${sand ? ', in the sand' : ''}: ${t.toFixed(1)} s`);
  });
  // (who ran past the third and woke only the first: the first wakes him on the way)
  for (const s of BOTH) { const q = along('past', s); assert.ok(q.out && q.still < 4.6, `${s}: ${q.still.toFixed(1)} s still at ${q.stillAt.toFixed(0)}`); }
});

test('WHEREVER HE STOPS AT A DOOR, IT OPENS: on every spot of the plate, short of it and right before the face; doors for one, two and three; he stands, and does nothing else (DIRECT-63, 12-23)', () => {
  for (const s of BOTH) for (const n of [0, 1, 2]) {
    const slow: string[] = [];
    for (let off = -56; ; off += 4) {
      const last = onAlong(s, () => {
        const q = goer(undefined, []), p = q.r.p, M = q.k.men, h = q.k.halls[n], P = h.row.plate, x = P.x0 + off; q.wait(() => p.grounded, 1); for (let i = 0; i < n; i++) q.k.halls[i].staysOpen();
        const put = (at: number) => Object.assign(p, { x: at, y: P.floor, vx: 0, vy: 0, grounded: true }); put(P.x0 - 140); M.men.forEach((m, i) => { m.row = { ...m.row, dust: undefined }; if (i <= n) Object.assign(m, { phase: 'awake', eyes: 1, dust: 0, x: P.x0 - 172 - 32 * i, y: P.floor }); }); q.wait(() => false, 1); assert.equal(q.k.hall, h);
        q.to(x - 8, undefined, 4); put(x); let t = 0; while (!h.open && t < 12) { q.frame(); t += 1 / 30; } if (!(t < (s === 'easy' ? 4.6 : 4.35)) || Math.abs(p.x - x) > 2) slow.push(`${off}: ${t.toFixed(1)} s, he is at ${(p.x - P.x0).toFixed(0)}, they at ${M.men.slice(0, n + 1).map((m) => (m.x - P.x0).toFixed(0))}`); return x + 4 > h.row.door - 22;
      }, true); if (last) break;
    }
    assert.deepEqual(slow, [], `${s}, the door for ${n + 1}`);
  }
});

test('WHEREVER HE STOPS AT A DOOR, IT OPENS: on every spot of the plate, short of it and right before the face; doors for one, two and three; he stands, and does nothing else (DIRECT-63, 12-23)', () => {
  for (const s of BOTH) for (const n of [0, 1, 2]) {
    const slow: string[] = [];
    for (let off = -56; ; off += 4) {
      const last = onAlong(s, () => {
        const q = goer(undefined, []), p = q.r.p, M = q.k.men, h = q.k.halls[n], P = h.row.plate, x = P.x0 + off; q.wait(() => p.grounded, 1); for (let i = 0; i < n; i++) q.k.halls[i].staysOpen();
        const put = (at: number) => Object.assign(p, { x: at, y: P.floor, vx: 0, vy: 0, grounded: true }); put(P.x0 - 140); M.men.forEach((m, i) => { m.row = { ...m.row, dust: undefined }; if (i <= n) Object.assign(m, { phase: 'awake', eyes: 1, dust: 0, x: P.x0 - 172 - 32 * i, y: P.floor }); }); q.wait(() => false, 1); assert.equal(q.k.hall, h);
        q.to(x - 8, undefined, 4); put(x); let t = 0; while (!h.open && t < 12) { q.frame(); t += 1 / 30; } if (!(t < (s === 'easy' ? 4.6 : 4.35)) || Math.abs(p.x - x) > 2) slow.push(`${off}: ${t.toFixed(1)} s, he is at ${(p.x - P.x0).toFixed(0)}, they at ${M.men.slice(0, n + 1).map((m) => (m.x - P.x0).toFixed(0))}`); return x + 4 > h.row.door - 22;
      }, true); if (last) break;
    }
    assert.deepEqual(slow, [], `${s}, the door for ${n + 1}`);
  }
});

test('THE FORGOTTEN FRIEND: with too few at the door for six seconds the nearest who sleeps on this side of it wakes by himself and comes, yawning; no thanks, no moss, no petal; one after the other, as many as are missing; the first of them too, and after a put-back (READ-1, the lead 12-23)', () => {
  for (const s of BOTH) for (const n of [0, 1, 2]) for (let mask = 1; mask < 1 << (n + 1); mask++) onAlong(s, () => {
    const q = goer(undefined, []), p = q.r.p, M = q.k.men, h = q.k.halls[n], P = h.row.plate, slept = [0, 1, 2].filter((i) => i <= n && mask & (1 << i)), had = (m: string) => (q.r.e as unknown as { moments: string[] }).moments.includes(m); q.wait(() => p.grounded, 1); for (let i = 0; i < n; i++) q.k.halls[i].staysOpen();
    M.men.forEach((m, i) => { m.row = { ...m.row, dust: undefined, id: `f${i}` }; m.dust = 0; if (i <= n && !slept.includes(i)) Object.assign(m, { phase: 'awake', eyes: 1, x: P.x0 - 172 - 32 * i, y: P.floor }); });
    const go = () => { Object.assign(p, { x: P.x0 - 140, y: P.floor, vx: 0, vy: 0, grounded: true }); q.wait(() => false, 1); q.to(h.row.door - 30, undefined, 5); };
    go(); q.wait(() => false, 5); assert.ok(slept.every((i) => M.men[i].phase === 'asleep'), 'not at once'); fell(q, P.x0 - 140); q.wait(() => false, 0.5); assert.ok(slept.every((i) => M.men[i].phase === 'asleep') && M === q.k.men, 'put back: it begins again');
    go(); let t = 0; const seen = new Set<number>(), was = new Map<number, string>(); const H = q.k.halls[n]; while (!H.open && t < 20) { q.frame(); t += 1 / 30; slept.forEach((i) => { const m = M.men[i]; if (m.phase === 'awake' && !seen.has(i)) { seen.add(i); assert.ok((m.yawn ?? 0) > 1 && m.x < p.x, `he yawns: ${s} door ${n + 1} forgot ${slept}, ${i}: ${m.yawn} ${m.x.toFixed(0)} ${p.x.toFixed(0)}`); } assert.notEqual(m.phase, 'moss'); if (was.get(i) === 'inside' && m.phase === 'awake') assert.ok((m.yawn ?? 0) > 1, 'out of the wall he yawns: nobody saw it in there'); was.set(i, m.phase); }); }
    assert.ok(H.open && t > 5.9 + M.breath && t < 6 + M.breath + SENTRY.eyes + 4.4, `${s}, door ${n + 1}, forgot ${slept}: ${t.toFixed(1)} s`);
    slept.forEach((i) => assert.ok(had(`sentry:late:f${i}`) && !had(`sentry:awake:f${i}`) && !had(`sentry:thanked:f${i}`) && M.men[i].late === undefined, `${i}`)); assert.equal(did(q, 'late'), slept.length); assert.equal(did(q, 'petal'), n + 1 - slept.length, 'no petal from him');
  }, true);
  // (he turns round again and again and never stands there for long: it counts together; and nobody past the door wakes for it)
  onAlong('normal', () => { const q = goer(undefined, []), P = q.k.halls[0].row.plate; q.k.men.men[1].x = 420; q.wait(() => q.r.p.grounded, 1); let n = 0; while (!q.k.halls[0].open && n++ < 14) { q.to(P.x1 - 10, undefined, 4); q.wait(() => false, 1.5); q.to(P.x0 - 160, undefined, 4); } assert.ok(did(q, 'late') === 1 && n < 12, `${n}`); assert.ok(q.k.men.men.slice(1).every((m) => m.phase === 'asleep')); }, true);
});

test('HIS FACE is what his line points at: only the late one\'s, awake, on his way and in the picture', () => {
  onAlong('normal', () => {
    const q = goer(undefined, []), P = q.k.halls[0].row.plate, v = (q.r.e as unknown as { camera: { x: number; viewportWidth: number } }).camera; q.wait(() => q.r.p.grounded, 1); q.to(P.x1 - 10); v.x = q.r.p.x - 300; v.viewportWidth = 480; q.k.men.men[0].x = 150; let n = 0, some = 0, off = 0;
    while (!q.k.halls[0].open && n++ < 500) { q.frame(); const m = q.k.men.men[0], g = q.k.guideThings, on = !!m.late && m.phase === 'awake' && m.x > v.x && m.x < v.x + 480; assert.equal(g.length, on ? 1 : 0); if (on) { some++; assert.ok(g[0].kind === 'sentry' && g[0].x === m.x && g[0].y === m.y - 48); } else if (m.late && m.phase === 'awake') off++; }
    assert.ok(some > 10 && off > 0, `${some} ${off}`);
  }, true);
});

test('A KNOCK IS FOR WHO SLEEPS: the friend right behind him does not take it, whichever way round he stands; with nobody asleep in reach it goes to whoever is there; a sleeper a step too far stirs, friend or no friend', () => {
  const s = new Sentries([{ x: 100, floor: 800, comes: true, awake: true }, { x: 150, floor: 800, comes: true }, { x: 60, floor: 800, dust: 2 }], false); assert.equal(s.near(105, 800, 1), 1); assert.equal(s.near(95, 800, 1), 1); assert.equal(s.near(105, 800, -1), 2); s.men[1].phase = 'awake'; assert.equal(s.near(105, 800, 1), 0);
  onAlong('normal', () => { const q = goer(), M = q.k.men.men; q.wait(() => q.r.p.grounded, 1); Object.assign(M[ONE], { phase: 'awake', eyes: 1 }); const x = M[DUSTY].x; q.to(x - 130); q.wait(() => false, 1.5); M[ONE].x = q.r.p.x + 40; q.frame({ right: true }); q.frame({ punch: true }); q.frame(); assert.ok(did(q, 'stirs') === 1 && did(q, 'knock') === 0); q.to(x - 45); q.wait(() => false, 1.5); assert.ok(Math.abs(M[ONE].x - q.r.p.x) < 45, 'his friend is right behind him'); q.frame({ right: true }); q.frame({ punch: true }); q.frame(); assert.equal(q.k.log.filter((e) => e.what === 'knock').at(-1)?.who, DUSTY); });
});

test('NO WINDOW for who sleeps past the shut door: he cannot get to him; the one he has forgotten on this side has his', () => {
  onAlong('normal', () => { const q = goer(undefined, []), M = q.k.men.men, P = q.k.halls[0].row.plate; q.wait(() => q.r.p.grounded, 1); q.to(P.x1 - 10); M[0].x = 100; q.wait(() => false, 3.6); const v = { x: q.r.p.x - 240, y: 0, w: 480, h: 900, zoom: 1 }; assert.deepEqual(q.k.behind(v).map((b) => [M.indexOf(b.m), b.side]), [[0, -1]]); q.k.halls[0].open = true; assert.ok(q.k.behind(v).some((b) => b.side === 1), 'open, he may see them'); }, true);
});

test('PUT BACK PAST A DOOR he only flew through, it stands open behind him: it is never shut on him', () => {
  for (const s of BOTH) onAlong(s, () => { const R = ROOMS, q = goer(undefined, []), { k } = q; q.wait(() => q.r.p.grounded, 1); k.halls[0].open = true; assert.ok(!k.halls[0].through); fell(q, R.doors[0] + 125); q.wait(() => false, 0.5); assert.ok(k.halls[0].open && k.halls[0].through && k.halls[0].door.broken && k.hall === k.halls[1]); }, true);
});

test('WHO WAS MINDED: each who comes clean shakes a petal out for him, and it comes down to him; who was in the sand sneezes, and has none; once', () => {
  for (const s of BOTH) onAlong(s, () => {
    const q = goer(); q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.knock(TWO); q.k.men.men[TWO].sandy = true; for (const i of [3, 4, 5]) { q.to(C[i][1] + 95); q.wait(() => q.k.men.men[ONE].x > C[i][1] && q.k.men.men[TWO].x > C[i][1], 6); }
    q.to(AT); q.wait(() => q.k.hall!.count === 2, 5); q.wait(() => did(q, 'has it') > 0, 3); assert.ok(did(q, 'petal') === 1 && did(q, 'sneezes') === 1 && did(q, 'has it') === 1, `${s}: ${did(q, 'petal')} shaken out, ${did(q, 'has it')} his, ${did(q, 'sneezes')} sneezed`);
    assert.equal(q.k.log.find((e) => e.what === 'petal')!.who, ONE); q.to(ALONG.door + 80, () => false, 4); q.wait(() => false, 4); assert.equal(did(q, 'petal') + did(q, 'sneezes'), 2);
  });
  for (const [who, petals] of [['sure', 2], ['runs', 0]] as const) { const q = along(who, 'normal'); assert.equal(q.log.filter((e) => e.what === 'has it').length, petals, who); assert.equal(q.log.filter((e) => e.what === 'sneezes').length, 2 - petals, who); }
});

test('TOO FEW AT THE DOOR: three seconds, and he says so; and the window shows who still sleeps', () => {
  onAlong('normal', () => {
    const q = goer(), view = { x: 2300, y: 300, w: 390, h: 844, zoom: 0.89 } as Parameters<typeof q.k.behind>[0]; q.wait(() => q.r.p.grounded, 1); q.to(AT); q.wait(() => false, 2); assert.equal(q.k.line, null); assert.equal(q.k.behind(view).length, 0);
    q.wait(() => false, 1.5); assert.equal((q.k.line as { text: string } | null)?.text, 'It wants two of them.'); assert.deepEqual(q.k.behind(view).map((b) => [b.m.row.id, b.side]), [['first', -1], ['second', -1]]);
  });
});

test('A TILE ALONE: it holds 1.1 s from the first foot, whoever\'s it is; under Pokey too, and out of the sand he hops; it is never whole on top of him', () => {
  onAlong('normal', () => {
    const q = goer(), c = q.k.hall!.tiles[0]; q.wait(() => q.r.p.grounded, 1); q.to(C[0][0] - 30); q.wait(() => false, 0.5); assert.ok(Number.isNaN(c.t), 'beside it is not on it'); Object.assign(q.r.p, { x: C[0][0] - 4, vx: 0 }); q.wait(() => false, 0.2); assert.ok(Number.isNaN(c.t), 'nor is a toe'); q.to(C[0][0] - 30);
    q.to(895, () => false); let t = c.t; while (!c.gone && t < 3) { q.frame(); t += 1 / 30; } assert.ok(Math.abs(t - 1.1) < 0.08, `${t.toFixed(2)} s`); q.wait(() => q.r.p.grounded && q.r.p.y > ALONG.floor + 60, 2); assert.equal(Math.round(q.r.p.y), ALONG.floor + HEAVY.deep); const hp = q.r.p.hp;
    q.wait(() => false, 4); assert.ok(c.gone, 'he is in it: it stays open'); q.to(1050); assert.ok(q.r.p.x > C[0][1] && q.r.p.y === ALONG.floor && q.r.p.hp === hp, `at ${q.r.p.x.toFixed(0)}, ${q.r.p.y}`); q.wait(() => !c.gone, 4); assert.ok(!c.gone && !c.plat.broken);
  });
});

test('THE DOOR WANTS TWO: Pokey alone, both eyes shut; one friend, one eye and no more; both, and it opens a breath after the first of them stood there; one alone comes along again if he goes back', () => {
  for (const s of BOTH) onAlong(s, () => {
    const q = goer(), h = q.k.hall!, n = (): number => h.count; q.wait(() => q.r.p.grounded, 1); q.to(AT); q.wait(() => false, 4); assert.equal(n(), 0); assert.ok(h.eyes[0] === 0 && !h.open && !h.door.broken, 'too light'); q.to(2100, undefined, 3); assert.ok(q.r.p.x < ALONG.door, 'it is shut');
    q.to(440); q.knock(ONE); q.k.men.men[TWO].by = 0; (q.k as unknown as { stood: number }).stood = -99; // (this once no friend's foot wakes him, nor does he wake by himself)
    q.to(AT); q.wait(() => n() === 1, 9); q.wait(() => false, 4); assert.ok(n() === 1 && h.eyes[0] > 0.95 && h.eyes[1] < 0.05 && !h.open, `${s}: ${h.eyes}`);
    assert.ok(q.k.men.men[ONE].stands && Math.abs(q.k.men.men[ONE].x - ALONG.plate[0] - dentsOf(2)[1]) < 2); q.to(1500); q.wait(() => false, 1); assert.ok(n() === 0 && !q.k.men.men[ONE].stands && q.k.men.men[ONE].x < ALONG.plate[0], `${s}: he comes along again, at ${q.k.men.men[ONE].x.toFixed(0)}`);
    q.knock(TWO); q.to(AT); q.wait(() => n() >= 1, 14); let t = 0; while (!h.open && t < 5) { q.frame(); t += 1 / 30; } assert.ok(n() === 2 && Math.abs(t - q.k.men.breath) < 0.1 && h.door.broken, `${s}: ${t.toFixed(2)} s`); assert.equal(q.k.log.filter((e) => e.who === ONE && (e.what === 'petal' || e.what === 'sneezes')).length, 1, 'one petal (or a sneeze), and no second for him who went and came again');
  });
});

test('THEY HOLD IT FOR HIM: he is through, stops, looks back; a breath, two mosses, the flower first; and never a goodbye before that', () => {
  for (const s of BOTH) onAlong(s, () => {
    const q = goer(), h = q.k.hall!; q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.to(1080); q.to(1000); q.frame({ left: true }); q.wait(() => false, 6); assert.equal(did(q, 'goodbye'), 0, 'he only waits for them'); q.knock(TWO); q.to(AT); q.wait(() => h.open, 14); for (let i = 0; i < 40; i++) q.frame({ right: true });
    assert.ok(h.through && q.r.p.facing === -1 && q.r.p.x < ALONG.door + 120, `${s}: at ${q.r.p.x.toFixed(0)}, facing ${q.r.p.facing}`); const up: number[] = []; for (let i = 0; i < 120; i++) { q.frame({ right: true }); for (const k of [ONE, TWO]) if (q.k.men.men[k].moss > 0.3 && did(q, 'goodbye') && !up.includes(k)) up.push(k); }
    assert.equal(did(q, 'goodbye'), 1); assert.deepEqual(up, [ONE, TWO]);
  });
});

test('A FRIEND\'S FOOT wakes a clean sleeper, a breath later, and shivers a dusty one, once, with no present, who sleeps on; the present waits for a knock', () => {
  for (const s of BOTH) onAlong(s, () => {
    const q = goer(), dusty = q.k.men.men[DUSTY], two = q.k.men.men[TWO]; q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.to(ALONG.two + 70); q.wait(() => two.phase !== 'asleep', 6); const n = q.k.log.filter((e) => e.what === 'taps').length; assert.equal(n, 2); assert.ok(!dusty.gift && dusty.phase === 'asleep');
    let t = 0; while (two.phase === 'hears' && t < 5) { q.frame(); t += 1 / 30; } assert.ok(Math.abs(t - q.k.men.breath) < 0.15, `${s}: ${t.toFixed(2)}`); q.wait(() => two.phase === 'awake', 4); assert.equal(two.phase, 'awake');
    q.knock(DUSTY); q.wait(() => !!dusty.gift, 2); assert.ok(dusty.gift); q.wait(() => false, 1.5); assert.equal(Math.round(dusty.gift!.x - dusty.x), 50, 'one step beside him');
  });
});

test('A KNOCK A STEP TOO FAR OFF: he stirs, and sleeps on; from further he does not', () => {
  onAlong('normal', () => {
    const q = goer(), m = q.k.men.men[ONE]; q.wait(() => q.r.p.grounded, 1); q.to(m.x - 260); q.frame({ punch: true }); q.wait(() => false, 0.6); assert.equal(did(q, 'stirs'), 0); q.to(m.x - 150); q.frame({ punch: true }); q.wait(() => false, 0.1); assert.ok(did(q, 'stirs') === 1 && m.stir > 0 && did(q, 'knock') === 0); let peek = 0; q.wait(() => { peek = Math.max(peek, m.peeks); return false; }, 0.7); assert.ok(peek > 0.9 && m.dust === 0, 'no dust on him: one eye comes half open, and no z');
    const d = q.k.men.men[DUSTY]; q.to(d.x + 150); q.frame({ left: true }); q.frame({ punch: true }); q.wait(() => { peek = Math.max(0, d.peeks); return false; }, 0.3); assert.ok(d.stir > 0 && peek === 0, 'dust on him: he only stirs'); assert.equal(d.snores, false, 'and no z: it never reached him'); q.wait(() => false, 4); assert.ok(m.phase === 'asleep' && m.stir === 0);
    // (really knocked on, he shivers and sleeps on: now the z; and none again for the next one too far off)
    q.knock(DUSTY); let z = false; q.wait(() => { z ||= d.snores && d.stir > 0 && d.phase === 'asleep'; return z; }, 5); assert.ok(z, 'a z over one who was knocked on'); q.wait(() => false, 1.5); q.to(d.x - 150); q.frame({ right: true }); q.frame({ punch: true }); q.wait(() => false, 0.1); assert.ok(d.stir > 0 && !d.snores);
  });
});

test('WHO IS DOWN IN THE SAND out of the picture shows in a small window at that edge; not one who is in it, nor one who only walks behind; at the door, one who is waited for', () => {
  onAlong('normal', () => {
    const q = goer(), m = q.k.men.men[ONE], view = (x: number) => ({ x, y: 300, w: 390, h: 844, zoom: 0.89 }) as Parameters<typeof q.k.behind>[0], at = () => [view(m.x - 200), view(m.x + 100), view(m.x - 900)].map((v) => q.k.behind(v).map((b) => b.side)); q.wait(() => q.r.p.grounded, 1); q.knock(ONE);
    assert.deepEqual(at(), [[], [], []]); q.k.men.sink(ONE, { x0: C[0][0], floor: ALONG.floor, deep: HEAVY.deep }); q.frame(); assert.deepEqual(at(), [[], [-1], [1]]); q.wait(() => !m.pit, 4); assert.deepEqual(at(), [[], [], []]);
    q.k.men.haste = true; assert.deepEqual(at(), [[], [-1], [1]]); m.stands = true; assert.deepEqual(at(), [[], [], []]);
  });
});

test('EVERYBODY GETS OUT, and nobody is hurt: the sure hand, who runs over every tile, who runs past the third and touches nothing, and twelve children', () => {
  for (const s of BOTH) {
    const L = [along('sure', s), along('runs', s), along('past', s), ...Array.from({ length: 12 }, (_, i) => along('child', s, i + 1))]; for (const [i, q] of L.entries()) assert.ok(q.out && q.hurt === 0 && q.t < 90, `${s} ${i}: ${q.out} in ${q.t.toFixed(0)} s, hurt ${q.hurt}`);
    assert.equal(L[0].sinks, 0); assert.ok(L[1].sinks > 0); console.log(`    ${s}: sure ${L[0].t.toFixed(0)} s, runs ${L[1].t.toFixed(0)}, past the third ${L[2].t.toFixed(0)}, children ${L.slice(3).map((q) => q.t.toFixed(0)).join(' ')}`);
  }
});

test('NEVER STUCK: any thumb for forty seconds, and then he wakes who sleeps, goes to the door, and is out', () => {
  for (let seed = 1; seed <= 16; seed++) onAlong(seed % 2 ? 'normal' : 'easy', () => {
    let z = seed * 6151; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, q = goer(), h = q.k.hall!; let d = 0, j = 0;
    for (let i = 0; i < 1200 && !h.through; i++) { if (i % 12 === 0) d = rnd() < 0.6 ? 1 : rnd() < 0.5 ? -1 : 0; const press = rnd() < 0.04; if (press) j = 9; q.frame({ right: d > 0, left: d < 0, press, jump: j-- > 0, punch: rnd() < 0.05 }); }
    for (let k = 0; k < 8 && !h.open; k++) { for (const i of [ONE, TWO]) if (q.k.men.men[i].phase === 'asleep') q.knock(i); const last = q.k.men.men.filter((m) => m.row.comes && !m.stands).sort((a, b) => a.x - b.x)[0]; if (last) q.to(last.x + 60); q.to(AT); q.wait(() => h.open, 9); }
    q.to(ALONG.door + 80, () => false, 4); q.wait(() => did(q, 'goodbye') > 0, 5); assert.ok(h.through && did(q, 'goodbye') === 1, `seed ${seed}: at ${q.r.p.x.toFixed(0)}, ${q.k.men.men.map((m) => `${m.phase} ${m.x.toFixed(0)}`).join(', ')}`);
  });
});

test('THREE ROOMS: a door for one, who comes on through it a breath after him; their own way round a hole he leaps, and a door for two; a door for three, and there they stay', () => {
  for (const s of BOTH) onAlong(s, () => {
    const R = ROOMS, q = goer(undefined, [R.crack as unknown as [number, number]]), { men } = q.k.men, had = (m: string) => (q.r.e as unknown as { moments: string[] }).moments.includes(m), up = (i: number) => q.wait(() => men[i].phase === 'awake', 7), breath = q.k.men.breath; q.wait(() => q.r.p.grounded, 1); assert.deepEqual(q.k.halls.map((h) => h.wants), [1, 2, 3]);
    // one friend, one eye in the middle
    q.knock(0); up(0); q.to(R.doors[0] - 25); assert.ok(q.wait(() => q.k.halls[0].open, 6), `${s}: the first door`); assert.ok(had('heavy:open:1') && did(q, 'petal') === 1); q.to(R.doors[0] + 120); let t = 0; while (men[0].holds !== undefined && t < 5) { q.frame(); t += 1 / 30; } assert.ok(t > breath - 0.6 && t < breath + 0.1, `${s}: he holds it ${t.toFixed(1)} s more`);
    assert.ok(q.wait(() => men[0].x > R.doors[0] + 40, 5), `${s}: and comes along, at ${men[0].x.toFixed(0)}`); assert.equal(did(q, 'goodbye'), 0); assert.ok(q.k.halls[0].open, 'the door stays open');
    // the hole: they go in at the near side, and nobody comes out before he is over it
    q.to(R.two - 40); q.frame({ right: true }); q.frame({ punch: true }); up(1); q.to(R.hole[0] - 25); assert.ok(q.wait(() => men[0].phase === 'inside' && men[1].phase === 'inside', 5), `${s}: ${men.map((m) => m.phase)}`); q.wait(() => false, 4); assert.ok(men[0].phase === 'inside' && did(q, 'comes out') === 0, 'not before he is over');
    // (he goes back: they come out where they went in; and in again)
    q.to(R.way.x0 - 160); assert.ok(q.wait(() => men[0].phase === 'awake' && men[1].phase === 'awake', 3) && men.slice(0, 2).every((m) => m.x < R.way.x0 + 2), 'back out at the near end'); q.to(R.hole[0] - 25); assert.ok(q.wait(() => men[0].phase === 'inside' && men[1].phase === 'inside', 6));
    for (let i = 0; i < 45 && !(q.r.p.grounded && q.r.p.x > R.hole[1]); i++) q.frame({ right: true, press: i === 1 || i === 13, jump: i < 26 }); assert.ok(q.r.p.x > R.hole[1] && q.r.p.y === R.floor, `${s}: he is over, at ${q.r.p.x.toFixed(0)}`); q.to(R.way.x1 + 120);
    assert.ok(q.wait(() => men[0].phase === 'awake' && men[1].phase === 'awake', 4) && men.slice(0, 2).every((m) => m.x >= R.way.x1 - 2), `${s}: out at the far end, ${men.map((m) => m.x.toFixed(0))}`); q.wait(() => false, 1); assert.ok(Math.abs(men[0].x - men[1].x) > 24, 'one behind the other'); assert.equal(did(q, 'comes out'), 4, 'back once and over once, each: never out and in again');
    q.to(R.doors[1] - 25); assert.ok(q.wait(() => q.k.halls[1].open, 6), `${s}: the second door`); assert.equal(did(q, 'petal'), 3, 'a petal from each, at every door');
    // (back and forth at an open door: they have paid)
    q.to(R.doors[1] - 60); q.wait(() => false, 0.5); assert.equal(did(q, 'petal'), 3); q.to(R.three - 40); assert.ok(q.wait(() => men[0].x > R.doors[1] + 60 && men[1].x > R.doors[1] + 60, 8), 'and both come on'); q.frame({ right: true }); q.frame({ punch: true }); up(2);
    // three
    q.to(R.crack[1] + 110); q.wait(() => men.every((m) => m.x > R.crack[1] + 14), 9); q.to(R.doors[2] - 25); assert.ok(q.wait(() => q.k.halls[2].open, 8), `${s}: the third door: ${men.map((m) => `${m.phase} ${m.x.toFixed(0)}`)}`); assert.ok(had('heavy:open:3')); assert.deepEqual(men.map((m) => Math.round(m.x - (R.doors[2] - 170))).sort((a, b) => a - b), dentsOf(3));
    q.to(R.doors[2] + 80, () => false, 4); q.wait(() => did(q, 'goodbye') > 0, 5); assert.equal(did(q, 'goodbye'), 1); q.wait(() => false, 4); assert.ok(men.every((m) => m.stands), 'there they stay'); assert.equal(did(q, 'sinks'), 0);
  }, true);
});

test('ONE BY ONE out of their way, a pace apart; and whom somebody is brought past at the door, he has woken', () => {
  const floor = [{ id: 'f', x: 0, y: 800, width: 3000, height: 50 }] as unknown as Parameters<Sentries['step']>[2], k = new Sentries([{ x: 300, floor: 800, comes: true }, { x: 332, floor: 800, comes: true }, { x: 1400, floor: 800, comes: true, byFriend: true }, { x: 1500, floor: 800, comes: true }], false), out: number[] = []; let t = 0;
  k.ways = [{ x0: 500, x1: 900, floor: 800 }]; k.plate = { x0: 2000, x1: 2110, floor: 800, dents: [23, 78] }; for (const i of [0, 1]) Object.assign(k.men[i], { phase: 'awake' });
  const run = (x: number, secs: number) => { for (let i = 0; i < secs * 30; i++) { for (const e of k.step(1 / 30, { x, y: 800 }, floor)) if (e.what === 'comes out') out.push(t); t += 1 / 30; } }; run(700, 6); assert.ok(k.men[0].phase === 'inside' && k.men[1].phase === 'inside' && !out.length); run(1200, 2);
  assert.equal(out.length, 2); assert.ok(out[1] - out[0] >= SENTRY.gap / SENTRY.walk - 0.01, `${(out[1] - out[0]).toFixed(2)} s apart`);
  k.bring(0, 1700); assert.deepEqual(k.men.map((m) => m.phase), ['awake', 'awake', 'hears', 'asleep']); assert.equal(k.men[0].x, 1700);
});

/** he falls, and is put back at x: on the ledge he left, or at his flag */
function fell(q: ReturnType<typeof goer>, x: number) { Object.assign(q.r.p, { x, y: ROOMS.floor, vx: 0, vy: 0, grounded: true }); q.k.respawn((q.r.e as unknown as { pieceHost: Parameters<typeof q.k.respawn>[0] }).pieceHost); q.frame(); }
/** on through the rooms from where he is, whatever it takes: over the hole, whoever still sleeps knocked on, and out */
function goesOut(q: ReturnType<typeof goer>, most = 90): number {
  const R = ROOMS, { men } = q.k.men; let t = 0, j = 0; const x = () => q.r.p.x, H = () => q.k.halls;
  while (t < most && !(H()[2].through && q.k.halls[2].open)) {
    const next = H().findIndex((h) => !h.through), door = R.doors[next], want = H()[next].wants, need = men.filter((m) => m.row.comes).slice(0, want).find((m) => m.phase === 'asleep'), to = need && Math.abs(need.x - x()) < 1400 ? need.x - 40 : H()[next].open ? door + 130 : door - 25;
    if (need && Math.abs(x() - to) < 12) { q.frame({ right: true }); q.frame({ punch: true }); q.wait(() => need.phase === 'awake', 6); t += 5; continue; }
    const d = Math.abs(to - x()) < 10 ? 0 : to > x() ? 1 : -1, lip = d > 0 ? R.hole[0] - x() : x() - R.hole[1], tile = d > 0 ? R.crack[0] - x() : x() - R.crack[1], deep = q.r.p.grounded && q.r.p.y > R.floor + 20, up = q.r.p.grounded && ((lip < 26 && lip > -6) || (tile < 28 && tile > -4) || deep); if (up) j = 26;
    q.frame({ right: d > 0, left: d < 0, press: up || j === 13, jump: j-- > 0 }); t += 1 / 30;
  }
  return t;
}
test('HE FALLS AND IS PUT BACK: who came along is awake and with him, inside their way before a hole, else behind him; the doors he is through stay open; whoever sleeps sleeps on', () => {
  for (const s of BOTH) onAlong(s, () => {
    const R = ROOMS, q = goer(undefined, [R.crack as unknown as [number, number]]), { k } = q, m = (i: number) => k.men.men[i], apart = (a: number, b: number) => Math.abs(m(a).x - m(b).x) >= SENTRY.gap - 1; q.wait(() => q.r.p.grounded, 1);
    // (before he has woken anybody all is as at first; and so it is when he is put back before the first of them)
    q.knock(0); q.wait(() => m(0).phase === 'awake', 6); fell(q, 160); assert.ok(k.men.men.every((o) => o.phase === 'asleep') && k.halls.every((h) => !h.open));
    q.knock(0); q.to(R.doors[0] - 25); assert.ok(q.wait(() => k.halls[0].open, 8)); q.to(R.doors[0] + 120); q.wait(() => m(0).x > R.doors[0] + 40, 8); const petals = did(q, 'petal');
    q.to(R.two - 40); q.frame({ right: true }); q.frame({ punch: true }); q.wait(() => m(1).phase === 'awake', 7); q.to(R.hole[0] - 25);
    // (a heart: back on the ledge he left. They are in the wall, and come out as he is over)
    fell(q, R.hole[0] - 30); assert.deepEqual([m(0).phase, m(1).phase, m(2).phase], ['inside', 'inside', 'asleep']); assert.ok(k.halls[0].open && k.halls[0].door.broken && !k.halls[1].open && k.hall === k.halls[1], `${s}: the door behind him is open`);
    for (let i = 0; i < 45 && !(q.r.p.grounded && q.r.p.x > R.hole[1]); i++) q.frame({ right: true, press: i === 1 || i === 13, jump: i < 26 }); q.to(R.way.x1 + 120); assert.ok(q.wait(() => m(0).phase === 'awake' && m(1).phase === 'awake', 4), `${s}: they come out beyond`); assert.ok(q.wait(() => apart(0, 1), 2), `${m(0).x.toFixed(0)} ${m(1).x.toFixed(0)}`);
    // (his flag, before the hole he has crossed, before the door he is through, right after a door, on the far ledge)
    for (const x of [1200, 1000, 620, R.doors[0] + 60, R.hole[1] + 30, R.crack[1] + 40]) { fell(q, x); assert.ok(k.halls[0].open && k.halls[0].through, `${s}, back at ${x}`); assert.ok([0, 1].every((i) => m(i).phase === 'inside' || (m(i).phase === 'awake' && !(m(i).x > R.crack[0] - 14 && m(i).x < R.crack[1] + 14) && Math.abs(m(i).x - x) < 330 && m(i).y === R.floor)), `${s}, back at ${x}: ${[0, 1].map((i) => `${m(i).phase} ${m(i).x.toFixed(0)}`)}`); assert.ok(m(0).phase === 'inside' || apart(0, 1)); }
    // (and from the first of them he goes on, and everything still opens; past the tile a put-back never sets one down on it, or in its sand)
    fell(q, 1100); q.wait(() => false, 1); assert.ok(goesOut(q) < 90, `${s}: he gets out, at ${q.r.p.x.toFixed(0)}`); assert.equal(did(q, 'petal') >= petals + 2, true); const c = did(q, 'sinks');
    // (the last door: who holds it stays there)
    q.wait(() => did(q, 'goodbye') > 0, 5); fell(q, R.doors[2] + 200); assert.ok(k.men.men.every((o) => o.stands && o.phase !== 'asleep') && k.halls[2].open); q.wait(() => false, 3); assert.ok(did(q, 'goodbye') === 1 && did(q, 'sinks') === c);
  }, true);
});
test('ON A LEDGE HIGH OVER THE HOLE, OR A POST DOWN IN IT, he is put back: 84, 168 and 252 px over their floor or under it, they are inside their way all the same, and come out as he is over', () => {
  for (const s of BOTH) for (const up of [84, 168, 252, -84, -168, -252]) onAlong(s, () => {
    const R = ROOMS, q = goer(undefined, [R.crack as unknown as [number, number]]), { men } = q.k.men; q.wait(() => q.r.p.grounded, 1); q.knock(0); Object.assign(q.r.p, { x: 1540, y: R.floor - up, vx: 0, vy: 0, grounded: true });
    q.k.respawn((q.r.e as unknown as { pieceHost: Parameters<typeof q.k.respawn>[0] }).pieceHost); assert.equal(men[0].phase, 'inside', `${s}, ${up} over it`); fell(q, R.way.x1 + 60); assert.ok(q.wait(() => men[0].phase === 'awake', 3));
  }, true);
});
test('THE SILL: through the last door they walk on to it by themselves, however high and far he is, and stand side by side; a breath after he looks at them, their mosses; not before all of them are there; and again after a fall', () => {
  for (const s of BOTH) onAlong(s, () => {
    const R = ROOMS, q = goer(undefined, [R.crack as unknown as [number, number]]), { k } = q, last = k.halls[2].row as { goOn?: true; sill?: number }; last.goOn = true; last.sill = 3900; q.wait(() => q.r.p.grounded, 1); q.knock(0); q.wait(() => k.men.men[0].phase === 'awake', 6);
    for (const m of k.men.men) Object.assign(m, { phase: 'awake', eyes: 1 }); fell(q, R.crack[1] + 200); const at = [3880, 3800, 3720]; q.wait(() => false, 0.5);
    // (it is his third door; the two before it are behind him)
    for (const h of k.halls.slice(0, 2)) h.staysOpen(); q.wait(() => k.hall === k.halls[2], 2); q.to(R.doors[2] - 25); assert.ok(q.wait(() => k.halls[2].open, 9)); q.to(R.doors[2] + 120); const high = () => { Object.assign(q.r.p, { x: 4100, y: R.floor - 220, vx: 0, vy: 0, grounded: true, facing: -1 }); }; k.men.men.find((m) => m.row.flower)!.x -= 420; // (one of them a good way behind)
    // (he is up on the stairs: 220 px over them, looking back)
    let t = 0, first = NaN; while (did(q, 'goodbye') === 0 && t < 20) { high(); q.frame(); t += 1 / 30; const n = k.men.men.filter((m) => at.some((x) => Math.abs(m.x - x) < 1)).length; if (n === 3 && Number.isNaN(first)) first = t; if (n < 3) assert.equal(did(q, 'goodbye'), 0); }
    assert.ok(did(q, 'goodbye') === 1 && t - first > k.men.breath - 0.1 && t - first < k.men.breath + 0.3, `${s}: ${(t - first).toFixed(2)} s after the last of them stood there (${first.toFixed(1)} s)`); assert.deepEqual(k.men.men.map((m) => Math.round(m.x)).sort((a, b) => b - a), at); assert.ok(Math.abs(k.men.men.find((m) => m.row.flower)!.x - at[0]) < 1, 'the one with the flower the nearest');
    q.wait(() => false, 3); fell(q, 3600); assert.ok(k.halls[2].open && k.men.men.every((m) => m.phase === 'awake')); assert.ok(q.wait(() => k.men.men.every((m) => at.some((x) => Math.abs(m.x - x) < 1)), 6), 'there again'); t = 0; while (did(q, 'goodbye') === 1 && t < 6) { high(); q.frame(); t += 1 / 30; } assert.equal(did(q, 'goodbye'), 2);
  }, true);
});
test('THE GALLERY: seen in the wall they trot along under him, one behind the other, never quicker than they can; he stands, they stand; as they come out they were behind the last bit of wall; and when they come out is as it was', () => {
  for (const s of BOTH) onAlong(s, () => {
    const R = ROOMS, q = goer(undefined, [R.crack as unknown as [number, number]]), { k } = q, M = k.men.men, W = R.way, end = W.x1 - GALLERY.in; q.wait(() => q.r.p.grounded, 1); q.knock(0); q.wait(() => M[0].phase === 'awake', 6);
    for (const m of M.slice(0, 2)) Object.assign(m, { phase: 'awake', eyes: 1, x: W.x0 - 30, y: R.floor }); fell(q, W.x0 - 20); for (const h of k.halls.slice(0, 1)) h.staysOpen(); for (const m of M.slice(0, 2)) m.row = { ...m.row, comes: true };
    // (he goes over the hole a bit at a time, on air: only where they are seen is asked)
    const put = (x: number) => { Object.assign(q.r.p, { x, y: R.floor - 100, vx: 0, vy: 0, grounded: true }); }; for (let i = 0; i < 90 && !M.slice(0, 2).every((m) => m.phase === 'inside'); i++) { put(W.x0 + 100); q.frame(); } assert.ok(M.slice(0, 2).every((m) => m.phase === 'inside'), `${s}: in the wall: ${M.map((m) => `${m.phase} ${m.x.toFixed(0)} ${m.y} ${m.post}`)}, he ${q.r.p.x.toFixed(0)} ${q.r.p.y.toFixed(0)}`);
    for (let i = 0; i < 30; i++) { put(W.x0 + 100); q.frame(); } const at = () => M.slice(0, 2).map((m) => m.way!.at!); assert.ok(at().every((x, i) => Math.abs(x - Math.max(W.x0, W.x0 + 100 + SENTRY.under.ahead - i * SENTRY.under.gap)) < 17) && M.slice(0, 2).every((m) => !m.way!.trots), `${s}: under him, and they stand: ${at()}`);
    let was = at(), x = W.x0 + 100, fast = 0, trot = 0, t = 0; const out = [0, 0], last = [0, 0];
    while (out.some((v) => !v) && t < 9) { x = Math.min(W.x1 - 50, x + 285 / 30); put(x); M.slice(0, 2).forEach((m, i) => { if (m.phase === 'inside') last[i] = m.way!.at!; }); q.frame(); t += 1 / 30; M.slice(0, 2).forEach((m, i) => { if (m.phase !== 'inside') { out[i] ||= t; return; } const d = Math.abs(m.way!.at! - was[i]) * 30; was[i] = m.way!.at!; fast = Math.max(fast, d); if (d > 100) trot++; assert.equal(m.x, W.x0, 'by the rule he is where he went in'); }); }
    assert.ok(fast <= SENTRY.under.v + 1 && trot > 4, `${s}: ${fast.toFixed(0)} px/s, ${trot}`); assert.ok(last.every((v) => v > end - 40), `${s}: seen at ${last}, the last arch ends at ${end}`);
  }, true);
});
test('THEY STOP WHERE HE SEES THEM: never behind a pillar, but in the next arch, side by side; and past the last arch they go on to the doorway', () => {
  const F = 800, W = { x0: 1000, x1: 1800, floor: F }, arches = [[1130, 110], [1330, 110], [1530, 110], [1680, 90]].map(([x, w]) => ({ x, w })), m = new Sentries([{ x: 900, floor: F, comes: true, awake: true }, { x: 830, floor: F, comes: true, awake: true }, { x: 760, floor: F, comes: true, awake: true }], false), floors = [{ id: 1, x: 0, y: F, width: 1040, height: 400, type: 'solid' }, { id: 2, x: 1760, y: F, width: 900, height: 400, type: 'solid' }] as Platform[];
  m.ways = [W]; m.arches = [arches]; for (let i = 0; i < 200; i++) m.step(1 / 30, { x: 1190, y: F - 100, grounded: true }, floors); assert.ok(m.men.every((q) => q.phase === 'inside'));
  // (he stands on a pillar from 1190 to 1270, then on the next)
  for (const [x, arch] of [[1230, 1], [1430, 2]] as const) { for (let i = 0; i < 90; i++) m.step(1 / 30, { x, y: F - 100, grounded: true }, floors); const at = m.men.map((q) => q.way!.at!), first = at[0]; assert.ok(Math.abs(first - arches[arch].x) < arches[arch].w / 2 - 12 && m.men.every((q) => !q.way!.trots), `he is at ${x}, they at ${at}`); for (const v of at) assert.ok(arches.some((a) => Math.abs(v - a.x) < a.w / 2 - 8), `he is at ${x}, one stands at ${v}, behind a pillar`); assert.ok(Math.abs(at[0] - at[1]) > 25 && Math.abs(at[1] - at[2]) > 25, `${at}`); }
  let last = 0; for (let i = 0; i < 200 && m.men[0].phase === 'inside'; i++) { last = m.men[0].way!.at!; m.step(1 / 30, { x: 1790, y: F, grounded: true }, floors); } assert.ok(last > 1725, `${last}`);
});
test('HE LEAPS, AND WHO IS FAR BEHIND HAS COME NEARER: out of the picture, to its edge or into the wall; never in the picture, never out of the sand, off a door, awake if he sleeps, or onto a tile; and not while he only walks', () => {
  const F = 800, W = { x0: 1000, x1: 1800, floor: F }, floors = [{ id: 1, x: -2000, y: F, width: 3040, height: 400, type: 'solid' }, { id: 2, x: 1760, y: F, width: 900, height: 400, type: 'solid' }] as Platform[], up = { x: 1200, y: F - 100, grounded: true };
  const at = (x: number, him: { x: number; y: number; grounded: boolean }, from: number, change: (m: Sentries) => void = () => {}) => { const m = new Sentries([{ x, floor: F, comes: true, awake: true }, { x: x - 40, floor: F, comes: true, awake: true }], false); m.ways = [W]; m.step(1 / 30, him, floors); change(m); m.trail(from); return m.men; };
  const [a, b] = at(100, up, 800); assert.ok(Math.abs(a.x - 800) < 1 && Math.abs(b.x - 768) < 1 && a.phase === 'awake', `${a.x}, ${b.x}`); const [c] = at(100, up, 1070); assert.ok(c.phase === 'inside' && c.x === W.x0 && c.way!.at === 1070 && c.t === 0, 'his time in the wall begins');
  assert.ok(Math.abs(at(840, up, 800)[0].x - 840) < 11, 'he is in the picture'); assert.ok(Math.abs(at(100, { x: 900, y: F, grounded: true }, 700)[0].x - 100) < 11, 'he only walks');
  const still = (f: (m: Sentries) => void) => Math.abs(at(100, up, 800, f)[0].x - 100) < 11; assert.ok(still((m) => { m.men[0].pit = { x0: 60, floor: F, deep: 90, out: 40 }; })); assert.ok(still((m) => { m.men[0].post = 0; })); assert.ok(still((m) => { m.men[0].holds = 99; })); assert.ok(still((m) => { m.men[0].phase = 'asleep'; })); assert.ok(still((m) => { m.men[0].row = { x: 100, floor: F }; })); assert.ok(still((m) => { m.tiles = [{ x0: 760, x1: 850, floor: F, gone: false }]; }));
  // (the stage's piece asks for it, by its own picture)
  for (const s of BOTH) onAlong(s, () => { const R = ROOMS, q = goer(undefined, [R.crack as unknown as [number, number]]), M = q.k.men.men; q.wait(() => q.r.p.grounded, 1); for (const h of q.k.halls.slice(0, 1)) h.staysOpen(); q.wait(() => false, 0.2); Object.assign(M[0], { phase: 'awake', eyes: 1, x: 500 }); for (let i = 0; i < 2; i++) { Object.assign(q.r.p, { x: R.way.x0 + 100, y: R.floor - 100, vx: 0, vy: 0, grounded: true }); q.frame(); } assert.ok(M[0].x > 1000, `${s}: ${M[0].x.toFixed(0)}`); }, true);
  // (and on foot they hurry in after him)
  const m = new Sentries([{ x: 700, floor: F, comes: true, awake: true }], false); m.ways = [W]; let t = 0; while (m.men[0].phase !== 'inside' && t < 9) { m.step(1 / 30, up, floors); t += 1 / 30; } assert.ok(Math.abs(t - 300 / SENTRY.hurry) < 0.15, `${t.toFixed(2)} s`);
});
test('ITS ARCHES stand between the pillars of the hole, each whole, none before a pillar or past the hole; the one he is in is lit; sound floor is no pillar, nor is a slab high over it', () => {
  const p = (x: number, w: number, y: number, h = 600) => ({ id: 1, x, y, width: w, height: h, type: 'solid' }) as Platform, W = { x0: 1000, x1: 1770, floor: 800 }, A = archesOf(W, [p(500, 560, 800), p(1200, 90, 716), p(1430, 90, 632), p(1330, 60, 600, 24), p(1710, 900, 800)]);
  assert.equal(A.length, 3); for (const a of A) { assert.ok(a.x - a.w / 2 >= 1048 && a.x + a.w / 2 <= 1722 && a.w > 80); for (const x of [1200, 1430]) assert.ok(a.x + a.w / 2 <= x - 10 || a.x - a.w / 2 >= x + 100, `an arch at ${a.x}, ${a.w} wide, before the pillar at ${x}`); }
  assert.ok(litBy(A[1], [A[1].x]) === 1 && litBy(A[0], [A[1].x]) === 0 && litBy(A[0], []) === 0); assert.equal(archesOf({ x0: 0, x1: 700, floor: 800 }, []).length, 4);
});
test('HE FALLS ANYWHERE, AT ANY TIME: forty hands that try anything and are put back eight times where they stood on sound floor, or at a flag; nobody is set down on a tile, in the sand, over the hole or on another; and then he gets out', () => {
  const flags = [220, 900, 1010, 1300, 1720, 1900, 2200, 2400, 2650, 2830, 2960], bad: string[] = [];
  for (let seed = 1; seed <= 40; seed++) onAlong(seed % 2 ? 'normal' : 'easy', () => {
    let z = seed * 7717; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, R = ROOMS, q = goer(undefined, [R.crack as unknown as [number, number]]); let d = 0, j = 0, far = 160;
    for (let i = 0; i < 1600; i++) {
      if (i % 14 === 0) d = rnd() < 0.68 ? 1 : rnd() < 0.6 ? -1 : 0; const press = rnd() < 0.05; if (press) j = 10; q.frame({ right: d > 0, left: d < 0, press, jump: j-- > 0, punch: rnd() < 0.12 }); far = Math.max(far, q.r.p.x);
      if (i % 200 === 199) {
        const was = q.k.men.men.map((m) => m.phase === 'awake' || m.phase === 'moss' || m.phase === 'inside' || !!m.pit), F = flags.filter((x) => x < far), at = F[Math.floor(rnd() * F.length)] ?? 220, open = q.k.halls.map((h) => h.through || (h.open && at > h.row.door)); if (at < 480) continue; fell(q, at); const M = q.k.men.men;
        M.forEach((m, n) => { if (was[n] && m.phase === 'asleep') bad.push(`seed ${seed}: ${n} sleeps again`); if (m.phase !== 'asleep' && (m.pit || (m.phase !== 'inside' && ((m.x > R.hole[0] - 12 && m.x < R.hole[1] + 12) || (m.x > R.crack[0] - 14 && m.x < R.crack[1] + 14) || m.y !== R.floor)))) bad.push(`seed ${seed}, back at ${at}: ${n} ${m.phase} at ${m.x.toFixed(0)}, ${m.y}`); });
        open.forEach((o, n) => { if (o !== q.k.halls[n].through) bad.push(`seed ${seed}: door ${n}`); });
      }
    }
    if (!goesOut(q)) return; if (!q.k.halls[2].through) bad.push(`seed ${seed}: never out, at ${q.r.p.x.toFixed(0)}, doors ${q.k.halls.map((h) => `${+h.open}${+h.through}`)}, ${q.k.men.men.map((m) => `${m.phase} ${m.x.toFixed(0)}`)}`);
  }, true);
  assert.deepEqual(bad, []);
});

test('THREE ROOMS, any thumb: twenty hands that try anything for a minute, and nobody is lost: each is asleep, on a floor, in the sand, or in the wall, and Pokey can fetch them', () => {
  for (let seed = 1; seed <= 20; seed++) onAlong(seed % 2 ? 'normal' : 'easy', () => {
    let z = seed * 9173; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, q = goer(undefined, [ROOMS.crack as unknown as [number, number]]), { men } = q.k.men; let d = 0, j = 0;
    for (let i = 0; i < 1800; i++) { if (i % 14 === 0) d = rnd() < 0.62 ? 1 : rnd() < 0.6 ? -1 : 0; const press = rnd() < 0.05; if (press) j = 10; q.frame({ right: d > 0, left: d < 0, press, jump: j-- > 0, punch: rnd() < 0.08 }); if (q.k.hall!.through && !q.k.hall!.row.goOn) break; }
    for (const m of men) { const f = [ROOMS.floor, ROOMS.floor + HEAVY.deep]; assert.ok(m.pit || m.phase === 'inside' || f.some((y) => Math.abs(m.y - y) < 2), `seed ${seed}: ${m.phase} at ${m.x.toFixed(0)}, ${m.y.toFixed(0)}`); assert.ok(m.x > 0 && m.x < ROOMS.width); if (m.phase === 'awake') assert.ok(!(m.x > ROOMS.hole[0] && m.x < ROOMS.hole[1]), 'never over the hole'); }
  }, true);
});

test('a bad hall throws, in words', () => {
  const bad = (f: (h: HeavyRow, L: DirectLayout) => void, say: RegExp) => { const L = structuredClone(alongToyLayout('normal')); f(L.beats[0].heavy!, L); assert.throws(() => layDirect(threadFixtureLevel(ALONG_TOY), L, 'normal'), say); };
  for (const s of BOTH) assert.doesNotThrow(() => layDirect(threadFixtureLevel(ALONG_TOY), alongToyLayout(s), s));
  bad((h) => { h.cracks[0].x1 += 90; }, /200 px wide: one of them needs 1\.20 s over it/); bad((_h, L) => { L.beats[0].floors!.find((f) => f.y > ALONG.floor)!.y += 20; }, /no sand 90 px under it/); bad((h) => { h.cracks[1] = { x0: 1200, x1: 1300, floor: ALONG.floor }; }, /there is a floor in its place/);
  bad((h) => { h.plate.x1 = h.plate.x0 + 60; }, /the plate at x 2590: 60 px/); bad((h) => { h.plate.x0 = 2450; h.plate.x1 = 2565; h.door = 2580; }, /30 px past the last tile/); bad((h) => { h.door += 100; }, /right beside the plate/); bad((_h, L) => { L.beats[0].sentries![2].comes = undefined; }, /wants two who come along, and there are 1/);
  const room = (f: (L: DirectLayout) => void, say: RegExp) => { const L = structuredClone(alongRoomsLayout('normal')); f(L); assert.throws(() => layDirect(threadFixtureLevel(ALONG_TOY), L, 'normal'), say); }; for (const s of BOTH) assert.doesNotThrow(() => layDirect(threadFixtureLevel(ALONG_TOY), alongRoomsLayout(s), s));
  // (a line may wait on what they do: a door, by its number; one woken, one thanked. On no other)
  const line = (on: string) => (L: DirectLayout) => { L.beats[2].says = [{ x: 2350, text: 'Hm.', on }]; }; for (const on of ['heavy:open:1', 'heavy:open:3', 'sentry:awake:first', 'sentry:thanked:third', 'sentry:goodbye']) { const L = structuredClone(alongRoomsLayout('normal')); line(on)(L); assert.doesNotThrow(() => layDirect(threadFixtureLevel(ALONG_TOY), L, 'normal'), on); }
  room(line('heavy:open:4'), /waits on 'heavy:open:4', no moment/); room(line('sentry:awake:nobody'), /no moment/);
  room((L) => { L.beats[2].sentries = []; }, /wants three who come along, and there are 2/); room((L) => { L.beats[2].heavy!.plate.x0 += 60; }, /95 px, on the floor: 150 or more/); const door = (f: (h: { goOn?: true; sill?: number }) => void) => (L: DirectLayout) => f(L.beats[2].heavy!); room(door((h) => { h.sill = 3900; }), /they stay at the door: goOn/); room(door((h) => { h.goOn = true; h.sill = 3300; }), /3 of them stand before it, back to x 3120/); room(door((h) => { h.goOn = true; h.sill = 4900; }), /no floor on their way to it/);
  room((L) => { L.beats[1].ways![0].x1 = 1700; }, /no floor before its doorway at x 1700/); room((L) => { L.beats[1].ways![0].x0 = 300; }, /1490 px long: 140 to 1000/);
});
