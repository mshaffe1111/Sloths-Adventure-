/**
 * World 5's fixes from QA's sideways gate (v198, 2026-10-26: "the Jen bot", 918 x 370 sideways, one thumb), items 2 to 9. Item 1, the
 * lips Pokey could not get up onto, is w5Lips.test.ts.
 */
import { awakeSpiders, GARDEN, w5Where } from './w5FindHarness.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RealPlay, levelConfig } from './realPlay.ts';
import { G, buildProtoStage, HAND_STAGES } from './protoStage.ts';
import { COCOON, W5_TEACH, type W5Extras } from './w5Kit.ts';
import { PAINTED } from './w5Look.ts';
import { cardScale } from './w5Play.ts';
import { engineGuideLine } from './dotLines.ts';
import { GuideQueue, readMs, type MoveId } from './dotGuide.ts';
import { midSceneAfter } from './midScene.ts';
import { GOAL_MIN_OPACITY } from '../components/hud/seeThrough.ts';
import { stompTest } from './fight.ts';
import type { Enemy } from './types.ts';

const w5Of = (sim: RealPlay) => (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5;
const touch = (sim: RealPlay) => {
  (sim.input as unknown as { source: string }).source = 'gesture';
  return sim;
};

// ───────────────────────────── 2. cocoons ─────────────────────────────

// ───────────────────────────── 3. spiders ─────────────────────────────

test('World 5\'s jumping spiders: a clean stomp beats one, and a jump over one, crouched or rushing, costs nothing', () => {
  // (the spider's kind cannot be stomped on its thread elsewhere; World 5's on the ground can: Dot says "or stomp it")
  const sp = { type: 'spider', x: 1000, y: G - 12, width: 34, height: 22, hitW: 60 } as Enemy;
  assert.equal(stompTest({ x: 1000, y: G - 4, vy: 300 }, G - 20, sp), null, 'a spider elsewhere');
  assert.deepEqual(stompTest({ x: 1000, y: G - 4, vy: 300 }, G - 20, { ...sp, stompable: true }), { kind: 'stomp', damage: 1 });
  let runs = 0, hits = 0, beaten = 0;
  for (const id of [GARDEN]) {
    const base = new RealPlay(id, 1);
    const spiders = (base.e.enemies as Enemy[]).filter((e) => e.type === 'spider');
    assert.ok(spiders.length > 0, `${id}: no spider to test`);
    assert.ok(spiders.every((e) => e.stompable), `${id}: every spider can be stomped`);
    for (const s0 of spiders.slice(0, 6)) {
      for (const off of [120, 200, 280]) {
        for (const k of [5, 8, 11]) {
          const r = touch(new RealPlay(id, 1));
          const e = r.e;
          e.loseLife = () => {};
          e.viewCssW = 918;
          e.viewCssH = 370;
          e.introT = 99;
          e.applyZoom();
          r.safe = false;
          r.stand(s0.x - off - 200, G);
          r.p.invincibleTimer = 0;
          let jumped = -1;
          for (let i = 0; i < 150; i++) {
            e.lives = 9;
            if (jumped < 0 && r.p.x >= s0.x - off) jumped = i;
            const j = jumped >= 0 ? i - jumped : -1;
            r.frame({ right: true, press: j === 0 || j === k, jump: j >= 0 && j < k + 8 });
            const sp2 = (e.enemies as Enemy[]).find((q) => q.id === s0.id)!;
            if (j > 10 && r.p.grounded && r.p.x > sp2.x + 80) break;
          }
          runs++;
          hits += e.statHeartsLost;
          if ((e.enemies as Enemy[]).find((q) => q.id === s0.id)!.defeated) beaten++;
        }
      }
    }
  }
  // (a double flick at a spider, taken anywhere from 120 to 280 px short of it: over it, or down on it, never a heart. v199: 22 of 54)
  assert.equal(hits, 0, `${hits} hearts in ${runs} runs`);
  assert.ok(beaten > 0, 'some came down on one and beat it');
});

// ───────────────────────────── 4. the crouch's warning ─────────────────────────────

/** a canvas that records the "!" it is asked to write (its font size, in world units) */
function bangs(): { ctx: CanvasRenderingContext2D; sizes: number[] } {
  const sizes: number[] = [];
  let font = '';
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(t, k) {
      if (k === 'fillText') return (s: string) => { if (s === '!') sizes.push(Number(/(\d+)px/.exec(font)?.[1] ?? 0)); };
      if (k in t) return t[k as string];
      return () => {};
    },
    set(t, k, v) {
      if (k === 'font') font = v as string;
      t[k as string] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, sizes };
}

test('a crouching spider\'s "!" is drawn over the light and the pop-up words, as large on a sideways screen as upright', () => {
  const at0 = w5Where('an awake spider', (q) => awakeSpiders(q).length > 0);
  const sim = new RealPlay(at0.id, at0.seed);
  sim.safe = false;
  const e = sim.e;
  const first = awakeSpiders(at0.st)[0].id;
  const sp = (e.enemies as Enemy[]).find((q) => q.id === first)!;
  sim.stand(sp.x - 420, G);
  for (let i = 0; i < 40 && (e.w5.gates as Map<number, { phase: string }>).get(sp.id)!.phase !== 'windup'; i++) sim.frame({ right: true });
  assert.equal((e.w5.gates as Map<number, { phase: string }>).get(sp.id)!.phase, 'windup');
  const at = (zoom: number) => {
    const b = bangs();
    e.w5.drawWarnings(b.ctx, sim.t, { x0: sp.x - 600, x1: sp.x + 600, zoom });
    return b.sizes[0] ?? 0;
  };
  // (sideways the view is zoomed out to show the run ahead: the "!" grows with it, so on the glass it is as big as upright)
  const up = at(0.87), side = at(0.5);
  assert.ok(up >= 18, `upright ${up}`);
  assert.ok(side * 0.5 >= up * 0.87 * 0.95, `sideways ${side} px at zoom 0.5 against ${up} at 0.87`);
  assert.equal(cardScale(0.5), Math.min(1.8, 0.87 / 0.5));
  // (and it is drawn after the pop-up words: engine.ts renders drawWarnings right after drawPopups in World 5)
  const src = fs.readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  const popups = src.indexOf('this.drawPopups(ctx);\n      // (and its warnings');
  assert.ok(popups > 0 && src.indexOf('this.w5.drawWarnings(', popups) > popups);
});

// ───────────────────────────── 5. the pouch scene ─────────────────────────────

test('the pouch\'s picture sequence follows 5-5 as every world\'s halfway scene follows its fifth stage (it went out of the level with the old 5-5: the lead, 12-22); World 4\'s comes after 4-D', () => {
  const o = { dotStageId: '4-D', newStages: true };
  for (const w of [1, 2, 3, 5, 6, 7, 8, 9, 10]) assert.equal(midSceneAfter({ id: `${w}-5`, worldIndex: w, miniIndex: 5 }, o), true, `world ${w}`);
  assert.equal(midSceneAfter({ id: '4-5', worldIndex: 4, miniIndex: 5 }, o), false);
  assert.equal(midSceneAfter({ id: '4-D', worldIndex: 4, miniIndex: 11 }, o), true);
  assert.equal(midSceneAfter({ id: '4-5', worldIndex: 4, miniIndex: 5 }, { ...o, newStages: false }), true);
  // (the app asks this, and nothing else, before the halfway scene)
  const app = fs.readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("midSceneAfter(lvl, { dotStageId: DOT_STAGE_ID, newStages: newStagesOn() })"));
  assert.equal((app.match(/setScreen\('world_mid'\)/g) ?? []).length, 1);
});

// ───────────────────────────── 6. the silk's words ─────────────────────────────

test('the silk he swings on (5-5\'s, since 5-4 is a direct level) is taught in silk words, and the let-go follows the grab at once, while he swings', () => {
  const l = engineGuideLine(W5_TEACH.silk, GARDEN, { dot: true })!;
  assert.ok(/silk/i.test(l.text) && !/vine/i.test(l.text), l.text);
  assert.ok(l.next && l.next.text.split(/\s+/).length <= 8, l.next?.text);
  // (urgent: no breath before it; QA v198 let go in the first sweet spot and the line came after)
  assert.equal(l.next!.kind, 'must');
  // the vine lesson ("Flick up into the vine to grab it") never comes at a silk line
  const sim = new RealPlay(GARDEN, 1);
  const first = sim.vines.filter((v) => v.silk).sort((a, b) => a.x - b.x)[0];
  const lessons: string[] = [];
  sim.e.callbacks.onLesson = (id: string) => lessons.push(id);
  delete sim.e.lessonTick;
  sim.stand(first.x - 300, G);
  for (let i = 0; i < 30 * 6; i++) sim.frame({ right: i < 20 });
  assert.ok(!lessons.includes('swing'), lessons.join(','));
});

// ───────────────────────────── 7. pulling free ─────────────────────────────

// ───────────────────────────── 8. the goal counter ─────────────────────────────

test('the new HUD\'s goal counter never fades past reading (over a log it stays at least 60% there)', () => {
  const css = fs.readFileSync(new URL('../components/hud/hud.css', import.meta.url), 'utf8');
  const m = /\.vh-goal\.vh-see:not\(\.hidden\)\s*\{\s*opacity:\s*([\d.]+)\s*!important/.exec(css);
  assert.ok(m, 'the counter has its own floor');
  assert.equal(Number(m![1]), GOAL_MIN_OPACITY);
  assert.ok(GOAL_MIN_OPACITY >= 0.6);
});
