# PREVIEW ONLY: the swim on the four levels (never the release line)
```
git checkout --detach 2416a9b8ca181472a03a0b77491ac20165bf2261
git merge --no-commit --no-ff 61565a8c937a20265c22355ce46e552b8076c632     # clashes in lay.ts and engine.ts only
git checkout 2416a9b8ca181472a03a0b77491ac20165bf2261 -- src/game/direct/lay.ts src/game/engine.ts
git show origin/t-eng-w5c:reference/qa-reports/ENG-W5C/preview-swim/swim-two-files.patch | git apply
git add -A src && git commit
```
The patch is those two files with both lanes' lines kept, against 2416a9b8c. Proved: following these steps gives the very tree that was checked.
