/**
 * notThere — A PICTURE THE SERVER SAYS IS NOT THERE (the lead, 12-30; ENG-W6LEAF). Every release gives a changed picture a new address and takes the old one away. A page left open renews itself at the title and on the
 * map (App.tsx, updates.ts), but he can go from one level straight to the next: there the old page asked for a picture that is gone, and the title card waited for it like for a slow one (7-1: 26 s in place of 5).
 *
 *   not there     the server answers 404. No answer at all is a poor line and is waited for as ever (pictureHold.ts)
 *   renew         while the title card is up nothing is lost yet: when a newer version is really out (updates.ts version.json), the page renews itself and comes back to the same level, on the same settings
 *   once          from one version it renews itself here once and never again, whatever comes of it (sessionStorage; where that cannot be kept, not at all). Never in play, never offline, never in the Android app,
 *                 whose files are on the phone
 *   given up      no newer version, or renewed already: the card does not wait for that picture any longer, and the level opens
 */
import { storeBuild } from './appShell.ts';
import { applyUpdate, checkForUpdate } from './updates.ts';
import { BUILD_TIME } from './version.ts';

/** the version this page renewed itself from, and the level it is to come back to */
const FROM = 'sloth_card_from', BACK = 'sloth_card_back';
/** the longest the new version's worker is waited for on the card (ms) */
export const RENEW_MS = 6000;

/** what the world outside is to this file (a test puts its own in) */
export interface Outside { status(url: string): Promise<number | null>; newer(): Promise<boolean>; renew(): void; store(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null; online(): boolean; app(): boolean; version: string }
const real: Outside = {
  // (HEAD: the offline store answers only for whole files, so this one asks the server itself)
  status: async (url) => { try { return (await fetch(url, { method: 'HEAD', cache: 'no-store' })).status; } catch { return null; } },
  newer: async () => (await checkForUpdate()) === 'new',
  renew: () => void applyUpdate(RENEW_MS),
  store: () => { try { return window.sessionStorage; } catch { return null; } },
  online: () => typeof navigator === 'undefined' || navigator.onLine !== false,
  app: storeBuild,
  version: BUILD_TIME,
};
let out: Outside = real;
export const setOutside = (o: Partial<Outside> | null): void => { out = o ? { ...real, ...o } : real; gone.clear(); asking.clear(); card = null; };

/** the title card that is up: its level, whether play has begun, and how to keep the level from opening once the page is on its way out */
interface Card { id: string; live: () => boolean; hold: () => void; tried: boolean }
let card: Card | null = null;
const gone = new Set<string>(), asking = new Set<string>();

/** the title card of level `id` is up, until cardDown or the next one */
export function cardUp(id: string, live: () => boolean, hold: () => void): void {
  card = { id, live, hold, tried: false };
  gone.clear();
}
/** the level opens, or he has left before it did (pictureHold.ts watchPictures: every way out of a start ends there) */
export const cardDown = (): void => { card = null; };
/** the server has said so of this address: the card does not wait for it */
export const isGone = (url: string): boolean => gone.has(url);

/** a file did not come, under a card: is it not there, or is the line poor? (in play nobody asks) */
export async function didNotCome(url: string, status?: number): Promise<void> {
  const c = card;
  if (!c || c.live() || out.app() || !out.online() || gone.has(url) || asking.has(url)) return;
  asking.add(url);
  const s = status ?? (await out.status(url));
  asking.delete(url);
  if (s !== 404 || card !== c) return;
  if (!(await renewed(c)) && card === c) gone.add(url);
}
let trying: Promise<boolean> | null = null;
/** the page on its way to the new version (true), or not: then what is missing is given up. Many pictures can be missing at once: one answer for all */
function renewed(c: Card): Promise<boolean> {
  if (c.tried && !trying) return Promise.resolve(false);
  c.tried = true;
  if (trying) return trying;
  const mine = (trying = tryRenew(c).catch(() => false)), over = () => { if (trying === mine) trying = null; };
  void mine.then(over);
  return mine;
}
async function tryRenew(c: Card): Promise<boolean> {
  const st = out.store();
  if (!st || !out.version || st.getItem(FROM) === out.version || !(await out.newer())) return false;
  // (he may stand in the level by now: then it stays as it is)
  if (card !== c || c.live() || !out.online()) return false;
  st.setItem(FROM, out.version);
  if (st.getItem(FROM) !== out.version) return false;
  st.setItem(BACK, c.id);
  c.hold();
  out.renew();
  return true;
}
/** the page has just renewed itself from a title card: the level to go back to, told once; else null */
export function backTo(): string | null {
  try { const st = out.store(), id = st?.getItem(BACK) ?? null; if (id) st!.removeItem(BACK); return id; } catch { return null; }
}
