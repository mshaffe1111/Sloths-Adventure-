/**
 * 5-5 "The Golden Dare" (direct/level55.ts): the level as laid; the lead's words verbatim, each in one place; the design's order; what each
 * golden post costs and what each wilted one gives; nobody without an orchid is told of one; nothing that rests or shuts can be flown over;
 * the wilted post in sight before he climbs; Easy never harder; the game's own checks on both settings.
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
import { LEVEL_55, LINE_IDS_55, LINES_55, X, Y } from './direct/level55.ts';
import { validateStage } from './levelCheck.ts';
import { withGoals } from './goals.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { PHYS } from './physics.ts';
import { CRUMBLE_HOLD } from './regrow.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import { BASKET, DARE_MOMENTS, DARE_TEACH, POST } from './w5Dare.ts';
import { PORTRAIT_VIEW_W, WORLD_VIEW_H } from './cameraFollow.ts';
import type { DarePiece } from './pieces/darePiece.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '5-5')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_55.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };
const dare = (sim: RealPlay) => (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'dare') as unknown as DarePiece;

const WORDS = { keep: 'Sensible. I like sensible.', take: 'Brave. I hate brave. Now find a sleeping stump.', gift: "They're for somebody.", rested: 'Good thing you rested here.', rattle: 'The lid rattles first. Then whoosh.', top: 'Jump. Wait for the top. Then jump again!' } as const;

test('its row, journal and clue as the lead gave them; the words verbatim, each held in one place', () => {
  assert.deepEqual([stageSpec(5, 5)?.type, stageSpec(5, 5)?.name, stageSpec(5, 5)?.desc], ['sprint', 'The Golden Dare', 'Gold orchids on the resting places. Take one if you dare.']);
  assert.equal(STAGE_LINES['5-5'], "If I pick one, I can't rest there. I picked one. I'm still thinking about it.");
  assert.deepEqual([STAGE_CLUES['5-5'].title, STAGE_CLUES['5-5'].text], ['An Orchid, Pressed Flat', 'On the back, in small letters: FOR LATER. M.']);
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    assert.deepEqual(DOT_LINES.filter((r) => r[5] === WORDS[k]).map((r) => [r[0], r[1]]), [[LINE_IDS_55[k], '5-5']], WORDS[k]);
    assert.equal(LINES_55[k], WORDS[k]);
  }
  for (const s of SETTINGS) {
    assert.deepEqual(all(s, 'says').map((q) => [q.text, q.story ?? null, q.on ?? null]), [
      [WORDS.rested, 'Dot', DARE_MOMENTS.rested], [WORDS.keep, 'Dot', DARE_MOMENTS.kept], [WORDS.take, 'Dot', DARE_MOMENTS.taken], [DARE_TEACH.warmSteam, null, null], [WORDS.rattle, 'Dot', null], [WORDS.top, 'Dot', null], [WORDS.gift, 'Pokey', DARE_MOMENTS.carried]]);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
  }
});

test("three golden posts, two wilted ones, the first before the last crossing, the second on the islet between the pots, a plain flag on the crux's own lip (the lead, 12-23: a fall there never goes back behind the pots), then the last golden one right after the crux, with no bare post past it", () => {
  for (const s of SETTINGS) {
    const posts = all(s, 'posts');
    assert.deepEqual(posts.map((p) => !!p.wilted), [false, false, false, true, true, false]);
    const pots = all(s, 'steam').map((q) => q.x).filter((x) => x > X.lip && x < X.gold[3] + 500);
    const leap = L(s).beats.find((b) => b.name.startsWith('7d'))!.x0;
    assert.ok(posts[3].x < pots[0] && pots[0] < posts[4].x && posts[4].x < pots[1], `${s}: the second between the pots`);
    assert.ok(all(s, 'flags').some((f) => f.x > pots[1] && leap - f.x > 70 && leap - f.x < 200 && f.floor === Y.mid), `${s}: a flag on the crux's lip`);
    const land = L(s).beats.find((b) => b.name.startsWith('7e'))!.x0;
    assert.ok(posts[5].x > leap && land - posts[5].x <= 120 && pots[2] > land, `${s}: the last golden post where the crux lands him, its pot past it`);
  }
});

test('what a post costs: the first nothing, each one after it more than the one before; unpicked, no two rests are far apart', () => {
  for (const s of SETTINGS) {
    const flags = all(s, 'flags').map((f) => f.x), posts = all(s, 'posts');
    const back = posts.filter((p) => !p.wilted).map((p) => p.x - Math.max(X.spawn, ...flags.filter((x) => x < p.x)));
    assert.ok(back[1] > back[0] && back[2] > back[1] && back[3] > back[1], `${s}: ${back.join(', ')} px back`);
    // (free to learn on: past the first post nothing costs a life before the next plain flag, every stretch has a floor)
    const next = Math.min(...flags.filter((x) => x > posts[0].x));
    for (let x = posts[0].x; x < next; x += 20) assert.ok(all(s, 'floors').some((f) => x >= f.x0 && x <= f.x1), `${s}: a drop at ${x}`);
    const rests = [X.spawn, ...flags, ...posts.filter((p) => !p.wilted).map((p) => p.x)].sort((a, b) => a - b);
    rests.slice(1).forEach((x, i) => assert.ok(x - rests[i] <= 2300, `${s}: ${rests[i]} to ${x}`));
    // (nobody is ever sent back to a place with no floor)
    for (const q of [...all(s, 'flags'), ...posts]) assert.ok(all(s, 'floors').some((f) => f.y === q.floor && q.x - 40 >= f.x0 && q.x + 40 <= f.x1), `${s}: the rest at ${q.x} has no floor`);
    for (const p of posts.filter((q) => q.wilted)) assert.ok(flags.some((x) => x < p.x && p.x - x <= POST.back), `${s}: a plain flag before the wilted post at ${p.x}`);
  }
});

test('no hollow holds him: whoever drops into one of the first gaps climbs out the far side with two jumps', () => {
  for (const s of SETTINGS) played(s, () => {
    const F = L(s).beats[0].floors!;
    const hollows = F.filter((f, i) => i > 0 && i < F.length - 1 && F[i - 1].y < f.y - 100 && F[i + 1].y < f.y - 100);
    assert.equal(hollows.length, 2);
    for (const h of hollows) {
      const sim = new RealPlay('5-5', 1);
      sim.safe = false;
      sim.stand(h.x0 + 40, h.y);
      let out = false;
      for (let k = 0; k < 8 && !out; k++) for (let i = 0; i < 40 && !out; i++) { sim.frame({ right: true, press: i === 6 || i === 15, jump: i >= 6 && i < 30 }); out = sim.p.grounded && sim.p.x > h.x1 && sim.p.y < h.y - 100; }
      assert.ok(out, `${s}: the hollow at ${h.x0} holds him`);
    }
  });
});

test('no root wall hangs out of a bank: one with lower ground against its left covers the 230 px piece painted down its face, 60 px of curved edge and all', () => {
  for (const s of SETTINGS) played(s, () => {
    const P = generateStage(levelConfig('5-5'), s).platforms.filter((p) => p.type === 'solid' && p.height >= 90);
    const walls = P.filter((p) => P.some((q) => q !== p && Math.abs(q.x + q.width - p.x) < 2 && q.y - p.y >= 60));
    assert.ok(walls.length > 4, `${walls.length} walls`);
    for (const p of walls) assert.ok(p.width >= 290, `${s}: the bank at ${p.x} is ${p.width} px wide`);
  });
});

test('a drop costs one heart on Normal and nothing on Easy: he is back at the golden post he left alone, and Dot says so; picked, at the rest before it (Easy: its bud saves him once more)', () => {
  for (const s of SETTINGS) for (const picked of [false, true]) played(s, () => {
    const sim = new RealPlay('5-5', 1);
    const at = `${s}, ${picked ? 'picked' : 'left alone'}`;
    sim.stand(X.flags.perch, Y.perch); for (let i = 0; i < 20; i++) sim.frame({});
    sim.stand(X.gold[2], Y.third); for (let i = 0; i < 20; i++) sim.frame({});
    if (picked) for (let i = 0; i < 60; i++) sim.frame({ down: true });
    assert.equal(dare(sim).posts[2].phase, picked ? (s === 'easy' ? 'bud' : 'bare') : 'whole', at);
    sim.safe = false;
    const hearts = sim.p.hp, lives = sim.e.lives, cost = s === 'normal' ? 1 : 0;
    // (Easy's bud, where he picked one, saves him once more; the next drop is the rest before it)
    const backs = !picked ? [X.gold[2], X.gold[2]] : s === 'easy' ? [X.gold[2], X.flags.perch] : [X.flags.perch, X.flags.perch];
    backs.forEach((x, n) => {
      sim.stand(X.gold[2] + 260, Y.height - 200);
      for (let i = 0; i < 150; i++) sim.frame({});
      assert.ok(Math.abs(sim.p.x - x) < 60, `${at}, drop ${n + 1}: he is at ${Math.round(sim.p.x)}`);
      assert.deepEqual([hearts - sim.p.hp, lives - sim.e.lives], [cost * (n + 1), 0], `${at}, drop ${n + 1}`);
    });
    assert.equal(sim.said.some((q) => q.text === WORDS.rested), !picked, `${at}: ${sim.said.map((q) => q.text).join(' / ')}`);
  });
});

test('the first two breaking boughs are met where a drop costs nothing, on both settings, before the first one over the valley', () => {
  for (const s of SETTINGS) {
    const F = all(s, 'floors'), firsts = F.filter((f) => f.crumble).sort((a, b) => a.x0 - b.x0).slice(0, 2);
    assert.ok(firsts.length === 2 && firsts[1].x1 < X.gold[1], `${s}: two of them before the second post`);
    for (const c of firsts) for (let x = c.x0; x <= c.x1; x += 10) assert.ok(F.some((f) => !f.crumble && f.y > c.y && x >= f.x0 && x <= f.x1), `${s}: nothing under the breaking bough at ${x}`);
  }
});

test('the last dare: Dot shows the breaking bough from the post without a word; the bough is whole again on every return; "They\'re for somebody." only for whoever still carries one, standing safe on the far side', () => {
  const post = X.gold[3];
  for (const s of SETTINGS) {
    const b = L(s).beats.find((q) => q.name.startsWith('7e'))!, bough = b.floors!.at(-1)!, far = L(s).beats.find((q) => q.name.startsWith('8a'))!, home = far.floors![0];
    assert.deepEqual(b.shows!.slice(0, 1).map((q) => [q.x, q.to.x > bough.x0 && q.to.x < bough.x1, q.to.floor]), [[post, true, bough.y]], s);
    assert.ok(!L(s).beats.flatMap((q) => q.says ?? []).some((q) => q.x > X.wilted[1] && q.x < home.x0), `${s}: nobody speaks between the crux and the far side`);
    assert.equal(!!bough.crumble, s === 'normal');
    played(s, () => {
      const sim = new RealPlay('5-5', 1);
      sim.safe = false;
      const plank = () => sim.platforms.find((p) => p.x === bough.x0 && p.y === bough.y)!;
      sim.stand(post, b.floors![0].y - 170); for (let i = 0; i < 20; i++) sim.frame({});
      for (let n = 0; n < 2; n++) {
        sim.stand((bough.x0 + bough.x1) / 2, bough.y);
        for (let i = 0; i < 75; i++) sim.frame({});
        assert.equal(!!plank().broken, s === 'normal', `${s}, time ${n + 1}: 2.5 s on it`);
        if (s === 'easy') sim.stand(bough.x1 + 120, Y.height - 200);
        for (let i = 0; i < 200 && !(sim.p.grounded && Math.abs(sim.p.x - post) < 60); i++) sim.frame({});
        assert.ok(Math.abs(sim.p.x - post) < 60 && !plank().broken, `${s}, time ${n + 1}: back at the post (${Math.round(sim.p.x)}), the bough whole`);
      }
      // (in the air over the far side: not a word; standing on it: said, but only while he has one)
      for (const carries of [false, true]) {
        const r = new RealPlay('5-5', 1), said = () => r.said.some((q) => q.text === WORDS.gift);
        if (carries) { r.stand(post, b.floors![0].y - 170); for (let i = 0; i < 20; i++) r.frame({}); for (let i = 0; i < 60; i++) r.frame({ down: true }); }
        r.fly(home.x1 - 200, home.y - 330, 0, 0, 0); for (let i = 0; i < 8; i++) r.frame({});
        assert.ok(!r.p.grounded && !said(), `${s}: not in the air`);
        for (let i = 0; i < 90; i++) r.frame({});
        assert.equal(said(), carries, `${s}, carrying: ${carries}: ${r.said.map((q) => q.text).join(' / ')}`);
      }
    });
  }
});

test('a first fall at the crux costs little: the breaking bough gone and he with it, he is back at the flag on its lip, and the bough is whole again', () => {
  played('normal', () => {
    const sim = new RealPlay('5-5', 1), flag = X.flags.crux, b = L('normal').beats.find((q) => q.name.startsWith('7d'))!.floors![0];
    sim.safe = false;
    const plank = () => sim.platforms.find((p) => p.x === b.x0 && p.y === b.y)!;
    sim.stand(flag, Y.mid); for (let i = 0; i < 20; i++) sim.frame({});
    sim.stand((b.x0 + b.x1) / 2, b.y);
    for (let i = 0; i < 60; i++) sim.frame({});
    assert.ok(plank().broken, 'the bough breaks');
    for (let i = 0; i < 200 && !(sim.p.grounded && Math.abs(sim.p.x - flag) < 60); i++) sim.frame({});
    assert.ok(Math.abs(sim.p.x - flag) < 60 && !plank().broken, `back at ${Math.round(sim.p.x)}, the bough ${plank().broken ? 'gone' : 'whole'}`);
  });
});

test('the plant card is only for whoever carries an orchid: with none, the wilted post says nothing', () => {
  for (const s of SETTINGS) for (const carries of [false, true]) played(s, () => {
    const sim = new RealPlay('5-5', 1);
    if (carries) dare(sim).posts[0].phase = 'bare';
    sim.stand(X.wilted[0] - 60, Y.wilted);
    for (let i = 0; i < 60; i++) sim.frame({});
    assert.equal(sim.said.some((q) => /plant one/.test(q.text)), carries, `${s}, carrying: ${carries}`);
  });
});

/** what comes and goes, taken away: the pots stopped at rest, every leaf shut, the baskets gone. His best flights from the lip, both jumps
 *  and the leaf held: the furthest floor he comes down on (a pot's own bark, 140 or more under the lip, is a try again, not a way over) */
function flownOver(s: Setting, lip: number, floor: number): number {
  let best = lip;
  for (let start = 60; start <= 200; start += 70) for (let second = 3; second <= 26; second += 2) {
    const sim = new RealPlay('5-5', 1);
    sim.safe = false;
    const d = dare(sim), web = (sim.e.w5 as unknown as { web?: { groups: Array<{ pads: Array<{ plat: number }> }> } }).web;
    const gone = new Set([...(web?.groups ?? []).flatMap((g) => g.pads.map((p) => p.plat)), ...d.laid.baskets.map((b) => b.id)]);
    for (const q of sim.platforms) if (gone.has(q.id)) q.y = 99999;
    d.lifts = () => false;
    sim.stand(lip - start, floor);
    let air = -1;
    for (let i = 0; i < 200; i++) {
      const p = sim.p, go = air < 0 && lip - p.x < 14;
      if (go) air = 0; else if (air >= 0) air++;
      sim.frame({ right: true, press: go || air === second, jump: air >= 0 });
      if (air > 4 && p.grounded) { if (p.x > lip + 40 && p.y < floor + 120) best = Math.max(best, p.x); break; }
      if (p.y > floor + 900) break;
    }
  }
  return best;
}
test('nothing that rests or shuts can be skipped: with the pots at rest, the leaves shut and the baskets gone, two jumps and the held leaf never reach the far side', () => {
  for (const s of SETTINGS) played(s, () => {
    const B = (n: string) => L(s).beats.find((b) => b.name.startsWith(n))!;
    const gaps: Array<[string, number, number, number]> = [
      ['the pot over nothing', 5600, Y.low, 6080], ['the three notes', B('4b').x0, Y.perch, B('4c').x0], ['the third pot', B('5b').x0, Y.third, 10475], ['the two notes', 10685, Y.third - 130, 11015], ['the baskets over nothing', B('4d').x0, Y.soft, B('4d').x1],
      ['the first pot', B('7a').x0, Y.wilted, B('7a').x1], ['the second pot', B('7c').x0, Y.islet, B('7c').x0 + 480], ['the two leaps', B('7d').x0, Y.mid, B('7d').x1 - 170], ['the last dare', B('7e').x0, B('7d').floors![1].y, B('7e').x1], ['the tune come back', B('8a').x0 + 420, Y.top, B('8b').x0 - 300],
    ];
    for (const [name, lip, floor, far] of gaps) { const x = flownOver(s, lip, floor); console.log(`${s}: ${name}: furthest ${Math.round(x)}, far side ${far}`); assert.ok(x < far - 20, `${s}: ${name} is flown over from ${lip}: down at ${Math.round(x)}, its far side ${far}`); }
  });
});

test('the first wilted post is in sight before he climbs: sideways from the lookout, upright from the foot', () => {
  const w = X.wilted[0], top = Y.wilted - 115;
  // (cameraFollow: his feet about 71% down the view, and the way ahead at least half of it)
  assert.ok(w - (X.lookLip - 40) < ((WORLD_VIEW_H * 844) / 390) * 0.62 && Y.look - top < WORLD_VIEW_H * 0.71, `sideways: ${w - X.lookLip} ahead, ${Y.look - top} up`);
  assert.ok(w - X.flags.foot < PORTRAIT_VIEW_W * 0.6 && Y.foot - top < ((PORTRAIT_VIEW_W * 844) / 390) * 0.71 - 90, `upright: ${w - X.flags.foot} ahead, ${Y.foot - top} up`);
});

test('the bare tree has its foot in the ground, and the door stands on the ground, a step up (the lead, 12-22: a trunk and a door over nothing)', () => {
  for (const s of SETTINGS) {
    const F = all(s, 'floors'), tree = all(s, 'climbs').find((c) => c.top === Y.wilted)!, end = L(s).exit;
    assert.ok(F.some((f) => !f.thin && f.y === tree.bottom && tree.x >= f.x0 && tree.x <= f.x1), `${s}: the tree's foot`);
    const under = F.filter((f) => !f.thin && f.y === end.floor && end.x > f.x0 + 100 && end.x < f.x1 - 100);
    assert.equal(under.length, 1, `${s}: the door's ground`);
    assert.ok(F.some((f) => !f.thin && f.x1 === under[0].x0 && f.y > end.floor && f.y - end.floor <= 60), `${s}: the step`);
  }
});

test('Easy is never harder: the same posts, pots, notes and flags; every floor at least as long; a heart past every resting place', () => {
  for (const k of ['posts', 'flags', 'lianas', 'climbs', 'says'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
  const len = (s: Setting) => all(s, 'floors').map((f) => f.x1 - f.x0), n = len('normal');
  len('easy').forEach((e, i) => assert.ok(e >= n[i], `floor ${i}: ${e} against ${n[i]}`));
  // (every resting place, and so every stretch from one to the next: the lead, 12-22)
  const hearts = all('easy', 'hearts').map((q) => q.x), rests = [...all('easy', 'flags'), ...all('easy', 'posts')].map((q) => q.x).sort((a, b) => a - b);
  rests.forEach((x, i) => assert.ok(hearts.some((h) => h > x && h < (rests[i + 1] ?? Infinity) && h - x <= 130), `a heart past ${x}`));
  assert.equal(all('normal', 'hearts').length, 0);
  assert.ok(BASKET.wEasy > BASKET.w);
});

test("the game's own checks on both settings; 55 to 90 petals (the lead, 12-22: only the ones that show a jump or a ride), every one within reach", () => {
  for (const s of SETTINGS) played(s, () => {
    const st = withGoals(generateStage(cfg(), s));
    assert.deepEqual(validateStage(st).errors, [], s);
    assert.deepEqual(pickupCheck(st), [], s);
    const n = st.collectibles.filter((c) => c.type === 'flower').length;
    assert.ok(n >= 55 && n <= 90, `${s}: ${n} petals`);
  });
});

test("each full leap's three petals lie on the leap itself: both jumps and the whole leaf, flown in the engine, pick them up (the old ones hung 170 px under him)", () => {
  played('normal', () => {
    const ends = new RealPlay('5-5', 1).platforms, petals = all('normal', 'petals').map((q) => q.x), out = L('normal').beats.find((b) => b.name.startsWith('8a'))!.x0;
    // (where the first petal hangs 135 past a lip, and the second and third 91 px apart, down the leaf's slant)
    const leaps = ends.filter((q) => { const r = q.x + q.width; return r < out && petals.some((x) => Math.abs(x - r - 135) < 2) && petals.some((x) => x - r > 280 && x - r < 465 && petals.some((z) => Math.abs(z - x - 91) < 2)); }).sort((p, q) => p.x - q.x);
    assert.equal(leaps.length, 6, leaps.map((q) => q.x + q.width).join(' '));
    for (const from of leaps) {
      const sim = new RealPlay('5-5', 1), lip = from.x + from.width;
      sim.stand(Math.max(from.x + 12, lip - 120), from.y);
      let t = -1, down = false;
      for (let i = 0; i < 240 && !(t > 0.6 && sim.p.grounded); i++) {
        if (t < 0 && sim.p.x >= lip - 14) t = 0;
        const jump = t >= 0 && (t < 0.3 || t >= 0.4);
        sim.frame({ right: true, jump, press: jump && !down } as never);
        down = jump;
        if (t >= 0) t += 1 / 30;
      }
      const left = sim.collectibles.filter((c) => c.type !== 'exit_totem' && c.x > lip && c.x < Math.min(lip + 565, sim.p.x) && !c.collected && Math.abs(c.y - from.y) < 150);
      assert.ok(sim.p.grounded && sim.p.x > lip + 430, `the leap off ${lip} lands (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`);
      assert.deepEqual(left.map((c) => `${Math.round(c.x)}@${Math.round(c.y)}`), [], `the leap off ${lip} (y ${from.y})`);
    }
  });
});

test('the five full leaps of the lamps, the crux, the last dare and the way home: Dot flies each one ahead of him, from where he runs up to the wood he lands on, so upright its landing comes into view', () => {
  for (const s of SETTINGS) {
    const floors = all(s, 'floors').filter((f) => f.thin), shows = all(s, 'shows');
    const leaps = shows.filter((q) => q.x !== all(s, 'posts')[5].x);
    const crux = L(s).beats.find((b) => b.name.startsWith('7d'))!.floors![0];
    assert.equal(leaps.length, 5, s);
    for (const q of leaps) {
      // (on the bough between the crux's two leaps it may start as he lands on it: the sooner the better, the view needs the time. READ-2, 12-23)
      // (the way home's is shown from the last leaf, one hop before the short bough he leaps from)
      const leaf = all(s, 'pads').flatMap((g) => g.at).find((a) => a.x === q.x && a.y === q.floor);
      const from = leaf ? floors.find((f) => f.x0 > leaf.x && f.x0 - leaf.x < 150)! : floors.find((f) => f.y === q.floor && q.x >= f.x0 && q.x <= f.x1)!, to = floors.find((f) => f.y === q.to.floor && q.to.x >= f.x0 && q.to.x <= f.x1)!;
      assert.ok(from && to && from !== to, `${s}: ${q.x} is no flight from wood to wood`);
      assert.ok(to.x0 - from.x1 <= (s === 'easy' ? 260 : 440) && from.x1 - q.x <= (leaf ? 260 : from.x0 === crux.x0 ? from.x1 - from.x0 : 200), `${s}: from ${q.x} over ${to.x0 - from.x1}`);
    }
  }
});

test('a breaking bough is fair: it holds at least the time a run along the whole of it takes, and 0.3 s more, so whoever lands and goes always makes it (one of 390 px held 1.1 s for a morning: 1.37 s to run)', () => {
  for (const s of SETTINGS) {
    const boughs = all(s, 'floors').filter((f) => f.crumble);
    assert.ok(boughs.length >= 2, s);
    for (const f of boughs) {
      const run = (f.x1 - f.x0) / PHYS.maxRun, hold = f.crumbleAfter ?? CRUMBLE_HOLD;
      assert.ok(hold >= run + 0.3, `${s}: the bough at ${f.x0} holds ${hold} s, a run along it is ${run.toFixed(2)}`);
    }
  }
});

test('nobody who does the right thing waits long: a breathing pot rests 1.2 s at most, and the first leaves start their tune as he lands, not while he is in the air', () => {
  for (const s of SETTINGS) {
    // (flown in the engine at every moment of each pot's round, 12-23: with these rests the longest stretch with no ride that works is 4.8 s; with 2.2 it was 6.3)
    for (const q of all(s, 'steam').filter((r) => r.breath)) assert.ok(q.breath!.rest <= 1.2, `${s}: the pot at ${q.x} rests ${q.breath!.rest} s`);
    const first = all(s, 'pads')[0], perch = all(s, 'flags').find((f) => f.x === X.flags.perch)!;
    assert.ok(first.wake !== undefined && first.at[0].x - first.wake > perch.x - 110, `${s}: the tune starts at ${first.at[0].x - (first.wake ?? 620)}`);
  }
});

test('every thin bough hangs on silk, as in 5-4 and 5-8, or is grown out of the bare tree', () => {
  for (const s of SETTINGS) {
    const thin = all(s, 'floors').filter((f) => f.thin), trunk = all(s, 'climbs').map((c) => c.x);
    assert.ok(thin.length > 15, s);
    for (const f of thin) assert.ok(f.hung || trunk.some((x) => x - f.x1 >= 0 && x - f.x1 <= 30), `${s}: the bough at ${f.x0}..${f.x1}, y ${f.y}, hangs on nothing`);
  }
});

test('the golden orchid\'s card: how, what he gets, then the price; and the line as he has picked it points ahead', () => {
  assert.equal(DARE_TEACH.post, 'Duck to pick it. It wakes sleeping stumps! But this rest goes.');
  assert.equal(LINES_55.take, 'Brave. I hate brave. Now find a sleeping stump.');
});

test('that card is done once no golden orchid is in his sight: picked, or walked by, the word goes to Dot again and again for a while, so nothing brings it back', () => {
  const card = (go: (r: RealPlay) => void) => {
    const r = new RealPlay('5-5', 1), host = (r.e as unknown as { callbacks: { onGuide?: (t: string, s: number, passed?: boolean) => void } }).callbacks, was = host.onGuide, done: number[] = [];
    host.onGuide = (t, n, passed) => { if (passed && t === DARE_TEACH.post) done.push(r.t); was?.(t, n, passed); };
    r.stand(X.gold[0] - 60, Y.first); r.wait(1);
    assert.equal(done.length, 0, 'in front of it, it stays');
    go(r);
    const t0 = r.t; r.wait(12);
    assert.ok(done.some((t) => t - t0 > 8), `still said done 8 s on (${done.map((t) => (t - t0).toFixed(1)).join(', ')})`);
  };
  card((r) => r.stand(1700, Y.first));
  card((r) => { (r.e as unknown as { pieces: DarePiece[] }).pieces.find((q) => q.kind === 'dare')!.posts[0].phase = 'bare'; });
});

test('the golden orchid\'s card stays through a hop, and comes once more at a later post for whoever has picked none; never for one who has', () => {
  const run = (pick: boolean) => {
    const r = new RealPlay('5-5', 1), e = r.e as unknown as { guide: (t: string, ...a: unknown[]) => void; callbacks: { onGuide?: (t: string, s: number, passed?: boolean) => void } }, said: number[] = [], done: number[] = [];
    const g = e.guide.bind(e), was = e.callbacks.onGuide;
    e.guide = (t, ...a) => { if (t === DARE_TEACH.post) said.push(r.t); g(t, ...a); };
    e.callbacks.onGuide = (t, n, passed) => { if (passed && t === DARE_TEACH.post) done.push(r.t); was?.(t, n, passed); };
    r.stand(X.gold[0] - 200, Y.first); r.wait(0.5);
    for (let i = 0; i < 24; i++) r.frame({ jump: i < 8, press: i === 0 });
    assert.equal(done.length, 0, 'a hop in front of it is no walking by');
    if (pick) {
      r.stand(X.gold[0], Y.first); r.wait(0.7);
      for (let i = 0; i < 33; i++) r.frame({ down: true });
      assert.equal((r.e as unknown as { pieces: DarePiece[] }).pieces.find((q) => q.kind === 'dare')!.count.picked, 1);
    }
    r.stand(2500, Y.high); r.wait(46);
    r.stand(X.gold[2] - 60, Y.third); r.wait(1);
    return said.length;
  };
  assert.equal(run(false), 2);
  assert.equal(run(true), 1);
});
