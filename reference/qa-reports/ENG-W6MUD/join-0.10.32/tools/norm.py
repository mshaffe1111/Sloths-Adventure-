# the lines every guardian's join rewrites, written whole for the worlds joined so far: norm.py 2,3,4,9  (7 and 8 were there before; 10 is the General's fight)
import re,sys
J=sorted(set(map(int,sys.argv[1].split(',')))|{7,8}); NAME={1:'the Snake King',2:'Crocus Rex',3:'the Prowler',4:'the Sky Sovereign',5:'the Queen',6:'the Reaver',7:'the Golem',8:'the Monarch',9:'the Drake'}
ORD=dict(zip(range(1,11),'first second third fourth fifth sixth seventh eighth ninth tenth'.split())); FOUGHT=[w for w in range(1,11) if w not in J]
AND=lambda l:', '.join(l[:-1])+' and '+l[-1]; T={2:'level210.test.ts',7:'golemFight.test.ts',8:'level810.test.ts'}; tst=[T.get(w,f'level{w}10.test.ts') for w in J]
def sub(f,rx,new,n=1):
    s=open(f).read(); s2,k=re.subn(rx,lambda m:new,s,flags=re.S); print(('ok ' if k==n else f'LOOK ({k}) ')+f.split('/')[-1]+': '+rx[:50]); open(f,'w').write(s2)
ids=lambda ws:[f"'{w}-10'" for w in ws]
sub('src/game/bossAI.test.ts',r'/\*\* the worlds whose guardian is fought:[^\n]*\*/','/** the worlds whose guardian is fought: every one but the '+AND([ORD[w] for w in J]).replace(', ',', the ').replace(' and ',' and the ')+', whom nobody strikes (their own tests: '+', '.join(tst)+') */')
sub('src/game/bossAI.test.ts',r'const FOUGHT = \[[^\]]*\]',f'const FOUGHT = {FOUGHT}')
sub('src/game/bossArt.ts',r'/\*\* the bosses that have a painted version[^\n]*','/** the bosses that have a painted version (none for '+AND([str(w) for w in J])+': nobody fights '+AND([NAME[w] for w in J])+'; each has a small picture of its own) */')
sub('src/game/bossArt.ts',r'(/\*\* the guardians a story card shows after their level as they are, not dizzy[^\n]*\nexport const NOT_DIZZY[^\n]*\n\n?)+','/** the guardians a story card shows after their level as they are, not dizzy: nobody beats these (`beaten` is how each is after it), and the General\'s fall is no joke */\nexport const NOT_DIZZY: ReadonlySet<number> = new Set('+str(sorted([w for w in J if w in (1,2,3,4,5,9)]+[10]))+');\n\n')
sub('src/game/bossDefs.ts',r'  // \(none for [^\n]*','  // (none for '+AND([str(w) for w in J])+': nobody strikes '+AND([NAME[w] for w in J])+', their levels are direct/level<world>10.ts)')
sub('src/game/bossEasyBar.test.ts',r'// \(not [^\n]*\nfor \(const id of \[[^\]]*\]',"// (not "+AND([f'{w}-10' for w in J])+": nobody is struck in them, and they have no bar: "+', '.join(tst)+")\nfor (const id of ["+', '.join(ids(FOUGHT))+"]")
sub('src/game/bossFxUse.test.ts',r"asks for both sheets; [^\n]*?, whose guardian is a painting",'asks for both sheets; '+AND(sorted([f'{w}-10' for w in J]+['4-3','6-2'],key=lambda x:list(map(int,x.split('-')))))+', whose guardian is a painting')
sub('src/game/bossFxUse.test.ts',r"lair = l\.objectiveType === 'boss_lair'( && l\.id !== '[\d-]+')+","lair = l.objectiveType === 'boss_lair'"+''.join(f" && l.id !== {i}" for i in ids(J)))
sub('src/game/bossOverPad.test.ts',r'const /\*\* \(the arenas;[^\n]*?\*/ BOSSES = ([^;]*?)\.filter\(\(id\) => [^\n]*?\), SIZES','const /** (the arenas; '+AND([f'{w}-10' for w in J])+' are no arenas and clear the buttons by their own sums: '+', '.join(tst)+") */ BOSSES = Array.from({ length: 10 }, (_, k) => `${k + 1}-10`).filter((id) => "+' && '.join(f"id !== {i}" for i in ids(J))+'), SIZES')
sub('src/game/drawCountsLair.test.ts',r'const LAIRS = \[[^\]]*\]','const LAIRS = ['+', '.join(ids(FOUGHT))+']')
sub('src/game/giantBoss.test.ts',r'const giants = \[[^\]]*\]',f'const giants = {FOUGHT}')
sub('src/game/level710.test.ts',r'// \(every guardian who[^\n]*',"// (every guardian who is fought says what it said, and has no card; the others' own words: "+', '.join(f'level{w}10.test.ts' for w in J if w!=7)+')')
sub('src/game/level710.test.ts',r"k\.objectiveType === 'boss_lair' && [^{]*?\)\) \{ assert\.match","k.objectiveType === 'boss_lair' && !"+str(J)+".includes(k.worldIndex))) { assert.match")
g=" && !L.beats.some((b) => b.guardian) /* (his last round does: pieces/guardianPiece.ts ends) */"; f='src/game/direct/lay.ts'; s=open(f).read(); n=s.count(g)
while s.count(g)>1: i=s.index(g); s=s[:i]+s[i+len(g):]
open(f,'w').write(s); print('lay: guardian ends',n,'->',s.count(g))
import os
f='src/game/bossFxUse.test.ts'; s=open(f).read(); s=re.sub(r"(?:, (?:'[\w.]+')?: 'boss')+(?=,\n  'scenery)",lambda m:m.group(0).replace(", : 'boss'",''),s)
i=s.index("const COVERED"); j=s.index('};',i); c=s[i:j]
for n in re.findall(r"'([\w./]+\.ts)': '",c):
    if not os.path.exists('src/game/'+n): c=re.sub(r"(, )?'"+re.escape(n)+r"': '[^']*'",'',c); print('COVERED: gone',n)
open(f,'w').write(s[:i]+c+s[j:])
# what Dot says the first time in an old fight, and that a body hurts nobody in a wind-up: asked of an old fight that still stands; when none is left guardianAll.test.ts alone holds it
f='src/game/bossTells.test.ts'; s=open(f).read(); old=[w for w in (4,5,2,6,10) if w in FOUGHT]
if old: s=re.sub(r'test\("[\d-]+ on a fresh phone',f'test("{old[0]}-10 on a fresh phone',s); i=s.index('on a fresh phone'); j=s.index('\n});\n',i); s=s[:i]+re.sub(r"(?:'\d+-10')+",f"'{old[0]}-10'",s[i:j])+s[j:]; print('bossTells: asked of',old[0])
bodies=[w for w in (2,4,5) if w in FOUGHT]; k=s.find(': the body never hurts by touch while the boss winds up')
if k>0 and bodies: h=s.rindex('test("',0,k); s=s[:h]+'test("'+' and '.join(f'{w}-10' for w in bodies)+s[k:]; k=s.index("for (const id of [",h); s=s[:k]+'for (const id of ['+', '.join(ids(bodies))+s[s.index(']',k):]; print('bossTells: bodies of',bodies)
elif k>0: h=s.rindex('test("',0,k); s=s[:h]+s[s.index('\n});\n',h)+5:].lstrip('\n'); print('bossTells: no old body left to ask: guardianAll.test.ts holds it for each new one')
open(f,'w').write(s)

f='src/game/bossFxUse.test.ts'; s=open(f).read(); a="  assert.ok(found.length >= 8, found.join(' '));"
if a in s: s=s.replace(a,"  assert.deepEqual([...found].sort(), Object.keys(COVERED).sort(), 'every file on the list still draws a piece, and no other does');"); print('bossFxUse: the count is now the list itself')
open(f,'w').write(s)
f='src/game/bossOverPad.test.ts'; s=open(f).read(); i=s.index("test('the view never snaps: not as he comes into the arena"); j=s.index('for (const id of [',i); k=s.index(']',j); s=s[:j]+'for (const id of ['+', '.join(ids([w for w in FOUGHT if w!=10][:4]))+s[k:]; open(f,'w').write(s)
# the creature book's test (0.10.31) sorts every row of a stage's data; the builders' base did not have it yet
f='src/game/journalCast.test.ts'; s=open(f).read(); a="monarch: 'the Monarch, World 8 (a guardian)',"; assert a in s
if 'guardian:' not in s: s=s.replace(a,a+" guardian: 'the guardians on the shared base, guardian.ts (each has a card of his own)',"); print('journalCast: guardian')
if 2 in J and 'ferry:' not in s: s=s.replace(a,a+" ferry: 'Crocus Rex, World 2 (a guardian)',"); print('journalCast: ferry')
open(f,'w').write(s)
if 1 not in FOUGHT:
    def drop(f,start):
        s=open(f).read(); i=s.find(start)
        if i<0: return
        j=s.index('\n});\n',i)+5; s=s[:i]+s[j:].lstrip('\n'); open(f,'w').write(s); print('out:',f.split('/')[-1],start[:60])
    drop('src/game/bossTells.test.ts',"test('1-10: Pokey standing against him"); drop('src/game/modeKeptByRun.test.ts','test("(a) a guardian fight begun on Easy')

# the lairs: the file as it stood before this join, without whoever's lair file is gone
import subprocess
f='src/game/lairArt.ts'; h=subprocess.check_output(['git','show','HEAD:'+f],text=True)
for K in re.findall(r"'(\w+)'",re.search(r'export type LairKind = ([^;]*);',h)[1]):
    n='lair'+K.capitalize()
    if os.path.exists(f'src/game/{n}.ts') or f"./{n}.ts" not in h: continue
    h='\n'.join(l for l in h.split('\n') if not (l.startswith('import ') and f'./{n}' in l) and not re.match(rf"  (else )?if \(kind === '{K}'\) ",l))
    h=re.sub(rf"'{K}' \| | \| '{K}'",'',h); h=re.sub(rf"kind === '{K}' \|\| | \|\| kind === '{K}'",'',h); print('lairArt: out',K)
i=h.index('export function drawLairObjects'); k=h.index('\n',i)+1; h=h[:k]+re.sub(r'^  else if','  if',h[k:],count=1); open(f,'w').write(h)

# the tables with a row for each boss who is fought: HEAD's own table, without the rows of who is in now
import subprocess
def table(f,mark,end):
    s=open(f).read(); h=subprocess.check_output(['git','show','HEAD:'+f],text=True)
    if mark not in h or mark not in s: print('LOOK no table',f,mark); return
    i=h.index(mark); hb=h[i:h.index(end,i)]; i2=s.index(mark); sb=s[i2:s.index(end,i2)]
    out='\n'.join(l for l in hb.split('\n') if not (re.match(r'  (\d+): ',l) and int(re.match(r'  (\d+): ',l)[1]) in J) and not l.startswith('  // (none for'))
    note=[l for l in sb.split('\n') if l.startswith('  // (none for')]; out=out.rstrip('\n')+('\n'+note[0] if note else '')+'\n'
    if s[i2:i2+len(sb)].strip()!=out.strip(): open(f,'w').write(s[:i2]+out+s[i2+len(sb):].lstrip('\n')); print('table anew:',f.split('/')[-1],mark[:34])
table('src/game/bossDefs.ts','export const BOSS_DEFS: Record<number, BossDef> = {','};')
table('src/game/bossArt.ts','const CARD_POSES: Record<number, [string, string, string]> = {','};')
f='src/game/bossArt.ts'; s=open(f).read(); h=subprocess.check_output(['git','show','HEAD:'+f],text=True); m=re.search(r'const PAINTED: Record<number, PaintedBoss> = \{([^}]*)\}',h); keep=[x.strip() for x in m[1].split(',') if int(x.split(':')[0]) not in J]
s=re.sub(r'const PAINTED: Record<number, PaintedBoss> = \{[^}]*\}','const PAINTED: Record<number, PaintedBoss> = { '+', '.join(keep)+' }',s); open(f,'w').write(s)
s=open(f).read(); L=s.split('\n'); at=[i for i,l in enumerate(L) if l.startswith('export const NOT_DIZZY')]
for i in reversed(at[1:]):
    del L[i-1 if L[i-1].startswith('/**') else i:i+1]; print('NOT_DIZZY stood twice')
L=[re.sub(r'new Set\(\[[^\]]*\]\)','new Set(['+', '.join(str(w) for w in sorted({w for w in J if w not in (7,8)}|{10,5}))+'])',l) if l.startswith('export const NOT_DIZZY') else l for l in L]; open(f,'w').write('\n'.join(L))
