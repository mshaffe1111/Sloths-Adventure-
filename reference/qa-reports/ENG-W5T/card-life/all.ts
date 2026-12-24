import fs from 'node:fs';
const [tree, id, out] = process.argv.slice(2);
const { linesSaid, PLAYS } = await import(`${tree}/tools/inspect/linesSaid.ts`);
const R = PLAYS.map(([b, s, h, v]: string[]) => { const t0 = Date.now(); try { return { play: `${b} ${s} ${h} ${v}`, ...linesSaid(id, b, s, { upright: h === 'upright', played: v === 'played' }), ms: Date.now() - t0 }; } catch (e) { return { play: `${b} ${s} ${h} ${v}`, error: String(e).slice(0, 200) }; } });
fs.writeFileSync(out, JSON.stringify(R));
