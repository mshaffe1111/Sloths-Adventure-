import './loadchecks.ts';
const cs=(globalThis as any).__checks; let pm=0, pn=0;
console.log('PRINT', JSON.stringify(cs.map((c: any) => { const r = { ms: +(c.print - pm).toFixed(2), n: c.prints - pn }; pm = c.print; pn = c.prints; return r; })));
