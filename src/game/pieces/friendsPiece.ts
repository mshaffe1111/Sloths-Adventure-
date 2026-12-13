/**
 * pieces/friendsPiece — THE FRIENDS' CHIMNEY on the piece hook (friends.ts; ENG-39C B5, 3-9 beat 9; direct/lay.ts lays it). When he
 * reaches the foot the friends come, bottom to top, each once its want is calmed (PieceHost.wantOut), and each piece is made real the
 * step its friend lands:
 *   a step     its platform (laid broken) made whole
 *   a root     a Rope hung in the stage through PieceHost.addRope (the engine's own list): he hangs and creeps it
 *   a light    its light (a hole in the dark, pieces/darkLights.ts, laid at r 0) opens to its full reach, and its ledge (laid broken) is
 *              made whole: the light is the key to the top hold
 * A respawn: every piece whose want is calmed is in place at once (friends.ts friendsRespawn), nothing replays. Drawn on 'world', behind
 * him. It never hurts him.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { FRIENDS, comeU, friendOn, friendRope, friendsFocus, friendsRespawn, friendsStep, newFriendsRun, type FriendLaid, type FriendsLaid, type FriendsRun } from '../friends.ts';
import { addDarkLight, darkZoneAt, darkZones, type DarkLight } from './darkLights.ts';
import { drawBatsRoot, drawLitLedge, drawPangolinStep, drawSalamanderHome, warmFriendsArt } from '../friendsArt.ts';
import type { Wire } from '../puzzleKit.ts';
import type { Rope } from '../types.ts';
import { focusHero } from '../cameraFollow.ts';

/** the lights this piece put in a stage's dark (taken out again when the stage starts again: darkLights.ts) */
const OURS = new WeakSet<object>();

interface Chimney {
  f: FriendsLaid;
  run: FriendsRun;
  /** each light piece's light in the dark (by piece index) */
  lights: Array<DarkLight | undefined>;
  /** each root piece's rope once hung */
  ropes: Array<Rope | undefined>;
}

export class FriendsPiece implements StagePiece {
  readonly kind = 'friends';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly chimneys: Chimney[];
  private readonly landed: number[] = [];
  private host: PieceHost | null = null;
  private readonly on = (w: Wire): boolean => friendOn(w, (id) => !!this.host?.wantOut?.(id));

  constructor(stage: GeneratedStage, rows: readonly FriendsLaid[]) {
    const dark = darkZones(stage.zones, OURS);
    // (a stage started again starts with no friend come: its steps and ledges not there, the roots an earlier run hung taken down, in
    //  place: the engine holds the stage's own lists)
    const plats = new Set(rows.flatMap((f) => f.pieces.flatMap((p) => (p.plat !== undefined ? [p.plat] : []))));
    for (const p of stage.platforms) if (plats.has(p.id)) p.broken = true;
    if (stage.ropes) for (let i = stage.ropes.length - 1; i >= 0; i--) if (OURS.has(stage.ropes[i])) stage.ropes.splice(i, 1);
    this.chimneys = rows.map((f) => ({
      f,
      run: newFriendsRun(f),
      lights: f.pieces.map((p) => {
        if (p.kind !== 'light') return undefined;
        const y = p.floor - FRIENDS.crackUp;
        const z = darkZoneAt(dark, p.x, y);
        return z ? addDarkLight(z, { x: p.x, y, r: 0 }, OURS) : undefined;
      }),
      ropes: f.pieces.map(() => undefined),
    }));
    warmFriendsArt();
  }

  /** make piece `i` of a chimney real: its platform whole, its root hung */
  private land(c: Chimney, i: number, host: PieceHost) {
    const p: FriendLaid = c.f.pieces[i];
    if (p.plat !== undefined) {
      const pl = host.platforms.find((q) => q.id === p.plat);
      if (pl) pl.broken = false;
    }
    if (p.kind === 'root' && !c.ropes[i] && host.addRope) {
      const { id: _id, ...r } = friendRope(p, 0);
      c.ropes[i] = host.addRope(r);
      OURS.add(c.ropes[i]!);
    }
  }

  step(dt: number, host: PieceHost) {
    this.host = host;
    for (const c of this.chimneys) {
      friendsStep(c.f, c.run, host.t, host.player.x, this.on, this.landed);
      for (const i of this.landed) this.land(c, i, host);
      // (each light: a small glow as it climbs, then its full reach over FRIENDS.glow s once home)
      c.f.pieces.forEach((p, i) => {
        const l = c.lights[i];
        if (!l || p.kind !== 'light') return;
        const q = c.run.pieces[i];
        l.r = q.phase === 'away' ? 0 : q.phase === 'coming' ? FRIENDS.climbGlow : FRIENDS.climbGlow + (p.r - FRIENDS.climbGlow) * Math.min(1, (host.t - q.landed) / FRIENDS.glow);
      });
      // (the coming friend and its piece kept in the view with him, between the HUD band and the view's foot, both settings: the
      //  engine's own framing rule, PieceHost.frame (a walking giant's: the view eases wider as far as a readable Pokey allows, then
      //  back); friends.ts friendsFocus. Sideways the root hangs 311 over the step he stands on, more than the usual view holds under
      //  the HUD: the bats brought it along the top edge, under the HUD (DIRECT-39; ENG-BAT). Framed by its HEIGHT only: across, the
      //  view follows him as anywhere (the root's near end is ahead of him in the usual lead), so it never widens for the bats' path)
      const fb = friendsFocus(c.f, c.run, host.t, host.player.x, host.player.y);
      if (fb) {
        const me = focusHero(host.player.x, host.player.y);
        host.frame({ x0: me.x0, y0: Math.min(me.y0, fb.y0), x1: me.x1, y1: Math.max(me.y1, fb.y1) });
      }
    }
  }

  respawn(host: PieceHost) {
    this.host = host;
    for (const c of this.chimneys) {
      friendsRespawn(c.f, c.run, host.t, this.on, this.landed);
      for (const i of this.landed) this.land(c, i, host);
    }
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 400, x1 = v.x + v.w / v.zoom + 400;
    for (const c of this.chimneys) {
      c.f.pieces.forEach((p, i) => {
        const q = c.run.pieces[i];
        // (the crack stands there dark from the start; every other piece is not there until its friend comes)
        if (q.phase === 'away' && p.kind !== 'light') return;
        const u = comeU(q, host.t);
        if (p.kind === 'steps' && p.x > x0 && p.x < x1) drawPangolinStep(ctx, p.x, p.floor, p.from, u, FRIENDS.roll, host.t, FRIENDS.step.curl);
        if (p.kind === 'root' && p.x1 > x0 && p.x0 < x1) drawBatsRoot(ctx, p.x0, p.x1, p.floor - p.up, u, FRIENDS.fly, host.t, (-c.f.dir) as 1 | -1);
        if (p.kind === 'light' && p.x > x0 && p.x < x1) {
          const lit = q.phase === 'landed' ? Math.min(1, (host.t - q.landed) / FRIENDS.glow) : 0;
          drawSalamanderHome(ctx, p.x, p.floor, p.from ?? -1, u, lit, FRIENDS.walk, host.t);
          if (p.ledge && q.phase === 'landed') drawLitLedge(ctx, p.ledge.x - p.ledge.w / 2, p.ledge.y, p.ledge.w, lit);
        }
      });
    }
  }
}

export const FRIENDS_PIECE: PieceKind = {
  id: 'friends',
  start(stage: GeneratedStage) {
    return stage.friends?.length ? new FriendsPiece(stage, stage.friends) : null;
  },
};
