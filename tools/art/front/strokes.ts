/** The name's strokes as they lie on its log (src/front/name.ts), for name2.py that cuts them into the wood: npx tsx tools/art/front/strokes.ts > strokes.json && python3 tools/art/front/name2.py strokes.json src/assets/front/name.webp */
import { planCarve, TITLE_LINES } from '../../../src/front/carvePlan.ts';
import { slabBox, strokesAt } from '../../../src/front/name.ts';
console.log(JSON.stringify({ W: 900, box: slabBox(900), rows: strokesAt(planCarve(TITLE_LINES), 900, 99) }));
