# word by word three-way join of what git could not: both sides' deletions go, both sides' additions stay; every place where both ADDED is printed, to be read
import re,subprocess,sys,difflib
def stage(n,f): return subprocess.run(['git','show',f':{n}:{f}'],capture_output=True,text=True,check=True).stdout
tok=lambda s:re.findall(r"'[\w. -]+'(?:, )?|\d+-\d+(?:, )?|\w+(?:, )?|\s+|[^\w\s]",s)
def edits(b,x):
    dele=[False]*len(b); ins={}
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,b,x,autojunk=False).get_opcodes():
        if op in('delete','replace'):
            for i in range(i1,i2): dele[i]=True
        if op in('insert','replace'): ins[i1 if op=='insert' else i1]=x[j1:j2]
    return dele,ins
def join(f,order='theirs'):
    d3=subprocess.run(['git','merge-file','-p','--diff3','/dev/stdin'],capture_output=True) if False else None
    import tempfile,os
    p=[]
    for n in (2,1,3):
        t=tempfile.NamedTemporaryFile('w',delete=False); t.write(stage(n,f)); t.close(); p.append(t.name)
    t=subprocess.run(['git','merge-file','-p','--diff3',*p],capture_output=True,text=True).stdout
    [os.unlink(x) for x in p]
    k=[0]
    def g(m):
        k[0]+=1; o,b,h=map(tok,(m.group(1),m.group(2),m.group(3))); do,io=edits(b,o); dh,ih=edits(b,h); out=[]
        for i in range(len(b)+1):
            a,c=io.get(i),ih.get(i)
            if a and c and a!=c: print(f'  {f} hunk {k[0]} BOTH ADD: ours [{"".join(a)[:300]}] theirs [{"".join(c)[:300]}]'); out+= (c+a if order=='theirs' else a+c)
            elif a or c: out+=(a or c)
            if i<len(b) and not do[i] and not dh[i]: out.append(b[i])
        return ''.join(out)
    t=re.sub(r'<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',g,t,flags=re.S)
    assert '<<<<<<<' not in t and '>>>>>>>' not in t,f; __import__('os').makedirs(__import__('os').path.dirname(f),exist_ok=True); open(f,'w').write(t); print(f,k[0],'hunks')
for f in sys.argv[1:]: join(f)
