// ENG-WALL31-d (R-165.684, the lead's ruling 1): the STEP-ON REACH with Easy's help, measured on the real engine (RealPlay, bare world).
// A run of wood (top y) ends at x END going right; past it a cause: a 24 px bough or a 90 px block, its top `rise` px over his feet, its
// near end `gap` px past END; a floor far below. For each setting (fresh Normal, Easy, Normal right after Easy = easeInShare 1, and the
// fade's mid points 0.8 / 0.6 / 0.4 / 0.2 forced into the engine's easeIn), each shape, each rise, each input, each stage order (run first
// or cause first: lift.ts pickFloor keeps the first floor), the gap is walked in 0.25 px steps: STEPPED UP when he ends grounded with his
// feet on the cause's top (within 1 px). Prints the farthest gap still stepped up, and the physics prediction beside it:
//   reach(rise) = 2 W (STAND_SIDE + landSide a) + maxRun dt K,  K = #{k >= 1 : g dt^2 k(k-1)/2 <= 14 + catchDrop a - rise}
// (W 44, a the help as engine.ts assistNow reads it: 1 on Easy and after Easy, the stage's own early help on fresh Normal (1/6 on 3-1); g gravDown; dt 1/30; the frame his middle leaves his run is k = 1).
// usage: npx tsx probe/stepreach.mts <tree> <normal|easy|after-easy|fade:0.6> [rises comma list]
import path from 'node:path';
const [rootA, diff, risesA] = process.argv.slice(2);
const root = path.resolve(rootA);
await import(path.join(root, 'src/game/headlessDom.ts'));
const { setDifficulty, switchDifficulty } = await import(path.join(root, 'src/game/difficulty.ts'));
const fade = diff.startsWith('fade:') ? +diff.slice(5) : undefined;
if (diff === 'after-easy' || fade !== undefined) { setDifficulty('easy'); switchDifficulty('normal'); } else setDifficulty(diff as 'easy' | 'normal');
const { RealPlay } = await import(path.join(root, 'src/game/realPlay.ts'));
const { PHYS, STAND_SIDE, ASSIST } = await import(path.join(root, 'src/game/physics.ts'));
const W = 44, DTF = 1 / 30, MANTLE = 26;
const rises = (risesA ?? '8.5,9,10,11,12,13,14,15,16,17,18,19,20,21,23,25,26').split(',').map(Number);
const Y = 4000, END = 2000;
type Inp = 'held' | 'release' | 'slow' | 'nudge';
const INPUTS: Inp[] = ['held', 'release', 'slow', 'nudge'];
let help = -1;
const r = new RealPlay('3-1', 1);
const e = (r as any).e;
function fly(shape: 'bough' | 'block', rise: number, gap: number, inp: Inp, causeFirst: boolean, ph: number): boolean {
  const run = { id: 9001, x: 0, y: Y, width: END, height: 600, type: 'solid' } as any;
  const cause = { id: 9002, x: END + gap, y: Y - rise, width: 300, height: shape === 'bough' ? 24 : 90, type: 'solid' } as any;
  const floor = { id: 9003, x: 0, y: Y + 900, width: 6000, height: 40, type: 'solid' } as any;
  r.bare(causeFirst ? [cause, run, floor] : [run, cause, floor]);
  if (fade !== undefined) e.easeIn = fade;
  if (help < 0) help = e.assistNow();
  const p = e.player;
  Object.assign(p, { vx: 0, vy: 0, climbing: false, hanging: false });
  // (the phase: where his middle is on the frame he leaves the run; held/release start 240 + ph px in, slow/nudge stand ph px in)
  if (inp === 'held' || inp === 'release') r.stand(END - 240 - ph, Y);
  else r.stand(END - ph, Y);
  let released = false;
  for (let i = 0; i < 200; i++) {
    let pad: any = { right: true };
    if (inp === 'release') { if (p.x >= END) released = true; if (released) pad = {}; }
    if (inp === 'nudge') pad = i % 6 === 0 ? { right: true } : {}; // (taps: one frame of right, five of nothing)
    r.frame(pad);
    if (p.grounded && Math.abs(p.y - (Y - rise)) <= 1) return true;
    if (p.y > Y + 40) return false;
    if (p.grounded && Math.abs(p.y - Y) <= 1 && p.x > END + 60) return false;
  }
  return false;
}
const g = PHYS.gravDown, v = PHYS.maxRun;
// (the help as the engine reads it on this stage: Easy 1, after Easy max(stage help, easeIn), fresh Normal the stage's own early help,
//  physics.ts easeAssist: 1/6 on 3-1, stage 21)
if (fade !== undefined) e.easeIn = fade;
const a: number = e.assistNow();
// the LANDING catch (engine.ts onFloor: catchDrop 14 + ASSIST.catchDrop a, side STAND_SIDE + ASSIST.landSide a; prevFeet = the frame's start)
const landK = (rise: number) => { let K = 0; for (let k = 1; k < 20; k++) if (g * DTF * DTF * (k * (k - 1)) / 2 <= 14 + ASSIST.catchDrop * a - rise) K = k; return K; };
// the LIP HOIST, a block only (engine.ts solid ground blocks: half 19 = WALL_HALF, p.y <= top + forgive.mantle after the move; mantle 26 both)
const lipK = (rise: number) => { let K = -1; for (let k = 0; k < 20; k++) if (g * DTF * DTF * (k * (k + 1)) / 2 <= MANTLE - rise) K = k; return K; };
const predict = (rise: number, shape: 'bough' | 'block' = 'bough') => {
  const K = landK(rise), land = K ? 2 * W * (STAND_SIDE + ASSIST.landSide * a) + v * DTF * K : -1;
  const L = shape === 'block' && rise <= MANTLE ? lipK(rise) : -1, lip = L >= 0 ? W * (STAND_SIDE + ASSIST.landSide * a) + 19 + v * DTF * L : -1;
  return lip > land ? { reach: lip, K: L, how: `lip hoist K' ${L}` } : { reach: land, K, how: `landing K ${K}` };
};
console.log(`stepreach ${diff}: help a=${a}`);
const worst: Record<string, number> = {};
for (const shape of ['bough', 'block'] as const) for (const rise of rises) {
  const row: string[] = [];
  let far = -1, farIn = '';
  for (const inp of INPUTS) for (const cf of [false, true]) {
    let best = -1;
    const pr0 = predict(rise, shape);
    const top = Math.min(90, Math.max(pr0.reach, 2 * W * (STAND_SIDE + ASSIST.landSide * a)) + 3);
    const phases = inp === 'held' || inp === 'release' ? Array.from({ length: 20 }, (_, j) => j * 0.5) : Array.from({ length: 12 }, (_, j) => 0.5 + j);
    // (from far to near, per phase: the first gap that steps him up is that phase's farthest; the input's reach is the most over phases)
    for (const ph of phases) for (let gap = top; gap > Math.max(20, best); gap -= 0.25) if (fly(shape, rise, gap, inp, cf, ph)) { best = gap; break; }
    row.push(`${inp}${cf ? '/causeFirst' : ''} ${best < 0 ? 'never' : best.toFixed(2)}`);
    if (best > far) { far = best; farIn = `${inp}${cf ? '/causeFirst' : ''}`; }
  }
  const pr = predict(rise, shape);
  const key = `${shape}`;
  worst[key] = Math.max(worst[key] ?? -1, far);
  console.log(`${shape} rise ${rise}: farthest stepped-up gap ${far < 0 ? 'never' : far.toFixed(2)} (worst input ${farIn || '-'}); physics ${pr.reach >= 0 ? `${pr.reach.toFixed(2)} (${pr.how})` : 'never'}; ${far < 0 && pr.reach < 0 ? 'MATCH (never)' : far >= 0 && pr.reach >= 0 && pr.reach - far > 0 && pr.reach - far <= 0.75 + 1e-9 ? `MATCH (${(pr.reach - far).toFixed(2)} px under the bound: the 0.5 px phase and 0.25 px gap grid)` : far >= 0 && pr.reach >= 0 && Math.abs(pr.reach - far) <= v * DTF ? `WITHIN ONE FRAME (${(pr.reach - far).toFixed(2)} px)` : 'NO MATCH'}\n    ${row.join('; ')}`);
}
console.log(`engine assistNow ${help}; worst: ${JSON.stringify(worst)}`);
console.log('EXIT 0');
