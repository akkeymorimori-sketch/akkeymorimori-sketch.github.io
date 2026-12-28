// 道中で会うもの：鶴・凧・雷雲・目のない竜・灯籠・蝶・花火・鯉。絵と動き
import{WATER}from'./world.js';
import{PAPER,INK,RED,rng,canvas,brush,wash,path,clamp,lerp,curve}from'./ink.js';
let A=null;
const mk=(w,h,f,sc=.7)=>{const k=canvas(w*sc,h*sc),c=k.getContext('2d');c.scale(sc,sc);c.translate(w/2,h/2);f(c);return{k,w,h}};
export function build(){if(A)return A;const r=rng(31),B=(c,p,w,o={})=>brush(c,p,w,{r,step:5,...o}),fill=(c,p,col)=>{c.fillStyle=col;path(c,p,8);c.fill()};A={};
  // 鶴。羽を上げた絵と下げた絵。右向き
  const crane=up=>mk(620,520,c=>{const w=up?-1:1,wing=(x,k)=>{const p=[[x-60,0],[x-150*k,w*90],[x-190*k,w*210],[x-60,w*150],[x+50,w*60],[x+50,0]];fill(c,p,PAPER);B(c,p.slice(0,3),[12,12,5],{dry:.2});B(c,[[x-190*k,w*210],[x-60,w*150],[x+50,w*60]],[5,8,9]);for(let i=0;i<7;i++)B(c,[[x-185*k+i*20,w*(212-i*10)],[x-140*k+i*20,w*(130-i*8)]],[16,3],{dry:.2})};
    wing(20,1.05);const b=[[-170,10],[-60,-26],[60,-22],[110,4],[40,34],[-80,34]];fill(c,b,PAPER);B(c,b.slice(0,4),[5,11,10,7]);B(c,[[110,4],[40,34],[-80,34],[-170,10]],[7,10,9,5]);for(let i=0;i<4;i++)B(c,[[-150,8+i*4],[-250,-6+i*16]],[17,3],{dry:.3});
    B(c,[[96,0],[170,-24],[236,-20]],[26,18,16],{dry:.08});fill(c,[[228,-34],[262,-32],[268,-12],[236,-6]],PAPER);B(c,[[228,-34],[262,-32],[268,-12]],6);B(c,[[262,-22],[306,-12]],[11,2]);c.fillStyle=RED;c.beginPath();c.ellipse(244,-32,15,8,.1,0,7);c.fill();c.fillStyle=INK;c.beginPath();c.arc(253,-20,3.6,0,7);c.fill();
    B(c,[[-90,30],[-200,52],[-290,46]],[6,5,3],{dry:.1});if(!up)wing(-10,.8)});
  A.crane=[crane(true),crane(false)];
  // 凧。日の丸に、にらみの太い線
  A.kite=mk(460,520,c=>{const p=[[-170,-210],[170,-210],[170,210],[-170,210]];c.fillStyle=PAPER;c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.closePath();c.fill();c.fillStyle=RED;c.beginPath();c.arc(0,-40,104,0,7);c.fill();
    B(c,[[-150,96],[-50,70],[0,120],[50,70],[150,96]],[10,40,30,40,10],{dry:.25});B(c,[[-140,170],[0,150],[140,170]],[8,24,8],{dry:.4});for(let i=0;i<4;i++)B(c,[p[i],p[(i+1)%4]],15,{dry:.1});B(c,[[0,-210],[0,210]],5,{dry:.5});B(c,[[-170,-210],[170,210]],4,{dry:.6});B(c,[[170,-210],[-170,210]],4,{dry:.6})});
  // 雷雲：濃い雲に、つりあがった目
  A.storm=mk(980,560,c=>{const bl=[[-250,20,140],[-90,-70,170],[110,-60,165],[270,30,130],[0,60,170]];for(const[x,y,q]of bl){c.fillStyle='#5c5d66';c.beginPath();c.arc(x,y,q,0,7);c.fill()}for(const[x,y,q]of bl){wash(c,[[x-q*.4,y+q*.3],[x+q*.4,y+q*.4]],q*.8,.3,r);const s=[];for(let i=0;i<=22;i++){const a=i/22*7.6+3,R=q*(1-i/22*.86);s.push([x+Math.cos(a)*R,y+Math.sin(a)*R])}B(c,s,[7,20,15,8,3],{dry:.2})}
    for(const s of[-1,1]){fill(c,[[s*40,40],[s*150,-10],[s*140,66],[s*70,84]],'#fdfcf8');B(c,[[s*30,34],[s*160,-24]],[14,26]);c.fillStyle=INK;c.beginPath();c.arc(s*96,46,15,0,7);c.fill()}B(c,[[-60,150],[0,130],[60,150]],[8,16,8])});
  // 灯籠（空へ上げるもの）
  A.lamp=mk(260,340,c=>{const p=[[-92,-120],[0,-146],[92,-120],[70,120],[0,134],[-70,120]];fill(c,p,'#fbf3e8');const g=c.createRadialGradient(0,70,8,0,40,170);g.addColorStop(0,'rgba(192,39,45,.75)');g.addColorStop(.6,'rgba(192,39,45,.22)');g.addColorStop(1,'rgba(192,39,45,0)');c.save();path(c,p,8);c.clip();c.fillStyle=g;c.fillRect(-120,-160,240,320);c.restore();for(let i=0;i<4;i++)B(c,[[-88+i*4,-76+i*52],[0,-66+i*52],[88-i*4,-76+i*52]],4,{dry:.4});B(c,[...p,p[0]],[10,9,10,12,9,12,10],{dry:.1})},1);
  // 蝶。片方の羽だけ描いて、左右に返して羽ばたかせる
  A.moth=mk(240,260,c=>{const a=[[-110,-20],[-60,-100],[60,-116],[100,-60],[10,6],[-110,10]],b=[[-110,10],[0,16],[60,70],[10,118],[-60,90]];for(const p of[a,b]){fill(c,p,PAPER);B(c,[...p,p[0]],[7,13,15,13,9,7,7],{dry:.12})}c.fillStyle=RED;for(const[x,y,q]of[[42,-66,20],[8,70,15]]){c.beginPath();c.arc(x,y,q,0,7);c.fill()}B(c,[[-100,-10],[20,-70]],4);B(c,[[-100,14],[0,60]],4)},1);
  // 鯉。右向き。尾は別に振る
  A.carp=mk(620,300,c=>{const b=[[270,10],[200,-72],[40,-104],[-130,-62],[-230,-14],[-230,18],[-130,66],[40,92],[200,72]];fill(c,b,PAPER);c.save();path(c,b,8);c.clip();c.fillStyle=RED;for(const[x,y,q,v]of[[140,-60,84,58],[-60,-62,100,52],[-180,10,50,40]]){c.beginPath();c.ellipse(x,y,q,v,.1,0,7);c.fill()}c.strokeStyle='rgba(21,21,26,.55)';c.lineWidth=3;for(let i=0;i<11;i++)for(let j=0;j<6;j++){const x=110-i*32,y=-84+j*34+(i%2)*17;c.beginPath();c.arc(x,y,19,1.2,5.1);c.stroke()}wash(c,[[-200,80],[180,90]],46,.2,r);c.restore();B(c,[...b,b[0]],[14,12,15,12,9,9,12,15,12,14],{dry:.1});
    B(c,[[166,-74],[140,0],[166,70]],[6,12,6]);c.fillStyle=INK;c.beginPath();c.arc(214,-24,12,0,7);c.fill();B(c,[[262,24],[236,34]],8);B(c,[[262,30],[300,70]],[7,2]);for(const[x,y,w]of[[60,-104,-1],[90,84,1]]){const f=[[x,y],[x-70,y+w*84],[x-120,y+w*60],[x-90,y]];fill(c,f,PAPER);B(c,[...f,f[0]],[10,8,8,8,8]);B(c,[[x-30,y+w*8],[x-90,y+w*66]],5)}});
  A.tail=mk(240,280,c=>{const p=[[110,-18],[0,-60],[-100,-120],[-60,0],[-104,116],[0,60],[110,18]];fill(c,p,PAPER);B(c,p,[10,12,6,12,6,12,10],{dry:.15});for(const y of[-70,-30,30,70])B(c,[[70,y*.15],[-60,y]],[6,3])});
  return A}
const img=(g,s,x,y,k=1,rot=0,fx=1,fy=1)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(k*fx,k*fy);g.drawImage(s.k,-s.w/2,-s.h/2,s.w,s.h);g.restore()};
// 1つ分を描く。p：{k,x,y,z,t,rot,face,big(静止させる場所など)}
export function draw(g,q,time,dr,face){build();const{k,x,y,z}=q;
  if(k==='crane')for(const p of q.set){const f=Math.sin(time*7+p.ph),X=x+p.x*z,Y=y+p.y*z+f*14*z;img(g,A.crane[f>0?0:1],X,Y,.62*z*p.s,q.rot+(p.r||0),q.dir)}
  if(k==='kite'){const rot=q.rot+Math.sin(time*1.7)*.14;g.save();g.translate(x,y);g.scale(z,z);g.rotate(rot);g.lineCap='round';for(const s of[-1,1]){g.strokeStyle=INK;g.lineWidth=20;g.beginPath();for(let i=0;i<=12;i++)g[i?'lineTo':'moveTo'](s*110+Math.sin(time*4-i*.55+s)*i*4.5,140+i*24);g.stroke();g.strokeStyle=PAPER;g.lineWidth=11;g.stroke()}g.restore();img(g,A.kite,x,y,.66*z,rot);
    const e=q.tie||[x-40*z,y+900*z];g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(x,y+30*z);g.quadraticCurveTo((x+e[0])/2+60*Math.sin(time*2),(y+e[1])/2+70,e[0],e[1]);g.stroke()}
  if(k==='storm'){img(g,A.storm,x,y+Math.sin(time*2)*10,.7*z,q.rot,1+Math.sin(time*5)*.02)}
  if(k==='lamp')for(const p of q.set){const X=x+p.x*z,Y=y+p.y*z+Math.sin(time*1.6+p.ph)*16*z;if(p.tie){g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(X,Y-90*z);g.lineTo(X,Y-170*z);g.stroke()}img(g,A.lamp,X,Y,.72*z*p.s,q.rot+Math.sin(time*1.3+p.ph)*.1)}
  if(k==='moth'){const f=.35+.65*Math.abs(Math.sin(time*(q.rest?2.4:11)));g.save();g.translate(x,y);g.rotate(q.rot);for(const s of[-1,1]){g.save();g.scale(s*f,1);g.translate(68*z,0);g.scale(.72*z,.72*z);g.drawImage(A.moth.k,-A.moth.w/2,-A.moth.h/2,A.moth.w,A.moth.h);g.restore()}g.strokeStyle=INK;g.lineCap='round';g.lineWidth=11*z;g.beginPath();g.moveTo(0,-34*z);g.lineTo(0,40*z);g.stroke();g.lineWidth=3*z;for(const s of[-1,1]){g.beginPath();g.moveTo(0,-36*z);g.quadraticCurveTo(s*10*z,-76*z,s*30*z,-88*z);g.stroke()}g.restore()}
  if(k==='carp'){const w=Math.sin(time*(q.rest?6:10));g.save();g.translate(x,y);g.rotate(q.rot+w*.06);g.scale(q.dir*.66*z,.66*z);g.save();g.translate(-215,2);g.scale(1,1);g.rotate(w*.42);g.drawImage(A.tail.k,-A.tail.w+24,-A.tail.h/2,A.tail.w,A.tail.h);g.restore();g.drawImage(A.carp.k,-A.carp.w/2,-A.carp.h/2,A.carp.w,A.carp.h);g.restore()}
  if(k==='blank'){ // 目のない竜：同じ顔を小さく。白い目のまま
    const n=16,P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([x-q.dir*(20+u*470)*z,y+(60+Math.sin(u*6.5-time*3.4)*120*u+u*150)*z])}g.lineCap=g.lineJoin='round';for(const[a,col]of[[26,INK],[0,'#dcdbd6']])for(let i=1;i<=n;i++){g.strokeStyle=col;g.lineWidth=Math.max(2,(104*(1-i/n*.86)+a)*z);g.beginPath();g.moveTo(...P[i-1]);g.lineTo(...P[i]);g.stroke()}
    g.strokeStyle=INK;g.lineWidth=3;for(let i=1;i<n-1;i++){g.beginPath();g.arc(P[i][0],P[i][1],30*(1-i/n*.8)*z,q.dir>0?1.8:-1.3,q.dir>0?4.5:1.3);g.stroke()}
    g.save();g.translate(x,y);g.rotate(q.rot+Math.sin(time*2.2)*.07);g.scale(.29*z,.29*z);g.drawImage(face.img,face.x0,face.y0,face.w,face.h);g.restore()}
  if(k==='hanabi'){const u=q.burst;if(u<0){g.strokeStyle=INK;g.lineCap='round';for(let i=0;i<9;i++){g.globalAlpha=1-i/9;g.lineWidth=(16-i*1.4)*z;g.beginPath();g.moveTo(x+Math.sin(i+time*9)*5,y+i*34*z);g.lineTo(x,y+(i+1)*34*z);g.stroke()}g.globalAlpha=1}
    else if(u<1.7)for(let ring=0;ring<3;ring++){const R=(210+ring*165)*z*(1-Math.exp(-u*(4.2-ring*.5))),n=14+ring*8,a=clamp((1.7-u)*1.5);g.globalAlpha=a;g.lineCap='round';for(let i=0;i<n;i++){const b=i/n*6.283+ring*.2,l=(70+ring*26)*z*clamp(1.2-u*.55,.25),X=x+Math.cos(b)*R,Y=y+Math.sin(b)*R+u*u*70*z;g.strokeStyle=(i+ring)%2?INK:RED;g.lineWidth=(15-ring*2.5)*z*clamp(1.5-u*.6,.3);g.beginPath();g.moveTo(X-Math.cos(b)*l,Y-Math.sin(b)*l);g.lineTo(X,Y);g.stroke()}g.globalAlpha=1}}}
// ---- 動き。画面では、いつも竜の頭のそばで起きる（at は頭を中心にした場所）
const SET={crane:[{x:0,y:0,s:1,ph:0},{x:-250,y:-130,s:.8,ph:1.7},{x:260,y:-190,s:.72,ph:3.1}],lamp:[{x:0,y:0,s:1,ph:0},{x:-230,y:-160,s:.8,ph:2},{x:240,y:-110,s:.88,ph:4},{x:90,y:-300,s:.6,ph:1}]};
export const HIT=1.02;
export function start(m,side){const low=m.k==='carp';return{...m,side,t:0,x:0,y:0,z:1,rot:0,dir:-side,set:(SET[m.k]||[]).map(p=>({...p})),low,burst:-1,hit:false,from:low?[side*760,1500]:m.k==='hanabi'?[side*330,1500]:[side*1050,-1500],at:low?[side*330,690]:m.k==='hanabi'?[side*330,-800]:m.k==='moth'?[side*250,-620]:[side*230,m.k==='storm'?-880:-800]}}
// 頭の上の点を、いまの傾きに合わせた場所にする
export const on=(dr,x,y)=>{const a=Math.cos(dr.rot),b=Math.sin(dr.rot);return[dr.x+(dr.hx+x*a-y*b)*dr.s,dr.y+(dr.hy+x*b+y*a)*dr.s]};
export function step(q,dt,dr,time,fx){q.t+=dt;const k=clamp(dr.s/.62,.8,1.5),t=q.t,X=(x,y)=>[dr.x+x*k,dr.y+y*k];q.z=lerp(q.z,k,dt*4);
  if(q.joined)return follow(q,dt,dr,time,k);
  const come=clamp(t/.78),e=1-(1-come)**3;let[x,y]=X(lerp(q.from[0],q.at[0],e),lerp(q.from[1],q.at[1],e));
  if(q.k==='hanabi'){q.z=k;if(t>.8&&q.burst<0){q.burst=0;fx('boom',x,y,q)}if(q.burst>=0){q.burst+=dt;q.hx??=dr.x;q.hy??=dr.y;[x,y]=X(...q.at);if(q.how==='smash'){x=lerp(x,dr.x,clamp((t-.8)*3));y=lerp(y,dr.y-120*k,clamp((t-.8)*3))}}if(t>=HIT&&!q.hit){q.hit=true;fx('show',x,y,q)}q.x=x;q.y=y;return t<2.4}
  const r=t-HIT+.14; // 反応が始まってからの時間
  if(r>0){const u=clamp(r/.14);
    if(q.how==='smash'||q.how==='bump'){const g=on(dr,q.side*90,q.low?330:-560),a=X(...q.at);x=lerp(a[0],g[0],u*u);y=lerp(a[1],g[1],u*u)}
    if(q.how==='eat'){const g=on(dr,0,430),a=X(...q.at),v=clamp(r/.34);x=lerp(a[0],g[0],v*v);y=lerp(a[1],g[1],v*v);q.z=k*(1-v*.8)}}
  if(t>=HIT&&!q.hit){q.hit=true;q.hx=x;q.hy=y;fx(q.how,x,y,q);if(q.how==='join'){q.joined=true;q.jt=0;q.x=x;q.y=y;return true}}
  if(q.hit){const h=t-HIT;if(q.how==='smash')return false;if(q.how==='eat')return h<.2&&(q.x=x,q.y=y,true);
    if(q.how==='bump'){const v=h;x=q.hx+q.side*(520*v+300*v*v);y=q.hy-620*v+1500*v*v*(q.low?1.4:.5);x+=dr.x-(q.bx??=dr.x);y+=dr.y-(q.by??=dr.y);q.rot+=dt*q.side*6*(q.k==='storm'?.12:1)}
    if(q.how==='flee'){const v=h*h*2600+h*300;q.dir=q.side;x+=q.side*v*.9;y+=(q.low?1:-1)*v*.55;q.rot=lerp(q.rot,q.side*(q.low?.5:-.35),dt*6);q.set.forEach((p,i)=>{p.x+=dt*(i-1)*420;p.y-=dt*i*160})}
    if(q.how==='pass'){const v=h*h*1500+h*160;x-=q.side*v;y-=(q.low?-1:.5)*v*.4}}
  q.x=x;q.y=y;return t<HIT+1.15}
function follow(q,dt,dr,time,k){q.jt+=dt;q.rest=true;const s=q.side,go=clamp(q.jt*1.8);let p;q.rot=lerp(q.rot,dr.rot,dt*6);q.dir=s>0?-1:1;
  if(q.k==='crane'){p=on(dr,0,0);if(!q.sat){q.sat=true;for(const c of q.set){c.x+=(q.x-p[0])/q.z;c.y+=(q.y-p[1])/q.z}}q.x=p[0];q.y=p[1];const seat=[[s*330,-905],[-s*330,-905],[s*640,-520]];q.set.forEach((c,i)=>{const a=on(dr,...seat[i]),X=(a[0]-q.x)/q.z,Y=(a[1]-q.y)/q.z-22;c.x=lerp(c.x,X,Math.min(1,dt*(4-i)));c.y=lerp(c.y,Y,Math.min(1,dt*(4-i)));c.s=lerp(c.s,.86,dt*3)});return true}
  if(q.k==='kite'){q.tie=on(dr,s*300,-800);p=[q.tie[0]+(s*250+Math.sin(time*1.3)*60)*k,q.tie[1]-(360+Math.sin(time*1.9)*40)*k];q.rot=s*.2;q.z=lerp(q.z,k*.82,dt*6)}
  if(q.k==='storm')p=[dr.x+Math.sin(time)*50,dr.y-(830+Math.sin(time*1.7)*24)*k];
  if(q.k==='lamp'){p=on(dr,s*400,-640);p[1]+=60*k;q.rot=Math.sin(time*2)*.12;q.set=q.set.slice(0,1);q.set[0].tie=true}
  if(q.k==='moth'){p=on(dr,0,232);q.rot=dr.rot;q.z=lerp(q.z,k*.72,dt*5)}
  if(q.k==='blank')p=[dr.x+s*(470+Math.sin(time*.9)*24)*k,dr.y+(350+Math.sin(time*1.4)*36)*k];
  if(q.k==='carp'){const a=time*.8;p=[dr.x+s*(430+Math.cos(a)*50)*k,dr.y+(470+Math.sin(a*2)*36)*k];q.rot=Math.sin(a*2)*.12;q.z=lerp(q.z,k*.86,dt*4)}
  // 着地点へは、なめらかに寄る。着いたあとは遅れずについていく
  if(q.k!=='carp')p[1]=Math.min(p[1],WATER-(q.k==='blank'?230:130)*k);q.ox??=q.x-p[0];q.oy??=q.y-p[1];const w=(1-go)**2;q.x=p[0]+q.ox*w;q.y=p[1]+q.oy*w;return true}
