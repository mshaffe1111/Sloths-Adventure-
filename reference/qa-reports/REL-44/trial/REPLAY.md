# REL-44 phase 1: the trial union, and what phase 2 must re-check when rerere replays it

Branch `trial-0.10.14` (scratch; never a PR). main `8939dee947f7bea567c810fb64bf5953ed649c1e` ->
- trial M1 `dfcda9230657f22ffbd7001bfa1faa9c380e397e`: t-direct-43 `c96dbb757dbb4626ad38332c301675b817e41a53`, squash, base `ae51d398c`.
- trial M2 `fdd8a20d0cd9757db7fb11b5e9f49e305ceae356`: t-direct-44 `af7ac4c2744fdd5671cb66ea484cdcb5018af7c8`, squash, base `2d383f4c4`
  (= merge-base(t-direct-43, t-direct-44), ENG-CHIME: the 28 commits the lines share after ae51d398c are in M1 already).
- trial M3 `fbc3215fd3dfcde836ab4cee06284d89be439aa9`: t-eng-card `2a98323298028a157d11e68f1c4b9a70fef98dfc`, squash, clean.

## How each squash was made (so rerere records it)
`S=$(git commit-tree "<line head>^{tree}" -p <base> -m synthetic)`, then `git cherry-pick -n $S` on the tip: cherry-pick merges with
S's parent as the base, so the tree equals `git merge-tree --write-tree --merge-base=<base> HEAD <line head>` (CHECKED: M1's tree
differs from merge-tree's e6ef4a756 only in the 11 resolved files and the left-out reports), and rerere records every conflict.
Then `tools/offmain.py` (report pictures under reference/qa-reports/ and files over 1 MiB left out, each named in its folder's
STILLS-OFF-MAIN.md), then one commit with the tip its only parent. Restore the cache with
`tar -xzf reference/qa-reports/REL-44/trial/rr-cache.tgz -C .git` and `git config rerere.enabled true`.

## Fixes OUTSIDE the conflict hunks (a both-sided resolution where git trimmed a shared suffix out of the hunk). Re-check each.
1. `src/game/direct/lay.ts`: withPatience lost its `return st;` (both sides ended `return st; }`, kept once after the hunk). Added back.
2. `src/game/direct/lay.ts`: `import type { PatienceSpot } from '../patience.ts';` twice (both sides imported it; auto-merged). One removed.
3. `src/game/storyStage.ts` (M2): BLOOM's `]);` and blank line sat after HANDS (shared suffix). Put back after BLOOM.
4. `src/game/w4Runtime.test.ts` (M1): the piece check moved after the hints loop (4-3's place, for onTips) in main's form (`firsts`,
   the loop route's `heard`, `inBand`); 4-3's Tips rule kept for a direct level, and applied to the loop walk too:
   `heard.set(..., walker.said.some((l) => f.piece.words.test(l.text) && (!st.direct || walker.shows(l, 'reminders'))))`.
   The falls toy's import added to main's import block.
5. `src/game/art/inventory/w4.json` is generated: after the catalog merges, `python3 tools/art/catalog_master.py --emit`; the rows
   must equal the union of both sides' rows (checked by script both times: M1 635 = 627 main + 633 4-3 over 625 base; M2 643).
