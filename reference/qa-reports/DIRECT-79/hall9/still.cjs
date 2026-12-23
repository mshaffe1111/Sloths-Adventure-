// NOBODY MAY STAND WHERE NOTHING COMES (the lead, 6:11 PM). He runs somewhere (or never moves), and then stands, for every part, every kindness, both settings, every 8 px.
// Counted: SEES, the longest time in which nothing at all happens (no sinking, no going over, no new hand, no step of the three, no leaning over), bar 4 s; and ENDS, the longest till it sinks or goes over,
// bar 9 s. `node still.cjs`: exit 1 over a bar. `node still.cjs step=40 each=1` tries other numbers
const R = require('./rule.cjs'), { B, PARTS, brow, step, breathOf } = R; let bad = 0; for (const a of process.argv.slice(2)) { const [k, v] = a.split('='); B[k] = +v; }
for (const easy of [false, true]) for (const moves of [true, false]) { let worst = [0], home = 0, all = 0, sec = 0, sees = 0, slow = 0; const over6 = [];
  for (let n = 0; n < 5; n++) for (let here = 0; here < 5; here++) for (let x = -216; x <= 216; x += 8) for (const wait of moves ? [0, 1.6, 3] : [0]) {
    const s = brow(easy), dt = 1 / 60; s.n = n; s.y = n * B.notch; s.here = here; s.x = moves ? PARTS[n][1] * 200 : x; s.log = [[0, s.x]]; const d = s.x < 0 ? 1 : -1; s.three.forEach((q, i) => (q.x = Math.max(-224, Math.min(224, s.x + d * 32 * (i + 1)))));
    let quiet = 0, long = 0, qs = 0, ls = 0, y = s.y, lost = 0, there = !moves; all++;
    while (s.t < 60 && s.n === n && !s.done) { const go = moves && !there && s.part && s.part.t > breathOf(s) + wait; let dir = 0; if (go) { dir = Math.sign(x - s.x); if (Math.abs(x - s.x) < 6) { there = true; dir = 0; } }
      step(s, dt, dir); const news = (s.still >= B.still && !s.moved) || s.y !== y || s.lost !== lost || s.back > 0 || (s.part && s.part.t < breathOf(s) + .4) || !there; y = s.y; lost = s.lost; quiet = news ? 0 : quiet + dt; long = Math.max(long, quiet); qs = news || s.ev.includes('step') ? 0 : qs + dt; ls = Math.max(ls, qs); } sees = Math.max(sees, ls); if (ls > 4) slow++;
    if (s.n > n) { home++; sec += s.t; } if (long > 9) over6.push(`${PARTS[n][0]}/${here}/x${x}`); if (long > worst[0]) worst = [long, PARTS[n][0], 'lost here ' + here, 'x ' + x, 'after ' + wait]; }
  bad += over6.length + slow; console.log(`${easy ? 'Easy  ' : 'Normal'} ${moves ? 'runs there, stands ' : 'never moves        '} ${all} places: SEES something after ${sees.toFixed(1)} s at worst; ENDS after ${worst[0].toFixed(1)} s at worst (${worst.slice(1).join(', ')}), over 9 s in ${over6.length}; the part comes home in ${home}${home ? `, ${(sec / home).toFixed(0)} s` : ''}`); }
process.exit(bad ? 1 : 0);
