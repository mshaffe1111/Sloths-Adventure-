/**
 * wantTime — HOW LONG A WANT'S OWN TEST HOLDS HIM at the wall it opens (wants/kinds.ts; direct/lay.ts: a want's `opens` wall is a solid
 * wall on his way, SHUT by wants/check.ts, lifted only once the want is calmed, wantPlay.ts): the one definition the quick route model reads
 * (tools/inspect/eraRoll.ts variantRoute), as gaitTime.ts is for a walking giant and railTime.ts for a roof-rail head. A model that walks a
 * stage's floor knows nothing of a wall that waits on a want (ENG-CAM39 job 11, the lead 12-14: the release's roll guard gave 3-9 97 s for
 * a quick player, walking through every want's wall; the fastest real bot run takes 157 s).
 *
 * What each test forces at the least, read off its kind's own numbers, never a bot's:
 *   - hangNear   he hangs still on its hook its test `seconds` (the bat);
 *   - ledHome    its follower (lead.ts, the row whose id is the want's) walks from where it waits to its home at its pace, and it starts
 *                no sooner than he comes within LEAD.hear of it: the walk, less his own time from there to the wall (the salamander);
 *   - delivered  the item is carried to the want's kept trader (the kit room whose trader's id is the want's): an item lying PAST the
 *                trader on his way is walked back to it, and that stretch walked again (the pangolin mum and her pup); one before it
 *                is carried on as he goes, costing nothing;
 *   - endured    its rounds (the Normal count) of him sitting its `sit.seconds` beside it, then, for a body that walks after its calm
 *                (calm 'walk', wantPlay.ts CALM_WALK), the walk's start, its drop to the wall's floor and its walk to its bar, less his
 *                own time from its post to the wall (the jaguar cub).
 * Each is a FLOOR: the drops between rounds, the spores a follower dozes in, a carry's slower step and a wall's rise are left out, so
 * the model can only come in under a real quick run, never over it. A want whose wall his route never reaches holds him nothing.
 * Pure; no stage id, world number, seed or x.
 */
import { WANT_KINDS } from './wants/kinds.ts';
import type { WantRow } from './wants/types.ts';
import { LEAD, type LeadRow } from './lead.ts';
import { CALM_WALK } from './wantPlay.ts';
import { WANT_WALL } from './direct/lay.ts';
import { anchorAt, type Anchor } from './puzzleKit.ts';
import type { Platform } from './types.ts';

/** what of a built stage the model reads: its wants and leads (direct/lay.ts proto), its kit rooms (the gives), its platforms */
export interface WantTimeStage {
  platforms: readonly Platform[];
  proto?: { wants?: ReadonlyArray<WantRow>; leads?: ReadonlyArray<LeadRow> };
  kit?: { rooms?: ReadonlyArray<{ pieces?: ReadonlyArray<{ kind: string; id: string; at?: Anchor }> }> };
}

/** his route's own seconds between two x on it (eraRoll.ts ownX): NaN where his route does not reach */
export type OwnTime = (x0: number, x1: number) => number;

/** one want the model counts: its id, its test's kind, and the least seconds it holds him */
export interface WantHold { id: string; test: string; seconds: number }

/** the wall's own width (direct/lay.ts: the post scaled to its height) */
const wallW = (h: number) => Math.round((WANT_WALL.w * h) / WANT_WALL.h);

/** every want whose wall his route reaches, and the least time its test holds him there */
export function wantHolds(st: WantTimeStage, own: OwnTime): WantHold[] {
  const out: WantHold[] = [];
  const leads = st.proto?.leads ?? [];
  const rooms = st.kit?.rooms ?? [];
  for (const row of st.proto?.wants ?? []) {
    const def = WANT_KINDS[row.kind];
    const opens = row.opens;
    if (!def || !opens || !Number.isFinite(own(opens.x, opens.x))) continue;
    const t = def.test;
    let s = 0;
    if (t.kind === 'hangNear') s = t.seconds;
    else if (t.kind === 'ledHome') {
      const lead = leads.find((l) => l.id === row.id);
      if (lead) {
        const pace = lead.pace?.normal ?? LEAD.pace.normal;
        const dir = Math.sign(lead.home - lead.x) || 1;
        s = Math.abs(lead.home - lead.x) / pace - own(lead.x - dir * LEAD.hear, opens.x);
      }
    } else if (t.kind === 'delivered') {
      const pieces = rooms.flatMap((r) => (r.pieces?.some((p) => p.kind === 'trader' && p.id === row.id) ? [r.pieces!] : []))[0];
      const spot = (kind: string) => {
        const a = pieces?.find((p) => p.kind === kind && (kind !== 'trader' || p.id === row.id))?.at;
        return a ? anchorAt(a, st.platforms)?.x : undefined;
      };
      const item = spot('item'), trader = spot('trader');
      if (item !== undefined && trader !== undefined) {
        // (past the trader on his way: walked back to it, and walked again)
        const dir = Math.sign(opens.x - trader) || 1;
        if ((item - trader) * dir > 0) s = 2 * own(Math.min(item, trader), Math.max(item, trader));
      }
    } else if (t.kind === 'endured') {
      s = t.rounds.normal * t.sit.seconds;
      if (def.calm === 'walk') {
        const h = opens.h ?? WANT_WALL.h;
        const dir = Math.sign(opens.x - row.x) || 1;
        const foot = opens.x - dir * (wallW(h) / 2 + 30);
        const walk = CALM_WALK.go + Math.max(0, opens.floor - row.floor) / CALM_WALK.down + Math.abs(foot - row.x) / CALM_WALK.walk;
        s += Math.max(0, walk - own(Math.min(row.x, opens.x), Math.max(row.x, opens.x)));
      }
    }
    if (Number.isFinite(s) && s > 0) out.push({ id: row.id, test: t.kind, seconds: s });
  }
  return out;
}

/** the least seconds the stage's wants hold a quick player, over his route's own time (the sum of wantHolds) */
export function wantFloor(st: WantTimeStage, own: OwnTime): number {
  return wantHolds(st, own).reduce((sum, h) => sum + h.seconds, 0);
}
