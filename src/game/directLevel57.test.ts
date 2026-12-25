/**
 * 5-7 "Just for a Minute" (direct/level57.ts): the level as laid; the lead's words verbatim, each in one place and each on its own storey; the
 * pink bell on the first screen in both shapes; the camp nobody can jump past (everyone goes through the arch by the empty chair); a way on
 * from every floor with every crumbling bough gone; no step of the road he could walk in under; Easy never harder.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { W5_DOT_LINES } from './w5Lines.ts';
import { bellSeen, CAMP, RUDE_LINES, TUG } from './w5Rude.ts';
import { DOT_HINTS, findForStage } from './finds.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { LEVEL_57, LINE_IDS_57, LINES_57, MARKS_57, TAG_57, TREE57, WAYS } from './direct/level57.ts';
import { validateStage } from './levelCheck.ts';
import { bankVeils } from './w5PadsLook.ts';
import { limbPath } from './limbArt.ts';
import type { Limb } from './limbLine.ts';
import { easyStage } from './easyMode.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';

const { treePlan } = await import('../../tools/inspect/treePlan.ts');
const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '5-7')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_57.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const on = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };
/** the camp's storey: its place in the marks */
const CAMP_AT = 7;

/** the lead's words for 5-7, verbatim (reference/handoffs/briefs-1222/direct-57.txt, 12-22): the one place a test holds them */
const WORDS = {
  foot: 'Three ways up. They all meet.', sleep: 'He sat. Just for a minute, probably.', sleep2: "His tea's still warm.", bell: "There's a pink bell up there.",
  note: "Dot? You've gone quiet.", note2: "I'm fine. Keep climbing.", top: "That's where she was going.",
} as const;
const WHO: Record<keyof typeof WORDS, 'Dot' | 'Pokey'> = { foot: 'Dot', sleep: 'Dot', sleep2: 'Pokey', bell: 'Pokey', note: 'Pokey', note2: 'Dot', top: 'Dot' };

test('the registry: 5-7 is its hand-made file on both settings, the same stage on every build; its row, journal and clue as the lead gave them', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 5-7 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
  }
  const row = stageSpec(5, 7);
  assert.deepEqual([row?.type, row?.name, row?.desc], ['ascent', 'Just for a Minute', 'One big tree, and everyone in it is asleep. Climb quietly.']);
  assert.equal(STAGE_LINES['5-7'], "They all sat down for just a minute. There's moss on them. I went up on my toes. I did not sit.");
  assert.equal(STAGE_CLUES['5-7'].title, 'A Blanket, Folded');
  assert.ok(JSON.stringify(STAGE_CLUES['5-7']).includes('Folded in a hurry. Somebody got up in time.'));
});

test('the words, verbatim, each held in one place and said on its own storey only; the ribbon\'s "Not here" is the piece\'s; the old 5-7\'s line is gone', () => {
  const rows = [...DOT_LINES, ...W5_DOT_LINES];
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    assert.deepEqual(rows.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]).map((r) => [r[0], r[1], r[5]]), [[LINE_IDS_57[k], '5-7', WORDS[k]]], `'${WORDS[k]}'`);
    assert.equal(LINES_57[k], WORDS[k]);
  }
  assert.equal(RUDE_LINES.refuse, "Not here. They'd wake.");
  assert.equal(TAG_57, 'Not tea');
  assert.ok(!rows.some((r) => /thread hums/i.test(`${r[4]} ${r[5]}`)), "the old 5-7's wayside line");
  for (const s of SETTINGS) {
    const says = all(s, 'says');
    const row = (Object.keys(WORDS) as Array<keyof typeof WORDS>).map((k): [string, string | undefined] => [WORDS[k], WHO[k]]);
    assert.deepEqual(says.map((q) => [q.text, q.story]), row, `${s}: in the order he climbs`);
    // (the road folds back over the same x: a line is said only near its own storey's height)
    const lines = MARKS_57[s].storeys.map((q) => TREE57.ground - q.y);
    for (const q of says) {
      assert.ok(q.band, `${s}: '${q.text}' has no height`);
      const storeys = lines.filter((y) => y > q.band![0] - 60 && y < q.band![1] + 60).length;
      assert.ok(storeys <= 1, `${s}: '${q.text}' would be said on ${storeys} storeys`);
    }
    // (no line waits for a moment: her answer is laid just past the chair, and nobody gets by that without the note: he sits down in it as he comes)
    assert.deepEqual(says.filter((q) => q.on), []);
    assert.equal(all(s, 'sleepers').filter((q) => q.note && q.stop).length, 1);
  }
});

test('the note: Pell\'s blanket note is 5-7\'s find, in plain sight on the one empty chair, and its hint names the tree', () => {
  assert.equal(findForStage(5, 7)?.id, 'w5_note');
  assert.equal(DOT_HINTS.w5_note, 'The tree of sleepers. Look for a pink bell.');
  for (const s of SETTINGS) {
    const finds = generateStage(cfg(), s).collectibles.filter((c) => c.type === 'find') as Array<{ findId?: string; hidden?: boolean }>;
    assert.deepEqual(finds.map((c) => [c.findId, c.hidden]), [['w5_note', false]], s);
    // (four asleep round the empty chair; the others on the way up)
    const camp = L(s).beats.find((b) => (b.sleepers ?? []).some((q) => q.note))!;
    assert.equal(camp.sleepers!.filter((q) => !q.note).length, 4, s);
    assert.equal(camp.sleepers!.filter((q) => q.note).length, 1, s);
  }
});

test('the bell is on the first screen, upright and sideways, and changes sides as he climbs', () => {
  for (const s of SETTINGS) {
    const { bell, storeys } = MARKS_57[s], start = { x: L(s).spawn.x, y: L(s).spawn.floor };
    assert.ok(Math.hypot(bell.x - start.x, bell.y - start.y) < CAMP.far - CAMP.fade, `${s}: faint from the start`);
    for (const [hw, hh] of [[220, 476], [476, 220]]) {
      const b = bellSeen(bell, { x: start.x, y: start.y - hh * 0.4, hw, hh })!;
      assert.ok(b && b.alpha === 1 && Math.abs(b.x - start.x) < hw && Math.abs(b.y - (start.y - hh * 0.4)) < hh, `${s}: not on the first screen (${hw}x${hh})`);
    }
    for (const q of storeys.slice(0, CAMP_AT)) assert.ok((bell.x - q.from) * (bell.x - q.to) < 0, `${s}: on ${q.name} the bell stays on one side`);
  }
});

test('no step of the road that he could walk in under: floors that touch differ by 14 px at most (engine.ts WALL_H: a thin floor has no side)', () => {
  for (const s of SETTINGS) {
    const thin = all(s, 'floors').filter((q) => (q.thin ?? 999) < 50);
    // (both ways: at a's end toward b. A floor higher than a step he walks up needs a's own level to go on under it, or a break before it)
    for (const a of thin) for (const b of thin) for (const [x, meets] of [[a.x1, Math.abs(a.x1 - b.x0) < 2], [a.x0, Math.abs(a.x0 - b.x1) < 2]] as const) {
      const up = a.y - b.y;
      if (a === b || !meets || up <= 14 || up > 100) continue;
      const on2 = thin.some((c) => c !== a && c !== b && Math.abs(c.y - a.y) <= 14 && c.x0 <= x + 2 && c.x1 >= x - 2);
      assert.ok(on2, `${s}: he walks in under a step of ${up} px at ${x},${a.y}`);
    }
  }
});

test('with EVERY crumbling bough gone at once, every floor that holds still has a way on to the top; on Easy none crumbles', () => {
  const st = generateStage(cfg(), 'normal');
  const plats = st.platforms as Array<{ id: number; x: number; y: number; type: string; art?: string }>;
  const gone = new Set(plats.filter((q) => q.type === 'fragile').map((q) => q.id));
  assert.ok(gone.size >= 20, `only ${gone.size} crumble`);
  // (the singing leaves are a way too, one way: the engine's own groups)
  const web = (new RealPlay('5-7', 1).e as unknown as { w5: { web: { groups: Parameters<typeof treePlan>[3] } } }).w5.web.groups;
  assert.equal(web!.length, 3, 'the three groups of leaves');
  for (const seed of [1, 2, 3]) {
    const plan = treePlan(st, seed, gone, web);
    assert.ok(plan, 'no way up the tree');
    const lost = plats.filter((q) => !gone.has(q.id) && q.art !== 'kit' && !plan.cost.has(q.id));
    assert.deepEqual(lost.map((q) => [q.x, TREE57.ground - q.y]), [], `seed ${seed}: floors with no way on`);
  }
  assert.equal(all('easy', 'floors').filter((q) => q.crumble).length, 0);
});

test('the turn: storey 3\'s picture again (the chest, its ribbon, the ledge at one height); there Dot pulls, here she will not', () => {
  for (const s of SETTINGS) {
    const [yes, no] = all(s, 'tugs') as Array<{ x: number; floor: number; refuse?: true; up?: number }>;
    assert.deepEqual([!!yes.refuse, !!no.refuse], [false, true], s);
    const ledge = (k: number) => MARKS_57[s].storeys[k].high[0];
    assert.equal(ledge(2)[2], ledge(CAMP_AT)[2], `${s}: the two ledges stand at different heights`);
    assert.ok(ledge(2)[2] > 185 && ledge(2)[2] - TUG.up < 185, `${s}: the ledge is not the drawer's to give`);
  }
});

test('nobody jumps past the camp: from every bough before it, a jump, a second jump and the leaf held, he goes on through the arch or not at all', () => {
  for (const s of SETTINGS) on(s, () => {
    const S = MARKS_57[s].storeys[CAMP_AT], line = TREE57.ground - S.y, d = S.to > S.from ? 1 : -1, at = (u: number) => S.from + d * u;
    const chair = (MARKS_57[s].bell.x - S.from) * d, floor = MARKS_57[s].bell.y + CAMP.bell;
    const lips = [...S.roads, ...S.high].filter((r) => r[1] < chair && r[2] > -50).map((r) => [r[1], r[2]] as const);
    assert.ok(lips.length >= 5);
    const sim = new RealPlay('5-7', 1);
    sim.safe = false;
    let flights = 0;
    for (const [u, h] of lips) for (const second of [6, 10, 14, 18, 22, 30]) {
      const p = (sim.e as unknown as { player: Record<string, number | boolean | undefined> }).player as unknown as { x: number; y: number; grounded: boolean };
      Object.assign(p, { x: at(u - 90), y: line - h, vx: 0, vy: 0, grounded: true, climbing: false, netId: undefined, hanging: false, isVineSwinging: false, jumpsLeft: 2 });
      let jumped = -1;
      for (let i = 0; i < 200; i++) {
        const v = (p.x - S.from) * d, press = jumped < 0 ? v >= u - 20 : i === jumped + second;
        if (press && jumped < 0) jumped = i;
        sim.frame({ ...(d > 0 ? { right: true } : { left: true }), jump: jumped >= 0, press });
        if (Math.abs((p.x - S.from) * d - chair) < 12) assert.ok(floor - p.y < 190, `${s}: from ${u},${h} (second jump ${second}) he is ${Math.round(floor - p.y)} px over the camp's floor at the chair`);
        if ((p.x - S.from) * d > chair + 100 || (p.grounded && p.y > floor - 30)) break;
      }
      flights++;
    }
    assert.ok(flights >= 30);
  });
});

test('Easy is never harder: every bough at least as long, the same storeys, ways, words and things; a heart by every flag', () => {
  const [n, e] = [L('normal'), L('easy')];
  assert.deepEqual(e.beats.map((b) => b.name), n.beats.map((b) => b.name));
  for (const [i, b] of n.beats.entries()) {
    const q = e.beats[i];
    assert.equal(q.floors?.length, b.floors?.length, b.name);
    for (const [k, f] of (b.floors ?? []).entries()) assert.ok(q.floors![k].x0 <= f.x0 && q.floors![k].x1 >= f.x1 && q.floors![k].y === f.y, `${b.name}: bough ${k} is shorter on Easy`);
    // (Easy hangs a net where Normal has some of its vines, WaysRow.easyNets: as many ways up, never fewer nets)
    const ways = (r: Beat) => (r.nets ?? []).length + (r.climbs ?? []).length;
    assert.equal(ways(q), ways(b), `${b.name}: ways up`);
    assert.ok((q.nets ?? []).length >= (b.nets ?? []).length, `${b.name}: nets`);
    for (const k of ['sleepers', 'tugs', 'stumps', 'flags', 'props'] as const) assert.equal((q[k] ?? []).length, (b[k] ?? []).length, `${b.name}: ${k}`);
  }
  assert.equal(all('easy', 'hearts').length, all('easy', 'flags').length);
  assert.ok(all('normal', 'hearts').length <= all('easy', 'hearts').length);
});

test('the ways up: eleven climbs, no two rows the same, and the last before the top has neither net nor vine', () => {
  assert.equal(WAYS.length, MARKS_57.normal.storeys.length);
  assert.equal(new Set(WAYS.map((w) => JSON.stringify(w))).size, WAYS.length);
  const crux = WAYS[WAYS.length - 1];
  assert.ok(!crux.nets && !crux.vines && crux.boughs!.filter((b) => b[3]).length >= 6);
});

test("the game's own checks pass it on both settings, and every petal, heart and find can be reached", () => {
  for (const s of SETTINGS) on(s, () => {
    const st = s === 'easy' ? easyStage(generateStage(cfg(), s)) : generateStage(cfg(), s);
    const v = validateStage(st);
    assert.ok(v.ok, `${s}: ${v.errors.slice(0, 4).join('; ')}`);
    assert.deepEqual(pickupCheck(st), [], s);
  });
});

test('NO UPRIGHT EDGE IN THE OPEN SKY: a web hung up the tree, over the garden\'s bank, has no veil under it (it ran down through every storey below); planted (the bank taken to be at every height): RED', () => {
  for (const set of SETTINGS) on(set, () => {
    const st = generateStage(cfg(), set) as unknown as { crown?: { from: number }; spawnY: number; platforms: Parameters<typeof bankVeils>[1]; proto: { w5: { web: { groups: Parameters<typeof bankVeils>[0]['groups'] } } } }, groups = st.proto.w5.web.groups, foot = LEVEL_57.layouts[0][set].height;
    assert.ok(st.crown, 'its backdrop climbs');
    assert.deepEqual(bankVeils({ groups }, st.platforms, foot, st.spawnY - st.crown.from), []);
    assert.equal(bankVeils({ groups }, st.platforms, foot).length, groups.length, 'planted');
  });
});

test('NO STOREY CAN BE SKIPPED: flown in the engine from every floor of every storey (its ends and every 90 px, left, right and straight up, four second jumps, the leaf held), he comes down on no floor of a storey above; only the ways between them lead up; planted (storey 7\'s low ledge hung 40 px lower): RED', () => {
  const fly = (s: Setting, drop: number): { flights: number; skips: string[] } => {
    const S = MARKS_57[s].storeys, sim = new RealPlay('5-7', 1);
    sim.safe = false;
    const rows = S.map((q) => { const d = q.to > q.from ? 1 : -1; return [...q.roads, ...q.high].map((r) => ({ x0: Math.min(q.from + d * r[0], q.from + d * r[1]), x1: Math.max(q.from + d * r[0], q.from + d * r[1]), y: TREE57.ground - q.y - r[2] })); });
    const skips: string[] = [];
    let flights = 0;
    if (drop) {
      const low = rows[6][rows[6].length - 1], it = sim.platforms.find((q) => q.y === low.y && Math.abs(q.x - low.x0) <= 24)!;
      it.y += drop;
      low.y += drop;
    }
    for (let k = drop ? 5 : 0; k + 1 < (drop ? 7 : rows.length); k++) for (const f of rows[k]) {
      if (!rows.slice(k + 1).flat().some((u) => u.y > f.y - 330 && u.y < f.y - 60 && u.x1 > f.x0 - 420 && u.x0 < f.x1 + 420)) continue;
      const xs = [Math.min(f.x0 + 14, f.x1), Math.max(f.x1 - 14, f.x0)];
      for (let x = f.x0 + 90; x < f.x1 - 60; x += 90) xs.push(x);
      for (const x of xs) for (const dir of [-1, 0, 1]) for (const second of [8, 11, 14, 18]) {
        const p = sim.p as unknown as { x: number; y: number; grounded: boolean; climbing: boolean };
        Object.assign(p, { x: Math.max(24, x), y: f.y, vx: dir * 285, vy: 0, grounded: true, climbing: false, netId: undefined, hanging: false, isVineSwinging: false, jumpsLeft: 2 });
        for (const q of sim.platforms) if (q.type === 'fragile') { q.broken = false; q.fragileTimer = undefined; }
        flights++;
        for (let i = 0; i < 70; i++) {
          sim.frame({ left: dir < 0, right: dir > 0, jump: true, press: i === 0 || i === second });
          if (i > 4 && (p.grounded || p.climbing)) break;
        }
        if (p.climbing || !p.grounded || p.y > f.y - 60) continue;
        const to = rows.findIndex((r, j) => j > k && r.some((u) => Math.abs(u.y - p.y) < 3 && p.x >= u.x0 - 26 && p.x <= u.x1 + 26));
        if (to > k) skips.push(`${s}: from storey ${k + 1}, x ${Math.round(x)} y ${f.y}, onto storey ${to + 1} at ${Math.round(p.x)},${Math.round(p.y)}`);
      }
    }
    return { flights, skips };
  };
  for (const s of SETTINGS) on(s, () => {
    const now = fly(s, 0);
    assert.ok(now.flights > 1500, `${now.flights} flights`);
    assert.deepEqual(now.skips.slice(0, 6), []);
    assert.ok(fly(s, 40).skips.length > 0, `${s}: planted`);
  });
});

test('ONLY SKY IN A REAL DROP: where a gap in a storey\'s road has no floor and no ground anywhere under it, no painted limb crosses it (one ran up over it like a ramp, and he fell through it); planted (that limb): RED', () => {
  const crossed = (s: Setting, more: Limb[] = []): { drops: number; bad: string[] } => {
    // (a bough's own thin tip hangs this far past its end, px; on Easy each end reaches 20 further than its row says)
    const TIP = s === 'easy' ? 56 : 36;
    const floors = all(s, 'floors'), limbs = [...all(s, 'limbs'), ...more], bad: string[] = [];
    let drops = 0;
    for (const q of MARKS_57[s].storeys) {
      const d = q.to > q.from ? 1 : -1, row = q.roads.map((r) => ({ x0: Math.min(q.from + d * r[0], q.from + d * r[1]), x1: Math.max(q.from + d * r[0], q.from + d * r[1]), y: TREE57.ground - q.y - r[2] })).sort((a, b) => a.x0 - b.x0);
      row.slice(1).forEach((b, i) => {
        const a = row[i], mid = (a.x1 + b.x0) / 2, top = Math.min(a.y, b.y);
        if (b.x0 - a.x1 < 40 || floors.some((g) => g.y > top + 30 && g.x0 < mid && g.x1 > mid)) return;
        drops++;
        for (const l of limbs) for (const p of limbPath(l, 7)) if (p.x > a.x1 + TIP && p.x < b.x0 - TIP && p.y + p.w / 2 > top - 60) { bad.push(`${s}: ${q.name}: a limb at ${Math.round(p.x)},${Math.round(p.y)} in the drop ${a.x1}..${b.x0}`); break; }
      });
    }
    return { drops, bad };
  };
  for (const s of SETTINGS) {
    const now = crossed(s);
    assert.ok(now.drops >= 1, `${s}: ${now.drops} real drops`);
    assert.deepEqual(now.bad, []);
    assert.equal(crossed(s, [{ pts: [[2003, 4250, 83], [2700, 4080, 70], [3098, 3927, 40], [3300, 3920, 14]] }]).bad.length, 1, 'planted');
  }
});
