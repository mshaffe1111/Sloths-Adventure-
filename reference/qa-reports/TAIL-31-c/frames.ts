import '../src/game/headlessDom.ts';
import { readyDraft } from '../tools/engine/draft.ts';
readyDraft('3-1');
const { firstTimer } = await import('../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../tools/inspect/castBots.ts');
firstTimer('3-1', Number(process.argv[4]), CAST_BOTS[process.argv[2]][process.argv[3] as 'normal'], { cap: Number(process.argv[5]), dotSetting: true });
