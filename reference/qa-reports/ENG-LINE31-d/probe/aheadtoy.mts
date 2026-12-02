// probe: #18's shape hand-built (wokeToy's way) on the dark toy draft, middle Normal roll 1: a run-off piece P, a short piece Q under
// P's end where the way drops, a floor F the way reaches further on, a trunk beside his landing from F up to Q. He is flown off P's end
// at a run; the way's points: along P, onto Q walking back under P, off Q's far end onto F. Run: npx tsx .../aheadtoy.mts
const R = '/home/user/Sloths-Adventure-/';
const { onDarkToy, DRAFT } = await import(R + 'src/game/gen2/darkHarness.ts');
const { firstTimer } = await import(R + 'tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import(R + 'tools/inspect/castBots.ts');
const VX = Number(process.argv[2] ?? 200), GAP = Number(process.argv[3] ?? 130), TX = Number(process.argv[4] ?? -30), TOPUP = Number(process.argv[5] ?? 10);
await onDarkToy(async () => {
  for (const noLandAhead of [false, true]) {
    let built: any = null, lastG = '', fromF = 0, fAgain = 0, climbed = false, climbs = 0, onFloor = false, was = false, ahead = false; const path: string[] = []; let f = 0;
    const r = firstTimer(DRAFT, 1, { ...CAST_BOTS.middle.normal!, noLandAhead }, { cap: 30, onFrame(sim: any, b: any) {
      const p = sim.p;
      if (!built) {
        if (sim.e.gameTime <= 0.5) return;
        const like = sim.platforms[0], id = Math.max(...sim.platforms.map((q: any) => q.id)) + 1, Y = Math.round(p.y);
        const P = { ...like, id, x: 200, y: Y, width: 300, type: 'solid', broken: false };
        const end = P.x + P.width;
        const Q = { ...like, id: id + 1, x: end - 140, y: Y + 280, width: 180, type: 'solid', broken: false };
        const F = { ...like, id: id + 2, x: 0, y: Y + 280 + GAP, width: end + 600, type: 'solid', broken: false };
        sim.platforms.length = 0; sim.platforms.push(P, Q, F);
        const v0 = sim.vines.find((v: any) => v.vineType === 'tree_climb') ?? { swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' };
        const trunk = { ...v0, id: 9999, x: Q.x + Q.width + TX, topY: Q.y - TOPUP, bottomY: F.y, vineType: 'tree_climb' };
        sim.vines.length = 0; sim.vines.push(trunk);
        b.glowRims = []; b.glowStop = null;
        const pts = b.prog.pts, pt = (x: number, y: number) => ({ ...pts[0], x, y });
        const way = [pt(P.x + 40, Y), pt(P.x + 140, Y), pt(P.x + 240, Y), pt(end, Y), pt(Q.x + Q.width - 20, Q.y), pt(Q.x + 90, Q.y), pt(Q.x + 10, Q.y), pt(Q.x - 30, F.y), pt(Q.x - 130, F.y), pt(Q.x - 230, F.y), pt(60, F.y)];
        pts.splice(0, pts.length, ...way);
        Object.assign(b.prog, { cur: 3, hi: 3, best: 3, floor: 0, pins: [], pin: 0, pinFloor: 0 });
        sim.fly(end + 6, Y - 2, VX, 0);
        built = { Y, end, F: F.y, Q: Q.y, trunk: trunk.x };
        return;
      }
      if (b.aheadRun) ahead = true;
      if (p.grounded && Math.abs(p.y - built.F) <= 4) onFloor = true;
      const on = !!p.climbing && Math.abs(p.x - built.trunk) <= 12 && p.y < built.F - 4;
      if (on && !was && onFloor) climbs++;
      if (on && !was && lastG === 'F') { fromF++; climbed = true; }
      if (p.grounded) { const g = Math.abs(p.y - built.F) <= 4 ? 'F' : 'x'; if (g === 'F' && lastG !== 'F' && climbed) { fAgain++; climbed = false; } lastG = g; }
      was = on;
      if (++f % 15 === 0 && f < 600) path.push(`${sim.e.gameTime.toFixed(1)} ${Math.round(p.x)},${Math.round(p.y - built.Y)}${p.grounded ? 'g' : ''}${p.climbing ? 'c' : ''} k${b.prog.cur}`);
    } });
    console.log(`noLandAhead ${noLandAhead}: ahead ${ahead} climbs ${climbs} fromF ${fromF} fellAgain ${fAgain} rescues ${r.rescues} built ${JSON.stringify(built)} stuck ${JSON.stringify(r.stuck.map((s: any) => s.what))}`);
    console.log('  ' + path.join(' | '));
  }
});
