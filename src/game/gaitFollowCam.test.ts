/**
 * THE FOLLOW CAMERA, UPRIGHT (ENG-33E): following a giant that walks his way, on an upright phone the view LEADS TOWARD IT. He stands
 * toward the back of the screen and the view holds his feet, its hind legs and rump, and the place its next hind foot comes down
 * (the print whose shadow he must keep off), eased out inside the giant's cap and never snapped. The real engine with its own camera
 * running, 390x844, Normal and Easy, on both toy rows (direct/gaitHarness.ts). Sideways, and upright under one that walks TOWARD
 * him, the piece asks for what it always asked: him.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GIANT_FRAME } from './bossCamera.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { GAIT_LEVEL, GAIT_TOY, REST_LEVEL, TOY, UNDER, gaitCfg } from './direct/gaitHarness.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';
import type { DirectLevel } from './direct/lay.ts';
import { FOOT_HALF, gaitX } from './gait.ts';
import { FOLLOW_PRINT, GaitPiece, followEdge, followSpan, has, rearmost, type GaitRun } from './pieces/gaitPiece.ts';

const UPRIGHT = { w: 390, h: 844 } as const, SIDEWAYS = { w: 844, h: 390 } as const;
type Setting = 'normal' | 'easy';

/** the real engine on a toy row with its own camera running (realPlay.ts turns it off), at a phone's size */
function rig(size: { w: number; h: number }) {
  const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
  sim.useRealInput();
  const e = sim.e;
  delete e.updateCamera;
  e.canvas.getBoundingClientRect = () => ({ width: size.w, height: size.h, left: 0, top: 0 });
  e.resizeCanvas();
  const piece = (e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!;
  return { sim, e, piece };
}
interface Seen { frames: number; held: number; worstCam: number; worstWide: number; maxWide: number; minShare: number; maxShare: number; shadows: number; shadowsHeld: number; trod: number; misses: number }

/** an honest follower on a row for `secs`: he walks while it walks and he is a pace behind its hindmost foot, stands in its stops */
function follow(level: DirectLevel, setting: Setting, size: { w: number; h: number }, secs: number, stopAt: (r: GaitRun) => boolean): Seen {
  setDifficulty(setting);
  try {
    return withGaitToy(() => {
      const { sim, e, piece } = rig(size);
      sim.stand(760, TOY.floor);
      const seen: Seen = { frames: 0, held: 0, worstCam: 0, worstWide: 0, maxWide: 1, minShare: 1, maxShare: 0, shadows: 0, shadowsHeld: 0, trod: 0, misses: 0 };
      let settle = 0;
      for (let f = 0; f < 30 * secs; f++) {
        const r = piece.runs.find((q) => has(q)) ?? piece.runs[0];
        if (stopAt(r)) break;
        const behind = sim.p.x < rearmost(r) - 60, walks = r.s.phase === 'walk' || r.s.phase === 'home';
        const camWas = e.camera.x as number, wideWas = e.frameWide as number, xWas = sim.p.x;
        sim.frame({ right: walks && behind && r.beat.walking });
        const cam = e.camera, vw = cam.viewportWidth as number;
        // (the view's own move this frame, his walk taken out: what the camera did)
        // (the stage's opening frames are the usual camera finding him: not this view's)
        if (f >= 5) seen.worstCam = Math.max(seen.worstCam, Math.abs((cam.x as number) - camWas - (sim.p.x - xWas)));
        seen.worstWide = Math.max(seen.worstWide, Math.abs((e.frameWide as number) - wideWas));
        seen.maxWide = Math.max(seen.maxWide, e.frameWide as number);
        // (following: it walks or is stopped on its script and he is behind its hindmost foot, within a screen of it)
        const following = (r.s.phase === 'walk' || r.s.phase === 'stop') && sim.p.x < rearmost(r) && rearmost(r) - sim.p.x < 260;
        settle = following ? settle + 1 : 0;
        if (settle < 75) continue;
        seen.frames++;
        const edge = followEdge(r), left = cam.x as number, right = left + vw;
        const ok = sim.p.x - 40 >= left && edge <= right && rearmost(r) - FOOT_HALF * r.tall >= left;
        if (ok) seen.held++;
        const share = (sim.p.x - left) / vw;
        seen.minShare = Math.min(seen.minShare, share);
        seen.maxShare = Math.max(seen.maxShare, share);
        // (a hind foot in the air with its shadow showing: the print it comes down on is in the view)
        const L = piece.landing(r);
        if (L && L.left <= r.set.shadow && r.s.foot % 2 === 1 && r.s.phase === 'walk') {
          seen.shadows++;
          if (L.x - L.half >= left && L.x + L.half <= right) seen.shadowsHeld++;
        }
      }
      seen.trod = piece.runs.reduce((n, q) => n + q.trod, 0);
      seen.misses = piece.runs.reduce((n, q) => n + q.s.misses, 0);
      return seen;
    }, level);
  } finally {
    setDifficulty('normal');
  }
}

for (const [name, level] of [['the first toy row', GAIT_LEVEL], ['the rest-and-wake row', REST_LEVEL]] as const) {
  test(`UPRIGHT, following on ${name}: the view holds his feet, its hind legs and rump and the place its next hind foot lands, every frame once it has eased; he is toward the back of the screen; never a snap (Normal and Easy)`, () => {
    for (const setting of ['normal', 'easy'] as const) {
      const s = follow(level, setting, UPRIGHT, 60, (r) => r.s.phase === 'rest' || r.s.phase === 'asleep' || !!r.def.closing);
      const tag = `${name}, ${setting}:`;
      assert.ok(s.frames > 500, `${tag} ${s.frames} frames following, the view eased`);
      assert.equal(s.held, s.frames, `${tag} him, its hindmost foot and the place its next hind foot lands were all in the view on ${s.held} of ${s.frames} frames`);
      assert.ok(s.shadows > 40 && s.shadowsHeld === s.shadows, `${tag} a hind foot's shadowed print was in the view on ${s.shadowsHeld} of the ${s.shadows} frames one showed`);
      assert.ok(s.maxShare <= 0.4, `${tag} he stands toward the back of the screen: at most ${s.maxShare.toFixed(2)} of the way across (at least ${s.minShare.toFixed(2)})`);
      assert.ok(s.maxWide > 1.05 && s.maxWide <= GIANT_FRAME.max, `${tag} eased out to ${s.maxWide.toFixed(3)}, inside the cap ${GIANT_FRAME.max}`);
      assert.ok(s.worstWide <= (GIANT_FRAME.max - 1) * GIANT_FRAME.rateOut / 30 + 1e-9, `${tag} the pull-out never snapped: its largest step ${s.worstWide.toFixed(4)}`);
      // (the engine holds a framed view's own move to 11 px a frame, engine.ts CAM_RISE_STEP; the pull-out opening about him adds up to 3)
      assert.ok(s.worstCam <= 14, `${tag} the view never jumped: its largest move in a frame, his own walk taken out, ${s.worstCam.toFixed(1)} px`);
      assert.deepEqual([s.trod, s.misses], [0, 0], `${tag} feet on him, misses`);
    }
  });
}

test('what the piece asks for: upright and behind one that walks his way, the box runs from him to where its next hind foot lands; sideways, and upright under one that walks TOWARD him, it is him alone, as before', () => {
  const ask = (size: { w: number; h: number }, standAt: (r: GaitRun) => number, run: number) => withGaitToy(() => {
    const { sim, e, piece } = rig(size);
    const r = piece.runs[run];
    let box: { x0: number; x1: number } | null = null;
    const host = e.pieceHost as { frame(b: { x0: number; x1: number; y0: number; y1: number }): void };
    const was = host.frame.bind(host);
    host.frame = (b) => { box = { x0: b.x0, x1: b.x1 }; was(b); };
    for (let f = 0; f < 90; f++) { box = null; sim.stand(standAt(r), TOY.floor); sim.frame({}); }
    return { box: box as { x0: number; x1: number } | null, x: sim.p.x, edge: followEdge(r), span: followSpan(r), walks: r.s.phase };
  });
  const behind = (r: GaitRun) => rearmost(r) - 100;
  const up = ask(UPRIGHT, behind, 0);
  assert.ok(up.box && Math.abs(up.box.x1 - up.edge) < 1e-6 && Math.abs(up.box.x0 - Math.min(up.x - 70, up.edge - up.span)) < 1e-6 && up.box.x0 <= up.x - 70 && up.box.x1 > up.x + 300, `upright, following: from behind him (${up.box?.x0.toFixed(0)}, he at ${up.x.toFixed(0)}) to ${up.box?.x1.toFixed(0)}, where its next hind foot lands`);
  const side = ask(SIDEWAYS, behind, 0);
  assert.deepEqual(side.box, { x0: side.x - 70, x1: side.x + 70 }, 'sideways: him alone');
  // (the one that walks toward him, the under-belly beat: he stands on its stretch in front of its head as it comes)
  const under = ask(UPRIGHT, (r) => Math.max(UNDER.from + 60, gaitX(r.def, r.s) - 300), 1);
  assert.notEqual(under.walks, 'wait');
  assert.deepEqual(under.box, { x0: under.x - 70, x1: under.x + 70 }, 'upright, facing him: him alone');
  assert.ok(FOLLOW_PRINT > 0);
});

test('it comes on GENTLY: he walks up behind it from out of its frame\'s reach, and as the view turns toward it its move never changes by more than 4.5 px from one frame to the next (Normal and Easy)', () => {
  for (const setting of ['normal', 'easy'] as const) {
    setDifficulty(setting);
    try {
      withGaitToy(() => {
        const { sim, e, piece } = rig(UPRIGHT);
        const r = piece.runs[0];
        // (far behind it, where no box is asked; then he walks up to it. It has not set off: nothing moves but him and the view)
        sim.stand(60, TOY.floor);
        let was = 0, change = 0, most = 0, on = 0;
        for (let f = 0; f < 300; f++) {
          const camWas = e.camera.x as number, xWas = sim.p.x;
          sim.frame(f < 60 ? {} : { right: sim.p.x < 600 });
          const move = (e.camera.x as number) - camWas - (sim.p.x - xWas);
          if (f > 45) { change = Math.max(change, Math.abs(move - was)); most = Math.max(most, Math.abs(move)); }
          was = move;
          if (r.follow > 0 && r.follow < 1) on++;
        }
        assert.equal(r.s.phase, 'wait');
        assert.equal(r.follow, 1, 'the view has turned all the way toward it');
        assert.ok(on >= 20, `it took ${on} frames to turn (0.9 s is 27)`);
        assert.ok(change <= 4.5, `${setting}: the view's move changed by at most ${change.toFixed(2)} px from one frame to the next (its largest move ${most.toFixed(1)} px)`);
        assert.ok((e.frameWide as number) > 1.3, `and it has eased out (${(e.frameWide as number).toFixed(3)})`);
      });
    } finally {
      setDifficulty('normal');
    }
  }
});
