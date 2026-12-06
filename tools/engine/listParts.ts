// A proven seed list's check in PARTS (ENG-SPLIT31, 12-06): `seedlist.ts <id> --check --part i/k` checks only part i of k of the list's
// seeds, so a slow list's check runs on k CI jobs side by side (registrycheck.ts planUnits, gates.yml seedlists). The ONE definition of
// which seeds a part holds and of a plan line, read by the check itself (seedlist.ts), the shard plan (registrycheck.ts) and their tests:
// what a part checks and what the plan says it checks can never be two answers.
//   - every list index 0..n-1 is in exactly one part of k (partIndexes: index j is in part (j mod k) + 1);
//   - the whole-list checks (the list's length, a repeat, its plans' count, its index line, its fixed first run) run once, in part 1
//     (checksWhole), and in a check with no part.
// No stage id lives here; a part is a pure function of the list's length.

/** part `i` of `k`, 1-based (`--part 2/3`) */
export interface ListPart { i: number; k: number }

/** `i/k` read strictly: whole numbers, 1 <= i <= k; anything else is null (the caller refuses it by name, never checks nothing) */
export function parsePart(s: string | undefined): ListPart | null {
  const m = /^(\d+)\/(\d+)$/.exec(s ?? '');
  if (!m) return null;
  const i = Number(m[1]), k = Number(m[2]);
  return i >= 1 && i <= k ? { i, k } : null;
}

/** the list indices a part checks, of a list of `n` seeds: every k-th, from i - 1. Interleaved, not n/k in a row: a list's seeds are in
 *  the order they were kept, and a run of slow rolls in a row would land in one part; every k-th spreads them, so the parts take like time */
export function partIndexes(n: number, part?: ListPart): number[] {
  const out: number[] = [];
  for (let j = part ? part.i - 1 : 0; j < n; j += part ? part.k : 1) out.push(j);
  return out;
}

/** does this check run the whole-list checks: a check with no part, or part 1 of k (once per list, in exactly one place) */
export const checksWhole = (part?: ListPart): boolean => !part || part.i === 1;

/** the whole-list lines a part cannot see from its own seeds: the list too short, a seed listed twice. The words are seedList.ts
 *  seedListBreaches' own (seedlist.test.ts holds the two to the same lines), judged on ALL the list's seeds */
export function wholeListLines(id: string, seeds: readonly number[], min: number): string[] {
  const out: string[] = [];
  if (seeds.length < min) out.push(`${id}: ${seeds.length} proven seeds, under ${min}`);
  if (new Set(seeds).size !== seeds.length) out.push(`${id}: a seed is listed twice`);
  return out;
}

/** a plan line: `id` (the whole list) or `id i/k` (one part of it) */
export const unitLine = (id: string, part?: ListPart): string => (part ? `${id} ${part.i}/${part.k}` : id);

/** a plan line read back; null for a line that is neither shape */
export function parseUnit(line: string): { id: string; part?: ListPart } | null {
  const w = line.trim().split(/\s+/);
  if (w.length === 1 && w[0]) return { id: w[0] };
  if (w.length !== 2) return null;
  const part = parsePart(w[1]);
  return part ? { id: w[0], part } : null;
}

/**
 * Every way a plan (its lines, all shards together) fails to check each list once, by name: a list with no line, a line for no list, a
 * line that reads as neither shape, an index of the list no line checks or two lines check, and the whole-list checks run by no line
 * or by more than one. `lists`: each list's id and its seed count. Empty when every seed of every list is checked exactly once.
 */
export function planBreaches(lines: readonly string[], lists: ReadonlyArray<{ id: string; n: number }>): string[] {
  const out: string[] = [];
  const by = new Map<string, Array<ListPart | undefined>>();
  for (const line of lines) {
    const u = parseUnit(line);
    if (!u) { out.push(`"${line}" is not a plan line (id, or id i/k)`); continue; }
    if (!lists.some((l) => l.id === u.id)) { out.push(`"${line}": no such list`); continue; }
    by.set(u.id, [...(by.get(u.id) ?? []), u.part]);
  }
  for (const { id, n } of lists) {
    const parts = by.get(id);
    if (!parts) { out.push(`${id}: no line checks it`); continue; }
    const times = new Array<number>(n).fill(0);
    for (const p of parts) for (const j of partIndexes(n, p)) times[j]++;
    const never = times.filter((t) => t === 0).length, twice = times.filter((t) => t > 1).length;
    if (never) out.push(`${id}: ${never} of its ${n} seeds are checked by no line (${parts.map((p) => unitLine(id, p)).join(', ')})`);
    if (twice) out.push(`${id}: ${twice} of its ${n} seeds are checked by more than one line (${parts.map((p) => unitLine(id, p)).join(', ')})`);
    const whole = parts.filter((p) => checksWhole(p)).length;
    if (whole !== 1) out.push(`${id}: its whole-list checks run in ${whole} lines, not 1`);
    for (const p of parts) if (p && !partIndexes(n, p).length) out.push(`${unitLine(id, p)}: the part holds no seed (the list has ${n})`);
  }
  return out;
}
