/** The game's side of the front page (front.ts, which lies in index.html): what its buttons ask for, and what it may be told. */
import type { Layout } from './layout.ts';
import type { FrontState } from './state.ts';

export type FrontDoing = 'start' | 'map' | 'story' | 'satchel' | 'howto' | 'sound' | 'settings' | 'check' | 'refresh';
export interface FrontApi {
  /** the game is up and the buttons are its own ('sloth-front-ready' is sent on window then) */
  ready: boolean;
  pair: HTMLCanvasElement;
  /** the buttons are the game's from now on; a tap that came before is done at once */
  connect(f: (d: FrontDoing) => void): void;
  disconnect(f: (d: FrontDoing) => void): void;
  /** the words that change: the check for updates, a newer build, sound asleep till the first touch */
  say(w: { check?: string; fresh?: boolean; wait?: boolean; muted?: boolean }): void;
  /** his progress was written: read it again (a new ground is laid in when it has come) */
  refresh(): void;
  show(): void;
  hide(): void;
  /** a stage is starting: the ground's picture goes (4 MB unpacked, 8 in the finished game); `wake` has it back, before the page is shown again */
  rest(): void;
  wake(): Promise<unknown>;
  /** the buttons step away before the next screen comes */
  leave(): void;
  /** a pop-up is over the page */
  cover(on: boolean): void;
  /** the living pair draws its canvas itself from now on (or no longer: the still comes back) */
  live(on: boolean): void;
  layout(): Layout;
  state(): FrontState;
  pics(name: string): Promise<HTMLImageElement | null>;
}
declare global { interface Window { __front?: FrontApi } }
/** null in a toy's page and in the tests */
export const front = (): FrontApi | null => (typeof window !== 'undefined' ? window.__front ?? null : null);
