/** READ-2: where he stands on the ground in a play, about one every 700 px, for lights.cjs: npx tsx stand.ts <stage> */
const [stage] = process.argv.slice(2); const ft = await import('../../../tools/inspect/firsttimer.ts');
const o: number[][] = []; 
ft.firstTimer(stage, 1, ft.FT_KID, { knows: ['double', 'jump', 'glide'], onFrame: (sim: any) => { const p = sim.p; const f = Math.round(p.y + p.height); if (p.grounded && (!o.length || Math.abs(p.x - o[o.length - 1][0]) >= 700)) o.push([Math.round(p.x), f]); } } as any);
console.log(stage, JSON.stringify(o)); const e: any = null;
