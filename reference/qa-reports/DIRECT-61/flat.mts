import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
const { build61 } = await import('/home/user/Sloths-Adventure-/src/game/direct/level61.ts');
const L: any = build61('normal'); const F = L.beats.flatMap((b: any) => [...(b.floors ?? []), ...(b.water ?? []).flatMap((w: any) => (w.kind === 'gray' ? (w.roots ?? []).map((r: any) => ({ x0: r.x0, x1: r.x1, y: w.y - r.up })) : []))]).filter((f: any) => f.y < 1601 && !(f.thin > 100)), C = L.beats.flatMap((b: any) => (b.water ?? []).filter((w: any) => w.kind === 'clear'));
let flat = 0, long = 0, run = 0, y0 = NaN, swim = 0; const runs: string[] = [];
const end = (x: number) => { if (run >= 500) { long += run; runs.push(`${x - run}-${x}`); } run = 0; };
for (let x = 0; x < L.width; x += 10) { const on = F.filter((f: any) => x >= f.x0 && x < f.x1), wet = C.some((w: any) => x >= w.x0 && x < w.x1); if (wet) swim += 10; if (on.length === 1 && !wet) { flat += 10; if (on[0].y !== y0) end(x); y0 = on[0].y; run += 10; } else { end(x); y0 = NaN; } }
end(L.width); console.log('width', L.width, 'swim', swim, 'dry single road', flat, (100 * flat / L.width).toFixed(0) + '%', 'held 500+ on one height', long, (100 * long / L.width).toFixed(0) + '%', runs.join(' '));
