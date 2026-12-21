// DIRECT-47B: + the rocks' rest, the third fork, lip F's catch and climb, the shrine (the +15 s plan's beats)
// Usage: npx tsx shots47.mts <repoOrWorktree> <normal|easy> -> PB_SHOTS for pagebot47.mjs: one still per beat of 4-7, by the level's own
// marks (MARKS_47), each a stretch of x he passes (the first poll inside it takes the still)
const [root, setting = 'normal'] = process.argv.slice(2);
const { MARKS_47 } = await import(root + '/src/game/direct/level47.ts');
const M = MARKS_47[setting];
const run = (n: string) => M.runs.find((r: any) => r.name === n).run.pts;
const S: Array<[string, number, number, number?]> = [
  ['1-top', M.spawn.x - 100, M.spawn.x + 200],
  ['2-rest-moss-line', M.mossSay.x + 140, M.mossSay.x + 420],
  ['4-lipB-leaf-over-catch', M.lipB.x + 120, M.lipB.x + 380],
  ['4b-leaf-gap', M.lipC.x + 200, M.lipC.x + 450],
  ['5-fork-roads-line', M.fork.x - 160, M.fork.x - 20],
  ['6-rest-pool-panel', M.pool[0], M.pool[1]],
  ['6b-leaf-fork', M.fork2.x + 60, M.fork2.x + 300],
  ['7-rock-shadow', M.rocks[0] - 700, M.rocks[0] - 450],
  ['7-spray-lift', M.sprayLip.x + 150, M.sprayLip.x + 450],
  ['7b-climb', M.climbTop[0] - 80, M.climbTop[0] + 10, M.ledgeD[2] - 450],
  ['7c-leaf-chain', M.chainSpray[0], M.chainSpray[1]],
  ['8-long-one-fall', run('the long one')[0].x + 2500, run('the long one')[0].x + 2900],
  ['7-rocks-rest', M.rocksFlat[0] + 100, M.rocksFlat[1] - 50],
  ['8-fork3', M.fork3.x - 200, M.fork3.x + 60],
  ['8-pipe', M.pipeLip.x - 200, M.pipeLip.x + 120],
  ['8b-three-rocks', M.rocks3[1] - 120, M.rocks3[1] + 60],
  ['9-lipF-catch', M.catchF[0] + 250, M.catchF[1] - 100],
  ['9-lipF-climb', M.last[0] - 80, M.last[0] + 10, M.catchF[2] - 450],
  ['9-shrine-edge', M.exit.x - 250, M.exit.x - 60],
];
console.log(S.map(([n, a, b, y]) => `${n}:${Math.round(a)}:${Math.round(b)}${y === undefined ? '' : `:${Math.round(y)}`}`).join(','));
