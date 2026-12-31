import subprocess,re
def rd(f): return open(f).read()
def wr(f,s): open(f,'w').write(s)
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
def their(h,f): return subprocess.check_output(['git','show',h+':'+f],text=True)
D='b197234e5d'
f='src/game/guardian.ts'; s=rd(f); t=their(D,f)
s=sub(s,"  readonly outOfReach?: true;\n","  readonly outOfReach?: true;\n  /** (ENG-W6LIGHTS) Dot is out in the picture now, drawn by the cast: no second one hovers by him (StagePiece.dotOut) */\n  dotOut?(g: Guardian): boolean;\n")
i=t.index("  /** (ENG-W5F) a new touch ends the word"); j=t.index("readonly hurries?: number;\n")+len("readonly hurries?: number;\n"); blk=t[i:j]; nxt=t[j:j+140]; prv=t[:i].rstrip('\n').split('\n')[-1]
print('after:',prv[:160]); assert s.count(prv+'\n')==1; s=sub(s,prv+'\n',prv+'\n'+blk)
s=sub(s,"private busy = 0; /** he was set down","private busy = 0; private thumb = true; /** he was set down")
l=[x for x in t.split('\n') if 'him.thumb && !this.thumb' in x][0]; k=t.split('\n').index(l); p=t.split('\n')[k-1]; print('after:',p[:200], s.count(p+'\n')); s=sub(s,p+'\n',p+'\n'+l+'\n'); wr(f,s)
f='src/game/pieces/guardianPiece.ts'; s=rd(f); a=their('ca942b60d6',f)
s=sub(s,"heartRow.keepAway(!g.hearts);","heartRow.keepAway(!g.hearts || this.stands !== null) /* (nor under the card: sideways his line stood over them, 1-10, 12-30) */;")
s=sub(s,"dotOut() { return !!this.g.round.dotOut?.(); }","dotOut() { return !!this.g.round.dotOut?.() || !!this.cast.dotOut?.(this.g); }"); s=sub(s,"(ENG-W6BASKET: GuardRound.dotOut)","(ENG-W6BASKET: GuardRound.dotOut; ENG-W6LIGHTS: GuardianCast.dotOut)")
s=sub(s,"...(e.word.when === 'help' || e.word.again ? [true as const] : []));","e.word.when === 'help' || e.word.again ? true : undefined, LATE);")
s=sub(s,"/** what of the page a word keeps clear of","/** (ENG-W5F; the lead, 12-30) a word of the fight still waiting for its turn on the screen after so long (ms) is old news: dropped, for every guardian */\nconst LATE = 3000;\n/** what of the page a word keeps clear of"); wr(f,s)
f='src/game/dotLines.ts'; s=rd(f); s=sub(s,"laid?: boolean; pastX?: number;","laid?: boolean; waitMs?: number; pastX?: number;"); s=sub(s,"waitMs: o.laid ? TEACH_WAIT_MS : RACE_END_WAIT_MS,","waitMs: o.waitMs ?? (o.laid ? TEACH_WAIT_MS : RACE_END_WAIT_MS),"); wr(f,s)
f='src/game/stagePiece.types.ts'; s=rd(f); s=sub(s,"(GuideLine.failed) */ help?: true): void;","(GuideLine.failed) */ help?: true, /** (ENG-W5F) still waiting its turn after so long (ms) it is old news, and never said. Unset: a laid line's own time */ waitMs?: number): void;"); wr(f,s)
f='src/game/engine.ts'; s=rd(f); t=their(D,f)
g=[x for x in t.split('\n') if x.startswith('export interface GuideOpts')][0]; m=re.search(r"/\*\* \(ENG-W5F\)[^/]*?\*/ waitMs\?: number; ",g); print(m[0]); s=sub(s,"laid?: true; /** where ","laid?: true; "+m[0]+"/** where ")
s=sub(s,"says: (text, who, help) => e.saysAs(text, who, help),","says: (text, who, help, waitMs) => e.saysAs(text, who, help, waitMs),")
for key in ("  saysAs(text: string","  private sayLaid(text: string","    this.guide(text, seconds, { who, laid: true, ...("):
    A=[x for x in s.split('\n') if x.startswith(key)]; B=[x for x in t.split('\n') if x.startswith(key)]; assert len(A)==len(B)==1,(key,len(A),len(B)); s=sub(s,A[0],B[0])
wr(f,s)
f='src/game/guardianHooks.test.ts'; s=rd(f); s=sub(s,"assert.deepEqual(sent, [['Like so.', 'Pokey', true], ['Hm.', 'Pokey']]);","assert.deepEqual(sent, [['Like so.', 'Pokey', true, 3000], ['Hm.', 'Pokey', undefined, 3000]]); /* (and each waits its turn three seconds at the most: ENG-W5F) */"); wr(f,s)
