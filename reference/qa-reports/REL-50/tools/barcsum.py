import re,sys,statistics as st,collections
d=collections.defaultdict(list)
for l in open(sys.argv[1]):
  m=re.match(r'(\w+) (\w+) LOAD (\S+) (\w+) ms=(\d+)',l)
  if m: d[(m[3],m[4],m[1])].append(int(m[5]))
keys=sorted({(a,b) for a,b,_ in d})
print('| stage | base median [reps] | head median [reps] | new median [reps] | head/base | new/base |')
for a,b in keys:
  B,H,N=[d[(a,b,t)] for t in ('base','head','new')]
  mb,mh,mn=st.median(B),st.median(H),st.median(N)
  print(f'| {a} {b} | {mb} {B} | {mh} {H} | {mn} {N} | {mh/mb:.2f} | {mn/mb:.2f} |')
