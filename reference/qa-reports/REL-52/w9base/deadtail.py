# deadtail.py <ref>: every comment after code on one line, in src and tools, that reads like a statement: `// (tag) a.b = c;` or `// call(x);`. No lane is asked: it finds code a join has hidden whoever wrote it.
import re,subprocess,sys,importlib.util
sys.argv=[sys.argv[0]]+sys.argv[1:]
src=open('/tmp/claude-0/s/814435744300/scratchpad/tools/w9mute.py').read().split("tree,lanes=")[0]; exec(src)
ref=sys.argv[1]; n=0
for f in git('ls-tree','-r','--name-only',ref,'src','tools').split('\n'):
    if not re.search(r'\.(ts|tsx|mjs)$',f): continue
    for i,l in enumerate(git('show',f'{ref}:{f}').split('\n'),1):
        c,d=split(l)
        if not d or not c.strip(): continue
        for s in re.split(r'(?<=[;}])\s',re.sub(r'^/+\s*(\([^()]*\)|\[[^\]]*\])?[:,]?\s*','',d)):
            if re.match(r"(?:(?:const|let|if|for|return|else)\b[^a-z]*[\w({\[]|(?:this|p|e|r|q|host|ctx|s)\.[\w.\[\]!?]+\s*(?:=|\+=|-=|\(|\?\.\()|[a-zA-Z_]\w*\([^)]*\);|[a-zA-Z_][\w.]*\s*=\s*[^=].*;)",s) and (s.rstrip().endswith((';','}')) ) : n+=1; print(f'{f}:{i}: {s[:170]}')
print(n,'to read')
