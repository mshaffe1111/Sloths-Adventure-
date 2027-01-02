# 0.10.36 "Say cheese!": the list for the hour of the release (REL-52, 1-1, for the lead)

Nothing goes out before Matt's word. All times ET. A step that is red stops the list: it goes to the lead, nothing is run again.
Candidates: `6733617fef9bde3b1f40a4d77c24d8b872b1a198` (can ship); `23a436a817718f0117bd6b6860258fa432db2855` (seven more mended pages; takes its place if all green).

## 1. The head (3 minutes)
- `bash lay36.sh <shipping hash> <day>`: release-0.10.20 with my papers, the shipping tree, then the version commit alone on top. Day `2027-01-01` if Matt merges tonight, else the day of the merge. Tried on both hashes with both days: What's New and the words for players 86 of 86.
- Proof before the push: outside `reference/qa-reports/REL-52/` the head differs from the shipping hash in `package.json` and `src/game/whatsNew.ts` and in nothing else; `joinlists --check`: none stale; the last message carries no [skip ci].
- **What the version commit makes run again:** What's New's 4 tests and the words' 82 (seconds); `frontcheck` (the home page carries the version in `index.html`: 65 s); the clip check's pages About and What's New (in the whole one). It does NOT move the generator's stamp (48c1a5e71748 with it and without it: CHECKED), so no list is made anew. GitHub's full run asks everything in any case.

## 2. GitHub's letters, early
- `LETTERING=ci node tools/perf/clipcheck.mjs` on the head's tree BEFORE or beside the push, 15 minutes here. It switches on the letters that made 0.10.35's first run red. If GitHub's run is begun first: its clip check says PASS or not about 25 to 30 minutes after the push, in the job "gates / gates"; that job is the one to watch, not the last seed list.
- The plain letters once as well, on another machine.

## 3. Beside GitHub's run, here (25 minutes)
| What | How | Tried on `7cd17cae3d` |
|---|---|---|
| Store build, its check, its test | `npm run build:store`; `checkStoreBuild` | pass; 222 MB unpacked |
| A finished 0.10.35 save in it, and its save back in 0.10.35 | `tools/release/save36.mjs.txt` (the old tool knows only the old home page) | 120 keys, none lost or changed, both ways |
| **A player with the website's offline store gets the new page** | `tools/release/swmove.mjs.txt` | new page at the next opening, nothing missing, save kept |
| **The picture lists walked, by exit code** | RECORD=1 build; `node tools/perf/filelist.mjs dist --walk` | red on the first head, cured |
| **A slow line, every picture followed:** a new player into 1-1, Continue at 2-1 after its story, then at full speed; the stills beside 0.10.35 | `tools/release/nc-all.mjs.txt <dist, RECORD=1> '1-1!' --shot <folder>`; `'=2-1' --stay 12` (from `tools/perf/` of a checkout) | found on the second head, by then green |
| The home page for five saves, both ways up, by eye | `tools/release/home36.mjs.txt` | good |
| Eight guardians turned, sent away, brought back | `guardaway.mjs` | not yet |

## 4. GitHub's full run (push to release-0.10.20 without [skip ci])
- 45 jobs, 40 to 50 minutes; the slowest: seed list 2 (26 min), a test part (28), gates (30 to 39 min, limit 65).
- **New in the gates job:** the 24 pages of How to Play (53 tests, 17 s here), the home page (65 s here), the clip check's new walk (15 minutes here; GitHub needs about 1.4 times that). All in all some 35 to 45 minutes: inside the limit of 65 also on a slow machine.
- New in the test list: `src/front/*.test.ts`; 1,519 files in 12 parts, by the plan 75 minutes of work in each.
- Nothing else of ours may be pushed to GitHub's machines meanwhile.

## 5. Matt's "push", the pull request, the merge
- The lead opens it (text: `next/PR-0.10.36.draft.md`, its open places filled from steps 1 to 4), not a draft. Merging with **"Create a merge commit"**.
- Merged tonight, or the card's day is laid anew (step 1 with the other day: two minutes, and a full run again).

## 6. After the merge
| When | What | It is right when |
|---|---|---|
| at once | main | its tree is the tested one, its parents 85371ac5ba and the head |
| + 5 min | the APK | `sloths-adventure-0.10.36-80.apk` (run 80: the last was 79), tag `v0.10.36-80`, about 220 MB, the same certificate, zip whole, 0.10.36 inside |
| + 50 min | the website | run green; "pages build and deployment" success (its twin says cancelled); gh-pages "Publish <hash>"; all files its 103 levels name are there |
| then | the home page | `index.html` holds `#front` and 0.10.36; `registerSW.js` is gone and nobody asks for it |
No push to release-0.10.20 and no candidate before the pages build says success.

## 7. The way back
- The website: a revert of the merge, on Matt's word alone, and the publish run after it, 50 minutes. The APK of 0.10.35 stays on the Releases page; a phone takes an older one only after the newer is taken off, and that takes the save with it: first Settings, Saves, Save.
- A save written by 0.10.36 opens in 0.10.35 whole (CHECKED). Whoever has the offline store gets the older page as they get the newer.

## What no list can say
Nobody has held this version on a phone. It is the biggest change of the look so far. I would want Matt to have had the home page and the menus in hand, on the test link, before the word "push".
