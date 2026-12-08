/**
 * NOSE TO NOSE (ENG-33I; gait.ts GaitClosing.nose): the closing where the giant comes from BEHIND him. The nose row
 * (direct/gaitHarness.ts NOSE_LEVEL) in the real engine with its own camera, at a phone's size, upright and sideways, both settings,
 * an honest thumb:
 *   - he waits at the old mark; it comes to him and stands with a front foot a stride short of him and its nose a hand over his head;
 *     he holds; it lowers its nose to him and walks on OVER him, no foot within reach of him; its last stamp breaks the wall once its
 *     hindmost foot has passed him; he follows its prints out
 *   - a move in the hold is a miss as anywhere: the first spared, the next the tell, the stamp in place and back to a print, no heart
 *   - he moves under it as it walks on: from its sniff on its feet tread no one (ENG-33R, the lead's ruling): never put back
 *   - IT COMES TO HIM (ENG-33R): he waits on the print its front foot came down on when it walked to its old fixed stand: it comes to
 *     him there instead, and no foot comes down on him
 * The played tests read only what the base had (the piece's runs, the drawer), so they run on the base too: RED there.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import * as H from './direct/gaitHarness.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import * as G from './gait.ts';
import { FOOT_HALF, HERO_DRAWN, gaitX, type GaitDef } from './gait.ts';
import * as D from './gaitDraw.ts';
import { FEET, NOSE_PAINT, drawGait } from './gaitDraw.ts';
import { paintGiantInTests, paintRecorder } from './gaitPaintRecorder.ts';
import { GIANT_BODY } from './giantArtData.ts';
import { HERO_CORE, has, rearmost, type GaitPiece, type GaitRun } from './pieces/gaitPiece.ts';

const { GAIT_TOY, TOY, gaitCfg } = H;
const NOSE = H.NOSE, NOSE_LEVEL = H.NOSE_LEVEL;
const UPRIGHT = { w: 390, h: 844 } as const, SIDEWAYS = { w: 844, h: 390 } as const;
/** its painted nose through the hold: at least this far over his measured height (its head low over him, never on him); in its sniff
 *  no higher than this over the floor (nose to the floor) */
const HOLD_CLEAR = 150, SNIFF_UP = 40;
/** the room he has at the mark, worked out here as the base could: a stride less a sole's half width, the piece's core and 2 px */
const ROOM = TOY.stride - FOOT_HALF * G.TALL_UNSET - HERO_CORE - 2;

/** where the drawer PAINTS its nose tip this frame (gaitPaintRecorder.ts: the body's layer measured through the drawer's own
 *  transforms; the strongest body picture drawn, and its nose's pixel on it): world x, and y down as the screen has it */
const FRAME_OF = new Map<string, readonly [number, number]>(Object.values(GIANT_BODY.frames).map((f) => [f.url, f.nose] as const));
const rec = paintRecorder();
paintGiantInTests();
function noseOf(r: GaitRun, t: number, heroX: number) {
  rec.clear();
  r.look.at = NaN;
  drawGait(rec.ctx, 'world', r, t, heroX);
  r.look.at = NaN;
  // (in a short cross-fade two body pictures are drawn, the one coming over the one going: the one that shows more is measured)
  const bodies = rec.R.pics.filter((q) => FRAME_OF.has(q.url)), last = bodies[bodies.length - 1];
  const body = last.alpha >= 0.5 * bodies[0].alpha ? last : bodies[0];
  const n = FRAME_OF.get(body.url)!;
  return { ...body.at(n[0], n[1]), alone: bodies.length === 1 };
}
/** his drawn half width, as the stills show him: a nose past this from his middle is not on him */
const HERO_HALF = 24;

type Mode = 'hold' | 'miss' | 'onPrint' | 'under' | 'chase';
function play(setting: 'normal' | 'easy', size: { w: number; h: number }, mode: Mode) {
  setDifficulty(setting);
  try {
    return withGaitToy(() => {
      const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
      sim.useRealInput();
      const e = sim.e;
      delete e.updateCamera;
      e.canvas.getBoundingClientRect = () => ({ width: size.w, height: size.h, left: 0, top: 0 });
      e.resizeCanvas();
      const piece = (e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!, r = piece.runs[0];
      const reach = FOOT_HALF * r.tall + HERO_CORE, hp0 = sim.p.hp as number, lives0 = e.lives as number;
      const seen = {
        frames: 0, end: '', restOff: NaN, standAt: -1, sniffAt: -1, offAt: -1, brokeAt: -1, stillBeforeSniff: 0,
        /** every foot that came down: how far from his middle (the least), and those within its reach of him */
        nearest: Infinity, onHim: 0, lands: 0,
        /** its walk on over him, while he stays on the mark: the feet that came down, and the nearest to THE MARK (px) */
        onLands: 0, onNearestMark: Infinity, missesAtSniff: -1,
        /** the hold: where its PAINTED nose tip was against its place (NOSE_PAINT.hold past the mark) and over the top of his head, worst;
         *  its sniff: its nose tip over the floor, and behind his middle the way it faces */
        snoutOff: 0, holdAlone: 0, gapMin: Infinity, gapMax: -Infinity, holdFrames: 0, sniffUp: -Infinity, sniffBehind: Infinity, sniffFrames: 0,
        /** upright and sideways: frames of the hold its head or he was out of the view */
        outOfView: 0, viewed: 0, maxStep: 0,
        knocksAtBreak: -1, frontShort: NaN, rearPastAtBreak: NaN, tellFootOff: NaN, shadowLead: NaN, knockTo: [] as number[], rearAtKnock: [] as number[],
      };
      // (the place he waits: the mark; or, 'onPrint', the print its leading front foot comes down on as it stands)
      const spot = mode === 'onPrint' ? NOSE.stand : NOSE.mark;
      let landShown = 0, feetWas = r.s.feet, standFor = 0, stillFor = 0, missed = 0, tap = 0, shadowFrames = 0, target = NaN, wideWas = e.frameWide as number;
      for (let f = 0; f < 30 * 150; f++) {
        const ph = r.s.phase, p = sim.p;
        let pad: { right?: boolean; left?: boolean } = {};
        const toSpot = (): typeof pad => (Math.abs(p.x - spot) <= 16 ? {} : p.x < spot ? { right: true } : { left: true });
        if (ph === 'wait' || ph === 'walk' || ph === 'stand' || ph === 'tell' || ph === 'stamp' || ph === 'sniff') pad = toSpot();
        // (THE MISS: twice he has stood still two seconds under its nose, and twice he steps: four frames of thumb)
        if (mode === 'miss' && ph === 'stand' && missed < 2) {
          if (tap > 0) { pad = { right: true }; tap--; if (tap === 0) missed++; } else if (stillFor >= 60 && standFor >= 60 && Math.abs(p.x - spot) <= 16) tap = 4;
        }
        // (it walks on: he stays where he is until its hindmost foot has passed him, then follows its prints, a pace behind that foot)
        if (ph === 'off' || ph === 'gone') pad = ph === 'gone' || (rearmost(r) - p.x > reach + 60 && r.s.broke) ? { right: true } : {};
        // (ONE WHO RUNS AFTER IT: the moment its stamp has broken the wall, his thumb is down and stays down, under it and on)
        if (mode === 'chase' && r.s.broke) pad = { right: true };
        if (mode === 'chase' && r.s.broke && seen.knocksAtBreak < 0) seen.knocksAtBreak = piece.knocks.length;
        const L = piece.landing(r);
        // (UNDER IT AS IT WALKS ON: once three of its feet have come down round him he leaves the mark for the print its next FRONT
        //  foot will land on, a stride or more ahead of him, and stands there)
        if (mode === 'under' && ph === 'off' && !seen.knockTo.length && !r.s.broke) {
          // (ENG-33R: he steps under it while it is in the air, its shadow on that print, and is on the print before it lands: one who
          //  STANDS still on a print as it walks on is never landed on, offPace keeps every foot after clear of him)
          if (Number.isNaN(target) && r.s.step >= 3 && L && L.x - p.x > 40 && L.x - p.x < 260 && L.left > (L.x - p.x) / 285 + 0.25) target = L.x;
          if (!Number.isNaN(target)) pad = Math.abs(p.x - target) <= 12 ? {} : p.x < target ? { right: true } : { left: true };
        }
        // (the foot in the air: how long its shadow has shown on the print it will land on)
        shadowFrames = L && L.left <= r.set.shadow ? shadowFrames + 1 : 0;
        const shown = shadowFrames;
        sim.frame(pad);
        seen.frames++;
        stillFor = p.grounded && Math.abs(p.vx) < 1 ? stillFor + 1 : 0;
        seen.maxStep = Math.max(seen.maxStep, Math.abs((e.frameWide as number) - wideWas));
        wideWas = e.frameWide as number;
        const now = r.s.phase;
        standFor = now === 'stand' ? standFor + 1 : 0;
        if (now === 'stand' && seen.standAt < 0) { seen.standAt = f; seen.restOff = p.x - NOSE.mark; seen.frontShort = p.x - Math.max(r.feet[0], r.feet[2]); }
        if (now === 'sniff' && seen.sniffAt < 0) { seen.sniffAt = f; seen.stillBeforeSniff = stillFor; seen.missesAtSniff = r.s.misses; }
        if (now === 'off' && seen.offAt < 0) seen.offAt = f;
        if (r.s.broke && seen.brokeAt < 0) { seen.brokeAt = f; seen.rearPastAtBreak = rearmost(r) - p.x; }
        if (now === 'tell' && ph !== 'tell') seen.tellFootOff = Math.abs(p.x - gaitX(r.def, r.s));
        if (piece.knocks.length > seen.knockTo.length) { seen.knockTo.push(piece.knocks.at(-1)!.to.x); seen.rearAtKnock.push(rearmost(r)); if (Number.isNaN(seen.shadowLead)) seen.shadowLead = landShown / 30; }
        // (a foot came down this frame: FEET's order, one a footfall)
        if (r.s.feet !== feetWas) {
          feetWas = r.s.feet;
          const fx = r.feet[(r.s.foot - 1 + FEET.length) % FEET.length], d = Math.abs(p.x - fx);
          if (d <= reach && p.grounded) landShown = shown;
          // (its walk on, he still on the mark: where each foot came down against HIM: it came to him, ENG-33R)
          if (ph === 'off' && Math.abs(p.x - NOSE.mark) <= ROOM) { seen.onLands++; seen.onNearestMark = Math.min(seen.onNearestMark, Math.abs(fx - p.x)); }
          seen.lands++;
          seen.nearest = Math.min(seen.nearest, d);
          if (d <= reach && p.grounded) seen.onHim++;
        }
        // (THE HOLD, once its head has had its swing: its nose against him, and the view)
        if ((now === 'stand' && r.s.t > 0.8 && Math.abs(p.x - NOSE.mark) <= 20) || now === 'sniff') {
          const k = noseOf(r, e.gameTime as number, p.x), top = TOY.floor - HERO_DRAWN, gap = top - k.y;
          if (now === 'stand') {
            seen.holdFrames++;
            // (where one body picture shows alone: through a head's short cross-fade its nose moves between the two frames' places)
            if (k.alone) { seen.holdAlone++; seen.snoutOff = Math.max(seen.snoutOff, Math.abs(k.x - (G.markOf(r.def, r.s) + r.def.dir * NOSE_PAINT.hold))); }
            seen.gapMin = Math.min(seen.gapMin, gap);
            seen.gapMax = Math.max(seen.gapMax, gap);
            const cam = e.camera as { x: number; y: number; viewportWidth: number; viewportHeight: number };
            const inX = (x: number) => x > cam.x + 4 && x < cam.x + cam.viewportWidth - 4, inY = (y: number) => y > cam.y && y < cam.y + cam.viewportHeight;
            if (r.s.t > 2.5) {
              seen.viewed++;
              if (!(inX(k.x) && inY(k.y) && inX(p.x - HERO_HALF) && inX(p.x + HERO_HALF) && inY(top) && inY(TOY.floor))) seen.outOfView++;
            }
          } else if (r.s.t > 0.6) {
            seen.sniffFrames++;
            seen.sniffUp = Math.max(seen.sniffUp, TOY.floor - k.y);
            seen.sniffBehind = Math.min(seen.sniffBehind, (p.x - k.x) * r.def.dir);
          }
        }
        if (e.stageComplete || p.x > NOSE.width - 500) { seen.end = 'out'; break; }
        // (under it: the story is told once the foot has come down and he has been put back)
        if (mode === 'under' && seen.knockTo.length > 0 && stillFor > 45) break;
      }
      return { seen, s: r.s, trod: r.trod, knocks: piece.knocks.length, hp: [sim.p.hp as number, hp0], lives: [e.lives as number, lives0], lost: e.statHeartsLost as number, reach, set: r.set, gone: !has(r), used0: r.used.length };
    }, NOSE_LEVEL);
  } finally {
    setDifficulty('normal');
  }
}

for (const [shape, size] of [['upright', UPRIGHT], ['sideways', SIDEWAYS]] as const) for (const setting of ['normal', 'easy'] as const) {
  const tag = `${shape} ${setting}:`;
  test(`RED ON THE BASE (its walk on over him put him back): HE MOVES UNDER IT AS IT WALKS ON, ${shape}, ${setting} (ENG-33R, the lead's ruling: "when it walks, we walk"): he steps under its next front foot as it is in the air, onto its shadowed print, and the foot comes down there: from its sniff on its feet tread no one, as any closing's walk off: never put back, no heart, and he walks out`, () => {
    const { seen, s, trod, knocks, hp, lives, lost } = play(setting, size, 'under');
    if (process.env.NOSE_SAY) console.log(tag, JSON.stringify(seen));
    assert.ok(seen.onHim >= 1, `${tag} a foot came down on the print he walked to (${seen.onHim})`);
    assert.deepEqual([trod, knocks], [0, 0], `${tag} feet on him counted, put back`);
    assert.deepEqual([s.misses - seen.missesAtSniff, s.stamps, hp[0], lives[0], lost], [0, 0, hp[1], lives[1], 0], `${tag} misses heard as he moved under it, stamps, hearts, lives, hearts lost`);
    assert.deepEqual([s.broke, seen.end], [true, 'out'], `${tag} the wall broken, he walked out`);
  });

  test(`RED ON THE BASE (its nose is not over him): HE WAITS AT THE MARK, ${shape}, ${setting}: it comes from behind and stands with a front foot a stride short of him and its nose a hand over his head; he holds; it lowers its nose to him and walks on over him, no foot within its reach of him; the wall breaks once its hindmost foot has passed him; he follows its prints out`, () => {
    const { seen, s, trod, knocks, hp, lives, lost, reach, set } = play(setting, size, 'hold');
    if (process.env.NOSE_SAY) console.log(tag, JSON.stringify(seen));
    assert.ok(Math.abs(seen.restOff) <= ROOM, `${tag} from a run he came to rest ${seen.restOff.toFixed(1)} px off the mark, inside its room (${ROOM.toFixed(1)})`);
    assert.ok(seen.frontShort >= TOY.stride - 20 && seen.frontShort <= TOY.stride + 20, `${tag} its leading front foot stands ${seen.frontShort.toFixed(0)} px short of him: a stride`);
    // (THE PAINTED TRUTH, ENG-33T: its head is part of its painted body. Through the hold its painted nose tip hangs at its place over
    //  him, a little past the mark, high over his head; in its sniff its nose comes down to the floor behind him, never on him)
    assert.ok(seen.holdAlone > 60 && seen.snoutOff <= 1, `${tag} through the hold its painted nose tip was never more than ${seen.snoutOff.toFixed(1)} px off its place, ${NOSE_PAINT.hold} px past the mark (right over it) (${seen.holdAlone} of ${seen.holdFrames} frames one body picture alone)`);
    assert.ok(seen.gapMin >= HOLD_CLEAR, `${tag} its painted nose was ${seen.gapMin.toFixed(1)}..${seen.gapMax.toFixed(1)} px over his measured height through the hold (never under ${HOLD_CLEAR}: clear of his head)`);
    assert.ok(seen.sniffFrames > 10 && seen.sniffUp <= SNIFF_UP && seen.sniffBehind >= HERO_HALF + 6, `${tag} in its sniff its painted nose came down to ${seen.sniffUp.toFixed(1)} px over the floor (${SNIFF_UP} or less: nose to the floor), ${seen.sniffBehind.toFixed(1)} px behind his middle (${HERO_HALF + 6} or more: never on him; ${seen.sniffFrames} frames)`);
    // (the hold: he was still that long, and no sooner)
    assert.ok(seen.sniffAt > 0 && seen.stillBeforeSniff >= Math.round(set.hold! * 30) - 1, `${tag} it sniffed after he had been still ${seen.stillBeforeSniff} frames (the hold is ${set.hold} s)`);
    assert.ok(seen.lands >= NOSE.steps && seen.onHim === 0 && seen.nearest >= reach + 30, `${tag} ${seen.lands} feet came down, the nearest ${seen.nearest.toFixed(0)} px from his middle (a sole reaches ${reach.toFixed(0)}), ${seen.onHim} on him`);
    assert.ok(seen.onLands >= 9 && seen.onNearestMark >= TOY.stride - 1, `${tag} ITS WALK ON OVER HIM: ${seen.onLands} feet came down while he stayed on the mark, the nearest ${seen.onNearestMark.toFixed(0)} px from him: a whole stride (${TOY.stride}) or more, every one`);
    assert.ok(seen.rearPastAtBreak > reach, `${tag} its hindmost foot was ${seen.rearPastAtBreak.toFixed(0)} px past him when its stamp broke the wall`);
    assert.deepEqual([s.misses, s.stamps, trod, knocks, hp[0], lives[0], lost], [0, 0, 0, 0, hp[1], lives[1], 0], `${tag} misses, stamps, feet on him, knocks, hearts, lives, hearts lost`);
    assert.deepEqual([s.broke, seen.end], [true, 'out'], `${tag} the wall broken, he walked out (${seen.frames} frames)`);
    assert.ok(seen.viewed > 30 && seen.outOfView === 0, `${tag} THE REVEAL: through the hold its whole head and the whole of him were in the view (${seen.viewed} frames, ${seen.outOfView} with one cut off)`);
    assert.ok(seen.maxStep <= 0.05, `${tag} the view never snapped: its largest step ${seen.maxStep.toFixed(4)}`);
  });

  test(`RED ON THE BASE (its feet put him back behind the wall it had broken): ONE WHO RUNS AFTER IT ONCE ITS STAMP HAS BROKEN THE WALL, ${shape}, ${setting} (ENG-33R): the story is over, its feet tread no one, as any closing's walk off: he is never put back, and walks out`, () => {
    const { seen, s, knocks } = play(setting, size, 'chase');
    if (process.env.NOSE_SAY) console.log(tag, JSON.stringify(seen));
    assert.ok(s.broke && seen.knocksAtBreak === 0, `${tag} the wall broke (${s.broke}) with no put-back before it (${seen.knocksAtBreak})`);
    assert.deepEqual([knocks, seen.end], [0, 'out'], `${tag} put back after he ran after it, and where he ended`);
  });

  test(`RED ON THE BASE (a move in the hold costs nothing): A MISS IN THE HOLD, ${shape}, ${setting}: the first is spared, the next turns its head, and its stamp, a front foot in place a stride short of where he held, sets him back on a print its hindmost foot has left or where he came in: no heart, no foot on him; back at the mark he holds and it goes on`, () => {
    const { seen, s, trod, knocks, hp, lives, lost, reach } = play(setting, size, 'miss');
    if (process.env.NOSE_SAY) console.log(tag, JSON.stringify(seen));
    assert.deepEqual([s.misses, s.sparedN, s.stamps, knocks], [2, 1, 1, 1], `${tag} misses, spared, stamps, knocks`);
    assert.ok(seen.tellFootOff >= reach + 10, `${tag} the foot that stamps stood ${seen.tellFootOff.toFixed(0)} px from him as its head turned: never on him`);
    assert.ok(seen.knockTo.length === 1 && (seen.knockTo[0] < seen.rearAtKnock[0] - reach || Math.abs(seen.knockTo[0] - NOSE.from) < 40), `${tag} he was set back at x ${seen.knockTo[0]}, behind its hindmost foot (${seen.rearAtKnock[0]}) or where he came in (${NOSE.from})`);
    assert.deepEqual([trod, seen.onHim, hp[0], lives[0], lost], [0, 0, hp[1], lives[1], 0], `${tag} feet on him, hearts, lives, hearts lost`);
    assert.deepEqual([s.broke, seen.end], [true, 'out'], `${tag} back at the mark he held, the wall broke, he walked out`);
  });

  test(`RED ON THE BASE (it walked to its fixed stand, and its front foot came down on him): IT COMES TO HIM WHERE HE WAITS, ON THE OLD STAND'S PRINT, ${shape}, ${setting} (ENG-33R; on the base: OFF THE MARK, ON A PRINT, a foot came down on him): it stands with a front foot a stride short of him and its head over him, he holds, it walks on over him and its stamp breaks the wall; no foot comes down on him, no heart`, () => {
    const { seen, s, trod, knocks, hp, lives, lost, reach } = play(setting, size, 'onPrint');
    if (process.env.NOSE_SAY) console.log(tag, JSON.stringify(seen));
    assert.ok(seen.frontShort >= TOY.stride - ROOM && seen.frontShort <= TOY.stride + ROOM, `${tag} its leading front foot stands ${seen.frontShort.toFixed(0)} px short of him: a stride`);
    assert.ok(seen.sniffAt > 0 && seen.lands >= 6 && seen.onHim === 0 && seen.nearest >= reach, `${tag} it sniffed; ${seen.lands} feet came down, the nearest ${seen.nearest.toFixed(0)} px from his middle (a sole reaches ${reach.toFixed(0)}), ${seen.onHim} on him`);
    assert.deepEqual([s.misses, s.stamps, trod, knocks, hp[0], lives[0], lost], [0, 0, 0, 0, hp[1], lives[1], 0], `${tag} misses, stamps, feet on him, knocks, hearts, lives, hearts lost`);
    assert.deepEqual([s.broke, seen.end], [true, 'out'], `${tag} the wall broken, he walked out (${seen.frames} frames)`);
  });
}

/** the nose row's giant as the lay writes it */
function NOSE_DEF(L: DirectLayout = NOSE_LEVEL.layouts[0].normal): GaitDef { return layDirect(gaitCfg, L).gaits![0]; }
const lays = (change: (g: NonNullable<DirectLayout['beats'][number]['giants']>[number]) => object): string => {
  const base = NOSE_LEVEL.layouts[0].normal;
  const L = { ...base, beats: base.beats.map((b) => ({ ...b, giants: b.giants!.map((g) => ({ ...g, ...change(g) })) })) } as DirectLayout;
  try { layDirect(gaitCfg, L); return ''; } catch (err) { return String((err as Error).message); }
};

test('the nose row lays clean; its mark, where it comes to stand over him, is a stride past its lead with its last foot down a front foot, midway to where the next front foot comes down, with room for him clear of both; no print is on the floor before its feet lay it (ENG-33R: it comes to him wherever he is, so no line is drawn ahead)', () => {
  const def = NOSE_DEF();
  assert.equal(def.closing!.nose, true, 'the lay hands the word on');
  assert.deepEqual(G.checkGait(def), []);
  const reach = FOOT_HALF * G.tallOf(def) + HERO_CORE;
  assert.ok(G.noseRoom(def) + reach < def.stride && G.noseRoom(def) >= G.NOSE_ROOM_MIN, `anywhere in its mark's room (${G.noseRoom(def).toFixed(1)} px) he is clear of a sole on either print (${reach.toFixed(1)} of ${def.stride})`);
  assert.equal(G.wallLead(def), NOSE.wall.x0, 'the wall\'s stamp lands at the wall');
  withGaitToy(() => {
    const sim = new RealPlay(GAIT_TOY, 1, gaitCfg), r = (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!.runs[0];
    assert.ok(!has(r) && r.used.length === 0, 'no body yet, and no print on the floor');
  }, NOSE_LEVEL);
  // (standing at x + far it has its mark at the old place: the snout hangs over it)
  const s = G.newGait(def, false);
  Object.assign(s, { phase: 'stand', moved: def.far, foot: 3 });
  assert.equal(G.markOf(def, s), NOSE.mark);
  const H0 = D.noseHead(def, G.tallOf(def), G.markOf(def, s));
  assert.ok(Math.abs(H0.x + def.dir * H0.r - NOSE.mark) < 1e-6, 'its snout hangs over its mark');
});

test('the lay refuses, in words, a nose closing that cannot be: one that walks toward him; a stride with no room for him between two prints; a wall\'s stamp off his stretch; a script given (it walks none); one in view from the start whose head could never come back to the start of his stretch (ENG-33R: its stand and its beats no longer fix where he waits: it comes to him)', () => {
  assert.match(lays(() => ({ from: NOSE.to, to: NOSE.from })), /nose: it walks the way he travels/);
  assert.match(lays(() => ({ tall: 900 })), /nose: its stride leaves him .* px either side of its mark/);
  assert.match(lays(() => ({ to: NOSE.wall.x0 - 10 })), /nose: its stamp's place at the wall \(x \d+\) is not at his stretch's far end/);
  assert.equal(lays((g) => ({ far: 4 * TOY.stride, closing: { ...g.closing!, steps: 11 } })), '', 'an even stand is no fault now');
  assert.match(lays((g) => ({ normal: { ...g.normal, beats: [{ steps: 3, stop: 0 }] } })), /nose, normal: it walks no script, it comes to him: its beats are \[\] \(1 given\)/);
  assert.match(lays(() => ({ fromDark: undefined, intoDark: undefined })), /nose: it starts in view at x \d+ and his stretch starts at \d+, behind where its head can come to/);
  assert.equal(lays(() => ({ fromDark: undefined, intoDark: undefined, from: NOSE.x + 60 })), '', 'not out of the dark, his stretch starting under its nose: no fault');
  assert.equal(lays(() => ({})), '');
});

test('the hold, step by step (the script alone): coming to the mark he is not heard; still at the mark for the grace, it listens; a move then is a miss (spared, then the tell and a stamp in place); after the stamp it stands again and the whole hold starts over; under its belly, behind its nose, it hears nothing and no sign shows, and it does not wait for him for good: his stillness there counts as the hold, a move starts it again (ENG-33U); a stride ahead of its nose it comes on over him again, and the hold counts there', () => {
  const def = NOSE_DEF(), set = def.normal, prints = G.printsOf(def), out: G.GaitEvent[] = [], DT = 1 / 30;
  const s = G.newGait(def, false), h = { x: NOSE.mark, y: def.y, grounded: true, airborne: false, moving: false };
  const kinds: string[] = [];
  const run = (secs: number, moving = false, x = NOSE.mark) => { h.x = x; h.moving = moving; for (let i = 0; i < Math.round(secs * 30); i++) { G.stepGait(def, set, s, h, DT, prints, out); for (const ev of out) if (ev.kind !== 'footfall' && ev.kind !== 'print') kinds.push(ev.kind); } };
  run(3 * set.stepS + 0.1);
  assert.equal(s.phase, 'stand');
  // (he shuffles as it arrives: inside the grace nothing is heard)
  run(0.3); run(0.1, true); run(0.3); run(0.1, true);
  assert.deepEqual([s.misses, G.noseHears(def, set, s)], [0, false]);
  run(set.grace + 0.05);
  assert.equal(G.noseHears(def, set, s), true, 'still at the mark for the grace: it listens');
  run(0.1, true);
  assert.deepEqual([s.misses, s.sparedN, s.phase], [1, 1, 'stand'], 'the first miss is spared');
  run(set.grace + 0.2); run(0.1, true);
  assert.deepEqual([s.misses, s.phase], [2, 'tell']);
  run(set.tell + 0.05);
  assert.deepEqual([s.stamps, s.phase], [1, 'stamp']);
  run(set.after + 0.05);
  assert.ok(s.phase === 'stand' && s.held < set.grace / 2, `it stands again and his hold starts over (${s.phase}, held ${s.held.toFixed(2)} s)`);
  // (under its belly, a stride behind its nose, still as a stone: it hears nothing and shows no sign, and it does not wait for him for
  //  good: his stillness counts as the hold (ENG-33U; ENG-33R had it wait there for ever). A move there takes nothing and starts it again)
  run(set.hold! - 1, false, NOSE.mark - def.stride);
  assert.deepEqual([s.phase, s.misses, G.hushOf(def, set, s, undefined, NOSE.mark - def.stride), G.noseHears(def, set, s) && G.atNose(def, s, { x: NOSE.mark - def.stride, y: def.y, grounded: true })], ['stand', 2, 0, false]);
  assert.ok(s.held >= set.hold! - 1 - 0.05 && s.held < set.hold!, `behind its nose, still, the hold counts (${s.held.toFixed(2)} s, the ${(set.hold! - 1).toFixed(0)} s he stood there and what he held as it stood again)`);
  run(0.1, true, NOSE.mark - def.stride);
  assert.deepEqual([s.phase, s.held, s.misses], ['stand', 0, 2], 'a move behind its nose is no miss and starts the hold again');
  // (a stride AHEAD of its nose: it comes on over him again, its head up, and stands with him under its nose)
  run(4 * set.stepS, false, NOSE.mark + def.stride);
  assert.ok(s.phase === 'stand' && Math.abs(G.aheadOf(def, s, NOSE.mark + def.stride)) <= G.noseRoom(def) && G.frontDown(s), `it came on to him (${s.phase}, ${G.aheadOf(def, s, NOSE.mark + def.stride).toFixed(1)} px off its mark)`);
  run(set.hold! - s.held + 0.1, false, NOSE.mark + def.stride);
  assert.equal(s.phase, 'sniff', 'the whole hold under its nose, and it sniffs');
  run(def.closing!.sniff + def.closing!.steps * set.stepS + 0.1, false, NOSE.mark + def.stride);
  assert.equal(s.broke, true);
  assert.deepEqual(kinds.filter((k) => k !== 'stir'), ['start', 'spared', 'tell', 'stamp', 'sniff', 'break']);
});

test('BEHIND ITS NOSE IT NEVER WAITS FOR HIM FOR GOOD (ENG-33U; the careful player who came back under its belly and stood, as Dot\'s rule asks, waited with it 356 s on 3-3): wherever he stands still behind its nose, on its floor and in its view (at its front foot, under its belly, at its hind feet, behind its tail), both settings, it sniffs within the hold and walks on: its stamp breaks the wall. On the base it stood for good', () => {
  for (const easy of [false, true]) {
    const def = NOSE_DEF(), set = easy ? def.easy : def.normal, prints = G.printsOf(def), out: G.GaitEvent[] = [], DT = 1 / 30;
    for (const back of [0.6, 1, 3, 6, 10]) {
      const s = G.newGait(def, easy), h = { x: NOSE.mark, y: def.y, grounded: true, airborne: false, moving: false };
      const run = (secs: number) => { for (let i = 0; i < Math.round(secs * 30); i++) G.stepGait(def, set, s, h, DT, prints, out); };
      for (let i = 0; i < 30 * 20 && s.phase !== 'stand'; i++) run(DT);
      assert.equal(s.phase, 'stand', `${easy ? 'Easy' : 'Normal'}: it came to him at the mark`);
      // (he steps back behind its nose, `back` strides behind its mark, and stands there still)
      h.x = G.markOf(def, s) - def.dir * back * def.stride;
      let stood = 0;
      for (let i = 0; i < 30 * 60 && s.phase === 'stand'; i++) { run(DT); stood += DT; }
      const name = `${easy ? 'Easy' : 'Normal'}, ${back} strides behind its mark (x ${Math.round(h.x)}, its lead at ${Math.round(gaitX(def, s))})`;
      assert.equal(s.phase, 'sniff', `${name}: it sniffed (stood ${stood.toFixed(1)} s)`);
      assert.ok(stood <= set.hold! + 2 * DT, `${name}: it stood ${stood.toFixed(2)} s, no longer than the hold (${set.hold} s)`);
      run(def.closing!.sniff + (def.closing!.steps + 4) * set.stepS);
      assert.equal(s.broke, true, `${name}: it walked on and its stamp broke the wall`);
    }
  }
});

test('a JUMP at the mark, once it listens, is a miss like any move (in the air over the mark he is heard); a jump before the grace is not', () => {
  const def = NOSE_DEF(), set = { ...def.normal, spare: 0 }, prints = G.printsOf(def), out: G.GaitEvent[] = [];
  const s = G.newGait({ ...def, normal: set }, false), h = { x: NOSE.mark, y: def.y, grounded: true, airborne: false, moving: false };
  const run = (secs: number, air = false) => { h.grounded = !air; h.airborne = air; h.moving = air; h.y = def.y - (air ? 60 : 0); for (let i = 0; i < Math.round(secs * 30); i++) G.stepGait(def, set, s, h, 1 / 30, prints, out); };
  run(3 * set.stepS + 0.1); run(0.2); run(0.3, true);
  assert.deepEqual([s.phase, s.misses], ['stand', 0], 'inside the grace: not heard');
  run(set.grace + 0.2); run(0.1, true);
  assert.deepEqual([s.phase, s.misses], ['tell', 1], 'after the grace: heard');
});

test('a stamp in its stand goes back to its STAND: a nose closing walks no script (ENG-33R), so a listening stop given in its beats is never walked; it comes straight to him and stands, and the frame the stamp is over it stands and nothing is heard until he has held still for the grace again', () => {
  const base = NOSE_DEF(), set = { ...base.normal, spare: 0, beats: [{ steps: 3, stop: 2.4 }] }, def = { ...base, normal: set }, prints = G.printsOf(def), out: G.GaitEvent[] = [];
  const s = G.newGait(def, false), h = { x: NOSE.mark, y: def.y, grounded: true, airborne: false, moving: false };
  const run = (secs: number, moving = false) => { h.moving = moving; for (let i = 0; i < Math.round(secs * 30); i++) G.stepGait(def, set, s, h, 1 / 30, prints, out); };
  run(3 * set.stepS + 0.1);
  assert.deepEqual([s.phase, s.beat], ['stand', 0], 'it walked to him with no stop of its beats: it stands');
  run(2.4);
  run(set.grace + 0.2); run(0.1, true); run(set.tell);
  assert.equal(s.phase, 'stamp');
  // (he shuffles through what is left of the stamp and on: in its stand that is not heard until he has been still for the grace)
  run(set.after + 0.4, true);
  assert.deepEqual([s.phase, s.stamps, s.misses], ['stand', 1, 1], 'it stands, and his shuffle as he comes back was not a second miss');
});

test('the closing as it was is untouched: with no `nose` a move in its stand only starts the count again, nothing heard', () => {
  const def: GaitDef = { ...NOSE_DEF(), closing: { ...NOSE_DEF().closing!, nose: undefined } }, set = def.normal, prints = G.printsOf(def), out: G.GaitEvent[] = [];
  const s = G.newGait(def, false), h = { x: NOSE.mark + 300, y: def.y, grounded: true, airborne: false, moving: false };
  const run = (secs: number, moving = false) => { h.moving = moving; for (let i = 0; i < Math.round(secs * 30); i++) G.stepGait(def, set, s, h, 1 / 30, prints, out); };
  run(3 * set.stepS + 0.1); run(2); run(0.2, true); run(2); run(0.2, true);
  assert.deepEqual([s.phase, s.misses], ['stand', 0]);
  run(set.hold! + 0.1);
  assert.equal(s.phase, 'sniff');
});

/**
 * IT KEEPS TO ITS FOLLOWER (ENG-33M, gait.ts NOSE_KEEP): the nose row in the real engine, a follower who falls behind its walk off.
 * 'stand': he stays at the mark as it walks on, for five seconds after it first stands for him, then follows a pace behind its
 * hindmost foot. 'child': a child's thumb, a steer and then a gap (8 frames in 30: under its pace). 'keeps up': a pace behind it
 * all the way. What is measured through its walk off, until the dark begins to close over it (its `out`th footfall): the furthest
 * his middle was behind its hindmost foot, and the frames it stood for him.
 */
function keepTo(setting: 'normal' | 'easy', size: { w: number; h: number }, mode: 'stand' | 'child' | 'keeps up' | 'still') {
  setDifficulty(setting);
  try {
    return withGaitToy(() => {
      const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
      sim.useRealInput();
      const e = sim.e;
      delete e.updateCamera;
      e.canvas.getBoundingClientRect = () => ({ width: size.w, height: size.h, left: 0, top: 0 });
      e.resizeCanvas();
      const piece = (e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!, r = piece.runs[0], c = r.def.closing!;
      const reach = FOOT_HALF * r.tall + HERO_CORE;
      const seen = { gapMax: -Infinity, kept: 0, keptMoving: 0, offFrames: 0, brokeLead: NaN, stepsAtGone: -1, footInAir: 0, shadows: 0, keptLongest: 0 };
      let f = 0, feetWas = r.s.feet, keptFor = 0, keptNow = 0;
      for (; f < 30 * 240 && r.s.phase !== 'gone'; f++) {
        const ph = r.s.phase, p = sim.p;
        let pad: { right?: boolean; left?: boolean } = {};
        if (ph !== 'off') pad = Math.abs(p.x - NOSE.mark) <= 16 ? {} : p.x < NOSE.mark ? { right: true } : { left: true };
        else {
          const behind = rearmost(r) - p.x > reach + 60;
          if (mode === 'keeps up') pad = behind ? { right: true } : {};
          else if (mode === 'child') pad = behind && f % 30 < 8 ? { right: true } : {};
          // (ENG-33U: one who stands still where he is, as Dot's rule asks of one that has stopped, and never comes on)
          else if (mode === 'still') pad = {};
          else pad = behind && keptFor >= 150 ? { right: true } : {};
        }
        sim.frame(pad);
        if (r.s.phase !== 'off') continue;
        if (r.s.broke && Number.isNaN(seen.brokeLead)) seen.brokeLead = gaitX(r.def, r.s);
        if (r.s.step >= c.steps + c.out) continue;
        seen.offFrames++;
        seen.gapMax = Math.max(seen.gapMax, rearmost(r) - p.x);
        keptNow = r.s.kept ? keptNow + 1 : 0;
        seen.keptLongest = Math.max(seen.keptLongest, keptNow);
        if (r.s.kept) {
          seen.kept++;
          keptFor++;
          // (standing for him it has no foot in the air: none comes down, and no shadow shows)
          if (r.s.feet !== feetWas) seen.keptMoving++;
          if (piece.landing(r)) seen.footInAir++;
        }
        feetWas = r.s.feet;
      }
      seen.stepsAtGone = r.s.step;
      return { seen, r, knocks: piece.knocks.length, frames: f, c };
    }, NOSE_LEVEL);
  } finally {
    setDifficulty('normal');
  }
}

test('IT KEEPS TO ITS FOLLOWER: a nose closing\'s walk off does not out-walk him. A follower who stays at the mark, and one on a child\'s thumb, is never more than NOSE_KEEP and a stride behind its hindmost foot until the dark begins to close; it stands for him, no foot in the air, hears nothing and stamps nothing, and walks on when he comes; every footfall, the wall and its end are where the level laid them. One who keeps up is never waited for', () => {
  for (const setting of ['normal', 'easy'] as const) for (const size of [UPRIGHT, SIDEWAYS]) {
    const at = `${setting} ${size === UPRIGHT ? 'upright' : 'sideways'}`;
    for (const mode of ['stand', 'child'] as const) {
      const { seen, r, knocks, c } = keepTo(setting, size, mode), name = `${at}, ${mode}`;
      assert.ok(seen.gapMax <= G.NOSE_KEEP + TOY.stride, `${name}: he was ${Math.round(seen.gapMax)} px behind its hindmost foot at the furthest (NOSE_KEEP ${G.NOSE_KEEP} and a stride, ${G.NOSE_KEEP + TOY.stride})`);
      assert.ok(seen.kept >= (mode === 'stand' ? 150 : 1), `${name}: it stood for him for ${seen.kept} frames`);
      assert.deepEqual([seen.keptMoving, seen.footInAir], [0, 0], `${name}: standing for him, footfalls and frames with a foot in the air`);
      assert.deepEqual([r.s.misses, r.s.sparedN, r.s.stamps, r.trod, knocks], [0, 0, 0, 0, 0], `${name}: misses, spared, stamps, feet on him, knocks`);
      assert.deepEqual([r.s.phase, r.s.broke, seen.brokeLead], ['gone', true, NOSE.wall.x0], `${name}: it walked on when he came, its stamp broke the wall with its lead at the wall, and it is gone`);
      assert.ok(seen.stepsAtGone >= c.steps + c.out && seen.stepsAtGone <= c.steps + c.out + G.darkStrides(r.def), `${name}: gone at its footfall ${seen.stepsAtGone} (its out is ${c.steps + c.out}, the dark ${G.darkStrides(r.def)} more at most)`);
    }
    const up = keepTo(setting, size, 'keeps up');
    assert.deepEqual([up.seen.kept, up.r.s.phase, up.r.s.broke], [0, 'gone', true], `${at}, keeps up: frames it stood for him, its end`);
  }
});

test('IT NEVER STANDS FOR HIM FOR GOOD (ENG-33U): one who stands still where its walk off left him, NOSE_KEEP and more behind its hindmost foot, as Dot\'s rule asks of one that has stopped, is stood for no longer than the closing\'s hold at a time; it walks on, its stamp having broken the wall, and is gone. No foot on him, nothing heard. On the base it stood for him for good', () => {
  for (const setting of ['normal', 'easy'] as const) for (const size of [UPRIGHT, SIDEWAYS]) {
    const name = `${setting} ${size === UPRIGHT ? 'upright' : 'sideways'}, still`;
    const { seen, r, knocks, c } = keepTo(setting, size, 'still');
    const hold = r.set.hold!;
    assert.ok(seen.kept > 0, `${name}: it stood for him (${seen.kept} frames)`);
    assert.ok(seen.keptLongest <= Math.round(hold * 30) + 2, `${name}: its longest stand for him was ${(seen.keptLongest / 30).toFixed(2)} s, no longer than the hold (${hold} s)`);
    assert.deepEqual([r.s.phase, r.s.broke], ['gone', true], `${name}: it walked on and is gone`);
    // (it walked off, every footfall of its `out`: never gone in the dark while it stood for him)
    assert.ok(seen.stepsAtGone >= c.steps + c.out && seen.stepsAtGone <= c.steps + c.out + G.darkStrides(r.def), `${name}: gone at its footfall ${seen.stepsAtGone} (its out is ${c.steps + c.out}, the dark ${G.darkStrides(r.def)} more at most)`);
    assert.deepEqual([r.s.misses, r.s.stamps, r.trod, knocks], [0, 0, 0, 0], `${name}: misses, stamps, feet on him, knocks`);
  }
});

/**
 * IT COMES TO HIM (ENG-33R; Matt, 10:11 PM 12-07: "I can't finish the level. I'm stuck on a wall."): the nose row's script alone, the
 * piece's own feet beside it (gaitDraw.ts FEET, footOffset), he STILL as a stone wherever he waits, from its `from` to the wall's
 * face, every 6 px. It walks to him and stands with its last foot down a front foot's, his middle within its mark's room; he holds;
 * it sniffs and walks on over him and its stamp breaks the wall; NO FOOT comes down within its reach of him, the stamp's included.
 * On the base it walked to its fixed mark whatever he did: anywhere but there it never stood over him and the wall never broke.
 */
function stillAt(x: number, easy: boolean) {
  const def = NOSE_DEF(), set = easy ? def.easy : def.normal, prints = G.printsOf(def), out: G.GaitEvent[] = [], DT = 1 / 30;
  const tall = G.tallOf(def), hind = D.hindOf(def, tall), reach = FOOT_HALF * tall + HERO_CORE;
  const s = G.newGait(def, easy), h = { x, y: def.y, grounded: true, airborne: false, moving: false };
  const feet = FEET.map((_, i) => D.footStart(def, i, hind));
  // (out of the dark it sets off from past the view's edge, as the piece tells it (GaitLink.back): a whole number of four strides back,
  //  here 600 px or more behind him)
  const four = 4 * def.stride, link: G.GaitLink = { unseen: false, shown: 999, back: four * Math.ceil(Math.max(0, def.x - (x - 600)) / four) };
  let nearest = Infinity, stood = NaN, frontShort = NaN, stamp = NaN, f = 0;
  for (; f < 30 * 90 && s.phase !== 'gone'; f++) {
    const was = s.phase;
    G.stepGait(def, set, s, h, DT, prints, out, link);
    if (was === 'wait' && s.phase !== 'wait') for (let i = 0; i < 4; i++) feet[i] += def.dir * s.moved;
    for (const ev of out) if (ev.kind === 'footfall' && ev.step) {
      const i = (s.foot - 1 + 4) % 4;
      feet[i] = ev.x + D.footOffset(def, i, hind);
      nearest = Math.min(nearest, Math.abs(feet[i] - x));
      if (ev.weight === 2) stamp = ev.x;
    }
    // (read as the base could: its mark a stride past its lead; the wall's place `steps` strides past its path's end)
    if (s.phase === 'stand' && Number.isNaN(stood)) { stood = x - (gaitX(def, s) + def.stride); frontShort = x - Math.max(feet[0], feet[2]); }
  }
  return { s, nearest, reach, stood, frontShort, stamp, wall: def.x + def.far + def.closing!.steps * def.stride, room: G.noseRoom(def), t: f / 30 };
}

test('IT COMES TO HIM, the script: wherever he stands still from its `from` to the wall\'s face (every 6 px, both settings) it stands with its head over him (his middle within its mark\'s room, a front foot a stride short of him), he holds, it walks on over him and its stamp breaks the wall within half a stride of the wall\'s place (a stride, he by the wall under it): no foot, the stamp\'s too, ever within its reach of him', () => {
  const bad: string[] = [];
  let n = 0, worst = Infinity, stampOff = 0;
  for (const easy of [false, true]) for (let x = NOSE.from + 1; x <= NOSE.wall.x0 - 20; x += 6) {
    const q = stillAt(x, easy);
    n++;
    worst = Math.min(worst, q.nearest);
    if (q.s.broke) stampOff = Math.max(stampOff, Math.abs(q.stamp - q.wall));
    // (the stamp within half a stride of the wall's place, or, with him by the wall under it, within a stride: where it keeps him midway)
    if (!(Math.abs(q.stood) <= q.room) || !(Math.abs(q.frontShort - TOY.stride) <= q.room + 1) || !q.s.broke || q.nearest <= q.reach || Math.abs(q.stamp - q.wall) > (q.wall - x < 3 * TOY.stride ? TOY.stride : TOY.stride / 2) + 1e-6)
      bad.push(`${easy ? 'easy' : 'normal'} x ${x}: stood ${q.stood.toFixed(1)} px off its mark (room ${q.room.toFixed(1)}), front foot ${q.frontShort.toFixed(0)} short, broke ${q.s.broke}, nearest foot ${q.nearest.toFixed(1)} (reach ${q.reach.toFixed(1)}), stamp at ${q.stamp.toFixed(0)} (wall ${q.wall}), ${q.s.phase} at ${q.t.toFixed(1)} s`);
  }
  console.log(`it comes to him: ${n} places, ${n - bad.length} clean; the nearest foot to him ${worst.toFixed(1)} px; the stamp at most ${stampOff.toFixed(1)} px from the wall's place`);
  assert.deepEqual(bad.slice(0, 10), [], `${bad.length} of ${n}`);
});
