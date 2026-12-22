/**
 * 5-4'S MUSICAL WEB IN THE REAL ENGINE (ENG-W5E; w5Pads.ts, the toys direct/webHarness.ts 5-70 to 5-74, the bots' skill
 * tools/inspect/padBot.ts), both settings: the level check, every bot over every toy, the slowest walker over every group, the crossing with
 * the sound off, every let-go of the swing, the silk line, the bell he rings himself. (The bar runs seeds 1-12: tools/engine/w5ebar.ts.)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { withFixtureConfig, RealPlay, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { RING_ROW, RING_TOY, SILK_ROW, SILK_TOY, SWING_ROW, SWING_TOY, WEB_TOY, WEB_TOYS } from './direct/webHarness.ts';
import { BOW, bowFaults, hopTime, newBow, stepBow, PADS, SILK, silkHold, SKIP, skipReach, type W5Pads } from './w5Pads.ts';
import { fly, onBare, skipTable } from '../../tools/engine/skipflight.ts';
import { engineGuideLine } from './dotLines.ts';
import { W5_TEACH } from './w5Kit.ts';
import { forgetSent } from './tipMemory.ts';
import { emptyGuideView } from './dotGuideView.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { padBotStep, WEB_SKILL } = await import('../../tools/inspect/padBot.ts');
const SETTINGS = ['normal', 'easy'] as const;
type Setting = (typeof SETTINGS)[number];
const DT = 1 / 30;

function onToy<X>(id: string, s: Setting, fn: () => X): X {
  setDifficulty(s);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: WEB_TOYS[id]('normal'), easy: WEB_TOYS[id]('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; setDifficulty('normal'); }
}
const web = (sim: RealPlay) => (sim.e.w5 as { web: W5Pads }).web;
/** a player who plays only the web's skill: `late` the slowest walker */
const walker = (sim: RealPlay, late?: number) => {
  const host = { sim, seed: 2, who: { stopReact: 0.4, thumb: [0.09, 0.065] as [number, number] } };
  return (): Pad => padBotStep(host, late)?.pad ?? {};
};

test('the level check passes every toy, both settings, and no silk line is in the stage\'s own vines', () => {
  for (const id of Object.keys(WEB_TOYS)) for (const s of SETTINGS) {
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(id), WEB_TOYS[id](s), s), v = validateStage(st);
    assert.ok(v.ok, `${id} ${s}: ${v.errors.join('; ')}`);
    assert.ok(st.vines.every((q) => !q.slip && !q.silk), id);
  }
  setDifficulty('normal');
});

for (const id of Object.keys(WEB_TOYS)) test(`every bot plays ${id}, both settings, seed 1: the shrine, no rescue, no life lost`, () => {
  for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) {
    const r = onToy(id, s, () => castRun(bot, s, id, 1));
    assert.ok(r.pass && r.rescues === 0 && r.lives === 0, `${bot} ${s}: ${r.end}, rescues ${r.rescues}, lives ${r.lives}`);
  }
});

test('planted: with the web skill off, bots take the leaves for plain floors that come and go, and fall; with the ring off, the leaves never open for them: RED', () => {
  const bad = (id: string, bots: string[]) => bots.flatMap((b) => [1, 2, 3].map((seed) => onToy(id, 'normal', () => castRun(b, 'normal', id, seed)))).filter((r) => !(r.pass && r.lives === 0 && r.rescues === 0)).length;
  WEB_SKILL.cross = false;
  try { const n = bad(WEB_TOY, ['kid', 'child']); assert.ok(n >= 2, `RED as planted: ${n} of 6 runs lost`); } finally { WEB_SKILL.cross = true; }
  WEB_SKILL.ring = false;
  try { const n = bad(RING_TOY, ['adult']); assert.equal(n, 3, 'RED as planted: not one gets across'); } finally { WEB_SKILL.ring = true; }
});

/** every group come to from bark, in the real engine, by the slowest walker: does he reach the far bark, never off a leaf? */
function slowWalks(s: Setting): string[] {
  const out: string[] = [];
  for (const id of Object.keys(WEB_TOYS)) onToy(id, s, () => {
    const n = web(new RealPlay(id, 1)).groups.length;
    for (let i = 0; i < n; i++) {
      const sim = new RealPlay(id, 1), g = web(sim).groups[i];
      if (g.from.by !== 'bark' || g.to.by !== 'bark') continue;
      const line = g.ring ? web(sim).silk.findIndex((l) => l.id === g.ring!.line) : -1;
      sim.stand(line < 0 ? g.from.x - g.dir * 40 : web(sim).silk[line].x, g.from.y);
      const step = walker(sim, PADS.react);
      let low = 0, there = false;
      for (let f = 0; f < 30 * 60 && !there; f++) {
        sim.frame(step());
        low = Math.max(low, sim.p.y - Math.max(g.from.y, g.to.y));
        there = sim.p.grounded && Math.abs(sim.p.y - g.to.y) < 3 && (sim.p.x - g.to.x) * g.dir > -4;
      }
      if (!there || low > 6) out.push(`${id} '${g.id}' ${s}: ${there ? 'across' : 'not across'}, ${low.toFixed(0)} px under the bark`);
    }
  });
  return out;
}
for (const s of SETTINGS) test(`THE SLOWEST WALKER (${s}): he sets off as the first leaf's stillness runs out, takes ${PADS.react} s on every leaf, and is never dropped by one, on any group`, () => {
  assert.deepEqual(slowWalks(s), []);
});
test('planted (a fold of 0.7 s, past the maker): the slowest walker is dropped: RED', () => {
  const P = PADS as { fold: number }, was = P.fold;
  // (the layout is checked with the true number, the stage played with the short one)
  const sim = onToy('5-70', 'normal', () => new RealPlay('5-70', 1));
  P.fold = 0.7;
  try {
    const w = web(sim) as unknown as { easy: boolean | null };
    w.easy = null; // (its times read again)
    sim.stand(960, 900);
    const step = walker(sim, PADS.react);
    let low = 0;
    for (let f = 0; f < 30 * 20; f++) { sim.frame(step()); low = Math.max(low, sim.p.y - 900); }
    assert.ok(low > 60, `RED as planted: ${low.toFixed(0)} px down`);
  } finally { P.fold = was; }
});

test('the rule\'s hop is the engine\'s: from a stand, every step the maker allows (88 to 176 across, 64 up to 64 down) is landed within the seconds it counts', () => {
  onToy('5-70', 'normal', () => {
    for (const dx of [88, 120, 150, 176]) for (const up of [-64, -30, 0, 30, 64]) {
      const sim = new RealPlay('5-70', 1);
      const plat = (id: number, x: number, y: number) => ({ id, x: x - PADS.w / 2, y, width: PADS.w, height: PADS.h, type: 'solid' }) as never;
      sim.bare([plat(1, 1000, 900), plat(2, 1000 + dx, 900 - up)]);
      const t = hopTime(dx - PADS.w / 2, up, 40)!;
      assert.ok(t !== null, `${dx} across, ${up} up is allowed`);
      let off = 1000;
      for (let w = 0; w <= 40; w += 4) { off = 1000 + w; if (hopTime(dx - PADS.w / 2 - w, up, 0) !== null) break; }
      sim.stand(off, 900);
      let f = 0;
      do { const stop = sim.p.x + (Math.sign(sim.p.vx) * sim.p.vx ** 2) / 2600; sim.frame({ jump: f < 10, press: f === 0, ...(stop < 1000 + dx - 5 ? { right: true } : stop > 1000 + dx + 5 ? { left: true } : {}) }); f++; } while (f < 60 && !(sim.p.grounded && f > 3));
      const air = (f * DT), walk = (off - 1000) / PADS.calm;
      assert.ok(Math.abs(sim.p.y - (900 - up)) < 3 && sim.p.x > 1000 + dx - PADS.w / 2 - 12, `${dx}, ${up}: landed at ${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)}`);
      assert.ok(air + walk <= t + 0.07, `${dx}, ${up}: ${(air + walk).toFixed(2)} s, counted ${t.toFixed(2)}`);
    }
  });
});

for (const s of SETTINGS) test(`A SHUT WEB CANNOT BE FLOWN OVER (${s}): the maker\'s table is the engine\'s own best flight, and between its rows the maker is never short of it`, () => {
  const flown = skipTable(s, SKIP.rise);
  SKIP.rise.forEach((r, i) => assert.ok(Math.abs(flown[i] - SKIP[s][i]) <= 4, `${r} up: flown ${flown[i]}, the table ${SKIP[s][i]}`));
  const mid = [-20, 20, 60, 100, 140, 180];
  skipTable(s, mid).forEach((x, i) => assert.ok(x < skipReach(mid[i]) + SKIP.spare, `${mid[i]} up: flown ${x}, the maker allows for ${(skipReach(mid[i]) + SKIP.spare).toFixed(0)}`));
});
test('and on every toy\'s own web, shut, the best flight never lands on its far bark; planted (the far bark level): it does, RED', () => {
  const flights = [0, 2, 4, 6].flatMap((late) => Array.from({ length: 40 }, (_, k) => ({ late, second: 4 + k * 2, off: 1 })));
  let webs = 0;
  for (const s of SETTINGS) {
    const at = Object.keys(WEB_TOYS).flatMap((id) => onToy(id, s, () => web(new RealPlay(id, 1)).groups.filter((g) => g.from.by === 'bark' && g.to.by === 'bark').map((g) => ({ name: `${id} ${g.id}`, gap: Math.abs(g.to.x - g.from.x), rise: g.from.y - g.to.y }))));
    webs += at.length;
    onBare(s, (sim) => {
      for (const w of at) assert.ok(!flights.some((f) => fly(sim, f, w).landed), `${w.name} (${s}): ${w.gap} across, ${w.rise} up`);
      assert.ok(flights.some((f) => fly(sim, f, { gap: 566, rise: 0 }).landed), 'RED as planted');
    });
  }
  assert.ok(webs >= 12, `${webs} webs`);
});

test('THE SOUND OFF: with no note handed to any voice the crossing is the same, frame by frame', () => {
  const trace = (mute: boolean) => onToy(WEB_TOY, 'normal', () => {
    const sim = new RealPlay(WEB_TOY, 1), out: string[] = [], step = walker(sim);
    if (mute) { const w = web(sim), was = w.step.bind(w); w.step = (h, dt) => was({ ...h, notes: undefined }, dt); }
    sim.stand(web(sim).groups[0].from.x - 40, 900);
    for (let f = 0; f < 30 * 14; f++) { sim.frame(step()); out.push(`${sim.p.x.toFixed(2)},${sim.p.y.toFixed(2)}`); }
    assert.ok(sim.p.x > web(sim).groups[0].to.x, 'and he is across');
    return out;
  });
  assert.deepEqual(trace(true), trace(false));
});

test('the leaf gives under him as he lands, him with it, and comes back; his body and the floor never move', () => {
  onToy(WEB_TOY, 'normal', () => {
    const sim = new RealPlay(WEB_TOY, 1), w = web(sim), g = w.groups[0], step = walker(sim), dips: number[] = [];
    sim.stand(g.from.x - 40, 900);
    for (let f = 0; f < 30 * 14; f++) {
      sim.frame(step());
      dips.push(sim.e.w5.drawSink);
      if (w.st[0].trod >= 0 && sim.p.grounded) assert.ok([...g.pads, g.to].some((q) => Math.abs(sim.p.y - q.y) < 0.01), 'his feet on the floor of it');
    }
    assert.ok(Math.max(...dips) > PADS.dip * 0.6, `${Math.max(...dips).toFixed(1)} px`);
    assert.equal(dips.filter((d, i) => d > 0 && !(dips[i - 1] > 0)).length, g.pads.length, 'once a leaf');
    assert.equal(dips[dips.length - 1], 0);
  });
});

test('one landing, one pluck: wherever on a leaf he stands, to the last pixel the engine holds him up, it is the leaf he is on, and the web never hums back early', () => {
  onToy('5-70', 'easy', () => {
    let out = 0;
    for (let d = -80; d <= 80; d += 2) {
      const sim = new RealPlay('5-70', 1), w = web(sim), g = w.groups[0], q = g.pads[2], was = w.step.bind(w);
      let plucks = 0;
      w.step = (h, dt) => was({ ...h, notes: (c) => { plucks += c.filter((n) => n.kind === 'true').length; h.notes?.(c); } }, dt);
      sim.stand(970, 900);
      for (let f = 0; f < 30 * 20 && w.at(0, 2).phase !== 'open'; f++) sim.frame({});
      Object.assign((sim.e.w5 as { last: object }).last, { x: q.x + d, y: q.y });
      Object.assign(sim.p, { x: q.x + d, y: q.y - 24, vx: 0, vy: 60, grounded: false });
      for (let f = 0; f < 30; f++) sim.frame({});
      if (!sim.p.grounded || Math.abs(sim.p.y - q.y) > 1) continue;
      out = Math.max(out, Math.abs(d) - PADS.w / 2);
      assert.deepEqual([plucks, w.st[0].trod, w.st[0].sang], [1, 2, -1], `${d} px from its middle`);
    }
    assert.ok(out > 0 && out <= PADS.edge, `the engine holds him up to ${out} px past the edge`);
  });
});

test('HE PLAYS IT HIMSELF: each leaf he lands on plucks its own note, and once across the web hums the tune back in its order', () => {
  onToy(WEB_TOY, 'normal', () => {
    const sim = new RealPlay(WEB_TOY, 1), w = web(sim), g = w.groups[0], own: number[] = [], back: number[] = [], step = walker(sim), was = w.step.bind(w);
    w.step = (h, dt) => was({ ...h, notes: (q) => { for (const c of q) if (c.kind === 'true') (c.g > h.t + 0.1 ? back : own).push(PADS.ladder.indexOf(c.step as never)); h.notes?.(q); } }, dt);
    sim.stand(g.from.x - 40, 900);
    for (let f = 0; f < 30 * 14; f++) sim.frame(step());
    assert.deepEqual(own, g.pads.map((p) => p.n));
    assert.deepEqual(back, [...g.pads].sort((a, b) => a.beat - b.beat).map((p) => p.n));
    assert.ok((sim.e.moments as string[]).includes('pads:five:crossed'));
  });
});

for (const s of SETTINGS) test(`A SWING THAT LANDS ON A NOTE (${s}): let go at any moment of any swing, through a whole round: he lands on a leaf, or the low road costs him nothing`, () => {
  onToy(SWING_TOY, s, () => {
    const probe = new RealPlay(SWING_TOY, 1), round = web(probe).timesOf(0).round;
    let leaf = 0, road = 0, other = 0;
    for (let k = 0; k < 60; k++) {
      const sim = new RealPlay(SWING_TOY, 1), v = sim.vines.find((q) => q.x === SWING_ROW.liana)!;
      sim.fly(v.x, v.bottomY - 110, 60, 0);
      const hp = sim.p.hp, wait = Math.round((k / 60) * round * 30) + 8;
      for (let f = 0; f < wait; f++) sim.frame({ right: true });
      assert.ok(sim.p.isVineSwinging, 'the green one holds');
      sim.frame({ right: true, jump: true, press: true });
      let f = 0;
      const pad = web(sim).groups[0].pads[0];
      while (f++ < 30 * 5 && !(sim.p.grounded && !sim.p.isVineSwinging)) { const d = pad.x - sim.p.x; sim.frame(sim.p.y < pad.y + 40 && Math.abs(d) > 8 ? (d > 0 ? { right: true, jump: f < 8 } : { left: true }) : {}); }
      const on = web(sim).groups[0].pads.some((p) => Math.abs(sim.p.y - p.y) < 3 && Math.abs(sim.p.x - p.x) < 64);
      if (on) leaf++; else if (sim.p.grounded) road++; else other++;
      assert.ok(!sim.died && sim.p.hp === hp, `let go at ${(wait * DT).toFixed(2)} s: no heart, no life`);
    }
    assert.equal(other, 0);
    assert.ok(leaf >= 12, `${leaf} of 60 land on a leaf, ${road} on the low road`);
    console.log(`# ${s}: of 60 let-gos over one round, ${leaf} land on a leaf, ${road} on bark or the low road, 0 cost a heart`);
  });
});

for (const s of SETTINGS) test(`THE SILK LINE (${s}): it holds him ${silkHold(s === 'easy')} s, stretches ${SILK.stretch} px, thins, and lets him down on the soft moss; no heart; the liana beside it holds for ever`, () => {
  onToy(SILK_TOY, s, () => {
    const sim = new RealPlay(SILK_TOY, 1), v = sim.vines.find((q) => q.slip)!, hp = sim.p.hp;
    sim.fly(SILK_ROW.silk - 20, 800, 60, 40);
    let held = 0, foot = 0, thin = 0;
    for (let f = 0; f < 30 * 8; f++) {
      sim.frame({});
      if (sim.p.isVineSwinging && sim.p.swingVineId === v.id) { held++; foot = Math.max(foot, v.bottomY); thin = Math.max(thin, v.slip!.thin); }
      else if (held) break;
    }
    assert.ok(Math.abs(held * DT - silkHold(s === 'easy')) < 0.12, `held ${(held * DT).toFixed(2)} s`);
    assert.ok(foot > SILK_ROW.silk * 0 + 880 + SILK.stretch - 4 && thin > 0.9, `stretched to ${foot.toFixed(0)}, thin ${thin.toFixed(2)}`);
    for (let f = 0; f < 60 && !sim.p.grounded; f++) { sim.frame({}); assert.ok(!sim.p.isVineSwinging, 'nothing catches him out of the drop'); }
    assert.ok(sim.p.grounded && !sim.died && sim.p.hp === hp, 'down on the moss, no heart');
    // (a flick on it only lets go: it never throws him)
    const b = new RealPlay(SILK_TOY, 1);
    b.fly(SILK_ROW.silk - 20, 800, 60, 40);
    for (let f = 0; f < 20; f++) b.frame({});
    const x = b.p.x, y = b.p.y;
    b.frame({ right: true, jump: true, press: true });
    let top = y;
    for (let f = 0; f < 40 && !b.p.grounded; f++) { b.frame({ jump: true }); top = Math.min(top, b.p.y); }
    assert.ok(top >= y - 2 && Math.abs(b.p.x - x) < 60, `a flick: no higher (${(y - top).toFixed(0)}), ${Math.abs(b.p.x - x).toFixed(0)} px across`);
    // (and the green one)
    const g = new RealPlay(SILK_TOY, 1);
    g.fly(SILK_ROW.liana, 780, 60, 40);
    for (let f = 0; f < 30 * 12; f++) g.frame({});
    assert.ok(g.p.isVineSwinging, 'twelve seconds on, the green one still holds him');
  });
});

for (const s of SETTINGS) test(`RING THE BELL (${s}): shut and silent until he pulls it; it sets him down on the bark; the tune plays once and sleeps; rung again while it plays, another round follows, never a cut`, () => {
  onToy(RING_TOY, s, () => {
    const pull = (sim: RealPlay) => {
      for (let f = 0; f < 11; f++) sim.frame({ up: true, jump: true, press: f === 0 });
      assert.ok(sim.p.isVineSwinging, 'a hop from the bark catches it');
      for (let f = 0; f < 30 * 6 && !(sim.p.grounded && !sim.p.isVineSwinging); f++) sim.frame({});
      assert.ok(sim.p.grounded && Math.abs(sim.p.y - 900) < 2 && sim.p.x < RING_ROW.lip, 'down on the bark');
    };
    const sim = new RealPlay(RING_TOY, 1), hp = sim.p.hp;
    sim.stand(RING_ROW.line, 900);
    for (let f = 0; f < 30 * 6; f++) { sim.frame({}); assert.ok(!web(sim).st[0].on); }
    const T = web(sim).timesOf(0);
    pull(sim);
    assert.ok(web(sim).st[0].on && web(sim).st[0].t < 0.6, 'the tune begins as it lets go, at its first note');
    let n = 0;
    while (web(sim).st[0].on && n++ < 30 * 60) sim.frame({});
    assert.ok(Math.abs(n * DT - T.round) < 0.8, `one round (${(n * DT).toFixed(1)} s of ${T.round.toFixed(1)}), then asleep`);
    for (let k = 0; k < 5; k++) { sim.stand(RING_ROW.line, 900); for (let f = 0; f < 40; f++) sim.frame({}); pull(sim); }
    assert.ok(sim.p.hp === hp && !sim.died, 'as often as he likes, and it costs nothing');
    // (rung while it plays)
    const b = new RealPlay(RING_TOY, 1);
    b.stand(RING_ROW.line, 900);
    pull(b);
    for (let f = 0; f < 35; f++) b.frame({});
    const was = web(b).st[0].t;
    pull(b);
    assert.ok(web(b).st[0].t > was + 1, 'the round it was in goes on');
    let left = 0;
    while (web(b).st[0].on && left++ < 30 * 60) b.frame({});
    assert.ok(left * DT > T.round, `and another whole round follows it (${(left * DT).toFixed(1)} s more)`);
  });
});

/** 5-4's own four lines (the lead's words, direct-54.txt), and one on every other moment the web publishes */
const LINES = [
  { name: 's54bell', on: 'bell', who: 'Dot', text: 'Did you hear that? Something heard that.', toy: '5-71', at: 'silk', plays: 'wait' },
  { name: 's54hum', on: 'pads:three:heard', who: 'Pokey', text: 'Hm, hm, hmm.', toy: '5-70', at: 'lip', plays: 'wait' },
  { name: 's54ring', on: 'silk:doorbell', who: 'Pokey', text: 'Just one little ring.', toy: '5-74', at: 'line', plays: 'cross' },
  { name: 's54end', on: 'bow', who: 'Dot', text: 'It bowed. Why did it bow?', toy: '5-74', at: 'bow', plays: 'wait' },
  { name: 'across', on: 'pads:three:crossed', who: 'Dot', text: 'It bowed. Why did it bow?', toy: '5-70', at: 'lip', plays: 'cross' },
  { name: 'across the rung one', on: 'pads:gate:crossed', who: 'Dot', text: 'It bowed. Why did it bow?', toy: '5-74', at: 'line', plays: 'cross' },
  { name: 'a line with no id', on: 'silk:0', who: 'Dot', text: 'It bowed. Why did it bow?', toy: '5-71', at: 'silk', plays: 'wait' },
] as const;
const withLine = (toy: string, on: string, text: string, story: 'Dot' | 'Pokey') => { const L = structuredClone(WEB_TOYS[toy]('normal')); (L.beats[0].says ??= []).push({ x: 0, text, story, on }); return L; };

for (const q of LINES) test(`A LINE ON A MOMENT: ${q.name} waits on '${q.on}' (${q.toy}): laid, silent until it comes, then said`, () => {
  setDifficulty('normal');
  const layout = withLine(q.toy, q.on, q.text, q.who);
  DIRECT_LEVELS[q.toy] = { id: q.toy, layouts: [{ normal: layout, easy: layout }] };
  try {
    withFixtureConfig(threadFixtureLevel(q.toy), () => {
      const sim = new RealPlay(q.toy, 1), step = walker(sim);
      if (q.at === 'silk') sim.fly(SILK_ROW.silk - 20, 800, 60, 40);
      else if (q.at === 'bow') sim.stand(RING_ROW.bow - 200, RING_ROW.up);
      else sim.stand(q.at === 'line' ? RING_ROW.line : 960, 900);
      const said = () => sim.said.some((l) => l.text === q.text), has = () => (sim.e.moments as string[]).includes(q.on);
      assert.ok(!has());
      for (let f = 0; f < 30 * 25 && !said(); f++) { sim.frame(q.plays === 'cross' ? step() : {}); assert.ok(!said() || has(), 'never before its moment'); }
      assert.ok(has() && said(), `said (published: ${(sim.e.moments as string[]).join(', ')})`);
    });
  } finally { delete DIRECT_LEVELS[q.toy]; }
});

// ───────────── HE STOPS TO LOOK (the lead, 12-22: running, he was past the bowing spider in under half a second, and its scene takes nearly four) ─────────────

/** quiet bark on the real page's own input (InputEngine): a thumb held right from 750 px before the spider, with Dot's line on the bow */
function toTheBow(set: 'normal' | 'easy', f: (sim: RealPlay) => void) {
  setDifficulty(set);
  const L = structuredClone(WEB_TOYS['5-74'](set));
  (L.beats[0].says ??= []).push({ x: 0, text: 'It bowed. Why did it bow?', story: 'Dot', on: 'bow' });
  DIRECT_LEVELS['5-74'] = { id: '5-74', layouts: [{ normal: L, easy: L }] };
  try { withFixtureConfig(threadFixtureLevel('5-74'), () => { const sim = new RealPlay('5-74', 1); sim.useRealInput(); sim.stand(RING_ROW.bow - 700, RING_ROW.up); f(sim); }); } finally { delete DIRECT_LEVELS['5-74']; setDifficulty('normal'); }
}
/** run right until he has stopped by himself; frames it took */
const untilStop = (sim: RealPlay) => { let f = 0; while (!(web(sim).look.is === 'on' && Math.abs(sim.p.vx) < 1) && f++ < 200) sim.frame({ right: true }); assert.ok(f < 200, 'he stops by himself'); return f; };

for (const set of ['normal', 'easy'] as const) {
  test(`THE BOW IS SEEN (${set}): he who holds right the whole way stops by himself, sees all of it, hears the line, and runs on with the thumb never lifted`, () => toTheBow(set, (sim) => {
    const seen = new Set<string>(), still: string[] = [];
    let t = 0, stopped = 0, bowedAt = 0, past = 0, least = Infinity;
    for (; t < 30 * 20 && !past; t++) {
      sim.frame({ right: true });
      const w = web(sim), d = RING_ROW.bow - sim.p.x;
      if (w.bowSt.phase !== 'gone' && w.bowSt.phase !== 'wait' && w.bowSt.phase !== 'up') least = Math.min(least, d);
      if (w.look.is === 'on') {
        stopped++;
        seen.add(w.bowSt.phase);
        if (Math.abs(sim.p.vx) < 1) still.push(w.bowSt.phase);
        const c = sim.e.camera;
        if (w.bowSt.phase === 'bow') assert.ok(RING_ROW.bow + 40 < c.x + c.viewportWidth && RING_ROW.bow - 40 > c.x && sim.p.x > c.x, 'the spider and he are both on the screen as it bows');
      }
      if (!bowedAt && (sim.e.moments as string[]).includes('bow')) bowedAt = t;
      if (d < -300) past = t;
    }
    assert.deepEqual(['look', 'bow', 'held', 'rise'].filter((q) => !still.includes(q)), [], `seen standing still: ${[...new Set(still)].join(', ')}`);
    assert.ok(stopped / 30 > 2 && stopped / 30 < 3, `he stands to look ${(stopped / 30).toFixed(2)} s`);
    assert.ok(least >= BOW.shy, `never nearer than ${Math.round(least)} px while it is down`);
    assert.ok(past && past - bowedAt < 30 * 3, `on by himself, ${((past - bowedAt) / 30).toFixed(2)} s from the bow's end to 300 px past it`);
    assert.ok(sim.said.some((l) => l.text === 'It bowed. Why did it bow?'), 'Dot says it');
    // (once only: back the other way and past the place again, he is never stopped)
    for (let f = 0; f < 200; f++) { sim.frame({ left: true }); assert.notEqual(web(sim).look.is, 'on'); }
  }));

  test(`THE BOW, a thumb that wants out (${set}): a jump, the other way, or a thumb lifted and put down again has him moving within 0.2 s, at every moment of it`, () => {
    for (const after of [0, 8, 20, 40, 60]) for (const way of ['jump', 'back', 'again'] as const) toTheBow(set, (sim) => {
      untilStop(sim);
      for (let f = 0; f < after; f++) sim.frame({ right: true });
      assert.equal(web(sim).look.is, 'on', `still looking ${after} frames on`);
      if (way === 'again') { for (let f = 0; f < 3; f++) sim.frame({}); assert.equal(web(sim).look.is, 'on', 'a lifted thumb leaves him looking'); }
      const x = sim.p.x, y = sim.p.y;
      let f = 0;
      do { sim.frame(way === 'jump' ? { right: true, press: f === 0, jump: true } : way === 'back' ? { left: true } : { right: true }); f++; } while (f < 30 && !(way === 'jump' ? sim.p.y < y - 8 : way === 'back' ? sim.p.x < x - 4 : sim.p.x > x + 4));
      assert.ok(f <= 6, `${way}, ${after} frames in: moving after ${f} frames`);
      for (let k = 0; k < 60; k++) { sim.frame(way === 'back' ? { left: true } : { right: true }); assert.notEqual(web(sim).look.is, 'on', 'once only'); }
    });
  });
}

// (the lead, 12-22: at 5-4's bell he stopped to look, pressed jump 0.4 s later, and the spider went up: no bow, and neither end line)
for (const set of ['normal', 'easy'] as const) for (const [what, after, go] of [['jumps 0.4 s in and runs on', 12, 'on'], ['jumps at once and runs on', 1, 'on'], ['jumps 0.4 s in and stays', 12, 'stay'], ['turns back', 12, 'back']] as const) {
  test(`THE SPIDER FINISHES (${set}): he ${what}: he is free that frame, and it bows and its line is said while he moves`, () => toTheBow(set, (sim) => {
    untilStop(sim);
    for (let f = 0; f < after; f++) sim.frame({ right: true });
    const w = web(sim), y = sim.p.y;
    const pad = (f: number) => (go === 'back' ? { left: true } : { right: go === 'on', press: f === 0, jump: f < 8 });
    let up = 0, bowed = 0, clear = Infinity;
    for (let f = 0; f < 30 * 8; f++) {
      sim.frame(pad(f));
      if (f === 0) assert.equal(w.look.is, 'over', 'his that frame');
      if (go !== 'back' && !up && sim.p.y < y - 8) up = f + 1;
      if (w.bowSt.phase === 'held') bowed++;
      // (he passes under it on his feet: it has drawn itself up over his head, 89 px)
      if (sim.p.grounded && Math.abs(sim.p.x - RING_ROW.bow) < 20 && w.bowSt.phase !== 'gone') clear = Math.min(clear, BOW.over + w.bowSt.h * BOW.high + w.bowSt.lift * BOW.lift);
    }
    if (go !== 'back') assert.ok(up > 0 && up <= 6, `his jump is a jump: off the ground after ${up} frames`);
    assert.ok(bowed / 30 >= BOW.held - 0.1, `it held its bow ${(bowed / 30).toFixed(2)} s`);
    assert.ok(clear > 89, `over his head: ${clear}`);
    assert.ok(sim.said.some((l) => l.text === 'It bowed. Why did it bow?'), 'its line is said');
    assert.equal(w.bowSt.phase, 'gone');
  }));
}
test('two lines on one moment, both their spots behind him as it comes (5-4\'s end): each is said, in order', () => {
  setDifficulty('normal');
  const L = structuredClone(WEB_TOYS['5-74']('normal'));
  (L.beats[0].says ??= []).push({ x: 100, text: 'It bowed. Why did it bow?', story: 'Dot', on: 'bow' }, { x: 200, text: "It knows where we're going.", story: 'Pokey', on: 'bow' });
  DIRECT_LEVELS['5-74'] = { id: '5-74', layouts: [{ normal: L, easy: L }] };
  try {
    withFixtureConfig(threadFixtureLevel('5-74'), () => {
      const sim = new RealPlay('5-74', 1);
      const at: unknown[] = [], guide = sim.e.callbacks.onGuide;
      sim.e.callbacks.onGuide = (text: string, s: number, passed: boolean | undefined, o: { moment?: unknown }) => { if (/^It (bowed|knows)/.test(text)) at.push(o.moment); guide(text, s, passed, o); };
      sim.stand(RING_ROW.bow - 200, RING_ROW.up);
      for (let f = 0; f < 30 * 8; f++) sim.frame({});
      assert.deepEqual(sim.said.map((l) => l.text).filter((t) => /^It (bowed|knows)/.test(t)), ['It bowed. Why did it bow?', "It knows where we're going."]);
      assert.deepEqual(at, Array(2).fill({ id: 'bow', x: RING_ROW.bow, y: RING_ROW.up }), 'and each goes to Dot with its moment and the spider\'s own place');
    });
  } finally { delete DIRECT_LEVELS['5-74']; }
});
test("a line on a moment, laid further on than the moment came: it is about its own spot, and goes to Dot with no moment (5-4's hum)", () => {
  setDifficulty('normal');
  const L = structuredClone(WEB_TOYS['5-74']('normal')), far = RING_ROW.bow + 300;
  (L.beats[0].says ??= []).push({ x: 100, text: 'It bowed. Why did it bow?', story: 'Dot', on: 'bow' }, { x: far, text: "It knows where we're going.", story: 'Pokey', on: 'bow' });
  DIRECT_LEVELS['5-74'] = { id: '5-74', layouts: [{ normal: L, easy: L }] };
  try {
    withFixtureConfig(threadFixtureLevel('5-74'), () => {
      const sim = new RealPlay('5-74', 1), at: unknown[] = [], guide = sim.e.callbacks.onGuide;
      sim.e.callbacks.onGuide = (text: string, s: number, passed: boolean | undefined, o: { moment?: unknown }) => { if (/^It (bowed|knows)/.test(text)) at.push(o.moment ?? null); guide(text, s, passed, o); };
      sim.stand(RING_ROW.bow - 200, RING_ROW.up);
      for (let f = 0; f < 30 * 8; f++) sim.frame({});
      assert.deepEqual(at, [{ id: 'bow', x: RING_ROW.bow, y: RING_ROW.up }], 'the first is said as the moment comes; the other waits for its spot');
      sim.stand(far + 5, RING_ROW.up);
      for (let f = 0; f < 30; f++) sim.frame({});
      assert.deepEqual(at[1], null, "with the moment's place on it, long off the screen, Dot's queue drops it the instant it comes");
    });
  } finally { delete DIRECT_LEVELS['5-74']; }
});
test('a lesson of World 5\'s own levels goes to Dot with its thing\'s place; dropped unshown, the next web teaches it', () => {
  {
    const L = structuredClone(WEB_TOYS['5-70']('normal'));
    DIRECT_LEVELS['5-70'] = { id: '5-70', layouts: [{ normal: L, easy: L }] };
    forgetSent();
    try {
      withFixtureConfig(threadFixtureLevel('5-70'), () => {
        const sim = new RealPlay('5-70', 1), g = web(sim).groups[0], got: unknown[] = [], guide = sim.e.callbacks.onGuide;
        sim.e.callbacks.onGuide = (text: string, s: number, passed: boolean | undefined, o?: { place?: unknown }) => { if (text === W5_TEACH.pads) got.push(o?.place ?? null); guide(text, s, passed, o); };
        const near = () => { sim.stand(g.from.x - 60, g.from.y); for (let f = 0; f < 10; f++) sim.frame({}); };
        assert.deepEqual(sim.e.guideView(emptyGuideView()).things, ['web'], 'a line after a fall may name a web here');
        near();
        const place = { x0: g.pads[0].x, x1: g.pads[g.pads.length - 1].x, y: g.pads[0].y, key: `tip:${W5_TEACH.pads}` };
        assert.deepEqual(got, [place]);
        near();
        assert.equal(got.length, 1, 'sent once');
        sim.e.tipUntaught(`tip:${W5_TEACH.pads}`);
        near();
        assert.deepEqual(got, [place, place], 'dropped before it was shown: it is taught again');
      });
    } finally { delete DIRECT_LEVELS['5-70']; forgetSent(); }
  }
});
test('every hand-laid level of World 5 is laid with the late-lesson rule, the one players have now and all that replace it; no other world is, yet', () => {
  const L = WEB_TOYS['5-70']('normal');
  for (const [world, on] of [[5, true], [4, undefined], [3, undefined]] as const) assert.equal((layDirect({ ...threadFixtureLevel('5-70'), worldIndex: world }, L, 'normal') as { lessonsInTime?: true }).lessonsInTime, on, `World ${world}`);
});
test('the spider leaves early only for one who is more than a screen away', () => {
  const r = { x: 2050, floor: 850 };
  const run = (gone: number, screen: number) => { const s = { ...newBow(r), phase: 'look' as const, h: 0, seen: true }; let bows = 0; for (let i = 0; i < 150; i++) if (stepBow(r, s, { x: r.x + gone, y: 850 }, DT, { screen })) bows++; return bows; };
  assert.deepEqual([run(500, 510), run(0, 510), run(520, 510), run(900, 1170)], [1, 1, 0, 1]);
});

test('the bow: he stops only in quiet: a creature near it, and he runs by; the maker refuses one laid there', () => {
  toTheBow('normal', (sim) => {
    sim.e.enemies.push({ id: 1, type: 'beetle', x: RING_ROW.bow + 300, y: RING_ROW.up, vx: 0, vy: 0, width: 40, height: 40, hp: 1, maxHp: 1 } as never);
    for (let f = 0; f < 60; f++) { sim.frame({ right: true }); assert.notEqual(web(sim).look.is, 'on'); }
  });
  assert.match(bowFaults({ x: 2000, floor: 700 }, [{ id: 1, x: 0, y: 700, width: 3000, height: 100, type: 'solid' } as never], [{ x: 2400, y: 690 }])[0], /a creature at 2400, 400 px from it/);
  assert.deepEqual(bowFaults({ x: 2000, floor: 700 }, [{ id: 1, x: 0, y: 700, width: 3000, height: 100, type: 'solid' } as never], [{ x: 2700, y: 690 }, { x: 2100, y: 1200 }]), []);
});

test('Dot is told of each flag he reaches (GuideView.flags), once each: the struggle watch counts a new one as progress', () => onToy('5-74', 'normal', () => {
  const sim = new RealPlay('5-74', 1), told = () => sim.e.guideView(emptyGuideView()).flags, cps = sim.e.currentStage.checkpoints as Array<{ x: number; y: number }>;
  assert.ok(cps.length > 0);
  assert.equal(told(), 0);
  cps.forEach((c, i) => { sim.stand(c.x, c.y); for (let f = 0; f < 10; f++) sim.frame({}); assert.equal(told(), i + 1); });
}));

test('a line on a moment no row of the level publishes is refused, and the maker names it', () => {
  for (const [toy, on] of [['5-70', 'bow'], ['5-70', 'bell'], ['5-74', 'pads:three:crossed'], ['5-71', 'silk:doorbell'], ['5-74', 'pads:gate:herd']]) {
    assert.throws(() => layDirect(threadFixtureLevel(toy), withLine(toy, on, 'It bowed. Why did it bow?', 'Dot'), 'normal'), new RegExp(`waits on '${on}', no moment this level's`), `${on} on ${toy}`);
  }
});

test('the lead\'s words, verbatim, on their rows', () => {
  assert.equal(W5_TEACH.pads, 'Watch first. They go in order.');
  assert.equal(W5_TEACH.silkline, 'Shiny ones let go! Green ones hold.');
  for (const [id, t] of [['w5.pads', W5_TEACH.pads], ['w5.silkline', W5_TEACH.silkline]]) { const l = engineGuideLine(t, '5-70', { dot: true })!; assert.deepEqual([l.key, l.text], [`engine:${id}`, t]); }
});
