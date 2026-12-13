# ENG-CAM39 numbers: the subject's drawn top vs the HUD band, his feet vs the view's foot (css px), base vs fix

Read off the real page (reference/qa-reports/ENG-CAM39/camshoot.mjs, log logs/shoot.txt), each still after 3 s standing on the ground. Toys: base ee47a6465, fix 35045c1b2. 3-9: base de2589f1e (t-direct-39), fix the scratch merge 9d3bc27f1 = de2589f1e + 35045c1b2 (never pushed). The subject's top: the cub's rim (its tell ring), the bat's roost frames. Pass: top >= band (under it) and he whole (head >= band, feet <= foot).

| place | shape | base: top / band | fix: top / band | base: head, feet / foot | fix: head, feet / foot | fix zoom | verdict |
|---|---|---|---|---|---|---|---|
| toy-bat-x820 | upright | 439 / 140 ok | 439 / 140 ok | 548, 640 / 844 | 548, 640 / 844 | 0.886 | PASS |
| toy-bat-x1000 | upright | 439 / 140 ok | 439 / 140 ok | 548, 640 / 844 | 548, 640 / 844 | 0.886 | PASS |
| toy-cub-x1300 | upright | 392 / 140 ok | 392 / 140 ok | 548, 640 / 844 | 548, 640 / 844 | 0.886 | PASS |
| toy-cub-x1420 | upright | 392 / 140 ok | 392 / 140 ok | 548, 640 / 844 | 548, 640 / 844 | 0.886 | PASS |
| toy-bat-x820 | sideways | 60 / 112 UNDER THE HUD | 118 / 112 ok | 149, 224 / 390 | 206, 281 / 390 | 0.722 | PASS |
| toy-bat-x1000 | sideways | 60 / 112 UNDER THE HUD | 118 / 112 ok | 149, 224 / 390 | 206, 281 / 390 | 0.722 | PASS |
| toy-cub-x1300 | sideways | 22 / 112 UNDER THE HUD | 118 / 112 ok | 149, 224 / 390 | 241, 314 / 390 | 0.704 | PASS |
| toy-cub-x1420 | sideways | 22 / 112 UNDER THE HUD | 118 / 112 ok | 149, 224 / 390 | 241, 314 / 390 | 0.704 | PASS |
| 39-bat-x3700 | upright | 351 / 140 ok | 351 / 140 ok | 459, 552 / 844 | 459, 552 / 844 | 0.886 | PASS |
| 39-cub-x14420 | upright | 304 / 140 ok | 304 / 140 ok | 459, 552 / 844 | 459, 552 / 844 | 0.886 | PASS |
| 39-cub-x14620 | upright | 304 / 140 ok | 304 / 140 ok | 459, 552 / 844 | 459, 552 / 844 | 0.886 | PASS |
| 39-bat-x3700 | sideways | 51 / 112 UNDER THE HUD | 118 / 112 ok | 139, 215 / 390 | 206, 281 / 390 | 0.722 | PASS |
| 39-cub-x14420 | sideways | 13 / 112 UNDER THE HUD | 118 / 112 ok | 139, 215 / 390 | 241, 314 / 390 | 0.704 | PASS |
| 39-cub-x14620 | sideways | 13 / 112 UNDER THE HUD | 118 / 112 ok | 139, 215 / 390 | 241, 314 / 390 | 0.704 | PASS |
