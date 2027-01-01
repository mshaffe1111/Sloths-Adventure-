# new test.seconds.json from a green run's logs (r32/<part>.log) and the list as it is. A machine of GitHub's is up to twice as fast as another: each part's times are first divided by its machine's speed (the middle of GitHub's seconds over the list's, files of 30 s and more), then averaged with the list's own. Extra times: a json {file: seconds in the list's units}.
import re,glob,json,statistics as st,sys,math
listf,out,extra=sys.argv[1:4]
d=json.load(open(listf)); mine=d['seconds']; g={}; job={}
for f in glob.glob('<the folder with the twelve logs>/*.log'):
    k=int(re.search(r'(\d+)\.log',f)[1])
    for m in re.finditer(r'PASS  (\d+) seconds  (\S+)',open(f).read()): g[m[2]]=int(m[1]); job[m[2]]=k
sp={k:st.median([g[f]/mine[f] for f in g if job[f]==k and mine.get(f,0)>=30 and g[f]>0]) for k in set(job.values())}
new={}
for f in g:
    a=g[f]/sp[job[f]]; new[f]=math.sqrt(a*mine[f]) if f in mine and a>0 and 1/2.5<a/mine[f]<2.5 else a   # (far apart: the file is another one now, GitHub's is the newer)
ex=json.load(open(extra)) if extra!='-' else {}
new.update(ex)
for f in mine:
    if f not in new: new[f]=mine[f]   # not a file of the run: it stays as it was
sec={f:round(t) for f,t in sorted(new.items(),key=lambda x:(-round(x[1]),x[0])) if round(t)>=15}
small=[t for f,t in new.items() if round(t)<15]
print('files 15 s and more',len(sec),'was',len(mine),'sum min',round(sum(sec.values())/60),'small: median %.1f mean %.1f n %d'%(st.median(small),st.mean(small),len(small)))
print('speed',{k:round(v,2) for k,v in sorted(sp.items())})
d['about']="Measured seconds of the test files that take 15 or more, for testshards.ts, which deals CI's test parts by them. REL-52's machine, 12-26 to 12-30, four files side by side, evened with GitHub's own of 12-31 (run 53002542903, each part's times divided by the speed of the machine it got). Only the balance hangs on it: a file that is not here, or a time that is old, never leaves a part. New ones: the `seconds` lines of a run's log."; d['seconds']=sec; json.dump(d,open(out,'w'),indent=2,ensure_ascii=False); open(out,'a').write('\n')
ch=sorted(((new[f]-mine.get(f,6),f,mine.get(f),round(new[f])) for f in new),key=lambda x:-abs(x[0]))[:15]
for c in ch: print(round(c[0]),c[1],c[2],'->',c[3])
