/**
 * THE SHELTER IN VIEW SIDEWAYS (ENG-CAM39 job 12, the lead's ruling (c) 12-14: a camera rule, never a level that dodges the HUD). 4-1 teaches
 * "grit falls, a rock is coming, get under the ledge": the shelter is an OVERHANG, a shelf over the floor he stands on (direct/lay.ts
 * Beat.rocks: a shelf over a rock's column is an overhang, and a rock never falls there). Sideways the slab sat partly behind the HUD band:
 * the player could not see the roof he is told to get under. Here, on the claw toy (direct/clawHarness.ts, 4-82: the same shelf 4-1 lays,
 * a lip of the face 30 px thick over the ledge, with its loose rock a step before it), sideways: under the overhang, and coming to it
 * with the rock between, its drawn lip's top is under the band at every frame and he is whole in view. Upright the view already holds it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { GameEngine } from './engine.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CLAW_TOY, CLAW_ROW as T, clawToyLayout } from './direct/clawHarness.ts';
import { HUD_BAND, HERO_HEAD } from './cameraFollow.ts';

type Eng = {
  camera: { x: number; y: number; viewportWidth: number; viewportHeight: number };
  player: { x: number; y: number };
  updateCamera: () => void; viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void; stop(): void;
};

/** the overhang's drawn top: its lip picture's top (the toy lays it 12 px over the shelf's top), and the shelf's underside */
const shelfTop = T.ledge - T.overhangUp;
const lipTop = shelfTop - 12;
const shelfFoot = shelfTop + 30;

/** under it (its middle and near both ends), and coming to it a step before the rock, the rock between him and it */
const SPOTS = [T.overhang[0] + 30, (T.overhang[0] + T.overhang[1]) / 2, T.overhang[1] - 30, T.rock.x - 150];

for (const setting of ['normal', 'easy'] as const) {
  for (const [w, h] of [[844, 390], [780, 360]] as const) {
    test(`4-82 ${setting} ${w}x${h}: under the overhang, and coming to it with the rock between, its lip and underside are under the HUD band and he is whole`, () => {
      setDifficulty(setting);
      DIRECT_LEVELS[CLAW_TOY] = { id: CLAW_TOY, layouts: [{ normal: clawToyLayout('normal'), easy: clawToyLayout('easy') }] };
      try {
        for (const x of SPOTS) {
          const r = withFixtureConfig(threadFixtureLevel(CLAW_TOY), () => new RealPlay(CLAW_TOY, 1));
          const e = r.e as unknown as Eng;
          e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
          e.viewCssW = w;
          e.viewCssH = h;
          e.introT = 99;
          e.applyZoom();
          try {
            r.stand(x, T.ledge);
            // (the view eases there: at most CAM_RISE_STEP a frame, then the aim's own ease)
            for (let i = 0; i < 120; i++) r.frame();
            for (let i = 0; i < 45; i++) {
              r.frame();
              const band = HUD_BAND.land / e.zoom;
              const cam = e.camera;
              const where = `he at x ${x}, frame ${i}: view y ${Math.round(cam.y)}..${Math.round(cam.y + cam.viewportHeight)}, band ${Math.round(band)}; the lip's top ${lipTop} draws ${Math.round(lipTop - cam.y)} into the view`;
              assert.ok(lipTop - cam.y >= band - 0.5, `${where}: under the HUD band`);
              assert.ok(shelfFoot <= cam.y + cam.viewportHeight, `${where}: its underside in view`);
              assert.ok(e.player.y - HERO_HEAD >= cam.y + band - 0.5 && e.player.y <= cam.y + cam.viewportHeight, `${where}: he is whole in view (feet ${Math.round(e.player.y)})`);
            }
          } finally {
            e.stop();
          }
        }
      } finally {
        delete DIRECT_LEVELS[CLAW_TOY];
        setDifficulty('normal');
      }
    });
  }
}

/**
 * JOB 12b (the lead's ruling on job 12's stills: Dot's "Under the ledge, quick!" card hid the ledge it names, the left half of 4-1's first
 * shelter sideways). Her card keeps off the shelter's ROOF as job 2 made it keep off the wants: the guide's view carries it among its
 * keep-outs (engine.ts guideView -> GuideView.wants; cameraFollow.ts shelterRoof), so it is in the animals she keeps off (dangerRects) AND
 * in the law every clear spot beats (lawRects), and a card that covers it is seen (cardOnWant) and placed again (DotGuide.tsx, job 9a).
 * From the REAL engine's view of the claw toy, both shapes, at the teach moment (a step before the rock) and under the shelf.
 */
for (const [w, h] of [[844, 390], [390, 844]] as const) {
  test(`job 12b, 4-82 ${w}x${h}: the shelter's roof is a keep-out of her card (danger and law), and a card over it is placed again`, async () => {
    const { emptyGuideView } = await import('./dotGuideView.ts');
    const { cardOnWant, dangerRects, lawRects } = await import('./dotGuidePerch.ts');
    type Rect = { x0: number; y0: number; x1: number; y1: number };
    const holds = (a: Rect, b: Rect) => a.x0 <= b.x0 && a.x1 >= b.x1 && a.y0 <= b.y0 && a.y1 >= b.y1;
    setDifficulty('normal');
    DIRECT_LEVELS[CLAW_TOY] = { id: CLAW_TOY, layouts: [{ normal: clawToyLayout('normal'), easy: clawToyLayout('easy') }] };
    try {
      for (const x of [T.rock.x - 150, (T.overhang[0] + T.overhang[1]) / 2]) {
        const r = withFixtureConfig(threadFixtureLevel(CLAW_TOY), () => new RealPlay(CLAW_TOY, 1));
        const e = r.e as unknown as Eng & { guideView(out: unknown): unknown };
        e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
        e.viewCssW = w;
        e.viewCssH = h;
        e.introT = 99;
        e.applyZoom();
        try {
          r.stand(x, T.ledge);
          for (let i = 0; i < 120; i++) r.frame();
          const v = e.guideView(emptyGuideView()) as ReturnType<typeof emptyGuideView>;
          // (the roof on the screen: its drawn lip's top to its underside, across its span)
          const toS = (wx: number, wy: number) => ({ x: (wx - v.camX) * v.zoom, y: (wy - v.camY) * v.zoom });
          const a = toS(T.overhang[0], lipTop), b = toS(T.overhang[1], shelfFoot);
          const roof: Rect = { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
          const where = `he at x ${x}: the roof on screen ${JSON.stringify(roof)}`;
          assert.ok(dangerRects(v, []).some((k) => holds(k, roof)), `${where}: kept out of her card (dangerRects)`);
          assert.ok(lawRects(v, [], 24).some((k) => holds(k, roof)), `${where}: in the law (lawRects)`);
          // (a card over its left half, where 4-1's teach card sat on the base: seen, so the guide places it again)
          const cw = Math.min(360, w - 40);
          assert.ok(cardOnWant(v, roof.x0 - cw / 2, (roof.y0 + roof.y1) / 2, cw, 86), `${where}: a card over it is seen (cardOnWant)`);
        } finally {
          e.stop();
        }
      }
    } finally {
      delete DIRECT_LEVELS[CLAW_TOY];
    }
  });
}

/**
 * JOB 12c (found in job 13's stills, 4-1 sideways under shelter 1 at x 1996: the card sat ON the roof though the roof was a keep-out). On
 * the widened sideways view the law's keep-outs (the way ahead, the spot he acts on) cover most of the screen: every spot cost ~1e6, and a
 * corner of the roof was the cheapest. The card's own subject (her view's wants: a wanting animal, the answer she points at, the shelter's
 * roof) is a MUST: covering it costs more than any other law keep-out (placeBubble's `must`). Placed as DotGuide places her hovering card
 * and, when it covers a keep-out, places it again (job 9a), from the REAL engine's view of the claw toy under the shelf (it reproduces).
 */
for (const [w, h] of [[844, 390], [780, 360]] as const) {
  test(`job 12c, 4-82 ${w}x${h}: under the shelf, her card covers neither the roof nor him, though the law fills the screen`, async () => {
    const { emptyGuideView } = await import('./dotGuideView.ts');
    const P = await import('./dotGuidePerch.ts');
    type Rect = { x0: number; y0: number; x1: number; y1: number };
    const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
    setDifficulty('normal');
    DIRECT_LEVELS[CLAW_TOY] = { id: CLAW_TOY, layouts: [{ normal: clawToyLayout('normal'), easy: clawToyLayout('easy') }] };
    try {
      const x = (T.overhang[0] + T.overhang[1]) / 2;
      const r = withFixtureConfig(threadFixtureLevel(CLAW_TOY), () => new RealPlay(CLAW_TOY, 1));
      const e = r.e as unknown as Eng & { guideView(out: unknown): unknown };
      e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
      e.viewCssW = w;
      e.viewCssH = h;
      e.introT = 99;
      e.applyZoom();
      try {
        r.stand(x, T.ledge);
        for (let i = 0; i < 120; i++) r.frame();
        const v = e.guideView(emptyGuideView()) as ReturnType<typeof emptyGuideView>;
        const toS = (wx: number, wy: number) => ({ x: (wx - v.camX) * v.zoom, y: (wy - v.camY) * v.zoom });
        const a = toS(T.overhang[0], lipTop), b = toS(T.overhang[1], shelfFoot);
        const roof: Rect = { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
        // (as DotGuide.tsx: its danger rects and Pokey, the law, the soft way ahead, the pickups, and the must)
        const rects = P.dangerRects(v, []);
        const law = P.lawRects(v, [], 24);
        const soft = P.softAhead(v, []);
        const pick = P.pickupRects(v, []);
        const must = P.wantRects(v, []);
        const safe = P.fallbackSafeArea(w, h);
        const dot = P.hoverSpot(v);
        const cw = 360, ch = 86;
        const place = P.placeBubble as unknown as (...a: unknown[]) => { x: number; y: number };
        let pb = place(dot.x, dot.y, cw, ch, safe, [...rects, P.pokeyRect(v, 12)], ['above', 'left', 'right', 'below'], 26, [P.pokeyRect(v, 24)], 26, P.pokeyRect(v, 24), law, soft, pick, must);
        if (P.cardOnWant(v, pb.x, pb.y, cw, ch)) {
          const pr = P.pokeyRect(v, 4);
          pb = place((safe.rect.x0 + safe.rect.x1) / 2, (safe.rect.y0 + safe.rect.y1) / 2, cw, ch, safe, [], ['above', 'below', 'left', 'right'], 0, [pr], 0, pr, law, soft, pick, must);
        }
        const card: Rect = { x0: pb.x, y0: pb.y - P.BUBBLE_TAG_H, x1: pb.x + cw, y1: pb.y + ch };
        const where = `he at x ${x}: the roof on screen ${JSON.stringify(roof)}, the card ${JSON.stringify(card)}`;
        assert.ok(!overlaps(card, roof), `${where}: the card covers the shelter's roof`);
        assert.ok(!overlaps(card, P.pokeyRect(v, 0)), `${where}: the card covers him`);
      } finally {
        e.stop();
      }
    } finally {
      delete DIRECT_LEVELS[CLAW_TOY];
    }
  });
}
