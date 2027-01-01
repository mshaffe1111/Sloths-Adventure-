/**
 * NOBODY JUMPS (the lead's order, 12-31; ENG-W5H): every guardian on the shared frame, every round won and given, the phone upright and sideways. The real level on the real engine, every picture written down
 * (seenThings.ts) and laid beside the one before it. No body and no thing of more than about 50 × 50 px may be gone from one picture to the next, or be there, or stand more than 60 px farther; and his head, where his
 * words hang, not more than 190 px (a turn). The film found them one by one: 1-10's head 600 px on, 3-10's cat 208, 5-10's armchair, 6-10's fruit and jackfruit gone as a round ended.
 * Under the dark between two rounds everything may change. What else is meant stands in MEANT, by name and with its reason. What was found and is not cured yet stands in guardianJumps.known.json: that list only shrinks.
 * It does not see: how a body changes in its place (another pose, eyes, colour), what is painted by strokes alone and by no picture (3-10's cat: of him it knows where his head is), light laid on as light, and Dot (she changes hands with the page). And it does not know what lies covered: what nobody could see, for something stands over it, is named all the same (ENG-W5F).
 * One of them alone: FAIR=5-10 (guardianAsk.ts); SAY=1 prints all it sees.
 */
import { jumps, HERO, surface, type Jump, type Thing } from './seenThings.ts';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { setDifficulty } from './difficulty.ts';
import { type Guardian, GUARDIANS } from './guardian.ts';
import { IDS, real, type R, type View, VIEWS } from './guardianAsk.ts';
import { GUARD_HANDS, guardianPlay } from './guardianPlay.ts';

type Kind = Jump['kind'] | 'HEAD';
/** what may be seen: whose, in which round and part of it, from when to when in it (s); all of one picture */
interface Named { id: string; round: number; part: string; from: number; to: number; kind: Kind; img: string; /** where it was found, each within 150 px: the same picture elsewhere is another jump */ at?: number[][] }
interface Seen extends Omit<Named, 'from' | 'to' | 'at'> { t: number; hands: Hands; view: View; far: number; x: number; y: number }
/** left: nobody touches it, and a round ends by itself or is given after its time. given: the frame gives every round some seconds in. played: by the hand that knows how */
type Hands = 'left' | 'given' | 'played';

const REASONS = {
  next: 'he is off to the next room, and waits for Pokey there: out of the picture. What was seen of him goes as it must, or it would be GONE',
  speaks: 'another one speaks: the words hang over the chick now, or where she will lie; nobody has moved',
  glow: 'a light goes on or out',
  hit: 'the stars and the splash of a blow or a fall',
  shot: 'he spits a coal: it comes out of his mouth',
  through: 'the coal is struck: it bursts on the wall of books, or drops into the pot',
  cup: 'a cup comes up from behind her back on its way to the shelf',
  splash: 'his crown comes up out of the water, with a splash',
  sunk: 'the withered hedge has sunk into the ground, and what is left of it lies flat',
  water: 'the ring and the wake where he comes up under Pokey',
  spear: 'his spear shoots up out of the water',
} as const;
const m = (id: string, round: number, part: string, kinds: string, img: string, why: keyof typeof REASONS, from = 0, to = Infinity) => kinds.split(' ').map((kind): Named & { why: keyof typeof REASONS } => ({ id, round, part, from, to, kind: kind as Kind, img, why }));
const MEANT = [
  ...m('1-10', 2, 'walks', 'HEAD', 'his head', 'next', 0, 0), ...m('1-10', 3, 'walks', 'HEAD', 'his head', 'next', 0, 0), ...m('1-10', 2, 'walks', 'NEW', 'painted by knotPaint', 'glow'),
  ...m('2-10', 2, 'plays', 'NEW', 'touch-fx.webp', 'hit'), ...m('2-10', 3, 'plays', 'NEW', 'touch-fx.webp', 'hit'), ...m('2-10', 3, 'end', 'NEW', 'touch-fx.webp', 'hit'), ...m('2-10', 3, 'end', 'NEW', 'crocus.webp', 'splash', 2.6, 2.8),
  ...m('3-10', 1, 'plays', 'GONE NEW', 'painted by lightCatArt', 'glow'), ...m('3-10', 1, 'seam', 'GONE NEW', 'painted by lightCatArt', 'glow'), ...m('3-10', 2, 'seam', 'NEW', 'painted by lightCatArt', 'glow'),
  ...m('4-10', 2, 'seam', 'HEAD', 'his head', 'speaks', 0, 0), ...m('4-10', 3, 'end', 'HEAD', 'his head', 'speaks'), ...m('4-10', 3, 'over', 'HEAD', 'his head', 'speaks', 0, 0),
  ...m('5-10', 1, 'seam', 'NEW', 'queen.webp', 'cup'), ...m('5-10', 2, 'seam', 'NEW', 'queen.webp', 'cup'),
  ...m('6-10', 1, 'plays', 'GONE NEW', 'friends69.webp', 'water'), ...m('6-10', 2, 'plays', 'GONE NEW', 'friends69.webp', 'water'), ...m('6-10', 3, 'plays', 'NEW', 'friends69.webp', 'water'), ...m('6-10', 1, 'plays', 'NEW', 'lunch-noon.webp', 'spear'),
  ...m('9-10', 1, 'plays', 'NEW', 'drake-room.webp', 'shot'), ...m('9-10', 2, 'plays', 'NEW', 'drake-room.webp', 'shot'), ...m('9-10', 1, 'seam', 'GONE', 'drake-room.webp', 'through', 0, 0), ...m('9-10', 2, 'seam', 'GONE', 'drake-room.webp', 'through', 0, 0), ...m('9-10', 3, 'end', 'GONE', 'drake-room.webp', 'through'),
  ...m('9-10', 1, 'plays', 'GONE NEW', 'touch-fx.webp', 'hit'), ...m('9-10', 2, 'plays', 'GONE NEW', 'touch-fx.webp', 'hit'), ...m('9-10', 3, 'plays', 'GONE', 'touch-fx.webp', 'hit'),
  ...m('S-1', 1, 'plays', 'GONE', 'painted by thornbarkArt', 'glow'), ...m('S-1', 2, 'plays', 'GONE', 'painted by thornbarkArt', 'glow'), ...m('S-1', 2, 'seam', 'GONE', 'painted by thornbarkArt', 'glow'), ...m('S-1', 3, 'plays', 'GONE NEW', 'painted by thornbarkArt', 'glow'), ...m('S-1', 3, 'plays', 'GONE', 'touch-fx.webp', 'hit'), ...m('S-1', 2, 'seam', 'GONE', 'thornhedge.webp', 'sunk', 2.7, 2.9),
];
const KNOWN = (JSON.parse(fs.readFileSync(new URL('./guardianJumps.known.json', import.meta.url), 'utf8')) as { known: Array<Named & { what: string }> }).known;

const isIt = (n: Named, s: Seen) => n.id === s.id && n.round === s.round && n.part === s.part && n.kind === s.kind && n.img === s.img && s.t >= n.from - 0.005 && s.t <= n.to + 0.005 && (!n.at || n.at.some(([x, y]) => Math.hypot(x - s.x, y - s.y) <= 150));
const nameless = (seen: readonly Seen[], names: readonly Named[]) => seen.filter((s) => !names.some((n) => isIt(n, s)));
const stale = (seen: readonly Seen[], names: readonly Named[]) => names.filter((n) => !seen.some((s) => isIt(n, s)));
const say = (s: Seen) => `${s.id}, round ${s.round}, "${s.part}" at ${s.t.toFixed(2)} s, ${s.hands}, ${s.view}: ${s.kind === 'HEAD' ? `his head is ${s.far} px farther` : `${s.img} ${s.kind === 'GONE' ? 'is gone at once' : 'is there at once'} (${s.far} cells of 20 px)`}, about ${s.x}, ${s.y}`;

/** so dark a picture hides everything; farther than this is no turn of a head (px) */
const DARK = 0.85, TURN = 190, SOON = 4;
/** nobody touches it, and it goes on for a minute: what comes round again and again is looked at for so long, and then its end again (s). Where a round ends by itself in between, that one step is not seen: given and played show it */
const AGAIN = 16, ENDS = 57;
type Plant = (c: CanvasRenderingContext2D, g: Guardian) => void;
/** a whole fight, picture by picture */
function film(id: string, view: View, hands: Hands, plant?: Plant): { seen: Seen[]; ends: string; given: number[] } {
  const [w, h] = VIEWS[view], canvas = { clientWidth: w, clientHeight: h, width: w * 2, height: h * 2 }, T = real(id, 0, view), { sim, q } = T, { g } = q, host = (sim.e as R).pieceHost, seen: Seen[] = [];
  let A: Thing[] = [], B: Thing[] = [], n = 0, was = 1, room = { x: 0, y: 0, w: 0, h: 0 }, head: { x: number; y: number } | null = null;
  const look = () => {
    if (hands === 'left' && g.part === 'plays' && g.t > AGAIN && g.t < ENDS) { was = 1; head = null; return; }
    [A, B] = [B, A]; B.length = 0; const c = surface(B, canvas), v = host.view, now = { x: v.x, y: v.y, w: v.w, h: v.h }, here = { id, hands, view, round: g.i + 1, part: g.part, t: g.t }, { x, y } = sim.p;
    c.save(); plant?.(c, g); for (const l of q.layers) q.draw(c, l, host); c.restore(); q.drawHero(c, host);
    // (where the engine draws him itself)
    B.push({ img: HERO, part: 'he', x, y: y - 30, w: 50, h: 60, a: 1, q: [x - 25, y - 60, 50, 0, 0, 60] });
    const k = GUARDIANS[g.row.cast].mouth(g).head, his = k ? { x: (k.x0 + k.x1) / 2, y: k.y } : null;
    if (n++ && Math.max(g.dims, was) < DARK) {
      const far = his && head ? Math.hypot(his.x - head.x, his.y - head.y) : 0; if (his && far > TURN) seen.push({ ...here, kind: 'HEAD', img: 'his head', far: Math.round(far), x: Math.round(his.x), y: Math.round(his.y) });
      for (const j of jumps(A, B, room, now, { not: ['dot-atlas.webp'], sharp: g.part !== 'plays' })) seen.push({ ...here, kind: j.kind, img: j.img, far: j.cells, x: j.x, y: j.y });
    }
    head = his; was = g.dims; room = now;
  };
  if (hands === 'played') guardianPlay(id, null as never, 'easy', GUARD_HANDS['knows it'], { most: 300, on: T, watch: look });
  // (nobody touches it: he only walks on where he must, and his hearts are kept up)
  else for (let i = 0; i < 30 * 330 && g.part !== 'over'; i++) { T.glass(false); sim.frame(g.part === 'walks' || g.part === 'waits' ? { right: true } : {}); if (sim.p.hp < 3) sim.p.hp = 5; if (hands === 'given' && g.part === 'plays' && g.t > SOON) (g as R).stuck = 1e6; look(); }
  return { seen, ends: g.part, given: g.count.flatMap((r, i) => (r.given ? [i + 1] : [])) };
}
/** the pictures come in as they are asked for: every round is drawn a while first */
async function warm(id: string, view: View) { for (const round of [0, 1, 2]) { const T = real(id, round, view), c = surface([], { clientWidth: 390, clientHeight: 844, width: 780, height: 1688 }), host = (T.sim.e as R).pieceHost; for (let i = 0; i < 25; i++) { T.sim.frame({}); for (const l of T.q.layers) T.q.draw(c, l, host); T.q.drawHero(c, host); await new Promise((r) => setTimeout(r, 3)); } } }

for (const id of IDS) test(`${id}: nobody and nothing jumps from one picture to the next, but what is named`, async () => {
  setDifficulty('easy'); const seen: Seen[] = [];
  try {
    for (const view of Object.keys(VIEWS) as View[]) {
      await warm(id, view);
      for (const hands of ['left', 'given', 'played'] as Hands[]) { const F = film(id, view, hands); assert.equal(F.ends, 'over', `${id} ${view} ${hands}: the fight was not seen to its end`); if (hands !== 'left') assert.deepEqual(F.given, hands === 'given' ? [1, 2, 3] : [], `${id} ${view} ${hands}: the rounds that were given`); seen.push(...F.seen); }
    }
  } finally { setDifficulty('normal'); }
  if (process.env.SAY) for (const s of seen) console.log(say(s));
  const names = [...MEANT, ...KNOWN].filter((n) => n.id === id), bad = nameless(seen, names);
  assert.deepEqual(bad.map(say), [], 'somebody or something jumps');
  assert.deepEqual(stale(seen, names).map((n) => `${n.id}, round ${n.round}, "${n.part}", ${n.kind} ${n.img}`), [], 'named, and no longer to be seen: take it off (MEANT, or guardianJumps.known.json)');
});

// ── the plants: each of these it must see, or must leave alone ──
const thing = (x: number, y: number, o: Partial<Thing> & { size?: number } = {}): Thing => { const s = o.size ?? 100; return { img: 'chair.webp', part: '0,0,9,9', x, y, w: s, h: s, a: 1, q: [x - s / 2, y - s / 2, s, 0, 0, s], ...o }; };
const ROOM = { x: 0, y: 0, w: 1000, h: 800 }, kinds = (a: Thing[], b: Thing[], sharp = true) => jumps(a, b, ROOM, ROOM, { sharp }).map((j) => j.kind).sort().join(' ');
test('PLANTED: a thing that is 200 px farther, gone, or there at once is seen; one that runs, turns into another in its place, fades, is small, or grows out of the ground is not', () => {
  const a = [thing(300, 400)];
  assert.equal(kinds(a, [thing(500, 400)]), 'GONE NEW'); assert.equal(kinds(a, []), 'GONE'); assert.equal(kinds([], a), 'NEW'); assert.equal(kinds(a, [thing(500, 400)], false), 'GONE NEW');
  assert.equal(kinds(a, [thing(330, 400)]), '', 'he runs'); assert.equal(kinds(a, [thing(300, 400, { img: 'broken.webp' })]), '', 'it broke'); assert.equal(kinds([thing(300, 400, { a: 0.3 })], []), '', 'it had faded'); assert.equal(kinds([thing(300, 400, { size: 30 })], []), '', 'small');
  assert.equal(kinds([], [thing(300, 400, { size: 80, cut: [0, 425, 1000, 800] })]), '', 'it grows out of the ground'); assert.equal(kinds([thing(-60, 400)], []), '', 'out of the picture');
});
test('PLANTED: two cups off one sheet are two cups: the one that stands still does not vouch for the one that is gone', () => { const a = thing(300, 400), b = thing(390, 400, { part: '9,9,9,9' }); assert.equal(kinds([a, b], [a]), 'GONE'); });
test('PLANTED: the real hostess of 5-10, drawn 200 px farther for one picture, is seen going and coming', async () => {
  setDifficulty('easy'); try {
    await warm('5-10', 'upright'); let once = 0; const F = film('5-10', 'upright', 'played', (c, g) => { if (g.part === 'seam' && g.t > 0.8 && !once++) c.translate(200, 0); }), own = film('5-10', 'upright', 'played');
    const more = F.seen.length - own.seen.length; assert.ok(more >= 2, `${more} more than without it`);
  } finally { setDifficulty('normal'); }
});
test('PLANTED: a name nothing answers to is found, and so is a jump without one', () => {
  const s: Seen = { id: 'x', round: 1, part: 'seam', kind: 'GONE', img: 'chair.webp', t: 0.5, hands: 'given', view: 'upright', far: 9, x: 0, y: 0 }, n: Named = { id: 'x', round: 1, part: 'seam', kind: 'GONE', img: 'chair.webp', from: 0.4, to: 0.6 };
  assert.equal(nameless([s], [n]).length, 0); assert.equal(stale([s], [n]).length, 0); assert.equal(nameless([{ ...s, t: 0.7 }], [n]).length, 1); assert.equal(nameless([s], [{ ...n, at: [[100, 100]] }]).length, 0); assert.equal(nameless([s], [{ ...n, at: [[100, 120]] }]).length, 1, 'elsewhere'); assert.equal(stale([{ ...s, t: 0.7 }], [n]).length, 1);
});
test('every name has its place: a reason that is given, a guardian who is in the game or in the next join', () => { for (const n of [...MEANT, ...KNOWN]) assert.ok(n.from <= n.to && n.round >= 1 && n.round <= 3, JSON.stringify(n)); const used = new Set(MEANT.map((q) => q.why)); assert.deepEqual(Object.keys(REASONS).filter((k) => !used.has(k as keyof typeof REASONS)), []); });
