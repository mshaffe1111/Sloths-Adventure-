/** ENG-W6BASKET, for the draw check: every watched stretch held in the middle of its look, him in his basket where he stands: all of it on the screen at once.
 *   PERF_BOOT=/tools/engine/basketBoot.ts PERF_SPOT_AT=2300:770 DRAWCHECK_SCENARIOS=6-77 node tools/perf/drawcheck.mjs */
import { BasketPiece } from '../../src/game/pieces/basketPiece.ts';
const step = BasketPiece.prototype.step;
BasketPiece.prototype.step = function (dt, host) {
  for (const r of this.rows) if (!Number.isNaN(r.clock)) r.clock = r.t.first + r.t.ears + 0.5;
  if (!this.worn && !this.caught && host.player.grounded) { const b = this.baskets.reduce((m, q) => (Math.abs(q.home.x - host.player.x) < Math.abs(m.home.x - host.player.x) ? q : m)); b.x = host.player.x; b.y = host.player.y; b.left = false; b.fish = 3; }
  step.call(this, dt, host);
};
