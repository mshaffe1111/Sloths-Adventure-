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
  6: REAVER,
  10: GENERAL,
  // (none for 1, 2, 3, 4, 5, 7, 8 and 9: nobody strikes the Snake King, Crocus Rex, the Prowler, the Sky Sovereign, the Queen, the Golem, the Monarch and the Drake, their levels are direct/level<world>10.ts)
};

export const bossDefFor = (world: number): BossDef => BOSS_DEFS[world] ?? GENERAL; // (World 10's is the one fight that stays)

/** one line of advice per boss, shown before the fight */
export const BOSS_TIPS: Record<number, string> = {
  1: 'He is only so long. Go round him.',
  2: 'Get on his back. Mind his mouth.',
  3: 'He guards the dark. He cannot leave a light alone.',
  4: 'The Sky Sovereign looks down on everybody. Step out of her shadow, ride the wind she leaves up on your open leaf, and come down on her back. She has never had anybody above her.',
  5: 'Be where the cup is going.',
  6: 'The Marsh Reaver is a giant of the blackwater. Jump his low spear sweep and the mud waves, duck the high swipe, then hit whatever glows: back, neck, head, or flank.',
  7: 'He does what you did, only later. Do it, and be gone.',
  8: 'Three nights, three pages. She only wants to stay awake.',
  9: 'Send them back. Let the last one come.',
  10: 'General Iron-Claw is the last giant. Jump his shocks and clubs, dodge the lightning columns, let him crash into a wall, then hit whatever glows: head, pauldron, mouth, foot, knuckles, cape, or belly.',
};

BOSS_TIPS[11] = 'Nibble through the thorns. When his eyes go red, back to the old roots.';
