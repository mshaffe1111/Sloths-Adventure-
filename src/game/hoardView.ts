/**
 * THE LEVEL CHECK ON A LEVEL WITH A THING IN EACH HAND (twoHands.ts; levelCheck.ts validateStage hands it over; ENG-W6MUD, as behindView.ts for 9-8): its doors stand open once their shapes are filled, its ropes
 * hang once he has been up there, the last door opens when both have knocked (visit.ts). Each is walked here as it is then.
 * What it does not judge: whether he can fill them, with two hands and three things. hoardWays.ts walks that, every order of it (hoardRooms.test.ts), and tools/inspect/hoardLaw.ts plays it.
 */
import type { Platform } from './types.ts';

type Laid = { platforms: Platform[]; vines: Array<{ id: number; off?: boolean }>; hoards?: ReadonlyArray<{ doors: readonly number[]; ropes?: readonly number[] }>; visit?: { door: number } };
export function hoardView<S extends Laid>(stage: S): S {
  const h = stage.hoards; if (!h?.length) return stage;
  const doors = new Set([...h.flatMap((q) => q.doors), ...(stage.visit ? [stage.visit.door] : [])]), ropes = new Set(h.flatMap((q) => q.ropes ?? []));
  return { ...stage, platforms: stage.platforms.map((p) => (doors.has(p.id) ? { ...p, broken: true } : p)), vines: stage.vines.map((v) => (ropes.has(v.id) ? { ...v, off: undefined } : v)) };
}
