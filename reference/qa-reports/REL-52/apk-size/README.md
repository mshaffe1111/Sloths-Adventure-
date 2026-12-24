# Making the Android app smaller: what is possible (measured 12-24, nothing built)

Release 0.10.22: 206 MB. Pictures 133 MB (892 files), music 56 MB (113 tunes, 100 minutes), voices and effects 6 MB, the program about 11 MB before packing. The app barely packs them: they are compressed already.
World 7 frees nothing (195 MiB of game files after it, 193 before). Every picture and every tune was re-encoded once to weigh it; no file of the game was changed.

| What | Saves | The app then | What the eye or ear would lose |
|---|---|---|---|
| A. Pictures, same format (WebP), a little stronger (82) | 18 MB | 188 MB | nothing one sees on a phone |
| B. Pictures, same format, stronger (75) | 33 MB | 173 MB | soft edges on the big animals when they stand still, if one looks for it |
| C. Pictures in the newer format AVIF, high (65) | 38 MB | 168 MB | about as close as B or closer; the animals a little under A |
| D. Pictures in AVIF, strong (50), animals and Pokey as in C | 58 MB | 148 MB | backdrops, pieces and story pictures about as close as B |
| E. Music at 56 instead of 87 kb/s | 11 MB | 195 MB | nothing on a phone's speaker; hardly anything on headphones |
| F. Music at 48 kb/s | 17 MB | 189 MB | a duller shimmer of strings and cymbals on headphones |

**Together:** A and E 177 MB. B and E 162 MB. C and E 157 MB. **D and F 131 MB: the only road well under 150.**

**My advice:** A and E first: no risk, 29 MB. D only after one test on a slow phone. AVIF takes longer to unpack as a level opens (not measured), and a phone whose Android browser part is older than 2020 would show no pictures at all; the website on an iPhone needs iOS 16.4.
**Before anybody does it:** encode from the painters' originals, not from the shipped files as here (it looks better at the same size), and look at the ten biggest animals side by side.
**What does not help:** leaving worlds out and loading them later (the store build loads nothing from the web, by our own rule), and the program itself (it packs to a few MB).

**Google Play's limit** is 500 MB for the app today, not the 200 our notes named; over 200 MB a player on mobile data only gets a notice ([Play Console Help](https://support.google.com/googleplay/android-developer/answer/9859372?hl=en), read through a search on 12-24, not on the page itself).

How it was measured: rec.py (samples and closeness), all.py (every file), all.txt (the numbers). Closeness against the shipped picture, 38 samples for WebP, about 20 for AVIF; "what the eye would lose" is my reading of those numbers, nobody has looked at pictures side by side yet.
