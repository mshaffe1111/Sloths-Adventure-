import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { PANGOLIN_TOY, pangolinToyLayout } from '../../src/game/direct/pangolinHarness.ts';
DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: pangolinToyLayout('normal', { mum: false }), easy: pangolinToyLayout('easy', { mum: false }) }] };
const r = withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => new RealPlay(PANGOLIN_TOY, 1));
const e = r.e as any; const p = e.player; (r as any).safe = process.argv[2] !== 'unsafe'; p.invincibleTimer = 0;
const rm = e.kit.rooms.find((q: any) => q.traders.some((t: any) => t.spec.keep)); const it = rm.items[0]; const tr = rm.traders[0];
let i = 0;
const go = (pad: any, n: number) => { for (let k = 0; k < n; k++, i++) r.frame(pad); console.log((i / 30).toFixed(1), Math.round(p.x), Math.round(p.y), p.grounded, 'pup', it.mode, Math.round(it.x), 'done', tr.done, 'tr', Math.round(tr.x)); };
// walk to the bank and up it
while (p.x < 2900 && i < 900) { r.frame({ right: true }); i++; }
go({}, 10);
go({ right: true, press: true, jump: true }, 1); go({ right: true, jump: true }, 8); go({ right: true }, 20);
while (p.x < it.x - 10 && i < 1500) { r.frame({ right: true }); i++; }
go({}, 12);
go({ punch: true }, 1); go({}, 20);
go({ left: true }, 60); go({ left: true }, 60); go({ left: true }, 120);
