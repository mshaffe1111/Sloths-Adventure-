/**
 * pieces/gaitPiece — a stage's walking giants (gait.ts; GeneratedStage.gaits) on the piece hook. Each fixed step it reads him as
 * stillness reads him (stillness.ts `moving`: a walk, a climb, a creep along a root, anything in the air), steps every giant's script,
 * and turns what happened into the game:
 *   a footfall ... the beat its data names (footBeat.ts: threads swing on it, frogs hop on it; this piece is the beat's WRITER and
 *                  resets it at its start and on a respawn), a thud, a small shake
 *   a spared miss  a rumble and one more of the beat's flashes, nothing taken
 *   a stamp ...... he is set down on the last firm print he passed (PieceHost.setBack: never a heart)
 *   a firm print . his respawn point from now on (PieceHost.respawnAt)
 *   the closing's last stamp: the wall piece it is pointed at breaks (Platform.broken), and stays broken
 * It never hurts him (no `hurts`): it is no hunter. Drawn by gaitDraw.ts. No stage id, world number, seed or x.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { gaitX, newGait, printsOf, respawnGait, setOf, stepGait, walking, type GaitDef, type GaitEvent, type GaitHero, type GaitPrint, type GaitSet, type GaitState } from '../gait.ts';
import { footBeat, resetFootBeat, type FootBeat } from '../footBeat.ts';
import { STILLNESS, moving, type StillBody } from '../stillness.ts';
import { drawGait, drawPrint, drawWall, FEET, footOffset, footStart, hindOf, newLook, type GaitLook } from '../gaitDraw.ts';
import { sound } from '../audio.ts';

/** how hard each thing shakes the view (0..1 of the camera's trauma) */
const SHAKE = { step: 0.06, spared: 0.18, stamp: 0.5, wall: 0.7 } as const;
/** a footfall is heard and felt within this many px of the view's edge */
const NEAR = 500;
/** s from the stamp's landing to his put-back: the stamp is SEEN to land (the foot down, the dust, the shake) before the view closes on
 *  him and opens at the print. (Put back on the stamp's own frame, the put-back's closing iris hid the stamp itself: the still at
 *  stamp + 0.07 s was a black screen) */
export const KNOCK_S = 0.3;

/**
 * A BRIDGE, to go the moment ENG-33A's 8-field footBeat.ts lands (the lead's ruling, 9:17 AM: FootBeat gains x, weight, walking,
 * next and every, and resetFootBeat resets all eight): until then the file on this branch is their 3-field one, taken unedited, and
 * the giant writes the other five onto the same live object under this type. Then GaitBeat is FootBeat and `resetBeat` is theirs.
 */
export type GaitBeat = FootBeat & { x: number; weight: number; walking: boolean; next: number; every: number };
function resetBeat(b: GaitBeat): void {
  resetFootBeat(b);
  b.x = 0;
  b.weight = 0;
  b.walking = false;
  b.next = Infinity;
  b.every = 0;
}

/** one giant running on the stage */
export interface GaitRun {
  def: GaitDef;
  /** the beat it writes (footBeat.ts, by its def's name: the giants of one creature share one) */
  beat: GaitBeat;
  set: GaitSet;
  s: GaitState;
  prints: GaitPrint[];
  /** how tall it stands (px: the def's, or five times his height), and how far behind the lead print its hind feet land (gaitDraw.ts hindOf) */
  tall: number;
  hind: number;
  /** where each of its four feet stands (world x; gaitDraw.ts FEET) */
  feet: number[];
  /** its pose on the frame being drawn (gaitDraw.ts gaitLook writes it) */
  look: GaitLook;
  /** game time its last stamp landed, and its last spared miss (-Infinity: none): the drawer's dust and flash */
  stampAt: number;
  sparedAt: number;
  /** a stamp's put-back still to come: when, and the print (null: none) */
  knock: { at: number; to: GaitPrint } | null;
  /** the wall piece its closing breaks, where the stage laid it (the drawer's stand-in: standing, then broken); null: no closing */
  wall: { x: number; y: number; w: number; h: number } | null;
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
  /** the beats its giants write, each once */
  private readonly beats: GaitBeat[] = [];
  /** (`stage`: the object the beats are kept by, footBeat.ts: the stage the piece runs on) */
  constructor(defs: readonly GaitDef[], private readonly easy: boolean, heroTall: number, stage: object, platforms: ReadonlyArray<{ id: number; x: number; y: number; width: number; height: number }> = []) {
    this.runs = defs.map((def) => {
      const beat = footBeat(stage, def.beat) as GaitBeat;
      if (!this.beats.includes(beat)) { this.beats.push(beat); resetBeat(beat); }
      const s = newGait(def, easy), tall = def.tall ?? 5 * heroTall, hind = hindOf(def, tall);
      const wp = def.closing ? platforms.find((q) => q.id === def.closing!.wall) : undefined;
      return { def, beat, set: setOf(def, easy), s, prints: printsOf(def), tall, hind, feet: FEET.map((_, i) => footStart(def, i, hind)), look: newLook(), stampAt: -Infinity, sparedAt: -Infinity, knock: null, wall: wp ? { x: wp.x, y: wp.y, w: wp.width, h: wp.height } : null };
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
    const h = this.read(host, dt);
    // (each beat's standing read is written again below, from the one giant of its name whose stretch he is on)
    for (const b of this.beats) { b.walking = false; b.next = Infinity; b.every = 0; }
    for (const r of this.runs) {
      const F = r.beat;
      stepGait(r.def, r.set, r.s, h, dt, r.prints, this.out);
      for (const ev of this.out) {
        switch (ev.kind) {
          case 'footfall': {
            F.steps += 1;
            F.at = host.t;
            F.weight = ev.weight;
            if (!ev.step) { F.x = ev.x; break; }
            // (the foot that was in the air is down on its print: FEET's order, one a footfall)
            const i = (r.s.feet - 1) % FEET.length;
            r.feet[i] = ev.x + footOffset(r.def, i, r.hind);
            F.x = r.feet[i];
            if (ev.weight < 2 && this.near(ev.x, host)) { sound.playLand(ev.weight < 1 ? 0.5 : 0.9); host.shake(SHAKE.step); }
            break;
          }
          case 'spared':
            F.flashes += 1;
            r.sparedAt = host.t;
            sound.playRockWarn();
            host.shake(SHAKE.spared);
            break;
          case 'stamp':
            r.stampAt = host.t;
            r.knock = { at: host.t + KNOCK_S, to: ev.to };
            sound.playBossSlam();
            host.shake(SHAKE.stamp);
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
      // (the stamp has been seen to land: he is set down on the print)
      if (r.knock && host.t >= r.knock.at - 1e-9) {
        this.knocks.push({ t: host.t, id: r.def.id, from: host.player.x, to: r.knock.to });
        host.setBack(r.knock.to.x, r.knock.to.y);
        r.knock = null;
      }
      // (the beat's standing read: the first giant of its name that is up and about)
      if (F.every === 0 && r.s.phase !== 'wait' && r.s.phase !== 'rest' && r.s.phase !== 'gone') {
        F.every = r.set.stepS;
        F.walking = walking(r.s);
        F.next = F.walking ? Math.max(0, r.set.stepS - r.s.t) : Infinity;
      }
    }
  }

  /** a lost heart or life put him back at a flag or a print (gait.ts respawnGait) */
  respawn(host: PieceHost) {
    this.lenWas = NaN;
    for (const b of this.beats) resetBeat(b);
    for (const r of this.runs) {
      r.knock = null;
      const was = r.s.phase;
      respawnGait(r.def, r.set, r.s, host.player.x, this.easy);
      if (was !== 'wait' && r.s.phase === 'wait') r.feet = FEET.map((_, i) => footStart(r.def, i, r.hind));
    }
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    for (const r of this.runs) {
      if (r.wall && layer === 'world' && r.wall.x < v.x + v.w / v.zoom + 300 && r.wall.x + r.wall.w > v.x - 300) drawWall(ctx, r.wall, r.def.dir, r.s.broke);
      // (its firm prints on the floor, those in view; the one he holds lit a little)
      if (layer === 'world') {
        const x0 = v.x - 60, x1 = v.x + v.w / v.zoom + 60;
        for (let k = 0; k < r.prints.length; k++) {
          const q = r.prints[k];
          if (q.x > x0 && q.x < x1) drawPrint(ctx, q.x, q.y, r.tall * 0.22, r.def.dir, k === r.s.last && r.s.phase !== 'rest' && r.s.phase !== 'gone');
        }
      }
      if (r.s.phase === 'gone') continue;
      const x = gaitX(r.def, r.s);
      // (off the view by more than its own length: not drawn)
      if (x < v.x - 3 * r.tall || x > v.x + v.w / v.zoom + 3 * r.tall) continue;
      drawGait(ctx, layer, r, host.t, host.player.x);
    }
  }
}

export const GAIT_PIECE: PieceKind = {
  id: 'gait',
  start(stage: GeneratedStage, host: PieceHost) {
    return stage.gaits?.length ? new GaitPiece(stage.gaits, host.easy, host.player?.height || 48, stage, stage.platforms) : null;
  },
};
