/**
 * World 3's SHARED level bricks (KIT-W3-BRICKS, R-165.629 / R-165.630): built once for every World 3 LEVEL stage (the ones that go along,
 * w3.ts W3_LEVEL_STAGES), never for one level. AUDIT-W3-c2 (11-30) rolled 3-6..3-9 on the landed line: every one is first refused by
 * the same missing bricks: no `b` (bounce) brick ('pool short ... no b section in the pool') and no climb that rises or falls ('shape ^
 * (rising): its sections rise 0 px', nodeAsks.ts:196). These are those bricks, each lit and in the dark, each with a find socket ('+')
 * and an ocelot socket, all World 3's own stone, branch, vine and bounce cap (inventory: w3#bank, w3#branch, bounce#cap-w3 'in game',
 * world_best 3, scale_ok). Sizes are Pokey's (89.1 px tall): plain steps 54 px (0.61 of him), the vine two Pokeys (180 px), a bounce lip
 * 205 px over the floor (the bounce's own reach, a lip a jump alone never makes).
 *
 * w3.ts takes them with ONE line (W3_LEVEL: `...w3LevelBricks(W3_LEVEL_STAGES)`), so the 3-1 and 3-2 kits' merges stay trivial; the
 * stage list comes in as an argument (w3.ts imports this file: an import back would read it before it is made).
 */
import { darkEnds } from '../dark.ts';
import type { NodeJob, SectionPiece, SectionTemplate, Socket } from '../types.ts';

/** the jobs a level brick with an animal serves: never a teach (the first of a kind is the build's, level.md rule 7), as w3.ts PROWL_JOBS */
const JOBS: NodeJob[] = ['practise', 'test', 'combine', 'twist', 'signature'];
/** the ocelot's floor (px): past its minGround (W3_CAST 220) and its sight (240), so it prowls the floor and he stands still on it (as w3.ts) */
const FLOOR: [number, number] = [540, 620];
/** a plain step (px; 0.61 of Pokey): under a single jump's reach, so nothing here asks for the double */
export const STEP = 54;
/** the vine (px): two Pokeys, past a plain jump's rise, so the vine is the way (as w3.ts PROWL_CLIMB_H) */
export const VINE_H = 180;
/** a bounce lip over the floor the cap stands on (px): inside the bounce's reach (a bounce lip stands 200-225 px up, types.ts `block`),
 *  past any plain or double jump's, so the cap is the way up */
export const LIP = 205;

/** an ocelot socket: World 3's prowler and nothing else, softened on Easy (as w3.ts ocelotAt) */
const ocelot = (id: string, on: string, t: [number, number]): Socket => ({ id, role: 'enemy', on, t, dn: 0, allow: ['ocelot'], maxThreat: 3, easy: 'soften' });
/** a find ('+'): a keepsake or relic the node's ask puts there (pipeline: sockets role 'find'), on the high or the far ground he earns */
const find = (on: string, t = 0.5): Socket => ({ id: `find-${on}`, role: 'find', on, t, dn: 34 });
const petals = (on: string): Socket => ({ id: `petals-${on}`, role: 'pickup', on, t: [0.3, 0.5], dn: 34, count: 2, span: 90, allow: ['pickups'] });
const petal = (on: string, t = 0.25): Socket => ({ id: `petal-${on}`, role: 'pickup', on, t, dn: 34 });
/** a flag that falls in the brick stands on its exit bank (never on the ocelot's floor: SAFE_APPROACH, pipeline.ts patchFor) */
const flag = (on: string): Socket => ({ id: 'flag', role: 'flag', on, t: 0.7 });

const bank = (key: string, w: [number, number], place: SectionPiece['place'], main = false): SectionPiece => ({ key, shape: 'bank', w, place, ...(main ? { main: true } : {}) });
/** World 3's bounce cap (bounce#cap-w3: 70 wide, 30 tall) standing on `on` near its far face */
const cap = (key: string, on: string): SectionPiece => ({ key, shape: 'bouncy', w: [70, 70], place: { kind: 'on', on, at: [0.84, 0.88], h: [30, 30] } });
/** the lip only the cap's bounce reaches (block 'bounce', from the cap: its rise is checked against the bounce's reach, not a jump's) */
const lip = (key: string, after: string, from: string, w: [number, number]): SectionPiece => ({ ...bank(key, w, { kind: 'walk', after, dy: -LIP }, true), block: 'bounce', from, landing: true });

type Brick = Omit<SectionTemplate, 'feel' | 'archetypes' | 'jobs' | 'mirrorable' | 'entry' | 'exit'>;
const brick = (feel: readonly string[], b: Brick): SectionTemplate => ({
  ...b, feel, archetypes: 'any', jobs: JOBS, mirrorable: false,
  entry: { piece: 'in', kind: 'ground' }, exit: { piece: 'out', kind: 'ground' },
} as SectionTemplate);
/** the same brick in the dark: the dark stretch from its entry to its exit, a glowworm at its end (gen2/dark.ts darkEnds), as w3.ts inTheDark */
const dark = (s: SectionTemplate, name: string): SectionTemplate => ({
  ...s, id: `${s.id}-dark`, name, difficulty: s.difficulty + 1, sockets: [...darkEnds(s.entry.piece, s.exit.piece, 'glow'), ...s.sockets],
});

/**
 * THE BOUNCE (R-165.629; 3-6 'Pb1>', 3-7 'Pb1>', 3-9 'Pb1&<:&ocelot*2', and 3-1, 3-4, 3-5's b nodes): a stone bank, a step down onto the
 * ocelot's floor, World 3's bounce cap at its far face, a lip only the cap reaches, the find on the lip. He walks in, stands still while
 * the ocelot looks away, and the cap springs him up out of its reach. Two shapes:
 *   - the spring out: one floor, one ocelot; off the lip down onto the exit bank (151 px, a walk off), level with where he came in;
 *   - the two floors: an ocelot on each side of the lip (the node's '*2'); off the lip down onto the second floor, a step back up.
 */
function bounceUp(feel: readonly string[]): SectionTemplate {
  return brick(feel, {
    id: 'w3-bounce-up', name: 'the cap up and out',
    phases: ['ki', 'sho', 'ten', 'ketsu'], difficulty: 3, needs: ['jump'], content: 'bounce', maxPerStage: 3,
    pieces: [
      bank('in', [280, 320], { kind: 'start' }),
      bank('floor', FLOOR, { kind: 'walk', after: 'in', dy: STEP }),
      cap('cap', 'floor'),
      lip('lip', 'floor', 'cap', [300, 360]),
      bank('out', [280, 320], { kind: 'walk', after: 'lip', dy: LIP - STEP }),
    ],
    exitDy: 0,
    sockets: [petals('in'), ocelot('ocelot', 'floor', [0.3, 0.4]), find('lip'), petal('out'), flag('out')],
  });
}
function bouncePair(feel: readonly string[]): SectionTemplate {
  return brick(feel, {
    id: 'w3-bounce-pair', name: 'the cap between two ocelot floors',
    phases: ['sho', 'ten', 'ketsu'], difficulty: 4, needs: ['jump'], content: 'bounce', maxPerStage: 3,
    pieces: [
      bank('in', [280, 320], { kind: 'start' }),
      bank('low', FLOOR, { kind: 'walk', after: 'in', dy: STEP }),
      cap('cap', 'low'),
      lip('lip', 'low', 'cap', [260, 300]),
      bank('high', FLOOR, { kind: 'walk', after: 'lip', dy: LIP }),
      bank('out', [260, 300], { kind: 'walk', after: 'high', dy: -STEP }),
    ],
    exitDy: 0,
    sockets: [petals('in'), ocelot('ocelot1', 'low', [0.3, 0.4]), find('lip'), ocelot('ocelot2', 'high', [0.5, 0.6]), petal('out'), flag('out')],
  });
}

/**
 * THE RISING CLIMB (R-165.630; 3-6 'Pc1^+<:#dark:+keepsake', 3-9 'Cc1^&>:#dark:&ocelot*2'): a step down onto the ocelot's floor, the vine
 * up its far end (two Pokeys) onto a branch shelf, and on along the high ground: the brick leaves higher than it came in (126 px; the
 * high one a plain step more, 180 px). The exit bank stands level with the shelf, 180 px over the floor: no jump reaches it, the vine is
 * the way. The find waits on the shelf.
 */
function rise(feel: readonly string[], high: boolean): SectionTemplate {
  const top = high ? 'ledge' : 'shelf';
  return brick(feel, {
    id: `w3-rise-climb${high ? '-high' : ''}`, name: `up the vine${high ? ' and a step higher' : ''}`,
    phases: ['sho', 'ten', 'ketsu'], difficulty: 3, needs: ['climb'], content: 'climb', maxPerStage: 3,
    pieces: [
      bank('in', [280, 320], { kind: 'start' }),
      bank('foot', FLOOR, { kind: 'walk', after: 'in', dy: STEP }),
      { key: 'vine', shape: 'vine', w: 0, place: { kind: 'climb', on: 'foot', at: 1, h: VINE_H } },
      { key: 'shelf', shape: 'branch', w: [220, 260], place: { kind: 'over', on: 'vine', at: 0, dy: 0 }, main: true },
      ...(high ? [{ key: 'ledge', shape: 'branch' as const, w: [200, 240] as [number, number], place: { kind: 'walk' as const, after: 'shelf', dy: -STEP } }] : []),
      bank('out', [280, 320], { kind: 'walk', after: top, dy: 0 }),
    ],
    exitDy: STEP - VINE_H - (high ? STEP : 0),
    sockets: [petals('in'), ocelot('ocelot', 'foot', [0.3, 0.45]), find('shelf'), petal('out'), flag('out')],
  });
}

/**
 * THE FALLING CLIMB (R-165.630; 3-7 'Pc1_<', and 3-1, 3-5's falling climbs): the bank ends at a drop with World 3's vine down its face
 * (two Pokeys) to the ocelot's floor, a step back up onto the exit bank: the brick leaves lower than it came in (126 px). The low one
 * climbs down onto a landing first and steps down again to the floor (180 px). Straight down the vine always climbs (STAGE-RULES); the
 * find waits on the far bank.
 */
function fall(feel: readonly string[], low: boolean): SectionTemplate {
  const down = low ? 'mid' : 'foot';
  return brick(feel, {
    id: `w3-fall-climb${low ? '-low' : ''}`, name: `down the vine${low ? ' and a step lower' : ''}`,
    phases: ['sho', 'ten', 'ketsu'], difficulty: 3, needs: ['climb'], content: 'climb', maxPerStage: 3,
    pieces: [
      bank('in', [280, 320], { kind: 'start' }),
      bank(down, low ? [260, 300] : FLOOR, { kind: 'walk', after: 'in', dy: VINE_H }),
      { key: 'vine', shape: 'vine', w: 0, place: { kind: 'climb', on: down, at: 0.04, h: VINE_H } },
      ...(low ? [bank('foot', FLOOR, { kind: 'walk', after: 'mid', dy: STEP })] : []),
      bank('out', [280, 320], { kind: 'walk', after: 'foot', dy: -STEP }, true),
    ],
    exitDy: VINE_H - STEP + (low ? STEP : 0),
    sockets: [petals('in'), ocelot('ocelot', 'foot', [0.5, 0.6]), petal('out'), find('out'), flag('out')],
  });
}

/** World 3's shared level bricks for the stages `feel` names (w3.ts W3_LEVEL_STAGES), lit then dark, in the order a pool reads them */
export function w3LevelBricks(feel: readonly string[]): SectionTemplate[] {
  const lit = [bounceUp(feel), bouncePair(feel), rise(feel, false), rise(feel, true), fall(feel, false), fall(feel, true)];
  const dark_ = lit.map((s) => dark(s, `${s.name}, in the dark`));
  return [...lit, ...dark_];
}
