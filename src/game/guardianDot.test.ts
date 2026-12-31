/**
 * DOT AND A GUARDIAN'S FACE (the lead, 12-30, after DIRECT-63 on 5-10 and 3-10; ENG-W6BASKET): she hung on the Queen's brow for five seconds, and before the Cat's words for one and a half. His face and his open words are places she
 * does not hover on, for every guardian by itself (GuardianPiece.guideFaces, GuideView.faces, dotGuidePerch.ts hoverSpot): over a whole fight, both ways up, she stands on one for no more than half a second at a time.
 * Every level that is one on guardian.ts is asked, found by its piece, and the frame's own toy; nobody writes it on a list here. Her frames run as DotGuide.tsx runs them.
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GUARDIAN_TOY, guardianLayout } from './direct/guardianHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { besideSpot, comesFromLeft, DOT_HALF, dotOnHim, easeAside, flyLift, hoverSpot, offHim, onFaces } from './dotGuidePerch.ts';
import { GUIDE } from './dotGuide.ts';
import { emptyGuideView, toScreenX, type GuideView } from './dotGuideView.ts';
import { GUARDIANS, type GuardDoes, type GuardHim } from './guardian.ts';
import { guardianToy } from './guardianPlay.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { type Pad, RealPlay } from './realPlay.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { generateAllLevels } from './worldsData.ts';

type Engine = { pieces?: Array<{ kind: string }>; viewCssW: number; viewCssH: number; applyZoom(): void; pieceHost: PieceHost; input: { touchesDown: number }; guideView(v: GuideView): GuideView; callbacks: { onGuide: (text: string, s: number, passed?: boolean) => void } };
const TOY = 'the toy';
const IDS = [TOY, ...generateAllLevels().filter((l) => DIRECT_LEVELS[l.id] && (new RealPlay(l.id, 1).e as unknown as Engine).pieces?.some((k) => k.kind === 'guardian')).map((l) => l.id)];
const pen = (w: number) => new Proxy({ canvas: { clientWidth: w }, measureText: (s: string) => ({ width: s.length * 9 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) } as Record<string, unknown>, { get: (o, k) => o[k as string] ?? (() => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
const DT = 1000 / 30, STAYS = 1600;

/** she says her lines through a whole fight: the longest she is on his face or his words, drawn as big as she is but for her wing tips, and how long she hovered */
function fight(id: string, w: number, h: number, /** as it was: nobody tells her of faces */ blind = false) {
  const sim = id === TOY ? guardianToy(GUARDIAN_TOY, guardianLayout, 'normal').sim : new RealPlay(id, 1), e = sim.e as unknown as Engine, q = e.pieces!.find((k) => k.kind === 'guardian') as unknown as GuardianPiece, g = q.g, cast = GUARDIANS[g.row.cast], c = pen(w), v = emptyGuideView(); Object.assign(e, { viewCssW: w, viewCssH: h }); e.applyZoom(); sim.safe = false;
  const said: string[] = []; e.callbacks.onGuide = (text, _s, passed) => { if (!passed) said.push(text); };
  const D = { is: 'away' as 'away' | 'flying' | 'there' | 'leaving', t: 0, x: -100, y: 0, fx: 0, fy: 0, px: 0, py: 0, aside: false, up: 0, lift: 0 }; let on = 0, worst = 0, at = '', hovers = 0, now: GuardDoes = {}, was = '', due: Array<{ t: number; d: GuardDoes }> = [], hop = 0;
  for (let i = 0; i < 30 * 200 && g.part !== 'over'; i++) {
    const p = sim.p, him: GuardHim = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0 }, d = cast.knows?.(g, him) ?? {}, key = JSON.stringify(d); if (key !== was) { was = key; due.push({ t: i + 9, d }); } while (due.length && due[0].t <= i) now = due.shift()!.d;
    const pad: Pad = now.goes ? (now.goes > 0 ? { right: true } : { left: true }) : {}; if (now.jump && d.jump && p.grounded && !hop) hop = 6; if (hop > 0) { if (hop-- === 6) Object.assign(pad, { press: true, up: true }); Object.assign(pad, { jump: true }); } if (now.punch && i % 20 === 0) pad.punch = true; if (now.pull && i % 12 === 0) pad.down = true;
    e.input.touchesDown = 1; if (p.hp < 3) p.hp = 5; sim.frame(pad); q.draw(c, 'glow', e.pieceHost); e.guideView(v); if (blind) { v.faces = []; v.stand = undefined; }
    // (and a line of hers may be up at any moment)
    if (i % 330 === 90 && !said.length && D.is === 'away') said.push('Look! Something to say, now and then.');
    // (her card is up as long as it is read; then she waits a little, and is off)
    if (said.length && D.is !== 'flying') { const s = said.shift()!; if (D.is === 'away') { D.x = comesFromLeft(v) ? -30 : v.cssW + 30; D.y = 60; } const to = hoverSpot(v); Object.assign(D, { is: 'flying', t: 0, fx: D.x, fy: D.y, px: to.x, py: to.y, aside: false, up: 1500 + s.length * 55 }); }
    D.t += DT; const a = { x: 0, y: 0 };
    if (D.is === 'flying' || D.is === 'leaving') {
      const u = Math.min(1, D.t / GUIDE.flyMs), k = D.is === 'leaving' ? u : u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2, ex = D.is === 'leaving' ? (comesFromLeft(v) ? -60 : v.cssW + 60) : D.px; a.x = D.fx + (ex - D.fx) * k; a.y = D.is === 'leaving' ? D.fy - 140 * u * u : D.fy + (D.py - D.fy) * k - Math.sin(Math.PI * u) * 46;
      D.lift = flyLift(v, a.x, a.y, ex, D.lift, DT); a.y -= D.lift * Math.min(1, (D.is === 'leaving' ? 1 : 1 - u) * 5); offHim(v, a); D.x = a.x; D.y = a.y; if (u >= 1) { D.is = D.is === 'leaving' ? 'away' : 'there'; D.t = 0; D.lift = 0; }
    } else if (D.is === 'there') {
      if (dotOnHim(v, D.px, D.py) || onFaces(v, D.px, D.py)) D.aside = true;
      if (D.aside) { const to = besideSpot(v, D.px, D.py, null); a.x = D.px; a.y = D.py; easeAside(v, a, to, DT); D.px = a.x; D.py = a.y; if (D.px === to.x && D.py === to.y) D.aside = false; }
      D.x = D.px; D.y = D.py; hovers += DT / 1000; if (D.t > 2000 && D.t < D.up) { const s = hoverSpot(v); if (Math.abs(s.x - D.px) > v.cssW * 0.22 || Math.abs(s.y - D.py) > v.cssH * 0.2) Object.assign(D, { is: 'flying', t: 0, fx: D.x, fy: D.y, px: s.x, py: s.y, up: D.up - D.t }); } if (D.is === 'there' && D.t > D.up + STAYS) Object.assign(D, { is: 'leaving', t: 0, fx: D.x, fy: D.y });
    }
    const F: Array<{ x0: number; y0: number; x1: number; y1: number }> = []; q.guideFaces(F); if (!v.dotOut && D.is !== 'away' && F.length && onFaces({ ...v, faces: F } as GuideView, D.x, D.y, -8)) { on += DT / 1000; if (on > worst) { worst = on; at = `${(i / 30).toFixed(1)} s, round ${g.i + 1} ${g.part}, she ${D.is} at ${D.x.toFixed(0)}, ${D.y.toFixed(0)}, him ${toScreenX(v, p.x).toFixed(0)}`; } } else on = 0;
  }
  return { worst, at, hovers, over: g.part === 'over' };
}
test('she stands on no guardian\'s face and on none of his words for more than half a second, through a whole fight, both ways up', () => {
  assert.ok(IDS.length > 0); let seen = 0; const bad: string[] = [];
  for (const id of IDS) for (const [w, h] of [[390, 844], [844, 390]]) { const r = fight(id, w, h); seen += r.hovers; if (r.worst > 0.5) bad.push(`${id} ${w} x ${h}: ${r.worst.toFixed(1)} s (${r.at})`); }
  assert.deepEqual(bad, []); assert.ok(seen > 3, `she hovered ${seen.toFixed(1)} s in all`);
});
test('planted: with nobody to tell her of faces she hovers on one; told of it she takes the nearest free place, on the screen and not on Pokey', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) for (const facing of [1, -1] as const) { const v = Object.assign(emptyGuideView(), { live: true, cssW: w, cssH: h, px: w / 2, py: h * 0.6, facing }), at = hoverSpot(v); v.faces = [{ x0: at.x - 60, x1: at.x + 60, y0: at.y - 60, y1: at.y + 60 }]; assert.ok(onFaces(v, at.x, at.y));
    const to = hoverSpot(v); assert.ok(!onFaces(v, to.x, to.y) && !dotOnHim(v, to.x, to.y), `${w} x ${h}`); assert.ok(to.x >= 28 && to.x <= w - 28 && to.y > 40 && to.y < h); assert.ok(Math.hypot(to.x - at.x, to.y - at.y) < 190); v.stand = { x: at.x, y: at.y }; const own = hoverSpot(v); assert.ok(!onFaces(v, own.x, own.y)); }
  for (const id of IDS) if (id !== TOY) assert.ok([[390, 844], [844, 390]].some(([w, h]) => fight(id, w, h, true).worst > 0.5) || fight(id, 390, 844).hovers > 3, id);
});
test('the page does it so: she goes aside from a face as from Pokey, and comes and goes on her own side', () => {
  const src = readFileSync(new URL('../components/dot/DotGuide.tsx', import.meta.url), 'utf8'); assert.match(src, /if \(onFaces\(v, p\.sx, p\.sy\)\) run\.aside = true;/); assert.equal(src.match(/comesFromLeft\(v\) \?/g)?.length, 2); assert.ok(DOT_HALF.w > 0);
});
