const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});await p.goto('file://'+S+'/push/open.html');
const run=(o)=>p.evaluate(({hall:hh,dir,from,squeeze})=>{const out=[];for(let ms=100;ms<=1400;ms+=25){reset(hh);let i=0;const go=n=>{for(;n>0;n--)step(1/60)};I.dx=0;while(!stat.rides&&i++<900)step(1/60);go(30);
  const pre=P.x;I.dx=dir;go(Math.round(ms/1000*60));I.dx=0;const x=P.x|0,fell=P.fall>0||stat.falls>0;go(200);const k=col(x);out.push([ms,x,fell?'FALL':stat.rides.trim().split(' ').length>1?'rides':'on '+(k<0?'-':G.filter(s=>col(s.x)===k).length)+' of 3, col '+k])}return out},o);
for(const o of [{hall:1,dir:1},{hall:2,dir:-1}]){const r=await run(o);let a=null;console.log('hall',o.hall===1?6:8,'from his ride to the next piece, the key held for so long, then let go');for(const q of r){if(!a||a[2]!==q[2]){if(a)console.log('  ',a[0],'-',a[3],'ms x',a[1],'..',a[4],a[2]);a=[q[0],q[1],q[2],q[0],q[1]]}else{a[3]=q[0];a[4]=q[1]}}console.log('  ',a[0],'-',a[3],'ms x',a[1],'..',a[4],a[2])}
await b.close()})()
