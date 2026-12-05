/**
 * pieces/gaitPiece — a stage's walking giants (gait.ts; GeneratedStage.gaits) on the piece hook. Each fixed step it reads him as
 * stillness reads him (stillness.ts `moving`: a walk, a climb, a creep along a root, anything in the air), steps every giant's script,
 * and turns what happened into the game:
 *   a footfall ... the stage's beat (footfalls.ts, PieceHost.footfalls: threads swing on it, frogs hop on it), a thud, a small shake
 *   a spared miss  a rumble and the beat's flash, nothing taken
 *   a stamp ...... he is set down on the last firm print he passed (PieceHost.setBack: never a heart)
 *   a firm print . his respawn point from now on (PieceHost.respawnAt)
 *   the closing's last stamp: the wall piece it is pointed at breaks (Platform.broken), and stays broken
 * It never hurts him (no `hurts`): it is no hunter. Drawn by gaitDraw.ts. No stage id, world number, seed or x.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { gaitX, newGait, printsOf, respawnGait, setOf, stepGait, walking, type GaitDef, type GaitEvent, type GaitHero, type GaitPrint, type GaitSet, type GaitState } from '../gait.ts';
import { land } from '../footfalls.ts';
import { STILLNESS, moving, type StillBody } from '../stillness.ts';
import { drawGait, FEET, footOffset, footStart } from '../gaitDraw.ts';
import { sound } from '../audio.ts';

/** how hard each thing shakes the view (0..1 of the camera's trauma) */
const SHAKE = { step: 0.06, spared: 0.18, stamp: 0.5, wall: 0.7 } as const;
/** a footfall is heard and felt within this many px of the view's edge */
const NEAR = 500;

/** one giant running on the stage */
export interface GaitRun {
  def: GaitDef;
  set: GaitSet;
  s: GaitState;
  prints: GaitPrint[];
  /** where each of its four feet stands (world x; gaitDraw.ts FEET) */
  feet: number[];
  /** game time its last stamp landed, and its last spared miss (-Infinity: none): the drawer's dust and flash */
  stampAt: number;
  sparedAt: number;
}

export class GaitPiece implements StagePiece {
  readonly kind = 'gait';
  // (its body stands behind him; its legs are drawn over him: gaitDraw.ts)
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly runs: GaitRun[];
  /** every stamp that set him back: when, which giant, from where to where (the tests and the recorder) */
  readonly knocks: Array<{ t: number; id: number; from: number; to: GaitPrint }> = [];
  private readonly hero: GaitHero = { x: 0, y: 0, grounded: false, airborne: false, moving: false };
  private readonly body: StillBody = { vx: 0, vy: 0, grounded: false, holding: false, hanging: false };
  private readonly out: GaitEvent[] = [];
  /** the length of the liana he swings on, the step before (its change is his climb: the swing itself is the vine moving, not him) */
  private lenWas = NaN;
  constructor(defs: readonly GaitDef[], private readonly easy: boolean) {
    this.runs = defs.map((def) => {
      const s = newGait(def, easy);
      return { def, set: setOf(def, easy), s, prints: printsOf(def), feet: FEET.map((_, i) => footStart(def, i)), stampAt: -Infinity, sparedAt: -Infinity };
    });
  }

  /** him, as stillness reads him (the same read the stage's cast gets, engine.ts stepCast) */
  private read(host: PieceHost, dt: number): GaitHero {
    const p = host.player, b = this.body, h = this.hero;
    const len = p.isVineSwinging ? p.swingLength ?? 0 : NaN;
    b.vx = p.vx;
    b.vy = p.isVineSwinging ? (Number.isFinite(this.lenWas) ? (len - this.lenWas) / Math.max(dt, 1e-3) : 0) : p.vy;
    this.lenWas = len;
    b.grounded = p.grounded;
    b.holding = !!(p.climbing || p.isVineSwinging || p.hanging);
    b.hanging = !!p.hanging;
    h.x = p.x;
    h.y = p.y;
    h.grounded = p.grounded;
    h.airborne = !p.grounded && !b.holding;
    h.moving = moving(b, STILLNESS[this.easy ? 'easy' : 'normal']);
    return h;
  }

  private near(x: number, host: PieceHost): boolean {
    const v = host.view;
    return x > v.x - NEAR && x < v.x + v.w / v.zoom + NEAR;
  }

  step(dt: number, host: PieceHost) {
    const h = this.read(host, dt), F = host.footfalls;
    let live: GaitRun | null = null;
    for (const r of this.runs) {
      stepGait(r.def, r.set, r.s, h, dt, r.prints, this.out);
      for (const ev of this.out) {
        switch (ev.kind) {
          case 'footfall': {
            if (!ev.step) { land(F, host.t, ev.x, ev.weight); break; }
            // (the foot that was in the air is down on its print: FEET's order, one a footfall)
            const i = (r.s.feet - 1) % FEET.length;
            r.feet[i] = ev.x + footOffset(r.def, i);
            land(F, host.t, r.feet[i], ev.weight);
            if (ev.weight < 2 && this.near(ev.x, host)) { sound.playLand(ev.weight < 1 ? 0.5 : 0.9); host.shake(SHAKE.step); }
            break;
          }
          case 'spared':
            F.flashAt = host.t;
            r.sparedAt = host.t;
            sound.playRockWarn();
            host.shake(SHAKE.spared);
            break;
          case 'stamp':
            r.stampAt = host.t;
            this.knocks.push({ t: host.t, id: r.def.id, from: host.player.x, to: ev.to });
            sound.playBossSlam();
            host.shake(SHAKE.stamp);
            host.setBack(ev.to.x, ev.to.y);
            break;
          case 'print':
            host.respawnAt(ev.at.x, ev.at.y);
            break;
          case 'break': {
            r.stampAt = host.t;
            const wall = host.platforms.find((q) => q.id === ev.wall);
            if (wall) wall.broken = true;
            sound.playBossSlam();
            sound.playCrumble();
            host.shake(SHAKE.wall);
            break;
          }
        }
      }
      if (!live && r.s.phase !== 'wait' && r.s.phase !== 'rest' && r.s.phase !== 'gone') live = r;
    }
    // (the beat's standing read: the one giant whose stretch he is on)
    F.walking = !!live && walking(live.s);
    F.next = live && F.walking ? Math.max(0, live.set.stepS - live.s.t) : Infinity;
    F.every = live ? live.set.stepS : 0;
  }

  /** a lost heart or life put him back at a flag or a print (gait.ts respawnGait) */
  respawn(host: PieceHost) {
    this.lenWas = NaN;
    for (const r of this.runs) {
      const was = r.s.phase;
      respawnGait(r.def, r.set, r.s, host.player.x, this.easy);
      if (was !== 'wait' && r.s.phase === 'wait') r.feet = FEET.map((_, i) => footStart(r.def, i));
    }
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    for (const r of this.runs) {
      if (r.s.phase === 'gone') continue;
      const x = gaitX(r.def, r.s), tall = r.def.tall ?? 5 * host.player.height;
      // (off the view by more than its own length: not drawn)
      if (x < v.x - 3 * tall || x > v.x + v.w / v.zoom + 3 * tall) continue;
      drawGait(ctx, layer, r, tall, host.t);
    }
  }
}

export const GAIT_PIECE: PieceKind = {
  id: 'gait',
  start(stage: GeneratedStage, host: PieceHost) {
    return stage.gaits?.length ? new GaitPiece(stage.gaits, host.easy) : null;
  },
};
