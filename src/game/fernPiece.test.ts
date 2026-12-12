/**
 * THE FERNS (ENG-36F; fernPiece.ts), one test a piece, on the pure step and on the REAL engine (RealPlay) on the fern toy (direct/
 * fernHarness.ts, 3-88), both settings: a. the glint (in a light, steady; Dot's help perched on the right fern after Easy 1 / Normal 2
 * walk-pasts); b. the decoy's dew (once as a light comes over a wrong fern, never on the right one); c. the fern door (shut until found,
 * parts and opens; the hollow's cover fades inside) and its lay checks; d. wrong and rude ferns (a puff, a sneeze, the row's line once,
 * never a cost); e. the count (the stage's own words, everything it holds: the counter's chip and the end card).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FERN, MUSHROOM, mushroomFernFaults, newFernRun, stepFern, stepCover, inHollow, THING_WORDS, THINGS, thingWords, type FernView, type SearchFern } from './fernPiece.ts';
import { litRing } from './zones.ts';
import { layDirect, type Setting } from './direct/lay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FERNS, FERN_TOY, FERN_TOY_SAYS, fernToyLayout } from './direct/fernHarness.ts';
import { FERN_HMM } from './dotTips.ts';
import { findTarget } from './dotGuidePerch.ts';
import { emptyGuideView } from './dotGuideView.ts';

const Y = FERNS.y;
const SETTINGS: Setting[] = ['normal', 'easy'];
type Run = { glint: number; dewAt: number; puffAt: number; part: number; passes: number; foundAt: number };
type Eng = {
  fernRuns: Run[]; fernThings: Array<{ collected: boolean } | undefined>; covers: number[]; fernHelp: { x: number; y: number }; gameTime: number;
  countChip(): unknown; liveStats(): { found?: unknown };
  currentStage: { searchFerns: SearchFern[] };
};

function withToy<T>(setting: Setting, fn: (sim: RealPlay, e: Eng) => T): T {
  const id = FERN_TOY;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: fernToyLayout('normal'), easy: fernToyLayout('easy') }] };
  setDifficulty(setting);
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      const sim = new RealPlay(id, 1);
      return fn(sim, sim.e as unknown as Eng);
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}
const idx = (e: Eng, x: number) => e.currentStage.searchFerns.findIndex((f) => f.x === x);
const run = (sim: RealPlay, n: number, pad = {}) => { for (let i = 0; i < n; i++) sim.frame(pad); };
const view = (x: number, o: Partial<FernView> = {}): FernView => ({ x, feet: 770, grounded: true, ducking: false, ...o });
const RIGHT: SearchFern = { x: 1000, y: 770, holds: 'thing', relic: 1 };
const WRONG: SearchFern = { x: 1000, y: 770, holds: 'wrong' };

test('a. the glint: a right fern glints steadily while lit, never unlit, never once found; a wrong fern never glints', () => {
  const r = newFernRun(), w = newFernRun();
  for (let i = 0; i < 30; i++) { stepFern(RIGHT, r, 1, false, view(500), i / 30, 1 / 30, 'normal'); stepFern(WRONG, w, 1, false, view(500), i / 30, 1 / 30, 'normal'); }
  assert.equal(r.glint, 1, 'lit for 1 s: the glint is full');
  assert.equal(w.glint, 0, 'a wrong fern never glints');
  // (steady: lit, it holds at full, no flicker)
  for (let i = 0; i < 30; i++) { stepFern(RIGHT, r, 0.8, false, view(500), 1 + i / 30, 1 / 30, 'normal'); assert.equal(r.glint, 1); }
  // (just under the line: it fades out over FERN.glintFade)
  for (let i = 0; i < Math.ceil(FERN.glintFade * 30) + 1; i++) stepFern(RIGHT, r, FERN.litAt - 0.01, false, view(500), 2 + i / 30, 1 / 30, 'normal');
  assert.equal(r.glint, 0, 'out of the light, the glint goes');
  const f = newFernRun();
  for (let i = 0; i < 30; i++) stepFern(RIGHT, f, 1, true, view(500), i / 30, 1 / 30, 'normal');
  assert.equal(f.glint, 0, 'found: no glint');
});

test('a. the glint on the real engine: the toy\'s lit door fern glints within a moment; the wrong and rude ones never do', () => {
  for (const s of SETTINGS) withToy(s, (sim, e) => {
    sim.stand(FERNS.door - 150, Y);
    run(sim, 20);
    assert.ok(e.fernRuns[idx(e, FERNS.door)].glint > 0.99, `${s}: the door fern, under a lit glowworm, glints`);
    run(sim, 60);
    for (const x of [FERNS.wrong, FERNS.rude]) assert.equal(e.fernRuns[idx(e, x)].glint, 0, `${s}: the fern at ${x} holds nothing and never glints`);
  });
});

test('a. the help: "Hmm, that fern..." after Easy 1 / Normal 2 walk-pasts, Dot perched ON the right fern', () => {
  for (const s of SETTINGS) {
    const r = newFernRun();
    let help = 0;
    const need = FERN.passes[s];
    for (let pass = 0; pass < 3; pass++) {
      // (walk by it: in its walk-by band, then away)
      if (stepFern(RIGHT, r, 0, false, view(RIGHT.x - 120), pass, 1 / 30, s) === 'help') help++;
      if (stepFern(RIGHT, r, 0, false, view(RIGHT.x - 400), pass + 0.5, 1 / 30, s) === 'help') { help++; assert.equal(pass + 1, need, `${s}: the help comes after ${need} walk-past(s)`); }
    }
    assert.equal(help, 1, `${s}: once`);
  }
  withToy('easy', (sim, e) => {
    sim.stand(FERNS.door - 120, Y);
    run(sim, 10);
    sim.stand(FERNS.door - 500, Y);
    run(sim, 10);
    assert.ok(sim.said.some((l) => l.text === FERN_HMM), 'Easy: one walk-past and Dot says it');
    assert.equal(e.fernHelp.x, FERNS.door, 'her perch is the right fern');
    // (back by it, the fern on screen: her target is that fern, not any other)
    sim.stand(FERNS.door - 260, Y);
    run(sim, 2);
    // (the harness's camera stays put: set it on him, as the game's follows him)
    (sim.e as unknown as { camera: { x: number } }).camera.x = FERNS.door - 500;
    const v = (sim.e as unknown as { guideView(o: object): Parameters<typeof findTarget>[1] }).guideView(emptyGuideView());
    const at = findTarget('fern', v);
    assert.ok(at && Math.abs(at.x - FERNS.door) < 1, `Dot flies to the right fern (her target ${at?.x})`);
  });
});

test('b. the decoy: a wrong fern\'s dew flashes once as a light comes over it, not again while it stays; the right fern never', () => {
  const w = newFernRun(), r = newFernRun();
  const beats: string[] = [];
  for (let i = 0; i < 60; i++) {
    const light = i < 10 ? 0 : 1;
    const b = stepFern(WRONG, w, light, false, view(400), i / 30, 1 / 30, 'normal');
    if (b) beats.push(b);
    assert.notEqual(stepFern(RIGHT, r, light, false, view(400), i / 30, 1 / 30, 'normal'), 'dew', 'the right fern never dews');
  }
  assert.deepEqual(beats, ['dew'], 'once as the light came');
  // (the light goes and comes again: one more flash)
  stepFern(WRONG, w, 0, false, view(400), 3, 1 / 30, 'normal');
  assert.equal(stepFern(WRONG, w, 1, false, view(400), 3.1, 1 / 30, 'normal'), 'dew');
  // on the engine: a stop wakes the sleeping glowworms over the wrong ferns, and each one's dew flashes as its light comes
  withToy('normal', (sim, e) => {
    sim.stand(FERNS.wrong - 200, Y);
    run(sim, 90);
    for (const x of [FERNS.wrong, FERNS.rude]) assert.ok(e.fernRuns[idx(e, x)].dewAt > 0, `the fern at ${x} flashed as its glowworm woke`);
    assert.ok(e.fernRuns[idx(e, FERNS.door)].dewAt < 0, 'the right fern did not');
  });
});

test('c. the fern door: shut until its fern is found; then it parts, the door opens, and he walks into the hollow, its cover fading', () => {
  for (const s of SETTINGS) withToy(s, (sim, e) => {
    const i = idx(e, FERNS.door);
    sim.stand(FERNS.door - 300, Y);
    run(sim, 90, { right: true });
    assert.ok(sim.p.x < FERNS.hollowA.x0 - 80, `${s}: shut, the door stops him (x ${Math.round(sim.p.x)})`);
    assert.equal(e.covers[0], 1, `${s}: the hollow is covered from outside`);
    run(sim, 45, { down: true });
    assert.ok(e.fernThings[i]?.collected, `${s}: crouched beside it, its thing is found`);
    run(sim, 20);
    assert.equal(e.fernRuns[i].part, 1, `${s}: the fern has parted`);
    let inside = false;
    for (let k = 0; k < 200 && sim.p.x < FERNS.hollowA.x1 + 100; k++) {
      sim.frame({ right: true });
      if (sim.p.x > FERNS.hollowA.x0 + 60 && sim.p.x < FERNS.hollowA.x1 - 40 && (e.covers as number[])[0] === 0) inside = true;
    }
    assert.ok(inside, `${s}: inside the hollow the cover has gone`);
    assert.ok(sim.p.x > FERNS.hollowA.x1, `${s}: through the hollow and out (x ${Math.round(sim.p.x)})`);
    run(sim, 30, { right: true });
    assert.equal(e.covers[0], 1, `${s}: out of it, the cover is back`);
  });
});

test('c. the cover\'s step and box, and the lay\'s checks: a door fern needs its hollow, a hollow its way in', () => {
  assert.equal(stepCover(1, true, FERN.cover), 0);
  assert.equal(stepCover(0, false, FERN.cover), 1);
  const H = { x0: 100, x1: 400, top: 600, floor: 770, cover: 'rock' as const, mouth: 'left' as const };
  assert.ok(inHollow(H, 200, 770) && !inHollow(H, 450, 770) && !inHollow(H, 200, 590));
  const cfg = threadFixtureLevel(FERN_TOY);
  const L = () => fernToyLayout('normal');
  const noHollow = L();
  noHollow.beats[1].hollows = [];
  assert.throws(() => layDirect(cfg, noHollow, 'normal'), /a door fern with no hollow/);
  const noFern = L();
  noFern.beats[0].searchFerns = noFern.beats[0].searchFerns!.filter((f) => !f.door);
  assert.throws(() => layDirect(cfg, noFern, 'normal'), /no door fern/);
  const noCurtain = L();
  noCurtain.beats[2].curtains = [];
  assert.throws(() => layDirect(cfg, noCurtain, 'normal'), /no moss curtain at its mouth/);
  const low = L();
  low.beats[1].hollows![0].top = Y - 100;
  assert.throws(() => layDirect(cfg, low, 'normal'), /px inside/);
  const odd = L();
  (odd.beats[0].searchFerns![2] as { thing?: string }).thing = 'rattle';
  assert.throws(() => layDirect(cfg, odd, 'normal'), /no painted thing 'rattle'/);
  // (the toy itself lays: one kit room, the door's gate latched on its fern)
  const st = layDirect(cfg, L(), 'normal');
  const room = st.kit!.rooms.find((r) => r.id === st.searchFerns!.find((f) => f.door)!.door)!;
  assert.deepEqual(room.pieces.map((p) => p.kind), ['fern', 'gate']);
});

test('d. wrong and rude ferns: a crouch gives a leaf puff or a sneeze, the row\'s line once, and never costs a thing', () => {
  const w = newFernRun(), r = newFernRun();
  const RUDE: SearchFern = { ...WRONG, holds: 'rude' };
  assert.equal(stepFern(WRONG, w, 0, false, view(WRONG.x - 20, { ducking: true }), 1, 1 / 30, 'normal'), 'puff');
  assert.equal(stepFern(WRONG, w, 0, false, view(WRONG.x - 20, { ducking: true }), 1.1, 1 / 30, 'normal'), null, 'one puff a crouch');
  assert.equal(stepFern(RUDE, r, 0, false, view(RUDE.x + 20, { ducking: true }), 1, 1 / 30, 'normal'), 'rudePuff');
  for (const s of SETTINGS) withToy(s, (sim, e) => {
    const hp = sim.p.hp, lives = (sim.e as unknown as { lives: number }).lives;
    for (const [x, words] of [[FERNS.wrong, FERN_TOY_SAYS.wrong], [FERNS.rude, FERN_TOY_SAYS.rude]] as const) {
      for (let k = 0; k < 2; k++) {
        sim.stand(x - 30, Y);
        run(sim, 30, { down: true });
        run(sim, 10);
      }
      assert.ok(e.fernRuns[idx(e, x)].puffAt > 0, `${s}: the fern at ${x} puffed`);
      assert.equal(sim.said.filter((l) => l.text === words).length, 1, `${s}: "${words}" said once`);
      // (and it reaches the page: her queue lets it up on Tips, Normal's default, and on Help. The call alone was recorded while the
      // queue dropped it on Tips as story chatter: ENG-36K)
      const line = sim.said.find((l) => l.text === words)!;
      for (const help of ['reminders', 'teach'] as const) assert.ok(sim.shows(line, help), `${s}: "${words}" shows on ${help}`);
    }
    assert.equal(sim.p.hp, hp, `${s}: no heart lost`);
    assert.equal((sim.e as unknown as { lives: number }).lives, lives, `${s}: no life lost`);
    assert.equal(sim.p.relicsFound, 0, `${s}: nothing found in them`);
  });
});

test('e. the count: the stage\'s own words and everything it holds, on the counter\'s chip and the end card', () => {
  withToy('normal', (sim, e) => {
    const things = (got: boolean) => [{ id: 'locket', name: 'locket', found: got }, { id: 'thimble', name: 'thimble', found: false }];
    assert.deepEqual(e.countChip(), { words: "Grandma's things", of: 2, things: things(false), order: [] });
    assert.deepEqual(e.liveStats().found, { words: "Grandma's things", got: 0, of: 2, things: things(false) });
    sim.stand(FERNS.door - 40, Y);
    run(sim, 45, { down: true });
    assert.deepEqual(e.liveStats().found, { words: "Grandma's things", got: 1, of: 2, things: things(true) }, 'one found: 1 of 2 (the goal is the path\'s 1), the locket\'s icon lit');
    // (ENG-36H: what he found, in the order he found it, for the plaque's slots; a real crouch, the engine's own find)
    assert.deepEqual((e.countChip() as { order: unknown }).order, ['locket']);
    // (its icon rises out of the fern as it is found)
    assert.ok(e.fernRuns[idx(e, FERNS.door)].foundAt > 0, 'the found thing\'s pop-up started');
  });
  // (a stage with no words of its own has no chip)
  const plain = fernToyLayout('normal');
  delete plain.count;
  const st = layDirect(threadFixtureLevel(FERN_TOY), plain, 'normal');
  assert.equal(st.countWords, undefined);
});

test('ENG-36G the lay rows: a hollow carries its back wall (grotto, or unset: the small one); a dark\'s mushrooms are laid where written, each with its light, and none where none are', () => {
  const cfg = threadFixtureLevel(FERN_TOY);
  const st = layDirect(cfg, fernToyLayout('normal'), 'normal');
  assert.equal(st.hollows![0].back, 'grotto', 'the door hollow (laid back: grotto) carries it');
  assert.equal(st.hollows![1].back, undefined, 'the curtain hollow (no back) keeps the small hollow');
  assert.deepEqual(st.glowMushrooms, FERNS.mushrooms.map((x) => ({ x, y: Y })), 'each mushroom where written, on its dark\'s floor');
  const dark = st.zones!.find((z) => z.kind === 'dark')!;
  for (const x of FERNS.mushrooms) assert.ok(dark.lights!.some((l) => l.x === x && l.y === Y - MUSHROOM.up && l.r === MUSHROOM.r && l.id === undefined), `a light at the mushroom at x ${x} (no id: never a glowworm)`);
  // (none laid: no list, and the dark's lights exactly the rest)
  const bare = fernToyLayout('normal');
  delete bare.beats[0].dark![0].mushrooms;
  const sb = layDirect(cfg, bare, 'normal');
  assert.equal(sb.glowMushrooms, undefined, 'no mushrooms laid: none on the stage');
  const darkB = sb.zones!.find((z) => z.kind === 'dark')!;
  assert.deepEqual(darkB.lights, dark.lights!.filter((l) => !(FERNS.mushrooms as readonly number[]).includes(l.x) || l.y !== Y - MUSHROOM.up), 'its dark\'s lights are the rest, unchanged');
  // (a bad back wall, a mushroom on no floor)
  const odd = fernToyLayout('normal');
  (odd.beats[1].hollows![0] as { back?: string }).back = 'cavern';
  assert.throws(() => layDirect(cfg, odd, 'normal'), /hollow in beat 'B the door hollow': no painted back wall 'cavern'/);
  const air = fernToyLayout('normal');
  air.beats[0].dark![0].mushrooms = [FERNS.width + 50];
  assert.throws(() => layDirect(cfg, air, 'normal'), /glowing mushroom in beat 'A the fern hall': x \d+ is on no floor/);
});

test('ENG-36G the lead\'s rule: no mushroom\'s light reaches a search fern\'s heart (the trail never gives a fern away); the toy\'s trail lays', () => {
  const cfg = threadFixtureLevel(FERN_TOY);
  assert.doesNotThrow(() => layDirect(cfg, fernToyLayout('normal'), 'normal'));
  assert.doesNotThrow(() => layDirect(cfg, fernToyLayout('easy'), 'easy'));
  // (a mushroom beside the wrong fern, and one beside the door fern: refused, naming the beat and the fern)
  for (const [x, at] of [[FERNS.wrong - 30, FERNS.wrong], [FERNS.door + 20, FERNS.door]]) {
    const L = fernToyLayout('normal');
    L.beats[0].dark![0].mushrooms = [x];
    assert.throws(() => layDirect(cfg, L, 'normal'), new RegExp(`glowing mushroom in beat 'A the fern hall': the mushroom at x ${x} lights the search fern at x ${at}`));
  }
  // (the rule's own edge: its ring and its drift, measured to the fern's heart)
  const heart = { x: 1000, y: Y };
  const reach = Math.sqrt((MUSHROOM.r + 10) ** 2 - (FERN.mid - MUSHROOM.up) ** 2);
  assert.equal(mushroomFernFaults([{ x: 1000 + Math.ceil(reach) + 1, floor: Y }], [heart]).length, 0);
  assert.equal(mushroomFernFaults([{ x: 1000 + Math.floor(reach) - 1, floor: Y }], [heart]).length, 1);
});

test('ENG-36G a mushroom\'s light never lights HIM (zones.ts litRing: no hunter sees him by a trail), standing anywhere along it', () => {
  const lights = FERNS.mushrooms.map((x) => ({ x, y: Y - MUSHROOM.up, r: MUSHROOM.r }));
  const zones = [{ kind: 'dark', x0: 0, x1: FERNS.width, top: Y - 320, bottom: Y + 260, lights }] as unknown as Parameters<typeof litRing>[0];
  for (let x = FERNS.mushrooms[0] - 80; x <= FERNS.mushrooms[FERNS.mushrooms.length - 1] + 80; x += 2) {
    for (const s of ['normal', 'easy'] as const) assert.equal(litRing(zones, x, Y, 5, () => undefined, s), false, `standing at x ${x} he is not lit`);
  }
});

test("e. a thing's name shows as its words, never its id: every THINGS id has words, and 3-6's button tin is found as \"GRANDMA'S BUTTON TIN!\" in the real engine (ENG-36R: it read BUTTONTIN)", () => {
  for (const id of THINGS) {
    assert.ok(THING_WORDS[id] && THING_WORDS[id].trim() === THING_WORDS[id], `${id}: no words`);
    assert.equal(thingWords(id), THING_WORDS[id], id);
  }
  assert.equal(THING_WORDS.buttontin, 'button tin', "Matt's words (lines-3.md)");
  assert.equal(thingWords('a thing of the level\'s own'), "a thing of the level's own", "a level's own words pass through");
  setDifficulty('normal');
  const r = new RealPlay('3-6', 1);
  const e = r.e as unknown as { collectibles: Array<{ id: number; x: number; y: number; thing?: string; collected: boolean; hidden?: boolean }>; currentStage: { searchFerns?: SearchFern[] } };
  const fern = e.currentStage.searchFerns!.find((f) => f.thing === 'buttontin')!;
  assert.equal(fern.name, 'button tin', 'the chip, the plaque and the end card read the fern\'s name');
  const c = e.collectibles.find((q) => q.id === fern.relic)!;
  assert.equal(c.thing, 'button tin');
  // (RealPlay leaves out the engine's floating text (it only paints): the words the engine asks it to paint are kept here)
  const texts: string[] = [];
  (r.e as unknown as { addFloatingText: (t: string) => void }).addFloatingText = (t: string) => { texts.push(t); };
  r.stand(c.x, c.y + 26);
  for (let i = 0; i < 150 && !c.collected; i++) r.frame({ down: true });
  assert.ok(c.collected, 'found by crouching');
  const said = texts.filter((t) => t.startsWith("GRANDMA'S"));
  assert.deepEqual(said, ["GRANDMA'S BUTTON TIN!"]);
});
