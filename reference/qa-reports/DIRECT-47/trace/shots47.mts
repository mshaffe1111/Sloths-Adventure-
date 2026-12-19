// Usage: npx tsx shots47.mts <repoOrWorktree> <normal|easy> -> PB_SHOTS for pagebot47.mjs: one still per beat of 4-7, by the level's own
// marks (MARKS_47), each a stretch of x he passes (the first poll inside it takes the still)
const [root, setting = 'normal'] = process.argv.slice(2);
const { MARKS_47 } = await import(root + '/src/game/direct/level47.ts');
const M = MARKS_47[setting];
const run = (n: string) => M.runs.find((r: any) => r.name === n).run.pts;
const S: Array<[string, number, number]> = [
  ['top', M.spawn.x - 100, M.spawn.x + 200],
  ['first-slide', run('first')[0].x + 60, run('first')[0].x + 400],
  ['moss-line', M.mossSay.x, M.mossSay.x + 200],
  ['dip', run('long slopes')[1].x - 120, run('long slopes')[1].x + 120],
  ['lipA-throw', M.lipA.x + 40, M.lipA.x + 200],
  ['lipB-leaf', M.lipB.x + 150, M.lipB.x + 400],
  ['leaf-gap2', M.lipC.x + 200, M.lipC.x + 450],
  ['roads-line', M.roadsSay.x, M.roadsSay.x + 200],
  ['fork', M.fork.x - 160, M.fork.x - 20],
  ['past-fork', M.fork.x + 250, M.fork.x + 500],
  ['pool', M.pool[0] + 300, M.pool[0] + 600],
  ['panel', M.panel.x, M.panel.x + 150],
  ['rock-line', M.rockSay.x, M.rockSay.x + 200],
  ['rock-shadow', M.rocks[0] - 700, M.rocks[0] - 450],
  ['rock-jump', M.rocks[0] - 60, M.rocks[0] + 60],
  ['halfway', M.half.x, M.half.x + 250],
  ['spray-glide', M.sprayLip.x + 150, M.sprayLip.x + 450],
  ['catch-climb', M.ledgeD[1] - 80, M.ledgeD[1] + 10],
  ['chain-spray', M.chainSpray[0], M.chainSpray[1]],
  ['long-one-fall', run('the long one')[0].x + 2500, run('the long one')[0].x + 2900],
  ['pipe', M.pipeLip.x - 200, M.pipeLip.x + 120],
  ['three-rocks', M.rocks3[1] - 120, M.rocks3[1] + 60],
  ['last-floor', M.last[0] + 150, M.last[0] + 450],
  ['last-lip', M.exit.x - 30, M.exit.x + 40],
];
console.log(S.map(([n, a, b]) => `${n}:${Math.round(a)}:${Math.round(b)}`).join(','));
