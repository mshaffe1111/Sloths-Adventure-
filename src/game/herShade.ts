/**
 * herShade — THE NIGHT-WING MONARCH AS A SHADOW, ONCE FOR ALL OF WORLD 8 (the lead, 12-25: "the Monarch's shadow is a bat's, everywhere: one shared outline"). Traced round DIRECT-62's paint of her (8-10), by
 * tools/art/w8/hershade.py: whoever goes over the wood in 8-3 and flies ahead in 8-6 is the one who hangs there reading in 8-10. In her own px, her head up; about 360 high and, her wings out, 640 wide.
 * An outline and no picture: a shadow is one fill, and the caller may cut with it. No level is named in here.
 */
type G = CanvasRenderingContext2D;
type Line = ReadonlyArray<readonly [number, number]>;
/** her body with her ears, her feet at (0, 0) */
const BODY: Line = [[-64,-359],[-69,-349],[-68,-321],[-62,-309],[-53,-300],[-55,-276],[-43,-256],[-61,-223],[-66,-203],[-66,-197],[-57,-190],[-55,-143],[-48,-119],[-42,-108],[-42,-103],[-54,-93],[-57,-86],[-45,-45],[-45,-38],[-57,-18],[-58,-9],[-47,2],[-32,2],[-29,-1],[-31,-15],[-25,-27],[-26,-35],[-16,-48],[1,-63],[25,-36],[25,-27],[31,-15],[30,1],[47,2],[59,-11],[56,-20],[45,-37],[45,-46],[57,-84],[54,-92],[41,-105],[54,-139],[57,-165],[56,-189],[66,-197],[61,-222],[42,-255],[53,-269],[56,-278],[51,-300],[60,-309],[66,-321],[66,-353],[62,-359],[53,-358],[38,-349],[25,-336],[20,-336],[5,-343],[-6,-343],[-25,-335],[-47,-354],[-58,-359]];
/** one wing, spread: the other is its mirror */
const WING: Line = [[-276,-126],[-271,-121],[-246,-110],[-234,-100],[-226,-85],[-225,-69],[-222,-61],[-190,-53],[-170,-37],[-155,-12],[-148,9],[-142,10],[-127,-1],[-122,-1],[-112,6],[-101,9],[-79,26],[-71,39],[-69,47],[-66,49],[-12,13],[-3,12],[11,15],[15,11],[20,-3],[19,-8],[6,-19],[-4,-21],[-38,-54],[-55,-83],[-61,-108],[-70,-118],[-74,-119],[-78,-116],[-78,-111],[-73,-105],[-77,-102],[-139,-126],[-179,-135],[-231,-138],[-259,-134]];
/** wrapped in both of them, as she sleeps */
const WRAPPED: Line = [[-64,-359],[-69,-349],[-69,-326],[-60,-302],[-70,-279],[-77,-235],[-77,-185],[-68,-128],[-51,-86],[-42,-72],[-44,-67],[-49,-67],[-52,-64],[-46,-46],[-46,-37],[-57,-20],[-60,-11],[-48,2],[-31,1],[-32,-15],[-26,-27],[-26,-36],[-17,-48],[-4,-61],[0,-62],[25,-35],[24,-27],[30,-15],[28,-1],[31,2],[46,2],[56,-7],[57,-15],[44,-38],[50,-65],[41,-68],[40,-71],[49,-85],[66,-128],[75,-178],[75,-237],[68,-280],[58,-303],[67,-326],[66,-353],[62,-359],[53,-358],[42,-352],[25,-337],[4,-341],[-27,-337],[-47,-354],[-58,-359]];
/** where a wing sits on her, and the middle of her (her px, from her feet) */
const JOINT = [-46, -226] as const, MIDDLE = -176;
/** her outline's size, wings out: so wide and so high (her px) */
export const HER = { wide: 640, high: 360 } as const;
/** corners rounded off: from the middle of one side to the middle of the next */
function line(c: G, q: Line, m: (x: number, y: number) => readonly [number, number], back: boolean): void {
  const n = q.length, at = (i: number) => { const p = q[((back ? n - 1 - i : i) + n) % n]; return m(p[0], p[1]); }, mid = (i: number) => { const a = at(i), b = at(i + 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const; };
  c.moveTo(...mid(n - 1)); for (let i = 0; i < n; i++) c.quadraticCurveTo(...at(i), ...mid(i)); c.closePath();
}
/** HER PATH, her middle at (0, 0), her head up; fill it, or cut with it. `open`: her wings, 1 out, 0 drawn in; `beat`: -1 (up) to 1 (down) */
export function herWings(c: G, open: number, beat = 0): void {
  const o = Math.max(0, Math.min(1, open)), a = -(0.12 + 0.34 * beat * o + 1.9 * (1 - o)), k = 0.45 + 0.55 * o, l = 1 - 0.18 * Math.max(0, beat), s = Math.sin(a), d = Math.cos(a);
  c.beginPath(); line(c, BODY, (x, y) => [x, y - MIDDLE], false);
  // (the second wing goes round the other way, or the two would cut a hole into her where they lie over her)
  for (const e of [1, -1]) line(c, WING, (x, y) => { const X = x * k, Y = y * l; return [e * (JOINT[0] + X * d - Y * s), JOINT[1] - MIDDLE + X * s + Y * d]; }, e < 0);
}
/** and wrapped in her wings: one line all round, so its edge can be drawn as well */
export function herWrapped(c: G): void { c.beginPath(); line(c, WRAPPED, (x, y) => [x, y - MIDDLE], false); }
