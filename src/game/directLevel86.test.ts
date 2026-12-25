/**
 * 8-6 "GLIDE BY MOONLIGHT" IN ITS PLACE (direct/level86.ts, direct/world8.ts; ENG-SWIM, 12-25), on the real engine: it is the laid flight and no longer a rolled stage, under its own sky, with the words the lead gave
 * it; and a phone that cuts him off in mid-flight brings him back to the last crown he had come to. The flight's own rules are swoop.test.ts's.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DOT_HINTS } from './finds.ts';
import { clearFlag, flagFor } from './flagResume.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import type { SwoopPiece } from './pieces/swoopPiece.ts';
import { asNativeApp, levelConfig, run, step } from './saveEngineHarness.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { person, PEOPLE } from '../../tools/inspect/swoopPeople.ts';

const ID = '8-6', DT = 1 / 30;
type Run = ReturnType<typeof run>;
const flight = (r: Run) => (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'swoop') as unknown as SwoopPiece;
/** an ordinary hand on the glass, till `until` says so (or 150 s) */
function fly(r: Run, until: (q: SwoopPiece) => boolean, seed = 3): SwoopPiece {
  const q = flight(r), hand = person(PEOPLE['an ordinary hand, 0.3 s'], seed); let held = false;
  for (let t = 0; t < 150 && !until(q); t += DT) { const h = q.part === 'flies' && hand(q, r.e.gameTime); if (h !== held) { held = h; if (h) q.thumb.down(1); else q.thumb.up(1); } step(r); }
  assert.ok(until(q), `crown ${q.crest}, ${q.part}`); return q;
}

test('8-6 is laid, on both settings the same flight, under its own night, with its own words', () => {
  const cfg = levelConfig(ID), l = DIRECT_LEVELS[ID];
  assert.ok(l && l.layouts[0].normal.beats[0].swoop && l.layouts[0].easy.beats[0].swoop);
  assert.equal(stageBackdropStem(ID), 'w8glide');
  assert.deepEqual([cfg.name, cfg.description], ['Glide by Moonlight', "Don't wake anybody."]);
  assert.equal(STAGE_LINES[ID], "Crossed a whole wood without touching the ground. Everyone was asleep. I landed as softly as I could. I know how I'd feel.");
  assert.equal(DOT_HINTS.w8_pocket, "Glide by Moonlight. My map! It's up the dead tree. Fall long, fly high.");
});

test('the phone cuts him off in mid-flight: the next start puts him on the last crown he had come to, without a word, and he flies on; on the last bed he still gives the leaf; at the foot of the wood he is at the foot', () => {
  asNativeApp(true); clearFlag();
  try {
    const a = run(ID, 1); a.e.isRunning = true; const p = flight(a); p.part = 'flies'; Object.assign(p.f, { mode: 'perch', x: p.crests[0].x, y: p.crests[0].y, stale: false, rested: true });
    fly(a, (q) => q.crest >= 9 && q.f.mode !== 'perch'); const was = flight(a).crest;
    assert.deepEqual(flagFor(ID)?.run.piece?.[0], was, 'the last crown is kept');
    // (killed here, no stop; he comes back)
    const b = run(ID, 1); b.e.start(); const q = flight(b), c = q.crests[was];
    assert.ok(q.part === 'flies' && q.crest === was && q.f.mode === 'perch' && q.f.x > c.x - c.flat[0] && q.f.x < c.x + c.flat[1], `crown ${q.crest} (${was}), ${q.part}, ${q.f.mode}`);
    assert.ok(!(b.e.floatingTexts as unknown[]).length && b.e.gameTime >= a.e.gameTime - 20, 'nothing is said, and the clock goes on');
    fly(b, (z) => z.crest === z.crests.length - 1);
    const d = run(ID, 1); d.e.start(); assert.equal(flight(d).crest, q.crests.length - 1); fly(d, (z) => z.part === 'lays'); fly(d, (z) => z.part === 'foot');
    const e = run(ID, 1); e.e.start(); const foot = flight(e).row.foot!; step(e, 5);
    assert.ok(flight(e).part === 'foot' && Math.abs(e.e.player.x - foot.x) < 60, `${flight(e).part}, x ${Math.round(e.e.player.x)} (${foot.x})`);
    for (const r of [a, b, d, e]) r.e.stop();
  } finally { asNativeApp(false); clearFlag(); }
});

test("Dot's little map hangs on the dead top: his as he lands there, kept at once, and nothing opens and nobody speaks till he is at the door", () => {
  const r = run(ID, 1), kept: string[] = [], shown: string[] = [], said: string[] = []; Object.assign(r.e.callbacks, { onFind: (id: string) => kept.push(id), onFindShow: (id: string) => shown.push(id), onGuide: (t: string) => said.push(t) }); r.e.isRunning = true;
  const q = flight(r), finds = (r.e.currentStage.collectibles as Array<{ type: string; findId?: string; x: number; y: number; collected?: boolean }>).filter((c) => c.type === 'find'), m = q.masts[0];
  assert.deepEqual(finds.map((c) => c.findId), ['w8_pocket']); assert.ok(Math.abs(finds[0].x - m.x) < 60 && m.y - finds[0].y > 20 && m.y - finds[0].y < 110, `the map ${Math.round(finds[0].x - m.x)}, ${Math.round(finds[0].y - m.y)} from where he stands`);
  q.part = 'flies'; q.crest = 11; Object.assign(q.f, { mode: 'glide', x: m.x - 50, y: m.y - 30, vx: 120, vy: 60, stale: false }); q.thumb.down(1); for (let i = 0; i < 20 && Number.isNaN(m.found); i++) step(r);
  assert.ok(!Number.isNaN(m.found) && finds[0].collected); assert.deepEqual(kept, ['w8_pocket']);
  // (he stands up there as long as he likes)
  q.thumb.up(1); for (let i = 0; i < 180; i++) step(r); assert.equal(q.f.mode, 'perch'); assert.deepEqual([shown, said], [[], []]);
  r.e.exitTotemReached = true; step(r, 3); assert.deepEqual(shown, ['w8_pocket']); r.e.stop();
});
