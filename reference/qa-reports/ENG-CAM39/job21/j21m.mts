// job 21: the sideways camera on a real bot run, base vs ROOM UP: the bot (expert, Normal) plays the stage; every frame the camera's y.
//   npx tsx j21m.ts <tree root> <stage> <seed> <seconds>
const [root, id, seedS, capS] = process.argv.slice(2);
const { FirstTimerRun, FT_EXPERT, freshPhone } = await import(`${root}/tools/inspect/firsttimer.ts`);
const { GameEngine } = await import(`${root}/src/game/engine.ts`);
freshPhone(FT_EXPERT.setting);
const run: any = new FirstTimerRun(id, +seedS, FT_EXPERT, { cap: +capS });
const e: any = run.sim.e;
Object.assign(e, { viewCssW: 844, viewCssH: 390 });
e.applyZoom();
const U = (GameEngine.prototype as any).updateCamera;
const ys: number[] = [], pulls: number[] = [];
e.updateCamera = function (...a: unknown[]) { const r = U.apply(this, a); ys.push(this.camera.y); pulls.push(this.camUpPull ?? 0); return r; };
run.play();
let travel = 0, step = 0, at = 0;
for (let i = 1; i < ys.length; i++) { const d = Math.abs(ys[i] - ys[i - 1]); travel += d; if (d > step) { step = d; at = i; } }
const secs = ys.length / 30;
console.log(JSON.stringify({ id, seed: +seedS, frames: ys.length, secs: +secs.toFixed(1), x: Math.round(run.sim.p.x), travelPerSec: +(travel / secs).toFixed(1), maxStep: +step.toFixed(2), maxStepAt: +(at / 30).toFixed(2), upFrames: pulls.filter((p) => p > 0).length }));
