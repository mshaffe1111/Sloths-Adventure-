/** a pad (realPlay.ts Pad) as one number and back: a recorded road keeps one for every frame (roadof.mts, roadwalk.mjs) */
const KEYS = ['left', 'right', 'up', 'down', 'jump', 'press', 'punch', 'hold'];
export const packPad = (p) => KEYS.reduce((n, k, i) => n + (p[k] ? 1 << i : 0), 0) + (p.kick === undefined ? 0 : (p.kick + 2) << 8);
export const padOf = (n) => ({ ...Object.fromEntries(KEYS.filter((_, i) => n & (1 << i)).map((k) => [k, true])), ...(n >> 8 ? { kick: (n >> 8) - 2 } : {}) });
