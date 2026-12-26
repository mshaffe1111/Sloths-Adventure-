await import('../../../../../src/game/headlessDom.ts');
const { openLevel } = await import('../../../../../tools/engine/stuckcheck.ts');
const [id, set, X, Y, secs = '40', runs = '10'] = process.argv.slice(2);
let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
for (let r = 0; r < +runs; r++) { const s = openLevel(id, set as never, 1); s.safe = false; s.stand(+X, +Y); let hold: any = {}, left = 0; const seen: number[] = [];
  for (let n = 0; n < +secs * 30; n++) { if (left-- <= 0) { left = 4 + rnd() * 25 | 0; const d = rnd(); hold = { left: d < .4, right: d >= .4 && d < .8, jump: rnd() < .5 }; } 
    s.frame({ ...hold, press: hold.jump && left % 11 === 10 }); s.p.hp = s.p.maxHp; if (s.p.grounded) { const y = Math.round(s.p.y); if (seen.at(-1) !== y) seen.push(y); } }
  console.log(r, `end ${s.p.x | 0},${s.p.y | 0}`, 'hi', Math.min(...seen), 'lo', Math.max(...seen), seen.slice(0, 26).join(' ')); }
process.exit(0);
