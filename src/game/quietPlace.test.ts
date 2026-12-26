/**
 * A QUIET PLACE (ENG-W5E; quietPlace.ts, audio/quietBus.ts, audio/phrases.ts; toy 5-74): the rule, the sound's ramps on a stand-in audio clock,
 * and the real engine: the music sinks away over two seconds and never at a cut, the forest and the effects are never touched, one line of
 * Meeca's song plays alone, once; walking out brings the music back. Mute, volume, pause, a respawn inside it, and a run straight through.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newQuiet, quietFaults, QUIET_PLACE, stepQuiet, type QuietRow } from './quietPlace.ts';
import { QUIET, QuietBus } from '../audio/quietBus.ts';
import { PHRASES, phraseNotes, phraseSeconds, type PhraseName } from '../audio/phrases.ts';
import { lullaby } from '../audio/motifs.ts';
import { TUNE_KEY } from './humTune.ts';
import { sound } from './audio.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { RING_ROW, RING_TOY, ringToyLayout } from './direct/webHarness.ts';
import type { Beat } from './direct/lay.ts';

const DT = 1 / 30;
const ROW: QuietRow = { x0: 1000, x1: 2000, line: 'lullaby.thorn', once: true };
/** his x over time through a place: when the music is away, and the lines started (s, x) */
function walk(rows: QuietRow[], x: (t: number) => number, secs: number, moments: (t: number) => string[] = () => []) {
  const s = newQuiet(rows), quiet: boolean[] = [], lines: Array<{ t: number; x: number; line: PhraseName }> = [];
  for (let i = 0; i < secs * 30; i++) {
    const t = i * DT, r = stepQuiet(rows, s, { x: x(t), moments: moments(t) }, DT);
    quiet.push(r.quiet);
    if (r.line) lines.push({ t, x: x(t), line: r.line });
  }
  return { quiet, lines, turns: quiet.filter((q, i) => i && q !== quiet[i - 1]).length };
}

test('he walks in, the music is away; at the middle, and only once it has sunk, the line; out again, it is back; coming back, never a second line', () => {
  const r = walk([ROW], (t) => (t < 12 ? 800 + 120 * t : 2240 - 120 * (t - 12)), 24);
  assert.equal(r.lines.length, 1);
  assert.ok(Math.abs(r.lines[0].x - 1500) <= 220 && r.lines[0].t - 200 / 120 >= QUIET.sink, `at x ${r.lines[0].x.toFixed(0)}`);
  assert.equal(r.turns, 4, 'away, back, away, back: four turns and no more');
});

test('a run straight through: the music dips and is back, no line starts, and it is not spent: he comes back and hears it', () => {
  const r = walk([{ ...ROW, x1: 1640 }], (t) => (t < 4 ? 900 + 285 * t : Math.max(1320, 2040 - 285 * (t - 4))), 14);
  assert.equal(r.lines.length, 1);
  assert.ok(r.lines[0].t > 6, `only once he came back and stayed (${r.lines[0].t.toFixed(1)} s)`);
});

test('to and fro on its edge never pumps the music', () => {
  assert.equal(walk([ROW], (t) => 1000 - 40 * Math.cos(t * 5), 12).turns, 1);
});

test('its line may wait on a moment: not before it, and not at all if it never comes', () => {
  const row: QuietRow = { ...ROW, on: 'bow' };
  assert.equal(walk([row], () => 1500, 20).lines.length, 0);
  const r = walk([row], () => 1200, 20, (t) => (t > 9 ? ['bow'] : []));
  assert.ok(r.lines.length === 1 && Math.abs(r.lines[0].t - 9) < 0.1);
});

test('the maker refuses a bad row, by name', () => {
  const f = (q: Partial<QuietRow>, more: QuietRow[] = []) => quietFaults([{ ...ROW, ...q }, ...more], 5000, new Set(['bow'])).join('; ');
  assert.equal(f({}), '');
  assert.equal(f({ on: 'bow' }), '');
  assert.match(f({ x1: 1500 }), /500 px across \(at least 640/);
  assert.match(f({ x1: 6000 }), /outside the level/);
  assert.match(f({ line: 'lullaby.nobody' as PhraseName }), /no line 'lullaby.nobody'/);
  assert.match(f({ at: 2500 }), /its line's point 2500 is outside it/);
  assert.match(f({ on: 'bell' }), /waits on 'bell', no moment/);
  assert.match(f({ at: 1500, on: 'bow' }), /not both/);
  assert.match(f({ line: undefined, at: 1500 }), /no line/);
  assert.match(f({}, [{ x0: 2100, x1: 2900 }]), /runs into the quiet place at 2100/);
  const L = ringToyLayout('normal');
  (L.beats as Beat[])[2].quiet![0].on = 'want:bat:calm';
  assert.throws(() => layDirect(threadFixtureLevel(RING_TOY), L, 'normal'), /waits on 'want:bat:calm'/);
});

test('the lines are the themes\' own notes: the lullaby\'s four lines are her eight bars, in her key; "thorn" climbs to the top of the tune and stops there', () => {
  const four = (['lullaby.rain', 'lullaby.thunder', 'lullaby.thorn', 'lullaby.home'] as const).flatMap((n) => [...PHRASES[n].bars]);
  assert.deepEqual(four, lullaby('68'));
  assert.equal(PHRASES['lullaby.thorn'].tonic, TUNE_KEY.tonic);
  const all = (['lullaby.rain', 'lullaby.thunder', 'lullaby.thorn', 'lullaby.home'] as const).map((n) => Math.max(...phraseNotes(n).map((q) => q.midi)));
  assert.ok(all[2] > Math.max(all[0], all[1], all[3]), `its top notes, line by line: ${all.join(', ')}`);
  for (const n of Object.keys(PHRASES) as PhraseName[]) assert.ok(phraseSeconds(n) > 3 && phraseSeconds(n) < 9, `${n}: ${phraseSeconds(n).toFixed(1)} s, one breath`);
});

// ───────────── the sound ─────────────

type Call = { fn: 'set' | 'linear'; v: number; t: number };
type Node = { name: string; out: unknown[]; gain: { value: number; calls: Call[]; at(t: number): number } };
/** a stand-in audio clock whose gains answer what they would be at any time */
function rig(quiet = false) {
  const nodes: Node[] = [], played: Array<{ t: number; hz: number; dst: unknown }> = [];
  const param = () => {
    const p = {
      value: 1, calls: [] as Call[],
      cancelScheduledValues(t: number) { p.calls = p.calls.filter((c) => c.t < t); },
      setValueAtTime(v: number, t: number) { p.calls.push({ fn: 'set', v, t }); },
      linearRampToValueAtTime(v: number, t: number) { p.calls.push({ fn: 'linear', v, t }); },
      at(t: number) { let v = p.value, t0 = 0; for (const c of p.calls) { if (c.fn === 'set') { if (c.t > t) break; v = c.v; t0 = c.t; } else { if (c.t > t) return v + ((c.v - v) * (t - t0)) / (c.t - t0); v = c.v; t0 = c.t; } } return v; },
    };
    return p;
  };
  const ctx = { currentTime: 0, state: 'running', createGain() { const n = { name: `g${nodes.length}`, out: [] as unknown[], gain: param(), connect(d: unknown) { n.out.push(d); } }; nodes.push(n); return n; } };
  const core = { ctx, music: 'music', sfx: 'sfx', amb: 'amb', musicEchoSend: 'echo', orch: new Map() };
  return { ctx, core, nodes, played, bus: new QuietBus(core as never, quiet) };
}

/** the music's level, 10 ms at a time, as he turns in and out: its biggest step, and its lowest */
function turning() {
  const r = rig(), g = r.nodes[0].gain;
  const turns: Record<string, boolean> = { 1: true, 1.7: false, 2.1: true, 5: false, 8: true };
  let was = 1, worst = 0, low = 1;
  for (let i = 0; i <= 12 * 100; i++) {
    const t = (r.ctx.currentTime = i / 100);
    if (String(t) in turns) r.bus.set(turns[String(t)]);
    r.bus.set(r.bus.quiet); // (asked again every step: nothing happens)
    const v = g.at(t);
    worst = Math.max(worst, Math.abs(v - was));
    low = Math.min(low, v);
    was = v;
  }
  return { r, worst, low, end: g.at(8 + QUIET.sink) };
}
test('the music sinks over two seconds and comes back over two, always from where it is: never a step of more than its slope, however he turns; planted (a cut): RED', () => {
  const q = turning();
  assert.deepEqual(q.r.nodes[0].out, ['music'], 'into the music bus: its volume, mute, pause and speech dips all still hold');
  assert.ok(q.worst <= 0.01 / 2 + 1e-6, `the biggest step in 10 ms: ${q.worst.toFixed(4)}`);
  assert.deepEqual([q.low, q.end], [0, 0]);
  const Q = QUIET as { sink: number };
  Q.sink = 0.02;
  try { assert.ok(turning().worst > 0.1, 'RED as planted'); } finally { Q.sink = 2; }
});

test('the sound woken while he stands in one (his first tap there): the music starts away, and comes back as he leaves', () => {
  const r = rig(true), g = r.nodes[0].gain;
  assert.equal(g.at(1), 0);
  r.ctx.currentTime = 3;
  r.bus.set(false);
  assert.ok(Math.abs(g.at(4) - 0.5) < 1e-9 && g.at(5) === 1);
});

test('conductor: muted or not started, no line and no fault; a new piece of music never starts in the quiet of the last place', async () => {
  const { Conductor } = await import('../audio/conductor.ts');
  const c = new Conductor() as unknown as { quiet(on: boolean): void; phrase(n: string): number; wantQuiet: boolean; quietBus: unknown; core: unknown; muted: boolean; setScene(id: string, o?: object): void };
  assert.equal(c.phrase('lullaby.thorn'), 0);
  const r = rig();
  Object.assign(c, { quietBus: { set() {}, play: () => 5 }, core: r.core, muted: true });
  assert.equal(c.phrase('lullaby.thorn'), 0, 'muted');
  c.muted = false;
  assert.equal(c.phrase('lullaby.thorn'), 5);
  c.quiet(true);
  c.core = null;
  c.setScene('some-other-piece');
  assert.equal(c.wantQuiet, false);
});

// ───────────── the real engine ─────────────

function onToy(fn: (sim: RealPlay, heard: { quiet: boolean[]; lines: string[]; log: string[] }) => void) {
  const heard = { quiet: [] as boolean[], lines: [] as string[], log: [] as string[] };
  const was = { q: sound.quietPlace, l: sound.quietLine };
  sound.quietPlace = (on) => { if (heard.quiet[heard.quiet.length - 1] !== on) heard.log.push(on ? 'away' : 'back'); heard.quiet.push(on); };
  sound.quietLine = (n) => { heard.lines.push(n); heard.log.push(n); };
  setDifficulty('normal');
  DIRECT_LEVELS[RING_TOY] = { id: RING_TOY, layouts: [{ normal: ringToyLayout('normal'), easy: ringToyLayout('easy') }] };
  try { withFixtureConfig(threadFixtureLevel(RING_TOY), () => fn(new RealPlay(RING_TOY, 1), heard)); } finally { delete DIRECT_LEVELS[RING_TOY]; Object.assign(sound, { quietPlace: was.q, quietLine: was.l }); }
}

test('5-74: he walks in, the music goes; the spider bows, and her line plays, once; he walks out, it is back', () => {
  onToy((sim, heard) => {
    sim.stand(1640, RING_ROW.up);
    for (let f = 0; f < 200 && sim.p.x < RING_ROW.bow - 200; f++) sim.frame({ right: true });
    for (let f = 0; f < 30 * 14; f++) sim.frame({});
    assert.deepEqual(heard.log.filter((l, i) => !(i === 0 && l === 'back')), ['away', 'lullaby.thorn']);
    assert.ok((sim.e.moments as string[]).includes('bow'));
    for (let f = 0; f < 30 * 4 && sim.p.x > 1600; f++) sim.frame({ left: true });
    for (let f = 0; f < 30 * 3; f++) sim.frame({});
    for (let f = 0; f < 30 * 6; f++) sim.frame(sim.p.x < 1900 ? { right: true } : {});
    assert.deepEqual(heard.log.filter((l, i) => !(i === 0 && l === 'back')), ['away', 'lullaby.thorn', 'back', 'away'], 'and no second line');
  });
});

test('5-74: put back at a flag outside it from inside, the music comes back; the stage left inside it, it is let go', () => {
  onToy((sim, heard) => {
    sim.stand(1900, RING_ROW.up);
    for (let f = 0; f < 60; f++) sim.frame({});
    assert.equal(heard.quiet[heard.quiet.length - 1], true);
    sim.stand(1560, RING_ROW.up);
    for (let f = 0; f < 3; f++) sim.frame({});
    assert.equal(heard.quiet[heard.quiet.length - 1], false);
    sim.stand(1900, RING_ROW.up);
    for (let f = 0; f < 3; f++) sim.frame({});
    assert.equal(heard.quiet[heard.quiet.length - 1], true);
    sim.e.stop();
    assert.equal(heard.quiet[heard.quiet.length - 1], false);
  });
});
void QUIET_PLACE;
