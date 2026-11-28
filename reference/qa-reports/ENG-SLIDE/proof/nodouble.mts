// read only (ENG-SLIDE box 2): seed 13's flight without its second press, from the trace's frame before it (79.500 s), the engine's airStep;
// then overStop's stopping distance (his longest late lift-off releaseMax[1] frames, then groundStep's slide), as firsttimer.ts overStop
const root = process.argv[2];
const { airStep, groundStep } = await import(root + '/src/game/physics.ts');
const { CAST_BOTS } = await import(root + '/tools/inspect/castBots.ts');
const who = (CAST_BOTS as any).middle.easy, DT = 1 / 30, rimX = 70, top = 3975;
const b = { x: 139.8, y: 3915.0, vx: -285.0, vy: 390.0 };
let n = 0; while (b.y < top && n++ < 90) airStep(b, DT, -1);
console.log(`single press only: comes down at x ${b.x.toFixed(1)} (y ${b.y.toFixed(1)}), ${(b.x - rimX).toFixed(1)} px inside the rim at x ${rimX}, vx ${b.vx.toFixed(1)}`);
const g = { x: b.x, y: 0, vx: b.vx, vy: 0 };
for (let i = 0; i < who.releaseMax[1] && g.vx < 0; i++) groundStep(g, DT, -1);
for (let k = 0; k < 30 && g.vx < 0; k++) groundStep(g, DT, 0);
console.log(`middle Easy releaseMax ${JSON.stringify(who.releaseMax)}: his longest stop ends at x ${g.x.toFixed(1)}, ${(g.x - rimX).toFixed(1)} px inside the rim (overStop ${(g.x - rimX) * -1 > 0})`);
