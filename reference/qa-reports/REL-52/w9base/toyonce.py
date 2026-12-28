# toyonce.py: a toy (or its painted row) that stands twice, word for word, in vite.testlink.config.ts stands once; and 9-1's painted toy gets the pictures every level draws, as w9lists.py gave them
import re
p='tools/testlink/vite.testlink.config.ts'; s=open(p).read()
for head,rx in(('const TOY_APP',r"(?:'[^']+'|\w+): 'src/toy/[^']+', "),('const TOY_PAINTED',r"(?:'[\w-]+'|\b\w+): (?:/\\/.*?/|HOME84), (?:/\* [^*]*\*/ )?")):
    i=s.index(head); j=s.index('\n',i); L=s[i:j]
    for m in list(re.finditer(rx,L))[::-1]:
        t=m[0]; k=t.split(':')[0]
        first=re.search(r"(?<![\w'])"+re.escape(k)+': ',L).start()
        if first<m.start():
            a=re.match(r"(?:'[\w-]+'|\w+): (/\\/.*?/|HOME84|'[^']+')",L[first:])[0]; assert t.startswith(a),('two different',k,a[:200],t[:200]); L=L[:m.start()]+L[m.start()+len(a)+2:]; print('once:',k)
    s=s[:i]+L+s[j:]
m=re.search(r"w91p: /.*?/,(?= )",s)
if m and 'touch-fx' not in m[0]:
    n=m[0].replace(r'props\/stage-art|',r'props\/(stage-art|faces810)|',1).replace(r'flora\/petals',r'flora\/(petals|flowers-atlas|plants-atlas)|bosses\/touch-fx',1); s=s.replace(m[0],n); print(n)
open(p,'w').write(s)
