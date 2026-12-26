/** Is the heart row on the screen? A piece may keep it away while nothing can be lost (7-10's harmless minute: pieces/golemPiece.ts, DIRECT-65). Every stage begins with it there (pieces/index.ts) */
let away = false;
const told = new Set<() => void>();
export const heartRow = {
  get away() { return away; },
  keepAway(v: boolean) { if (v === away) return; away = v; for (const f of told) f(); },
  listen(f: () => void) { told.add(f); return () => { told.delete(f); }; },
};
