/**
 * NAMED FINDS a general check makes on a LIVE stage and the lead has read (12-23): the stage stays IN the check, only this one find is set aside, with its
 * number, and it may only shrink. It is red if the find grows, if the stage has any other fault, and if the find is gone (then the row goes too).
 *
 * 8-4, the lantern run (for World 8's rebuild): its flags are LISTED out of order (w8Lantern.ts lists the top-ups after the rest; the engine takes a flag by
 * where it stands, so a player sees nothing of it), and the longest walk between two is 3,295 px over 61 layouts and both settings, where the rule is 2,300.
 */
export const KNOWN_FINDS: ReadonlyArray<{ id: string; error: string; flagGap: number }> = [{ id: '8-4', error: 'checkpoints are out of order', flagGap: 3295 }];

/** the errors of a stage less its named find; the find itself must still be there */
export function lessKnown(id: string, errors: readonly string[]): string[] {
  const row = KNOWN_FINDS.find((q) => q.id === id);
  if (!row) return [...errors];
  const at = errors.indexOf(row.error);
  return at < 0 ? [...errors, `the named find '${row.error}' is gone: take ${id} off knownFindsHarness.ts`] : errors.filter((_, k) => k !== at);
}
