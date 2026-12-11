import '../../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../../src/game/realPlay.ts';
import { validateStage } from '../../../../../src/game/levelCheck.ts';
for (const id of process.argv.slice(2)) { const st = new RealPlay(id, 1).stage; console.log(id, JSON.stringify(validateStage(st as never, { rooms: false }).errors)); }
