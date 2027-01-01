# REL-52, the release lane: turnover note (12-31, 7:55 PM ET)

## Where things stand
- **0.10.27, "Everybody to bed (8-7 and 8-8)"**, PR #104, merged 12-26 4:47 PM, main `b0cafde91458c9e906c05f05bcfc17f74ac251ad` (its tree is the tested `59f8dc8d1`). APK `sloths-adventure-0.10.27-72.apk` out 4:52 PM, checked. Website: publish run 52013451198 green, gh-pages `af55e195a` 5:55 PM holds 0.10.27 and every file its stage list names; the last step, "pages build and deployment", success 6:17 PM: LIVE. Text: `next/PR-0.10.27.md`.
- **0.10.28, "Up past bedtime" (8-1, 8-2, 8-3, 8-4, 8-6)**: frozen at `7f130bdda9e45a2f321fa63326b6628523b7d2da` on `t-eng-w6a` (tree `9115956041cfadd4f9fe31158ce462164322e886`), read, my yes given. Full run 52021024355 green 6:42 PM, 37 of 37. **PR #105, merged by Matt 7:13 PM**, main `e99c7d5618a473f6ce145f4c31ded30f8db1e089`, its tree the frozen one. APK `sloths-adventure-0.10.28-73.apk` out 7:17 PM, checked. **Website NOT out:** run 52029964590 cancelled 8:04 PM: `gates / rolled (1)` hung 30 minutes in GitHub's own download of the repository, no test ran, all else green; the site still serves 0.10.27. Cure: re-run the failed job (Matt's or the lead's word; not mine to start), then watch it to "pages build and deployment" success. For later: the download step wants a limit of its own and one retry. Text: `next/PR-0.10.28.md`.
- **0.10.29, "Almost morning" (8-5, 8-9, 8-10; 8-1 kinder), LIVE**: PR #106, merged by Matt 12-27 9:45 PM, main `4b212821e69bde67614bc859b47349aa5072edbd`, its tree the frozen one (`a542c92a9831545232da9115882ae0ce485567a0`). APK `sloths-adventure-0.10.29-74.apk` out 9:49 PM, checked (218,124,823 bytes, sha256 91c2ea92e197881b90f1d7a7b9b4046a57996094bab9d0f07e614d50f3c68094). Website: publish run 52211821489 green, gh-pages `4ba78174c`, live 10:36 PM, checked.
- **0.10.30, "Hot feet" (9-1, 9-2, 9-3, 9-4, 9-8)**: PR #107, merged by Matt 12-30 9:34 PM, main `0086639ac0a55f69699938d1d214acb3de90a13c`, its tree the tested one (`360d5bb205f76313cee926cb1295c64dd2dd1f5b`). APK `sloths-adventure-0.10.30-75.apk` out 9:39 PM, checked (221,075,019 bytes, sha256 2370dbd96bc034e6c33d192fd97813d6da323f72dbc623b7c5d7f9c37bbcba78). Website: publish run 52887328904 green, gh-pages `5c4540d88`, LIVE 10:20 PM, all 816 files its stages name are there. Text: `next/PR-0.10.30.md`.
- **0.10.31, "Full hands" (9-5, 9-6, 9-7, 9-9, the creature book, How to Play)**: PR #108, merged by Matt 12-31 10:58 AM, main `bead0e1aa2e5e57505722650001d6784b2da0e77`, its tree the tested one (`41ca310b15e213ffddf4910bde63dd095bfcd685`, head `8780c023446374840c58f2f5d58d9e104c985cd2`). APK `sloths-adventure-0.10.31-76.apk` out 11:04 AM, checked (224,480,778 bytes, sha256 1e4dffcd694db40c184ab8d19cd89f1790fd3abd87c200f867de4be406e39e23). Website: publish run 52995229103 green, LIVE 11:45 AM, all 840 files its stages name are there. Text: `next/PR-0.10.31.md`.
- **0.10.32, "No punches needed" (the guardians of 1-10, 2-10, 3-10, 4-10, 5-10, 9-10; S-1)**: head `69fbfced414adccf4d256406b2069d8d7bcefa19` (tree `d6aea6c7d468adb656eb6ec602dcea3f9d7c3663`), full run 53002542903 green 12-31 12:42 PM, 38 of 38. **PR #109, merged by Matt 5:09 PM**, main `f0edb06f0fec355dbd51215cd0b58bdf18b86f6b`, its tree the tested one. APK `sloths-adventure-0.10.32-77.apk` out 5:13 PM, checked (216,912,076 bytes, sha256 d0e0a6e7bbf6e4cf63f6108f5937a8b6136d3a6461158cbc54d7687947ae7e61). Publish run 53046238742 green 6:03 PM, gh-pages `1b88b3862`, LIVE 6:16 PM, all 912 files its levels name are there. Text: `next/PR-0.10.32.md`.
- **0.10.33, "Ready, set, go" (18 rolled levels start at once; the first view first; vines)**: head `25a3da6bb8ed94fbce658e37c8134857560e30f1` (tree `bd87d00b55638652abffba0a0997747658aba1eb`), full run 53057561349 green 12-31 7:30 PM, 45 of 45. Never merged by itself: at 7:55 PM the lead made ONE merge of it and 0.10.34. Text, as it would have been: `next/PR-0.10.33.md`.
- Before it: 0.10.26 PR #103 (`b1670be5fa1bc4610ffd698127ad79426233b890`), 0.10.25 PR #102, both 12-25.
- For later, seen on 0.10.27 and 0.10.28: 8-8 fetches four sunrise pictures it never shows (417 KB); the clip check opens no World 8 stage by itself: 12-26 I put its judge on the end cards of 8-1, 8-2, 8-3, 8-4 and 8-6 on `7f130bdda`, no breach (`tools/release/cards.sh`; the same for 8-5, 8-9, 8-10 in 0.10.29); the lives sign's leaf stands slightly off the left edge upright at 390 px where a goal bar hangs (old).

## NEXT STEP (12-31, 7:55 PM ET)
1. **0.10.34 "Lunch is served"** (6-10, the last guardian) **with 0.10.33 in it, one merge** (the lead, 12-31 7:55 PM; Matt had not answered on 0.10.33): ENG-W6MUD's frozen tree is `45b8da6b8c3b303f46caa4d2a8cfad302490d625`, the version and What's New already in it, dated January 1, 2027. On it only these papers; pushed to release-0.10.20, its full run is the proof. **No PR from this lane:** the lead opens it on Matt's "push". If 0.10.34's run is red or Matt does not want it: 0.10.33 is green and whole at `25a3da6bb8`. There will be no APK of 0.10.33: nothing in the workflows needs one (`build-apk.yml` takes the name from package.json and the code from the run's number; gh-pages is replaced whole).
2. **The generator's stamp.** The 18 lists in `src/game/gen2/proven/` carry a hash of the generator and all it reaches (`node tools/engine/genStamp.mjs`). The version and What's New are not in it. Whatever does move it: `node tools/joinlists.mjs` (6 minutes), or CI is red and the levels start the slow way. `node tools/joinlists.mjs --check` says it in seconds: ask it on the final tree.
3. Publish runs: nobody re-runs one; a red goes to the lead, who asks Matt.
4. **The release after it**: ENG-W6A's two cuts of a level's first frame, ENG-W5G's 10-10, ENG-W6LEAF's old builders of Worlds 1, 3 and 4 out. ENG-W6MUD's ROWS.md has the list.
5. Still open: limits on the downloads of `candidate.yml` and `build-apk.yml`, 8-10's leftover door.
6. How a head is asked whether anything that is out has moved: `tools/check31/README.md`, `tools/check32/README.md`; whether a kept start is the slow one's level: `tools/check33/README.md`.

## Before every push that starts a run (agreed with ENG-W6A, 12-26)
They push the tree with [skip ci] and send the hash; I run the quick gates on it, about 5 minutes, and only on my word comes the push without [skip ci]: tsc, generality, known lists, **timecheck**, roadmap, artcheck, shardproof, inventory, coverage, the version and list tests, and `filelist.mjs <dist> --walk`.

- **Learned on 0.10.27:**
  - Two right changes to what Dot says cancelled each other at the join; no test of either lane could see it. A join of two such changes is tried on the page with REAL falls (`tools/release/help.mjs`, `easy.mjs`): put him over the water and let the game's own step take the life; a life taken from outside the step proves nothing.
  - A new rule that measures a way (petals, starts) is asked on the level it was written for AND on what it does not see: 8-7 had no petal, green everywhere, because start and exit stand together.
  - When a stage becomes hand-made, search its number in every test's list before the run (`grep -rn "'8-8'" src --include=*.test.ts`), also in `gen2/`.

- **Learned after 0.10.29's merge:** I wrote a new watch for the website though `tools/release/pub.sh` was there; mine looked for eight letters of the hash, the publication carries seven, and it would have told me nothing: 7 minutes late. The watch is `pub.sh`, never a new one.
- **Learned on 0.10.29** (its first run: six red jobs, seven causes; none of them in my quick gates, which ask about files, lists and types, not about play):
  - A new hand-made level owes three things nobody asks for before the full run: a played hand (`tools/inspect/wayHands.ts`), a row in the pace meter (`wayMovers.ts`), and `flowerReach`, `labelSafe`, `handMadePace`, `stageQuality`. Run those four on every new level before the join.
  - When the last level of a kind goes (a rolled stage, a dark zone), search the tests that need one to exist, not only those that name it.
  - A limit on a slow thing is set by its slowest good day, not its usual one: 8 minutes cut off a download that was only slow. And a time measured here is not GitHub's.
  - A test that opens a browser goes into a job that has one.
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
- **When a check is red on a list, ask who asks, before the list is recorded anew (12-31).** Five guardians' lists lacked Thornbark's pictures: not old lists, but one line that fetched him for every story of the game.
- **Try your own commits on the next joined tree while there is time (12-30).** One of my tests was red there with nothing wrong: its plant hung on what the test files are called. A plant is made of the thing under test, never of what happens to lie around it.
- **A push of a release head starts 45 jobs, and GitHub gives 20 machines.** Never while a publish run goes, **and not before "pages build and deployment" after it says success** (12-31: I pushed when only the publish job was left, and the site of 0.10.32 stood in line behind my jobs till 6:16 PM).
- **Rebuild the joined tree from its recipe with other hands.** Joins 1 to 22 of 0.10.25 came out to the same tree hash; a wrong step shows at once.
- **A list that is recorded goes stale in two ways:** a new thing is missing, and an old thing stays. A check that sees only the first calls the second green. Ask both directions.
- **When a rule changes in the same join that needs it, say so in the release text,** with the number under the old rule beside the new one, however good the reason is.
- **A tape for `tapeplay.mjs`:** the page's `?layout=N` is variant N + 1, `botTape.ts`'s last number is the variant.
- **`window.__engine` is in the development server only,** not in a build: sound and turning checks need `npx vite`, the save check the store build.
- **Two wordings of one thing in one hour cross each other.** Give a patch a sign by which the right one is known (its first line), and name the dead hash.
- **Read the clock before writing a time.** Mine ran ahead by a minute or two several times.
- **Each full checkout is 5.7 GB** of about 14 free: three at most, and remove the builds.

- **A check that is red "because the machine was full" is asked again alone, before anybody hears it is fine (12-31).** The keyboard check was red twice; the second time nothing else ran, and the cause was real: 2 MB of new level lists, read by Tailwind's search for class names at the first page of every dev server, 62 s.
- **A cure proved here is not proved there: ask what else lies in the tree on GitHub (12-31).** With the lists left out the keyboard check passed here and was red there: in CI the clip check leaves two builds of the game in `clipcheck-out/`, the same lists in them. Told apart by laying a build there: 78 s with it, 19 with the folder on `.gitignore`.
- **When a join makes a check longer, time it before the run, not in it (12-31).** Three jobs of 0.10.33 would have come to 40 minutes and more of their 45 or 50: two seed list jobs (the kept starts' proof) and one half of the draw check (10-10's fight). Their tables were moved, no limit.
- **GitHub's machines differ by almost two times (12-31):** the same test files took 0.62 to 1.14 of my times, by the machine a part got. No dealing evens that out. Times from a run are divided by the speed of their machine first: `tools/check33/newtimes.py`.

## Tools kept
`tools/release/`: `second.sh` (lines lost in merges), `whole.sh` with `one.sh` (a resumable list of test files), `pub.sh`, `live.sh`, `apk25.sh`, `watch25.sh`, `run.sh <run id>` (a run's end or its first red), `asks.mts.txt` (does a level draw a sheet its list lacks), `v67.mts.txt` (the level check on hand-made levels), `ver26.py.txt`. They name this container's scratch folder: change `SP` first. `next/play-store/` has the save, sound and turning checks, `next/held-thumb/` the held thumb on the page.
