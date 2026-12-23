const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});await p.goto('file://'+S+'/push/open2.html');await p.focus('#c');
await p.evaluate(()=>{HALLS[0].solid=[[0,0],[0,1],[0,2],[1,2]];HALLS[0].in=[-1,1];reset(0);window.t0=t});
const st=()=>p.evaluate(()=>({t:+(t-t0).toFixed(1),x:P.x|0,R:R?R.kind+R.ph:'',won,rides:stat.rides}));let k=0;const snap=()=>p.screenshot({path:`${S}/pp/h3-${k++}.png`,clip:{x:0,y:90,width:390,height:440}});
await snap();await p.waitForTimeout(900);await snap();await p.keyboard.down('ArrowRight');await p.waitForTimeout(620);await snap();await p.keyboard.up('ArrowRight');console.log(await st());
for(let i=0;i<40;i++){const s=await st();if(i%4==0)await snap();if(s.rides&&!s.R)break;await p.waitForTimeout(150)}console.log(await st());await snap();
await p.keyboard.down('ArrowLeft');for(let i=0;i<30;i++){await p.waitForTimeout(80);if((await st()).won)break}await p.keyboard.up('ArrowLeft');console.log(await st());await snap();await b.close()})()
