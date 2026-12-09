// npx tsx --test src/game/barRows.test.ts
/**
 * THE BEAT IN A DIRECT LEVEL (ENG-34A; barRows.ts, direct/lay.ts, phrase.ts, the engine): the bar's toy row (direct/barHarness.ts), laid
 * and PLAYED on the real engine, Normal and Easy. One clock: the stage's tempo.
 *   - TEMPO: a direct layout's tempo is its stage's: the bar runs (PieceHost.bar) and the drum has it;
 *   - LIANAS: laid swinging the bar, locked on the tempo's lock, fitted to their neighbours AT LAY as the engine fits them, so the swing
 *     that is judged is the swing that is played;
 *   - DRIPS: a drip on its beat finds him under it as it falls (a heart on Normal, a knock on Easy) and never a step aside;
 *   - LIT CAPS: beat pads that keep the bar: dark on their clock, never turned at a put-back; tempoFaults takes a bar-locked cap and still
 *     refuses a breathing pad;
 *   - each row's check refuses a bad row, by name;
 *   - THE PHRASE on the real engine: it starts on the first ONE after he steps off the ledge; a respawn puts him back on the ledge and it
 *     starts again on the next ONE after he steps off; over 3 minutes of game time the phrase's ONE, the drum's and the liana's lock never
 *     drift apart;
 *   - THE SOFT FALL (the lead's ruling): on Easy a soft fall during a phrase puts him back on ITS ledge (no heart; the put-back hooks run);
 *     outside a phrase it is the soft fall it always was; on Normal a fall is a life, as before.
 * (in src/game so the CI's test list runs it: ciTests.test.ts)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { BAR, BAR_TEMPO, BAR_TOY, CAP_CLOCK, DRIP_CLOCK, barCfg, barLevel, barToyLayout, withBarToy } from './direct/barHarness.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { tempoBar, tempoFaults } from './tempo.ts';
import { TIMED, swingSetup, vineAngle } from './physics.ts';
import { breathsAhead } from './breathAim.ts';
import { beatAt, beatOf } from './clock.ts';
import type { Platform, Vine } from './types.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const DT = 1 / 30;
const lay = (s: Setting, L: DirectLayout = barToyLayout(s)) => layDirect(barCfg, L, s);
const lianasOf = (vines: readonly Vine[]) => vines.filter((v) => v.isSwingingVine);
const capsOf = (platforms: readonly Platform[]) => platforms.filter((p) => p.pad?.clock === CAP_CLOCK.id);
/** the toy played on a setting (the loader's own path: direct/registry.ts) */
function played<T>(s: Setting, fn: (sim: RealPlay) => T, level = barLevel()): T {
  return withBarToy(() => {
    setDifficulty(s);
    try { return fn(new RealPlay(BAR_TOY, 1)); } finally { setDifficulty('normal'); }
  }, level);
}
/** the engine's bar (PieceHost.bar) */
const barOf = (sim: RealPlay) => (sim.e as unknown as { pieceHost: { bar: import('./phrase.ts').StageBar | null } }).pieceHost.bar;
/** a lost life's put-back at the flag (engine.ts respawnAtCheckpoint: every put-back hook runs; RealPlay stubs the life itself) */
const putBack = (sim: RealPlay) => (sim.e as unknown as { respawnAtCheckpoint(r: string): void }).respawnAtCheckpoint('hurt');
const gameTime = (sim: RealPlay) => (sim.e as unknown as { gameTime: number }).gameTime;

// ───────────────────────────── the rows ─────────────────────────────

test('TEMPO: a direct layout\'s tempo is its stage\'s: the bar runs on the real engine, its length the setting\'s', () => {
  for (const s of SETTINGS) {
    assert.deepEqual(lay(s).tempo, BAR_TEMPO, `${s}: the stage keeps the layout's tempo (the drum plays it: engine.ts drumStep)`);
    played(s, (sim) => {
      const bar = barOf(sim);
      assert.ok(bar, `${s}: the engine runs the stage's bar`);
      assert.equal(bar!.bar, tempoBar(BAR_TEMPO, s === 'easy'));
      assert.deepEqual(bar!.ledges.map((l) => l.id), [BAR.ledge.id], `${s}: the ledge row is the stage's`);
    });
  }
});

test('LIANAS: laid swinging the bar on the tempo\'s lock, fitted to their neighbours at lay as the engine fits them, and the engine plays exactly that swing', () => {
  for (const s of SETTINGS) {
    const st = lay(s);
    const ls = lianasOf(st.vines);
    assert.deepEqual(ls.map((v) => v.x), BAR.edges.map((e) => e + BAR.liana.out), `${s}: a liana each, where the row put it`);
    for (const v of ls) {
      assert.equal(v.swingPeriod, tempoBar(BAR_TEMPO, s === 'easy'), `${s}: its swing is the bar`);
      assert.equal(v.swingPhase, BAR_TEMPO.lock, `${s}: its phase the lock`);
      // (the engine's fit, on a fresh copy with no swing of its own)
      const bare = st.vines.map((q) => ({ ...q, swingAmp: undefined, swingPhase: undefined }));
      swingSetup(bare);
      assert.equal(v.swingAmp, bare.find((q) => q.id === v.id)!.swingAmp, `${s}: its swing is the one the engine fits`);
    }
    assert.deepEqual(tempoFaults(st, BAR_TEMPO, s === 'easy'), [], `${s}: every clock keeps the bar`);
    played(s, (sim) => {
      for (const v of lianasOf(sim.vines)) {
        const laid = ls.find((q) => q.id === v.id)!;
        assert.deepEqual([v.swingAmp, v.swingPeriod, v.swingPhase], [laid.swingAmp, laid.swingPeriod, laid.swingPhase], `${s}: the liana at x ${v.x} plays the swing it was laid with`);
      }
    });
    // (two lianas closer than two swings: fitted at lay, each swings less, so they never meet: the engine's own rule)
    const L = barToyLayout(s);
    L.beats[1].lianas = [{ x: 2865, top: BAR.floor - 410, bottom: BAR.floor }, { x: 3065, top: BAR.floor - 410, bottom: BAR.floor }];
    const close = lianasOf(lay(s, L).vines);
    assert.ok(close.every((v) => v.swingAmp! < TIMED.amp), `${s}: two lianas 200 px apart are fitted to each other at lay (${close.map((v) => v.swingAmp!.toFixed(3)).join(', ')})`);
  }
});

test('DRIPS: a drip on its beat finds him standing under it as it falls (a heart on Normal, a knock on Easy), and never a step aside', () => {
  for (const s of SETTINGS) {
    const st = lay(s);
    assert.deepEqual(st.pods?.map((p) => [p.x, p.clock, p.vine]), BAR.drips.map((x) => [x, DRIP_CLOCK.id, undefined]), `${s}: a drip each, on its beat, down no vine`);
    const period = beatOf(DRIP_CLOCK, s === 'easy').period;
    for (const aside of [0, 90]) {
      played(s, (sim) => {
        sim.safe = false;
        sim.stand(BAR.drips[0] + aside, BAR.floor);
        const hp = sim.p.hp;
        let knocked = 0;
        for (let i = 0; i < Math.round((period + 0.5) / DT); i++) {
          sim.frame();
          if ((sim.e as unknown as { knocked: number }).knocked > 0) knocked++;
        }
        if (aside) assert.deepEqual([knocked, sim.p.hp], [0, hp], `${s}: a step aside (${aside} px), no drip finds him`);
        else {
          assert.ok(knocked > 0, `${s}: the drip knocked him`);
          assert.equal(sim.p.hp, s === 'easy' ? hp : hp - 1, `${s}: it cost ${s === 'easy' ? 'no heart' : 'a heart'}`);
        }
      });
    }
  }
});

test('LIT CAPS: beat pads that keep the bar: dark on their clock, never turned at a put-back; tempoFaults takes a bar-locked cap and still refuses a breathing pad', () => {
  for (const s of SETTINGS) {
    const easy = s === 'easy';
    const st = lay(s);
    const caps = capsOf(st.platforms);
    assert.equal(caps.length, BAR.caps.n, `${s}: the cap row laid`);
    assert.ok(caps.every((c) => c.pad?.by === 'beat' && c.pad.on === 'gone' && c.pad.bar), `${s}: each a beat pad that keeps the bar`);
    assert.deepEqual(tempoFaults(st, BAR_TEMPO, easy), [], `${s}: a bar-locked cap keeps the bar: accepted`);
    // (the same caps as a breathing row: still refused)
    const breathing = { ...st, platforms: st.platforms.map((p) => (p.pad?.bar ? { ...p, pad: { ...p.pad, bar: undefined } } : p)) };
    const refused = tempoFaults(breathing, BAR_TEMPO, easy);
    assert.equal(refused.length, BAR.caps.n, `${s}: a breathing pad on a tempo stage is refused, each (${refused.join(' | ')})`);
    assert.ok(refused.every((e) => /breathing row is turned at every put-back/.test(e)));
    // (an off-beat stagger: refused by name)
    const off = { ...st, platforms: st.platforms.map((p) => (p.pad?.bar ? { ...p, pad: { ...p.pad, shift: 0.3 } } : p)) };
    assert.ok(tempoFaults(off, BAR_TEMPO, easy).some((e) => /lit cap at x \d+ .*off the beat/.test(e)), `${s}: a cap off the beat is refused`);
    // (never aimed at a put-back: no breathing row ahead of him anywhere)
    assert.deepEqual(breathsAhead(st.platforms, 0, 1e9), [], `${s}: no cap is a breathing row to aim`);
    played(s, (sim) => {
      const def = beatOf(CAP_CLOCK, easy);
      const want = (t: number) => beatAt(def, t - def.offset).phase === 'on';
      const check = (when: string) => {
        const t = gameTime(sim);
        for (const c of capsOf(sim.platforms)) assert.equal(!!c.broken, want(t), `${s} ${when} t ${t.toFixed(2)}: the cap at x ${c.x} is ${want(t) ? 'dark' : 'lit'} on the stage's clock`);
      };
      sim.stand(BAR.caps.x - 300, BAR.floor);
      let darkSeen = 0;
      for (let i = 0; i < Math.round((def.period * 2) / DT); i++) { sim.frame(); check('playing'); if (capsOf(sim.platforms)[0].broken) darkSeen++; }
      assert.ok(darkSeen > 0, `${s}: the caps went dark on their beat`);
      // (a put-back: a lost life's, at the flag (RealPlay stubs the life itself). The caps read the stage's clock as they did: nothing turned them)
      putBack(sim);
      for (let i = 0; i < Math.round(4 / DT); i++) { sim.frame(); check('after a put-back'); }
    });
  }
});

test('each row\'s check refuses a bad row, by name: the level is not laid', () => {
  const bad = (what: string, edit: (L: DirectLayout) => void, re: RegExp, s: Setting = 'normal') => {
    const L = barToyLayout(s);
    edit(L);
    assert.throws(() => lay(s, L), re, what);
  };
  bad('a liana with no tempo', (L) => { delete L.tempo; L.clocks = []; L.beats[2].drips = []; L.beats[3].caps = []; L.beats[0].ledges = []; }, /a liana on the bar needs the stage's tempo/);
  bad('a drip with no tempo', (L) => { delete L.tempo; L.beats[1].lianas = []; L.beats[3].caps = []; L.beats[0].ledges = []; }, /a drip on the bar needs the stage's tempo/);
  bad('a cap with no tempo', (L) => { delete L.tempo; L.beats[1].lianas = []; L.beats[2].drips = []; L.beats[0].ledges = []; }, /a lit cap on the bar needs the stage's tempo/);
  bad('a ledge with no tempo', (L) => { delete L.tempo; L.beats[1].lianas = []; L.beats[2].drips = []; L.beats[3].caps = []; }, /a listening ledge needs the stage's tempo/);
  bad('a liana too short to swing', (L) => { L.beats[1].lianas![0].top = BAR.floor - 150; }, /the liana at x 2865: 150 px long/);
  bad('a drip whose tell is too short to read', (L) => { L.clocks = [{ ...DRIP_CLOCK, phases: [{ name: 'off', seconds: 4 * 0.7125 }, { name: 'warn', seconds: 2 * 0.7125 }, { name: 'on', seconds: 2 * 0.7125 }] }, CAP_CLOCK]; }, /tell|warn/);
  bad('a drip over no floor', (L) => { L.beats[2].drips![0].x = 1040; }, /the drip at x 1040: no floor that stays at y 770/);
  bad('a drip on a clock off the bar', (L) => { L.clocks = [{ ...DRIP_CLOCK, offset: 0.3 }, CAP_CLOCK]; }, /the clock 'toy-drip': its offset falls/);
  bad('a cap on a clock the level does not lay', (L) => { L.beats[3].caps![0].clock = 'nope'; }, /no clock named 'nope'/);
  bad('a cap that goes dark unwarned', (L) => { L.clocks = [DRIP_CLOCK, { ...CAP_CLOCK, phases: [{ name: 'off', seconds: 7 * 0.7125 }, { name: 'on', seconds: 0.7125 }] }]; }, /toy-cap/);
  bad('a cap off the beat', (L) => { L.beats[3].caps![1].shift = 0.3; }, /the lit cap at x \d+ \(clock 'toy-cap'\): its stagger/);
  bad('a ledge too narrow to listen on', (L) => { L.beats[0].ledges![0].x1 = BAR.ledge.x0 + 80; }, /80 px wide, under the 120 px/);
  bad('a ledge over no floor', (L) => { L.beats[0].ledges![0] = { ...L.beats[0].ledges![0], x0: 2800, x1: 3000 }; }, /no floor that stays lies under the whole of it/);
  assert.throws(() => layDirect(barCfg, barToyLayout('easy')), /a layout with a tempo is laid for a setting/, 'a tempo layout laid with no setting');
});

// ───────────────────────────── the phrase, played ─────────────────────────────

test('THE PHRASE on the real engine: it starts on the first ONE after he steps off the ledge; a respawn puts him back on the ledge and it starts again on the next ONE after he steps off; over 3 minutes of game time the phrase\'s ONE, the drum\'s and the liana\'s lock never drift apart', () => {
  for (const s of SETTINGS) {
    played(s, (sim) => {
      const bar = barOf(sim)!;
      const ledge = bar.ledges[0];
      const mid = (ledge.x0 + ledge.x1) / 2;
      const liana = lianasOf(sim.vines)[0];
      sim.safe = false;
      const starts: number[] = [];
      let tries = 0;
      // (each try: walk onto the ledge from wherever he is, stand a moment, walk off its far end; the phrase must start on the next ONE)
      while (gameTime(sim) < 180) {
        tries++;
        let guard = 0;
        while (!bar.phrase(ledge.id).listening && guard++ < 600) sim.frame(sim.p.x < mid ? { right: true } : { left: true });
        assert.ok(bar.phrase(ledge.id).listening, `${s} try ${tries}: he is on the ledge (x ${Math.round(sim.p.x)})`);
        sim.wait(0.4 + (tries % 7) * 0.37);
        assert.equal(bar.phraseStart(ledge.id), null, `${s} try ${tries}: standing on it, the phrase is not started`);
        let off = NaN;
        guard = 0;
        while (bar.phrase(ledge.id).listening && guard++ < 300) { off = gameTime(sim); sim.frame({ right: true }); }
        const start = bar.phraseStart(ledge.id)!;
        const k = Math.round(start / bar.bar);
        assert.ok(Math.abs(start - k * bar.bar) < 1e-9, `${s} try ${tries}: it starts on a ONE (${start} s, bar ${k})`);
        assert.ok(start >= off - 1e-9 && start - off <= bar.bar + DT, `${s} try ${tries}: the first ONE after he stepped off (off ${off.toFixed(3)}, ONE ${start.toFixed(3)})`);
        starts.push(start);
        // (on to the phrase's ONE: the drum's beat is ONE, the liana is at its lock: the same clock)
        while (gameTime(sim) < start - 1e-9) sim.frame();
        const t = gameTime(sim);
        assert.ok(t - start < DT + 1e-9, `${s} try ${tries}: reached its ONE`);
        assert.equal(bar.beatOf(start), 0, `${s} try ${tries}: the phrase's ONE is the drum's ONE`);
        const vc = (sim.e as unknown as { vineClock: number }).vineClock;
        assert.ok(Math.abs(vc - t) < 1e-9, `${s} try ${tries}: the lianas' clock is game time (${vc} vs ${t})`);
        const share = (((start / liana.swingPeriod! + liana.swingPhase!) % 1) + 1) % 1;
        assert.ok(Math.min(share, 1 - share, Math.abs(share - BAR_TEMPO.lock)) < 1e-6, `${s} try ${tries}: the liana is at its lock on the phrase's ONE (share ${share})`);
        assert.ok(Math.abs(vineAngle(liana, start) - vineAngle(liana, 0)) < 1e-6, `${s} try ${tries}: the liana's angle on the ONE is its angle on bar 0's ONE`);
        // (every other try, a lost life during the phrase: back on the ledge, its run ended, and it starts again on the next ONE after he steps off)
        if (tries % 2 === 0) {
          putBack(sim);
          sim.frame();
          assert.ok(Math.abs(sim.p.x - mid) < 40 && Math.abs(sim.p.y - ledge.floor) < 2, `${s} try ${tries}: put back on the ledge (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`);
          const r = bar.phrase(ledge.id);
          assert.deepEqual([r.listening, r.start], [true, null], `${s} try ${tries}: after the put-back he is listening, the phrase not started`);
        } else sim.wait(0.5);
      }
      assert.ok(starts.length >= 20, `${s}: ${starts.length} phrases started in 3 minutes`);
    });
  }
});

test('THE SOFT FALL (the lead\'s ruling): on Easy a fall during a phrase puts him back on ITS ledge, no heart, the phrase not started; outside a phrase it is the soft fall it always was; on Normal a fall is a life', () => {
  const pit = barLevel({ pit: true });
  const fallFrom = (sim: RealPlay, waitOff: number) => {
    const bar = barOf(sim)!;
    const ledge = bar.ledges[0];
    let guard = 0;
    while (!bar.phrase(ledge.id).listening && guard++ < 300) sim.frame({ right: true });
    while (bar.phrase(ledge.id).listening && guard++ < 600) sim.frame({ right: true });
    // (stand short of the gap a while, then walk into it)
    while (sim.p.x < BAR.pool.x0 - 120 && guard++ < 900) sim.frame({ right: true });
    if (waitOff < 0) { const end = bar.phrase(ledge.id).end!; sim.wait(Math.max(0, end - gameTime(sim)) + 0.3); } else sim.wait(waitOff);
    const during = bar.phrase(ledge.id);
    const lives = (sim.e as unknown as { lives: number }).lives, hp = sim.p.hp;
    let fell = false;
    for (let i = 0; i < 300 && !fell; i++) {
      const was = sim.p.x;
      sim.frame({ right: true });
      fell = Math.abs(sim.p.x - was) > 60 || sim.died;
    }
    for (let i = 0; i < 90; i++) sim.frame();
    return { bar, ledge, during, lives, hp, fell };
  };
  played('easy', (sim) => {
    const { bar, ledge, during, lives, hp, fell } = fallFrom(sim, 0.2);
    assert.ok(fell && during.start !== null && gameTime(sim) > 0, 'he fell during the phrase');
    assert.ok(sim.p.x >= ledge.x0 && sim.p.x <= ledge.x1 && Math.abs(sim.p.y - ledge.floor) < 2, `back on its ledge (x ${Math.round(sim.p.x)})`);
    assert.deepEqual([(sim.e as unknown as { lives: number }).lives, sim.p.hp], [lives, hp], 'no life, no heart');
    assert.deepEqual([bar.phrase(ledge.id).listening, bar.phrase(ledge.id).start], [true, null], 'the put-back hook ran: listening, the phrase not started');
  }, pit);
  played('easy', (sim) => {
    // (he waits out the whole phrase short of the gap, then falls: no phrase plays, so the soft fall it always was: by the gap he left)
    const { bar, ledge, lives, fell } = fallFrom(sim, -1);
    assert.ok(fell, 'he fell');
    assert.equal(bar.phrase(ledge.id).start === null || gameTime(sim) >= bar.phrase(ledge.id).end!, true, 'no phrase was playing');
    assert.ok(sim.p.x > ledge.x1 && sim.p.x < BAR.pool.x0, `set back by the gap he fell at, not on the ledge (x ${Math.round(sim.p.x)})`);
    assert.equal((sim.e as unknown as { lives: number }).lives, lives, 'no life');
  }, pit);
  played('normal', (sim) => {
    const { fell } = fallFrom(sim, 0.2);
    assert.ok(fell && sim.died, 'on Normal a fall in a pit is a life, phrase or none (RealPlay counts the life lost)');
  }, pit);
});

test('THE SPLASH (the lead\'s ruling, 11:16 AM ET): in soft water during a phrase he is put back on ITS ledge, both settings, no life, the phrase not started, the hooks run; outside a phrase he is put back on the water\'s own spot, as ever', () => {
  for (const s of SETTINGS) {
    const into = (sim: RealPlay, waitOff: number) => {
      const bar = barOf(sim)!;
      const ledge = bar.ledges[0];
      sim.safe = false;
      let guard = 0;
      while (!bar.phrase(ledge.id).listening && guard++ < 300) sim.frame({ right: true });
      while (bar.phrase(ledge.id).listening && guard++ < 600) sim.frame({ right: true });
      while (sim.p.x < BAR.pool.x0 - 120 && guard++ < 900) sim.frame({ right: true });
      // (waitOff < 0: wait out the phrase, to its own end)
      if (waitOff < 0) { const end = bar.phrase(ledge.id).end!; sim.wait(Math.max(0, end - gameTime(sim)) + 0.3); } else sim.wait(waitOff);
      const during = (bar as import('./phrase.ts').BarRun).during(gameTime(sim));
      let splashed = false;
      for (let i = 0; i < 300 && !splashed; i++) {
        const was = sim.p.x;
        sim.frame({ right: true });
        splashed = Math.abs(sim.p.x - was) > 60;
      }
      const x = sim.p.x, y = sim.p.y;
      return { bar, ledge, during, splashed, x, y };
    };
    played(s, (sim) => {
      const { bar, ledge, during, splashed, x, y } = into(sim, 0.2);
      assert.ok(splashed && during?.id === ledge.id, `${s}: he splashed while the phrase played`);
      assert.ok(Math.abs(x - (ledge.x0 + ledge.x1) / 2) < 1 && Math.abs(y - ledge.floor) < 1, `${s}: back on its ledge's middle (x ${Math.round(x)})`);
      assert.deepEqual([bar.phrase(ledge.id).listening, bar.phrase(ledge.id).start], [true, null], `${s}: the put-back hook ran: listening, the phrase not started`);
      assert.equal(sim.died, false, `${s}: no life`);
    });
    played(s, (sim) => {
      const { bar, ledge, during, splashed, x } = into(sim, -1);
      assert.ok(splashed && during === null, `${s}: he splashed with no phrase playing`);
      assert.ok(Math.abs(x - (BAR.pool.x0 - 120)) < 1, `${s}: back on the water's own spot (x ${Math.round(x)}), not the ledge`);
      assert.equal(bar.phrase(ledge.id).listening, false, `${s}: not on the ledge`);
      assert.equal(sim.died, false, `${s}: no life`);
    });
  }
});
