/**
 * PUT BACK WITH THE THUMB STILL DOWN, HE STANDS TILL IT IS A NEW PUSH (engine.ts oldThumb, freshThumb.ts; DIRECT-59, 12-24): a hand that only holds on would stand there for good. A person sees that he
 * stands: `sees` s after it began the thumb comes off, a tenth of a second, and pushes again. For every hand that plays the engine without a screen: the bots (tools/inspect/firsttimer.ts), a level
 * owner's own (tools/difficulty), a test's. The game itself does not use it. A hand that waits by choice sends no push, and nothing is lifted.
 */
import { DT, type Pad } from './realPlay.ts';

export class PushAgain {
  private stood = 0;
  private offT = 0;
  constructor(private readonly engine: unknown, /** how long till he sees that he stands (s) */ private readonly sees: number) {}
  /** every pad of the hand goes through here, just before the frame it is for */
  pad(pad: Pad): Pad {
    const old = (this.engine as { oldThumb?: { holds(): boolean } }).oldThumb?.holds() ?? false;
    this.stood = old && (pad.left || pad.right) ? this.stood + DT : 0;
    if (this.stood >= this.sees) this.offT = 0.1;
    if (this.offT <= 1e-9) return pad;
    this.offT -= DT;
    return { ...pad, left: false, right: false };
  }
}
