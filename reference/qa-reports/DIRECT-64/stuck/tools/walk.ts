await import('../../../../../src/game/headlessDom.ts');
const { openLevel } = await import('../../../../../tools/engine/stuckcheck.ts');
const [id, set, X, Y, ...ks] = process.argv.slice(2);
for (const k of ks) { const s = openLevel(id, set as never, 1); s.safe = false; s.stand(+X, +Y); const row: string[] = [];
  for (let n = 0; n < 300; n++) { const c = n % 45; s.frame({ left: k.includes('l'), right: k.includes('r'), down: k.includes('d'), up: k.includes('u'), jump: k.includes('j') && c < 40, press: k.includes('j') && (c === 0 || c === 12) }); s.p.hp = s.p.maxHp; if (n % 20 === 0) row.push(`${s.p.x | 0},${s.p.y | 0}${s.p.grounded ? '' : '~'}${s.died ? '!' : ''}`); }
  console.log(k, row.join(' ')); }
process.exit(0);
