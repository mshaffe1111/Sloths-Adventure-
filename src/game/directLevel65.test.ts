/**
 * 6-5 "The Spear" (direct/level65.ts): the lead's words verbatim, each in one place; one new thing a stretch; one Dot at a time; the wall no jump
 * clears and the crate that helps; her hops that get shorter, and the last root with nothing else on it; the boughs held up; Easy never harder;
 * the game's own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { LEVEL_65, LINE_IDS_65, LINES_65, MARKS_65, SEA } from './direct/level65.ts';
import { validateStage } from './levelCheck.ts';
import { withGoals } from './goals.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { PORTRAIT_VIEW_W } from './cameraFollow.ts';
import { DOUBLE_RISE, JUMP_RISE } from './physics.ts';
import { RealPlay } from './realPlay.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '6-5')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_65.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };
const xOf = (q: number | readonly [number, number]) => (typeof q === 'number' ? q : q[0]);

const WORDS = {
  joke: "I'm saving a joke for halfway. A real one. Remind me.", still: 'When my cheeks puff, be STILL!', lunch: 'He thinks we are lunch.', hop: 'Nobody looking? Hop over!', off: "This one's off.", look: "I can't look. You look.",
} as const;

test('its row, journal and clue as the lead gave them; the words verbatim, each held in one place', () => {
  assert.deepEqual([stageSpec(6, 5)?.type, stageSpec(6, 5)?.name, stageSpec(6, 5)?.desc], ['sprint', 'The Spear', 'Keep up with Dot.']);
  assert.equal(STAGE_LINES['6-5'], "We hid in the otters' lunch, Dot and me. Her cheeks puffed. She nearly laughed us both out of it.");
  assert.equal(STAGE_CLUES['6-5'].text, "Dusk, by lantern. The otters are packing somebody's lunch.");
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    assert.deepEqual(DOT_LINES.filter((r) => r[5] === WORDS[k] && r[1] === '6-5').map((r) => r[0]), [LINE_IDS_65[k]], WORDS[k]);
    assert.equal(LINES_65[k], WORDS[k]);
  }
  for (const s of SETTINGS) {
    assert.deepEqual(all(s, 'says').map((q) => q.text), [WORDS.still, WORDS.lunch, WORDS.joke, WORDS.hop, WORDS.look]);
    // (his joke is up as long as the bank is: gone before his first leap, never over it)
    { const over = L(s).beats.find((b) => b.name === '2b over')!, lip = Math.min(...over.water!.map((w) => w.x0)), end = all(s, 'says')[1].passX!; assert.ok(end > lip - 40 && end <= lip, `${s}: his joke stays till x ${end}, the lip is at x ${lip}`); }
    assert.ok(all(s, 'lunch').every((w) => w.caughtSay === WORDS.off), 'whichever stretch catches him first');
    // (whoever runs past the dock's sleepy one is still told in the next stretch)
    assert.ok(all(s, 'says')[0].passX! > MARKS_65[s].lunch[1][0], 'BE STILL waits for him past the dock');
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
  }
});

test('one Dot at a time: her place by him never reaches a stretch where she sits in the basket', () => {
  for (const s of SETTINGS) for (const d of all(s, 'dot')) for (const w of all(s, 'lunch')) {
    const from = Math.min(...w.at.map(xOf));
    assert.ok(d.x1 <= from || d.x0 >= w.x1, `${s}: her place ${d.x0}-${d.x1} and the baskets ${from}-${w.x1}`);
  }
});

test('BACK AND UP: the wall is over any double jump, the crate is behind him, and from it one jump is enough', () => {
  for (const s of SETTINGS) {
    const { wall } = MARKS_65[s], [c0, c1, cu] = wall.crateAt;
    assert.ok(wall.top - wall.floor > DOUBLE_RISE + 20, 'never from the floor');
    assert.ok(c1 < wall.x - 80 && c0 > wall.x - 300, 'over his shoulder, on the same upright screen');
    assert.ok(cu - wall.floor < DOUBLE_RISE - 40 && wall.top - cu < JUMP_RISE - 6, 'up onto it, and on');
  }
});

test('the crux: in the last third, a flag right before it, the line, a gap, the lid that breaks, then roots with the spear in the first two gaps', () => {
  for (const s of SETTINGS) {
    const C = MARKS_65[s].crux, rings = all(s, 'rings').at(-1)!;
    assert.ok(C.flag > L(s).width * 0.62 && C.x0 - C.flag < 285 * 2, `${s}: flag at ${C.flag}`);
    assert.ok(C.breaks > C.x1 && (rings.at as number[]).every((x) => x > C.end), 'nothing rings while he is told to be still');
    assert.ok(all(s, 'flags').every((f) => !all(s, 'lunch').some((w) => f.x > w.x0 && f.x < w.x1)));
  }
});

test('THE LINE: the spear is ahead, shown from the flag before it; the way out is up; past it no free landing and no basket: he runs out of the watch (the lead, 12-23, 2:58 PM)', () => {
  for (const s of SETTINGS) {
    const lines = all(s, 'lunch').filter((w) => w.queue), q = lines[0].queue!;
    assert.equal(lines.length, 1, 'one line on the level: no two hides alike');
    assert.ok(q.eats === 'far' && q.x1 - q.x0 >= 5 * q.pitch && lines[0].x1 - q.x1 > 200 && lines[0].at.every((k) => xOf(k) < q.x1), `${s}: ${q.x1 - q.x0} px, watched to ${lines[0].x1 - q.x1} past it`);
    const [look] = all(s, 'lookAlong');
    assert.ok(all(s, 'lookAlong').length === 1 && look.path[0][0] > q.x1 - 200 && look.path[0][0] < q.x1, 'the look along it goes to its front');
  }
});

test('between the hides no crossing twice (the lead, 12-23): low roots and one spear; the otter who sits on the stump he needs; the last roots', () => {
  for (const s of SETTINGS) {
    const { hops, crux } = MARKS_65[s], [sit] = all(s, 'sits');
    assert.equal(hops.length, 2, `${s}: plain crossings before the last roots`);
    assert.ok(all(s, 'sits').length === 1 && sit.from > hops[1].x0 && sit.from < hops[1].x1, `${s}: he sits in the second`);
    assert.ok(hops[1].x1 < crux.x0);
    // (the one-way lamps stand over the gray: a miss there costs too)
    for (const w of all(s, 'lunch').filter((q) => q.sweep)) assert.ok(all(s, 'water').some((g) => g.x0 < w.otters[0].x && g.x1 > w.otters.at(-1)!.x), `${s}: the lamp at ${w.otters[0].x}`);
  }
});

test('ONE BREATH and THE LID: a long run out of a basket with half to two thirds of a second to spare on Normal (the lead and ENG-BOTS2, 12-23); Easy the shorter run and the longest free time; four bare roots, and no basket on any', () => {
  for (const s of SETTINGS) {
    const D = all(s, 'lunch').filter((w) => (s === 'easy' ? w.breaks || w.otters.length === 4 : w.dash));
    assert.equal(D.length, 2, s);
    if (s === 'normal') for (const w of D) assert.equal(w.free, Math.min(...all(s, 'lunch').map((q) => q.free ?? 9)), 'nowhere shorter');
    else assert.ok(D.every((w) => !w.dash && w.free === undefined), 'Easy has all the time there is');
    const [breath, lid] = D, runs = [breath.x1 - 124 - xOf(breath.at[1]), xOf(lid.at[1]) - (xOf(lid.at[0]) + 245)];
    for (const r of runs) assert.ok(s === 'normal' ? r > 680 && r < 760 : r < 660, `${s}: ${runs.map(Math.round).join(', ')} px`);
    assert.equal(all(s, 'water').find((g) => g.x0 < breath.x0 && g.x1 > breath.x0)!.roots!.length, 4);
  }
});

test('played: how late a thumb may set out at the two long runs on Normal: 0.4 s gets there, 0.8 s is caught', () => played('normal', () => {
  for (const which of [0, 1]) for (const [late, home] of [[0.4, true], [0.8, false]] as const) {
    const sim = new RealPlay('6-5', 1), p = sim.p, all0 = sim.platforms;
    sim.safe = false;
    const w = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'basket') as unknown as import('./pieces/basketPiece.ts').BasketPiece;
    const r = w.rows.filter((q) => q.row.dash)[which], mine = w.baskets.filter((q) => w.rows[q.row] === r), b = mine[which ? 0 : 1], next = which ? mine[1] : undefined;
    const f = all0.find((q) => q.type === 'solid' && q.y === b.home.y && b.home.x > q.x && b.home.x < q.x + q.width)!, end = next?.home.x ?? r.row.x1;
    p.x = b.x = f.x + f.width - 25; p.y = b.home.y; p.grounded = true; w.worn = b; w.wornT = 1; r.clock = r.t.first + r.t.ears + r.t.look - 0.02;
    let res = '';
    for (let k = 0; k < 200 && !res; k++) {
      const to = all0.filter((q) => q.type === 'solid' && !q.broken && !q.bed && q.x + q.width > p.x + 8 && q.x < p.x + 300 && q.y > p.y - 190 && q.y < p.y + 200).sort((a, c) => a.x - c.x)[0];
      const lip = w.worn || !all0.some((q) => q.type === 'solid' && !q.bed && p.x + 22 >= q.x && p.x + 22 <= q.x + q.width && q.y >= p.y - 5 && q.y <= p.y + 60) || all0.some((q) => q.type === 'solid' && q.x > p.x && q.x < p.x + 44 && q.y < p.y - 6 && q.y > p.y - 120);
      sim.frame(k / 30 < late ? {} : p.grounded ? (lip ? { right: true, jump: true, press: true } : { right: true }) : { right: true, jump: true, press: !!to && p.vy > 0 && p.y > to.y - 12 && p.x < to.x - 4 });
      if (w.caught) res = 'caught'; else if (p.y > SEA + 2) res = 'gray'; else if ((next && w.worn === next) || p.x > end + 4) res = 'home';
    }
    assert.equal(res, home ? 'home' : 'caught', `${which ? 'the lid' : 'one breath'}, ${late} s late`);
  }
}));
// (READ-1, 12-23: eight hearts in one play at this one hop. A flick is always a whole hop, but on the Jump button a light tap from a stand came down 10 px short, every time)
test('played: out of the basket over the first gap of beat 4 with the lightest tap from a stand, both settings', () => {
  for (const s of SETTINGS) played(s, () => {
    const sim = new RealPlay('6-5', 1), p = sim.p, b4 = L(s).beats.find((b) => b.name === '4 out and over')!, gap = b4.water![0];
    sim.safe = false;
    p.x = gap.x0 - 24; p.y = SEA - 90; p.vx = p.vy = 0; p.grounded = true;
    for (let k = 0; k < 6; k++) sim.frame({});
    let low = p.y;
    for (let k = 0; k < 30; k++) { sim.frame(k === 0 ? { right: true, jump: true, press: true } : { right: true }); low = Math.max(low, p.y); if (k > 3 && p.grounded) break; }
    assert.ok(p.grounded && p.x > gap.x1 - 12 && low <= SEA - 50 + 1, `${s}: he came down at x ${Math.round(p.x)}, the far bank begins at ${gap.x1}`);
  });
});
// (12-23: 20 Easy plays of 20 on light taps fell here eight times each and were lifted over; by touch nobody did)
test('played: on Easy over the first gap of the lid with the lightest tap from where he stood still', () => played('easy', () => {
  const sim = new RealPlay('6-5', 1), p = sim.p, gap = L('easy').beats.find((b) => b.name === '13 the lid')!.water![0];
  sim.safe = false;
  p.x = gap.x0 - 28; p.y = SEA - 28; p.vx = p.vy = 0; p.grounded = true;
  for (let k = 0; k < 6; k++) sim.frame({});
  for (let k = 0; k < 30; k++) { sim.frame(k === 0 ? { right: true, jump: true, press: true } : { right: true }); if (k > 3 && p.grounded) break; }
  // (his toes on the lip: the engine takes him up)
  assert.ok(p.grounded && p.x > gap.x1 - 20 && p.y <= SEA - 27, `he came down at x ${Math.round(p.x)}, the far bank begins at ${gap.x1}`);
}));
// (12-23: a put-back started their clock afresh, 0.8 s short of what a look leaves: everybody was caught again, each time, a hair from the end)
test('played: set back at a long run, once or twice, he runs again at once and gets there, both settings', () => {
  for (const set of SETTINGS) played(set, () => {
    for (const which of [0, 1]) for (const lost of [1, 2]) for (const wait of [0, 0.6]) {
      const sim = new RealPlay('6-5', 1), p = sim.p, all0 = sim.platforms, name = `${set}, ${which ? 'the lid' : 'one breath'}, set back ${lost}, off ${wait} s after`;
      sim.safe = false;
      const w = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'basket') as unknown as import('./pieces/basketPiece.ts').BasketPiece;
      const r = [w.rows.find((q) => q.row.otters.length === 4)!, w.rows.at(-1)!][which], mine = w.baskets.filter((q) => w.rows[q.row] === r), b = mine[which ? 0 : 1], next = which ? mine[1] : undefined;
      const f = all0.find((q) => q.type === 'solid' && q.y === b.home.y && b.home.x > q.x && b.home.x < q.x + q.width)!, end = next?.home.x ?? r.row.x1;
      p.x = b.x = f.x + f.width - 25; p.y = b.home.y; p.grounded = true; w.worn = b; w.wornT = 1; r.clock = r.t.first + r.t.ears + r.t.look - 0.02;
      // (he is lost by letting go of everything past the first gap, with nothing on: seen, or in the gray; then back at the lip, and off)
      let res = '', times = 0, out = false, since = 0;
      for (let k = 0; k < 1500 && !res; k++) {
        if (out && !w.caught && w.worn && p.grounded) { out = false; since = 0; } else since += 1 / 30;
        const to = all0.filter((q) => q.type === 'solid' && !q.broken && !q.bed && q.x + q.width > p.x + 8 && q.x < p.x + 300 && q.y > p.y - 190 && q.y < p.y + 200).sort((a, c) => a.x - c.x)[0];
        const lip = w.worn || !all0.some((q) => q.type === 'solid' && !q.bed && p.x + 22 >= q.x && p.x + 22 <= q.x + q.width && q.y >= p.y - 5 && q.y <= p.y + 60) || all0.some((q) => q.type === 'solid' && q.x > p.x && q.x < p.x + 44 && q.y < p.y - 6 && q.y > p.y - 120);
        const go = !out && since >= wait && !(times < lost && !w.worn && p.x > f.x + f.width + 60);
        sim.frame(!go ? {} : p.grounded ? (lip ? { right: true, jump: true, press: true } : { right: true }) : { right: true, jump: true, press: !!to && p.vy > 0 && p.y > to.y - 12 && p.x < to.x - 4 });
        if (!out && (w.caught || p.y > SEA + 2)) { out = true; if (++times > lost) res = w.caught ? 'caught again' : 'gray'; }
        else if (!out && ((next && w.worn === next) || p.x > end + 4)) res = 'home';
      }
      assert.equal(res, 'home', `${name}: lost ${times} times, at x ${Math.round(p.x)}`);
      assert.equal(times, lost, `${name}: the test loses him ${lost} times first`);
    }
  });
});

test('SHE STAYS: every hop of hers shorter than the last, and past the last one no petal, no flag, no card, and the door out of the picture', () => {
  for (const s of SETTINGS) {
    const p = MARKS_65[s].last, hops = p.slice(1).map((q, i) => q.x - p[i].x), end = p.at(-1)!.x;
    for (let i = 1; i < hops.length; i++) assert.ok(hops[i] < hops[i - 1], `${s}: her hops ${hops.join(', ')}`);
    for (const k of ['petals', 'flags', 'hearts', 'says'] as const) assert.ok(all(s, k).every((q) => q.x < p[0].x), `${s}: ${k} after she has begun`);
    // (sideways a phone shows more ahead: 844 by 390, about 640 px of it)
    assert.ok(MARKS_65[s].exit - end > Math.max(PORTRAIT_VIEW_W, 700), `${s}: the door ${MARKS_65[s].exit - end} px past her`);
  }
});

test('nothing hangs in the air: every bough on two stilts that reach the earth or the water', () => {
  for (const s of SETTINGS) {
    const F = all(s, 'floors'), posts = all(s, 'water').flatMap((w) => w.dress ?? []).filter((d) => d.n === 'stilt');
    for (const f of F.filter((q) => q.thin && q.hung !== 'board')) {
      const own = posts.filter((d) => d.x > f.x0 && d.x < f.x1 && Math.abs(d.b - f.y - 14) < 1);
      assert.equal(own.length, 2, `${s}: the bough at ${f.x0}`);
      for (const d of own) assert.ok(d.foot! >= SEA || F.some((q) => !q.thin && d.x > q.x0 - 11 && d.x < q.x1 + 11 && Math.abs(q.y + 6 - d.foot!) < 1), `${s}: its stilt at ${d.x}`);
    }
  }
});

test('Easy is never harder: the same beats, no gap wider, no more otters or spears, a heart by every flag', () => {
  assert.deepEqual(L('easy').beats.map((b) => b.name), L('normal').beats.map((b) => b.name));
  const [n, e] = [all('normal', 'water'), all('easy', 'water')];
  assert.equal(n.length, e.length);
  n.forEach((w, i) => assert.ok(e[i].x1 - e[i].x0 <= w.x1 - w.x0, `the water at ${w.x0}`));
  for (const k of ['rings', 'lunch'] as const) assert.equal(all('easy', k).length, all('normal', k).length);
  assert.ok(all('easy', 'hearts').length >= all('easy', 'flags').length);
});

test('a spear in every hop between the baskets, and in none of the watched stretches', () => {
  for (const s of SETTINGS) {
    const xs = all(s, 'rings').flatMap((r) => r.at as number | number[]).flat();
    for (const h of MARKS_65[s].hops) assert.ok(xs.some((x) => x > h.x0 && x < h.x1), `${s}: the hop at ${h.x0}`);
    for (const x of xs) assert.ok(!all(s, 'lunch').some((w) => x > w.x0 && x < w.x1), `${s}: the spear at ${x}`);
  }
});

test('flags: none more than 2,300 px apart', () => {
  for (const s of SETTINGS) {
    const xs = [L(s).spawn.x, ...all(s, 'flags').map((f) => f.x), L(s).exit.x];
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] <= 2300 && xs[i] > xs[i - 1], `${s}: ${xs[i - 1]} to ${xs[i]}`);
  }
});

test('played: once the lid has broken it stays broken, a fall on the roots after it included', () => {
  for (const s of SETTINGS) played(s, () => {
    const sim = new RealPlay('6-5', 1), C = MARKS_65[s].crux;
    sim.safe = false;
    const w = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'basket') as unknown as import('./pieces/basketPiece.ts').BasketPiece, row = w.rows.at(-1)!;
    const last = w.baskets.filter((b) => w.rows[b.row] === row).at(-1)!;
    sim.stand(last.home.x, last.home.y);
    for (let i = 0; i < 300 && !row.done; i++) sim.frame(row.phase === 'free' ? { right: true } : {});
    assert.ok(row.done, 'it broke');
    // (into the gray past the bank)
    sim.p.x = C.end + 135; sim.p.y = SEA - 10; sim.p.grounded = false;
    for (let i = 0; i < 300; i++) { sim.frame({}); assert.ok(!w.caught, `${s}: caught again at ${Math.round(sim.p.x)}, ${(i / 30).toFixed(1)} s after the fall`); }
  });
});

test("the game's own checks on both settings: no error, every petal and heart reached", () => {
  for (const s of SETTINGS) played(s, () => {
    const st = withGoals(generateStage(cfg(), s));
    const r = validateStage(st as never) as { errors?: string[] };
    assert.deepEqual(r.errors ?? [], [], s);
    const miss = pickupCheck(st as never) as unknown;
    assert.deepEqual(Array.isArray(miss) ? miss : (miss as { errors?: unknown[] }).errors ?? [], [], `${s}: petals`);
  });
});
