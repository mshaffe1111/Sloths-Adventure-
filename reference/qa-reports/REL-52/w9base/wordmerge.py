#!/usr/bin/env python3
"""wordmerge.py <file...>: settles diff3 conflict hunks word by word (three-way), where the two sides changed different words. A hunk where both changed the same
words is left as a conflict and named. Every settled hunk is printed for reading."""
import re,sys,subprocess,tempfile,os
def tok(t): return re.findall(r"\s+|\w+|[^\w\s]",t)
def merge(o,b,t):
    if not b.strip():
        import difflib; A,Z=o.split('\n'),t.split('\n'); out=[]; same=0
        for k,a1,a2,b1,b2 in difflib.SequenceMatcher(None,A,Z,False).get_opcodes():
            out+=A[a1:a2]+([] if k=='equal' else Z[b1:b2]); same+=(a2-a1 if k=='equal' else 0)
        print('   (whole lines added on both sides: ours, then theirs; %d the same on both, once)'%max(0,same-1)); return '\n'.join(out),None
    d=tempfile.mkdtemp(); fs=[]
    for n,x in (('o',o),('b',b),('t',t)):
        p=os.path.join(d,n); open(p,'w').write(''.join(repr(k)+'\n' for k in tok(x))); fs.append(p)
    r=subprocess.run(['git','merge-file','-p','--diff3',*fs],capture_output=True,text=True)
    out=r.stdout; both=0
    if '<<<<<<<' in out:
        # (both sides only ADDED here, nothing of the base changed: ours, then theirs)
        def add(m):
            nonlocal both
            if m[2]: return m[0]
            both+=1; print('   READ: ours +',repr(''.join(eval(l) for l in m[1].split('\n') if l))[:240]); print('         theirs +',repr(''.join(eval(l) for l in m[3].split('\n') if l))[:240]); return m[1]+m[3]
        out=re.sub(r'<<<<<<<[^\n]*\n(.*?)\|\|\|\|\|\|\|[^\n]*\n(.*?)=======\n(.*?)>>>>>>>[^\n]*\n',add,out,flags=re.S)
        if '<<<<<<<' in out: return None,r.stdout
        print('   (both added at one place: ours, then theirs, x%d)'%both)
    return ''.join(eval(l) for l in out.split('\n') if l),None
bad=0
for f in sys.argv[1:]:
    s=open(f).read()
    def one(m):
        global bad
        o,b,t=m[1],m[2],m[3]
        r,why=merge(o,b,t)
        if r is None:
            bad+=1; print(f'-- {f}: LEFT, both sides changed the same words:'); 
            for h in re.findall(r'<<<<<<<.*?\n(.*?)\|\|\|\|\|\|\|.*?\n(.*?)=======\n(.*?)>>>>>>>',why,flags=re.S): print('   OURS  ',''.join(eval(l) for l in h[0].split('\n') if l)[:300].replace('\n','⏎')); print('   BASE  ',''.join(eval(l) for l in h[1].split('\n') if l)[:300].replace('\n','⏎')); print('   THEIRS',''.join(eval(l) for l in h[2].split('\n') if l)[:300].replace('\n','⏎'))
            return m[0]
        print(f'-- {f}: settled'); return r
    s=re.sub(r"<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",one,s,flags=re.S); open(f,'w').write(s)
print('left:',bad)
