/**
 * GENERAL IRON-CLAW TELLS HOW (ENG-W5G, 12-31): only a jump reaches most of his rings, and nothing said so; one who punched from the ground was told "HIT THE GLOW" 239 times in 204 s, two times in three
 * while nothing glowed. And on Easy his rings closed as soon as on Normal, which cost a child twice the lives. Played on the real engine, as the draw check's hands play him.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_POKEY_LINE } from '../components/BossCards.tsx';
import { AIM, EASY_OPEN_MUL, aimWords, weakOpen, weakRect, type BossDef } from './bossAI.ts';
import { bossDefFor } from './bossDefs.ts';
import { BossPlay, type Pad } from './bossPlay.ts';
import { MOVES } from './fight.ts';
import type { BossEntity } from './types.ts';

interface Said { t: number; text: string; color: string; life: number; open: boolean; gap: number }
/** one who goes up to him and punches from the ground, for so long; what was said over the blows, and how many blows met his hide */
function puncher(easy: boolean, secs: number, seed = 1) {
  const was = Math.random; let s = 7919 * seed; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  try {
    const f = new BossPlay('10-10', easy, { w: 390, h: 844 }), e = f.e, said: Said[] = [], add = e.addFloatingText.bind(e), spark = e.spawnSparkBurst; let blows = 0, tap = -9;
    e.spawnSparkBurst = (...a: unknown[]) => { blows++; return spark(...a); };
    e.addFloatingText = (text: string, x: number, y: number, color: string, life = 0.8) => { const g = f.spot; said.push({ t: f.t, text, color, life, open: f.open, gap: g ? f.p.y - (g.y + g.h) : 0 }); add(text, x, y, color, life); };
    f.skipEntrance(); const bar = f.boss.hp;
    for (let i = 0; i < secs * 30; i++) {
      f.p.hp = f.p.maxHp; const d = Math.sign(f.boss.x - f.p.x), far = Math.abs(f.boss.x - f.p.x), pad: Pad = {};
      if (far > 95 || (f.p.facing !== d && far > 12)) pad[d > 0 ? 'right' : 'left'] = true; else if (f.t - tap > 0.34) { tap = f.t; pad.punch = true; }
      f.frame(pad);
    }
    return { said, aim: said.filter((q) => /GLOW/.test(q.text)), blows, lost: bar - f.boss.hp, openings: f.openings };
  } finally { Math.random = was; }
}
const plays = [1, 2, 3].map((n) => puncher(false, 60, n));

test('who only punches from the ground is told to jump, before the second ring is gone', () => {
  for (const q of plays) { const j = q.aim.find((w) => w.text === 'JUMP AT THE GLOW!'); assert.ok(j, JSON.stringify(q.aim.slice(0, 3))); assert.ok(j.t <= q.openings[1].t0 + q.openings[1].dur, `told at ${j.t}, the second ring is gone at ${q.openings[1].t0 + q.openings[1].dur}`); }
});
test('the words say what is so: at the glow only while it glows, to jump only where a fist does not reach, to wait only while there is none', () => {
  for (const q of plays) for (const w of q.aim) assert.equal(w.text, !w.open ? 'WAIT FOR THE GLOW!' : w.gap > AIM.reach ? 'JUMP AT THE GLOW!' : 'HIT THE GLOW!', JSON.stringify(w));
  assert.equal(AIM.reach, -MOVES.hook.from.y, 'the hook\'s top is how high a fist reaches');
  const def = bossDefFor(10), b = (move: string) => ({ x: 900, facing: -1, ai: { state: 'rec', move, air: 0 } }) as unknown as BossEntity;
  for (const move of Object.keys(def.weakByMove!)) assert.equal(aimWords(weakRect(b(move), def, 560)!, 560), move === 'groundPound' ? 'HIT THE GLOW!' : 'JUMP AT THE GLOW!', move);
});
test('the first at once; the same words not again for 4 s; every blow still sparks; gold, and long enough to read', () => {
  for (const q of plays) {
    assert.ok(q.blows > q.aim.length * 3, `${q.blows} blows, ${q.aim.length} said`); const last = new Map<string, number>();
    for (const w of q.aim) { assert.ok(w.t - (last.get(w.text) ?? -99) >= AIM.every, `${w.text} at ${last.get(w.text)} and ${w.t}`); last.set(w.text, w.t); assert.equal(w.color, '#fde047'); assert.ok(w.life >= 2); }
  }
});
test('"wait" goes the moment there is a ring, and two of his words never stand at once', () => {
  const f = new BossPlay('10-10'), e = f.e; f.skipEntrance(); let waits = 0, tap = -9;
  for (let i = 0; i < 40 * 30; i++) {
    f.p.hp = f.p.maxHp; const d = Math.sign(f.boss.x - f.p.x), far = Math.abs(f.boss.x - f.p.x), pad: Pad = {};
    if (far > 95 || (f.p.facing !== d && far > 12)) pad[d > 0 ? 'right' : 'left'] = true; else if (f.t - tap > 0.34) { tap = f.t; pad.punch = true; }
    f.frame(pad); const up = (e.floatingTexts as Array<{ text: string; life: number }>).filter((w) => /GLOW/.test(w.text) && w.life > 0); assert.ok(up.length <= 1, up.map((w) => w.text).join(' and '));
    if (up[0]?.text.startsWith('WAIT')) { waits++; assert.ok(!f.open, 'told to wait while it glows'); }
  }
  assert.ok(waits > 0);
});
test('his card says it takes a jump', () => { assert.match(BOSS_POKEY_LINE[10], /\bjump\b/i); });
test('on Easy each of his rings is a quarter longer, and told; on Normal as long as it was, and nothing more is said', () => {
  const easy = [1, 2, 3].map((n) => puncher(true, 60, n)), def: BossDef = bossDefFor(10); let seen = 0;
  const check = (q: ReturnType<typeof puncher>, mul: number) => { for (const o of q.openings) if (!o.cut && o.state === 'rec') { seen++; const want = def.moves[o.move].rec * mul; assert.ok(Math.abs(o.dur - want) <= 0.1, `${o.move}: ${o.dur.toFixed(2)} s, and it should be ${want.toFixed(2)}`); } };
  for (const q of easy) { check(q, EASY_OPEN_MUL); assert.ok(q.said.some((w) => w.text === 'NOW!')); }
  for (const q of plays) { check(q, 1); assert.ok(!q.said.some((w) => w.text === 'NOW!')); }
  assert.ok(seen > 40, `${seen} rings`); assert.ok(!def.openCue && weakOpen({ ai: { state: 'rec', move: 'warCry' } } as BossEntity, def));
});
