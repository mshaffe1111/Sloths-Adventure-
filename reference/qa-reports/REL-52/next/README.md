# For release 0.10.21 (12-23), kept here because REL-52 may push to this branch alone
- `version-0.10.21-on-b3ffceed2.patch`: package.json to 0.10.21 and What's New, the lead's eight lines (his yes, 12-23). Cut on the J9 candidate; `git am` it on the head that ships. For ENG-W5JOIN.
- `PR-0.10.21-DRAFT.md`: the pull request's text. Every [FILL] waits for the head that ships. No pull request is opened from it: only on Matt's word.
- `share-1-dry-b3ffceed2.tsv`: the dry run of share 1, 209 of 209 files, 208 green, artUse case 1 red (12:22 to 1:07 PM ET). The version patch: tsc clean, whatsNew.test.ts 4 of 4, playerText.test.ts 82 of 82.

**The pull request text of 0.10.21** is `PR-0.10.21-DRAFT.md`, whole but for four marks that wait for the last head: its hash, CI's result, what the head changes over `d9f4d8650`, and Matt's word on the eight pictures. `pr-fill.py` (its first lines say how) puts them in and writes `PR-0.10.21.md`; tried both ways, pictures out and pictures left in.
