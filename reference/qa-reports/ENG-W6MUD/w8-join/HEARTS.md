# Which tests of World 8 count hearts, and can they go red?
12-25, about 4:20 PM ET. `RealPlay` keeps him from every hurt unless a test says otherwise. Saying `r.safe = false` late is **not enough**: his timer still stands at 1e9 from before, so clear it too (`r.p.invincibleTimer = 0`), or say it before he is placed. `p.health` does not exist; his hearts are `p.hp`. A fall takes its heart either way.

**Laid already. The plant: the engine itself hurts him in the middle of the run (`damagePlayer(1, x)`).**

| | Test | Before | Now |
|---|---|---|---|
| 8-7 | `directLevel87.test.ts`, no fall costs anything | **stayed green with the hurt planted** | mended, red with it, green without |
| 8-8 | `pretender.test.ts`, "costs no heart" | **stayed green**, and it asked `health`, which is not there | mended, red with it, green without |
| 8-6 | no test counts hearts: nobody in it can take one | | nothing to mend |
| 7-8, 7-9, 8-7, 8-8 | `endsSelfStar.test.ts` sets his hearts itself and asks for the stars | says what it means | nothing to mend |

**Not laid yet. Read in each builder's newest branch, NOT planted: that is theirs to do before they send.**

| | Leans on it? | Where |
|---|---|---|
| 8-1 | no test counts hearts | is there anything in it that hurts? Then one is missing |
| 8-2 | no | nobody is hurt in it |
| 8-3 | **yes** | `troopLevel.test.ts`: "a heart the first time, none the second". The first is really seen; the second proves nothing yet |
| 8-4 | no test counts hearts | is there anything in it that hurts? Then one is missing |
| 8-5 | **yes, seven files** | along, moth, mothLight, mothMeet, mothQuiet, mothThrow, oneMoth. What they say about FALLS holds (`moth.test.ts` sees one cost a heart); "unhurt" by anything else proves nothing yet |
| 8-9 | no | `woodVoice.test.ts` lets him be hurt; ask it for a planted one all the same |
| 8-10 | no | `monarch.test.ts` lets him be hurt, and sees him lose hearts |
