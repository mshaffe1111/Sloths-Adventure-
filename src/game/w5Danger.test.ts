/**
 * NO CARD OVER A LIVE DANGER in World 5 (the lead, 12-22: Dot's card stood on a butler as he poured, 5-6 at x 5,550 and 15,600). His keep-out was only a mark a
 * card is PLACED by, and as long as his bough: on a phone held sideways nothing was clear of it, so it lost, and once a card was up nothing saw him walk in under
 * it. Proved here in the real engine, on the real levels: each kind is in the guide's view where it stands NOW (W5Play.guideDangers, GuideView.dangers), a
 * card placed by DotGuide's own rule is off it, one it comes under is seen (cardOnDanger); planted, with the view's list empty, the card lies on it.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { emptyGuideView, toScreenX, toScreenY, type GuideView } from './dotGuideView.ts';
import { BUBBLE_TAG_H, cardOnDanger, cardOnWant, DANGER_ROOM, dangerRects, fallbackSafeArea, lawRects, placeBubble, placeSpeaker, pokeyRect, wantRects, type Rect } from './dotGuidePerch.ts';
import { BUTLER_BOX, newTeapot, TEAPOT, type DangerBox, type W5Extras } from './w5Kit.ts';
import { POUR, type Pourer, type PourerState } from './w5Rude.ts';
import { W5Play } from './w5Play.ts';
import { CHAIRS } from './w5Chairs.ts';

type Rude = { view: { w: { pourers?: Pourer[]; cuppers?: Array<{ x: number; y: number; dir: -1 | 1 }> }; pourers: PourerState[]; cuppers: Array<{ phase: string }> } };
type Eng = { zoom: number; guideView(o: GuideView): GuideView; w5: { rude: Rude; chairs: { view: Array<{ row: { still?: boolean; y: number }; st: { chairs: Array<{ x: number; phase: string; latched: boolean }> } }> }; trolleySt: Array<{ x: number; phase: string }>; w5: W5Extras } };
const eng = (sim: RealPlay) => sim.e as unknown as Eng;
const at = (id: string, x: number, y: number): RealPlay => { setDifficulty('normal'); const sim = new RealPlay(id, 1); sim.stand(x, y); sim.frame(); return sim; };
const until = (sim: RealPlay, fn: () => boolean, secs = 20, pad = {}): boolean => { for (let i = 0; i < secs * 30 && !fn(); i++) sim.frame(pad); return fn(); };
/** the guide's view now, on a phone held sideways, him 0.4 across it */
function seen(sim: RealPlay, w = 844, h = 390): GuideView {
  const v = eng(sim).guideView(emptyGuideView()), zoom = w > h ? 0.8 : 0.9;
  return Object.assign(v, { cssW: w, cssH: h, zoom, camX: v.px - (w * 0.4) / zoom, camY: v.py - (h * 0.75) / zoom });
}
const covers = (l: readonly DangerBox[], x: number, y: number): boolean => l.some((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
const W = 260, H = 48;
const card = (b: { x: number; y: number }): Rect => ({ x0: b.x, y0: b.y - BUBBLE_TAG_H, x1: b.x + W, y1: b.y + H });
const onIt = (v: GuideView, b: { x: number; y: number }, x: number, y: number): boolean => { const c = card(b), sx = toScreenX(v, x), sy = toScreenY(v, y); return sx > c.x0 && sx < c.x1 && sy > c.y0 && sy < c.y1; };
/** a card put down as DotGuide puts one by a Dot who hovers at (x, y) in the world */
function put(v: GuideView, x: number, y: number): { x: number; y: number } {
  const law = lawRects(v, [], 24);
  return placeBubble(toScreenX(v, x), toScreenY(v, y), W, H, fallbackSafeArea(v.cssW, v.cssH), [...dangerRects(v, []), pokeyRect(v)], ['above', 'left', 'right', 'below'], 26, [pokeyRect(v, 24)], 26, pokeyRect(v, 24), law, [], [], wantRects(v, []));
}
/** (x, y) is live: it is in the view, a card on it is seen, a card for a Dot just under it keeps off it; with the list empty it does not */
function live(what: string, sim: RealPlay, x: number, y: number) {
  const v = seen(sim);
  assert.ok(covers(v.dangers, x, y), `${what}: in the guide's view at (${x.toFixed(0)}, ${y.toFixed(0)})`);
  const over = { x: toScreenX(v, x) - W / 2, y: toScreenY(v, y) - H / 2 };
  assert.ok(cardOnDanger(v, over.x, over.y, W, H), `${what}: a card it has come under is seen`);
  assert.ok(!cardOnWant({ ...v, wants: [] }, over.x, over.y, W, H), `${what}: on its own count, not a want's`);
  const c = put(v, x, y + 74 / v.zoom);
  assert.ok(!onIt(v, c, x, y) && !cardOnDanger(v, c.x, c.y, W, H), `${what}: the card keeps off it`);
}

test('5-6: a pouring butler where he stands on his bough, and his tea from its tip on; he walks on, and the box goes with him', () => {
  const sim = at('5-6', 7300, 1150), r = eng(sim).w5.rude.view, i = r.w.pourers!.findIndex((b) => b.x0 < 7300 && b.x1 > 7300), b = r.w.pourers![i];
  const face = () => r.pourers[i].x + b.side * POUR.spoutOut;
  for (const phase of ['rest', 'tip', 'pour'] as const) {
    assert.ok(until(sim, () => r.pourers[i].phase === phase), phase);
    live(`he (${phase})`, sim, face(), b.perch - 60);
    assert.equal(covers(seen(sim).dangers, r.pourers[i].x, b.y - 40), phase !== 'rest', `the tea's fall (${phase})`);
  }
  const x = face();
  sim.stand(7700, 1150);
  assert.ok(until(sim, () => Math.abs(face() - x) > 120), 'he walks');
  assert.ok(covers(seen(sim).dangers, face(), b.perch - 60) && !seen(sim).dangers.some((q) => x > q.x0 && x < q.x1 && q.y1 < b.perch), 'where he is, not where he was');
  // (planted: the list empty, a Dot under him has her card on him)
  const v = Object.assign(seen(sim), { dangers: [] }), c = put(v, face(), b.perch - 60 + 74 / v.zoom);
  assert.ok(onIt(v, c, face(), b.perch - 60), 'planted: the card lies on him');
});

test('5-6: the butler over the rail, and the one place he pours at, clear from the start of his count; a cup held out, not one tucked away', () => {
  const sim = at('5-6', 15600, 1110), r = eng(sim).w5.rude.view, i = r.w.pourers!.findIndex((b) => b.rail), b = r.w.pourers![i];
  assert.ok(until(sim, () => r.pourers[i].phase === 'rest'));
  live('he over the rail', sim, r.pourers[i].x + b.side * POUR.spoutOut, b.perch - 60);
  assert.ok(covers(seen(sim).dangers, b.x0, b.perch + 40), 'his tea, before it falls');
  const k = r.w.cuppers![0];
  assert.ok(!covers(seen(sim).dangers, k.x, k.y - 50), 'the cup far off: tucked away');
  sim.stand(k.x + k.dir * 150, k.y);
  assert.ok(until(sim, () => r.cuppers[0].phase === 'offer', 4), 'he holds it out');
  live('the cup', sim, k.x + k.dir * 40, k.y - 40);
});

test("5-2: a chair out on the road behind his back; not one beside the path, nor one that never moves", () => {
  const sim = at('5-2', 760, 1200), rows = eng(sim).w5.chairs.view;
  const out = () => rows.flatMap(({ row, st }) => (row.still ? [] : st.chairs.filter((c) => c.phase !== 'beside' && !c.latched).map((c) => ({ x: c.x, y: row.y }))));
  // (past the second, his back to it)
  sim.stand(1980, 1150);
  assert.ok(until(sim, () => out().some((c) => Math.abs(c.x - sim.p.x) < 400), 6, {}), 'one is out');
  const c = out().find((q) => Math.abs(q.x - sim.p.x) < 400)!;
  live('the chair', sim, c.x, c.y - CHAIRS.backUp / 2);
  assert.equal(seen(sim).dangers.length, out().length, 'those, and no more');
});

test('5-1: the polite trolley once it rolls; at home it is nothing', () => {
  const sim = at('5-1', 1200, 1085), w = eng(sim).w5, t = w.w5.trolleys![0];
  assert.ok(!covers(seen(sim).dangers, w.trolleySt[0].x + 40, t.y - 30), 'at home');
  const home = w.trolleySt[0].x;
  sim.stand(home - 330, t.y);
  if (!until(sim, () => w.trolleySt[0].phase !== 'home', 8)) { sim.stand(home + 330, t.y); assert.ok(until(sim, () => w.trolleySt[0].phase !== 'home', 8), 'it rolls'); }
  live('the trolley', sim, w.trolleySt[0].x + 40, t.y - 30);
});

test('a teapot from its rattle on, its whole column of steam; a cake held out: the older pieces, by the same list', () => {
  const pot = newTeapot(500, 900), play = new W5Play({ pots: [pot], butlers: [{ x: 900, y: 900, dir: -1 }] } as unknown as W5Extras, [], []), q = play as unknown as { clock: number; butlers: Array<{ phase: string; t: number; cake: boolean }> };
  const now = (t: number) => { q.clock = t; const out: DangerBox[] = []; play.guideDangers(out); return out; };
  const at0 = -(pot.offset ?? 0) + (TEAPOT.idle + TEAPOT.warn + TEAPOT.puff) * 4;
  assert.equal(now(at0 + 0.2).length, 0, 'at rest: nothing');
  assert.ok(covers(now(at0 + pot.idle + 0.1), 530, 900 - 34 - TEAPOT.rise + 10), 'rattling');
  assert.ok(covers(now(at0 + pot.idle + pot.warn + 0.1), 530, 900 - 100), 'and steaming');
  q.butlers[0] = { phase: 'offer', t: 1, cake: true };
  assert.ok(covers(now(at0 + 0.2), 900 - 46, 900 - 34), 'the tray, held out');
});

test("a butler's OWN card still stands right over his head or under his bough, and is not then 'on a danger' (it would jump about for ever)", () => {
  for (const [w, h] of [[844, 390], [390, 844], [740, 360], [320, 700]]) for (const zoom of [0.55, 0.8, 1, 1.2]) for (const dx of [-170, 170]) {
    const v = Object.assign(emptyGuideView(), { live: true, cssW: w, cssH: h, zoom, px: w / 2 / zoom, py: (h * 0.8) / zoom, facing: Math.sign(dx) });
    const perch = v.py - 175, x = v.px + (dx * Math.min(1, w / 844 + 0.2)) / zoom;
    v.dangers = [{ x0: x - BUTLER_BOX.half, x1: x + BUTLER_BOX.half, y0: perch - BUTLER_BOX.up, y1: perch - BUTLER_BOX.foot }];
    const sw = Math.min(W, w * 0.5), law = lawRects(v, [], 24), b = placeSpeaker(v, { x, y: perch - 82 }, sw, H, fallbackSafeArea(w, h), [], [], pokeyRect(v, 24), law, [], [], wantRects(v, []));
    assert.ok(!cardOnDanger(v, b.x, b.y, sw, H), `${w}x${h} at ${zoom}, ${dx}: (${b.x.toFixed(0)}, ${b.y.toFixed(0)})`);
  }
});

test('put down with DANGER_ROOM beside it, so a butler who walks on is not under it again within the half second before it may move', () => {
  assert.ok(DANGER_ROOM > POUR.speed * 0.5 * 0.6, 'at a sideways view');
  const v = Object.assign(emptyGuideView(), { live: true, cssW: 844, cssH: 390, zoom: 0.8, px: 500, py: 400 });
  v.dangers = [{ x0: 600, x1: 680, y0: 100, y1: 190 }];
  const r = wantRects(v, []);
  assert.deepEqual([r.length, Math.round(r[0].x0), Math.round(r[0].x1)], [1, 480 - DANGER_ROOM, 544 + DANGER_ROOM]);
});
