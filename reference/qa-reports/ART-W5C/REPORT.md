# ART-W5C report: World 5's painting day (12-22)
**State:** both creates are ready, dry-run and pushed; no Hugging Face call made. Waiting for the lead's word that Matt is there to tap.
**Next step:** on that word, create 1 with the exact arguments in reference/art/w5-day/caps.json ("c1"), then in it, with this branch's tip:
`mkdir -p /sbx/home/w && cd /sbx/home/w && curl -fsSO <raw>/<commit>/reference/art/w5-day/c1/fetch.sh && sh fetch.sh <commit>`, then
`nohup sh run.sh <minutes the sandbox has already run> > run.log 2>&1 &`. Look at test.jpg (butler, spider, sniff), tell the lead, and
create 2 the same way ("c2", w5-day/c2) only on his next word. No bucket; bring files back by cat with md5 (peek.py, gamesheet.py, grab.py). The limit
ends each sandbox: never terminate one.

## Create 1 (w5-day/c1), 85 min
- Three test edits, sleepy step 1B (21 takes; bar: line luminance 70 or more, dark band 0-1 px), then spec-feast.json: 61 paintings and 27 edits (list closed 10:37 AM) for 5-2,
  5-3 and 5-1's broad stump, at the lanes' sizes (sizes.json). picks.txt feeds the chair's and the cookie's poses.
- Made at the cut, $0: backMid and backLow, the table's lower heights and ends, cream and ribbon pieces, cubeB, squashes, cookieCrack1, crumbs, the
  cloth's top/face/hem, the beetle's second breath.
- Pokey's sniff and Dot's tug come from their own live frames and must match them exactly or are refused.

## Create 2 (w5-day/c2, c3, swim), 110 min
- Opens with a test: one HALL strip through the painter, the join and the full-size pass. It stops and says TEST_FAILED if any of them fails.
- spec-web.json: 5-4 to 5-9's pieces and the candles; Pokey's back-float first among the edits.
- spec-strips.json: HALL and CANDLES, 16 first takes, two skies; picks2.txt names the picks. CANDLES' mid and near stand on green.
- spec-swim.json: leap, shake, glide, dive, kick. ENG-SWIM's surf (the stroke cycle) is already painted and stays.
- Running long it drops, in order: swim strokes, CANDLES near, CANDLES mid. Never HALL or the back-float.

## Checked and not
- CHECKED: caps.py (85 + 110 min = $8.94 at most); both run scripts end to end with stand-ins for the GPU parts, the forced test failure, a late start.
- NOT TESTED until the first tap: gen2.py, strips.py's real painter and striphdgpu.py in this machine image.

## Money (cap $9, two creates)
| When (ET) | Job | Decided by | Cost | What it bought |
|---|---|---|---|---|
