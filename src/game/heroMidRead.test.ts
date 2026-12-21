/**
 * ENG-W4MID (the lead 12-20): the engine reads Pokey's middle as his x, never x + width / 2 (heroPoint.ts: heroSprite.ts draws him round
 * his x, and his feet are his y). Readers that took x + width / 2 read a point 22 px ahead of him:
 *   the breath watch (2-2's breathing rows were aimed and their arrivals noted from there: breathAim.ts),
 *   the HUD's pickup flight (heroScreenPoint), and the drum's doubling, the water sign's rattle, the water drawn over him in a zone, the
 *   camera's chase lead, the off-screen thing marks, the slide overlay and Meeca's thought-box keep-out (drawn or heard, not played).
 * The real engine on 2-2 (no new export: this file loads on a base without the change and is RED there by behaviour), and a source check
 * that no engine.ts reader adds his half-width to his x or his height to his feet, but for the three the lead put in the next engine job
 * (kick reach, heart-fall gap, tip band: they decide play on about 40 stages and move 1-1's tier calibration; ENG-W4MID REPORT).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { PHYS } from './physics.ts';

type Eng = {
  player: { x: number; y: number; width: number };
  platforms: Array<{ x: number; y: number; pad?: { by?: string; on?: string; bar?: unknown } }>;
  camera: { x: number; y: number };
  zoom: number;
  viewCssW: number;
  dotRun: unknown;
  checkpoint: { x: number; y: number };
  breathWatch: Array<{ mark: number; soonest: number }>;
  heroScreenPoint(): { x: number; y: number } | null;
  respawnAtCheckpoint(reason: string, take?: boolean, note?: boolean): void;
};

test("the HUD's pickup flight starts at his middle (his x), not 22 px ahead of it", () => {
  const e = new RealPlay('2-2', 1).e as unknown as Eng;
  e.viewCssW = 412;
  e.camera.x = 0;
  e.camera.y = 0;
  e.zoom = 1;
  e.dotRun = null;
  const at = e.heroScreenPoint();
  assert.ok(at);
  assert.equal(at.x, e.player.x);
});

test("2-2's breathing rows are aimed from his middle: each row's soonest is its mark less his x, at his top run speed", () => {
  const e = new RealPlay('2-2', 1).e as unknown as Eng;
  const rows = e.platforms.filter((q) => q.pad?.by === 'beat' && q.pad.on !== 'bites' && !q.pad.bar).sort((a, b) => a.x - b.x);
  assert.ok(rows.length, '2-2 has breathing rows');
  e.checkpoint = { x: rows[0].x - 300, y: rows[0].y };
  e.respawnAtCheckpoint('pit', false, false);
  assert.ok(e.breathWatch.length, 'rows ahead are watched');
  for (const w of e.breathWatch) assert.ok(Math.abs(w.soonest - Math.max(0, w.mark - e.player.x) / PHYS.maxRun) < 1e-9, `row at mark ${w.mark}: soonest ${w.soonest} from his x ${e.player.x}`);
});

test('no engine.ts reader adds half his width to his x or his height to his feet (ENG-MIDPLAY moved the last four: the kick reach, the heart-fall gap, the tip band and the chase lead)', () => {
  const lines = fs.readFileSync(new URL('./engine.ts', import.meta.url), 'utf8').split('\n');
  const known = new Map<string, number>([
  ]);
  const read = /\b(this\.player|p)\.x \+ (this\.player|p)\.width\b(?!\s*\*)|\b(this\.player|p)\.y \+ (this\.player|p)\.height\b(?!\s*\*)/;
  const found: string[] = [];
  lines.forEach((l, i) => {
    const m = l.match(read);
    if (!m) return;
    if (!l.includes('this.player.')) {
      // (a `p` is him only where the method set p = this.player)
      let j = i;
      while (j > 0 && !/^\s*(const|let) p = /.test(lines[j]) && !/^  (private |public |protected )?[a-zA-Z]+\(/.test(lines[j])) j--;
      if (!/(const|let) p = this\.player\b/.test(lines[j])) return;
    }
    const t = l.trim();
    const left = known.get(t);
    if (left) known.set(t, left - 1);
    else found.push(`engine.ts:${i + 1} ${t.slice(0, 120)}`);
  });
  assert.deepEqual(found, [], 'his middle is his x (heroPoint.ts heroMid), his feet his y (heroFeet)');
});

test("the page's readers of him (GuideView px, pw) read his middle as px; the ONE deliberate exception, the danger watch, is listed by name", () => {
  // heroPoint.ts viewMid / viewLeft / viewRight are his points from the page's view; a reader that adds half his width to px reads a
  // point 22 px right of his middle. The danger watch does so ON PURPOSE (the lead's ruling B, 12-21: dotGuideWatch.ts dangerFrom; its
  // reach is a design question of its own). The list must match the code both ways: a new such read fails, and so does this entry
  // once the watch is moved (then the ruling, midPlay.test.ts and this list change together).
  const dir = new URL('./', import.meta.url);
  const known = new Map<string, number>([
    ['dotGuideWatch.ts export const dangerFrom = (v: Pick<GuideView, \'px\' | \'pw\'>): number => v.px + v.pw / 2;', 1], // ruling B, deliberate
  ]);
  const read = /\b([a-z]\w*)\.px \+ \1\.pw\b/;
  const found: string[] = [];
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts') && n !== 'heroPoint.ts').sort()) {
    fs.readFileSync(new URL(f, dir), 'utf8').split('\n').forEach((l, i) => {
      const t = l.trim();
      if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*') || !read.test(t)) return;
      const key = `${f} ${t}`;
      const left = known.get(key);
      if (left) known.set(key, left - 1);
      else found.push(`${f}:${i + 1} ${t.slice(0, 120)}`);
    });
  }
  assert.deepEqual(found, [], 'read his middle through heroPoint.ts viewMid (or his edges through viewLeft / viewRight)');
  assert.deepEqual([...known].filter(([, n]) => n !== 0).map(([k]) => k), [], 'a listed exception is gone from the code: change the ruling, midPlay.test.ts and this list together');
});
