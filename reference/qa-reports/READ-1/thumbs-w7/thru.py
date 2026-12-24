import urllib.request,re,sys
C=int(sys.argv[1])
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
st=lambda r:(re.findall(r'\[(.*?)\]',r) or ['?'])[-1] or '-'
for lv in ('1-10','1-1'):
  for load in (0,500,5000):
    post("(window.__play('1-2'),1)",'ev');post('W5500')
    post('D1,211,271 M1,290,271,150 W300');post(f"(window.__play('{lv}'),1)",'ev')
    a=st(post(f'W{load+1} W9000'));b=st(post('M1,293,272,60 W200'));c=st(post('M1,211,271,150 M1,290,271,150 W200'));d=st(post('U1 W300'));e=st(post('D1,205,265 M1,290,265,150 W200'));f=st(post('U1 W300'))
    print(C,lv,'RUN held through the load: still',a,'| moved 3 px',b,'| to the middle and out again',c,'| lifted',d,'| fresh push',e,'| lifted',f)
    break
  post("(window.__play('1-2'),1)",'ev');post('W5500')
  post('D2,792,347 W200');post(f"(window.__play('{lv}'),1)",'ev');a=st(post('W9000'));b=st(post('U2 W400'));c=st(post('D2,792,347 W100'));d=st(post('U2 W700'));print(C,lv,'JUMP held through: ',a,'| lifted',b,'| pressed',c,'| lifted',d)
