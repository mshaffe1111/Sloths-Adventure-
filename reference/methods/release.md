# Method: shipping a release (live site + APK + both test links)

Matt, 2026-11-06, after 0.9.5: "Make sure that you note going forward how to do this." Written from 0.9.5 (PR #63 and its follow-up
#64). It replaces HANDOFF §7 (no rebase: candidates are merged; the PR goes through the GitHub MCP tools). Read it with reference/roles/CRITIC.md (the gate), reference/handoffs/release-clerk.md and methods/gates.md.

## The links: there are TWO test links. Know which is which
| Link | What it is | When it changes |
|---|---|---|
| https://mshaffe1111.github.io/Sloths-Adventure-/ | The LIVE game (gh-pages) | Only when a PR merges into main and the deploy succeeds |
| https://mshaffe1111.github.io/Sloths-Adventure-/?fresh=1#ctest | **The TESTERS' link** (the child tester and the others): the live site plus #ctest, with the recorder and survey | Same as the live site: testers see a new build ONLY after the merge |
| https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb | **Matt's own test link** (the Claude page), where he plays a candidate BEFORE the merge | When the lead publishes it with the Artifact tool |
| https://github.com/mshaffe1111/Sloths-Adventure-/releases | The APK, named "Sloths Adventure v<version> (<date>)", tag v<version>-<run> | Built by itself on every push to main |

- The testers' sheet ("Sloths control tests", Sessions tab) gets rows from the LIVE #ctest page. Plays on the Claude page (EnK5) did
  NOT arrive on 11-06, so treat EnK5 as not recording. Our cloud containers can't reach script.google.com, so a row can't be tested from
  here: a real phone on the live #ctest page is the proof.
- D28 (0.9.5): the lead believed the testers' link was EnK5. It isn't. Check this table before telling Matt where testers will play.

## Before the PR
0. **Every integration merge runs the CI tool line and tsc right after it lands (D92, 11-19 7:00 PM ET),** not only at the end: INT-13 ran
   the CI tool line only after the last merge, so a red made by two branches meeting (FIX-284's respawn aim turning ENG-25b's snap stones
   mid-bite) was found three merges late and bisected by hand. The CI tool line is about 3 minutes; the full slow set still runs once on the
   final head.
0b. **The release's own roadmap rows (the lead's miss 11-28, 0.10.5):** before writing the release packet the lead greps reference/ROADMAP.md
   for every row naming that release (its INT id, 'release N') and puts each in the packet as a numbered step. 0.10.5's packet left out
   R-165.574 (a test re-plant the roadmap had assigned as 'INT-R6 step 1'); the CI-only tail found it red 40 minutes later.
1. **Candidate branch** `release-<version>`: cut from origin/main, plus ONLY the named branches, MERGED in, never rebased. Never from
   ccr-0d59a91c-oy3imz or the lead branch (D40).
2. **Remove what doesn't ship** (new replaces old): the old builder, test-only pickers and toggles. Script it so each anchor is asserted
   (0.9.5: reference/qa-reports/0.9.5/old11-delete.py).
3. **Version and What's New**: bump package.json; add the top entry of src/game/whatsNew.ts in player words, approved by the lead. A test
   fails if they differ.
   **The lead checks before approving (the lead's miss 11-28, 0.10.5):** whatsNew.test's limits (3-8 lines, each 90 characters or fewer)
   and every claim against the code (0.10.5's draft said 'the big BOOM is one'; drum.ts plays BOOM on ONE and he hops on every beat).
4. **The full gate, on the EXACT head you will PR, every gate by name** (CLAUDE.md "Checks"; D42):
   - tsc;
   - the FULL test suite;
   - `BASE_PATH=/Sloths-Adventure-/ npx vite build` (the deploy's build: no asset over 4 MiB), then chunkcheck (it fails any other base);
   - npm run build:store;
   - artcheck;
   - knowncheck;
   - clipcheck;
   - drawcheck;
   - roadmapcheck;
   - funcheck;
   - lockall --check against main's recorded lock (only the intended stages change);
   - kbdcheck, buildcheck and `npx tsx tools/engine/seedlist.ts 1-1 --check` (CI runs all three: .github/workflows/gates.yml).
   **The deploy itself runs the full suite in 6 shards and publishes only if every shard is green**, so a red test anywhere means the live
   site doesn't update.
4b. **CI's own time limits (D99, 0.10.0):** for each gates.yml / deploy.yml job with timeout-minutes, name its expected time on a CI runner vs the limit (the seed-list shards: the sum of their lists' times); any job within 20% of its limit is raised or split BEFORE the PR. 0.10.0 passed every gate and still did not publish (seed-list shard 1 hit 25 min). **Sum the seed-list shards per LIST, by the CANDIDATE's own shard plan (D124, 0.10.2):** `npx tsx tools/engine/registrycheck.ts --lists --shard k/n` on the candidate names each shard's lines, each `id` (a whole list) or `id p/k` (part p of k of a slow list, ENG-SPLIT31), and `--shards --print` gives every shard's lines and measured minutes at once; take each list's time from the last deploy's seedlists logs (the '== <id>' lines' timestamps) and add them per shard. Never carry a shard's job time over from the last release: a new list reshuffles the shards (0.10.2: 2-3 moved 2-5 into shard 4 beside 1-6, 19.5 min -> about 27).
4c. **The CI tool line runs in the FIRST wave of tails on the candidate (0.10.5 retro, 11-28):** gates.yml's 'rolled' job (CI=1
   FORCE_COLOR=1, pipefail) is the gate the release PR waited on last: it found R-165.574 forty minutes after the candidate froze. Start it
   beside the shards, never after them. A landing whose change feeds the bot tools (dark.ts, firsttimer.ts, castBots) runs it too.
5. **NO PR UNTIL EVERY GATE IS GREEN (D29, 0.9.5).** The lead opened PR #63 while the suite was still running. Matt merged at once, and
   one stale test (pitPocket.test pinned to an old Roll B seed) failed the deploy. It took a second PR (#64) to get the site live.
6. **After ANY proven-seed-list rebuild**, run every test that pins a roll or a seed, BEFORE the PR:
   `npx tsx --test $(grep -rlE "setPick11|roll11Seed|provenSeedFor|firstTimer\(|castRun\(|RealPlay" src tools --include=*.test.ts)` (widened
   11-27, CI #98: a test that pins a roll through firstTimer(stage, variant) was missed by the narrow grep). A test may require properties of a pinned
   roll (counts, kinds), never its exact x positions, because the pins move when the list is rebuilt.
6b. **A NEW gate is run the way CI runs it before the PR** (D31, #65): `CI=1 FORCE_COLOR=1 node tools/perf/<gate>.mjs`. CI turns colour on,
   so a gate that reads tool output must strip colour codes (kbdcheck matched a raw "Local:" and failed the deploy; #66 fixed it).
7. **A gate that fails and is accepted** (0.9.5: funcheck) is named in the PR body with its numbers, the reason, and Matt's acceptance.
   Never lower or re-record a known list to pass (Law 5).
8. **Matt plays the candidate first**: rebuild EnK5 from the candidate (below), put the link in the FIRST line, and call Artifact open.

## The PR
- Use the GitHub MCP tool create_pull_request: base `main`, head `release-<version>`, **draft: false** (Matt can't merge a draft).
  The cloud environment's rules allow `gh` only for search; use the MCP tools.
- The body has: what changed in plain words; what's merged in; the gate table (every gate, PASS or FAIL); the PLAY-STORE §6 table (all
  8 items, each with proof or "not checked, and why"); rough spots named; and what to check after the merge.
- Check the PR page shows `mergeable_state: clean`, then give Matt the link. **Matt merges. The lead never merges.**
- Once the PR is open, nobody pushes to its branch again. Notes go on a separate `-notes` branch. If a change is truly needed
  before Matt merges, read the PR's state first (pull_request_read get; he may already have merged), add a new commit, never amend
  or force-push, and tell him. After a merge, changes go on a new branch from main with their own PR (D33, PR #67).

## After the merge (check every one; the deploy takes about 7-15 minutes)
1. Use the GitHub MCP actions_list tool, method list_workflow_runs, on the merge commit. Three runs must pass (the gates are jobs inside the publish run, not a run of their own):
   - **"Publish game to the gh-pages branch"** (deploy.yml: tests in 6 shards, plus gates.yml, then publish);
   - **"pages build and deployment"** (starts after the publish);
   - **"Build Sloths Adventure Android APK"**.
2. **The APK workflow does NOT wait for the tests.** On 0.9.5 the APK v0.9.5-32 was published while the site's deploy FAILED. So "the APK is
   on Releases" doesn't mean "the site is live". Check both.
3. If the publish fails: get_job_logs with failed_only finds the failing test. Fix it in a small follow-up PR from main, with only the fix.
   The live site stays on the old version until then (safe).
4. Check the live title shows the new version, and that the testers' #ctest link opens the new build. Have Matt tap Refresh on his
   phone, because a PWA keeps the cached copy until the next reload.
5. Rebuild EnK5 from main's merge commit, so Matt's test link and the live site are the same build.
6. Give Matt: the live link, the testers' link, and the Releases entry link. Then tick Matt's handoff doc (the Claude Docs doc https://claude.ai/artifact/Y664eSHsuhSWhwQAq52pVa: its "Where we are today" section gets the new live version and one line for the release, and its next step; R-165.395), update STATUS and ROADMAP
   (done items name the PR), log any defect here and in CONTINUOUS-IMPROVEMENT, and run the 15-minute retro.
7. **Never push a v* tag by hand.** build-apk.yml names the release from package.json itself, and a tag makes a duplicate release.
8. **Every live line takes main the same day (CI #121, 12-01).** List the live lines (`git branch -r --list 'origin/t-eng-*' 'origin/t-kit-*'`
   with a commit in the last 7 days); for each, `git merge-base --is-ancestor origin/main <line>` must pass. Any that fails gets ONE engine
   box that merges origin/main into it by hash (every shipped seed list and the lock unchanged vs main, the line's own tests as before)
   BEFORE anything new lands on it. A test link is never built from a line that does not hold main's last release (build.py refuses it).

## Rebuilding Matt's test link (EnK5)
- Work in a worktree of the commit, with `npm install --legacy-peer-deps`, then `python3 tools/testlink/build.py "<note>"`.
- The artifact holds at most 511 files, so every publish must remove stale files: list the artifact's files (Artifact list, scope
  "files"), then map each new dist file to its path and each published file missing from dist to null. On 0.9.5 the lead's
  scratchpad/mkmap.py did this from a saved list of published names (15 nulls, 10 adds, 491 files).
- Before sending the link: serve dist locally (`python3 -m http.server`), open #ctest in Playwright, start a run upright and sideways,
  and check there are no page errors. A Playwright route on script.google.com proved the recorder sends a row every 20 s.

## Added 11-07 from the release clerk's handoff (reference/handoffs/release-clerk.md §2-4; the PM adopted all ten)
- Record main's lock first and self-check it; always pass `--intended` on the candidate.
- **Trial-merge as soon as the branches exist** (scratch worktree: tsc, the shards, the lock). On 0.9.5 it gave 3 hours' warning.
- Run the gate in a detached worktree at the candidate SHA, never in a working tree.
- Re-run a timing test alone before calling it red.
- Report main JS against 4,194,304 B every release; under 50 KB headroom, apply reference/qa-reports/0.9.5/lazy-seeds.py.
- roadmapcheck needs `git fetch --unshallow` and every branch fetched.
- **Once a PR is open, a red gate goes to the PM by send_message at once** (0.9.5: red at 6:33 PM, merged 6:34).
- Count new `todo:` markers against main (`git grep -n "todo:" <ref> -- 'src/*.test.ts'`); a new one is an expected-fail (Law 5).
  The Critic builds this into a gate.
- funknown.json joins knowncheck's LISTS.
- PR body template: reference/qa-reports/0.9.5/PR-BODY.md.

## Added 11-11 from the story keeper (session_019iachLiuwNTAZUBSJWUmR3; what the steps above miss)
- **Player text is the story keeper's gate, before the PR:** send it the whatsNew entry and every player string changed from main.
  (0.9.6: it caught the coach saying "tap again" for a double while Dot said "hold": R-165.57 landed in the candidate.)
- **Live check without a real tester session:** curl the live index; its main JS hash must equal the candidate's dist and the title must
  show the new version. Then open `?fresh=1#ctest` in Playwright with script.google.com ROUTED and BLOCKED, so no row reaches the
  testers' sheet; start a run upright and sideways; no page errors.
- **After the release:** send the story keeper the release notes; tick Matt's handoff doc; done items name the PR; the 15-minute retro.
