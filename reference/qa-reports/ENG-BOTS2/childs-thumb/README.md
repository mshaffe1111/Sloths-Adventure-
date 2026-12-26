# World 8 by a child's thumb (ENG-BOTS2, Sat 12-26)

The lead's order: "A test hand lifts, and does what it was taught." One thumb (`raw/childThumb.ts`) sits between any level's own hand and the glass and does five things that no hand of ours did: what he was **taught**, wherever it looks alike; READ-1's **second flick**; the thumb **left lying**; **the same again** after a miss; **lifting off to look**.

*(State of 2:35 PM: 8-1 on 0156060e5 and 8-2 on 56ea09fc7 are cured, see their pages. 8-3 has its own row below.)*

| level | what he was taught, done everywhere after | second flick | the rest | to cure |
|---|---|---|---|---|
| **8-1** | four leaves never shake for who stays on them; on Easy the low way at tree 15 costs him 5 of 33 | costs nothing | plain why | **yes** (ENG-W5T) |
| **8-2** | the first two flowers drop him into the mist for letting go again: 4 tries, every play | on Easy it throws him off a flower, 1.3 tries a play | fine | **yes, both** (DIRECT-65) |
| **8-3** | who holds wide is given up in the air before the bough he flies to, at five places: worse than not leaning | throws him into the dark in the quick climb: 1.4 tries a play | costs nothing | **yes, both** (ENG-W5E; `8-3-given-up-too-soon.patch`) |
| **8-5** | (teaches only when to push off) | cured, holds | she does not wait for who looks: 1.6 s at the least, Easy as Normal | no; a question |
| **8-6** | falling long everywhere is no worse | cannot fall there | plain why | no |
| **8-7** | hanging on costs time, drops nobody | Easy, gap 3 only: 0.1 a play | fine | small |
| **8-8** | (says nothing in words) | costs time on an animal | costs time | no |
| **8-9** | whole level on 346dea2b0: 3:35 for a child; calling against the trunk leaves her out of reach | counted from the wrong moment, costs little | he hangs on | **yes, the trunk** (ENG-W89) |
| **9-1** | pulls at every landing: under the low roof he burns his stick and is put back before the wall (Normal) | leaves 2 sticks in the wide field, and is still quicker | a pull just after the bounce is not heard: the late thumb does not get out sideways | **yes, both** (ENG-W6LEAF; two patches) |

8-4 and 8-10 were not asked for. Nobody is stuck for good anywhere.

**Taken back on the same day:** the finds "second flick" in 8-6, 8-1 (a small one) and most of 8-7. I had timed it from the catch instead of from the first flick, as READ-1 measured it. A hand that is not checked against the measurement it is made from proves nothing.

**What is only a guess:** how long a child looks, leaves the thumb lying, waits for a leaf; and whether children do these things as often as I had them do it. No person has played these with me watching.

To run one: copy `childThumb.ts` (and `childInside.ts` for 8-7 and 8-8) and the level's `childNN.ts` from `raw/` into `tools/inspect/`, then `npx tsx tools/inspect/childNN.ts --runs 24`.
