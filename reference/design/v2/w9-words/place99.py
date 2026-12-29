# 9-9's words in their places (W8-PITCH-1, 12-29; the lead's yes; reference/design/v2/w9-words.md). Run it in the joining tree, from its root, in the SAME commit that puts LEVEL_99 into world9.ts:
# mapWord.test.ts allows a word on the map only for a level laid by hand. Every step asks for exactly one spot, and stops if it is not there.
def rd(p): return open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
def sub(p, a, b):
    s = rd(p); assert s.count(a) == 1, (p, a[:90], s.count(a)); wr(p, s.replace(a, b))
def line(p, begins, new):
    s = rd(p); assert s.count(begins) == 1, (p, begins, s.count(begins)); i = s.index(begins); wr(p, s[:i] + new + s[s.index('\n', i):])

P = 'src/game/stagePlan.ts'
line(P, "    S('gauntlet', \"The Drake's Hoard\"", "    // (9-9 is a direct level (direct/level99.ts): a thing in each hand, and he knocks; no fight, nothing is counted. Its words the lead's, 12-29)\n"
     "    { ...S('sprint', \"The Drake's Hoard\", 'Two hands, three things, and a door that wants all three.'), end: 'find the last\\u00a0door', untimed: true },")
s = rd(P); a = s.index('const W9_MAP'); e = s.index('\n', a); row = s[a:e]; assert '9: {' not in row and row.count(' };') == 1, row[-120:]
wr(P, s[:a] + row.replace(' };', ", 9: { word: 'Full hands', icon: 'key' } };") + s[e:])
line('src/game/pokeyJournal.ts', "  '9-9': ", "  '9-9': 'Put everything back where it goes. A table for two, and not one teacup. Then I knocked. Somebody large dropped some paper.',")
line('src/components/stageClue.ts', "  '9-9': ", "  '9-9': C('One Sock', 'One very large sock, folded. Somebody started to tidy, and gave up.'),")
print('9-9: goal line, start card, map word, journal, the card after it. By hand: its lines in the level (w9-words.md)')
