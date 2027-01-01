/**
 * A first screen that is not the front page (a link straight into a stage, a toy's own page): the front page, which is also the loading
 * picture (src/front/front.ts, in index.html), steps aside.
 */
import { front } from '../front/link.ts';

export function bootDone() {
  front()?.hide();
}
