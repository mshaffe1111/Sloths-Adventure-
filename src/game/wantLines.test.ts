/**
 * A WANT'S LINES AND ITS MOMENTS (ENG-CAM39 job 4; dotGuide.ts GuideQueue.closeAbout, GuideLine.about; engine.ts stepWants GuideOpts
 * `about` / `closes`; direct/lay.ts StageHint.about; wantPlay.ts wantMoments). DIRECT-39's real play, 3-9 sideways: the bat calmed at
 * g 16.5 while its own teach card ("That bat's all on its own ... I'll wait!") was still up, and "Look! It's copying you." waited behind
 * it until g 21.2, the bat off the screen. And a story line could not wait on the calmed cub's steps (the collar pair, laid at an x,
 * came with the cub far behind him).
 *  (a) when a want is calmed every line about it, up or waiting (a card that waits to be tapped too), is done at once and its calmed
 *      line is said at once; a line about something else is left as it is.
 *  (b) a calmed want publishes `want:<id>:calm` and `want:<id>:<part>` for each part of its calm walk (lie, collar, go, lift, beside,
 *      done); one that does not walk, `calm` and `done`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { GuideQueue, type GuideLine } from './dotGuide.ts';
import type { wantMoments as WantMoments } from './wantPlay.ts';
import { JAGUAR_CUB, FRUIT_BAT } from './wants/kinds.ts';

const ENV = { danger: false, moveCount: () => 0 };
/** tick until a line is up (the queue's own gap rules) */
const upBy = (q: GuideQueue, t0: number) => { let t = t0; for (; t < t0 + 20000 && !q.cur; t += 100) q.tick(t, ENV); return t; };
const line = (text: string, about?: string[], o: Partial<GuideLine> = {}): GuideLine => ({ key: `engine:${text}`, text, kind: 'story', who: 'Dot', source: 'story', laid: true, waitMs: 30000, ...(about ? { about } : {}), ...o });

test('a calmed want: its teach card (up, waiting to be tapped) and its point line (waiting) are done at once, its calmed line is up at once', () => {
  const q = new GuideQueue(true);
  q.readDone = true;
  const teach = line("That bat's all on its own. I think it wants company.", ['bat']);
  const point = line('The empty hook! Hang there next to it.', ['bat']);
  const other = line('More room for us.', undefined, { who: 'Pokey' });
  q.push(teach, 0);
  const t = upBy(q, 0);
  assert.equal(q.cur?.line.key, teach.key, 'the teach card is up');
  q.push(point, t + 2000);
  q.push(other, t + 2100);
  const calmed = line("Look! It's copying you.", ['bat']);
  q.closeAbout('bat', calmed, t + 3000);
  assert.equal(q.cur?.line.key, calmed.key, 'the calmed line is up at once');
  assert.equal(q.cur?.startedAt, t + 3000, 'at the step it was calmed');
  const waiting = (q as unknown as { waiting: Array<{ line: GuideLine }> }).waiting.map((w) => w.line.key);
  assert.ok(!waiting.includes(teach.key) && !waiting.includes(point.key), `nothing about the bat waits: ${waiting.join(', ')}`);
  assert.ok(waiting.includes(other.key), 'a line about something else still waits');
});

test("a calmed want while a line about something else is up (a move tip): its calmed line is up AT ONCE; the move tip steps aside to the front of what waits and is still said after (job 6)", () => {
  const q = new GuideQueue(true);
  q.readDone = true;
  const tip: GuideLine = { key: 'engine:Slide your thumb down to climb down.', text: 'Slide your thumb down to climb down.', kind: 'teach', who: 'Dot', source: 'engine', move: 'climbdown' as never };
  const later = line('Then somebody should go.');
  const teach = line("It's scared of us. Let's show it we're not scary.", ['cub']);
  q.push(tip, 0);
  const t = upBy(q, 0);
  assert.equal(q.cur?.line.key, tip.key, 'the move tip is up');
  q.push(later, t + 200);
  q.push(teach, t + 300);
  const calmed = line('Pokey. He is wearing one. He is only little.', ['cub']);
  q.closeAbout('cub', calmed, t + 1000);
  assert.equal(q.cur?.line.key, calmed.key, 'the calmed line is up at once');
  assert.equal(q.cur?.startedAt, t + 1000);
  const waiting = (q as unknown as { waiting: Array<{ line: GuideLine; seq: number }> }).waiting.slice().sort((a, b) => a.seq - b.seq).map((w) => w.line.key);
  assert.ok(!waiting.includes(teach.key), 'its teach line is gone');
  assert.equal(waiting[0], tip.key, `the move tip waits first, behind the calmed line: ${waiting.join(', ')}`);
  // (and it is said after: never lost)
  let back = false;
  for (let u = t + 1100; u < t + 60000 && !back; u += 100) back = q.tick(u, ENV)?.line.key === tip.key || q.cur?.line.key === tip.key;
  assert.ok(back, 'the move tip comes back and is said');
});

test("a move tip that stepped aside for a calmed line is dropped once he has passed its spot (a lesson gone stale, its move done), never said again; still on the spot, it comes back (job 6b)", () => {
  for (const passed of [true, false]) {
    const q = new GuideQueue(true);
    q.readDone = true;
    const tip: GuideLine = { key: 'lesson:climbdown', text: 'Slide your thumb down to climb down.', kind: 'teach', who: 'Dot', source: 'lesson', move: 'climbdown' as never };
    q.push(tip, 0);
    const t = upBy(q, 0);
    assert.equal(q.cur?.line.key, tip.key);
    q.closeAbout('cub', line('Pokey. He is wearing one.', ['cub']), t + 1000);
    // (he climbs down off the bough and walks on: the lesson's spot is passed, env.stale; or he is still up there)
    const env = { ...ENV, stale: (l: GuideLine) => passed && l.key === tip.key };
    let said = false;
    for (let u = t + 1100; u < t + 60000; u += 100) { const s = q.tick(u, env); if (s?.line.key === tip.key || q.cur?.line.key === tip.key) said = true; }
    assert.equal(said, !passed, passed ? 'passed its spot: never said again' : 'still at its spot: it comes back');
  }
});

test("job 7a, in this order: a move tip up on the bough, the want calmed, he leaves the bough WITHOUT climbing down and walks 1,300 px on: the tip is never said again; still at the seat it comes back", async () => {
  const { thingBehind } = await import('./dotBehind.ts');
  for (const walked of [1300, 0]) {
    const q = new GuideQueue(true);
    q.readDone = true;
    // (a lesson: no place of its own (no pastX), and its move is never done: he does not climb down)
    const tip: GuideLine = { key: 'lesson:climbdown', text: 'Slide your thumb down to climb down.', kind: 'teach', who: 'Dot', source: 'lesson', move: 'climbdown' as never };
    q.push(tip, 0);
    const t = upBy(q, 0);
    assert.equal(q.cur?.line.key, tip.key, 'up on the bough');
    const seat = 14686;
    q.closeAbout('cub', line('Pokey. He is wearing one.', ['cub']), t + 1000, seat);
    const view = { px: seat, pw: 56, travel: 'right' as const };
    const env = { ...ENV, behind: (l: GuideLine) => l.pastX !== undefined && thingBehind(l.pastX, view) };
    let said = false;
    for (let u = t + 1100; u < t + 60000; u += 100) {
      // (the cub's walk takes him off the bough and on along the ground, 280 px/s)
      view.px = seat + Math.min(walked, ((u - t - 1100) / 1000) * 280);
      const sh = q.tick(u, env);
      if (sh?.line.key === tip.key || q.cur?.line.key === tip.key) said = true;
    }
    assert.equal(said, walked === 0, walked ? 'walked 1,300 px on: never said again' : 'still at the seat: it comes back');
  }
});

test("job 8b: a calmed want's box is kept clear (her card, Dot) while its own calmed line is up, its read time after the calm; then not", async () => {
  const { wantKeepOuts } = await import('./wantArt.ts');
  const { readMs } = await import('./dotGuide.ts');
  const CALMED = "Look! It's copying you.";
  const run = { row: { id: 'bat', kind: 'fruitBat', x: 3900, floor: 1070, hook: { x0: 3720, x1: 3800, up: 160 }, say: { calmed: CALMED } }, def: FRUIT_BAT, s: { phase: 'calm' }, calmAt: 16.5, pointAt: -1, part: 'done' };
  const w = { runs: [run] } as never;
  assert.equal(wantKeepOuts(w, 16.6, []).length, 1, 'just calmed: the bat is kept clear');
  // (calmed it is drawn the right way up, under its grip (batArt.ts drawHangBat `upright`): its box is there, not over the grip)
  const grip = run.row.floor - run.row.hook.up;
  const b = wantKeepOuts(w, 16.6, [])[0];
  assert.ok(b.y1 >= grip + 60 && b.y0 >= grip - 30, `the calmed bat's box under its grip ${grip}: ${Math.round(b.y0)}..${Math.round(b.y1)}`);
  assert.equal(wantKeepOuts(w, 16.5 + readMs(CALMED) / 1000 + 0.1, []).length, 0, 'its line read: not any more');
  const quiet = { runs: [{ ...run, row: { ...run.row, say: undefined } }] } as never;
  assert.equal(wantKeepOuts(quiet, 16.6, []).length, 0, 'a calmed want with no calmed line: nothing');
});

test("job 10: a line about a want ends once the want is out of view (env.away); under its minimum time it goes as dropped unseen; in view it stays", () => {
  for (const away of [true, false]) {
    for (const upMs of [600, 3000]) {
      const q = new GuideQueue(true) as GuideQueue & { takeDropped?: () => GuideLine[] };
      q.readDone = true;
      const calmed = line("Look! It's copying you.", ['bat']);
      q.closeAbout('bat', calmed, 1000, 3834);
      assert.equal(q.cur?.line.key, calmed.key);
      // (the bat leaves the view; the guide's away rule says so once it has been out ~1 s)
      const env = { ...ENV, away: (l: GuideLine) => away && !!l.about?.includes('bat') };
      q.tick(1000 + upMs, env);
      const up = q.cur?.line.key === calmed.key;
      assert.equal(up, !away, `${away ? 'bat out of view' : 'bat in view'}, up ${upMs} ms: ${up ? 'still up' : 'ended'}`);
      const dropped = (q.takeDropped?.() ?? []).some((l) => l.key === calmed.key);
      assert.equal(dropped, away && upMs < 1500, `dropped unseen: ${dropped}`);
    }
  }
});

test('a calmed want with no calmed line of its own: its lines are done, nothing else is said', () => {
  const q = new GuideQueue(true);
  const teach = line('Her baby is up there.', ['mum']);
  q.push(teach, 0);
  const t = upBy(q, 0);
  assert.equal(q.cur?.line.key, teach.key);
  q.closeAbout('mum', null, t + 5000);
  assert.equal(q.cur, null);
});

test('a calmed want publishes its calm and every part of its calm walk, by its id; one that does not walk, calm and done', async () => {
  const { wantMoments } = (await import('./wantPlay.ts')) as unknown as { wantMoments: typeof WantMoments };
  assert.equal(typeof wantMoments, 'function', 'wantPlay.ts publishes a want\'s moments (wantMoments)');
  const cub = { row: { id: 'cub' }, def: JAGUAR_CUB, s: { phase: 'calm' }, part: 'lie' } as unknown as Parameters<typeof WantMoments>[0];
  assert.deepEqual(wantMoments(cub), ['want:cub:calm', 'want:cub:lie']);
  (cub as { part: string }).part = 'lift';
  assert.deepEqual(wantMoments(cub), ['want:cub:calm', 'want:cub:lie', 'want:cub:collar', 'want:cub:go', 'want:cub:lift']);
  (cub as { part: string }).part = 'done';
  assert.deepEqual(wantMoments(cub).slice(-2), ['want:cub:beside', 'want:cub:done']);
  const bat = { row: { id: 'bat' }, def: FRUIT_BAT, s: { phase: 'calm' }, part: 'done' } as unknown as Parameters<typeof WantMoments>[0];
  assert.deepEqual(wantMoments(bat), ['want:bat:calm', 'want:bat:done']);
  assert.deepEqual(wantMoments({ ...bat, s: { phase: 'want' } } as never), [], 'nothing before it is calmed');
});

test("the engine: the cub calmed on the toy (3-80) publishes its moments as it walks; the bat (3-81) closes its lines and publishes calm and done", async () => {
  const { RealPlay, withFixtureConfig } = await import('./realPlay.ts');
  const { DIRECT_LEVELS } = await import('./direct/registry.ts');
  const { threadFixtureLevel } = await import('./threadFixtureStage.ts');
  const { CUB_ROW, WANT_CUB_TOY, WANT_BAT_TOY, BAT_ROW, cubToyLayout, batToyLayout } = await import('./direct/wantHarness.ts');
  type Eng = { moments: string[]; wants: { runs: Array<{ row: { id: string; hook?: { x0: number; x1: number; up: number } }; s: { phase: string; rounds: number; progress: number; acts: number; taught: boolean }; acts: number; part: string; def: { test: { rounds?: { normal: number } } } }> }; player: { x: number; y: number; vx: number; vy: number; grounded: boolean; hanging: boolean; climbing: boolean }; ropes: Array<{ id: number; x0: number; x1: number; y: number }>; ropeId: number; callbacks: { onGuide?: (...a: unknown[]) => void }; stop(): void };
  DIRECT_LEVELS[WANT_CUB_TOY] = { id: WANT_CUB_TOY, layouts: [{ normal: cubToyLayout('normal'), easy: cubToyLayout('easy') }] };
  DIRECT_LEVELS[WANT_BAT_TOY] = { id: WANT_BAT_TOY, layouts: [{ normal: batToyLayout('normal'), easy: batToyLayout('easy') }] };
  try {
    {
      const r = withFixtureConfig(threadFixtureLevel(WANT_CUB_TOY), () => new RealPlay(WANT_CUB_TOY, 1));
      const e = r.e as unknown as Eng;
      try {
        const run = e.wants.runs[0];
        // (its last round owed: he sits beside it, still, on the seat)
        run.s.taught = true;
        const need = run.def.test.rounds!.normal;
        run.s.rounds = need - 1;
        run.s.progress = (need - 1) / need;
        run.acts = run.s.acts + 1;
        r.stand((CUB_ROW.seat[0] + CUB_ROW.seat[1]) / 2, CUB_ROW.boughY);
        for (let i = 0; i < 30 * 12 && run.part !== 'lift'; i++) r.frame();
        const mine = e.moments.filter((m) => m.startsWith('want:cub:'));
        assert.deepEqual(mine, ['want:cub:calm', 'want:cub:lie', 'want:cub:collar', 'want:cub:go', 'want:cub:lift'], `the cub's moments: ${mine.join(', ')}`);
      } finally {
        e.stop();
      }
    }
    {
      const r = withFixtureConfig(threadFixtureLevel(WANT_BAT_TOY), () => new RealPlay(WANT_BAT_TOY, 1));
      const e = r.e as unknown as Eng;
      try {
        const sent: unknown[][] = [];
        const og = e.callbacks.onGuide;
        e.callbacks.onGuide = (...a: unknown[]) => { sent.push(a); og?.(...a); };
        // (hung on its hook, still, past its 2 s)
        const k = e.wants.runs[0].row.hook!;
        const rope = e.ropes.find((q) => q.x0 === k.x0 && q.x1 === k.x1)!;
        for (let i = 0; i < 30 * 3; i++) {
          Object.assign(e.player, { x: (k.x0 + k.x1) / 2, y: rope.y + 86, vx: 0, vy: 0, grounded: false, climbing: false, hanging: true });
          e.ropeId = rope.id;
          r.frame();
        }
        assert.equal(e.wants.runs[0].s.phase, 'calm', `the bat calmed (he at ${Math.round(e.player.x)}, ${Math.round(e.player.y)}; floor ${BAT_ROW.floor})`);
        assert.ok(sent.some((a) => (a[3] as { closes?: string } | undefined)?.closes === 'bat'), `its lines are closed: ${JSON.stringify(sent.map((a) => [a[0], a[3]]))}`);
        const mine = e.moments.filter((m) => m.startsWith('want:bat:'));
        assert.deepEqual(mine, ['want:bat:calm', 'want:bat:done']);
      } finally {
        e.stop();
      }
    }
  } finally {
    delete DIRECT_LEVELS[WANT_CUB_TOY];
    delete DIRECT_LEVELS[WANT_BAT_TOY];
  }
});

test("a laid line is about a want, or waits on a moment, only when its level says so (Say.about, Say.on), each checked; nothing from its beat", async () => {
  const { layDirect } = await import('./direct/lay.ts');
  const { batToyLayout } = await import('./direct/wantHarness.ts');
  const lay = (says: Array<Record<string, unknown>>) => {
    const L = batToyLayout('normal');
    L.beats[1].says = says as never;
    return (layDirect({ id: '3-81', name: 'toy', world: 3 } as never, L, 'normal') as unknown as { proto: { hints: Array<{ text: string; about?: readonly string[]; on?: string }> } }).proto.hints;
  };
  // (in the bat's beat, saying nothing of it: about nothing (job 4: inferred from the beat, 3-9's "Can we hurry?" closed with the salamander)
  assert.equal(lay([{ x: 900, text: 'Can we hurry?', story: 'Dot' }])[0].about, undefined, 'no inference from the beat');
  assert.deepEqual(lay([{ x: 900, text: "That bat's all on its own.", story: 'Dot', about: ['bat'] }])[0].about, ['bat']);
  assert.equal(lay([{ x: 300, text: "Look! It's copying you.", story: 'Dot', on: 'want:bat:calm' }])[0].on, 'want:bat:calm');
  assert.throws(() => lay([{ x: 900, text: 'x', story: 'Dot', about: ['cub'] }]), /about 'cub', no want of this level/);
  assert.throws(() => lay([{ x: 900, text: 'x', story: 'Dot', on: 'want:bat:lift' }]), /waits on 'want:bat:lift', no moment this level's wants publish/);
  assert.throws(() => lay([{ x: 900, text: 'x', story: 'Dot', on: 'want:cub:collar' }]), /no moment/);
});

test("the engine: a laid line that waits on a moment is not said before it, and is said once it is had (its x a floor)", async () => {
  const { RealPlay, withFixtureConfig } = await import('./realPlay.ts');
  const { DIRECT_LEVELS } = await import('./direct/registry.ts');
  const { threadFixtureLevel } = await import('./threadFixtureStage.ts');
  const { WANT_BAT_TOY, batToyLayout } = await import('./direct/wantHarness.ts');
  const L = batToyLayout('normal');
  L.beats[0].says = [{ x: 300, text: "ENG-CAM39 test: it's copying you.", story: 'Dot', on: 'want:bat:calm' } as never];
  DIRECT_LEVELS[WANT_BAT_TOY] = { id: WANT_BAT_TOY, layouts: [{ normal: L, easy: L }] };
  type Eng = { moments: string[]; wants: { runs: Array<{ row: { hook?: { x0: number; x1: number } }; s: { phase: string } }> }; player: Record<string, unknown>; ropes: Array<{ id: number; x0: number; x1: number; y: number }>; ropeId: number; callbacks: { onGuide?: (...a: unknown[]) => void }; stop(): void };
  try {
    const r = withFixtureConfig(threadFixtureLevel(WANT_BAT_TOY), () => new RealPlay(WANT_BAT_TOY, 1));
    const e = r.e as unknown as Eng;
    try {
      const said: string[] = [];
      const og = e.callbacks.onGuide;
      e.callbacks.onGuide = (...a: unknown[]) => { said.push(String(a[0])); og?.(...a); };
      const k = e.wants.runs[0].row.hook!;
      const rope = e.ropes.find((q) => q.x0 === k.x0 && q.x1 === k.x1)!;
      // (past its x, not yet calmed: not said)
      r.stand(600, 770);
      for (let i = 0; i < 30; i++) r.frame();
      assert.ok(!said.some((t) => t.startsWith('ENG-CAM39 test')), `not said before its moment: ${said.join(' | ')}`);
      for (let i = 0; i < 30 * 3; i++) {
        Object.assign(e.player, { x: (k.x0 + k.x1) / 2, y: rope.y + 86, vx: 0, vy: 0, grounded: false, climbing: false, hanging: true });
        e.ropeId = rope.id;
        r.frame();
      }
      assert.equal(e.wants.runs[0].s.phase, 'calm');
      for (let i = 0; i < 10; i++) r.frame();
      assert.ok(said.some((t) => t.startsWith('ENG-CAM39 test')), `said once had (${e.moments.join(', ')}): ${said.join(' | ')}`);
    } finally {
      e.stop();
    }
  } finally {
    delete DIRECT_LEVELS[WANT_BAT_TOY];
  }
});
