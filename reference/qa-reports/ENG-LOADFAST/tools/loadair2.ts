import './loadchecks.ts';
const cs=(globalThis as any).__checks; let prev:any={};
for (const [i,c] of cs.entries()) { const d:any={}; for (const k in c.air) d[k]=+(c.air[k]-(prev[k]??0)).toFixed(1); prev=c.air; console.log('#'+(i+1), c.ms.toFixed(1), JSON.stringify(d)); }
