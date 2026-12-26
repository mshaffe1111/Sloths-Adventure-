# REL-52, the release lane: turnover note (12-26, 1:15 PM ET)

## Where things stand
- **Live: 0.10.26, "Three stars at the top"**, PR #103, main `b1670be5fa1bc4610ffd698127ad79426233b890` (its tree is the tested `d19f04f2c`), merged 6:09 PM, APK `sloths-adventure-0.10.26-71.apk` 6:13 PM, website 6:57 PM. All green.
- **0.10.25** the same day: PR #102, website 3:27 PM, APK `sloths-adventure-0.10.25-70.apk`.
- The text of 0.10.26 is one file, ENG-W6A's: `reference/qa-reports/ENG-W6A/PR-0.10.26.md` on `t-eng-w6a`.
- **Now: 0.10.27, "Everybody to bed" = main + 8-7 + 8-8** (the lead, 12-26, 1:08 PM). Joiner ENG-W6MUD, branch `t-eng-w6mud-27` (not on GitHub yet at 1:15 PM). This lane is the second reader; a second release tonight with whichever of 8-1, 8-2, 8-4, 8-6 are green.
  - Version and words: `next/version-0.10.27-with-small-cures.patch`, the lead's yes 2:04 PM; it goes up on ENG-W6A's own branch `t-eng-w6a`; the LAST commit, without [skip ci], pushed only on the lead's word after they have played the head: that push starts the full run.
  - Ruled today: the net with the bow stands in the old 8-9 till the new 8-5 is in; climbTime and platformPlan read a second layout, no number lowered; 8-7's start gets a rule of its own from ENG-W6HERD (read it hard); map words of rows 7 and 8 only.
  - To read on the head: old levels unmoved by the lock; no stand-in art; no other World 8 level laid; the shrine's last line (cream, larger, in every world) came with 8-1 and is out unless the lead says yes; `tools/release/hearts27.mts.txt` again for What's New line 4 (0 hearts in 24 wild hands on 4eae0f652).
  - Scripts: `tools/release/head27.sh`, `run27.sh <run>`, `watch27.sh`, `apk27.sh <run>`.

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
