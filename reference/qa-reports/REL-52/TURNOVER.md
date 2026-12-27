# REL-52, the release lane: turnover note (12-26, 7:17 PM ET)

## Where things stand
- **0.10.27, "Everybody to bed (8-7 and 8-8)"**, PR #104, merged 12-26 4:47 PM, main `b0cafde91458c9e906c05f05bcfc17f74ac251ad` (its tree is the tested `59f8dc8d1`). APK `sloths-adventure-0.10.27-72.apk` out 4:52 PM, checked. Website: publish run 52013451198 green, gh-pages `af55e195a` 5:55 PM holds 0.10.27 and every file its stage list names; the last step, "pages build and deployment", success 6:17 PM: LIVE. Text: `next/PR-0.10.27.md`.
- **0.10.28, "Up past bedtime" (8-1, 8-2, 8-3, 8-4, 8-6)**: frozen at `7f130bdda9e45a2f321fa63326b6628523b7d2da` on `t-eng-w6a` (tree `9115956041cfadd4f9fe31158ce462164322e886`), read, my yes given. Full run 52021024355 green 6:42 PM, 37 of 37. **PR #105, merged by Matt 7:13 PM**, main `e99c7d5618a473f6ce145f4c31ded30f8db1e089`, its tree the frozen one. APK `sloths-adventure-0.10.28-73.apk` out 7:17 PM, checked. **Website NOT out:** run 52029964590 cancelled 8:04 PM: `gates / rolled (1)` hung 30 minutes in GitHub's own download of the repository, no test ran, all else green; the site still serves 0.10.27. Cure: re-run the failed job (Matt's or the lead's word; not mine to start), then watch it to "pages build and deployment" success. For later: the download step wants a limit of its own and one retry. Text: `next/PR-0.10.28.md`.
- **0.10.29, "Almost morning" (8-5, 8-9, 8-10; 8-1 kinder)**: name and four lines have the lead's yes as they stand (12-26, 6:04 PM); `next/version-0.10.29.patch` on 0.10.28's tree, dated 12-26: the date follows the day it goes out. It goes in last, on ENG-W6MUD's whole tree, once 0.10.28 is merged into that. Text begun: `next/PR-0.10.29.md`. Trees: ENG-W6MUD's `776d0990e7` (all but 8-5), 8-5 on `t-eng-w5f`. Read only what changed since `7f130bdda`. How 8-10 ends stays out of every text for players.
- Before it: 0.10.26 PR #103 (`b1670be5fa1bc4610ffd698127ad79426233b890`), 0.10.25 PR #102, both 12-25.
- For later, seen on 0.10.27 and 0.10.28: 8-8 fetches four sunrise pictures it never shows (417 KB); the clip check opens no World 8 stage by itself: 12-26 I put its judge on the end cards of 8-1, 8-2, 8-3, 8-4 and 8-6 on `7f130bdda`, no breach (`tools/release/cards.sh`; the same for 8-5, 8-9, 8-10 in 0.10.29); the lives sign's leaf stands slightly off the left edge upright at 390 px where a goal bar hangs (old).

## NEXT STEP (for whoever takes 0.10.29; its run is not tonight, the lead 12-26)
1. Take ENG-W6MUD's hash (never the tip of `t-eng-w6mud`): its last change puts a guardian's medals on the end card and takes 8-10's clock off. Read what changed since `7f130bdda`; then the checks open in `next/PR-0.10.29.md`.
2. **The clip check's World 8 part, UNFINISHED: `next/clipcheck-worlds.patch`**, made on `57db129db` (`git apply --index`). Three files: `clipseed.ts` (levels, guardians, and what each level itself puts on its card, read out of the game), `clipcheck.mjs` (two steps: "every level's end card" on the old save's walks, "every guardian's ending" on the finished save's), `App.tsx` (the development hook `__win` takes a level's own words).
   - Done, on `57db129db`: 102 levels' cards at four phone sizes and 10 endings (55 pages) both ways up, no breach; the planted faults are caught in both steps, both ways up. Alone: cards about 40 s, endings 55 to 70 s a walk. Six medals on every card fit (tried on an earlier form of the step).
   - NOT done: tsc; the whole clip check from end to end with it (started, stopped for the night); its time beside the old one's 688 s on GitHub (more than about 3 minutes longer: tell the lead first); the head comment and `reference/methods/gates.md`; the same again on ENG-W6MUD's new medals. It opens the ending by the development hook, not by a won fight: what the level itself shows before it (8-10's third round) stays with ENG-W6MUD's `monarchshoot.mjs`.
3. Version and What's New last: `next/version-0.10.29.patch`, with the date of the day.

## Before every push that starts a run (agreed with ENG-W6A, 12-26)
They push the tree with [skip ci] and send the hash; I run the quick gates on it, about 5 minutes, and only on my word comes the push without [skip ci]: tsc, generality, known lists, **timecheck**, roadmap, artcheck, shardproof, inventory, coverage, the version and list tests, and `filelist.mjs <dist> --walk`.

- **Learned on 0.10.27:**
  - Two right changes to what Dot says cancelled each other at the join; no test of either lane could see it. A join of two such changes is tried on the page with REAL falls (`tools/release/help.mjs`, `easy.mjs`): put him over the water and let the game's own step take the life; a life taken from outside the step proves nothing.
  - A new rule that measures a way (petals, starts) is asked on the level it was written for AND on what it does not see: 8-7 had no petal, green everywhere, because start and exit stand together.
  - When a stage becomes hand-made, search its number in every test's list before the run (`grep -rn "'8-8'" src --include=*.test.ts`), also in `gen2/`.

- **Learned on 0.10.28** (its first run had three red jobs, four causes; two of them the quick gates above would have shown in minutes):
  - A new file in `src/assets/pickups/` goes on EVERY level's picture list; only the walk sees that it is missing.
  - Any change to how the engine moves him, however small, remakes 1-1's record of the test players: 7 of 320 runs moved by the thin-floor cure alone. Make the record again and say which bound was, or was not, touched.
  - When an old level is replaced, its seeds go too (`seeds.test`): curate again in the same join.

## What the release lane does after the merge, in this order
1. `git fetch origin main`; main's tree must be the frozen commit's tree (`git rev-parse <hash>^{tree}` of both).
2. Two runs start by themselves: "Publish game to the gh-pages branch" and "Build Sloths Adventure Android APK". Never dispatch either.
3. The APK is up after about 4 minutes: name, size, sha256 against GitHub's, `unzip -t`, version inside, none of the website's own files in it (`tools/release/apk25.sh`; set RUN and the version).
4. The website is live after about 47 minutes: publish run green, gh-pages' commit "Publish <hash>", the version in its index file, every name in `stage-files.json` there, the pages deployment "success" (`tools/release/pub.sh <merge commit>`, `live.sh`). The second pages run always says "cancelled".
5. One line to the lead for each. [skip ci] on every lane's push till it is live.

## Waiting
- **Matt's word:** the packed test page (it makes room for more files on it) may go to a branch of its own, `t-eng-linkpack`. Kept as `next/linkpack-on-d9f4d8650.patch`; it was cut on an old head and must be fitted to main first. The page stood at 433 files on 0.10.25, its limit is 480 with 40 kept free.
- **For later, seen on the way:** 7-4's slide costs an ordinary thumb hearts, two about a second apart; `lateCut` makes a new 1 x 1 canvas each frame while it cuts; `pondRoom` clears every stage warning, safe only while 2-2 alone has such ponds; 5-1's gaps show the soft-focus background as a blurry pink shape; BOTS.md does not yet say that the expert is over the bound on layouts 1 to 40.

## Learned
- **Rebuild the joined tree from its recipe with other hands.** Joins 1 to 22 of 0.10.25 came out to the same tree hash; a wrong step shows at once.
- **A list that is recorded goes stale in two ways:** a new thing is missing, and an old thing stays. A check that sees only the first calls the second green. Ask both directions.
- **When a rule changes in the same join that needs it, say so in the release text,** with the number under the old rule beside the new one, however good the reason is.
- **A tape for `tapeplay.mjs`:** the page's `?layout=N` is variant N + 1, `botTape.ts`'s last number is the variant.
- **`window.__engine` is in the development server only,** not in a build: sound and turning checks need `npx vite`, the save check the store build.
- **Two wordings of one thing in one hour cross each other.** Give a patch a sign by which the right one is known (its first line), and name the dead hash.
- **Read the clock before writing a time.** Mine ran ahead by a minute or two several times.
- **Each full checkout is 5.7 GB** of about 14 free: three at most, and remove the builds.

## Tools kept
`tools/release/`: `second.sh` (lines lost in merges), `whole.sh` with `one.sh` (a resumable list of test files), `pub.sh`, `live.sh`, `apk25.sh`, `watch25.sh`, `run26.sh` (a run's end or its first red), `asks.mts.txt` (does a level draw a sheet its list lacks), `v67.mts.txt` (the level check on hand-made levels), `ver26.py.txt`. They name this container's scratch folder: change `SP` first. `next/play-store/` has the save, sound and turning checks, `next/held-thumb/` the held thumb on the page.
