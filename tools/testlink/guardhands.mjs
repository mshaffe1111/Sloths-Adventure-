/**
 * ONE PERSON'S FINGERS AT ANY GUARDIAN: the one hand file of both players, guardplay.mjs (his toy page) and guardreal.mjs (the real game, from the map to the goal card). ENG-W6HERD's hands, with ENG-W5G's leaf, ENG-W6BASKET's
 * pull, ENG-W5F's duck. What is right to do comes from the guardian's own cast (GuardianCast.knows, a GuardDoes); this does it late, as that person is, and sends real touches through the browser. A new move goes in HERE, once.
 *   PEOPLE: who can play. MOVES: every word of GuardDoes these hands know; a cast that asks for another is told of it by name (`unknown`), and does not stand still for five minutes like a stuck level.
 *   hands({ cdp, width, height, P, rnd, see }): `see` looks at the page again (the same q the loop has: t, up, still, does).
 *     knows(q)  one turn of who plays it as the cast says; true: his thumb is on the leaf, look again at once
 *     steer, tap, flick, duck, leaf, lets: each move by itself;  off(): every thumb off the glass
 */
export const PEOPLE = { quick: { late: 0.12 }, ordinary: { late: 0.3, wobble: 0.08 }, child: { late: 0.5, wobble: 0.15, wrong: 0.25, twice: 0.22 }, impatient: { late: 0.3, wobble: 0.08, bored: 1 }, sloppy: { late: 0.3, wobble: 0.08, slips: 40 }, lost: { late: 0.3, wobble: 0.08, lost: 30 }, hitter: { late: 0.3, wobble: 0.08, hits: 8 }, blind: { blind: true } };
export const MOVES = ['goes', 'jump', 'punch', 'holds', 'pull', 'ducks', 'off'];
export const wait = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
/** the same person every time: his own throw of the dice */
export const dice = (seed) => { const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; rnd(); return rnd; };

export const hands = ({ cdp, width, height, P, rnd, see }) => {
  const send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] }), L = { x: width * 0.28, y: height * 0.78 }, A = { x: width * 0.7, y: height * 0.72 }, unknown = new Set();
  let down = 0, held = null, now = { goes: 0 }, due = [], was = '', acted = -9;
  const steer = async (d) => { if (d === down) return; if (down) await send('touchEnd'); down = d; if (d) { await send('touchStart', L.x, L.y); await send('touchMove', L.x + d * 24, L.y); await send('touchMove', L.x + d * 52, L.y); } };
  const tap = async () => { await steer(0); await send('touchStart', A.x, A.y); if (P.slips) { const a = rnd() * 2 * Math.PI, far = P.slips * rnd(), ms = 200 + 150 * rnd(); for (let i = 1; i <= 4; i++) { await wait(ms / 4 - 8); await send('touchMove', A.x + (Math.cos(a) * far * i) / 4, A.y + (Math.sin(a) * far * i) / 4); } } else await wait(60); await send('touchEnd'); };
  /** way 1: up, a hop; -1: a pull down; `keeps`: how long the thumb stays where it ended */
  const flick = async (way = 1, keeps = 70) => { await steer(0); await send('touchStart', A.x, A.y); for (const u of [22, 52, 88]) { await wait(12); await send('touchMove', A.x, A.y - u * way); } await wait(keeps); await send('touchEnd'); };
  const duck = () => flick(-1, 420);
  // (the leaf: a flick up, and the same thumb stays up there and leans where he wants to go, till he is down; `held`: which way, or null)
  const lets = async () => { if (held === null) return; held = null; await send('touchEnd'); };
  const leaf = async (d) => { if (held === d) return; if (held === null) { await steer(0); await wait(20); await send('touchStart', A.x - 90, A.y); if (P.slips) { const a = rnd() * 2 * Math.PI, far = P.slips * rnd(); await send('touchMove', A.x - 90 + Math.cos(a) * far, A.y + Math.sin(a) * far); await wait(15); } } for (const u of [0.25, 0.5, 0.75, 1]) await send('touchMove', A.x - 90 + d * 72 * u, A.y - 80 * u); held = d; };
  const off = async () => { await lets(); await steer(0); };
  const plain = (d) => { for (const k of Object.keys(d)) if (d[k] && !MOVES.includes(k)) unknown.add(k); return Object.fromEntries(MOVES.map((k) => [k, k === 'goes' ? d.goes ?? 0 : !!d[k]])); };
  const knows = async (q) => {
    const w = plain(q.does), want = MOVES.map((k) => w[k]).join(' ');
    if (want !== was) { was = want; due.push({ at: q.t + Math.max(0.05, P.late + (P.wobble ?? 0) * (rnd() + rnd() - 1) * 2) + (rnd() < (P.wrong ?? 0) ? 0.7 : 0), d: w }); }
    while (due.length && due[0].at <= q.t) now = due.shift().d;
    if (now.off) { await off(); return false; }
    if (held !== null && !q.up && q.t - acted > 0.3) await lets();
    if ((held !== null && q.up) || (now.holds && q.up)) { await leaf(now.goes); return true; }
    if (now.holds && now.jump && w.jump && !q.up && held === null) { acted = q.t; await leaf(0); return true; }
    if (held !== null) return true;
    await steer(now.goes && w.goes && now.goes !== w.goes ? 0 : now.goes);
    // (a hop with something in it: the one thing he does without waiting to see)
    if (now.jump && w.jump && !q.up && q.t - acted > 0.9) { acted = q.t; await flick(); await wait(40); const u = await see(); if (u?.does.punch) await tap(); if (P.twice) { await wait(P.twice * 1000); await flick(); } }
    // (a pull down: 5-10's tables)
    else if (now.pull && w.pull && !q.up && q.t - acted > 0.45) { acted = q.t; await flick(-1); }
    // (a duck: pulled down, and held there a moment: 9-10)
    else if (now.ducks && w.ducks && !q.up && q.t - acted > 1.2) { acted = q.t; await duck(); }
    else if (((now.punch && w.punch) || (P.bored && q.still > P.bored)) && !now.goes && q.t - acted > 0.7) { acted = q.t; await tap(); }
    return false;
  };
  return { knows, steer, tap, flick, duck, leaf, lets, off, unknown };
};
