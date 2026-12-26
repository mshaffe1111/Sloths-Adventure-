/**
 * greatDoor — THE FIRST DOOR of World 7 (7-1 beat 1, DIRECT-62): a great face in a wall, asleep, its mouth shut, and a doorstep that is its toe. He treads on the toe: it gives
 * a finger's width and NOTHING happens. The breath of every stone (faceStone.ts) goes by, in which he gives up and turns to something else, and then, behind him, one eye opens and looks
 * at him; and it yawns, and its mouth stays open. Once awake it never sleeps again. It cannot hurt him. Pure; run by pieces/greatDoorPiece.ts.
 */
import type { Platform } from './types.ts';

export const DOOR = {
  /** its size, and its mouth's (px): the wall he walks through is as deep as the face is wide */
  w: 250, h: 340, mouth: 150,
  /** the toe gives this much (px), in the picture; the lip of the open mouth he steps over */
  gives: 5, lip: 5,
  /** one eye opens this long before the mouth begins to (s), and the mouth takes this long */
  eye: 1, yawn: 0.9,
  /** he is by it within this (px from its middle): the view holds him and the whole face; and its eye waits for him to be, so that nobody misses it */
  by: 520,
} as const;

/** `x`: the face's middle; `toe`: the doorstep's middle, before the wall */
/** (`back`: the view holds this much of the road before the toe with the face, so that what lies there to go back for is seen from the toe; none by itself) */
export interface GreatDoorRow { x: number; floor: number; toe: number; toeW?: number; back?: number }
export interface GreatDoorLaid { x: number; floor: number; toe: number; toeW: number; jaw: number; back?: number }

export function greatDoorFaults(d: GreatDoorRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const out: string[] = [], at = `the great door at x ${d.x}`, half = (d.toeW ?? 90) / 2;
  if (!floors.some((f) => Math.abs(f.y - d.floor) < 1 && f.x0 <= Math.min(d.toe - half, d.x - DOOR.w / 2) && f.x1 >= d.x + DOOR.w / 2)) out.push(`${at}: no floor laid at y ${d.floor} from its toe through its mouth`);
  if (d.toe + half > d.x - DOOR.w / 2) out.push(`${at}: its toe at x ${d.toe} lies in its wall`);
  if (d.x - DOOR.w / 2 - d.toe > 160) out.push(`${at}: its toe is ${Math.round(d.x - DOOR.w / 2 - d.toe)} px before it: no doorstep (160)`);
  return out;
}
/** its two platforms: the face over the mouth, and the jaw that shuts it */
export function layGreatDoor(d: GreatDoorRow, put: (p: Omit<Platform, 'id'>) => Platform): GreatDoorLaid {
  const x = d.x - DOOR.w / 2;
  put({ x, y: d.floor - DOOR.h, width: DOOR.w, height: DOOR.h - DOOR.mouth, type: 'solid', art: 'kit' } as Omit<Platform, 'id'>);
  const jaw = put({ x, y: d.floor - DOOR.mouth, width: DOOR.w, height: DOOR.mouth, type: 'solid', art: 'kit', shuts: true } as Omit<Platform, 'id'>);
  return { x: d.x, floor: d.floor, toe: d.toe, toeW: d.toeW ?? 90, jaw: jaw.id, ...(d.back ? { back: d.back } : {}) };
}

export interface GreatDoorRun { phase: 'asleep' | 'breath' | 'eye' | 'yawn' | 'awake'; t: number; breath: number; on: boolean; blink: number; /** he has gone through it: the view is his again */ through: boolean }
export const newGreatDoorRun = (): GreatDoorRun => ({ phase: 'asleep', t: 0, breath: 0, on: false, blink: 0, through: false });
export type GreatDoorEvent = 'trod' | 'eye' | 'yawn' | 'open' | 'blink' | null;
export function stepGreatDoor(r: GreatDoorRun, dt: number, on: boolean, breathS: number, by = true): GreatDoorEvent {
  const trod = on && !r.on, go = (phase: GreatDoorRun['phase'], ev: GreatDoorEvent): GreatDoorEvent => { r.phase = phase; r.t = 0; return ev; };
  r.on = on;
  r.blink = Math.max(0, r.blink - dt);
  r.t += dt;
  const eps = dt * 0.01;
  if (r.phase === 'asleep') { if (!trod) return null; r.breath = breathS; return go('breath', 'trod'); }
  if (r.phase === 'breath') return by && r.t >= r.breath - eps ? go('eye', 'eye') : null;
  if (r.phase === 'eye') return r.t >= DOOR.eye - eps ? go('yawn', 'yawn') : null;
  if (r.phase === 'yawn') return r.t >= DOOR.yawn - eps ? go('awake', 'open') : null;
  if (trod) { r.blink = 0.18; return 'blink'; }
  return null;
}
const ease = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
/** how it looks: its two eyes' lids (0 shut .. 1 round), the one nearer him first; how far its mouth is open; how far the toe is down */
export function greatDoorLook(r: GreatDoorRun): { near: number; far: number; mouth: number; toe: number } {
  const shut = r.blink > 0 ? 0 : 1;
  if (r.phase === 'asleep') return { near: 0, far: 0, mouth: 0, toe: 0 };
  if (r.phase === 'breath') return { near: 0, far: 0, mouth: 0, toe: Math.min(1, r.t / 0.12) };
  // (a yawn screws its eyes up)
  if (r.phase === 'eye') return { near: ease(r.t / 0.35), far: 0, mouth: 0, toe: 1 };
  if (r.phase === 'yawn') { const u = r.t / DOOR.yawn; return { near: 1 - 0.75 * Math.sin(u * Math.PI), far: 0.6 * ease((u - 0.6) / 0.4), mouth: ease(u), toe: 1 }; }
  return { near: shut, far: shut * (0.6 + 0.4 * ease(r.t / 1.5)), mouth: 1, toe: 1 };
}
