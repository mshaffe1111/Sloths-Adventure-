# ENG-WIND job 7: every NEW walk-under slot of the ruled band (SLOT.level 12), live builds

## How the list was made

- The band: the lead's ruling, 12-15 3:16 PM ET, from `seam-sheet.png`. A thin solid shelf (under WALL_H) at a floor's end counts when:
  - its top is more than STEP_WALK (14) over his feet;
  - its bottom is less than 12 px over his feet;
  - the held cases are levelCheck's (another floor within 12 of his feet's height past the joint, or a wall at the joint).
- The builds: every live stage, layouts 1-16 (the release lock's), both settings, built as the game builds them (slotcheck's build).
- Scans: `gates/newslots-base-db2960184.txt` (base) and `gates/newslots-head-151a38a1f.txt` (the WIP head). Script: `/tmp` scratch `newslots.mts`, copied in `gates/`.
- The "laid by" column was rebuilt on base db2960184: the gen2 section (template) the joint lies in, or the stage's own builder.

## Counts (CHECKED)

| stage | base db2960184 | WIP head 151a38a1f | laid by |
|---|---|---|---|
| 4-1 | 86 | 0 | protoStage closeGap. At the head: as many steps as the rise needs |
| 4-6 | 38 | 0 | protoStage closeGap, as 4-1 (the live seam, seed 1 x 900, is one of these) |
| 1-1 | 4 | 0 | gen2 w1-canopy-rungs-level, w1-high-walk, w1-high-walk-up, w1-last-step-up. At the head: gen2 fallJoints, which reads walkUnder, lifts them |
| 3-1 | 5 | 0 | gen2 w3-arrive-3-1 ×2, w3-still-dark-3-1 ×2, w3-two-roots. fallJoints, as 1-1 |
| 6-8 | 64 | 64 | protoStage plan 6-8 (buildStiltClimb): NOT FIXED |
| 8-3 | 52 | 52 | gen2 w8-perch-climb: NOT FIXED |
| 5-M | 36 | 36 | meecaStage.ts buildMeecaStage: NOT FIXED |
| ALL | 285 | 152 | |

- Also outside layouts 1-16: 1-1 Normal L126, gen2 w1-sunlit-log, a stair of planks rising 30-31 px.
  - `walkUnder.test.ts` "1-1's finale" is RED on it at the WIP head.

## Every slot (base db2960184; "at head" = whether the head scan still finds it)

| stage | setting | layout | joint x | way | shelf | floor y | bottom over his feet | laid by | at head 151a38a1f |
|---|---|---|---|---|---|---|---|---|---|
| 1-1 | normal | 4 | 26526 | left | 26090-26526 y746 h24 | 775 | 5 | gen2 w1-high-walk | gone |
| 1-1 | normal | 5 | 31802 | left | 31752-31802 y737 h24 | 766 | 5 | gen2 w1-last-step-up | gone |
| 1-1 | easy | 7 | 31834 | left | 31784-31834 y850 h24 | 882 | 8 | gen2 w1-canopy-rungs-level | gone |
| 1-1 | easy | 13 | 29068 | left | 28594-29068 y854 h24 | 886 | 8 | gen2 w1-high-walk-up | gone |
| 3-1 | normal | 12 | 786 | left | 630-786 y8254 h24 | 8286 | 8 | gen2 w3-arrive-3-1 | gone |
| 3-1 | normal | 13 | 502 | left | 322-502 y8012 h24 | 8047 | 11 | gen2 w3-two-roots | gone |
| 3-1 | easy | 13 | 578 | right | 578-1059 y1501 h24 | 1532 | 7 | gen2 w3-still-dark-3-1 | gone |
| 3-1 | easy | 13 | 598 | left | 418-598 y8021 h24 | 8056 | 11 | gen2 w3-still-dark-3-1 | gone |
| 3-1 | easy | 15 | 783 | left | 595-783 y2361 h24 | 2393 | 8 | gen2 w3-arrive-3-1 | gone |
| 4-1 | normal | 1 | 2421 | left | 2044-2421 y4569 h24 | 4604 | 11 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 1 | 890 | left | 491-890 y3937 h24 | 3969 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 2 | 1165 | right | 1165-1550 y6812 h24 | 6847 | 11 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 2 | 2850 | left | 2584-2850 y5857 h24 | 5892 | 11 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 2 | 2327 | left | 2016-2327 y5485 h24 | 5519 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 2 | 1139 | left | 768-1139 y3765 h24 | 3797 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 2 | 2003 | left | 1634-2003 y2266 h24 | 2293 | 3 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 3 | 2813 | right | 2813-3094 y4532 h24 | 4561 | 5 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 3 | 1608 | right | 1608-1992 y2805 h24 | 2837 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 3 | 2167 | right | 2167-2544 y1396 h24 | 1428 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 4 | 2790 | right | 2790-3042 y4090 h24 | 4121 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 5 | 2280 | left | 2028-2280 y5386 h24 | 5416 | 6 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 5 | 1288 | left | 914-1288 y3873 h24 | 3905 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 5 | 1540 | right | 1540-1952 y3081 h24 | 3108 | 3 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 5 | 1460 | left | 1079-1460 y2423 h24 | 2451 | 4 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 5 | 2005 | right | 2005-2395 y1667 h24 | 1698 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 6 | 2063 | left | 1783-2063 y4888 h24 | 4922 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 6 | 903 | left | 511-903 y3358 h24 | 3385 | 3 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 6 | 897 | left | 538-897 y2095 h24 | 2123 | 4 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 6 | 1129 | left | 741-1129 y738 h24 | 766 | 4 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 7 | 2283 | left | 1996-2283 y5494 h24 | 5527 | 9 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 7 | 2325 | left | 1936-2325 y4584 h24 | 4619 | 11 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 7 | 1192 | left | 814-1192 y3920 h24 | 3951 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 7 | 424 | right | 424-786 y3465 h24 | 3495 | 6 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 7 | 1347 | left | 963-1347 y2444 h24 | 2475 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 8 | 2336 | left | 2030-2336 y4722 h24 | 4752 | 6 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 9 | 1176 | right | 1176-1580 y6476 h24 | 6503 | 3 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 9 | 956 | left | 582-956 y3601 h24 | 3630 | 5 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 11 | 1165 | right | 1165-1570 y6038 h24 | 6071 | 9 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 13 | 1178 | right | 1178-1579 y7035 h24 | 7069 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 13 | 2062 | left | 1758-2062 y5616 h24 | 5650 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 14 | 1169 | right | 1169-1564 y6805 h24 | 6837 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 14 | 2850 | left | 2566-2850 y5853 h24 | 5881 | 4 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 14 | 2826 | right | 2826-3078 y4939 h24 | 4973 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 14 | 2508 | left | 2126-2508 y4590 h24 | 4624 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 14 | 842 | left | 441-842 y2049 h24 | 2079 | 6 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 14 | 1182 | right | 1182-1560 y1688 h24 | 1719 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 15 | 2850 | left | 2566-2850 y5443 h24 | 5472 | 5 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 15 | 2325 | left | 2067-2325 y5080 h24 | 5107 | 3 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 15 | 1865 | left | 1515-1865 y2089 h24 | 2124 | 11 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 16 | 2850 | left | 2559-2850 y5897 h24 | 5928 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 16 | 2559 | left | 2253-2559 y5863 h24 | 5897 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | normal | 16 | 867 | left | 497-867 y3970 h24 | 3998 | 4 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 1 | 2421 | left | 2044-2421 y4569 h24 | 4604 | 11 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 1 | 890 | left | 491-890 y3937 h24 | 3969 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 2 | 1165 | right | 1165-1550 y6812 h24 | 6847 | 11 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 2 | 2850 | left | 2584-2850 y5857 h24 | 5892 | 11 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 2 | 2327 | left | 2016-2327 y5485 h24 | 5519 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 2 | 1139 | left | 768-1139 y3765 h24 | 3797 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 2 | 2003 | left | 1634-2003 y2266 h24 | 2293 | 3 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 3 | 2813 | right | 2813-3094 y4532 h24 | 4561 | 5 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 3 | 1608 | right | 1608-1992 y2805 h24 | 2837 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 3 | 2167 | right | 2167-2544 y1396 h24 | 1428 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 4 | 2790 | right | 2790-3042 y4090 h24 | 4121 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 5 | 2280 | left | 2028-2280 y5386 h24 | 5416 | 6 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 5 | 1288 | left | 914-1288 y3873 h24 | 3905 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 5 | 1540 | right | 1540-1952 y3081 h24 | 3108 | 3 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 5 | 1460 | left | 1079-1460 y2423 h24 | 2451 | 4 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 5 | 2005 | right | 2005-2395 y1667 h24 | 1698 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 6 | 2063 | left | 1783-2063 y4888 h24 | 4922 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 6 | 903 | left | 511-903 y3358 h24 | 3385 | 3 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 6 | 897 | left | 538-897 y2095 h24 | 2123 | 4 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 6 | 1129 | left | 741-1129 y738 h24 | 766 | 4 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 7 | 2283 | left | 1996-2283 y5494 h24 | 5527 | 9 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 7 | 2325 | left | 1936-2325 y4584 h24 | 4619 | 11 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 7 | 1192 | left | 814-1192 y3920 h24 | 3951 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 7 | 424 | right | 424-786 y3465 h24 | 3495 | 6 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 7 | 1347 | left | 963-1347 y2444 h24 | 2475 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 8 | 2336 | left | 2030-2336 y4722 h24 | 4752 | 6 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 9 | 1176 | right | 1176-1580 y6476 h24 | 6503 | 3 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 9 | 956 | left | 582-956 y3601 h24 | 3630 | 5 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 11 | 1165 | right | 1165-1570 y6038 h24 | 6071 | 9 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 13 | 1178 | right | 1178-1579 y7035 h24 | 7069 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 13 | 2062 | left | 1758-2062 y5616 h24 | 5650 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 14 | 1169 | right | 1169-1564 y6805 h24 | 6837 | 8 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 14 | 2850 | left | 2566-2850 y5853 h24 | 5881 | 4 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 14 | 2826 | right | 2826-3078 y4939 h24 | 4973 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 14 | 2508 | left | 2126-2508 y4590 h24 | 4624 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 14 | 842 | left | 441-842 y2049 h24 | 2079 | 6 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 14 | 1182 | right | 1182-1560 y1688 h24 | 1719 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 15 | 2850 | left | 2566-2850 y5443 h24 | 5472 | 5 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 15 | 2325 | left | 2067-2325 y5080 h24 | 5107 | 3 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 15 | 1865 | left | 1515-1865 y2089 h24 | 2124 | 11 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 16 | 2850 | left | 2559-2850 y5897 h24 | 5928 | 7 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 16 | 2559 | left | 2253-2559 y5863 h24 | 5897 | 10 | protoStage closeGap (4-1) | gone |
| 4-1 | easy | 16 | 867 | left | 497-867 y3970 h24 | 3998 | 4 | protoStage closeGap (4-1) | gone |
| 4-6 | normal | 1 | 900 | left | 594-900 y8122 h24 | 8152 | 6 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 1 | 1429 | left | 1120-1429 y6787 h24 | 6814 | 3 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 2 | 2297 | left | 2014-2297 y7437 h24 | 7464 | 3 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 7 | 1475 | left | 1194-1475 y8726 h24 | 8761 | 11 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 7 | 1980 | right | 1980-2279 y7765 h24 | 7793 | 4 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 7 | 1983 | left | 1675-1983 y7079 h24 | 7109 | 6 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 9 | 742 | left | 452-742 y8759 h24 | 8789 | 6 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 9 | 1757 | right | 1757-2039 y8156 h24 | 8190 | 10 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 9 | 2535 | right | 2535-2827 y7824 h24 | 7851 | 3 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 10 | 1975 | left | 1711-1975 y6741 h24 | 6768 | 3 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 11 | 1230 | left | 916-1230 y8049 h24 | 8077 | 4 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 11 | 1709 | right | 1709-1977 y7358 h24 | 7393 | 11 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 12 | 1514 | left | 1236-1514 y9182 h24 | 9210 | 4 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 13 | 1142 | left | 839-1142 y6780 h24 | 6807 | 3 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 15 | 1287 | left | 1028-1287 y8291 h24 | 8321 | 6 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 15 | 2178 | right | 2178-2451 y7622 h24 | 7650 | 4 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 15 | 1601 | left | 1307-1601 y6958 h24 | 6988 | 6 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 16 | 1219 | left | 938-1219 y8235 h24 | 8266 | 7 | protoStage closeGap (4-6) | gone |
| 4-6 | normal | 16 | 938 | left | 673-938 y8201 h24 | 8235 | 10 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 1 | 900 | left | 594-900 y8122 h24 | 8152 | 6 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 1 | 1429 | left | 1120-1429 y6787 h24 | 6814 | 3 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 2 | 2297 | left | 2014-2297 y7437 h24 | 7464 | 3 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 7 | 1475 | left | 1194-1475 y8726 h24 | 8761 | 11 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 7 | 1980 | right | 1980-2279 y7765 h24 | 7793 | 4 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 7 | 1983 | left | 1675-1983 y7079 h24 | 7109 | 6 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 9 | 742 | left | 452-742 y8759 h24 | 8789 | 6 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 9 | 1757 | right | 1757-2039 y8156 h24 | 8190 | 10 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 9 | 2535 | right | 2535-2827 y7824 h24 | 7851 | 3 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 10 | 1975 | left | 1711-1975 y6741 h24 | 6768 | 3 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 11 | 1230 | left | 916-1230 y8049 h24 | 8077 | 4 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 11 | 1709 | right | 1709-1977 y7358 h24 | 7393 | 11 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 12 | 1514 | left | 1236-1514 y9182 h24 | 9210 | 4 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 13 | 1142 | left | 839-1142 y6780 h24 | 6807 | 3 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 15 | 1287 | left | 1028-1287 y8291 h24 | 8321 | 6 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 15 | 2178 | right | 2178-2451 y7622 h24 | 7650 | 4 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 15 | 1601 | left | 1307-1601 y6958 h24 | 6988 | 6 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 16 | 1219 | left | 938-1219 y8235 h24 | 8266 | 7 | protoStage closeGap (4-6) | gone |
| 4-6 | easy | 16 | 938 | left | 673-938 y8201 h24 | 8235 | 10 | protoStage closeGap (4-6) | gone |
| 5-M | normal | 1 | 11999 | right | 11999-12248 y397 h30 | 438 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 1 | 21403 | right | 21403-21661 y394 h30 | 435 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 1 | 27408 | right | 27408-27629 y394 h30 | 434 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 2 | 23090 | right | 23090-23408 y397 h30 | 438 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 4 | 14971 | right | 14971-15251 y395 h30 | 435 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 6 | 14790 | right | 14790-15074 y391 h30 | 432 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 6 | 26004 | right | 26004-26284 y398 h30 | 438 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 7 | 5559 | right | 5559-5781 y398 h30 | 439 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 7 | 7700 | right | 7700-8022 y389 h30 | 430 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 7 | 17890 | right | 17890-18147 y391 h30 | 432 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 8 | 1628 | right | 1628-1849 y397 h30 | 438 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 9 | 21746 | right | 21746-22013 y390 h30 | 430 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 10 | 20343 | right | 20343-20602 y398 h30 | 438 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 11 | 5500 | right | 5500-5732 y392 h30 | 432 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 11 | 26228 | right | 26228-26537 y394 h30 | 435 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 12 | 11514 | right | 11514-11750 y392 h30 | 432 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 14 | 9752 | right | 9752-9987 y391 h30 | 431 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | normal | 15 | 22194 | right | 22194-22487 y390 h30 | 430 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 1 | 11999 | right | 11999-12248 y397 h30 | 438 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 1 | 21403 | right | 21403-21661 y394 h30 | 435 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 1 | 27408 | right | 27408-27629 y394 h30 | 434 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 2 | 23090 | right | 23090-23408 y397 h30 | 438 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 4 | 14971 | right | 14971-15251 y395 h30 | 435 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 6 | 14790 | right | 14790-15074 y391 h30 | 432 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 6 | 26004 | right | 26004-26284 y398 h30 | 438 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 7 | 5559 | right | 5559-5781 y398 h30 | 439 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 7 | 7700 | right | 7700-8022 y389 h30 | 430 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 7 | 17890 | right | 17890-18147 y391 h30 | 432 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 8 | 1628 | right | 1628-1849 y397 h30 | 438 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 9 | 21746 | right | 21746-22013 y390 h30 | 430 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 10 | 20343 | right | 20343-20602 y398 h30 | 438 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 11 | 5500 | right | 5500-5732 y392 h30 | 432 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 11 | 26228 | right | 26228-26537 y394 h30 | 435 | 11 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 12 | 11514 | right | 11514-11750 y392 h30 | 432 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 14 | 9752 | right | 9752-9987 y391 h30 | 431 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 5-M | easy | 15 | 22194 | right | 22194-22487 y390 h30 | 430 | 10 | meecaStage.ts buildMeecaStage (Meeca's stage) | still a slot |
| 6-8 | normal | 1 | 575 | right | 575-1063 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 1 | 1317 | right | 1317-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 2 | 1442 | left | 872-1442 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 2 | 552 | left | 20-552 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 3 | 1163 | left | 668-1163 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 3 | 408 | left | 20-408 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 4 | 608 | right | 608-1083 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 4 | 1327 | right | 1327-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 5 | 547 | right | 547-1046 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 5 | 1310 | right | 1310-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 6 | 537 | right | 537-1040 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 6 | 1307 | right | 1307-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 7 | 519 | right | 519-1029 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 7 | 1302 | right | 1302-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 8 | 1470 | left | 900-1470 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 8 | 580 | left | 20-580 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 9 | 500 | right | 500-1018 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 9 | 1296 | right | 1296-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 10 | 1437 | left | 867-1437 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 10 | 547 | left | 20-547 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 11 | 588 | right | 588-1071 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 11 | 1321 | right | 1321-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 12 | 588 | right | 588-1071 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 12 | 1321 | right | 1321-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 13 | 1470 | left | 900-1470 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 13 | 580 | left | 20-580 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 14 | 608 | right | 608-1083 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 14 | 1327 | right | 1327-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 15 | 442 | right | 442-983 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 15 | 1280 | right | 1280-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 16 | 1398 | left | 828-1398 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | normal | 16 | 508 | left | 20-508 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 1 | 567 | right | 567-1058 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 1 | 1315 | right | 1315-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 2 | 1449 | left | 879-1449 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 2 | 559 | left | 20-559 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 3 | 473 | right | 473-1002 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 3 | 1289 | right | 1289-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 4 | 1470 | left | 900-1470 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 4 | 580 | left | 20-580 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 5 | 549 | right | 549-1047 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 5 | 1310 | right | 1310-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 6 | 525 | right | 525-1033 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 6 | 1303 | right | 1303-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 7 | 505 | right | 505-1021 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 7 | 1298 | right | 1298-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 8 | 481 | right | 481-1007 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 8 | 1291 | right | 1291-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 9 | 1411 | left | 841-1411 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 9 | 521 | left | 20-521 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 10 | 1396 | left | 826-1396 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 10 | 506 | left | 20-506 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 11 | 585 | right | 585-1069 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 11 | 1320 | right | 1320-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 12 | 252 | right | 252-822 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 12 | 1142 | right | 1142-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 13 | 1470 | left | 900-1470 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 13 | 580 | left | 20-580 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 14 | 607 | right | 607-1082 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 14 | 1326 | right | 1326-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 15 | 464 | right | 464-996 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 15 | 1286 | right | 1286-1700 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 16 | 1363 | left | 793-1363 y975 h24 | 1005 | 6 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 6-8 | easy | 16 | 473 | left | 20-473 y900 h24 | 935 | 11 | protoStage plan 6-8 (buildStiltClimb) | still a slot |
| 8-3 | easy | 2 | 11157 | left | 11073-11157 y490 h24 | 524 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 2 | 11438 | left | 11359-11438 y474 h24 | 504 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 2 | 17847 | left | 17771-17847 y501 h24 | 535 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 2 | 18131 | left | 18048-18131 y485 h24 | 515 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 2 | 23559 | left | 23482-23559 y473 h24 | 507 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 2 | 23828 | left | 23758-23828 y457 h24 | 487 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 2 | 28097 | right | 28097-28182 y473 h24 | 507 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 2 | 27821 | right | 27821-27902 y457 h24 | 487 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 2 | 31404 | left | 31319-31404 y521 h24 | 555 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 2 | 31688 | left | 31603-31688 y505 h24 | 535 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 3 | 11890 | left | 11810-11890 y507 h24 | 541 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 3 | 12171 | left | 12091-12171 y491 h24 | 521 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 3 | 18435 | left | 18363-18435 y504 h24 | 538 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 3 | 18697 | left | 18625-18697 y488 h24 | 518 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 3 | 22301 | left | 22224-22301 y504 h24 | 538 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 3 | 22578 | left | 22506-22578 y488 h24 | 518 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 3 | 29635 | right | 29635-29710 y474 h24 | 508 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 3 | 29352 | right | 29352-29430 y458 h24 | 488 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 3 | 32974 | left | 32890-32974 y487 h24 | 521 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 3 | 33249 | left | 33175-33249 y471 h24 | 501 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 12000 | right | 12000-12072 y546 h24 | 580 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 11713 | right | 11713-11797 y530 h24 | 560 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 18598 | right | 18598-18678 y477 h24 | 511 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 18329 | right | 18329-18405 y461 h24 | 491 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 25231 | right | 25231-25301 y467 h24 | 501 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 24948 | right | 24948-25033 y451 h24 | 481 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 27050 | left | 26975-27050 y467 h24 | 501 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 27328 | left | 27243-27328 y451 h24 | 481 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 30999 | left | 30926-30999 y518 h24 | 552 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 31288 | left | 31202-31288 y502 h24 | 532 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 35533 | right | 35533-35607 y472 h24 | 506 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 5 | 35262 | right | 35262-35334 y456 h24 | 486 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 7 | 16888 | left | 16812-16888 y477 h24 | 511 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 7 | 17165 | left | 17082-17165 y461 h24 | 491 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 7 | 20027 | right | 20027-20100 y477 h24 | 511 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 7 | 19756 | right | 19756-19830 y461 h24 | 491 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 7 | 25857 | right | 25857-25939 y521 h24 | 555 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 7 | 25588 | right | 25588-25665 y505 h24 | 535 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 7 | 31301 | right | 31301-31373 y465 h24 | 499 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 7 | 31032 | right | 31032-31105 y449 h24 | 479 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 7 | 35193 | right | 35193-35278 y465 h24 | 499 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 7 | 34910 | right | 34910-34990 y449 h24 | 479 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 12 | 14925 | right | 14925-14997 y472 h24 | 506 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 12 | 14637 | right | 14637-14719 y456 h24 | 486 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 12 | 17290 | left | 17215-17290 y472 h24 | 506 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 12 | 17571 | left | 17496-17571 y456 h24 | 486 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 12 | 24016 | left | 23937-24016 y472 h24 | 506 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 12 | 24281 | left | 24209-24281 y456 h24 | 486 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 12 | 28603 | right | 28603-28688 y472 h24 | 506 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 12 | 28337 | right | 28337-28409 y456 h24 | 486 | 6 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 12 | 32468 | right | 32468-32548 y504 h24 | 538 | 10 | gen2 w8-perch-climb | still a slot |
| 8-3 | easy | 12 | 32193 | right | 32193-32268 y488 h24 | 518 | 6 | gen2 w8-perch-climb | still a slot |
