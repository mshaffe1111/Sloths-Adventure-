// THE BREATHING PONDS AND WHO KEEPS DROWNING THERE (breathAim.ts BREATH_HELP; the lead, 12-25; reference/qa-reports/ENG-BOTS2/beat-pond/README.md).
// On 2-2's ponds a child who looks 0.3-0.5 s on each pad was too late at the last one, every time: each put-back hands him the same breath.
// Now a row counts his falls: after the 2nd its pads stay up longer, after the 4th longer still; until then it breathes as laid.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { BREATH_HELP, breathFellAt, breathMore } from './breathAim.ts';
import { beatDef } from './beat.ts';
import { stageClock } from './clock.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import type { Pad } from './realPlay.ts';
import { POND_DUE, pondRoom, StruggleWatch } from './dotGuideWatch.ts';
import { GuideQueue, type GuideLine } from './dotGuide.ts';
import { DotSay } from './dotSay.ts';
import { engineGuideLine } from './dotLines.ts';
import type { Platform } from './types.ts';

const DT = 1 / 30;
const row = beatDef('row', 3, 0.6, 0.6, 1.5); // up 1.8, shiver 0.6, under 0.6
const lengths = (c: ReturnType<typeof stageClock>) => {
  const n: Record<string, number> = {};
  for (let i = 0; i < 4800; i++) { c.seek(i / 100); const p = c.read('row').phase; n[p] = (n[p] ?? 0) + 1; }
  return n;
};

test('rest: only the time the pads are up grows; the shiver and the time under stay, and align still finds the rise', () => {
  const c = stageClock([row], false);
  c.rest('row', 2);
  const n = lengths(c); // ten whole breaths of 4.8 s
  assert.ok(Math.abs(n.off / n.on - 6) < 0.3 && Math.abs(n.warn / n.on - 1) < 0.1, JSON.stringify(n));
  c.align('row', 100);
  c.seek(100);
  assert.deepEqual([c.read('row').phase, +c.read('row').left.toFixed(2)], ['off', 3.6]);
  // (and the moment it is changed, wherever in its breath, nothing jumps: the same phase, as far into it)
  for (let k = 0; k < 40; k++) {
    const q = stageClock([row], false);
    q.align('row', 7.3);
    q.seek(20 + k * 0.17);
    const a = q.read('row'), [ph, into] = [a.phase, a.into];
    q.rest('row', k % 2 ? 1.5 : 2);
    const b = q.read('row');
    assert.ok(b.phase === ph && Math.abs(b.into - into) < 1e-6, `at ${k}: ${ph} ${into} became ${b.phase} ${b.into}`);
  }
  const again = stageClock([row], false);
  again.rest('row', 2);
  again.rest('row', 1);
  assert.deepEqual(lengths(again), lengths(stageClock([row], false)), 'and 1 is as laid');
});

test('the count: a fall within a hop of a breathing pad is that row\'s; a snap stone, a lit cap and a pad that sinks under him are none', () => {
  const pad = (id: number, x: number, p: object): Platform => ({ id, x, y: 600, width: 130, height: 12, type: 'moving', pad: { by: 'beat', look: 'small', ...p } } as Platform);
  const P = [pad(1, 1000, { clock: 'a' }), pad(2, 1200, { clock: 'a' }), pad(3, 1600, { clock: 'b' }), pad(4, 3000, { clock: 'snap', on: 'bites' }), pad(5, 4000, { clock: 'cap', bar: true }), pad(6, 5000, { clock: 'w', by: 'weight' })];
  assert.deepEqual([900, 1165, 1390, 1560, 800, 3050, 4050, 5050].map((x) => breathFellAt(P, x)), ['a', 'a', 'a', 'b', null, null, null, null]);
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(breathMore), [1, 1, 1.5, 1.5, 2, 2]);
});

/** 2-2's first breathing pond by the game's own touch, from the bank: at each lip and on each pad he stands `look` s, then hops on. His falls till he is over (at most 10), and how long the phase is that he lands in, on the first pad, try by try */
function pond(look: number, setting: 'normal' | 'easy' = 'normal'): { falls: number; ups: number[] } {
  setDifficulty(setting);
  const sim = new RealPlay('2-2', 1), e = sim.e as any, p = sim.p, ups: number[] = [];
  sim.useRealInput(undefined, true);
  sim.safe = false;
  delete e.loseLife;
  const beats = sim.platforms.filter((q) => q.pad?.by === 'beat'), clock = beats[2].pad!.clock, pads = beats.filter((q) => q.pad!.clock === clock).sort((a, b) => a.x - b.x);
  assert.equal(pads.length, 4, 'two pads, an island, two pads');
  const floors = sim.platforms.filter((q) => q.type === 'solid' || pads.includes(q)), under = floors.filter((q) => q.x <= pads[0].x - 250 && q.x + q.width >= pads[0].x - 250).sort((a, b) => a.y - b.y)[0];
  sim.stand(pads[0].x - 250, under.y);
  p.invincibleTimer = 0;
  e.checkpoint = { x: p.x, y: p.y };
  const end = pads[3].x + pads[3].width + 90;
  let falls = 0, stood = 0, on: Platform | undefined, to: Platform | undefined, was = 0;
  for (let n = 0; n < 200 * 30 && falls < 10; n++) {
    const lost = e.statLivesLost as number;
    if (lost > was) { was = lost; falls++; e.lives = 3; on = to = undefined; }
    if (p.grounded && p.x > end) break;
    let pad: Pad = {};
    if (p.grounded && !e.down) {
      const here = floors.find((q) => q.id === sim.standingOn);
      if (here !== on) { if (here && pads.indexOf(here) === 0) ups.push(+(e.clock.read(clock).into + e.clock.read(clock).left).toFixed(2)); on = here; stood = 0; }
      const lip = here ? here.x + here.width - p.x : 0, next = floors.filter((q) => here && q.x > here.x + here.width + 10 && q.x < here.x + here.width + 160 && Math.abs(q.y - p.y) < 70).sort((a, b) => a.x - b.x)[0];
      if (!here || !next || (!here.pad && lip > 40)) pad = { right: true };
      else if ((stood += DT) > look) { pad = { right: true, press: true, jump: true }; to = next; }
    } else if (to) pad = p.x + p.vx * 0.2 < to.x + to.width * (to.pad ? 0.55 : 0.3) ? { right: true, jump: p.vy < -400 } : {};
    sim.frame(pad);
  }
  setDifficulty('normal');
  return { falls, ups };
}

test('2-2\'s first breathing pond: who looks 0.3 to 0.5 s on each pad is over after 4 falls at the most; planted: without the help he falls ten times and is not over', () => {
  for (const look of [0.3, 0.4, 0.5]) { const q = pond(look); assert.ok(q.falls <= 4, `${look} s on each pad: ${q.falls} falls`); }
  const steps = BREATH_HELP.steps as unknown as Array<{ after: number; more: number }>, kept = steps.map((s) => s.after);
  try {
    for (const s of steps) s.after = Infinity;
    assert.equal(pond(0.4).falls, 10, 'the breath as laid, every time');
  } finally {
    steps.forEach((s, i) => { s.after = kept[i]; });
  }
});

test('until his second fall the pond breathes as laid, and who keeps moving never sees it change; on Easy nothing changes at all', () => {
  const slow = pond(0.4);
  assert.ok(slow.falls >= 2, JSON.stringify(slow));
  assert.deepEqual(slow.ups.slice(0, 3), [1.8, 1.8, 2.7], 'how long the first pad stays up, try by try');
  assert.ok(pond(0).falls <= 1);
  assert.ok(pond(0.4, 'easy').falls === 0);
});

test('Dot, after the second fall at a breathing pond: keep hopping, wherever in it he fell, on Tips and on Help; everywhere else her general line', () => {
  for (const help of [false, true]) {
    const w = new StruggleWatch();
    assert.equal(w.death(13290, 640, 'breath', help, 'a'), null);
    assert.equal(w.death(13900, 640, 'breath', help, 'b'), null, 'another pond');
    assert.equal(w.death(13485, 640, 'breath', help, 'a')?.text, "Don't stop on the pads. Keep hopping!");
    assert.equal(w.death(13290, 640, 'breath', help, 'a'), null, 'once a pond');
  }
  const w = new StruggleWatch();
  w.death(5000, 600, 'water');
  assert.equal(w.death(5100, 600, 'water')?.text, 'That spot again. Slow down and look first.');
});

test('the ride\'s "Flick up when it swings close." is quiet at a breathing pond, on both settings; at a platform that does swing it still speaks', () => {
  /** three put-backs off one platform: what the rung says */
  const said = (id: string, find: (sim: RealPlay) => Platform | undefined, setting: 'normal' | 'easy') => {
    setDifficulty(setting);
    const sim = new RealPlay(id, 1), e = sim.e as any, out: string[] = [], q = find(sim);
    setDifficulty('normal');
    assert.ok(q, `${id} lays one`);
    e.rungSay = (text: string) => out.push(text);
    for (let i = 0; i < 4; i++) { e.aim = { from: q, vine: -1, rope: -1 }; e.rungPutBack(q.x + q.width + 20); }
    return out;
  };
  // (the ride's words are a touch screen's only: helpRung.ts RUNG_WORDS)
  const had = Object.getOwnPropertyDescriptor(navigator, 'maxTouchPoints');
  Object.defineProperty(navigator, 'maxTouchPoints', { value: 5, configurable: true });
  try {
    for (const setting of ['normal', 'easy'] as const) {
      assert.deepEqual(said('2-2', (s) => s.platforms.find((q) => q.pad?.by === 'beat'), setting), []);
      assert.deepEqual(said('10-1', (s) => s.platforms.find((q) => q.type === 'moving' && !!q.moveRange), setting), ['Flick up when it swings close.']);
    }
  } finally {
    if (had) Object.defineProperty(navigator, 'maxTouchPoints', had);
    else delete (navigator as unknown as { maxTouchPoints?: number }).maxTouchPoints;
  }
});

test('and it is SEEN: on Tips and Help it takes the place of the unread water warning within a second; planted: queued as any help line it does not', () => {
  const at = (help: 'reminders' | 'teach' | 'quiet', due: boolean): number => {
    const q = new GuideQueue(true);
    q.readDone = q.seesScreen = true;
    const dot = new DotSay(q, help, new Set(), new Set()), line = "Don't stop on the pads. Keep hopping!";
    dot.say(engineGuideLine("This river's deep. Don't touch the water!", '2-2', { dot: true, ms: 5000, warn: true }) as GuideLine, 5000);
    let first = Infinity;
    for (let now = 5000; now < 20000; now += 33) {
      // (his second fall, 6 s after the warning went up)
      if (now >= 11000 && now < 11033) {
        if (due && help !== 'quiet') pondRoom(q, now);
        dot.say({ key: 'struggle:death:p', text: line, kind: 'struggle', who: 'Dot', source: 'struggle', ...(due ? POND_DUE : {}) }, now);
      }
      const c = q.tick(now, { moveCount: () => 0, danger: now >= 11000 && now < 12500 });
      if (c && now - c.startedAt >= 600) q.onScreen(now);
      if (c?.line.text === line) first = Math.min(first, now - 11000);
    }
    return first;
  };
  assert.ok(at('reminders', true) <= 1000, `Tips: ${at('reminders', true)} ms`);
  assert.ok(at('teach', true) <= 1000, `Help: ${at('teach', true)} ms`);
  assert.equal(at('quiet', true), Infinity, 'Quiet hears none');
  assert.ok(at('reminders', false) > 5000, `as any help line: ${at('reminders', false)} ms`);
});
