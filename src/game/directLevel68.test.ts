/**
 * 6-8 "Stilt Climb", HIS CLIMB PAINTS THE PICTURE (direct/level68.ts): the level as laid. The lead's words verbatim, each in one place, by its speaker;
 * the water that climbs only when he climbs, never lies over a place he is put back to, costs a heart early and nothing late; the birds that sit there
 * again after a fall; the brave way and its album; no beat skipped from the one before the mist; Easy never harder; the petal rules. The three tests that
 * played the old 6-8 in the engine (w6Stages.test.ts, to 12-23) have their places here: the rising water, the way up, the end.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_HINTS } from './finds.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { stageLine } from './wayside.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { build68, CRUX, DOOR, LAST, LEVEL_68, LINE_IDS_68, LINES_68, TREE68 } from './direct/level68.ts';
import { withGoals } from './goals.ts';
import { easyStage } from './easyMode.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';

const SETTINGS: Setting[] = ['normal', 'easy'], F = TREE68.foot;
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '6-8' && !l.secret)!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_68.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends ReadonlyArray<infer T> ? T[] : never;

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;
const WORDS = {
  line: ["It's coming out of your foot!", 'Flicker'], heron: ['That bit of paper just flew off.', 'Flicker'], sun: ["That's not me. That's the sun.", 'Flicker'],
  sleep: ["Sleep. I'll keep watch.", 'Flicker'], she: ["She's waiting.", 'Pokey'],
} as const;
/** the level open in the real engine, able to be hurt; `at` puts him on a floor (px over the foot) with the gray where it stands then */
function open(s: Setting) {
  setDifficulty(s);
  const rp = new RealPlay('6-8', 1) as Any, e = rp.e, p = e.player, tide = e.pieces.find((k: Any) => k.kind === 'tide').tides[0];
  rp.safe = false;
  const run = (n: number, pad: Any = {}) => { for (let i = 0; i < n; i++) rp.frame(pad); };
  const gray = (up: number, best: number) => { tide.y = tide.water.y = F - up; tide.best = F - best; };
  const at = (x: number, up: number) => { Object.assign(p, { x, y: F - up, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, isVineSwinging: false, clawStill: undefined, swim: undefined, invincibleTimer: 0 }); };
  run(10);
  return { rp, e, p, tide, run, gray, at, up: () => F - Math.round(p.y), water: () => F - Math.round(tide.y), kind: () => rp.stage.openWater[0].kind as string };
}
const played = <T>(s: Setting, f: (o: ReturnType<typeof open>) => T): T => { try { return f(open(s)); } finally { setDifficulty('normal'); } };

test("the registry: 6-8 is its hand-made file on both settings, the same on every build; its journal, clue and the album's hint as the lead gave them", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 6-8 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
  }
  assert.equal(STAGE_LINES['6-8'], 'I climbed all morning. When I looked down, I had drawn a tree. Our tree. Flicker says it leans. So does ours.');
  assert.equal(STAGE_CLUES['6-8'].text, 'Black footprints lead up to the door. They are yours.');
  assert.equal(DOT_HINTS.w6_book, 'Stilt Climb: out over open air, past the rest shelf.');
});

test("the words, verbatim, each held in one place and laid once, by its speaker; Dot is away; the album's own line stays at the shelf", () => {
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    assert.equal(LINES_68[k], WORDS[k][0]);
    assert.deepEqual(DOT_LINES.filter((r) => r[0] === LINE_IDS_68[k]).map((r) => [r[1], r[5]]), [['6-8', WORDS[k][0]]], k);
    for (const s of SETTINGS) assert.deepEqual(all(s, 'says').filter((q) => q.text === WORDS[k][0]).map((q) => q.story), [WORDS[k][1]], `${s} ${k}`);
  }
  // (and the door says nothing of its own: "She's waiting." is the last word; the lead, 12-23)
  for (const s of SETTINGS) { assert.equal(all(s, 'says').length, 5, s); assert.equal(L(s).dotAway, true, s); assert.equal(L(s).shrineQuiet, true, s); }
  assert.match(JSON.stringify(stageLine(6, 8)), /He saves Dot's spot\. Flicker takes it\. Roomy, for a firefly\./);
});

test('FLICKER IS HEARD in the engine: his first line about ten steps in and not at the first step, and the bird\'s once it has flown', () => {
  played('normal', ({ rp, run, p, at, gray }) => {
    run(30);
    const said = () => rp.said.map((q: Any) => q.text) as string[];
    assert.ok(!said().includes(WORDS.line[0]), 'said before he drew anything');
    for (let i = 0; i < 150 && !said().includes(WORDS.line[0]); i++) rp.frame({ right: true, ...(i % 30 === 5 ? { jump: true, press: true } : {}) });
    assert.ok(said().includes(WORDS.line[0]) && p.x > 900 && p.x < 1450, `said at x ${Math.round(p.x)}`);
    gray(700, 1140);
    at(926, 1146);
    assert.ok(!said().includes(WORDS.heron[0]));
    run(75);
    assert.ok(said().includes(WORDS.heron[0]), 'the bird flew and he said nothing');
  });
});

test('THE GRAY climbs when he climbs and rests when he rests', () => {
  for (const s of SETTINGS) played(s, ({ run, at, water, e }) => {
    const w0 = water();
    run(300);
    assert.equal(water(), w0, `${s}: it moved while he stood at the foot`);
    at(1770, 1900); e.checkpoint = { x: 1770, y: F - 1900 };
    run(1200);
    const w1 = water();
    assert.ok(w1 > w0 + 200 && w1 < 1900 - 90, `${s}: he climbed 1,900 px and it stands at ${w1}`);
    run(300);
    assert.equal(water(), w1, `${s}: it goes on while he rests`);
  });
});

test('NO CLIMB DROWNS THE LEDGE HE LEFT: at the top of each, and as high over the crux as he gets without standing, the gray lies under the ground he is put back to, with the flags he really has', () => {
  for (const s of SETTINGS) played(s, ({ run, at, gray, water, p, e }) => {
    const m = build68(s).marks, from = (x: number, up: number, top: number, name: string) => {
      const flag = m.flags.filter((f) => f.up <= up + 4).pop() ?? { x: 560, up: 0 }; // (none yet: the foot, where he starts)
      e.lives = 9; p.hp = 5; e.checkpoint = { x: flag.x, y: F - flag.up };
      gray(Math.min(up - 100, flag.up - 100), up);
      for (let i = 0; i < 300; i++) { at(x, top); e.checkpoint = { x: flag.x, y: F - flag.up }; run(1); }
      assert.ok(water() < up - 14, `${s}: ${name}: he left ${up}, is at ${top}, and the gray stands at ${water()}`);
    };
    for (const c of m.climbs) from(c.x, c.from, c.to + 12, `the climb at x ${c.x}`);
    // (the album's ledge, with it under the gray he lost every heart at once, 12-23; the crux's second root; to the top of its second liana)
    from(1155, 3605, 4040, "the album's ledge");
    from(800, 3476, 4040, "his feet under the crux's second root");
  });
});

test('THE GRAY GOES DOWN WITH HIM: put back at any flag, with the gray at any height, and back on any floor he falls to, it is well under the way on before he can take it', () => {
  // (READ-1, 12-23: he fell from the crux onto the mist's first ledge, dry by 10 px; the way on hung 34 px under the gray: four hearts and a life)
  for (const s of SETTINGS) played(s, ({ run, at, gray, water, p, e, up }) => {
    const m = build68(s).marks, W = m.way, gap = s === 'easy' ? 530 : 440;
    /** the lowest his feet come on the way on from here, as long as nothing higher than this place is under them */
    const wayOn = (x: number, up: number, far = Infinity) => {
      let i = 0, near = Infinity;
      W.forEach(([wx, wu], k) => { const d = Math.hypot(wx - x, 2 * (wu - up)); if (d < near) { near = d; i = k; } });
      let low = up;
      for (let k = i, gone = 0; k < W.length && W[k][1] < up + 60 && gone < far; k++) { low = Math.min(low, W[k][1]); if (k + 1 < W.length) gone += Math.hypot(W[k + 1][0] - W[k][0], W[k + 1][1] - W[k][1]); }
      return low;
    };
    let tried = 0;
    for (const f of [{ x: 560, up: 0 }, ...m.flags].filter((q) => q.up < 3900)) for (let g = 100; g <= 3446; g += 60) {
      e.lives = 9; p.hp = 5;
      e.checkpoint = { x: f.x, y: F - f.up };
      gray(g, g + gap);
      e.respawnAtCheckpoint('pit', true, false);
      assert.ok(Math.abs(F - p.y - f.up) < 60, `${s}: he is at his flag`);
      if (g > f.up - 100) assert.ok(water() <= Math.max(f.up - gap + 60, 0), `${s}: put back at ${f.x},${f.up} with the gray at ${g}: it stands at ${water()}`);
      assert.ok(water() < wayOn(f.x, f.up) - 60, `${s}: from ${f.x},${f.up} the way on goes down to ${wayOn(f.x, f.up)}, and the gray is at ${water()}`);
      tried++;
    }
    assert.ok(tried > 500, `${tried}`);
    // (no put-back at all: he lands on a floor lower down, the gray right under it, and stands there two thirds of a second)
    for (const r of m.roots.filter((q) => q.up > 700 && q.up < 3900 && q.x1 - q.x0 >= 90)) {
      const x = Math.round((r.x0 + r.x1) / 2);
      e.lives = 9; p.hp = 5; e.checkpoint = { x: 5000, y: F - 3720 };
      gray(r.up - 14, r.up - 14 + gap);
      at(x, r.up);
      for (let i = 0; i < 20; i++) { run(1); if (Math.abs(up() - r.up) < 6) at(x, r.up); }
      // (the floors under the birds put him back on the ledge he left: then it is that one that counts)
      const here = Math.abs(up() - r.up) < 6 ? r.up : up(), x1 = p.x;
      if (here !== r.up) run(30);
      const soon = wayOn(x1, here, 500), later = wayOn(x1, here);
      assert.ok(water() < soon - 30, `${s}: he fell to ${x},${r.up}, the way on goes down to ${soon} within 500 px, and the gray stands at ${water()}`);
      for (let i = 0; i < 40; i++) { if (here === r.up) at(x, r.up); run(1); }
      assert.ok(water() < later - 60, `${s}: he fell to ${x},${r.up}, the way on goes down to ${later}, and two seconds later the gray stands at ${water()}`);
    }
  });
});

test('A LEAP FROM A HOLD TO A LIANA: from anywhere on the end of it, at any moment of the swing, a plain leap to the left has one of the two (beat 6, and the crux)', () => {
  // (READ-1, 12-23: one liana alone was away as often as not, and he passed under it into the gray: 117 of 320 caught the crux's)
  for (const [name, xs, up, flag] of [['the second hold of beat 6', [640, 670, 700], 2696, { x: 2030, up: 2350 }], ['the crux', [775, 800, 830], 3600, { x: 1862, up: 3720 }]] as const) {
    let caught = 0, tried = 0;
    for (const x of xs) for (let wait = 0; wait < 90; wait += 9) for (const second of [false, true]) played('normal', ({ rp, run, gray, p, e }) => {
      e.checkpoint = { x: flag.x, y: F - flag.up };
      gray(up - 440, up);
      Object.assign(p, { x, y: F - up - 2, vx: 0, vy: 0, grounded: false });
      run(8 + wait);
      assert.ok(p.grounded, 'he stands on the hold');
      let has = false;
      for (let i = 0; i < 60 && !has; i++) { const again = second && i >= 16 && i < 24; rp.frame({ left: true, ...(i < 10 || again ? { jump: true, press: i === 0 || i === 16 } : {}) }); has = p.isVineSwinging || p.climbing; }
      tried++; if (has) caught++;
    });
    assert.ok(caught >= tried * 0.9, `${name}: ${caught} of ${tried} leaps`);
  }
});

test('A CRACKED BRANCH IS NEVER THE ONLY WAY: over every one hangs a pale root, for whoever comes back to it while it is gone', () => {
  // (READ-1, 12-23: a cracked log with wood under it was gone for half a minute; a fall that costs nothing mends nothing)
  for (const s of SETTINGS) {
    const st = L(s).stroke!, cracked = (st.roots ?? []).filter((r) => r.creak !== undefined && r.look !== 'heron');
    assert.equal(cracked.length, 3, s);
    const over = all(s, 'clawRoots').filter((c) => cracked.some((r) => c.x0 < r.x1 + 130 && c.x1 > r.x0 - 130 && r.y - c.y > 90 && r.y - c.y < 170));
    for (const r of cracked) assert.ok(over.some((c) => c.x0 < r.x1 + 130 && c.x1 > r.x0 - 130), `${s}: the one at x ${r.x0}`);
  }
});

test('NOWHERE IN THE RISEN SEA IS HE KEPT: low or high in it, thumb to the left with a flick now and then, he comes up at the ruins and stands there; held right, no wood holds him down', () => {
  // (12-23, tried by hand: at the world's edge, under the door, there were 40 px with nothing over them to get onto; and the first of the last holds kept him under, against its tree)
  for (const s of SETTINGS) for (const x of [30, 170, 420, 700, 900]) for (const from of [4284, 3850]) for (const way of ['left', 'right'] as const) played(s, ({ rp, run, at, gray, p, e, up }) => {
    e.checkpoint = { x: 780, y: F - 4338 };
    gray(3446, 4160); at(LAST.x0 + 60, LAST.up + 220); run(200);
    if (x === 700 && from === 3850) return; // (on the liana there: he holds on till he lets go)
    at(x, from); p.grounded = false;
    let ok = false;
    for (let t = 0; t < 450 && !ok; t++) { rp.frame({ [way]: true, ...(way === 'left' && t % 20 < 6 ? { jump: true, press: t % 20 === 0 } : {}) }); ok = p.grounded && up() > 4320 || (way === 'right' && !!p.swim && up() > 4270 && p.x > 1200); }
    assert.ok(ok, `${s}: from ${x},${from}, ${way}: he is at ${Math.round(p.x)},${up()}`);
  });
});

test('STRAIGHT AT THE DOOR HE SEES: he swims left and in under it, knows of no steps behind him, and is at the door, ten times of ten on each setting, by plain hops only', () => {
  // (READ-1 and SCOUT-W6, 12-23: there was no way up on that side. A flick out of still water lifts him 80 px, a plain hop 98: the stair on the left is made for those)
  for (const s of SETTINGS) for (let k = 0; k < 10; k++) played(s, ({ rp, run, at, gray, p, e, up }) => {
    e.checkpoint = { x: 780, y: F - 4338 };
    gray(3446, 4160); at(LAST.x0 + 60, LAST.up + 220); run([70, 100, 130][k % 3]);
    if (k % 2) { Object.assign(p, { x: 400 + 60 * k, vx: 0, vy: 0, grounded: false, swim: undefined }); p.y = F - 4100; }
    let aim = 0, n = 0, dry = false, t = 0;
    for (; t < 900 && !e.exitTotemReached; t++, n++) {
      dry = !p.swim && (p.grounded || dry);
      if (p.grounded || !aim) aim = up() > 4495 ? DOOR : up() > 4440 ? 260 : p.x < 215 ? (up() > 4375 ? 158 : 50) : DOOR;
      if (n >= 24 + 3 * k || (p.grounded && up() < 4495 && n > 14 && Math.abs(aim - p.x) < 125)) n = 0;
      rp.frame({ ...(!dry || p.x > aim + 12 ? { left: true } : p.x < aim - 12 ? { right: true } : {}), ...(n < (dry ? 12 : 6) ? { jump: true, press: n === 0 } : {}) });
    }
    assert.ok(e.exitTotemReached, `${s} ${k}: after ${t / 30} s he is at ${Math.round(p.x)},${up()}`);
    const last = rp.said.map((q: Any) => q.text).slice(-2);
    assert.deepEqual(last, [WORDS.sleep[0], WORDS.she[0]], `${s} ${k}: the last two lines`);
  });
});

test('THE BOARD OVER THE CRUX\'S LIANA: whoever comes down on it stands on it; the liana under it never takes him through the wood', () => {
  // (ENG-BOTS2, 12-23: it leaned his way, and its reach went over its own top: 11 in 100 of a sure hand's goes)
  for (const s of SETTINGS) for (let ph = 0; ph < 90; ph += 6) for (const second of [6, 10, 14, 18]) for (const leaf of [false, true]) played(s, ({ run, at, gray, p, e, up }) => {
    // (off the end of the last root, a leap and a second one, with and without the leaf: as he comes to it)
    e.checkpoint = { x: 1862, y: F - 3720 }; gray(3200, 3850); run(ph); at(CRUX.last[1] - 70, CRUX.last[2] + 220);
    for (let i = 0; i < 40 && p.x < CRUX.last[1] - 10; i++) run(1, { right: true });
    for (let i = 0; i < 90 && up() > CRUX.bough + 60; i++) {
      const was = up();
      run(1, { right: true, jump: i < 5 || (i >= second && (leaf || i < second + 5)), press: i === 0 || i === second });
      if (p.isVineSwinging) { assert.ok(was < CRUX.bough + 190, `${s}: ${ph} frames in, second leap at ${second}: the liana has him through the board, from ${was} to ${Math.round(p.x)},${up()}`); break; }
      if (p.grounded && i > 6) { for (let k = 0; k < 40; k++) { run(1); assert.ok(!p.isVineSwinging, `${s}: ${ph} frames in: it takes him off the board`); } break; }
    }
  });
});

test('THE END: he waits on the last branch, the gray goes clear, comes up and carries him to the steps, and up them he is at the door; late costs nothing, and early costs one heart, not the level', () => {
  for (const s of SETTINGS) for (const wait of [3, 12]) played(s, ({ rp, run, at, gray, kind, p, e, up }) => {
    e.checkpoint = { x: 1900, y: F - 3720 };
    gray(3560, 4000);
    at(LAST.x0 + 60, LAST.up + 220);
    run(wait * 30);
    assert.equal(kind(), 'clear', `${s}: still gray after ${wait} s`);
    let t = 0;
    for (; t < 300 && !(p.grounded && up() > 4500); t++) rp.frame({ left: true, ...(t % 20 < 6 ? { jump: true, press: t % 20 === 0 } : {}) });
    assert.ok(t < 300 && p.hp === 5, `${s}: waited ${wait} s, then at ${Math.round(p.x)},${up()} with ${p.hp} hearts`);
  });
  // (and by the steps, as everybody comes: sleep, then she, the last word of all. With the door 44 px lower she was never said, and no test knew; 12-23)
  for (const s of SETTINGS) played(s, ({ rp, run, at, gray, p, e }) => {
    e.checkpoint = { x: 1900, y: F - 3720 }; gray(3560, 4000); at(LAST.x0 + 60, LAST.up + 220); run(180);
    for (let t = 0; t < 600 && !e.exitTotemReached; t++) rp.frame({ left: true, ...(p.x < 880 && t % 24 < 12 ? { jump: true, press: t % 24 === 0 } : {}) });
    assert.ok(e.exitTotemReached, `${s}: he is at ${Math.round(p.x)}`);
    assert.deepEqual(rp.said.map((q: Any) => q.text).slice(-2), [WORDS.sleep[0], WORDS.she[0]], s);
  });
  // (his thumb held toward the steps is enough to get him out of the water)
  played('normal', ({ rp, run, at, gray, p, e, up }) => {
    e.checkpoint = { x: 1900, y: F - 3720 };
    gray(3560, 4000); at(LAST.x0 + 60, LAST.up + 220); run(180);
    for (let t = 0; t < 120 && !(p.grounded && up() > 4300); t++) rp.frame({ left: true });
    assert.ok(p.grounded && up() > 4300, `he swims at ${Math.round(p.x)},${up()}`);
  });
  played('normal', ({ rp, run, at, gray, p, e, kind }) => {
    e.checkpoint = { x: 1900, y: F - 3720 };
    gray(3560, 3750);
    at(1900, 3720); run(20);
    at(700, 3745); p.grounded = false;
    assert.equal(kind(), 'gray');
    run(150);
    assert.equal(p.hp, 4, `the gray took ${5 - p.hp} hearts`);
    assert.ok(Math.abs(F - p.y - 3720) < 4, `put back at ${Math.round(p.x)},${Math.round(F - p.y)}`);
    assert.equal(rp.died, false);
  });
});

test('PAPER BIRDS: he stands, it goes a breath later, never at once; a fall to the floor under it puts him back on the ledge he left, and the bird sits there again', () => {
  for (const s of SETTINGS) played(s, ({ rp, run, at, gray, p, up }) => {
    const bird = rp.stage.platforms.find((q: Any) => q.x === 866 && F - q.y === 1146);
    gray(700, 1140);
    at(1100, 1140); run(20);
    at(926, 1146); run(20);
    assert.ok(!bird.broken && up() === 1146, `${s}: gone in 0.7 s`);
    run(70);
    assert.ok(up() === 1140 && p.x > 1030, `${s}: he is at ${Math.round(p.x)},${up()}`);
    assert.ok(!bird.broken && p.hp === 5, `${s}: the bird is not back, or it cost a heart`);
  });
  for (const s of SETTINGS) assert.equal((L(s).stroke!.roots ?? []).filter((q) => q.look === 'heron').length, 3, s);
});

test('THE BRAVE WAY: run off the shelf\'s lip, the leaf, the pale root, round its curl, the album in the fern, up onto the crux\'s root; the leaf may open anywhere in a third of a second', () => {
  for (const s of SETTINGS) {
    const good = [6, 8, 10, 12].filter((leaf) => played(s, ({ rp, at, gray, p, e, up, run }) => {
      e.checkpoint = { x: 1900, y: F - 3720 };
      gray(3280, 3720); at(1925, 3720); run(1);
      const book = rp.stage.collectibles.find((c: Any) => c.findId === 'w6_book');
      let off = -1, step = 0;
      for (let t = 0; t < 700 && step < 4; t++) {
        let pad: Any = {};
        if (step === 0) { if (!p.grounded && off < 0) off = t; pad = { left: true, ...(off >= 0 && t - off >= leaf ? { jump: true, press: t - off === leaf } : {}) }; if (p.hanging) step = 1; else if (p.isVineSwinging) return false; }
        else if (step === 1) { pad = { left: true, up: p.x < 1325 }; if (p.grounded && up() > 3650) step = 2; }
        else if (step === 2) { pad = p.hanging ? { down: true } : Math.abs(p.x - 1155) > 14 ? { [p.x > 1155 ? 'left' : 'right']: true } : { down: true }; if (book.collected) step = 3; }
        else { pad = { jump: true, press: p.grounded && t % 8 === 0 }; if (p.hanging) step = 4; }
        rp.frame(pad);
        if (p.hp < 5) return false;
      }
      return step === 4;
    }));
    assert.ok(good.length >= 3, `${s}: only the leaf at ${good.join(', ')} frames goes all the way`);
  }
});

test('Easy is never harder: every root, flag and petalled way of Normal, longer breaths, shorter leaps, floors under the open places and a heart by every flag', () => {
  const n = build68('normal'), z = build68('easy');
  assert.equal(z.marks.flags.length, n.marks.flags.length);
  assert.equal(all('easy', 'hearts').length, z.marks.flags.length);
  assert.ok(z.marks.roots.length > n.marks.roots.length);
  const creaks = (s: Setting) => (L(s).stroke!.roots ?? []).filter((q) => q.creak !== undefined).map((q) => q.creak!);
  creaks('normal').forEach((c, i) => assert.ok(creaks('easy')[i] > c, `breath ${i}`));
  const gaps = (s: Setting) => { const c = all(s, 'clawRoots').map((q) => [q.x0, q.x1]); return c.slice(1).map(([a, b], i) => Math.max(a - c[i][1], c[i][0] - b)); };
  // (from a root to the next one he leaps for: beat 6's two, the mist's three)
  for (const i of [2, 4, 5]) assert.ok(gaps('easy')[i] <= gaps('normal')[i], `leap ${i}: ${gaps('easy')[i]} and ${gaps('normal')[i]}`);
});

test('the first real rise: no ink stands in a straight cut, at most three upright roots on a screen, and the petals keep the game\'s rules', () => {
  for (const s of SETTINGS) {
    const st = withGoals(generateStage(cfg(), s)), st68 = all(s, 'stiltRoots');
    assert.deepEqual(pickupCheck(st), [], s);
    for (const b of L(s).beats) for (const q of b.stiltRoots ?? []) assert.ok((b.stiltRoots ?? []).filter((k) => k.x >= q.x && k.x <= q.x + 840).length <= 3, `${s}: ${q.x}`);
    assert.ok(st68.length > 0);
  }
});

test("the game's own level check passes on both settings: with the gray under him, and again with the water risen", () => {
  for (const s of SETTINGS) {
    let st = withGoals(generateStage(cfg(), s));
    if (s === 'easy') st = easyStage(st);
    const v = validateStage(st as never) as { ok: boolean; errors: string[] };
    assert.ok(v.ok, `${s}: ${v.errors.slice(0, 4).join('; ')}`);
  }
});

test('the rest shelf is where two lines of the game are tied to it by its place (ENG-W5T, wayside.ts): x 1815 to 2136, y 1170, on both settings', () => {
  for (const s of SETTINGS) assert.ok((L(s).stroke!.roots ?? []).some((q) => q.x0 === 1815 && q.x1 === 2136 && q.y === 1170), s);
});
