/**
 * A LEVEL OF WORLDS 3 AND 4 WITHOUT THE PUZZLE KIT'S SHEET NEVER ASKS FOR IT, WHATEVER HAPPENS IN IT (DIRECT-63, 12-25; the lead: "no piece of it is ever asked for while those three events are set off by hand").
 * The real engine, no screen: its rooms drawn as it draws them, all along the level, he empty-handed; then the three things that only happen in play: a pebble taken up, carried, thrown and set down, and a vine that struck at its noise (3-5),
 * the fruit of every animal that wants something, whole and squashed (3-9's), and every parade let run (its beetle). The one question is whether the sheet's file was asked for: asking whether it is in asks for it.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';

const asked: string[] = [], g = globalThis as Record<string, unknown>;
g.Image = class { decoding = ''; private u = ''; set src(v: string) { this.u = v; if (v) asked.push(v); } get src() { return this.u; } };
const { RealPlay } = await import('./realPlay.ts');
const { builtStageKeys } = await import('./stageManifest.ts');
const { generateAllLevels } = await import('./worldsData.ts');
const { NOISE } = await import('./noise.ts');
const { drawThornVine } = await import('./w3Art.ts');
const { drawWantsBack, drawWantsFront } = await import('./wantArt.ts');
const { releaseWorldArt } = await import('./atlasLoader.ts');

const SHEET = /puzzle-kit/;
const ctx: CanvasRenderingContext2D = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 1 : k === 'measureText' ? () => ({ width: 10 }) : ctx), apply: () => ctx, set: () => true }) as unknown as CanvasRenderingContext2D;
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

/** plays the level's drawings and events; what of them asked for the sheet */
function asks(id: string, seen: Set<string>): string[] {
  const play = new RealPlay(id, 1), e = play.e as Any, by: string[] = [];
  const see = (what: string, f: () => void) => { releaseWorldArt(); asked.length = 0; f(); if (asked.some((u) => SHEET.test(u))) by.push(what); };
  const kit = e.kit as Any | null, x1 = Math.max(...play.stage.platforms.map((q) => q.x + q.width));
  see('the rooms', () => { if (kit) { seen.add('rooms'); for (let x = -100; x < x1; x += 600) kit.drawBack(ctx, { x0: x, x1: x + 844 }); kit.drawFront(ctx, e.player, kit.drawPokey(ctx, e.player)); } });
  // (only a thing that can be thrown, or a bell, makes a noise: the kit's rooms are the engine's one source of them)
  see('a pebble', () => { for (const [room, r] of (kit?.rooms ?? []).entries()) for (const item of (r.items ?? []).keys()) for (const pose of [null, ...['pick', 'throw', 'set'].map((kind) => ({ kind, t: 0.1, dur: 0.3 }))]) {
    seen.add('pebble'); kit.held = { room, item }; kit.pose = pose; kit.drawFront(ctx, e.player, kit.drawPokey(ctx, e.player)); kit.held = null; kit.pose = null;
  } });
  // (no level of the two has a thorn vine today, 12-25: one is hung there by hand, tied in the knot it makes when it has struck at the noise)
  see('the noise it makes, at a vine', () => { if (kit?.rooms?.some((r: Any) => r.items?.length || r.bells?.length)) { seen.add('noise'); for (const v of [...(e.proto?.thorns ?? []), { x: 400, top: 0, bud: 200 }]) drawThornVine(ctx, v, 'look', 0.5, -1, 1, e.gameTime, NOISE.dur); } });
  see('what an animal wants', () => { if (e.wants) { seen.add('want'); for (const hit of [-1, 0]) { for (const r of e.wants.runs) if (r.fruit) r.fruit.hit = hit; drawWantsBack(ctx, e.wants, 0.5, () => true); drawWantsFront(ctx, e.wants, 0.5, () => true); } } });
  see('a parade', () => { for (const p of e.pieces ?? []) if (p.kind === 'parade' || p.kind === 'friends') { seen.add(p.kind); for (const r of p.runs ?? []) { r.started = true; for (const q of r.runners ?? []) q.phase = 'run'; } for (const r of p.runs ?? []) for (const q of r.runners ?? []) for (const l of p.layers) p.draw(ctx, l, { ...e, t: 1, view: { x: q.x - 400, y: 0, w: 844, h: 4000, zoom: 1 }, player: e.player }); } });
  return by;
}

test('Worlds 3 and 4: whatever happens in a level without the sheet, nothing asks for it; with it, each of the three events does', () => {
  const seen = new Set<string>(), wrong: string[] = [], with_: Record<string, string[]> = {};
  for (const l of generateAllLevels().filter((c) => c.worldIndex === 3 || c.worldIndex === 4)) {
    const by = asks(l.id, seen), has = builtStageKeys(new RealPlay(l.id, 1).stage as unknown as Parameters<typeof builtStageKeys>[0]).includes('kit-pieces');
    if (has) with_[l.id] = by; else if (by.length) wrong.push(`${l.id}: ${by.join(', ')}`);
  }
  assert.deepEqual(wrong, []);
  // (and the row can see: each of the events asks on the level it is from, which would stand on the list above had it lost the sheet)
  for (const [id, by] of [['3-5', 'a pebble'], ['3-5', 'the noise it makes, at a vine'], ['3-9', 'what an animal wants'], ['3-9', 'a parade'], ['3-8', 'the rooms']]) assert.ok(with_[id]?.includes(by), `${id}, ${by}: ${JSON.stringify(with_)}`);
  assert.deepEqual([...seen].sort(), ['friends', 'noise', 'parade', 'pebble', 'rooms', 'want']);
});
