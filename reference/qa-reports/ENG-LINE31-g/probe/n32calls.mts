// probe: roll 32 Normal, the kid: which of the bot's methods return a steer inside intend() on frames in [a, b] s (pass-through wrappers on
// the bot's prototype: nothing the bot does changes; no draw is made by the probe). Prints depth, method, args and its pad.
const R = '/home/user/Sloths-Adventure-/';
const { onDarkToy } = await import(R + 'src/game/gen2/darkHarness.ts');
const { readyDraft } = await import(R + 'tools/engine/draft.ts');
readyDraft('3-1');
const roll = +(process.argv[2] ?? 32), a = +(process.argv[3] ?? 117.2), b = +(process.argv[4] ?? 117.3), cap = +(process.argv[5] ?? 118);
await onDarkToy(async () => {
  const { firstTimer } = await import(R + 'tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import(R + 'tools/inspect/castBots.ts');
  let patched = false, depth = 0, on = false;
  const skip = new Set(['constructor', 'pad', 'thumbify', 'rhythm', 'glowSteer']);
  firstTimer('3-1', roll, CAST_BOTS.kid.normal!, { cap, onFrame(sim: any, bot: any) {
    on = sim.t >= a - 0.034 && sim.t <= b;
    if (patched) return;
    patched = true;
    const proto = Object.getPrototypeOf(bot);
    for (const k of Object.getOwnPropertyNames(proto)) {
      const d = Object.getOwnPropertyDescriptor(proto, k);
      if (!d || typeof d.value !== 'function' || skip.has(k)) continue;
      const f = d.value;
      proto[k] = function (this: any, ...args: any[]) {
        depth++;
        try {
          const out = f.apply(this, args);
          if (on && depth === 2)
            console.log('  '.repeat(depth - 1) + `t ${this.t.toFixed(2)} x ${Math.round(sim.p.x)} ${k}(${args.map((q) => typeof q === 'object' ? (q?.id ?? '{}') : String(q)).join(',')}) -> ${(() => { try { return JSON.stringify(out, (kk, v) => (kk && typeof v === "object" && v && "id" in v ? "#" + v.id : v))?.slice(0, 160); } catch { return String(out); } })()}`);
          return out;
        } finally { depth--; }
      };
    }
  } });
});
