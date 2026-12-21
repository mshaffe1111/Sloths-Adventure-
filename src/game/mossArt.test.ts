/**
 * 4-7's PAINTED MOSS (ENG-47B: the lead's paintings, mossArt.ts; pieces/mossPiece.ts lays them):
 *   - the joint pieces go where the run's own shape says, on every 4-7 toy: a dip on each rest pool and in each valley (a valley's two
 *     halves each sheared to its side), a top over each crest that tips into a steeper fall (its tip on the crest), a lip at each lip end
 *     (its corner on the end); none anywhere else;
 *   - the slide frame he is drawn in: surprised on his first slide, leaning back on a rise, the wobble a moment in each beat at speed,
 *     sliding otherwise, flung off a lip in the air, and on his feet (the standard hero) stopped or walking on level moss;
 *   - in the REAL engine (4-42, both settings): a lip's throw marks him flung until he is down, and his own jump never does;
 *   - each floor that meets a run's ground end is found (its rock feathered over the floor's end): 4-95 one (its start floor), the toys
 *     that run out onto a floor two, and none where no floor meets the end;
 *   - the rock under a run takes its tiles in turn from its two takes (the gorge face, the lead's second take re-cut to meet it): never
 *     the second beside itself across; the second take's file is the face's size and in the inventory;
 *   - the pictures' sizes are the cut's (sizes.json, at 2x world), each file in the inventory (w4-47#*).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './headlessDom.ts';
import { mossPath, MOSS, type MossRun } from './mossSlide.ts';
import { mossDecor, mossJoins, rockTake, slideCell, SLIDE_POSE } from './pieces/mossPiece.ts';
import { MOSS_ART } from './mossArt.ts';
import { TOYS_47 } from '../../tools/inspect/toys47.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MOSS_SPRAY_ROW as T, MOSS_SPRAY_TOY, mossSprayToyLayout } from './direct/mossSprayHarness.ts';

const runsOf = (lay: (typeof TOYS_47)[number][1]): MossRun[] => lay('normal').beats.flatMap((b) => b.moss ?? []);
const toy = (id: string) => runsOf(TOYS_47.find(([k]) => k === id)![1]);
const near = (a: number, b: number, d = 6) => Math.abs(a - b) <= d;

test('the joint pieces lie where each 4-7 toy run says: dips on rest pools and in valleys, tops on crests, lips on lip ends', () => {
  // 4-95: down into a valley (1250), up to a rest pool (1600-2000), over a crest down into a second valley (2650), up to a lip end (2850)
  const d95 = toy('4-95').flatMap((r) => mossDecor(mossPath(r)));
  assert.deepEqual(d95.map((d) => d.pic).sort(), ['dip', 'dip', 'dip', 'lip', 'top']);
  const dips = d95.filter((d) => d.pic === 'dip').sort((a, b) => a.x - b.x);
  // (a valley's dip sits at the arc's LOWEST point: 13 px on from 4-95's first joint, its slopes 26° in and 10° out)
  assert.ok(near(dips[0].x, 1250, 20) && dips[0].k2 !== undefined && dips[0].k > 0 && dips[0].k2 < 0, `valley 1: ${JSON.stringify(dips[0])}`);
  assert.ok(near(dips[1].x, 1800) && dips[1].k === 0 && dips[1].k2 === undefined && near(dips[1].y, 860), `the rest pool: ${JSON.stringify(dips[1])}`);
  assert.ok(near(dips[2].x, 2650, 20) && dips[2].k2 !== undefined, `valley 2: ${JSON.stringify(dips[2])}`);
  const top = d95.find((d) => d.pic === 'top')!, lip = d95.find((d) => d.pic === 'lip')!;
  assert.ok(top.x === 2000 && top.y === 860 && top.k === 0 && !top.flip, `the crest: ${JSON.stringify(top)}`);
  assert.ok(lip.x === 2850 && lip.y === 1060 && lip.k < 0 && !lip.flip, `the lip end, on the up-ramp: ${JSON.stringify(lip)}`);
  // 4-40: the two roads' inner lip is a crest (6° into 31°): the top; its level foot (2400-2700) a rest pool; no lip end
  const d40 = toy('4-40').flatMap((r) => mossDecor(mossPath(r)));
  assert.deepEqual(d40.map((d) => `${d.pic}@${Math.round(d.x)}`).sort(), ['dip@2550', 'top@1300']);
  // 4-41 and 4-43: a level foot each (rest pools); 4-42: a valley and a lip end
  assert.deepEqual(toy('4-41').flatMap((r) => mossDecor(mossPath(r))).map((d) => `${d.pic}@${Math.round(d.x)}`), ['dip@3000']);
  assert.deepEqual(toy('4-43').flatMap((r) => mossDecor(mossPath(r))).map((d) => `${d.pic}@${Math.round(d.x)}`), ['dip@1700']);
  assert.deepEqual(toy('4-42').flatMap((r) => mossDecor(mossPath(r))).map((d) => d.pic).sort(), ['dip', 'lip']);
  // (a lip at the LEFT end is the mirror: its corner on the first point)
  const left = mossDecor(mossPath({ pts: [{ x: 0, y: 300 }, { x: 400, y: 400 }, { x: 800, y: 400 }], ends: ['lip', 'ground'] }));
  assert.ok(left.some((d) => d.pic === 'lip' && d.x === 0 && d.flip), JSON.stringify(left));
});

test('the slide frame: surprised first, lean on a rise, the wobble at speed, flung in the air, on his feet on level moss', () => {
  const fall = 0.4, rise = -0.3, top = MOSS.top.normal;
  const at = (sliding: number | undefined, vx: number, extra: Partial<{ flung: boolean; vy: number }> = {}) => ({ sliding, vx, vy: extra.vy ?? (sliding ? vx * Math.tan(sliding) : 0), flung: extra.flung });
  assert.equal(slideCell(at(fall, 300), 0.2, false, 0.5), 'surprised');
  assert.equal(slideCell(at(fall, 300), SLIDE_POSE.surprise + 0.1, false, 0.5), 'slide');
  assert.equal(slideCell(at(rise, 300), 5, false, 0.5), 'lean', 'climbing a rise to the right');
  assert.equal(slideCell(at(fall, -300), 5, false, 0.5), 'lean', 'climbing the same slope to the left');
  assert.equal(slideCell(at(fall, 0.9 * top), 5, false, 0.1), 'slide-b', 'fast, inside the beat');
  assert.equal(slideCell(at(fall, 0.9 * top), 5, false, 0.9), 'slide', 'fast, outside the beat');
  assert.equal(slideCell(at(undefined, 400, { flung: true, vy: 100 }), 5, false, 0), 'flung');
  assert.equal(slideCell(at(undefined, 400, { vy: 100 }), 5, false, 0), null, 'his own jump: the standard hero');
  assert.equal(slideCell(at(0, 0), 5, false, 0), null, 'stopped on a rest pool: on his feet');
  assert.equal(slideCell(at(0, 120), 5, false, 0), null, 'walking on level moss: on his feet');
  assert.equal(slideCell(at(0, 300), 5, false, 0), 'slide', 'sliding across level moss faster than walking');
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: thrown off 4-42's lip he is flung until he lands; jumping from the moss he is never flung`, () => {
    setDifficulty(s);
    DIRECT_LEVELS[MOSS_SPRAY_TOY] = { id: MOSS_SPRAY_TOY, layouts: [{ normal: mossSprayToyLayout('normal'), easy: mossSprayToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(MOSS_SPRAY_TOY), () => {
        // (no input on the moss: the lip throws him; flung from the throw until he is down)
        const r = new RealPlay(MOSS_SPRAY_TOY, 1);
        const e = r.e as unknown as { mossRide: unknown };
        r.useRealInput();
        r.stand(T.start - 60, T.top);
        let on = false, flungAt = -1, landed = -1;
        for (let i = 0; i < 30 * 12 && landed < 0; i++) {
          r.frame(on ? {} : { right: true });
          on ||= !!e.mossRide;
          if (r.p.flung && flungAt < 0) flungAt = i;
          if (flungAt >= 0 && !r.p.flung) landed = i;
          if (flungAt >= 0 && landed < 0) assert.ok(!r.p.grounded && r.p.sliding === undefined, `flung at frame ${i} but grounded or on the moss`);
        }
        assert.ok(flungAt >= 0, 'the lip never flung him');
        assert.ok(landed > flungAt && (r.p.grounded || r.p.hanging || r.p.climbing), `flung from frame ${flungAt}; at ${landed} not down`);
        // (a tap on the slope: his own jump, never flung)
        const j = new RealPlay(MOSS_SPRAY_TOY, 1);
        const ej = j.e as unknown as { mossRide: unknown };
        j.useRealInput();
        j.stand(T.start - 60, T.top);
        let onJ = false, tapped = -1, back = -1;
        for (let i = 0; i < 30 * 4 && back < 0; i++) {
          const pad: Parameters<RealPlay['frame']>[0] = onJ ? {} : { right: true };
          if (onJ && tapped < 0 && j.p.x > T.start + 200) { pad.jump = true; pad.press = true; tapped = i; }
          j.frame(pad);
          onJ ||= !!ej.mossRide;
          // (in the air of his own jump, until he is back on the moss: never flung)
          if (tapped >= 0 && i > tapped && (ej.mossRide || j.p.grounded)) back = i;
          else if (tapped >= 0) assert.ok(!j.p.flung, `flung after his own jump at frame ${i}`);
        }
        assert.ok(tapped >= 0 && back > tapped + 3, `never on the slope to tap, or never in the air (tapped ${tapped}, back ${back})`);
      });
    } finally {
      delete DIRECT_LEVELS[MOSS_SPRAY_TOY];
      setDifficulty('normal');
    }
  });
}

test('the pictures are the cut\'s sizes at 2x world, and each file is in the inventory', () => {
  const files: Record<string, string> = { crust: 'crust', top: 'moss-top', dip: 'moss-dip', lip: 'moss-lip', slide: 'pk-slide', surprised: 'pk-surprised' };
  const inv = [fs.readFileSync(new URL('./art/inventory/w4.json', import.meta.url), 'utf8'), fs.readFileSync(new URL('./art/inventory/cast.json', import.meta.url), 'utf8')].join('');
  for (const [k, f] of Object.entries(files)) {
    const buf = fs.readFileSync(new URL(`../assets/w4-47/${f}.webp`, import.meta.url));
    // (a lossy or lossless WebP's own width and height: VP8 at 26, VP8L packed at 21, VP8X at 24)
    const kind = buf.toString('ascii', 12, 16);
    const [w, h] = kind === 'VP8X' ? [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)]
      : kind === 'VP8L' ? [1 + (buf.readUInt32LE(21) & 0x3fff), 1 + ((buf.readUInt32LE(21) >> 14) & 0x3fff)]
      : [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
    const A = MOSS_ART[k as keyof typeof MOSS_ART];
    assert.deepEqual([w, h], [A.w * 2, A.h * 2], `${f}.webp is ${w}x${h}, drawn ${A.w}x${A.h}`);
    assert.ok(inv.includes(`"w4-47#${f}"`) && inv.includes(`src/assets/w4-47/${f}.webp`), `${f} in the inventory`);
  }
});

test('the floor joins: every toy floor that meets a ground end at its height, and none elsewhere', () => {
  for (const [id, lay] of TOYS_47) {
    const runs = runsOf(lay), paths = runs.map(mossPath);
    const floors = lay('normal').beats.flatMap((b) => (b.floors ?? []).map((f) => ({ x: f.x0, y: f.y, width: f.x1 - f.x0 })));
    const joins = mossJoins(paths, floors).map((j) => `${j.side}@${j.x}`);
    const want = runs.flatMap((r) => [
      ...(r.ends[0] === 'ground' && floors.some((f) => f.x + f.width === r.pts[0].x && f.y === r.pts[0].y) ? [`-1@${r.pts[0].x}`] : []),
      ...(r.ends[1] === 'ground' && floors.some((f) => f.x === r.pts[r.pts.length - 1].x && f.y === r.pts[r.pts.length - 1].y) ? [`1@${r.pts[r.pts.length - 1].x}`] : []),
    ]);
    assert.ok(want.length >= 1, `${id}: its start floor meets the moss`);
    assert.deepEqual(joins, want, id);
  }
  // (a floor 40 px under the end, or 40 px short of it, is no join)
  const m = mossPath({ pts: [{ x: 400, y: 500 }, { x: 900, y: 700 }], ends: ['ground', 'ground'] });
  assert.deepEqual(mossJoins([m], [{ x: 0, y: 540, width: 400 }, { x: 940, y: 700, width: 300 }]), []);
});

test('the rock takes alternate across a run (never the second beside itself), and the second take is the face\'s size, in the inventory', () => {
  for (let i = -6; i < 6; i++) {
    assert.notEqual(rockTake(i, 2), rockTake(i + 1, 2), `tiles ${i} and ${i + 1} across share a take`);
    assert.equal(rockTake(i, 1), 0);
  }
  const size = (f: string) => {
    const buf = fs.readFileSync(new URL(`../assets/w4-41/${f}.webp`, import.meta.url));
    const kind = buf.toString('ascii', 12, 16);
    return kind === 'VP8X' ? [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)]
      : kind === 'VP8L' ? [1 + (buf.readUInt32LE(21) & 0x3fff), 1 + ((buf.readUInt32LE(21) >> 14) & 0x3fff)]
      : [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  };
  assert.deepEqual(size('gorge-face-b2'), size('gorge-face'), 'the second take is the gorge face\'s size');
  const cast = fs.readFileSync(new URL('./art/inventory/cast.json', import.meta.url), 'utf8');
  assert.ok(cast.includes('"w4-41#gorge-face-b2"') && cast.includes('src/assets/w4-41/gorge-face-b2.webp'), 'its inventory row');
});
