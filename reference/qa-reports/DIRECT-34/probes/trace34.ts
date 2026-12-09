/** DIRECT-34 trace: a bot's moves across one stretch of 3-4 (argv: bot normal|easy seed x0 x1): each change of his state there */
import '../../../../src/game/headlessDom.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE } from '../../../../tools/inspect/firsttimer.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
const [bot, s, seed, a, b] = process.argv.slice(2);
const who = { kid: FT_KID, adult: FT_ADULT, child: FT_CHILD, middle: FT_MIDDLE, expert: FT_EXPERT }[bot]!;
setDifficulty(s as 'normal' | 'easy');
let last = '';
const r = firstTimer('3-4', +seed, { ...who, setting: s as 'normal' | 'easy' }, {
  cap: 600,
  onFrame: (sim) => {
    const p = sim.p as any, e = sim.e as any;
    if (p.x < +a || p.x > +b) return;
    const bar = e.pieceHost?.bar; const beat = bar ? (sim.t / bar.beat).toFixed(2) : '';
    const st = `${p.grounded ? 'ground' : p.hanging || e.ropeId ? 'hang' : 'air'} vx ${Math.round(p.vx)}`;
    if (st !== last) { console.log(`t ${sim.t.toFixed(2)} (beat ${beat}) x ${Math.round(p.x)} y ${Math.round(p.y)} ${st}`); last = st; }
  },
});
console.log(`END ${r.end} rescues ${r.rescues} time ${r.time.toFixed(1)}`);
