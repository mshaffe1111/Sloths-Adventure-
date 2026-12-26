/** HIS PAWS CLOSE ON THE NET (READ-2's 5-7, the lead 12-23): at the top row of any net his upper paw was drawn 28 to 45 px over the rope. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NET, type Net } from './net.ts';
import { TouchRig } from './touchRig.ts';
import { HERO_CLIPS } from './heroClipsData.ts';
import { CLIMB_PAW, cordAt, drawnBy, newNetPic, pawOver, pawsTo, type NetPic } from './netPaws.ts';

const net = { top: 1000, bottom: 1400 };
const paw = (y: number, u: number, dy: number) => y + dy - pawOver(u);

test('at the top row, all through the cycle, his upper paw closes on the top rope; without the cure it is over it', () => {
  const y = net.top + NET.hands;
  for (let i = 0; i < 60; i++) {
    const u = i / 60;
    assert.ok(net.top - paw(y, u, 0) > 15, 'as he was drawn: over the rope (the check sees it)');
    assert.ok(Math.abs(paw(y, u, pawsTo(net, y, u, true)) - net.top) < 0.01, `across, u ${u}`);
    assert.ok(Math.abs(paw(y, u, pawsTo(net, y, u, false)) - net.top) < 0.01, `up against the top, u ${u}`);
  }
});

test('lower down, going across or hanging still, it closes on a cord of the mesh, a little up or down; climbing up or down he is drawn as he was', () => {
  for (let y = net.top + NET.hands; y <= net.bottom; y += 3) for (const u of [0, 0.2, 0.55, 0.9]) {
    const cord = cordAt(net, y), at = paw(y, u, pawsTo(net, y, u, true));
    assert.ok(cord === net.top || (cord - net.top - 16) % 32 === 0, 'a cord of the mesh');
    if (y + 60 < net.bottom) assert.ok(Math.abs(at - cord) < 0.01, `y ${y}: paw ${at}, cord ${cord}`);
    if (y > net.top + 125) {
      assert.ok(Math.abs(pawsTo(net, y, u, true)) < 28, `y ${y}: moved ${pawsTo(net, y, u, true)}`);
      assert.equal(pawsTo(net, y, u, false), 0);
    }
  }
});

test('the clip it was measured on is the one he climbs with; his feet are never drawn far under a net no taller than he is', () => {
  assert.equal(CLIMB_PAW.length, HERO_CLIPS['move-climb'].n);
  assert.ok(pawsTo({ top: 0, bottom: 80 }, 72, 0, true) <= 18);
});

/** a real stage, the real engine at 30 fps, his thumb on it; `film`: how far his PICTURE moves each frame, and his body */
function onNets(stage: string, fn: (net: Net, on: (x: number, dy: number) => void, film: (ms: number, act: () => void) => Array<{ pic: number; body: number; held: boolean }>, r: TouchRig) => void) {
  const r = new TouchRig(stage, 1, 390), e = r.r.e as unknown as { nets: Net[]; netPic: NetPic; netCooldown: number }, p = r.p;
  r.run(1500);
  for (const net of e.nets.filter((n) => !n.off && n.bottom - n.top > 190).slice(0, 4)) {
    const on = (x: number, dy: number) => {
      Object.assign(p, { x, y: net.top + dy, vx: 0, vy: 0, netId: net.id, climbing: true, grounded: false, netTravel: 10 });
      Object.assign(e.netPic, newNetPic());
      r.run(500);
    };
    const film = (ms: number, act: () => void) => {
      let pic = p.y + drawnBy(e.netPic), body = p.y;
      const out: Array<{ pic: number; body: number; held: boolean }> = [];
      act();
      for (let t = 0; t < ms; t += FRAME) {
        r.run(FRAME);
        const q = p.y + drawnBy(e.netPic);
        out.push({ pic: q - pic, body: p.y - body, held: p.netId !== undefined });
        pic = q;
        body = p.y;
      }
      r.input.triggerTouchClimb(0);
      r.input.triggerTouchMove('none');
      return out;
    };
    fn(net, on, film, r);
  }
}
const FRAME = 1000 / 30, STEP = NET.down / 30 + 0.2; // (a climbing step a frame, and a hair)

for (const stage of ['4-5', '5-7']) {
  test(`${stage}: up into the top row, down out of it, across it, and catching the net at it: his picture moves no more than a climbing step a frame`, () => {
    let nets = 0;
    onNets(stage, (net, on, film, r) => {
      nets++;
      const x = (net.x0 + net.x1) / 2, most = (f: Array<{ pic: number }>) => Math.max(...f.map((q) => Math.abs(q.pic)));
      on(x, 170);
      const up = film(1400, () => r.input.triggerTouchClimb(-1));
      assert.ok(r.p.y <= net.top + NET.hands + 1 || r.p.netId === undefined, 'he is at the top row');
      assert.ok(most(up) <= STEP, `up into it: ${most(up)}`);
      const down = film(900, () => r.input.triggerTouchClimb(1));
      assert.ok(most(down) <= STEP, `down out of it: ${most(down)}`);
      on(x, 72);
      const across = film(300, () => r.input.triggerTouchMove('right'));
      assert.ok(most(across) <= STEP, `across: ${most(across)}`);
      // (out of a leap, falling past the top row with Up held: from the frame he has it)
      const e = r.r.e as unknown as { netPic: NetPic; netCooldown: number };
      Object.assign(r.p, { x, y: net.top + 74, vx: 0, vy: 60, netId: undefined, climbing: false, grounded: false });
      e.netCooldown = 0;
      Object.assign(e.netPic, newNetPic());
      const got = film(700, () => r.input.triggerTouchClimb(-1));
      assert.ok(got[1].held, 'he has the net');
      assert.ok(most(got) <= STEP, `caught: ${most(got)}`);
      // (and the check sees a snap: his place on the rope taken at once is one)
      assert.ok(pawsTo(net, net.top + 72, 0, true) > STEP * 4);
    });
    assert.ok(nets >= 3);
  });

  test(`${stage}: over the top on to a ledge he is drawn up over it, never set there in a frame`, () => {
    let overs = 0;
    onNets(stage, (net, on, film, r) => {
      for (const x of [net.x0 + 6, net.x1 - 6]) {
        on(x, 90);
        const f = film(900, () => r.input.triggerTouchClimb(-1)), off = f.findIndex((q) => !q.held);
        if (off < 0) continue;
        overs++;
        // (the frames about it: from the net to the end of the pull up)
        const near = f.slice(Math.max(0, off - 2), off + 11), most = Math.max(...near.map((q) => -q.pic)), snap = Math.max(...near.map((q) => -q.body));
        assert.ok(snap > 11, 'the engine sets him there at once');
        // (a step or a hop of his own after it is his own: only what the picture adds to it counts)
        assert.ok(near.every((q, i) => -q.pic <= Math.max(16, i > 2 ? -q.body + STEP * 2 : 0)), `x ${x}: his picture rose ${most.toFixed(1)} px in a frame, his body ${snap.toFixed(1)}`);
      }
    });
    assert.ok(overs >= 1);
  });
}

test('the picture only: the engine gives it to where he is drawn, never to where he is', () => {
  const src = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  assert.equal(src.match(/this\.netPic\b/g)?.length, 2, 'worked out once, drawn once');
  assert.match(src, /const drawDy = [^\n]+ \+ drawnBy\(this\.netPic\);/);
});
