/**
 * The bosses. Every world's boss has its own list of moves, its own tells and its own way of being
 * punished, so no two fights feel alike. The shared rules (telegraph -> attack -> recovery) live in bossAI.ts.
 *
 * Reading a fight:
 *   tell   the boss visibly winds up (and the floor shows where it will land). It is armored: light hits
 *          only clang off, but a hook or a mega punch knocks it out of the move.
 *   act    the attack. Dodge it.
 *   rec    recovery: the boss is wide open. This is when you hit it.
 *   stun   it crashed or was staggered: wide open for longer.
 */
import type { BossEntity } from './types.ts';
import {
  aimed,
  arc,
  beam,
  bolt,
  column,
  dropAt,
  floorWave,
  headWave,
  lob,
  makeHazard,
} from './bossAI.ts';
import type { BossCtx, BossDef, MoveDef } from './bossAI.ts';
import { VF, lungeAim, venomHurt, venomWeak } from './venomFang.ts';

// ───────────────────────────── shared move builders ─────────────────────────────

const bodyBox = (b: BossEntity) => ({ x: b.x - b.width / 2, y: b.y - b.height / 2, w: b.width, h: b.height });

/** a box in front of the boss, reaching `reach` px past its body */
const frontBox = (b: BossEntity, c: BossCtx, reach: number, top: number, bottom: number) => {
  const d = b.facing;
  const x0 = d > 0 ? b.x + b.width / 2 - 14 : b.x - b.width / 2 + 14 - reach;
  return { x: x0, y: c.arena.floor - top, w: reach, h: top - bottom };
};

/** a box on both sides of the boss, low or high */
const bothSides = (b: BossEntity, c: BossCtx, reach: number, top: number, bottom: number) => [
  { x: b.x + b.width / 2 - 10, y: c.arena.floor - top, w: reach, h: top - bottom },
  { x: b.x - b.width / 2 + 10 - reach, y: c.arena.floor - top, w: reach, h: top - bottom },
];

/** keep a warning marker sliding toward the player for the first part of the windup, then lock it */
function trackMark(b: BossEntity, c: BossCtx, id: number, dt: number, until: number, speed = 260, offset = 0) {
  if (b.ai!.t > until) return;
  const h = c.hazards.find((x) => x.id === id);
  if (!h) return;
  const dx = c.px + offset - h.x;
  h.x += Math.max(-speed * dt, Math.min(speed * dt, dx));
}

/** all hazards a move made share an id list in `d` so the windup can find them */
function addMark(c: BossCtx, b: BossEntity, h: { id: number }, slot: number) {
  b.ai!.d['h' + slot] = h.id;
}

/** a charge across the floor; a wall crash stuns (if the move says so) */
function chargeMove(o: { tell: number; maxT: number; rec: number; speed: number; stun?: number; min?: number; max?: number; phase?: number; weight?: number; text?: string; interruptible?: boolean }): MoveDef {
  return {
    tell: o.tell,
    act: o.maxT,
    rec: o.rec,
    min: o.min,
    max: o.max,
    phase: o.phase,
    weight: o.weight,
    pose: 'charge',
    interruptible: o.interruptible,
    crashText: o.text,
    stunAfter: o.stun ? () => o.stun! : undefined,
    onAct: (b) => {
      b.ai!.d.dir = b.facing;
    },
    tick: (b, c, dt) => {
      const br = b.ai!;
      const dir = br.d.dir || b.facing;
      b.facing = dir > 0 ? 1 : -1;
      b.x += dir * o.speed * dt;
      br.hurt = [bodyBox(b)];
      const half = b.width / 2;
      if (b.x <= c.arena.left + half + 2 || b.x >= c.arena.right - half - 2) {
        if (!br.d.crashed && o.stun) {
          br.d.crashed = 1;
          c.shake(0.75);
          c.thud(true);
          c.debris(b.x + dir * half, c.arena.floor - 20, '#a16207');
        }
        // without a stun it simply ends at the wall
        if (!o.stun) br.t = o.maxT;
      }
    },
  };
}

/** a leap that lands where the player was when it began */
function leapMove(o: {
  tell: number;
  act: number;
  rec: number;
  height: number;
  min?: number;
  max?: number;
  phase?: number;
  weight?: number;
  onLand: (b: BossEntity, c: BossCtx) => void;
}): MoveDef {
  return {
    tell: o.tell,
    act: o.act,
    rec: o.rec,
    min: o.min,
    max: o.max,
    phase: o.phase,
    weight: o.weight,
    pose: 'leap',
    onAct: (b, c) => {
      const br = b.ai!;
      const half = b.width / 2;
      br.d.x0 = b.x;
      br.d.x1 = Math.max(c.arena.left + half, Math.min(c.arena.right - half, c.px));
      b.facing = br.d.x1 >= b.x ? 1 : -1;
    },
    tick: (b, c, dt, t) => {
      const br = b.ai!;
      const u = Math.min(1, t / o.act);
      const e = u * u * (3 - 2 * u);
      b.x = br.d.x0 + (br.d.x1 - br.d.x0) * e;
      br.air = arc(u) * o.height;
      br.hurt = [bodyBox(b)];
      if (u >= 1 && !br.d.landed) {
        br.d.landed = 1;
        br.air = 0;
        o.onLand(b, c);
      }
    },
  };
}

const impact = (b: BossEntity, c: BossCtx, shake: number, color: string) => {
  c.shake(shake);
  c.thud(true);
  c.debris(b.x, c.arena.floor - 8, color);
};

// ───────────────────────────── 1. Venom Fang: emerald boa ─────────────────────────────

/** the two little snakes he calls down from the canopy (phase 2), where a hero has room to deal with them */
const venomSnakes = (c: BossCtx) => {
  for (const dx of [250, 560]) {
    const x = c.arena.left + dx;
    if (c.dropMinion) c.dropMinion('snake', x);
    else c.spawnMinion('snake', x, c.arena.floor);
  }
};

// the gentlest boss in the game (Matt, 2026-10-24: "this needs to be the easiest of the bosses"). One move to learn, the stage plan's
// low lunge: he rears back with the floor flashing, his head sweeps along the ground to the far end, you dodge by getting off the
// floor, and his dazed head lies there to be punched. Each phase adds one World 1 move. The geometry is in venomFang.ts.
const VENOM: BossDef = {
  world: 1,
  name: 'Venom Fang',
  // the coil pile: it only hurts while he winds up and lunges
  w: 250,
  h: 150,
  artDy: 0,
  speed: [0, 0, 0],
  prefer: 0,
  gap: [1.6, 1.35, 1.15],
  color: '#84cc16',
  color2: '#365314',
  // six hits (a hook or a kick is one segment of the bar, a jab half of one), and each opening takes two before he pulls back,
  // so the fight is three clean openings, one a phase
  hp: 12,
  hits: 6,
  openCap: 4,
  openCue: true,
  // (QA gate: said at the third phase while she stood on open ground) said when Pokey first stands on the cracking stump
  crackTip: "The stump is cracking now. Don't stay on it too long!",
  // his coils never hurt by touch: only the lunge's head and neck do, after the rear-back (QA gate: a heart lost standing against
  // the coils while he sat up)
  bodyGrace: 99,
  // (2026-10-26, QA: the first lunge came 1.2 s after Dot's tip, before it could be read) he sizes you up first, and he hisses as
  // he rears back (his tell sound, audio.ts playBossTell)
  firstIdle: 3.2,
  weakAt: (b, floor) => venomWeak(b, floor),
  openAfter: ['sweep'],
  aimText: 'HIT HIS HEAD WHEN IT IS DOWN!',
  faceFixed: true,
  frameArena: true,
  // (0.84 until the QA gate: sideways, Pokey at the treetop sat under Dot's bubble and the lives badge)
  floorAt: 0.92,
  arenaW: 1300,
  lair: 'venom',
  entrance: { eye: [190, 242, 100], dark: [1, 6, 3] },
  guide: {
    // (short: four lines of it covered the treetop it sends you to, sideways)
    start: 'When he rears back, get off the ground: the tree, the stump or the vine. Then punch his head!',
    2: 'Little snakes! Punch them, and keep an eye on Venom Fang.',
  },
  // three ways off the floor: the vine up the wall tree by the left fence, the stump (a double jump), and the liana in the middle
  climbs: [20],
  // (2026-10-26, QA gate: from the top of a 430 vine the climb down took ~1.9 s and the daze was over; pushing on at the top hopped him
  // off onto the floor under the lunge) the vine stops at 270, well clear of the lunge, and a root cradle at its top catches the hop
  climbTop: 270,
  // his coils sit right against the right fence: the gap behind them was a hiding place the head could never reach (QA gate)
  startDx: 1300 - 125 - 2,
  // and they are a wall: no squeezing in behind them, nor up the fence tree back there (QA gate: Steph ended up there, out of reach)
  blockBody: true,
  // upright, the tree, the stump and the vine stay in the view through every lunge (QA gate: the tree slid off the left edge)
  frameRefuges: [10, 680],
  perches: [{ dx: 330, up: 130, w: 150, crack: 3 }, { dx: 36, up: 272, w: 96, noHeart: true }],
  vines: [{ dx: 660, top: 440, bottom: 165 }],
  onPhase: (phase, _b, c) => {
    c.dropHeart?.(c.arena.left + 405);
    if (phase === 2) venomSnakes(c);
    if (phase === 3) c.crackPerches?.(3);
  },
  moves: {
    // the low lunge: the head sweeps the floor to the far end and lies there dazed (the opening)
    sweep: {
      tell: 1.2,
      act: VF.act,
      rec: 3.8,
      pose: 'lunge',
      softBody: true,
      interruptible: false,
      // (aimed at you: the floor flash follows you through the wind-up and the head comes down at your feet, so the opening is in reach
      // wherever you dodged: bossFair.test.ts)
      onTell: (b, c) => {
        b.ai!.d.reach = lungeAim(b, c.px, c.arena.left, c.arena.right);
      },
      tellTick: (b, c) => {
        b.ai!.d.reach = lungeAim(b, c.px, c.arena.left, c.arena.right);
      },
      tick: (b, c) => {
        b.ai!.hurt = venomHurt(b, c.arena.floor, 0);
      },
      onEnd: (b, c) => {
        c.shake(0.4);
        c.thud(true);
        c.debris(b.ai!.d.reach, c.arena.floor - 8, '#a3e635');
        c.text('DAZED!', b.ai!.d.reach, c.arena.floor - 130, '#fde047');
      },
    },
    // phase 2 on: he rears up and shakes the canopy, and two little snakes drop in (only when the last ones are gone)
    call: {
      tell: 0.9,
      act: 0.35,
      rec: 0.7,
      phase: 2,
      weight: 0.7,
      pose: 'roar',
      softBody: true,
      interruptible: false,
      when: (_b, c) => c.minionsAlive === 0,
      onAct: (_b, c) => {
        c.shake(0.4);
        venomSnakes(c);
      },
    },
  },
};

// ───────────────────────────── 2. Crocus Rex: river king ─────────────────────────────

const CROC: BossDef = {
  world: 2,
  name: 'Crocus Rex',
  // a giant: the painted croc is drawn 2.4 times its old size, a wall of armour along the whole bank
  scale: 2.4,
  w: 400,
  h: 160,
  artDy: 0,
  speed: [40, 56, 78],
  prefer: 420,
  gap: [1.5, 1.1, 0.8],
  chain: 0.4,
  color: '#7a5c2e',
  color2: '#3b2a12',
  // twelve hits, two hit points a hit
  hp: 24,
  hits: 12,
  // an opening after a move takes a jab, a cross and a hook (two segments), then he pulls back; a crash into the wall is not capped
  openCap: 4,
  openCue: true,
  // his one weak point is the head. It is low, so the trick is not reaching it but being there in the opening: right after a move
  // (the jaws are held open on recovery) or while he is dizzy. Measured from the painted frames: the head sits at 160 / 150 in the
  // recovery pose (hurt) and at 150 / 45 in the stagger, where it hangs almost to the mud
  // (2026-10-26, the fairness pass: bossFair.test.ts) the open jaws reach down to a punch from the floor, and the stunned head up to one
  // from the low boardwalk by each fence, which stays dry when the river floods
  weak: { dx: 160, dy: 115, w: 160, h: 150 },
  weakStun: { dx: 150, dy: 56, w: 170, h: 112 },
  aimText: 'TOO TOUGH! HIT THE JAWS',
  // his body never hurts by touch, as in 1-10 and 3-10: only his strikes do, each after its wind-up (QA, Matt's 2up4: 6 of 8 hearts
  // were touching him, 4 of them while he wound up a death roll, a tail whip or the geysers, so the hit came before the move it
  // warned about). The rolling body and the whip carry their own strike boxes (bodyBox in their hurt) once the move begins
  bodyGrace: 99,
  arenaW: 1400,
  lair: 'croc',
  entrance: { eye: [251, 191, 36], dark: [2, 5, 12] },
  // the Moonlit Mire: stilt boardwalks over the mud, up one side and down the other, with a log swinging on ropes through the middle
  // and a rope swing to get from the first boardwalk to the second. A stair down, not up: nothing here looks like the other lairs
  perches: [
    { dx: 40, up: 85, w: 150 },
    { dx: 285, up: 170, w: 125 },
    { dx: 590, up: 120, w: 170, moving: { range: 150, speed: 1.1 } },
    { dx: 990, up: 170, w: 125 },
    { dx: 1210, up: 85, w: 150 },
  ],
  vines: [{ dx: 205, top: 330, bottom: 110 }],
  // at 35% the river floods in by each fence, warned first, and it is full of piranhas: the boardwalks and the middle stay dry
  onPhase: (phase, _b, c) => {
    if (phase !== 3) return;
    for (const dir of [1, -1] as const) {
      const edge = dir > 0 ? c.arena.left : c.arena.right;
      const h = makeHazard({
        kind: 'strip', x: edge, y: c.arena.floor - 9, floorY: c.arena.floor, w: 6, h: 18, warn: 1.8, warnMax: 1.8,
        life: 1e9, maxLife: 1e9, dmg: 1, dir, ox: edge, growTo: 210, growRate: 55, color: '#3f8f86', color2: '#10302f', look: 'flood',
      });
      c.hazards.push(h);
    }
    c.text('THE RIVER FLOODS!', c.arena.left + 300, c.arena.floor - 270, '#5eead4');
    c.shake(0.6);
  },
  // (DOT-16: Crocus Rex had no coaching: start, phase 2, phase 3, one line a move, 8 words or fewer)
  guide: {
    start: 'Hit his head when the jaws open!',
    2: 'Angrier now. Watch that tail!',
    3: 'The river floods! Up on the boardwalk!',
  },
  moves: {
    // rears back with the jaws wide, then rolls across the whole arena. Crashing into the wall leaves him dizzy
    // (dizzy, he reels round and staggers back toward you, so a crash at the far fence is not out of reach)
    deathRoll: { ...chargeMove({ tell: 1.2, maxT: 2.3, rec: 1.0, speed: 560, stun: 2.6, text: 'DIZZY!', min: 220 }), stunStep: { speed: 200, stop: 235 }, softBody: true, guide: "He's rolling! Get him to hit the wall!" },
    // a low spinning sweep of the tail on both sides: jump it
    tailWhip: {
      guide: 'Tail! Flick up to jump it.',
      tell: 0.7,
      act: 0.4,
      // the whip spins him round, and he lurches on toward you with his jaws open: the opening comes to you
      rec: 2.3,
      recStep: { speed: 340, stop: 235 },
      max: 340,
      pose: 'whip',
      softBody: true,
      tick: (b, c) => {
        b.ai!.hurt = [...bothSides(b, c, 210, 62, 0), bodyBox(b)];
      },
    },
    // slams the floor and sends mud waves both ways
    mudSurge: {
      guide: 'Mud waves! Flick up over them.',
      tell: 0.95,
      act: 0.15,
      rec: 2.4,
      recStep: { speed: 340, stop: 235 },
      phase: 2,
      pose: 'slam',
      // (the mud waves are the attack: standing against him while he slams does not hurt)
      softBody: true,
      onAct: (b, c) => {
        impact(b, c, 0.7, '#7a5c2e');
        for (const d of [-1, 1] as const) {
          const w = floorWave(c, b.x + d * (b.width / 2 + 10), d, 330, '#8b6b3a', '#4a3416', true);
          w.look = 'mud';
          w.look = 'mud';
        }
      },
    },
    // mud geysers burst up on marked spots along the bank
    geysers: {
      guide: 'Geysers! Keep off the marked spots.',
      tell: 1.0,
      act: 0.3,
      rec: 2.4,
      recStep: { speed: 340, stop: 235 },
      phase: 2,
      pose: 'roar',
      // (the geysers are the attack, not his body)
      softBody: true,
      onTell: (b, c) => {
        const xs = b.phase >= 3 ? [0, -280, 280, 560] : [0, -300, 300];
        xs.forEach((off, i) => {
          const x = Math.max(c.arena.left + 40, Math.min(c.arena.right - 40, c.px + off));
          const h = column(c, x, 1.05 + i * 0.08, 230, '#8b6b3a', '#4a3416', 0.6);
          h.look = 'mud';
        });
      },
    },
  },
};

// ───────────────────────────── 5. Tarantula Queen ─────────────────────────────

/**
 * The painted queen drawn 2.2 times her old size is 1.98 world units to a painted pixel, so her idle is nearly 400 wide. Weak spots are
 * measured off the frame she holds in each opening: dx is forward of the body's middle (negative is behind her) and dy the height above
 * her feet at the middle of the spot.
 */
const QUEEN: BossDef = {
  world: 5,
  name: 'Tarantula Queen',
  // a giant of the hollow: low and wide, so the fight is about where her legs and her silk reach
  scale: 2.2,
  w: 330,
  h: 170,
  artDy: 0,
  speed: [58, 78, 108],
  prefer: 340,
  gap: [1.3, 1.0, 0.75],
  chain: 0.3,
  color: '#e5e7eb',
  color2: '#4b5563',
  // eighteen hits, two hit points a hit
  hp: 36,
  hits: 18,
  // A different part of her opens after each move, and the glow shows which: the swollen abdomen after a web shot, the egg sac under her
  // after she calls the brood, the fangs after a pounce, the tip of the abdomen after a stomp, the eyes after the venom blast, the
  // raised chest after the web curtain and the back of the carapace after the cocoons. The ember while she is covered sits on the back
  weak: { dx: 10, dy: 112, w: 150, h: 100 },
  weakByMove: {
    webShot: { dx: -48, dy: 96, w: 150, h: 110 },
    callBrood: { dx: 0, dy: 36, w: 180, h: 72 },
    pounceBite: { dx: 135, dy: 50, w: 130, h: 90 },
    legStomp: { dx: -85, dy: 76, w: 140, h: 100 },
    venomBlast: { dx: 56, dy: 78, w: 120, h: 100 },
    webCurtain: { dx: 72, dy: 126, w: 140, h: 110 },
    cocoonDrop: { dx: -20, dy: 132, w: 150, h: 100 },
  },
  weakStun: { dx: 108, dy: 64, w: 130, h: 100 },
  aimText: 'TOO TOUGH! HIT THE GLOW',
  // her body never hurts during a wind-up, only once the move begins (the rule from 1-10 to 3-10; it was 0.3 s into every wind-up)
  bodyGrace: 99,
  arenaW: 1600,
  lair: 'queen',
  entrance: { eye: [255, 90, 80], dark: [3, 8, 6], tea: true },
  // the Silk Hollow: a low branch at each end, a sling that drifts across the middle and a silk rope hanging from the roof
  perches: [
    { dx: 190, up: 105, w: 250 },
    { dx: 600, up: 195, w: 230, moving: { range: 100, speed: 0.8 } },
    { dx: 1150, up: 105, w: 250 },
  ],
  vines: [{ dx: 880, top: 350, bottom: 110 }],
  // at 35% the brood hatches: spiderlings pour out of the egg sacs at both ends
  onPhase: (phase, _b, c) => {
    if (phase !== 3) return;
    const lo = c.arena.left + 60;
    const hi = c.arena.right - 60;
    for (const x of [lo + 90, hi - 90]) c.spawnMinion('spider', x, c.arena.floor - 20);
    c.text('THE BROOD HATCHES!', c.arena.left + 330, c.arena.floor - 300, '#fca5a5');
    c.shake(0.55);
  },
  // (DOT-16: the Queen had no coaching, and the shortest tells of the four: start, phase 2, phase 3, one line a move, 8 words or fewer)
  guide: {
    start: 'Hit whatever glows on her, Pokey.',
    2: 'Faster now. Watch her legs!',
    3: 'Babies everywhere! Keep moving.',
  },
  moves: {
    // a sticky shot that slows you for a few seconds
    webShot: {
      guide: 'Web shot! Slide out of its way.',
      tell: 0.6,
      act: 0.25,
      rec: 1.1,
      min: 150,
      pose: 'spit',
      onAct: (b, c) => {
        const h = lob(c, b.x + b.facing * 150, c.arena.floor - 100, c.px, 0.7, { kind: 'web', eff: 'slow', dmg: 0, color: '#f8fafc', color2: '#94a3b8', w: 44, h: 44 });
        h.look = 'web';
      },
    },
    // calls spiderlings down from the roof of the hollow (or spits if the nest is already full)
    callBrood: {
      guide: 'Spiderlings! Tap to punch them.',
      tell: 0.9,
      act: 0.2,
      rec: 1.4,
      pose: 'roar',
      onAct: (b, c) => {
        if (c.minionsAlive >= 3) {
          lob(c, b.x + b.facing * 150, c.arena.floor - 100, c.px, 0.7, { kind: 'web', eff: 'slow', dmg: 0, color: '#f8fafc', color2: '#94a3b8', w: 44, h: 44 }).look = 'web';
          return;
        }
        // never on top of the hero: they drop in front of and behind, a clear 150 px off (a spawn on the hero was an unavoidable hit)
        let room = 3 - c.minionsAlive;
        for (const off of [-150, 150, -300, 300]) {
          if (room <= 0) break;
          const x = Math.max(c.arena.left + 40, Math.min(c.arena.right - 40, c.px + off));
          if (Math.abs(x - c.px) < 110) continue;
          c.spawnMinion('spider', x, c.arena.floor - 20);
          room--;
        }
        c.shake(0.3);
      },
    },
    // springs across the floor and bites where it lands
    pounceBite: { ...leapMove({
      tell: 0.55,
      act: 0.6,
      rec: 1.1,
      height: 150,
      min: 160,
      max: 560,
      onLand: (b, c) => {
        impact(b, c, 0.5, '#9ca3af');
        b.ai!.d.bite = 1;
      },
    }), guide: 'She pounces! Slide back out of reach.' },
    // rears up and stamps her front legs: a short, low sweep of legs both sides and a wave along the floor each way
    legStomp: {
      guide: 'She stomps! Flick up over the wave.',
      tell: 0.7,
      act: 0.5,
      rec: 1.3,
      max: 330,
      pose: 'slam',
      onAct: (b, c) => {
        impact(b, c, 0.55, '#9ca3af');
        for (const d of [-1, 1] as const) floorWave(c, b.x + d * (b.width / 2 - 20), d, 300, '#d1d5db', '#4b5563').look = 'silk';
      },
      tick: (b, c, dt, t) => {
        // the legs are only a danger as they come down
        b.ai!.hurt = t < 0.28 ? [bodyBox(b), ...bothSides(b, c, 130, 80, 0)] : [bodyBox(b)];
      },
    },
    // a jet of venom straight out of her mouth along the floor: a warning band first, then the blast. Jump it
    venomBlast: {
      guide: 'Venom on the floor! Flick up over it.',
      tell: 0.75,
      act: 0.7,
      rec: 1.3,
      phase: 2,
      min: 120,
      pose: 'spit',
      onTell: (b, c) => {
        const h = beam(c, b, 640, 40, 50, 0.75, 0.7, '#a3e635', '#3f6212');
        h.look = 'venom';
        b.ai!.d.h0 = h.id;
      },
    },
    // strands of web rise (marked first) either side of where you stand: a gap in the middle stays open
    webCurtain: {
      guide: 'Webs rising! Stay in the gap.',
      tell: 1.0,
      act: 0.3,
      rec: 1.4,
      phase: 2,
      pose: 'roar',
      onAct: (b, c) => {
        const offs = b.phase >= 3 ? [-380, -230, -90, 90, 230, 380] : [-300, -140, 140, 300];
        for (const off of offs) {
          const x = Math.max(c.arena.left + 60, Math.min(c.arena.right - 60, c.px + off));
          const h = column(c, x, 0.8, 200, '#f8fafc', '#94a3b8', 1.8);
          h.w = 38;
          h.look = 'web';
        }
        c.shake(0.35);
      },
    },
    // cocoons fall from the roof of the hollow on marked spots, leaving a clear lane around where you stand
    cocoonDrop: {
      guide: 'Cocoons falling! Stay in your lane.',
      tell: 0.9,
      act: 0.4,
      rec: 1.3,
      phase: 3,
      pose: 'roar',
      onAct: (b, c) => {
        const offs = [-330, -180, 190, 340, 520, -520];
        for (let i = 0; i < offs.length; i++) {
          const x = Math.max(c.arena.left + 40, Math.min(c.arena.right - 40, c.px + offs[i]));
          if (Math.abs(x - c.px) < 120) continue;
          dropAt(c, x, 0.9 + (i % 3) * 0.18, 46, '#e5e7eb', '#6b7280').look = 'cocoon';
        }
        c.shake(0.3);
      },
    },
  },
};

// ───────────────────────────── 6. Marsh Reaver: the spear-wielding giant otter ─────────────────────────────

/**
 * The painted otter drawn 1.9 times his old size is 2.28 world units to a painted pixel, so he stands about 240 tall. Weak spots are
 * measured off the frame he holds in each opening: dx is forward of the body's middle (negative is behind him) and dy the height above
 * his feet at the middle of the spot.
 */
const REAVER: BossDef = {
  world: 6,
  name: 'Marsh Reaver',
  // a giant of the blackwater: he stands head and shoulders over the dock, with a spear as long as a boat
  scale: 1.9,
  w: 200,
  h: 236,
  artDy: 0,
  speed: [52, 72, 100],
  prefer: 330,
  gap: [1.4, 1.05, 0.8],
  chain: 0.3,
  color: '#7dd3fc',
  color2: '#0c4a6e',
  // twenty hits, two hit points a hit
  hp: 40,
  hits: 20,
  // A different part of him opens after each move, and the glow shows which: the hump of his back after the vault, the neck after the
  // thrust, the head down by the mud after the sling, the head thrown back after the war cry, the flank after the low sweep and the face
  // after the high swipe. The ember while he is covered sits on the chest
  weak: { dx: 0, dy: 150, w: 130, h: 120 },
  weakByMove: {
    vaultSmash: { dx: -64, dy: 93, w: 140, h: 110 },
    spearThrust: { dx: -34, dy: 119, w: 120, h: 110 },
    mudSling: { dx: -30, dy: 89, w: 120, h: 100 },
    warCry: { dx: -36, dy: 172, w: 120, h: 110 },
    spearSweep: { dx: -82, dy: 64, w: 140, h: 100 },
    spearSwipe: { dx: 40, dy: 152, w: 120, h: 110 },
  },
  weakStun: { dx: 17, dy: 178, w: 120, h: 110 },
  aimText: 'TOO TOUGH! HIT THE GLOW',
  arenaW: 1600,
  lair: 'reaver',
  entrance: { eye: [255, 196, 96], dark: [4, 8, 8] },
  // the Blackwater Roost: a low raft at each end, a crate that swings across the middle, a higher raft between it and the right, and a rope
  perches: [
    { dx: 150, up: 100, w: 240 },
    { dx: 560, up: 190, w: 230, moving: { range: 90, speed: 0.85 } },
    { dx: 960, up: 130, w: 220 },
  ],
  vines: [{ dx: 1260, top: 360, bottom: 110 }],
  // at 35% the war-horns sound: two of his raiders swim in from either end of the dock
  onPhase: (phase, _b, c) => {
    if (phase !== 3) return;
    for (const x of [c.arena.left + 150, c.arena.right - 150]) c.spawnMinion('tayra', x, c.arena.floor - 20);
    c.text('THE WAR-HORNS SOUND!', c.arena.left + 330, c.arena.floor - 330, '#fdba74');
    c.shake(0.55);
  },
  moves: {
    // a vault and an overhead smash: waves of mud both ways. Long recovery
    vaultSmash: leapMove({
      tell: 0.9,
      act: 0.95,
      rec: 1.6,
      height: 260,
      onLand: (b, c) => {
        impact(b, c, 0.85, '#365314');
        for (const d of [-1, 1] as const) floorWave(c, b.x + d * (b.width / 2), d, 330, '#4d7c0f', '#1a2e05', true).look = 'mud';
      },
    }),
    // a long spear thrust at chest height: duck under it or jump it
    spearThrust: {
      tell: 0.65,
      act: 0.4,
      rec: 1.1,
      max: 440,
      pose: 'lunge',
      onAct: (b, c) => {
        const h = beam(c, b, 340, 80, 56, 0, 0.32, '#e0f2fe', '#0c4a6e');
        h.look = 'jab';
      },
    },
    // three slung clods of swamp that land as slowing puddles
    mudSling: {
      tell: 0.7,
      act: 0.3,
      rec: 1.3,
      min: 180,
      pose: 'spit',
      onAct: (b, c) => {
        for (const off of [-170, 0, 170]) {
          const h = lob(c, b.x + b.facing * 70, c.arena.floor - 120, c.px + off, 0.85, { kind: 'glob', onLand: 'puddle', color: '#65a30d', color2: '#1a2e05', w: 40, h: 40 });
          h.look = 'mud';
        }
      },
    },
    // the spear along the planks: a low sweep forward, then he spins and sweeps back. Jump both
    spearSweep: {
      tell: 0.7,
      act: 1.0,
      rec: 1.4,
      max: 420,
      pose: 'lunge',
      onAct: (b, c) => {
        beam(c, b, 300, 22, 36, 0, 0.35, '#e0f2fe', '#0c4a6e').look = 'jab';
      },
      tick: (b, c, _dt, t) => {
        const br = b.ai!;
        if (t > 0.5 && !br.d.back) {
          br.d.back = 1;
          b.facing = b.facing > 0 ? -1 : 1;
          c.shake(0.2);
          beam(c, b, 300, 22, 36, 0, 0.35, '#e0f2fe', '#0c4a6e').look = 'jab';
        }
      },
    },
    // a high slash across the shoulders: stay low and keep off the rafts
    spearSwipe: {
      tell: 0.75,
      act: 0.45,
      rec: 1.2,
      phase: 2,
      max: 380,
      pose: 'lunge',
      onAct: (b, c) => {
        const h = beam(c, b, 300, 175, 110, 0, 0.35, '#e0f2fe', '#0c4a6e');
        h.look = 'jab';
        c.shake(0.25);
      },
    },
    // a war cry: ripples at head height both ways
    warCry: {
      tell: 0.8,
      act: 0.12,
      rec: 1.3,
      phase: 3,
      pose: 'roar',
      onAct: (b, c) => {
        c.shake(0.45);
        for (const d of [-1, 1] as const) headWave(c, b.x + d * (b.width / 2), d, 300, '#bae6fd', '#0369a1');
      },
    },
  },
};

// ───────────────────────────── 10. General Iron-Claw ─────────────────────────────

/**
 * The painted General drawn twice his old size is 1.44 world units to a painted pixel: his idle is over 370 wide and 280 tall. Weak
 * spots are measured off the frame he holds in each opening: dx is forward of his middle (negative is behind him) and dy the height
 * above his feet at the middle of the spot.
 */
const GENERAL: BossDef = {
  world: 10,
  name: 'General Iron-Claw',
  // the last giant: a sloth warlord twice the hero's size and then some, so the fight is about his reach, his soldiers and the fire at the walls
  scale: 2.0,
  w: 190,
  h: 240,
  artDy: 0,
  speed: [52, 72, 100],
  prefer: 300,
  gap: [1.2, 0.9, 0.65],
  chain: 0.45,
  color: '#fca5a5',
  color2: '#450a0a',
  // twenty-six hits, two hit points a hit
  hp: 52,
  hits: 26,
  // He has no one weak point. It opens on whatever his last move left bare, and the glow shows where: the head after the staff slam, the
  // pauldron after the club throw, the open mouth after the war cry, the foot after the ground pound, the knuckles after the claw combo,
  // the cape after the quake stride and the belly after the warlord's slam. The ember while he is covered sits on the chest. After a
  // wall crash he is dazed and his head is bare
  weak: { dx: 24, dy: 150, w: 130, h: 110 },
  weakByMove: {
    staffSlam: { dx: 40, dy: 178, w: 130, h: 110 },
    spearThrow: { dx: -10, dy: 170, w: 120, h: 100 },
    warCry: { dx: -14, dy: 175, w: 130, h: 110 },
    groundPound: { dx: 60, dy: 40, w: 150, h: 80 },
    clawCombo: { dx: 150, dy: 160, w: 110, h: 100 },
    quakeStride: { dx: -90, dy: 150, w: 130, h: 110 },
    warlordSlam: { dx: 20, dy: 120, w: 140, h: 110 },
  },
  weakStun: { dx: 14, dy: 170, w: 130, h: 110 },
  aimText: 'TOO TOUGH! HIT THE GLOW',
  arenaW: 1800,
  lair: 'warcamp',
  entrance: { eye: [255, 70, 56], dark: [16, 3, 5] },
  // the War Camp: a low scaffold at each end, a high platform hung in the middle-left (it drifts), a second high one on the right and a chain
  perches: [
    { dx: 180, up: 105, w: 240 },
    { dx: 640, up: 195, w: 230, moving: { range: 110, speed: 0.8 } },
    { dx: 1110, up: 195, w: 230 },
    { dx: 1440, up: 105, w: 240 },
  ],
  vines: [{ dx: 930, top: 380, bottom: 110 }],
  // at 35% the palisade catches: a wall of fire creeps in from each end of the arena (warned first). The ledges and the middle stay clear
  onPhase: (phase, _b, c) => {
    if (phase !== 3) return;
    for (const dir of [1, -1] as const) {
      const edge = dir > 0 ? c.arena.left : c.arena.right;
      const h = makeHazard({
        kind: 'strip', x: edge, y: c.arena.floor - 9, floorY: c.arena.floor, w: 6, h: 18, warn: 1.8, warnMax: 1.8,
        life: 1e9, maxLife: 1e9, dmg: 1, dir, ox: edge, growTo: 200, growRate: 45, color: '#fb923c', color2: '#7f1d1d', look: 'blaze',
      });
      c.hazards.push(h);
    }
    c.text('THE PALISADE BURNS!', c.arena.left + 330, c.arena.floor - 330, '#fdba74');
    c.shake(0.55);
  },
  moves: {
    // brings the iron club down in front of him, with a shock along the ground. His head is bare while he pulls it up
    staffSlam: {
      tell: 0.8,
      act: 0.28,
      rec: 1.1,
      max: 340,
      pose: 'slam',
      onAct: (b, c) => {
        impact(b, c, 0.7, '#9ca3af');
        const x = b.x + b.facing * (b.width / 2 + 80);
        floorWave(c, x, b.facing, 330, '#d1d5db', '#4b5563').look = 'rock';
        if (b.phase >= 3) floorWave(c, x, b.facing === 1 ? -1 : 1, 330, '#d1d5db', '#4b5563').look = 'rock';
      },
      tick: (b, c) => {
        b.ai!.hurt = [frontBox(b, c, 200, 150, 0)];
      },
    },
    // hurls his spiked clubs: one low, one high in the later phases, and a third in the last
    spearThrow: {
      tell: 0.65,
      act: 0.6,
      rec: 1.0,
      min: 220,
      pose: 'spit',
      onAct: (b, c) => {
        const x = b.x + b.facing * 110;
        bolt(c, x, c.arena.floor - 22, b.facing, 560, '#e5e7eb', '#6b7280', 20).look = 'club';
        b.ai!.d.second = b.phase >= 2 ? 1 : 0;
        b.ai!.d.third = b.phase >= 3 ? 1 : 0;
      },
      tick: (b, c) => {
        const br = b.ai!;
        if (br.d.second && br.t > 0.26 && !br.d.fired2) {
          br.d.fired2 = 1;
          bolt(c, b.x + b.facing * 110, c.arena.floor - 70, b.facing, 560, '#e5e7eb', '#6b7280', 20).look = 'club';
        }
        if (br.d.third && br.t > 0.5 && !br.d.fired3) {
          br.d.fired3 = 1;
          bolt(c, b.x + b.facing * 110, c.arena.floor - 22, b.facing, 600, '#e5e7eb', '#6b7280', 20).look = 'club';
        }
      },
    },
    // calls his soldiers (or bellows a shock along the floor when they are already out)
    warCry: {
      tell: 1.0,
      act: 0.2,
      rec: 1.3,
      pose: 'roar',
      onAct: (b, c) => {
        c.roar();
        if (c.minionsAlive >= 2) {
          for (const d of [-1, 1] as const) floorWave(c, b.x + d * 100, d, 330, '#d1d5db', '#4b5563').look = 'rock';
          return;
        }
        c.spawnMinion('ocelot', c.arena.left + 60, c.arena.floor - 20);
        c.spawnMinion('ocelot', c.arena.right - 60, c.arena.floor - 20);
        c.shake(0.3);
      },
    },
    // a thunderous charge: crashing into the wall dazes him
    ironCharge: chargeMove({ tell: 0.9, maxT: 1.9, rec: 0.9, speed: 520, stun: 1.8, text: 'DAZED!', min: 220, phase: 2 }),
    // leaps and pounds: waves both ways and rocks from the roof
    groundPound: {
      tell: 0.9,
      act: 0.2,
      rec: 1.3,
      phase: 3,
      pose: 'slam',
      onAct: (b, c) => {
        impact(b, c, 0.9, '#9ca3af');
        for (const d of [-1, 1] as const) floorWave(c, b.x + d * 90, d, 350, '#d1d5db', '#4b5563', true).look = 'rock';
        for (const off of [-220, -80, 80, 220]) dropAt(c, Math.max(c.arena.left + 30, Math.min(c.arena.right - 30, c.px + off)), 0.9, 38, '#a8a29e', '#57534e').look = 'rock';
      },
    },
    // up close: a claw, another claw and a punch, each a step closer, the last throwing a slash along the floor. The knuckles are bare after
    clawCombo: {
      tell: 0.55,
      act: 1.25,
      rec: 1.2,
      max: 300,
      pose: 'bite',
      tick: (b, c, dt, t) => {
        const br = b.ai!;
        b.x += b.facing * 85 * dt;
        const windows: Array<[number, number]> = [[0.15, 0.35], [0.55, 0.75], [0.95, 1.15]];
        if (windows.some(([a, z]) => t >= a && t <= z)) br.hurt = [frontBox(b, c, 210, 150, 0)];
        if (t >= 0.95 && !br.d.slash) {
          br.d.slash = 1;
          c.shake(0.3);
          floorWave(c, b.x + b.facing * (b.width / 2 + 90), b.facing, 380, '#fca5a5', '#7f1d1d').look = 'rock';
        }
      },
    },
    // stamps forward four times, a shock racing ahead along the floor from every stamp. Hop each one
    quakeStride: {
      tell: 0.7,
      act: 1.7,
      rec: 1.2,
      phase: 2,
      min: 200,
      pose: 'slam',
      onAct: (b) => {
        b.ai!.d.n = 0;
      },
      tick: (b, c, dt, t) => {
        const br = b.ai!;
        b.x += b.facing * 95 * dt;
        const at = [0.2, 0.7, 1.2, 1.7 - 0.05];
        while (br.d.n < at.length && t >= at[br.d.n]) {
          br.d.n++;
          impact(b, c, 0.4, '#9ca3af');
          floorWave(c, b.x + b.facing * (b.width / 2 + 20), b.facing, 340, '#fca5a5', '#7f1d1d').look = 'rock';
        }
      },
    },
    // the warlord's own blow: he holds the club up while lightning finds the spot under you, then brings it down. A column of lightning at
    // the mark and four more either side of it, and a shock along the floor
    warlordSlam: {
      tell: 1.3,
      act: 0.5,
      rec: 1.5,
      phase: 3,
      pose: 'slam',
      interruptible: false,
      onTell: (b, c) => {
        const h = makeHazard({ kind: 'mark', x: c.px, y: c.arena.floor - 3, floorY: c.arena.floor, w: 150, h: 6, warn: 1.3, warnMax: 1.3, life: 1.4, maxLife: 1.4, color: '#c084fc', color2: '#581c87' });
        c.hazards.push(h);
        addMark(c, b, h, 0);
      },
      tellTick: (b, c, dt) => {
        trackMark(b, c, b.ai!.d.h0, dt, 0.6, 300);
      },
      onAct: (b, c) => {
        const br = b.ai!;
        const m = c.hazards.find((x) => x.id === br.d.h0);
        const x0 = m ? m.x : c.px;
        impact(b, c, 1.0, '#a855f7');
        c.roar();
        const place = (x: number, warn: number) => {
          if (x < c.arena.left + 30 || x > c.arena.right - 30) return;
          const h = column(c, x, warn, 260, '#c084fc', '#581c87', 0.5);
          h.look = 'lightning';
        };
        place(x0, 0.0001);
        for (const off of [-190, 190, -380, 380]) place(x0 + off, 0.55);
        for (const d of [-1, 1] as const) floorWave(c, b.x + d * 100, d, 330, '#c084fc', '#581c87', true);
      },
    },
  },
};

export const BOSS_DEFS: Record<number, BossDef> = {
  1: VENOM,
  2: CROC,
  5: QUEEN,
  6: REAVER,
  10: GENERAL,
  // (none for 3, 4, 7, 8 and 9: nobody strikes the Prowler, the Sky Sovereign, the Golem, the Monarch and the Drake, their levels are direct/level<world>10.ts)
};

export const bossDefFor = (world: number): BossDef => BOSS_DEFS[world] ?? VENOM;

/** one line of advice per boss, shown before the fight */
export const BOSS_TIPS: Record<number, string> = {
  1: 'Venom Fang sweeps his head along the floor. When he rears back and the floor flashes, get off the ground. Then punch his head while he is dazed.',
  2: 'Crocus Rex rolls the length of the arena and crashes into the wall. Jump the tail sweep and hit him while he is dizzy.',
  3: 'He guards the dark. He cannot leave a light alone.',
  4: 'The Sky Sovereign looks down on everybody. Step out of her shadow, ride the wind she leaves up on your open leaf, and come down on her back. She has never had anybody above her.',
  5: 'The Tarantula Queen is a giant of the hollow. Jump her venom jet and step out of the web and cocoon marks. Then hit whatever glows: abdomen, fangs, eyes, or chest.',
  6: 'The Marsh Reaver is a giant of the blackwater. Jump his low spear sweep and the mud waves, duck the high swipe, then hit whatever glows: back, neck, head, or flank.',
  7: 'He does what you did, only later. Do it, and be gone.',
  8: 'Three nights, three pages. She only wants to stay awake.',
  9: 'Send them back. Let the last one come.',
  10: 'General Iron-Claw is the last giant. Jump his shocks and clubs, dodge the lightning columns, let him crash into a wall, then hit whatever glows: head, pauldron, mouth, foot, knuckles, cape, or belly.',
};

BOSS_TIPS[11] = 'Nibble through the thorns. When his eyes go red, back to the old roots.';
