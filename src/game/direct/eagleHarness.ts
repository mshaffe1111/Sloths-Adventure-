/**
 * WHO'S HIGHER?: 4-10 anew, painted (whosHigher.ts, whosHigherHer.ts, whosHigherArt.ts on guardian.ts; W8-PITCH-2's page bosses-3-4.md, idea A; the lead 12-29; ENG-W5G).
 * `window.__play('8-77')`, `?fixture=eagle`, or its own page (tools/testlink/build.py --toy eagle); in no world's list. THE WORDS ARE THE BUILDER'S, for the toy alone, but Dot's lines and "Excuse me", which are the page's, and "Do I look like a branch?", which is W8-PITCH-2's.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 */
import { sound } from '../audio.ts';
import { GUARDIANS, type GuardDoes, type GuardianCast, type GuardianRow } from '../guardian.ts';
import { drawHeroSprite } from '../heroSprite.ts';
import { SKY, Sky, SkyRound, type SkyRow } from '../whosHigher.ts';
import { drawSky } from '../whosHigherArt.ts';
import { drawEgg, drawHer } from '../whosHigherHer.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const EAGLE_TOY = '8-77';
const F = 1100, W = 900, X0 = 40, X1 = W - 40;
export const EAGLE_SKY: SkyRow = { x0: X0, x1: X1, floor: F, lanes: [170, 450, 730], nest: { x: 772, h: 385 } };
// (it roams: seen from wall to wall all the time he was 44 px high upright. Now it opens only as far as what matters just then, and is near while he sits on her)
const room = { x0: X0, x1: X1, roams: true as const };
const MAMA = '...Mama?';
export const EAGLE_ROW: GuardianRow = {
  cast: 'eagle', name: 'Sky Sovereign', won: 'COME UP ANY TIME.', /* (she began with "Nothing climbs my cliffs.") */ need: 2, end: { moments: [[1.6, 'crack'], [2.6, 'hatch'], [8, 'laughs']], lasts: 10 },
  rounds: [{ start: 300, floor: F, room }, { start: 300, floor: F, room, comes: 'stays', need: 3, easyNeed: 2 }, { start: 300, floor: F, room, comes: 'stays', need: 1, easyNeed: 1 }],
  words: [
    { when: 'opens', round: 0, text: 'Nothing climbs my cliffs.' }, { when: 'cue', cue: 'wake', round: 0, who: 'Dot', text: 'Her wind! Open your leaf!' }, { when: 'cue', cue: 'sinks', round: 0, who: 'Pokey', text: 'Excuse me.', cuts: true }, { when: 'cue', cue: 'bucks', round: 0, text: 'Off. Off! OFF!', cuts: true }, { when: 'cue', cue: 'bump', text: 'That is my stomach.', cuts: true }, { when: 'free', round: 0, text: 'You are standing where I land.' }, { when: 'help', round: 0, who: 'Dot', text: 'Up on her wind, then onto her back!' },
    { when: 'opens', round: 1, text: 'Then I stay up here. Forever.' }, { when: 'cue', cue: 'asks', round: 1, text: 'Do I look like a branch?', cuts: true }, { when: 'cue', cue: 'slides', round: 1, text: 'NOT the tail!', cuts: true }, { when: 'help', round: 1, who: 'Dot', text: 'The chime rings. Then it blows!' },
    { when: 'opens', round: 2, text: 'The nest! No. No, no, no!' }, { when: 'cue', cue: 'rolls', round: 2, who: 'Dot', text: 'Under it, Pokey! Under it!' }, { when: 'cue', cue: 'hers1', round: 2, text: 'I have it. I have it.' }, { when: 'cue', cue: 'hers2', round: 2, text: 'You have hands. Use them!' }, { when: 'help', round: 2, who: 'Dot', text: 'Stand where it comes down!' },
    { when: 'given', text: 'Oh, sit down. My wings are tired.' }, { when: 'end', at: 0.3, text: 'Enough. I am on the ground.' }, { when: 'end', at: 4.2, text: MAMA }, { when: 'end', at: 6.2, text: 'She means you.' },
  ],
};
const skyOf = (g: { rounds: readonly unknown[] }) => (g.rounds[0] as SkyRound).S;
export const EAGLE_CAST: GuardianCast = {
  rounds: (row, easy) => { const two = row.rounds[1], S = new Sky(EAGLE_SKY, easy ? SKY.easy : SKY.normal, easy, (easy ? two.easyNeed : undefined) ?? two.need ?? row.need); return [0, 1, 2].map((i) => new SkyRound(i, S)); },
  // (the chick's one word hangs at the egg: it is on his head)
  mouth: (g) => { const S = skyOf(g); if (g.word?.word.text === MAMA) return { x: S.egg.x, y: F - S.egg.h - 72, head: { x0: S.egg.x - 28, x1: S.egg.x + 28, y: F - S.egg.h - 30 } }; const sat = S.rider || S.shy > 0, x = S.x + (sat ? S.side * 150 : S.d * (S.mode === 'down' ? -60 : 60)), y = F - S.h - (sat ? 20 : 34); /* (with him on her back her words stand before her, never over him) */ return { x, y, head: { x0: x - 44, x1: x + 44, y: y + 40 } }; },
  // (him, her, and the wind she has left: from the floor to over the highest he can come. The whole height all the time, so nothing jumps)
  look(g, p, v) {
    const S = skyOf(g), up = v.h > v.w, most = up ? 480 : 900, far = up ? 620 : 900, xs = [p.x - 40, p.x + 40], add = (a0: number, a1: number, m = most) => { const a = Math.min(xs[0], a0), z = Math.max(xs[1], a1); if (z - a <= m) { xs[0] = a; xs[1] = z; } };
    if (S.round === 2 && S.egg.mode !== 'his') add(S.egg.x - 40, S.egg.x + 40, far); /* (she herself, always: as wide as it takes) */ if (S.round < 2 || S.egg.mode === 'his') add(S.x - 90, S.x + 90, far); else add(S.x - 90, S.x + 90); if (S.rider) add(Math.min(S.x, S.x + S.d * 280), Math.max(S.x, S.x + S.d * 280)); if (S.mark) add(S.mark.x - 80, S.mark.x + 80); for (const w of S.winds) add(w.x - 70, w.x + 70); if (S.rings) add(EAGLE_SKY.lanes[S.rings.lane] - 70, EAGLE_SKY.lanes[S.rings.lane] + 70, far);
    const high = S.round === 2 ? EAGLE_SKY.nest.h + 50 : SKY.flies[S.round] + SKY.over + 95; return { x0: xs[0], x1: xs[1], y0: F - high, y1: F + 30, wide: 1.6, foot: up ? 0.72 : 0.92, still: 'both', rate: 2.5, ...(up ? {} : { near: true as const }) };
  },
  draw(c, layer, host, g) {
    const S = skyOf(g), over = S.mode === 'dives' || !S.rider;
    if (layer === 'world') { drawSky(c, S, host.t, host.view); if (!over) drawHer(c, S, host.t); }
    else if (layer === 'front') { if (over) drawHer(c, S, host.t); if (S.egg.mode === 'his') { const p = host.player, e = g.part === 'end' || g.part === 'over' ? (g.part === 'over' ? 9 : g.t) : 0; drawEgg(c, p.x, p.y - 108, e > 1.6 && e < 2.6 ? Math.sin(e * 40) * 0.14 : 0, (e - 2.6) * 2.5, host.t); /* (it shakes, and then somebody looks out) */ } }
  },
  // (the egg comes: his arms go up by themselves)
  hero(c, host, g) { const S = skyOf(g); if (!S.hands) return false; return drawHeroSprite(c, { ...host.player, vx: 0, vy: 60, grounded: false }, host.t); },
  hears(e, host, g) { const S = skyOf(g); if (e.what === 'got') { sound.playStar(g.have); host.shake(0.12); } else if (e.what === 'miss') { sound.playLand(0.6); host.shake(0.25); } else if (e.what === 'won') sound.playRoadStep(12); else if (e.what === 'moment' && e.name === 'crack') sound.playKnock(); else if (e.what === 'moment' && e.name === 'hatch') sound.playStar(2); void S; },
  knows(g, h): GuardDoes {
    const S = skyOf(g), R = S.R, feet = R.floor - h.y, to = (x: number, by = 10): GuardDoes => (Math.abs(x - h.x) < by ? {} : { goes: x > h.x ? 1 : -1 });
    if (g.part !== 'plays') return {}; if (S.rider) return {};
    if (g.i === 2) return S.egg.mode === 'falls' ? to(S.eggAt(1), 14) : {};
    // (her shadow: out of it, to where there is more room)
    if (S.mark && h.grounded && Math.abs(h.x - S.mark.x) < 120) return { goes: S.mark.x < R.x0 + 200 ? 1 : S.mark.x > R.x1 - 200 ? -1 : h.x < S.mark.x ? -1 : 1 };
    const live = S.winds.filter((w) => w.lasts - w.t > 1.2 && !S.covers(w.x)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0], here = S.winds.find((w) => w.t < w.lasts && Math.abs(w.x - h.x) < SKY.lane);
    if (!h.grounded) { if (feet > S.h + 70 || (feet > S.h + 25 && h.vy > 0)) return { ...to(S.x, 18), holds: true }; if (here) return { holds: true }; return { ...(live ? to(live.x, 20) : {}), holds: true }; }
    if (live) return Math.abs(live.x - h.x) < 70 ? { jump: true, holds: true } : to(live.x);
    if (S.rings) return to(R.lanes[S.rings.lane], 30);
    return {};
  },
};
GUARDIANS.eagle = EAGLE_CAST;
const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor;
export const eagleLayout = (_s: Setting): DirectLayout => ({ width: W, height: F + 420, spawn: { x: 300, floor: F }, exit: { x: W - 20, floor: -900 }, gray: 'night', ownLight: true, beats: [{ name: 'who is higher', x0: 0, x1: W, floors: [block(0, W, F, 420), block(0, X0, 100, F - 100), block(X1, W, 100, F - 100)], guardian: EAGLE_ROW }] });
