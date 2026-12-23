// the film: six moments of round 2, one after the other. Only to look at the drawing
const T=24;
function moment(t,W,H){const gone=[0,0,0,0,0],P=(a,b,o={})=>pokey({x:a,y:b,f:o.f||1,go:o.go,air:o.air});let look=0,wide=0;const pl=['dark',0,'dark',0,'dark'];
  // 0 to 2.6 he hops on slab 4; print, finger; he walks off. 2.6 the hand hops there. 3 to 7 through, up to the elbow. 7 to 9.5 finds him, pats him. 9.5 to 12.5 knocks on a shut slab. 12.5 to 17 the place, both of them. 17 on: two holes, all three lit
  const s=t<3?0:t<7?1:t<9.8?2:t<12.8?3:t<17?4:t<21?5:6;
  if(s>0&&s!==3)gone[3]=1;if(s===5)gone[1]=1;if(s===6){gone[1]=0;gone[2]=1}if(s===3)gone[3]=1;
  const lit=i=>gone[i]||gone[i-1]||gone[i+1];for(const i of[0,2,4])pl[i]=lit(i)?'lit':'dark';if(s===4)pl[4]=t<13.4?'lit':t<15.6?'cracked':'done';if(s>=5)pl[4]='done';
  look=s===0?.5:s===5?0:s===3?-.6:.5;wide=s===0&&t>.7&&t<1.3?1:s===1?.8:.2;drawBack({look,wide});drawHall(gone);for(const i of[0,2,4])drawPlace(i,pl[i]);
  const L=LOW-TH;for(let i=0;i<5;i++)if(!gone[i])drawSlab(i,{crack:s===0&&i===3?u(t,.7,2.7):0,shake:s===0&&i===3&&t>2.4?2:0});
  if(gone[3])drawSlab(3,{y:s===1?mix(0,L,cl(u(t,3,3.35)**2)):L});if(gone[1])drawSlab(1,{y:L});
  if(s===0){const p=way(t,[[.2,.7,mid(3)-4,0,mid(3),0,96],[1,1.7,mid(3),0,mid(1),0,0]]);if(t>.7)drawPrint(mid(3),0,1-u(t,.7,2.7));drawHand({x:t<2.1?mix(150,mid(3)-86,u(t,1,2)):mix(mid(3)-86,mid(3),u(t,2.1,2.7)),act:t<2.1?'stand':'hop',k:u(t,2.1,2.7),finger:t>.7&&t<1.4,walk:t*9});P(p.x,p.y,{f:p.f,go:p.go,air:p.air})}
  if(s===1){drawHand({x:mid(3),act:'elbow',k:t-3});drawLip(3);P(mid(1),0)}
  if(s===2){P(mid(3)-6,L,{f:-1});if(t<8.3)drawHand({x:mid(3),act:'elbow',k:t-7,found:1,foundY:L-88});else drawHand({x:mid(3),act:'pat',k:(t-8.3)/1.3,to:mid(3)-4,toY:L-88});drawLip(3)}
  if(s===3){drawPrint(mid(0),LOW,1-u(t,9.8,11.4));drawHand({x:mid(0)+6,act:'tock',k:(t-11.2)/1.3});P(mid(1)+16,LOW,{f:-1})}
  if(s===4){const p=way(t,[[13.5,14.2,mid(4)-34,LOW,mid(2)+10,LOW,0]]);if(t>13.4)drawPrint(mid(4),LOW,1-u(t,13.4,15.4));if(t>15)drawHand({x:mid(3),act:'reach',to:mid(4)-6,k:u(t,15,15.5)*(1-u(t,16.2,16.8))});else drawHand({x:mid(2)+8,act:'stand',finger:t>13.4&&t<14});if(t>15)drawLip(3);P(p.x,p.y,{f:t<13.5?1:t<14.2?-1:1,go:p.go})}
  // 21 on: he has hopped everywhere. A slab on the place, and the stump upstairs
  if(s===6){drawCovered(2,t>22?1:0);drawStump(-10,38,40);drawHand({x:mid(4),act:'stand',finger:t>22&&t<22.7,f:-1});P(mid(3)-30,LOW,{f:-1})}
  if(s===5){drawHand({x:mid(2),act:'stand',walk:t*8});P(mid(2),LOW,{f:-1})}}
function drawBoss(t,W,H){x.fillStyle='#0f1218';x.fillRect(0,0,W,H);x.save();const top=-420,z=Math.min(W/HW,H/(LOW+60-top)),land=W>H;if(land){const z2=H/(LOW+50+190);x.translate(W/2-220*z2,190*z2);x.scale(z2,z2)}else{x.translate(W/2-220*z,(H-(LOW+60-top)*z)*.4-top*z);x.scale(z,z)}
  for(let i=-6;i<12;i++)rr(i*110-30,-1200,34,1200,4,'#171b24');moment(t,W,H);x.restore()}
