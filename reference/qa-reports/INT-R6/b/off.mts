// the bite proof: the against-the-flow skill removed for the whole file (reads false, writes ignored), so the plant must go RED
import { SKILLS } from '/home/user/wt/v6b/tools/inspect/firsttimer.ts';
Object.defineProperty(SKILLS, 'upstream', { get: () => false, set: () => {}, configurable: true, enumerable: true });
