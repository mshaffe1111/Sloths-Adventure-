/** ENG-SKY31: which listed seed a ?layout=n play of a stage builds, and that layout's sky box (to match a drawcheck run's recorded sky). */
import { generateAllLevels } from '../../../src/game/worldsData.ts';
const allLevels = generateAllLevels();
import { generateStage, setLayoutVariant } from '../../../src/game/stageGenerator.ts';
import { playSeedFor, provenSeeds } from '../../../src/game/gen2/seedList.ts';

const [id = '3-1', from = '0', to = '13'] = process.argv.slice(2);
const cfg = allLevels.find((l) => l.id === id)!;
console.log(`${id}: ${provenSeeds(id).length} listed seeds, first ${provenSeeds(id).slice(0, 14).join(' ')}`);
for (let q = Number(from); q <= Number(to); q++) {
  const v = Math.abs(q | 0) + 1; // stageGenerator.ts rollLayoutVariant: ?layout=q is variant q + 1
  setLayoutVariant(v);
  const st = generateStage(cfg, 'normal' as never);
  const z = (st.zones ?? []).find((k) => k.kind === 'dark' && k.sky);
  const k = z?.sky;
  console.log(`?layout=${q} variant ${v} seed ${playSeedFor(id, v)} sky ${k ? `lip ${Math.round(k.lip.x0)}..${Math.round(k.lip.x1)} y ${Math.round(k.lip.y)} box x ${Math.round(k.x0)}..${Math.round(k.x1)} y ${Math.round(k.top)}..${Math.round(k.bottom)}` : 'none'}`);
}
