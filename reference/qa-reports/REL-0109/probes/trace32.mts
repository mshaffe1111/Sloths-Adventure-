// REL-0109: castBots' own run of 3-5 middle Easy seed 32 (castRun's exact firstTimer call), every stuck/rescue/put-back with its time
const root = process.argv[2];
const { CAST_BOTS } = await import(`${root}/tools/inspect/castBots.ts`);
const { firstTimer } = await import(`${root}/tools/inspect/firsttimer.ts`);
const r: any = firstTimer('3-5', 32, CAST_BOTS.middle.easy, { cap: 1200, dotSetting: true });
console.log('end', r.end, 'time', r.time, 'rescues', r.rescues, 'rescueXs', JSON.stringify(r.rescueXs));
for (const s of r.stuck) console.log('STUCK', JSON.stringify(s));
console.log('softFalls', JSON.stringify(r.softFalls ?? []));
console.log('harms', JSON.stringify(r.harms ?? []));
