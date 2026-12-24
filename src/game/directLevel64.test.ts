/**
 * 6-4 "Low Tide" (direct/level64.ts): the level as laid; the lead's words verbatim, each in one place; one place, twice: what he digs dry he swims wet,
 * and nothing stands over a hole but wood too high to leap; the door out of reach of every leap from the water; the puddles at the width and the height
 * the hand was measured on; Easy never harder.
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
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { CRUX_64, DOOR_64, KEEL_64, LEVEL_64, LINE_IDS_64, LINES_64, PLANKS_64, WALLS_64, Y64 } from './direct/level64.ts';
import { DOT_WAKES } from './dotPlace.ts';
import { mudDigging, mudDug, mudOpen } from './softMud.ts';
import { stageAt, tideMoves, tideRests } from './tide.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { waysideApplies } from './wayside.ts';
import { swimPaths } from '../../tools/inspect/tideWay.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '6-4')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_64.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const up = (y: number) => Y64.bed - y;

/** the lead's words for 6-4, verbatim (briefs-1223/direct-64.txt and his ruling D of 12-23): the one place a test holds them */
const WORDS = {
  door: "You dig. I'll sit on this door. It's a very important door.", dig: "That's mud, not a wall. Dig!", crab: 'Sorry! Was this your wall?',
  sea: 'I think I let the sea in.', mud: "It's awake. Swim!", stay: "Let's stay till it's dark.", she: "She's waiting.",
} as const;
type Word = keyof typeof WORDS;
const WHO: Record<Word, 'Dot' | 'Pokey' | undefined> = { door: 'Dot', dig: undefined, crab: 'Pokey', sea: 'Pokey', mud: 'Pokey', stay: 'Dot', she: 'Pokey' };
const ON: Partial<Record<Word, string>> = { crab: mudOpen('crab'), sea: tideMoves('sea', 0), mud: tideRests('sea', 0), stay: DOT_WAKES, she: DOT_WAKES };

test('the registry: 6-4 is its hand-made file on both settings; its row, journal and clue as the lead gave them', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 6-4 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
  }
  const row = stageSpec(6, 4);
  assert.deepEqual([row?.type, row?.name, row?.desc, row?.travel], ['sprint', 'Low Tide', 'The door is up there. The sea is out.', 'up']);
  assert.equal(STAGE_LINES['6-4'], 'Dug a hole. Dug another. Let the whole sea in and swam home through my own holes. I would like that noted.');
  assert.equal(STAGE_CLUES['6-4'].title, 'His Own Prints');
  assert.ok(JSON.stringify(STAGE_CLUES['6-4']).includes('Small claw marks in wet mud, heading out. None heading back.'));
});

test('the words, verbatim, each held in one place, by whom and on what', () => {
  for (const k of Object.keys(WORDS) as Word[]) {
    // ("She's waiting." is 6-4's AND 6-8's, the same answer to the same temptation (the lead, 12-23): there it stands in these two places, once each, and nowhere
    //  else. 6-8's row is asked for as soon as 6-8 is a level of this kind)
    const also = k === 'she' && DIRECT_LEVELS['6-8'] ? [['say.6-8.she', '6-8', WORDS[k]]] : [];
    assert.deepEqual(DOT_LINES.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]).map((r) => [r[0], r[1], r[5]]).sort((p, q) => (p[1]! < q[1]! ? -1 : 1)), [[LINE_IDS_64[k], '6-4', WORDS[k]], ...also], `'${WORDS[k]}'`);
    assert.equal(LINES_64[k], WORDS[k]);
  }
  for (const s of SETTINGS) {
    const says = all(s, 'says');
    assert.deepEqual(says.map((q) => [q.text, q.story, q.on]), (Object.keys(WORDS) as Word[]).map((k) => [WORDS[k], WHO[k], ON[k]]), `${s}: in the order he hears them`);
    assert.equal(says.find((q) => q.text === WORDS.dig)!.unless, mudDigging('first'), `${s}: the digging line goes at the first scoop`);
  }
});

test('one place, twice: each tall wall stands over every leap, with a hole he digs in it and light in the hole; the door is far too high from the start', () => {
  for (const s of SETTINGS) {
    const digs = all(s, 'digs'), floors = all(s, 'floors');
    for (const [id, w] of Object.entries(WALLS_64)) {
      const d = digs.find((q) => q.id === id)!, wood = floors.find((f) => f.x0 === w.x0 && f.x1 === w.x1 && f.thin !== undefined)!;
      assert.ok(up(wood.y) - Y64.mark >= 300, `${s} ${id}: a wall ${up(wood.y) - Y64.mark} px over the sea: he leaps 230 and hoists himself 26`);
      assert.ok(w.x1 - w.x0 >= 240, `${s} ${id}: under 240 px the wood is drawn as a string`);
      assert.ok(d.kind === 'wall' && d.x0 > w.x0 && d.x1 < w.x1 && Math.abs(d.top - (wood.y + wood.thin!)) < 1 && up(d.floor) === w.floor, `${s} ${id}: its mud fills its hole`);
      assert.equal(d.light, 'right', `${s} ${id}: the light that shows him the hole`);
    }
    assert.ok(DOOR_64.up - DOOR_64.start >= 400, 'far too high');
    assert.ok(all(s, 'lookAlong').some((q) => q.at === DOOR_64.spawn && q.sideways), `${s}: the slow look at the door, in both shapes`);
  }
});

test('no wood between 50 and 90 px deep: the ground\'s drawer paints it down to the bottom of the picture', () => {
  for (const s of SETTINGS) for (const f of all(s, 'floors')) if (f.thin !== undefined) assert.ok(f.thin < 50 || f.thin >= 90, `${s}: the wood at x ${f.x0} is ${f.thin} px deep`);
});

test('the puddles: never wider than one the route tool calls fair, and Easy narrower at every leap; the lost places come in the order he meets them', () => {
  /** each leap over gray: [gap, rise] from floor or root to the next, left to right */
  const leaps = (s: Setting) => all(s, 'water').flatMap((w) => {
    const floors = all(s, 'floors').filter((f) => f.thin === undefined), left = floors.find((f) => f.x1 === w.x0)!, right = floors.find((f) => f.x0 === w.x1)!;
    const tops = [{ x0: left.x0, x1: left.x1, y: left.y }, ...(w.roots ?? []).map((r) => ({ x0: r.x0, x1: r.x1, y: w.y - r.up })), { x0: right.x0, x1: right.x1, y: right.y }];
    return tops.slice(1).map((t, i) => ({ x: tops[i].x1, gap: t.x0 - tops[i].x1, rise: tops[i].y - t.y }));
  }).filter((q) => q.x !== 2710); // (the bilge is crossed on its planks)
  const n = leaps('normal'), e = leaps('easy');
  assert.equal(n.length, e.length);
  n.forEach((q, i) => {
    assert.ok(q.gap <= 150 || (q.gap <= 165 && q.rise <= 50), `the leap at x ${q.x}: ${q.gap} px and ${q.rise} up`);
    assert.ok(e[i].gap < q.gap && e[i].rise <= q.rise, `Easy at x ${q.x}: ${e[i].gap} px and ${e[i].rise} up, Normal ${q.gap} and ${q.rise}`);
  });
  assert.ok(n.filter((q) => q.gap >= 145 && q.rise >= 70 && q.rise <= 82).length === 5, 'the five that ask one jump or two (seven till the lead, 12-23: the second and the third only said the first again)');
  for (const s of SETTINGS) {
    const flags = all(s, 'flags').map((f) => f.x), turn = flags.findIndex((x, i) => i > 0 && x > 13500 && up(all(s, 'flags')[i].floor) > Y64.mark); // (the keel's own flag stands high too, on the way out)
    assert.equal(L(s).flagsMet, true);
    assert.deepEqual(flags.slice(0, turn), [...flags.slice(0, turn)].sort((a, b) => a - b), `${s}: out, to the right`);
    assert.deepEqual(flags.slice(turn), [...flags.slice(turn)].sort((a, b) => b - a), `${s}: home, to the left`);
    for (const f of all(s, 'flags').slice(turn)) assert.ok(up(f.floor) > Y64.mark, `${s}: a flag for the way home stands out of the water`);
    assert.deepEqual(flags.slice(-2), [CRUX_64.flag, CRUX_64.last]);
    // (the last one is past the keel, 2,000 px from the door at the most, and out of reach from the wreck while it is dry: his longest leap is about 260)
    assert.ok(CRUX_64.last < KEEL_64.x0 && CRUX_64.last - DOOR_64.x < 2000 && 2150 - 1850 >= 290);
  }
});

test('Easy: the gray wakes later, further off and slower; a heart by every flag on the way out', () => {
  const mud = (s: Setting) => all(s, 'tides')[0].moves[0].mud!;
  const n = mud('normal'), e = mud('easy');
  assert.ok(e.at < n.at && e.speed! < n.speed! && e.start! - e.at > n.start! - n.at);
  assert.ok(all('easy', 'hearts').length > all('normal', 'hearts').length);
});

test('the door is out of reach from the water: no leap, from any depth, with a second jump at any moment, sets him on its ledge', () => {
  setDifficulty('normal');
  const S = new RealPlay('6-4', 1), e = S.e as unknown as { moments: string[] };
  S.useRealInput();
  e.moments.push(mudOpen('sea'));
  S.stand(14300, Y64.bed - 267);
  for (let i = 0; i < 210; i++) S.frame({});
  const top = Y64.bed - Y64.mark;
  let best = 0, tries = 0;
  for (const x of [500, 540, 700, 740, 780, 830, 900]) for (const deep of [0, 160]) for (const second of [0.12, 0.3, 0.45]) for (const steer of [0, 0.3]) {
    S.fly(x, top + 40 + deep, 0, 0, 1);
    tries++;
    let left = -1, two = false;
    for (let f = 0; f < 100; f++) {
      const wet = !!S.p.swim, press: boolean = wet ? f % 4 === 2 : left >= 0 && !two && left >= second * 30;
      if (!wet && press) two = true;
      S.frame({ ...(!wet && left >= steer * 30 ? { left: true } : {}), ...(press ? { press: true, jump: true } : { jump: !wet && left >= 0 }) });
      if (wet && !S.p.swim) left = 0; else if (!wet && left >= 0) left++;
      best = Math.max(best, up(S.p.y));
      if (S.p.grounded || (left > 0 && S.p.swim)) break;
    }
    assert.ok(!(S.p.grounded && up(S.p.y) > DOOR_64.up - 10), `from x ${x}, ${deep} px deep, the second jump at ${second}`);
  }
  assert.ok(tries >= 80 && best > Y64.mark + 120, `he did leap (${Math.round(best)} at the best)`);
});

test('the crux cannot be gone round (the lead, 12-23): the keel stands down to the bed, no swim leads past it; out, five planks climb it and none can be skipped', () => {
  for (const s of SETTINGS) {
    const st = layDirect(cfg(), L(s), s), wet = stageAt(mudDug(st as never) as never, () => true) as typeof st, sea = wet.openWater!.find((w) => w.x0 === Y64.x0)!;
    const at = (x: number, u: number) => ({ x, y: Y64.bed - u });
    const [past, back] = swimPaths(sea, wet.platforms, at(3400, 500), [at(2400, 340), at(3600, 320)]);
    assert.equal(past, null, `${s}: a swim leads past the keel`);
    assert.ok(back, `${s}: (and the control: from the same place one leads out by the stern)`);
    // (over the sea it stands higher than the step he leaps from, across a gap; the leap is one the route tool calls fair)
    const step = all(s, 'floors').find((f) => f.x0 > KEEL_64.x1 && f.x1 < WALLS_64.stern.x0 && up(f.y) > Y64.mark)!;
    assert.ok(step.x0 - KEEL_64.x1 >= 100 && step.x0 - KEEL_64.x1 <= 150 && KEEL_64.top - up(step.y) <= 130, `${s}: the leap to the keel`);
  }
  const ups = [250, ...PLANKS_64.map((q) => q[2]), KEEL_64.top];
  ups.slice(1).forEach((u, i) => assert.ok(u - ups[i] <= 130, `step ${i + 1} is ${u - ups[i]} px`));
  // (two jumps rise 218 at the most: the plank after next is out of reach but the one straight over him, on his own side)
  assert.ok(KEEL_64.top - PLANKS_64[PLANKS_64.length - 2][2] > 218, 'the last plank can be skipped');
  assert.equal(all('normal', 'floors').filter((f) => f.crumble).length, 5);
  // (old planks on two ropes, never a stump in the air: the lead, 12-23; and every deck stands on two posts that reach the ground under it)
  for (const s of SETTINGS) {
    const posts = (all(s, 'water')[0] as { dress?: ReadonlyArray<{ n: string; x: number; foot?: number }> }).dress!.filter((d) => d.n === 'stilt');
    for (const f of all(s, 'floors').filter((q) => q.thin === 40)) {
      const mine = posts.filter((d) => d.x > f.x0 && d.x < f.x1);
      assert.equal(mine.length, 2, `${s}: the deck at x ${f.x0}`);
      for (const d of mine) assert.ok(all(s, 'floors').some((g) => g !== f && d.x > g.x0 && d.x < g.x1 && Math.abs(g.y + 6 - d.foot!) < 1), `${s}: the post at x ${d.x} ends in the air`);
    }
  }
  for (const s of SETTINGS) for (const f of all(s, 'floors').filter((q) => q.crumble)) assert.equal(f.planks, true, `${s}: x ${f.x0} hangs on nothing`);
});

test('a piranha in the last two puddles and nowhere before; nobody speaks when he is hurt; a heart by every flag on Easy', () => {
  for (const s of SETTINGS) {
    const water = all(s, 'water').map((w) => [w.x0, w.x1]).slice(-2), rings = all(s, 'rings');
    assert.deepEqual(rings.map((r) => r.up), ['piranha', 'piranha']);
    rings.forEach((r, i) => assert.ok((r.at as number) > water[i][0] + 40 && (r.at as number) < water[i][1] - 40, `${s}: ${r.at} is in its puddle`));
  }
  assert.equal(waysideApplies(cfg()), false);
  for (const s of SETTINGS) {
    // (Dot sits on the door: past the first wall she is out of earshot; and every flag on the way home is a swimmer's too, at any depth)
    assert.deepEqual(L(s).dotFar, [{ x0: 1650, x1: Y64.width }]);
    const f = all(s, 'flags') as ReadonlyArray<{ x: number; swim?: true }>, home = f.slice(f.findIndex((q) => q.swim));
    assert.equal(home.length, 8);
    assert.ok(home.every((q) => q.swim) && home[0].x === 14026 && home[7].x === CRUX_64.last);
  }
  for (const f of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - f.x) <= 60 && h.floor === f.floor), `no heart by the flag at x ${f.x}`);
});

test('the last wall: dig it and do nothing, or go on to the right: the sea carries him back to the left, then lifts him to its top or out onto the bank, never under a roof; a petal is close on his left', () => {
  // (READ-2, 12-23: he hung under the roof of the hole he had just dug, 3 of 3 with right held; the bots turn at once and never met it)
  for (const s of SETTINGS) for (const how of ['nothing', 'right', 'right, a second']) {
    setDifficulty(s);
    const r = new RealPlay('6-4', 1), e = r.e as unknown as { moments: string[]; player: { x: number; y: number; grounded: boolean; swim?: { open?: unknown } }; currentStage: { collectibles: Array<{ x: number; y: number; type: string; collected: boolean }> } };
    Object.assign(e.player, { x: 15180, y: Y64.bed - 170, vx: 0, vy: 0, grounded: true });
    let open = -1, least = Infinity;
    for (let i = 0; i < 900 && (open < 0 || i - open < 240); i++) {
      if (open < 0 && e.moments.includes('open:sea')) open = i;
      if (open >= 0 && i - open < 45) least = Math.min(least, e.player.x);
      r.frame(open < 0 || how === 'right' || (how !== 'nothing' && i - open < 30) ? { right: true } : {});
    }
    const p = e.player, up = Y64.bed - p.y, name = `${s}, ${how}: x ${Math.round(p.x)}, up ${Math.round(up)}`;
    assert.ok(open > 0, `${name}: the wall was never dug through`);
    assert.ok(least < 15160, `${name}: the sea carries him back out to the left as it bursts in, whatever his thumb does: only to x ${Math.round(least)}`);
    assert.ok(p.x < Y64.width && (p.swim?.open ? up > Y64.mark - 60 : up >= Y64.mark), `${name}: eight seconds after the sea came he is neither at its top nor on the bank`);
    if (p.swim?.open) assert.ok(e.currentStage.collectibles.some((c) => c.type === 'flower' && !c.collected && c.x < p.x - 30 && c.x > p.x - 180 && Math.abs(c.y - p.y) < 120), `${name}: no petal close on his left`);
  }
  setDifficulty('normal');
});
