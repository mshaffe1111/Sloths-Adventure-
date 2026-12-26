/** twoBodiesArt — the two waiting friends and their heads out of carved stone (ART-W6: twoHeadsArt.ts has the parts, heads.webp their paint); the poses and all the timing are twoBodies.ts's
 *  (ENG-STEPFOOT), as in the gray stand-in this replaces. One is round all over, one three-cornered, down to the hollow its head belongs in. The vine alone is green, and only once it comes down: only a green vine is climbed. */
import { ease, headLook, seated, shoulderAt, side, TWO, vineEnd, type Pair, type TwoBodiesLaid } from './twoBodies.ts';
import { drawArm, drawHand, drawRoller, drawTrunk, drawVineRun, KEEPER_DEEP, SEAT, twoHeadsReady, wristOf, type HandKind } from './twoHeadsArt.ts';
type G = CanvasRenderingContext2D;
type P = readonly [number, number];
const R = TWO.head / 2;

/** a head, its middle at (x, y), its stone turned `turn` (its face stays upright, tipped by `tip`); `open` its eyes; `look` where, a direction 0..1 long; `glad` it has its body again (0..1) */
export function drawHomeHead(g: G, n: 0 | 1, x: number, y: number, turn: number, tip: number, open: number, look: { x: number; y: number }, press: number, t: number, glad = 0) {
  const o = open > 0.9 && (t + n * 1.7) % 4.1 < 0.13 ? 0 : open;
  drawRoller(g, n, x, y, turn, { open: [o, o], look: look.x * open, press, tilt: tip, glad });
}
const mix = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], part = (a: number, b: number, u: number) => ease((u - a) / (b - a));
/** their picture did not come: a plain shape for each, its palm, and the vine, so that he still sees what he stands on and climbs */
function plain(g: G, r: TwoBodiesLaid, p: Pair) {
  g.save(); g.lineCap = 'round';
  for (const n of [0, 1] as const) {
    const up = TWO.sits + (TWO.stands - TWO.sits) * ease(p.up[n]), x = r.x + (n ? 1 : -1) * (TWO.neck + (TWO.close - TWO.neck) * ease(p.close));
    g.fillStyle = n ? '#a85f45' : '#a08a45'; g.beginPath(); g.roundRect(x - 114, r.floor - up, 228, up, n ? 9 : 60); g.fill();
    if (p.home(n)) { g.beginPath(); g.arc(x, r.floor - up - R + TWO.sinks, R, 0, 7); g.fill(); }
    if (p.held(n)) { g.fillStyle = '#e4dcc8'; g.fillRect(r.x + side(n) * TWO.col - TWO.half, r.floor - TWO.held[n], TWO.half * 2, 14); }
  }
  g.strokeStyle = p.vine > 0.5 ? '#4d7a34' : '#7d7466'; g.lineWidth = 12; g.beginPath(); g.moveTo(r.x + TWO.vine + r.lip * 58, r.sky - 2); g.lineTo(r.x + TWO.vine, r.sky + 24); g.lineTo(r.x + TWO.vine, r.floor - vineEnd(p)); g.stroke();
  g.restore();
}
/** the vine: over the edge's lip, down to its end; what is not drawn down yet is curled up there, and a small curl stays, so that its end is seen before their arms; it hangs a little loose till they have it. World 7's own painted liana, green (vine.py), laid along its way. `far`: seen from far back it is laid in longer pieces */
function vine(g: G, r: TwoBodiesLaid, p: Pair, t: number, far: boolean) {
  const x = r.x + TWO.vine, y0 = r.sky, end = r.floor - vineEnd(p), taut = ease(p.vine), curl = 34 - 21 * taut, foot = end + 8 * taut, loose = (1 - taut) * 5;
  const at = (y: number): number => x + Math.sin(t * 1.1 + (y - y0) / 120) * loose * Math.max(0, Math.min(1, (y - y0) / 160)), way: Array<readonly [number, number, number?]> = [];
  // (from its end up, so that its leaves keep their place on it as it comes down)
  for (let a = 9.4; a > 0; a -= far ? 0.7 : 0.22) { const q = curl * (1 - a / 11); way.push([at(foot - curl) - r.lip * (curl - Math.cos(a) * q), foot - curl + Math.sin(a) * q, Math.min(1, 0.4 + (9.4 - a) * 0.16)]); }
  for (let y = foot - curl; y > y0 + 34; y -= loose > 0.1 && !far ? 26 : 70) way.push([at(y), y]);
  for (let u = 0; u <= 1; u += 0.14) { const v = 1 - u; way.push([v * v * x + 2 * u * v * (x + r.lip * 4) + u * u * (x + r.lip * 58), v * v * (y0 + 30) + 2 * u * v * (y0 - 14) + u * u * (y0 - 2), u < 0.5 ? 1 : 1.55 - u * 1.1]); }
  drawVineRun(g, way, 1 - taut);
}

/** the two of them, whole or not, sitting, standing, holding out their palms, holding the vine, asleep; `came`: how each head lay in its hand; `eyes`: where each looks */
export function drawTwo(g: G, r: TwoBodiesLaid, p: Pair, came: ReadonlyArray<{ turn: number; off: number }>, eyes: ReadonlyArray<{ x: number; y: number }>, t: number, far = false) {
  if (!twoHeadsReady()) { plain(g, r, p); return; }
  const G0 = r.floor, near = ease(p.close), looks = [headLook(p, 0), headLook(p, 1)] as const, over: Array<() => void> = [], fists: Array<() => void> = [];
  g.save(); g.lineCap = 'round';
  const body = (n: 0 | 1) => {
    const d: -1 | 1 = n ? 1 : -1, x = r.x + d * (TWO.neck + (TWO.close - TWO.neck) * near), up = ease(p.up[n]), rise = (TWO.stands - TWO.sits) * up, breath = Math.sin(t * 1.3 + n * 1.9) * 1.6, q = looks[n], busy = p.home(n) ? 1 - q.climb : 1;
    // the lowest point of its hollow: its head's foot when it sits right
    const rest = G0 - TWO.sits - rise - breath + KEEPER_DEEP[n];
    // its two arms. The outer hand lies open on the floor till its head has come up it, then on its knee. The inner one: on its knee; on its friend's empty shoulders; its palm; the vine
    const arms = ([[d > 0 ? -1 : 1, true], [d, false]] as ReadonlyArray<readonly [-1 | 1, boolean]>).map(([sd, inner]) => {
      const S0 = shoulderAt(p, n, sd), sh: P = [r.x + S0.x, G0 - S0.up - breath], knee: P = [x + sd * 58, G0 - 116];
      let h = knee, kind: HandKind = 'knee', f: 1 | -1 = sd, w: P = [knee[0], wristOf('knee', ...knee, sd).y], free = 0;
      // (it changes its hold where the way between two is half gone; the wrist goes smoothly all along)
      const go = (to: P, u: number, k: HandKind, way: 1 | -1, out = 0) => { if (u <= 0) return; const b = Math.sin(u * Math.PI) * out * sd, z = wristOf(k, to[0], to[1], way), a = mix(h, to, u), c = mix(w, [z.x, z.y], u); h = [a[0] + b, a[1]]; w = [c[0] + b, c[1]]; if (u > 0.5) { kind = k; f = way; } free += (1 - free) * u; };
      if (!inner) go([r.x + d * TWO.home, G0 - 17], ease(busy * 1.5), 'lay', d);
      else {
        if (q.pat > 0) go([r.x - d * TWO.neck + d * 72, G0 - TWO.sits - 2 - 24 * (1 - q.pat)], Math.min(1, q.pat * 1.6), 'knee', sd);
        // (its palm, held out to us as a step)
        go([r.x + side(n) * TWO.col, G0 - TWO.held[n]], ease(p.hand[n]), 'palm', sd, 30);
        // (the round one's hand goes up close by its own head, not past his face; it waits open where the vine will come and shuts as it is there)
        const grip = ease(p.grip[n]), shut = n ? grip > 0.7 : grip > 0.6 && p.vine > 0.72;
        go([r.x + TWO.vine - (shut ? 0 : 6), G0 - TWO.fist[n] - (shut ? 0 : 4)], grip, shut ? 'fist' : 'palm', sd, n ? 34 : -48);
        // (asleep: the round one's arm lies behind its friend, round its shoulders)
        if (!n) go([r.x + TWO.close + TWO.shoulder + 2, G0 - TWO.sits - 2], near, 'knee', 1);
      }
      // (the wrist belongs to the hand as it is held now, wherever between two holds it is)
      if (free > 0.98) { const z = wristOf(kind, h[0], h[1], f); w = [z.x, z.y]; }
      return { sh, h, w, kind, f, free, sd, tuck: inner && !n ? ease((p.hand[n] - 0.3) / 0.6) * (1 - ease(p.grip[n] * 1.6)) : 0, under: inner ? Math.max(ease(p.hand[n]), ease(p.grip[n])) : 0, grip: inner ? p.grip[n] : 0, pat: q.pat };
    });
    const reach = (a: (typeof arms)[number]) => drawArm(g, n, a.sh[0], a.sh[1], a.w[0], a.w[1], a.sd, a.free, a.tuck, a.under), hand = (a: (typeof arms)[number]) => drawHand(g, n, a.kind, a.h[0], a.h[1], a.f), [inn, outer] = arms, home = p.home(n);
    const c = q.climb, head = () => {
      const from: P = [r.x + d * TWO.home + came[n].off * (1 - c), G0 - R - 17 * Math.min(1, c * 6)], to: P = [x - d * 13 * near, rest - R - (1 - q.sunk) * TWO.sinks], way: P = [r.x + d * (TWO.neck + 148), G0 - TWO.sits + 10 - R], at = mix(mix(from, way, c), mix(way, to, c), c);
      const full = Math.round((came[n].turn - SEAT[n] - d * 3) / (2 * Math.PI)) * 2 * Math.PI, w = p.since[n] - seated(n) - p.breath, glad = home && w > 0.3 && w < 1.7 ? 1 : 0;
      drawHomeHead(g, n, at[0], at[1], (came[n].turn - full) * (1 - c) + (SEAT[n] + q.off) * c, -d * 0.17 * near, q.open, eyes[n], q.press, t, glad);
    };
    // (while it is on its way up the arm it is before the arm; then in its hollow, behind both)
    const sits = home && c >= 1;
    drawTrunk(g, n, x, G0, rest, up, sits ? head : undefined);
    reach(outer); hand(outer);
    if (home && !sits) head();
    if (near > 0.5 && !n) { reach(inn); over.push(() => hand(inn)); } else if (inn.pat > 0 || inn.free > 0) { over.push(() => reach(inn)); (inn.grip > 0 ? fists : over).push(() => hand(inn)); } else { reach(inn); hand(inn); }
  };
  body(0); body(1);
  for (const f of over) f();
  vine(g, r, p, t, far);
  for (const f of fists) f();
  g.restore();
}
