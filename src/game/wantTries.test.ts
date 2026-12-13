/**
 * THE WANTS' WRONG TRIES, REAL (ENG-BAT job 4b; the lead's ruling 12-12): DIRECT-39's want-lines trace on Normal found the pangolin mum's
 * point and the blind salamander's point NEVER said: no real try reached their wants (WantState.wrong stayed 0). The mum is the pup's kept
 * trader, so every tap by her was the kit's (a trade asked with empty hands), never a punch; nothing reported a landing on her body; the
 * salamander is a led one (lead.ts) with no cast body and no block, so a punch that connected, or a landing on it, reached nothing.
 * Now: a tap her trader takes with NOTHING to give (puzzlePlay.ts askedEmpty) is her 'punch'; a blow on a led one is its 'punch'; coming
 * down onto either is a 'stomp' (engine.ts). Walking into her never counts (her kind no longer names 'touch'): it is how he brings her the
 * pup. On each toy, on Normal (and Easy), the setting's dotAfter real tries: Dot points, her point line laid (the level's own words, two
 * made-up lines here) and let up by her queue on Tips and Help.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { PANGOLIN_ROW, PANGOLIN_TOY, pangolinToyLayout } from './direct/pangolinHarness.ts';
import { SALAMANDER_ROW, SALAMANDER_TOY, salamanderToyLayout } from './direct/salamanderHarness.ts';
import { WANT_KINDS } from './wants/kinds.ts';
import { KIT } from './puzzleKit.ts';

type Run = { row: { id: string; say?: { point?: string } }; s: { wrong: number; pointed: boolean; phase: string } };
type E = {
  wants: { runs: Run[] }; enemies: Array<{ x: number; kitWant?: string }>; leads: Array<{ l: { x: number; y: number } }>;
  player: { x: number; y: number; vx: number; vy: number; grounded: boolean; facing: number };
  kit: { heldThing(): { variant: string } | null; traded(id: string): boolean };
  stop(): void;
};
type Setting = 'normal' | 'easy';
const POINT = 'Toy point line.';

function play(id: string, lay: (s: Setting) => unknown, setting: Setting) {
  setDifficulty(setting);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] } as never;
  const r = withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1));
  const e = r.e as unknown as E;
  const run = e.wants.runs[0];
  run.row.say = { point: POINT };
  const n = (k: number, pad = {}) => { for (let i = 0; i < k; i++) r.frame(pad); };
  return { r, e, run, n, done() { e.stop(); delete DIRECT_LEVELS[id]; setDifficulty('normal'); } };
}

/** Dot pointed, and her point line was said as the level's own laid line by Dot, let up on Tips and Help */
function pointedAndSaid(r: RealPlay, run: Run, what: string) {
  assert.equal(run.s.pointed, true, `${what}: Dot points (wrong tries ${run.s.wrong})`);
  const line = r.said.find((l) => l.text === POINT);
  assert.ok(line, `${what}: her point line was said`);
  assert.equal(line!.o?.laid, true, `${what}: laid`);
  assert.equal(line!.o?.who, 'Dot', `${what}: by Dot`);
  for (const help of ['reminders', 'teach'] as const) assert.ok(r.shows(line!, help), `${what}: shows on ${help}`);
}

for (const setting of ['normal', 'easy'] as const) {
  const need = (kind: string) => WANT_KINDS[kind].dotAfter[setting];

  test(`3-79 ${setting}: ${need('pangolinMum')} taps by the mum with empty hands are her wrong tries: Dot points, her line said`, () => {
    const { r, e, run, n, done } = play(PANGOLIN_TOY, pangolinToyLayout as never, setting);
    try {
      const mum = e.enemies.find((q) => q.kitWant === run.row.id)!;
      for (let k = 0; k < need('pangolinMum'); k++) {
        // (stood beside her, facing her, hands empty: a tap)
        n(2);
        r.stand(mum.x - 30, PANGOLIN_ROW.floor);
        e.player.facing = 1;
        r.frame({ punch: true });
        n(40);
      }
      assert.equal(e.kit.heldThing(), null);
      assert.equal(run.s.wrong, need('pangolinMum'), 'each tap one wrong try');
      pointedAndSaid(r, run, `3-79 ${setting}`);
    } finally {
      done();
    }
  });

  test(`3-79 ${setting}: coming down onto her is her wrong try 'stomp'`, () => {
    const { r, e, run, n, done } = play(PANGOLIN_TOY, pangolinToyLayout as never, setting);
    try {
      const mum = e.enemies.find((q) => q.kitWant === run.row.id)!;
      r.fly(mum.x, PANGOLIN_ROW.floor - 120, 0, 300);
      n(30);
      assert.equal(run.s.wrong, 1, 'a landing on her: one wrong try');
    } finally {
      done();
    }
  });

  test(`3-79 ${setting}: walking into her again and again, and bringing her the pup, never count (GREEN)`, () => {
    const { r, e, run, n, done } = play(PANGOLIN_TOY, pangolinToyLayout as never, setting);
    try {
      const mum = e.enemies.find((q) => q.kitWant === run.row.id)!;
      for (let k = 0; k < 4; k++) {
        r.stand(mum.x - 120, PANGOLIN_ROW.floor);
        n(3);
        n(45, { right: true });
        n(20);
      }
      assert.equal(run.s.wrong, 0, 'walking into her is no wrong try');
      // (the pup from the bank down to her, given by a tap: the right try)
      const p = e.player;
      for (let i = 0; i < 30 * 30 && !(p.grounded && p.y === PANGOLIN_ROW.bank.y && p.x >= PANGOLIN_ROW.pup - 10); i++) {
        r.frame(p.x > PANGOLIN_ROW.bank.x - 60 && p.x < PANGOLIN_ROW.bank.x && p.grounded ? { right: true, press: true, jump: true } : { right: true, jump: !p.grounded });
      }
      n(15);
      r.frame({ punch: true });
      n(10);
      assert.equal(e.kit.heldThing()?.variant, 'pup', 'picked up');
      for (let i = 0; i < 30 * 30 && Math.abs(p.x - mum.x) > KIT.tradeReach - 30; i++) r.frame(p.x > mum.x ? { left: true } : { right: true });
      n(10);
      r.frame({ punch: true });
      n(10);
      assert.ok(e.kit.traded(run.row.id), 'given');
      n(30);
      assert.equal(run.s.wrong, 0, 'bringing her the pup is no wrong try');
      assert.equal(run.s.pointed, false);
    } finally {
      done();
    }
  });

  test(`3-78 ${setting}: ${need('blindSalamander')} punches on the salamander are its wrong tries: Dot points, its line said; a landing on it is one too`, () => {
    const { r, e, run, n, done } = play(SALAMANDER_TOY, salamanderToyLayout as never, setting);
    try {
      const l = e.leads[0].l;
      for (let k = 0; k < need('blindSalamander'); k++) {
        n(2);
        r.stand(l.x - 40, SALAMANDER_ROW.floor);
        e.player.facing = 1;
        r.frame({ punch: true });
        n(40);
      }
      assert.equal(run.s.wrong, need('blindSalamander'), 'each punch one wrong try');
      pointedAndSaid(r, run, `3-78 ${setting}`);
      r.fly(l.x, SALAMANDER_ROW.floor - 120, 0, 300);
      n(30);
      assert.equal(run.s.wrong, need('blindSalamander') + 1, 'a landing on it: one more');
    } finally {
      done();
    }
  });
}
