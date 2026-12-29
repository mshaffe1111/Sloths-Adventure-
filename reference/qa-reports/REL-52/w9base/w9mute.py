# w9mute.py <tree ref> <lane ref>...: does a join hide code behind a comment? (word by word, two lines become one, and what stood after the first one's // is dead: 9-3's branchHot, 12-28; types and 186 test files were green on it)
# For every .ts/.tsx/.mjs file the tree and a lane both have: what is CODE in the lane and stands in the tree only after a // is named. Ends 1 if there is any.
import re,subprocess,sys
def git(*a):
    q=subprocess.run(['git',*a],capture_output=True); return q.stdout.decode('utf8','replace') if q.returncode==0 else ''
def split(line):
    # code, comment: a // outside of quotes, templates and regular expressions (roughly), and not of an address
    q=None; i=0; n=len(line)
    while i<n:
        c=line[i]
        if q:
            if c=='\\': i+=2; continue
            if c==q: q=None
        elif c in '\'"`': q=c
        elif line.startswith('/*',i):
            j=line.find('*/',i+2)
            if j<0: return line[:i],line[i:]
            i=j+2; continue
        elif line.startswith('//',i) and (i==0 or line[i-1]!=':'): return line[:i],line[i:]
        i+=1
    return line,''
norm=lambda s: re.sub(r'\s+',' ',s).strip()
def parts(text):
    code,dead=[],[]; block=False
    for l in text.split('\n'):
        t=l.strip()
        if block or t.startswith('/*') or t.startswith('*'):
            block=(block or '/*' in t) and '*/' not in t
            continue
        c,d=split(l); code.append(norm(c)); 
        if d: dead.append((norm(c),norm(d)))
    return code,dead
tree,lanes=sys.argv[1],sys.argv[2:]; bad=0
files=[f for f in git('ls-tree','-r','--name-only',tree,'src','tools').split('\n') if re.search(r'\.(ts|tsx|mjs)$',f)]
for lane in lanes:
    changed=set(git('diff','--name-only',lane,tree,'--','src','tools').split('\n'))
    for f in files:
        if f not in changed: continue
        a=git('show',f'{lane}:{f}')
        if not a: continue
        code,_=parts(git('show',f'{tree}:{f}')); _,dead=parts(git('show',f'{tree}:{f}')); alive='\n'.join(code); lc,ld=parts(a); lane_dead='\n'.join(d for _,d in ld)
        for c,d in dead:
            # pieces of the comment that are whole statements
            for s in re.split(r'(?<=;)\s',re.sub(r'^//\s*(\([^()]*\)|\[[^\]]*\])?\s*','',d)):
                s=s.strip()
                if len(s)<18 or not s.endswith(';'): continue
                if any(s in x for x in lc) and s not in alive and s not in lane_dead: bad+=1; print(f'{f}: code on {lane}, dead in the tree: {s[:150]}')
print('hidden by a join:',bad,'(tree',tree+', lanes',' '.join(lanes)+')'); sys.exit(1 if bad else 0)
