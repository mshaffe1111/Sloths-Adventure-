# ART-W5C report: World 5's painting day (12-22)
**State:** create 1's list is ready and pushed; no Hugging Face call made. Waiting for the lead's word that Matt is there to tap.
**Next step:** on that word, ONE create, then in it: `mkdir -p /sbx/home/w && cd /sbx/home/w && curl -fsSO <raw>/<commit>/reference/art/w5-day/c1/fetch.sh
&& sh fetch.sh <commit> && (nohup sh run.sh > run.log 2>&1 &)`.
Create line: `--name paint-w5c-1 --image ostris/aitoolkit:latest --flavor rtx-pro-6000 --timeout 90m --forward-hf-token` (no bucket).

## Create 1 (reference/art/w5-day/c1)
- (a) sleepy step 1B, unchanged from ART-W5SLEEPY's REPORT (21 takes, ~22 min REPORTED). Bar: line luminance 70 or more, dark band 0-1 px.
- (b) spec-feast.json, sized to ENG-W5C's and ENG-W5D's lists (sizes.json): 19 gens (53 takes), then 11 edits (27 takes). mkspec.py writes it.
- Made at the cut from painted pixels, $0: backMid and backLow (backTall cut shorter), the table's 84 and 56 heights and its ends, creamL/M/R,
  cubeB, bounceCushionSquash, jelly squashes, cookieCrack1 (one crack of Crack2's), the crumbs, the ribbon's bow/mid/tail, the cloth's
  top/face/hem, the beetle's second breath. All repeats are cut to join.
- Pokey's sniff (his LoRA at 0.3/0.2/0.1) and Dot's tug come from their own live frames and must match them exactly or are refused.

## Create 2 (reference/art/w5-day/c2): 5-4 to 5-9
- spec-web.json: 28 gens and 26 edits, 124 takes, ~55 min by estimate (32 s a megapixel painted, 62 s edited; create 1 will measure it).
- Order: tier 1 what he stands on or must read, tier 2 the butler, spider and sleeper, tier 3 dressing. Sizes: c2/sizes.json.
- Same runner, fetch and picks as create 1: `sh fetch.sh <commit>`, then `nohup sh run.sh > run.log 2>&1 &`.

## Money (cap $9, two creates)
| When (ET) | Job | Decided by | Cost | What it bought |
|---|---|---|---|---|
