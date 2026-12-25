/**
 * NAMED FINDS a general check makes on a LIVE stage and the lead has read (12-23): the stage stays IN the check, only this one find is set aside, with its
 * number, and it may only shrink. It is red if the find grows, if the stage has any other fault, and if the find is gone (then the row goes too).
 */
export const KNOWN_FINDS: ReadonlyArray<{ id: string; error: string; flagGap: number }> = [];

/** the errors of a stage less its named find; the find itself must still be there */
export function lessKnown(id: string, errors: readonly string[]): string[] {
  const row = KNOWN_FINDS.find((q) => q.id === id);
  if (!row) return [...errors];
  const at = errors.indexOf(row.error);
  return at < 0 ? [...errors, `the named find '${row.error}' is gone: take ${id} off knownFindsHarness.ts`] : errors.filter((_, k) => k !== at);
}
