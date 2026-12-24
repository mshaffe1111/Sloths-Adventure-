import { kit } from './hb.mjs'; const k = kit(+process.argv[2]); await k.t(); await k.until((w) => w.slice(0, 3).some((q) => q[3] === 'climbs'), 6000); await k.to(786, 8); await k.leap(712, 1350, true); await k.say('up on 1'); await k.into(1, -1); await k.say('bridge 1');
for (let i = 0; i < 9; i++) { await k.t(1100); await k.h.pic('ghost'); } await k.say('after');
