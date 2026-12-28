export interface RiseLook { x: number; y: number; g: boolean; at: number; ys: number[]; log: string[]; [k: string]: unknown }
export function riseState(e: unknown): RiseLook | null;
export function riseHand(q0: RiseLook | null, io: object, o?: { hand?: string; eager?: boolean; own?: boolean; rnd?: () => number }): { look(q: RiseLook): Generator<unknown, void, unknown>; top: number; ends(f: number): boolean; section(f: number): { base: number; roof: number }; eager: Map<string, string>; /** flicks in an open shaft that did not lift him: where */ flat: string[] };
