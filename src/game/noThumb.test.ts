/** NOTHING IS DRAWN ON THE GLASS TO SHOW WHAT A THUMB SHOULD DO (Matt, 10-26: no thumb, ring or arrow, ever; READ-1 took one for a gravestone, 12-25). Dot, or a toy's few words, says it. Read from the source: every piece, level, toy and sheet of pictures */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SRC = fileURLToPath(new URL('..', import.meta.url));
/** no guides, each looked at: World 7's STONE HANDS have fingers of their own, and POKEY puts his own thumbs up in the story */
const THEIR_OWN = new Set(['game/golemHandArt.ts', 'game/hallArt.ts', 'game/browArt.ts', 'game/heavyStone.ts', 'game/heroStory.ts']);
const all = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(`${d}${e.name}/`) : [`${d}${e.name}`]));
const files = all(SRC).map((f) => f.slice(SRC.length));
/** a picture of a thumb or a finger asked for by name, painted by a function of its own, or listed in a sheet */
const DRAWN = [/['"`](?:ghost|pale|white)?-?(?:thumb|finger)s?['"`]\s*,/i, /\b(?:draw|paint|put|show)(?:Ghost)?(?:Thumb|Finger)s?\s*\(\s*(?:ctx|c|g)\b/, /^\s*(?:thumb|finger)s?\s*(?:\((?:g|ctx|c)\b|:\s*\{\s*w\s*:)/m, /private (?:ghost|thumbShows)\s*\(/];
/** one function by its name, looked at 12-25: 8-7's `ghost` is POKEY himself, pale, hanging across the gap he could go to. And 9-7's, 12-29, looked at by the lead: smoke in his shape bends the tree, no hand, no thumb, no line of pull. Only this one line of each is let by; anything else in that file is read like everywhere */
const POKEY_PALE: Record<string, string> = { 'game/pieces/sleepwalkPiece.ts': 'private ghost(c: G, to: Gap, a: number)', 'game/pieces/bentTreePiece.ts': 'private ghost(ctx: CanvasRenderingContext2D) {' };
const read = (f: string): string => { const code = readFileSync(SRC + f, 'utf8'), his = POKEY_PALE[f]; if (!his) return code; assert.equal(code.split(his).length, 2, `${f}: the one line let by is there, once`); return code.replace(his, ''); };
export const drawsThumb = (code: string): boolean => DRAWN.some((r) => r.test(code));

test('no piece, level or toy draws a thumb, and there is no picture of one', () => {
  const bad = files.filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) && /^(game|toy)\//.test(f) && !THEIR_OWN.has(f) && drawsThumb(read(f)));
  assert.deepEqual(bad, []);
  assert.deepEqual(files.filter((f) => /^assets\//.test(f) && /(^|[/_-])(thumb|finger|tap-?hand|gesture)s?[._-]/i.test(f)), [], 'no such picture is shipped');
  // (World 7's sheets: stone hands again)
  for (const f of files.filter((q) => /^assets\/.*\.json$/.test(q) && !/^assets\/w7\//.test(q))) assert.ok(!/"(?:thumb|finger)s?"\s*:/i.test(readFileSync(SRC + f, 'utf8')), `${f}: a part of that name`);
});

test('... and the check knows one when it sees it: the two that were taken out', () => {
  assert.ok(drawsThumb("put(ctx, 'thumb', 0, at.x, at.y + 58, 1, 0.9);")); assert.ok(drawsThumb("  thumb: { w: 74, h: 132, n: 1 },")); assert.ok(drawsThumb('  thumb(g, w, h) {')); assert.ok(!drawsThumb('const thumb = host.held; this.thumb = thumb.steer;'));
});

test('... and in a file with a line let by, a drawn thumb is still caught', () => {
  for (const f of Object.keys(POKEY_PALE)) { assert.ok(!drawsThumb(read(f)), f); for (const line of ["put(ctx, 'thumb', 0, x, y, 1, 0.9);", '  private ghost(ctx: CanvasRenderingContext2D, thumb: Pt) {', '  private thumbShows(ctx) {', '  drawThumb(ctx, x, y);']) assert.ok(drawsThumb(`${read(f)}\n${line}`), `${f}: ${line}`); }
});
