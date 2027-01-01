// where everything on the front page stands, from the screen's size alone (units: the group's field is 412 wide upright, 500 sideways)
export const ORDER=['general','golem','drake','eagle','monarch','queen','venom','croc','cat','reaver'];
const G=(n,x,y,h,z,f=0,o={})=>({n,x,y,h,z,f,...o});
export const PLACES={
 up:{log:232,logx:0,pokey:{x:-34,h:126},meeca:{x:40,h:109},dot:{x:3,y:140,h:40,f:1},
  general:G(0,-20,196,26,.8,1),hill:{x:-16,y:190,w:150},
  golem:G(7,66,22,206,.4),drake:G(9,-112,24,214,.3),eagle:G(4,-120,258,66,.5),monarch:G(8,34,238,64,.5,0),queen:G(5,158,158,72,.2),
  venom:G(1,-154,-22,108,0,0,{front:1}),croc:G(2,138,-38,54,0,1,{front:1}),cat:G(3,148,6,90,0,1,{front:1}),reaver:G(6,-100,-10,74,0,0,{front:1})},
 side:{log:236,logx:0,pokey:{x:-36,h:128},meeca:{x:40,h:111},dot:{x:-84,y:146,h:44,f:1},
  general:G(0,-18,186,26,.8,1),hill:{x:-14,y:180,w:170},
  golem:G(7,84,18,214,.4),drake:G(9,-118,20,206,.3),eagle:G(4,-192,200,68,.5),monarch:G(8,-4,226,66,.5),queen:G(5,204,150,84,.2),
  venom:G(1,-196,-8,128,0,0,{front:1}),croc:G(2,172,-38,62,0,1,{front:1}),cat:G(3,176,10,96,0,1,{front:1}),reaver:G(6,-116,-12,80,0,0,{front:1})}};
const cl=(a,v,b)=>Math.max(a,Math.min(v,b)),r=Math.round;
export function layout(W,H){
 if(H>=W){
  const B=48,logo={w:r(Math.min(W-2*40,H*.41,360)),y:r(cl(14,H*.035,34))};logo.x=r((W-logo.w)/2);logo.h=r(logo.w*.5);
  const row={x:10,w:W-20,h:44,y:H-50},ic=r(cl(44,H*.074,64)),fs=14.5,dh=ic+16,dy=row.y-8-dh;
  const sw=r(Math.min(W*.8,H*.42,340)),sb=r(sw*.355),sv=r(sw*.515),sign={x:r((W-sw)/2),w:sw,h:sv,b:sb,y:dy-4-sv};
  const base=sign.y+sv-sb-r(26*Math.min(1,H/785)),top=logo.y+logo.h*.9,s=Math.min(W/412,(base-top)/292);
  const dw=(W-12)/4;
  return{way:'up',W,H,cx:W/2,s,bs:Math.max(W/540,base/640+.004,(H-base)/396+.004),base,logo,sign,row,sound:{x:8,y:8,w:B,h:B},gear:{x:W-8-B,y:8,w:B,h:B},doors:[0,1,2,3].map(i=>({x:r(6+i*dw),y:dy,w:r(dw),h:dh,ic,fs}))};
 }
 const cw=r(cl(286,W*.4,350)),cx0=W-cw-8,B=48,logo={w:r(Math.min(cw*.92,H*.76)),y:r(H*.02)};logo.h=r(logo.w*.5);logo.x=r(cx0+(cw-logo.w)/2);
 const row={x:cx0,w:cw,h:44,y:H-49},ic=r(cl(44,H*.13,56)),dh=ic+16,dy=row.y-4-dh,dw=cw/4;
 const sw=r(Math.min(cw*.92,(dy-logo.y-logo.h)*1/.37)),sb=r(sw*.355),sv=r(sw*.515),sign={x:r(cx0+(cw-sw)/2),w:sw,h:sv,b:sb,y:dy-3-sv};
 const pw=cx0-10,base=H-62*Math.min(1.1,H/390),s=Math.min(pw/490,(base-6)/268);
 return{way:'side',W,H,cx:pw/2,s,bs:Math.max(2*(W-pw/2)/1120+.004,base/330+.004,(H-base)/226+.004),base,logo,sign,row,sound:{x:10,y:8,w:B,h:B},gear:{x:64,y:8,w:B,h:B},doors:[0,1,2,3].map(i=>({x:r(cx0+i*dw),y:dy,w:r(dw),h:dh,ic,fs:14}))};
}
