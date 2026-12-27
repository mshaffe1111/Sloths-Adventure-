/**
 * friendThanked — ONE SMALL THING THE GAME REMEMBERS (the lead, 12-23): whether Pokey stayed beside the stone sentry he had woken till the moss went up (7-5, sentryMan.ts `thanked`), and so was thanked. In
 * 7-8 that friend is awake at his door for whoever was; else he sleeps, and is knocked awake. Kept with the game (saveFile.ts has the key: a save file carries it, a new game starts without it). It counts at
 * once, whatever happens after, and nothing takes it back: a later play in which he runs on changes nothing.
 */
export const THANKED_KEY = 'sloth_w7_thanked';
type Store = Pick<Storage, 'getItem' | 'setItem'> | null;
const store = (): Store => { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; } };
/** he has just been thanked */
export function keepThanks(s: Store = store()): void { try { if (s?.getItem(THANKED_KEY) !== '1') s?.setItem(THANKED_KEY, '1'); } catch { /* storage full or blocked: he sleeps in 7-8, and is knocked awake */ } }
export function wasThanked(s: Store = store()): boolean { try { return s?.getItem(THANKED_KEY) === '1'; } catch { return false; } }
