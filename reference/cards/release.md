# Release card (read this, `reference/methods/release.md` and your brief)

One release session per release (each level released when ready; more than one built at a time, Matt 12-14). You merge finished work, run the full set of checks once on the exact head that ships, and hand
the lead a candidate. You open no PR; the lead does, only on Matt's word. `reference/RULES.md` is the one page of rules.

## The job, in order
1. **Registration first (seconds):** `npx tsx tools/engine/registrycheck.ts` on the merged head. Any miss: stop and tell the lead
   before anything long runs.
2. **Merge by hash,** in the order the brief gives, never rebased. After each merge: `npx tsc --noEmit -p .`.
3. **Layout lists:** `npx tsx tools/engine/seedlist.ts <stage> --check` for every stage the batch touches. A list that moved is
   rebuilt ONCE, after every merge is in, never before.
4. **Version and "What's New"** in player words; send the lines to the lead and wait for his word.
5. **The full set** on the exact head, every check by name (`reference/methods/gates.md`; CI's list is
   `.github/workflows/gates.yml`), plus the Play Store list (`reference/PLAY-STORE-RULES.md` §6). Speed checks run alone.
   Runs over 20 minutes go in the background with the log in a .txt file ending `EXIT n`, never cut.
6. **A red check:** fix it at its root on the candidate if it is small and yours to fix; otherwise stop and tell the lead with
   the log. Never loosen, skip or re-pin.
7. **Report:** the check table (each check, its counts line, EXIT n), the head, the stills of what is new at phone size,
   upright and sideways. The lead plays the built page to the exit before Matt hears "ready".
