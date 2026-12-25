import './headlessDom.ts';
import { flown, hangAt, onward, throwAt, TROOP, wayAt } from './troop.ts';
import { troopLevelLayout } from './direct/troopHarness.ts';
const rows = troopLevelLayout('normal').beats[0].troop!.monkeys.map((m) => ({ ...m, dozes: undefined })) as any[];
const at = (i: number, f: number, lean: number, v: number) => { const m = rows[i], a = hangAt(f, lean), d = wayAt(f); return { x: m.x + Math.sin(a) * TROOP.L, y: m.y + Math.cos(a) * TROOP.L, vx: d * Math.cos(a) * v, vy: -d * Math.sin(a) * v }; };
const N = 150, best = (hit: boolean[]) => { let b = 0, r = 0; for (let k = 0; k < N * 2; k++) { r = hit[k % N] ? r + 1 : 0; b = Math.max(b, Math.min(r, N)); } return (b / N) * 1.5; };
const win = (i: number, lean: number, lo: number) => { const on = onward(rows, i).filter((k) => !rows[k].back), V = 700 + 160 * lean; return best(Array.from({ length: N }, (_, k) => { const f = (k / N) * Math.PI * 2; if (lo >= V || lean === 0) return on.includes(flown(rows, i, at(i, f, lean, V), 0).by); for (let v = V; v >= lo - 1e-6; v -= 20) if (on.includes(flown(rows, i, at(i, f, lean, v), 0).by)) return true; return false; })); };
rows.forEach((m, i) => { if (m.sits || m.asleep || m.back || m.chain) return; const k = onward(rows, i).find((q) => !rows[q].back)!, L = [0, 0.25, 0.5, 0.75, 1], line = (lo: number) => L.map((l) => win(i, l, lo).toFixed(2)).join(' '); console.log(`${i}`.padStart(2), `${Math.round(rows[k].x - m.x)},${Math.round(m.y - rows[k].y)}`.padEnd(9), 'today', line(9999), '| to 700', line(700), '| to 600', line(600), '| to 500', line(500)); });
