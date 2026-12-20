/**
 * DOT CAUGHT in the REAL engine (ENG-45A piece 5; w4Kit.ts DotKnot.snag; the toy direct/netCaughtHarness.ts, 4-54), both settings:
 * he waits on the spot, she flies to the high knot and is CAUGHT in its old netting (not freed); she stays caught however long he stays
 * away, and nothing hurts either of them; he climbs to her and keeps still beside her: Pokey "Hold still.", Dot "I AM holding still.
 * This is me holding still." (the lead's lines, once, in that order); she is out, the knot gives, the net unrolls. Easy: sooner.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { NET_CAUGHT_ROW as T, NET_CAUGHT_TOY, netCaughtToyLayout } from './direct/netCaughtHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CAUGHT_LINES } from './w4Play.ts';
import { DOT_HELP, DOT_HELP_EASY, caughtAt, type DotKnot } from './w4Kit.ts';
import type { Net } from './net.ts';
import { FADE_K, GuideQueue } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';
import { dotHelp, movesDone, seenSkills } from './dotGuideHelp.ts';
import { DotSay } from './dotSay.ts';

type S = 'normal' | 'easy';
const play = <R,>(s: S, fn: (r: RealPlay) => R): R => {
  setDifficulty(s);
  DIRECT_LEVELS[NET_CAUGHT_TOY] = { id: NET_CAUGHT_TOY, layouts: [{ normal: netCaughtToyLayout('normal'), easy: netCaughtToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(NET_CAUGHT_TOY), () => fn(new RealPlay(NET_CAUGHT_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[NET_CAUGHT_TOY];
    setDifficulty('normal');
  }
};
type W4 = { knots: Array<{ phase: string; t: number }>; w4: { knots: DotKnot[] } };
const w4 = (r: RealPlay) => (r.e as unknown as { w4: W4 }).w4;
const knot = (r: RealPlay) => w4(r).knots[0];
const net2 = (r: RealPlay) => (r.e as unknown as { nets: Net[] }).nets.find((n) => n.id === 2)!;

for (const s of ['normal', 'easy'] as const) {
  const T2 = s === 'easy' ? DOT_HELP_EASY : DOT_HELP;
  test(`${s}: picking the high knot she is caught; she stays caught while he is away; he climbs to her, keeps still, and she is out`, (t) => {
    play(s, (r) => {
      r.safe = false;
      const hp = r.p.hp;
      r.stand((T.spot.x0 + T.spot.x1) / 2, T.floor);
      let i = 0;
      for (; i < 30 * 8 && knot(r).phase !== 'caught' && knot(r).phase !== 'free'; i++) r.frame({});
      assert.equal(knot(r).phase, 'caught', 'caught in the old netting, not freed');
      // away from her (on the ground) she stays caught, however long
      for (let j = 0; j < 30 * 6; j++) r.frame({});
      assert.equal(knot(r).phase, 'caught', 'still caught while he is away');
      // (the guide shows no second Dot by him while she is caught out there: GuideView.dotOut)
      const v = {} as { dotOut?: boolean };
      (r.e as unknown as { guideView(o: object): void }).guideView(v);
      assert.equal(v.dotOut, true, 'the guide knows Dot is out at the knot');
      assert.equal(net2(r).off, true, 'and the knot holds');
      // up the net to her
      const d = caughtAt(w4(r).w4.knots[0]);
      let k = 0;
      for (; k < 30 * 10 && !(r.p.netId === 1 && Math.hypot(r.p.x - d.x, r.p.y - 45 - d.y) < 60); k++) {
        const pad = { up: r.p.y - 45 > d.y + 10 || r.p.netId === undefined, right: r.p.x < d.x - 8, left: r.p.x > d.x + 8 };
        r.frame(pad);
      }
      assert.equal(r.p.netId, 1, 'on the net beside her');
      let m = 0;
      for (; m < 30 * 4 && knot(r).phase !== 'free'; m++) r.frame({});
      t.diagnostic(`${s}: caught after ${(i / 30).toFixed(1)} s; climbed to her in ${(k / 30).toFixed(1)} s; out after ${(m / 30).toFixed(2)} s of keeping still (free ${T2.free} s)`);
      assert.equal(knot(r).phase, 'free', 'she is out');
      assert.ok(m / 30 >= T2.free - 0.05 && m / 30 <= T2.free + 0.4, `after about ${T2.free} s still beside her (${(m / 30).toFixed(2)})`);
      assert.equal(net2(r).off, false, 'the net unrolls');
      // the lines, once each, Pokey's first
      const pi = r.said.findIndex((l) => l.text === CAUGHT_LINES.pokey);
      const di = r.said.findIndex((l) => l.text === CAUGHT_LINES.dot);
      assert.ok(pi >= 0 && di > pi, `Pokey then Dot: ${JSON.stringify(r.said.map((l) => l.text))}`);
      assert.equal((r.said[pi].o as { who?: string } | undefined)?.who, 'Pokey', 'Pokey says his');
      assert.equal(r.said.filter((l) => l.text === CAUGHT_LINES.dot).length, 1, 'once');
      assert.equal(r.p.hp, hp, 'nothing hurt him');
    });
  });

  test(`${s}: beside her but moving, she is not freed (only keeping still frees her)`, () => {
    play(s, (r) => {
      r.stand((T.spot.x0 + T.spot.x1) / 2, T.floor);
      for (let i = 0; i < 30 * 8 && knot(r).phase !== 'caught'; i++) r.frame({});
      const d = caughtAt(w4(r).w4.knots[0]);
      for (let k = 0; k < 30 * 10 && !(r.p.netId === 1 && Math.hypot(r.p.x - d.x, r.p.y - 45 - d.y) < 50); k++) r.frame({ up: r.p.y - 45 > d.y + 10 || r.p.netId === undefined, right: r.p.x < d.x - 8, left: r.p.x > d.x + 8 });
      for (let j = 0; j < 30 * 4; j++) r.frame(j % 4 < 2 ? { left: true } : { right: true });
      assert.equal(knot(r).phase, 'caught');
    });
  });
}

import { layDirect } from './direct/lay.ts';

test('a laid line can wait on the snag MOMENT (knot:<id>:caught): said as she is caught, never before; an unknown moment is a lay error', () => {
  const lay = (s: 'normal' | 'easy') => {
    const L = netCaughtToyLayout(s);
    L.beats[0].knots = L.beats[0].knots!.map((k) => ({ ...k, id: 'snag' }));
    L.beats[0].says = [{ x: 0, text: 'LAID CAUGHT LINE', on: 'knot:snag:caught' }, { x: 0, text: 'LAID FREE LINE', on: 'knot:snag:free' }];
    return L;
  };
  setDifficulty('normal');
  DIRECT_LEVELS[NET_CAUGHT_TOY] = { id: NET_CAUGHT_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(NET_CAUGHT_TOY), () => {
      const r = new RealPlay(NET_CAUGHT_TOY, 1);
      r.stand((T.spot.x0 + T.spot.x1) / 2, T.floor);
      let caughtAt = -1, saidAt = -1;
      for (let i = 0; i < 30 * 8; i++) {
        r.frame({});
        if (caughtAt < 0 && knot(r).phase === 'caught') caughtAt = i;
        if (saidAt < 0 && r.said.some((l) => l.text === 'LAID CAUGHT LINE')) saidAt = i;
      }
      assert.ok(caughtAt > 0, 'she was caught');
      assert.ok(saidAt >= caughtAt && saidAt <= caughtAt + 3, `the laid line came as she was caught (caught ${caughtAt}, said ${saidAt})`);
      assert.ok(!r.said.some((l) => l.text === 'LAID FREE LINE'), 'the free line waits for her to be free');
    });
  } finally {
    delete DIRECT_LEVELS[NET_CAUGHT_TOY];
  }
  const bad = lay('normal');
  bad.beats[0].says = [{ x: 0, text: 'X', on: 'knot:nope:caught' }];
  assert.throws(() => layDirect(threadFixtureLevel(NET_CAUGHT_TOY), bad, 'normal'), /no moment/);
});

/**
 * THE CAUGHT LINES ARE SAID AFTER A LONG CARD, NEVER DROPPED (ENG-45B job c; DIRECT-45 on 4-5 Easy, the lead 12-17). They went out as a
 * race's end (Pokey's: story, 9 s wait) and plain information (Dot's: 9 s), so behind a card held over 9 s as he reached her (the kit's
 * chime card on Easy) both expired unsaid. They are 4-5's story: now said as story lines the stage lays (60 s), after whatever card is up,
 * once, in order. The REAL engine on the caught toy (4-54) and the REAL queue as the phone runs it (GuideQueue readDone, FADE_K, DotSay on
 * the setting's default help); the engine's lines go through dotLines.ts engineGuideLine with the options it handed over, as DotGuide.tsx
 * passes them. The card in the way: a line held 20 s (ms), said as he sets off up the net to her.
 */
const LONG = { text: 'Toy card: held up while he climbs to her.', ms: 20000 };
for (const s of ['normal', 'easy'] as const) {
  test(`${s}: a card held over 9 s as he reaches her: Pokey's and Dot's caught lines are both said after it, once each, his first`, () => {
    play(s, (r) => {
      const q = new GuideQueue(true);
      q.fadeK = FADE_K;
      q.readDone = true;
      const dot = new DotSay(q, dotHelp(), seenSkills(), movesDone(), true);
      // (each showing kept: a card cut by the level's line comes back once, ENG-MUST (3), so its first showing and its return are read apart)
      const seen = new Map<string, { asked: number; shown: number | null; ended: number | null; n: number; starts: number[]; ends: Array<{ t: number; why: string }> }>();
      let now = 0, read = 0;
      const say = (text: string, ms: number, o: Record<string, unknown> = {}) => {
        const l = engineGuideLine(text, NET_CAUGHT_TOY, { dot: true, ms, ...o });
        if (!l) return;
        seen.set(l.text, { asked: now, shown: null, ended: null, n: 0, starts: [], ends: [] });
        dot.say(l, now);
      };
      const step = (pad: Parameters<RealPlay['frame']>[0] = {}) => {
        r.frame(pad);
        now += 1000 / 30;
        for (; read < r.said.length; read++) {
          const l = r.said[read] as { text: string; s?: number; o?: Record<string, unknown> };
          say(l.text, (l.s ?? 3) * 1000, l.o ?? {});
        }
        q.tick(now, { danger: false, hold: false, moveCount: () => 0 } as never);
        dot.keep(now);
        for (const ev of q.drain()) {
          const rec = seen.get(ev.show.line.text);
          if (!rec) continue;
          if (ev.type === 'start') { rec.shown ??= now; rec.n++; rec.starts.push(now); } else { rec.ended = now; rec.ends.push({ t: now, why: ev.why }); }
        }
      };
      r.stand((T.spot.x0 + T.spot.x1) / 2, T.floor);
      for (let i = 0; i < 30 * 8 && knot(r).phase !== 'caught'; i++) step();
      assert.equal(knot(r).phase, 'caught', 'caught');
      // (then the knot's own card has had its time: he sets off with nothing up)
      for (let i = 0; i < 30 * 4 || (q.cur && i < 30 * 30); i++) step();
      assert.equal(q.cur, null, 'nothing up as he sets off');
      // (the long card, said as he sets off to her: up when he gets there. One of the game's own story asides, as DotGuide.tsx makes them
      //  (tools/engine/storySeen.ts `aside`): shown on every help setting)
      seen.set(LONG.text, { asked: now, shown: null, ended: null, n: 0, starts: [], ends: [] });
      dot.say({ key: 'story:aside', text: LONG.text, kind: 'story', who: 'Dot', source: 'story', waitMs: 60000, ms: LONG.ms } as never, now);
      // (Tips lets only so many cards start in 30 s, dotGuide.ts BUSY_WINDOW_MS: it comes up when that allows)
      for (let i = 0; i < 30 * 35 && seen.get(LONG.text)!.shown === null; i++) step();
      assert.ok(seen.get(LONG.text)!.shown !== null, 'the long card is up');
      const d = caughtAt(w4(r).w4.knots[0]);
      for (let k = 0; k < 30 * 10 && !(r.p.netId === 1 && Math.hypot(r.p.x - d.x, r.p.y - 45 - d.y) < 60); k++) {
        step({ up: r.p.y - 45 > d.y + 10 || r.p.netId === undefined, right: r.p.x < d.x - 8, left: r.p.x > d.x + 8 });
      }
      for (let m = 0; m < 30 * 40; m++) step();
      const card = seen.get(LONG.text)!, pk = seen.get(CAUGHT_LINES.pokey), dt = seen.get(CAUGHT_LINES.dot);
      assert.ok(pk && dt, `the engine said both (${JSON.stringify(r.said.map((l) => l.text))})`);
      // (the case: the card was up when they were said, and its own time would keep it up over 9 s after: on e989a850b it did, and both
      //  were dropped. Now, as the level's own lines, they come in over the card's FIRST showing (the queue's rule for the level's own
      //  lines over a story aside: when, is the queue's, so not pinned here), his first, Dot's after, each once; and the story card cut
      //  short comes back once, in full, after them (ENG-MUST (3), the lead 12-15 6:07 PM). The lead's ruling B (a), REL-45 12-19 11:53 AM)
      const firstEnd = card.ends[0];
      assert.ok(card.shown !== null && card.shown <= pk!.asked && (firstEnd === undefined || firstEnd.t >= pk!.asked), 'the long card was up when his line was said');
      assert.ok(card.shown! + LONG.ms - pk!.asked > 9000, `its own time ran ${Math.round(card.shown! + LONG.ms - pk!.asked)} ms past his line, over 9 s`);
      assert.ok(pk!.shown !== null, "Pokey's 'Hold still.' was never said: dropped behind the card");
      assert.ok(dt!.shown !== null, "Dot's 'I AM holding still...' was never said: dropped behind the card");
      assert.ok(firstEnd !== undefined && pk!.shown! >= firstEnd.t && dt!.shown! > pk!.shown!, `not over the card's first showing: his line once it ended (${JSON.stringify(firstEnd)}, his at ${pk!.shown}), his first`);
      assert.deepEqual([pk!.n, dt!.n], [1, 1], 'once each');
      // (the card: cut by his line, it comes back once after both, read in full: never cut again)
      assert.equal(card.n, firstEnd.why === 'cut' ? 2 : 1, `the card: ${JSON.stringify({ starts: card.starts, ends: card.ends })}`);
      if (card.n === 2) {
        assert.ok(card.starts[1] >= dt!.ended! && dt!.ended !== null, `the card came back after both lines (${card.starts[1]}, Dot's ended ${dt!.ended})`);
        assert.ok(card.ends.length === 2 && card.ends[1].why !== 'cut', `the card's return read in full, not cut (${JSON.stringify(card.ends[1])})`);
      }
    });
  });
}
