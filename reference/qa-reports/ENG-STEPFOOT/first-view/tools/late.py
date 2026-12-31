import re,sys,json
S='/tmp/first-view'; d,*ids=sys.argv[1:]; Q=json.load(open('/home/user/Sloths-Adventure-/src/game/stageFiles.json'))
for i in ids:
  o=open(f'{S}/{d}/{i}.log').read(); part=o[o.find('IMAGES'):o.find('ROWS')].split('\n'); late=[]
  for k in Q['levels'][i][3]:
    f=Q['files'][k]; b=f.split('/')[-1].rsplit('.',1)[0]
    for l in part:
      m=re.match(r'\s+(\S+) asked \S+ in (\S+)',l)
      if m and (m[1]==f or (m[1] not in Q['files'] and re.search(r'(^|/)'+re.escape(b)+r'-[\w-]{8}\.webp$',m[1]) )): late.append(f'{f} {m[2]}')
  print(i,re.search(r'tap to standing ([\d.]+)',o)[1],'|',', '.join(late) or 'none')
