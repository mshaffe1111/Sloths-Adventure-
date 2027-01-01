/** whosHigherCast — how the Sky Sovereign plays on the guardians' frame (4-10; whosHigher.ts, whosHigherHer.ts, whosHigherArt.ts; the row direct/level410.ts; ENG-W5G). pieces/index.ts brings it in */
import { sound } from './audio.ts';
import { AGAIN, AM_I, EAGLE_SKY, EXCUSE, HATCH, MAMA } from './direct/level410.ts';
import { GUARDIANS, type GuardDoes, type GuardianCast } from './guardian.ts';
import { drawHeroSprite } from './heroSprite.ts';
import { SKY, Sky, SkyRound } from './whosHigher.ts';
import { drawLoose, drawSky } from './whosHigherArt.ts';
import { drawEgg, drawHer } from './whosHigherHer.ts';

const heard = new WeakMap<Sky, number>(), air = () => sound.playWhoosh(), SOUNDS: Record<string, () => void> = { marks: () => sound.playEagleScreech(), twice: air, wake: air, lane0: air, lane1: air, lane2: air, shrug: air, flinch: air, chime: () => sound.playWindChime(), rolls: () => sound.playKnock(), lows: () => sound.playEagleScreech(), skims: air, baulks: air };
/** a hand hops as she is so near (px) */ const NEAR = 200;
/** how the glass is held, and where he is: as `look` last saw it */ const seen = new WeakMap<Sky, { up: boolean; x: number; h: number; /** how wide the view is (px) */ w: number }>();
/** where a line of hers stands by her, chosen as it opens */ const kept = new WeakMap<Sky, { of: object; side: number; by: number }>();
/** at the end there is no room for a word on his far side: upright never enough (the frame put it on her instead), sideways not near a wall, where the picture ends a little beyond it (px) */
const tight = (S: Sky, x: number, w: number, up: boolean) => up || (S.x > x ? x : S.mid * 2 - x) + Math.max(0, w / 2 - S.mid) < 290;
const skyOf = (g: { rounds: readonly unknown[] }) => (g.rounds[0] as SkyRound).S;
const EAGLE_CAST: GuardianCast = {
  /** (she flies through the whole picture, and he goes up in her wind: Dot's card was put elsewhere eight times in one play, right across the screen; on the right hangs the nest) */ corner: 'left',
  rounds: (row, easy) => { const two = row.rounds[1], S = new Sky(EAGLE_SKY, easy ? SKY.easy : SKY.normal, easy, (easy ? two.easyNeed : undefined) ?? two.need ?? row.need); return [0, 1, 2].map((i) => new SkyRound(i, S)); },
  // (the chick's one word hangs at the egg: it is on his head)
  // (with no word up it is asked for by the end title alone, which keeps clear of what it is given: there it is the nest, she lies on the ground. The lead, 12-30: no word stands on the nest)
  mouth: (g) => { const S = skyOf(g); if (!g.word && g.part === 'over') return { x: S.R.nest.x, y: S.R.floor - S.R.nest.h - 40, head: { x0: S.R.nest.x - 104, x1: S.R.nest.x + 88, y: S.R.floor - S.R.nest.h } }; if (g.word?.word.text === MAMA) return { x: S.egg.x, y: S.R.floor - S.egg.h - 72, head: { x0: S.egg.x - 28, x1: S.egg.x + 28, y: S.R.floor - S.egg.h - 30 } }; if (g.word?.word.text === EXCUSE || g.word?.word.text === AGAIN) { const r = S.rider, x = r ? S.x + r.dx : S.x - S.side * SKY.behind, y = S.R.floor - S.h - SKY.tall - 6; return { x, y, head: { x0: x - 30, x1: x + 30, y: y + 40 } }; }
    /* (beside him, on the side away from her: over him is the egg) */ if (g.word?.word.text === AM_I) {
      const x = S.egg.x, s = S.x > x ? -1 : 1, { w, up } = seen.get(S) ?? { w: 580, up: true };
      if (!tight(S, x, w, up)) return { x: x + (s < 0 ? 0 : 1), y: -1e5, head: { x0: x - 20, x1: x + 20, y: S.R.floor - 62 } };
      /* (no room for it there: beside the chick then, close over the eagle and on nobody, its tail down to his own head. It lay on her face for 2.4 s. ENG-W5H's film, 12-31) */ const half = (146 * w) / (up ? 390 : 844); return { x: x - s * 28, y: S.R.floor - 84, mid: x - s * (38 + half), head: { x0: S.x - 44, x1: S.x + 44, y: S.R.floor - 62 } };
    }
    const sat = S.rider || S.shy > 0, at = seen.get(S), his = !!g.word && (g.word.word.who ?? 'guardian') === 'guardian';
    // (she gives in: it stands from its first letter where she is going to lie, and she comes down under it. It jumped over four places in the 1.2 s of her way down. ENG-W5H, 12-30)
    if (S.gave && g.part !== 'over' && his) { const L = S.landing(at?.x ?? S.R.x0), x = L.x - L.d * -10, y = S.R.floor - SKY.sits - 34; return { x, y, mid: L.x - L.d * 95, head: { x0: x - 44, x1: x + 44, y: y + 40 } }; }
    // (sideways, while she flies: beside her, to the side with more room, or to the other when he is there; never over her back, where he comes down, nor over him. DIRECT-65's cold read, 12-30. Chosen once for a line, and it keeps its place by her: nobody reads what jumps)
    if (!sat && S.mode !== 'down' && at && !at.up && his /* (while she herself speaks: else her head is where it is, and Dot keeps off that and no more) */) {
      let k = kept.get(S); if (!k || k.of !== g.word) {
        const near = at.h > S.h - 150 && Math.abs(at.x - S.x) < 360 && Math.abs(at.x - S.x) > 60, room = (s: number) => Math.min(...[S.x, ...S.goals].map((x) => (s > 0 ? S.R.x1 - x : x - S.R.x0))) /* (here, and where she is on her way to) */, more = room(1) > room(-1) ? 1 : -1, side = near && Math.sign(at.x - S.x) === more && room(-more) > 260 ? -more : more;
        let h = Math.max(62, S.h - 30); const him = at.h + 43, off = Math.abs(at.x - S.x) > 110 ? 100 : 0; if (Math.abs(h - him) < off) h = him + (h < him && him - off >= 62 ? -off : off); /* (he may be on that side all the same: then under him, or over) */
        kept.set(S, k = { of: g.word!, side, by: h - S.h });
      }
      const need = (171 * at.w) / 844 + 4, x0 = Math.max(S.x - 132, S.mid - at.w / 2 + need), x1 = Math.min(S.x + 132, S.mid + at.w / 2 - need); /* (beside a wall it comes a little nearer: with less room than that the frame would put it on her other side, in the middle of the line) */ return { x: at.x + k.side, y: -1e5, head: { x0, x1, y: S.R.floor - Math.max(62, S.h + k.by) /* (never under the floor) */ } };
    }
    const x = S.x + (sat ? S.side * 128 : S.d * (S.mode === 'down' ? -10 : 60)), y = S.R.floor - S.h - (sat ? 14 : 34); /* (with him on her back her words stand well before her beak: never over him, and Dot, who hovers at his shoulder, is not on them) */ const mid = S.mode === 'down' ? S.x - S.d * 95 : sat ? S.x + S.side * (175 + 5 * (g.word?.word.text.length ?? 0)) : undefined; return { x, y, ...(mid === undefined ? {} : { mid }), head: { x0: x - 44, x1: x + 44, y: y + 40 } }; },
  // (him, her, and the wind she has left: from the floor to over the highest he can come. The whole height all the time, so nothing jumps)
  look(g, p, v) {
    const S = skyOf(g), up = v.h > v.w; seen.set(S, { up, x: p.x, h: S.R.floor - p.y, w: v.w }); const most = up ? 480 : 900, far = up ? 620 : 900, xs = [p.x - 40, p.x + 40], add = (a0: number, a1: number, m = most) => { const a = Math.min(xs[0], a0), z = Math.max(xs[1], a1); if (z - a <= m) { xs[0] = a; xs[1] = z; } };
    if (S.round === 2 && S.egg.mode !== 'his') add(S.egg.x - 40, S.egg.x + 40, far); /* (she herself, always: as wide as it takes) */ if (S.round < 2 || S.egg.mode === 'his') add(S.x - 90, S.x + 90, far); else add(S.x - 90, S.x + 90); if (S.egg.mode === 'his') { const s = S.x > p.x ? -1 : 1; for (const x of g.part === 'end' && (g.t < 4.2 || tight(S, p.x, v.w, up)) ? [S.x - s * 310, p.x + s * 50] /* (what she says first stands on her far side: upright it lay over the egg as it cracked) */ : [S.x - s * 100, p.x + s * 290]) add(Math.min(p.x, x), Math.max(p.x, x), far); } /* (all of her, and room beside him, away from her, for what he says */ if (S.rider) add(Math.min(S.x, S.x + S.d * 280), Math.max(S.x, S.x + S.d * 280)); /* (he is on her: the two of them and what she says, nothing else) */ const two = !!S.rider || S.shy > 0.7; if (S.mark) add(S.mark.x - 80, S.mark.x + 80); if (!two) for (const w of S.winds) add(w.x - 70, w.x + 70); if (S.rings && !two) add(EAGLE_SKY.lanes[S.rings.lane] - 70, EAGLE_SKY.lanes[S.rings.lane] + 70, far);
    const high = S.round === 2 ? EAGLE_SKY.nest.h + 50 : SKY.flies[S.round] + SKY.over + 95; return { x0: xs[0], x1: xs[1], y0: S.R.floor - high, y1: S.R.floor + 30, wide: 1.6, foot: up ? 0.72 : 0.92, still: 'both', rate: S.rider ? 4 : 2.5, ...(up ? {} : { near: true as const }) };
  },
  draw(c, layer, host, g) {
    const S = skyOf(g), over = S.mode === 'dives' || !S.rider;
    if (layer === 'world') { drawSky(c, S, host.t, host.view); if (!over) drawHer(c, S, host.t); }
    else if (layer === 'front') { if (over) drawHer(c, S, host.t); drawLoose(c, S); if (S.egg.mode === 'his') { const p = host.player, e = g.part === 'end' || g.part === 'over' ? (g.part === 'over' ? 99 : g.t) : 0; drawEgg(c, p.x, p.y - 108, e > HATCH - 1 && e < HATCH ? Math.sin(e * 40) * 0.14 : 0, (e - HATCH) * 2.5, host.t); /* (it shakes, and then somebody looks out) */ } }
  },
  // (the egg comes: his arms go up by themselves)
  hero(c, host, g) { const S = skyOf(g); if (!S.hands) return false; return drawHeroSprite(c, { ...host.player, vx: 0, vy: 60, grounded: false }, host.t); },
  // (what she does is heard as it begins: her cry as her shadow comes for him, the chime before its wind, the air as she comes down and as it blows. The log of the rule says when)
  runs(host, g, dt) {
    const S = skyOf(g); S.quiet = g.word?.word.who === 'Dot' ? 0 : S.quiet + dt; const from = heard.get(S) ?? S.log.length; heard.set(S, S.log.length); for (const what of S.log.slice(from)) SOUNDS[what]?.(); void host;
  },
  hears(e, host, g) { const S = skyOf(g); if (e.what === 'got') { sound.playStar(g.have); host.shake(0.12); } else if (e.what === 'miss' && !S.soft) { sound.playLand(0.6); host.shake(0.25); } else if (e.what === 'won') sound.playRoadStep(12); else if (e.what === 'moment' && e.name === 'crack') sound.playKnock(); else if (e.what === 'moment' && e.name === 'hatch') sound.playStar(2); void S; },
  knows(g, h): GuardDoes {
    const S = skyOf(g), R = S.R, feet = R.floor - h.y, to = (x: number, by = 10): GuardDoes => (Math.abs(x - h.x) < by ? {} : { goes: x > h.x ? 1 : -1 });
    if (g.part !== 'plays') return {}; if (S.rider) return {};
    if (g.i === 2) return S.egg.mode === 'falls' ? to(S.eggAt(1), 14) : S.rings ? to(R.lanes[S.rings.lane], 30) : S.egg.mode === 'dances' ? to(R.lanes[S.egg.lane], 30) : {};
    // (her shadow: out of it, to where there is more room)
    if (S.mark && h.grounded && Math.abs(h.x - S.mark.x) < 120) return { goes: S.mark.x < R.x0 + 200 ? 1 : S.mark.x > R.x1 - 200 ? -1 : h.x < S.mark.x ? -1 : 1 };
    // (she comes in low: he waits for her, and hops as she is near)
    if (S.mode === 'lows' || S.mode === 'waits') return {}; if (S.mode === 'skims' && S.low && h.grounded) { const away = (S.x - h.x) * S.low.s; return away > 0 && away < NEAR ? { jump: true } : {}; }
    const live = S.winds.filter((w) => w.lasts - w.t > 1.2 && !S.covers(w.x)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0], here = S.winds.find((w) => w.t < w.lasts && Math.abs(w.x - h.x) < SKY.lane);
    if (!h.grounded && S.mark && feet < 260 && Math.abs(h.x - S.mark.x) < 130) return { goes: S.mark.x < R.x0 + 200 ? 1 : S.mark.x > R.x1 - 200 ? -1 : h.x < S.mark.x ? -1 : 1, holds: true };
    if (!h.grounded) { if (feet > S.h + 70 || (feet > S.h + 25 && h.vy > 0)) return { ...to(S.x, 18), holds: true }; if (here) return { holds: true }; return { ...(live ? to(live.x, 20) : {}), holds: true }; }
    if (live) return Math.abs(live.x - h.x) < 92 /* (he is in it) */ ? { jump: true, holds: true } : to(live.x);
    if (S.rings) return to(R.lanes[S.rings.lane], 30);
    return {};
  },
};
// (for the guardians' shared base, a8d858c830, whose cast has these two; the older one takes no notice.
//  winds: her shadow is out, and nothing can cost a heart before she comes down. wants: what Dot's card leaves to be seen: the chimes, her back, and the egg on its way; her face the frame looks after)
Object.assign(EAGLE_CAST, {
  winds: (g: Parameters<GuardianCast['mouth']>[0]) => { const m = skyOf(g).mode; return m === 'marks' || m === 'turns' || m === 'lows' || m === 'waits' || m === 'baulks'; },
  wants: (g: Parameters<GuardianCast['mouth']>[0]) => { const S = skyOf(g), F = S.R.floor, E = S.egg, box = (x: number, h: number, w: number, tall: number) => ({ x0: x - w, x1: x + w, y0: F - h - tall, y1: F - h + tall }); return [...(S.round > 0 && S.mode !== 'down' ? S.R.lanes.map((x) => box(x, 58, 50, 58)) /* (all three chimes: which one rings next is what he has to see; "Under it!" lay on the middle one as it began. DIRECT-65, 12-30) */ : []), ...(S.round < 2 && !S.rider && S.mode === 'glides' ? [box(S.x, S.h + 40, 100, 46)] /* (her back, and the way down to it) */ : []), ...(S.round === 2 && E.mode !== 'nest' ? [box(E.x, E.h, 36, 40)] : [])]; },
});
GUARDIANS.eagle = EAGLE_CAST;
