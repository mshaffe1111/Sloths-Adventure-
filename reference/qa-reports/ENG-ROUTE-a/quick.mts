// The route model's quick seconds for every guarded stage (rollGuard.test.ts's own stages and rolls), one JSON line per roll, with a
// hash of the route's geometry (each seg's kind and ends): two trees give the same hash exactly when the route did not move.
//   npx tsx reference/qa-reports/ENG-ROUTE-a/quick.mts <tree> <world|all> [easy] [--only id,id] [--skip id,id]
const T = process.argv[2];
const W = process.argv[3] ?? 'all';
const easy = process.argv.includes('easy');
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1].split(',') : null; };
const only = arg('--only'), skip = arg('--skip') ?? [];
await import(`${T}/src/game/headlessDom.ts`);
const { generateAllLevels } = await import(`${T}/src/game/worldsData.ts`);
const { buildRoll, isClimb, hash, RULES } = await import(`${T}/tools/inspect/eraRoll.ts`);
const { findRoute } = await import(`${T}/tools/inspect/route.ts`);
const { sampleRoute, findBeats } = await import(`${T}/tools/inspect/beats.ts`);
const { rollVariants } = await import(`${T}/tools/inspect/era.ts`);
const ROLLS: number[] = rollVariants(10, 1028);
const STAGES = generateAllLevels().filter((c: any) => c.worldIndex <= 4 && c.objectiveType !== 'boss_lair' && c.id !== '4-D'
  && (W === 'all' || String(c.worldIndex) === W) && (!only || only.includes(c.id)) && !skip.includes(c.id));
for (const c of STAGES) {
  for (const v of ROLLS) {
    const t0 = Date.now();
    try {
      const st = buildRoll(c, v, easy);
      // (guardRoll's own quick: the route to the goal's stops, then the beats' total; goalTargets is not exported, so pickRoute's quick)
      const { pickRoute } = await import(`${T}/tools/inspect/eraRoll.ts`);
      const q = pickRoute(c.objectiveType, st).quick;
      const segs = q.route.segs as any[];
      const geo = hash(segs.map((s) => `${s.kind}:${Math.round(s.x0)},${Math.round(s.y0)},${Math.round(s.x1)},${Math.round(s.y1)}`).join(';'));
      const kinds: Record<string, number> = {};
      for (const s of segs) kinds[s.kind] = (kinds[s.kind] ?? 0) + 1;
      console.log(JSON.stringify({ id: c.id, v, easy, quick: +q.time.toFixed(2), move: +segs.reduce((a, s) => a + s.dt, 0).toFixed(2), floor: RULES.minSeconds - (isClimb(c, st) ? RULES.climbShort : 0), traced: q.route.traced, presumed: q.route.presumedHops, segs: segs.length, geo, kinds, ms: Date.now() - t0 }));
    } catch (e) {
      console.log(JSON.stringify({ id: c.id, v, easy, threw: String((e as Error).message).slice(0, 160), ms: Date.now() - t0 }));
    }
  }
}
