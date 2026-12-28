// 竜の絵。目だけは白いまま。顔の座標は、両目のあいだが (0,0)、1目盛りがおよそ1ドット
import{PAPER,INK,rng,canvas,brush,wash,path,curve,lerp}from'./ink.js';
export const EYE={x:196,y:-6,s:380}; // 目の描ける範囲：中心と一辺
export const HEAD={x0:-900,y0:-960,w:1800,h:1960};
// 白目の形（右向きを正にした片方。もう片方は左右を返す）
const SOCK=[[62,44],[108,-34],[186,-92],[276,-92],[344,-44],[306,40],[226,88],[132,84]];
// 白目の上のふちと下のふち（右向きの x ごとの y）。まぶたは、上のふちが下のふちまで降りて閉じる
export const X0=62,X1=344,LID=(()=>{const q=curve(SOCK,3,true),U=[],L=[];for(let x=X0;x<=X1;x++){let a=99,b=-999;for(const[u,v]of q)if(Math.abs(u-x)<4){a=Math.min(a,v);b=Math.max(b,v)}U.push(a);L.push(b)}
  const sm=a=>a.map((_,i)=>{let t=0,n=0;for(let j=Math.max(0,i-5);j<=Math.min(a.length-1,i+5);j++){t+=a[j];n++}return t/n});const u=sm(U),l=sm(L);u[0]=l[0]=44;u[X1-X0]=l[X1-X0]=-44;return[u,l]})();
export const socket=(c,m)=>path(c,SOCK.map(([x,y])=>[x*m,y]),5);
export function drawHead(scale){
  const k=canvas(HEAD.w*scale,HEAD.h*scale),c=k.getContext('2d'),r=rng(20);c.scale(scale,scale);c.translate(-HEAD.x0,-HEAD.y0);
  const J=v=>(r()-.5)*v,both=f=>{f(1);f(-1)},M=(p,m,j=6)=>p.map(([x,y])=>[x*m+J(j),y+J(j)]),B=(p,w,o={})=>brush(c,p,w,{r,...o});
  // たてがみ
  both(m=>{for(let i=0;i<46;i++){const t=i/45,a=-1.02+t*2.25,R0=300+J(40),R1=530+190*Math.sin(t*3.1)+J(140),bx=Math.cos(a),by=Math.sin(a);
      const p=[[bx*R0*.8,by*R0+90],[bx*R0*1.35,by*R0*1.1+70+J(30)],[bx*R1*.92,by*R1*.82+40+J(50)],[bx*R1*1.12,by*R1*.98-70+J(80)]];
      B(M(p,m),[26+r()*26,34+r()*20,16,1],{dry:.3+r()*.42,a:.42+r()*.5})}});
  // 角
  both(m=>{const horn=(p,w)=>{const o=curve(M(p,m,0),6),n=o.length;c.fillStyle=PAPER;for(let i=0;i<n;i++){const q=lerp(w[0],w[1],i/n)/2;c.beginPath();c.arc(o[i][0],o[i][1],q,0,7);c.fill()}
      const side=s=>o.map((q,i)=>{const e=o[Math.min(n-1,i+1)],b=o[Math.max(0,i-1)],dx=e[0]-b[0],dy=e[1]-b[1],l=Math.hypot(dx,dy)||1,v=lerp(w[0],w[1],i/n)/2*s;return[q[0]-dy/l*v,q[1]+dx/l*v]}).filter((_,i)=>i%7===0||i===n-1);
      B(side(1),[9,14,8],{dry:.15});B(side(-1),[7,9,5],{dry:.3});wash(c,side(m*.5),w[0]*.42,.09,r);
      for(let i=10;i<n-8;i+=13+r()*9|0){const q=o[i],v=lerp(w[0],w[1],i/n)/2;B([[q[0]-v*.7,q[1]+J(6)],[q[0]+J(6),q[1]+7],[q[0]+v*.6,q[1]+J(6)]],[1,4,1],{dry:.3,a:.6})}};
    horn([[250,-520],[330,-590],[420,-610],[505,-690]],[40,12]);horn([[222,-430],[150,-560],[165,-650],[130,-760]],[34,10]);
    horn([[128,-190],[180,-330],[232,-470],[300,-610],[318,-760],[392,-900]],[92,14])});
  // 耳
  both(m=>{const e=M([[330,-170],[430,-290],[560,-330],[640,-300],[560,-200],[440,-110]],m,0);c.fillStyle=PAPER;path(c,e);c.fill();wash(c,M([[400,-190],[560,-270]],m),46,.13,r);
    B(M([[330,-180],[430,-290],[560,-334],[648,-300]],m),[12,20,14,4]);B(M([[648,-300],[560,-196],[430,-100]],m),[3,12,16],{dry:.35});for(let i=0;i<7;i++)B(M([[380+i*12,-170-i*9],[470+i*14,-225-i*8]],m),[7,1],{dry:.4,a:.7})});
  // 下あごと口の中
  const jaw=[[-250,400],[-214,560],[-120,664],[0,696],[120,664],[214,560],[250,400],[0,380]];c.fillStyle=PAPER;path(c,jaw);c.fill();
  c.fillStyle='#1c1b20';path(c,[[-222,400],[-190,520],[-104,598],[0,618],[104,598],[190,520],[222,400],[0,360]]);c.fill();
  c.fillStyle='#c9c7c2';path(c,[[-92,520],[-60,478],[0,500],[60,478],[92,520],[62,590],[0,606],[-62,590]]);c.fill();B([[0,508],[2,556],[0,596]],[2,7,2],{a:.6});wash(c,[[-60,585],[60,585]],34,.25,r);
  both(m=>{for(const[x,h]of[[60,34],[104,40],[150,64]]){c.fillStyle=PAPER;c.beginPath();c.moveTo((x-17)*m,618-x*.42);c.quadraticCurveTo(x*m,600-x*.42-h,(x+3)*m,586-x*.42-h);c.quadraticCurveTo((x+16)*m,600-x*.5,(x+19)*m,606-x*.5);c.fill()}
    B(M([[256,388],[218,560],[122,668],[0,700]],m),[16,24,18,12],{dry:.2});
    // あごひげ
    for(let i=0;i<17;i++){const x=16+i*13,y=694-i*i*.42;B(M([[x,y-8],[x+16+J(20),y+78],[x*1.25+J(36),y+150+J(60)],[x*1.1+J(80),y+210-i*5+J(60)]],m),[15+r()*10,18,9,1],{dry:.3+r()*.3,a:.85})}});
  // ほおのとげ（付け根は顔の面で隠れる）
  both(m=>{for(const[x,y,l,a]of[[380,40,190,-.12],[372,120,215,.16],[340,212,200,.42],[318,308,170,.66]]){const e=[[x-34,y-26],[x+l*.55*Math.cos(a),y-14+l*.5*Math.sin(a)],[x+l*Math.cos(a),y+l*Math.sin(a)*.8-30],[x+l*.5*Math.cos(a),y+34+l*.5*Math.sin(a)],[x-34,y+30]];c.fillStyle=PAPER;path(c,M(e,m,0));c.fill();B(M(e.slice(0,3),m),[8,15,3]);B(M(e.slice(2),m),[3,12,14],{dry:.3});wash(c,M([e[0],e[2]],m),22,.12,r)}});
  // 顔の面
  const face=[[0,-268],[130,-250],[262,-214],[372,-130],[404,0],[372,140],[330,256],[318,372],[262,446],[150,432],[72,462],[0,470]];
  c.fillStyle=PAPER;path(c,[...face,...face.slice(1,-1).reverse().map(([x,y])=>[-x,y])]);c.fill();
  both(m=>{wash(c,M([[372,-90],[372,110],[322,280]],m),92,.075,r);wash(c,M([[60,60],[84,170],[110,250]],m),50,.10,r);wash(c,M([[90,-120],[210,-182],[330,-140]],m),50,.13,r);wash(c,M([[190,150],[270,220],[250,330]],m),56,.06,r);wash(c,M([[60,-230],[180,-226]],m),50,.10,r)});
  // 額のうろこ
  for(let y=0;y<4;y++)for(let x=-2-(y%2?.5:0);x<=2.6;x++){const X=x*44,Y=-250+y*36;if(Math.abs(X)<112-y*17)B([[X-21,Y],[X-12,Y+22],[X,Y+30],[X+12,Y+22],[X+21,Y]],[2,6,8,6,2],{dry:.2,a:.75})}
  both(m=>{for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=336-j*34-i*9+(i%2)*10,y=128+i*42+j*7;if(x>236)B(M([[x+17,y-10],[x-9,y-6],[x-17,y+8],[x-9,y+22],[x+15,y+27]],m,2),[1,5,7,5,1],{dry:.25,a:.62-j*.13})}
    for(let i=0;i<15;i++){const x=70+i*13;B(M([[x,-214-J(16)],[x+10+J(14),-276],[x+26+i*3+J(26),-350-J(50)]],m),[3,24,17,1],{dry:.2+r()*.3,a:.9})}});
  both(m=>{
    // ほおの輪郭と、口の端
    B(M([[372,-120],[410,0],[376,140],[332,262],[336,344],[300,420]],m),[10,20,26,16,20,8],{dry:.2});
    B(M([[0,470],[72,462],[150,432],[258,450],[330,392],[352,330]],m),[20,24,26,30,20,4],{dry:.12});
    // きば
    c.fillStyle=PAPER;const fang=(x,w,h)=>{c.beginPath();c.moveTo((x-w)*m,436);c.quadraticCurveTo((x-w*.5)*m,436+h*.7,(x+w*.5)*m,440+h);c.quadraticCurveTo((x+w*.9)*m,440+h*.5,(x+w)*m,440);c.closePath();c.fill();B([[(x-w)*m,440],[(x-w*.5)*m,440+h*.62],[(x+w*.5)*m,440+h]],[7,6,2],{dry:.1});B([[(x+w*.5)*m,440+h],[(x+w*.95)*m,440+h*.5],[(x+w)*m,440]],[2,5,6],{dry:.1})};
    fang(196,24,134);fang(118,14,52);fang(74,11,40);
    // 鼻すじ、しわ
    B(M([[58,40],[74,120],[92,190],[132,244]],m),[6,16,14,5],{dry:.3});
    for(let i=0;i<5;i++)B(M([[4,96+i*33],[36+i*3,86+i*33],[66+i*8,104+i*34]],m),[3,11-i,2],{dry:.2,a:.85});
    // 小鼻と鼻の穴
    const nose=[[20,300],[60,262],[132,250],[196,288],[204,350],[150,392],[84,392],[36,372]];c.fillStyle=PAPER;path(c,M(nose,m,0));c.fill();wash(c,M([[90,280],[170,320],[140,370]],m),44,.10,r);
    B(M([[14,322],[58,260],[132,246],[200,288],[208,352],[150,398]],m),[8,18,24,26,20,5],{dry:.12});B(M([[0,398],[44,384],[88,404],[150,398]],m),[14,12,10,4],{dry:.1});
    c.fillStyle=INK;path(c,M([[58,352],[76,316],[122,304],[158,330],[142,362],[96,358]],m,0));c.fill();
    B(M([[226,300],[262,330],[254,390]],m),[3,10,3],{dry:.3,a:.8});
    // 目の下のしわ
    B(M([[86,120],[170,140],[270,116],[340,52]],m),[3,13,12,3],{dry:.35,a:.85});B(M([[150,176],[230,176],[300,132]],m),[2,8,2],{dry:.4,a:.7});
    // 白目
    c.save();c.shadowColor='rgba(20,20,26,.35)';c.shadowBlur=20*scale;c.fillStyle='#fbfaf7';socket(c,m);c.fill();c.restore();
    c.save();socket(c,m);c.clip();wash(c,M([[60,-60],[190,-112],[340,-80]],m),34,.10,r);c.restore();
    B(M([[34,70],[62,44],[108,-36],[186,-95],[276,-95],[346,-46],[388,-52]],m,3),[5,14,24,28,24,18,2],{dry:.06});B(M([[62,46],[132,86],[226,92],[308,42],[346,-44]],m,3),[6,11,13,10,4],{dry:.1});
    // まゆ
    for(let i=0;i<30;i++){const t=i/29,x=36+t*320,y=-92-Math.sin(t*2.5)*88+t*12;B(M([[x,y+8],[x+36+t*26,y-34-t*34+J(18)],[x+92+t*66+J(24),y-46-t*78+J(38)]],m),[24+r()*12,22,1],{dry:.12+r()*.36,a:.92})}
    B(M([[22,-62],[70,-112],[190,-164],[330,-134]],m),[22,36,34,8],{dry:.12});
  });
  B([[-26,-96],[0,-60],[26,-96]],[4,12,4],{dry:.2});B([[-20,-46],[0,-22],[20,-46]],[3,9,3],{dry:.2});
  return k}
// 胴。横に長い帯で作り、動かすときに曲げる。左が頭側、右が尾側。上が背びれ、下が腹
export const BODY={w:3200,pad:80,h:900,y:480,half:260};
export function drawBody(scale){const W=BODY.w,F=W+BODY.pad,k=canvas(F*scale,BODY.h*scale),c=k.getContext('2d'),r=rng(7);c.scale(scale,scale);const top=BODY.y-BODY.half,bot=BODY.y+BODY.half,B=(p,w,o={})=>brush(c,p,w,{r,step:7,...o});
  // 背びれ：尾のほうへなびく炎のような毛
  for(let x=-160;x<F;x+=62){const h=78+r()*96;for(let q=0;q<3;q++){const a=x+q*17+r()*10,H=h*(1-q*.2);B([[a,top+26],[a+34,top-H*.45],[a+78+r()*20,top-H*.8],[a+150+r()*54,top-H]],[44,42,22,1],{dry:.1+r()*.3,a:.94})}}
  c.fillStyle=PAPER;c.fillRect(0,top,F,bot-top);c.save();c.beginPath();c.rect(0,top,F,bot-top);c.clip();
  const belly=bot-128;
  // うろこ：丸い縁が尾のほうを向いて重なる。背に近いほど大きく濃い
  let y=top-6;for(let j=0;j<8;j++){const h=64-j*4.2,a=.95-j*.075;for(let x=-80+(j%2)*32;x<F;x+=64){const m=y+h/2;B([[x,y],[x+34,y+3],[x+54,m],[x+34,y+h-3],[x,y+h]],[2,8,12-j*.8,8,2],{dry:.12,a});if(j<5)B([[x+4,m],[x+26,m]],[5,1],{dry:.4,a:a*.6});if(j<3)wash(c,[[x+14,m],[x+30,m]],22,.05,r)}y+=h*.80}
  // 腹の板
  c.fillStyle=PAPER;c.fillRect(0,belly,F,bot-belly);for(let x=-60;x<F;x+=50){B([[x,belly],[x+30,belly+50],[x+26,belly+92],[x+2,bot]],[4,11,9,5],{dry:.2,a:.85});wash(c,[[x+18,belly+30],[x+18,belly+96]],20,.05,r)}
  // 丸み：背と腹の縁を暗く、中ほどを明るく
  const g=c.createLinearGradient(0,top,0,bot);[[0,.62],[.16,.34],[.4,.05],[.56,0],[.74,.10],[.76,.26],[.86,.08],[1,.42]].forEach(([t,a])=>g.addColorStop(t,`rgba(24,24,32,${a})`));c.fillStyle=g;c.fillRect(0,top,F,bot-top);c.restore();
  const line=(y,w)=>{const p=[];for(let x=0;x<=F;x+=80)p.push([x,y+(r()-.5)*8]);B(p,p.map(()=>w*(.75+r()*.5)),{dry:.1})};line(top+4,24);line(belly,10);line(bot-6,24);
  return k}
// 首に生える長い毛の束。付け根が (0,0) で、右へなびく
export const MANE={x0:-40,y0:-210,w:820,h:420};
export function drawMane(scale){const k=canvas(MANE.w*scale,MANE.h*scale),c=k.getContext('2d'),r=rng(31);c.scale(scale,scale);c.translate(-MANE.x0,-MANE.y0);
  for(let i=0;i<17;i++){const a=(i/16-.5),l=330+r()*400,p=[[0,a*120],[l*.3,a*190+(r()-.5)*40],[l*.68,a*260+(r()-.5)*80-30],[l,a*300+(r()-.5)*130-70]];if(i%2)brush(c,p,[30,40,22,1],{r,dry:.05,a:1,col:PAPER});brush(c,p,[12+r()*14,20+r()*8,12,1],{r,dry:.3+r()*.4,a:.55+r()*.4})}return k}
// 前あし。付け根が (0,0)
export const LEG={x0:-90,y0:-250,w:760,h:640};
export function drawLeg(scale){const k=canvas(LEG.w*scale,LEG.h*scale),c=k.getContext('2d'),r=rng(3);c.scale(scale,scale);c.translate(-LEG.x0,-LEG.y0);const B=(p,w,o={})=>brush(c,p,w,{r,...o});
  // ひじの毛
  for(let i=0;i<9;i++)B([[150+i*10,-40-i*4],[120+i*6,-120-i*3],[40+i*14+r()*20,-200-r()*34]],[34,28,1],{dry:.2+r()*.3});
  const limb=[[-60,-130],[70,-150],[190,-108],[268,-10],[318,92],[300,150],[236,166],[176,112],[96,86],[-60,130]];c.fillStyle=PAPER;path(c,limb);c.fill();c.save();path(c,limb);c.clip();
  for(let j=0;j<7;j++)for(let i=0;i<9;i++){const x=-60+i*46+(j%2)*23,y=-150+j*38+(i>4?(i-4)*26:0);B([[x,y],[x+22,y+3],[x+32,y+20],[x+20,y+36],[x,y+40]],[1,6,8,6,1],{dry:.15,a:.8})}
  wash(c,[[-40,-120],[120,-130],[250,-20]],70,.17,r);wash(c,[[-40,120],[110,86],[230,150]],40,.13,r);c.restore();
  B([[-60,-130],[70,-152],[192,-110],[272,-10],[322,96]],[18,28,28,22,12]);B([[-60,130],[96,88],[178,116],[238,168]],[14,22,20,10],{dry:.2});
  // 指と爪
  for(const[a,l]of[[2.35,150],[-.62,176],[-.02,214],[.62,206]]){const x=286,y=128,q=(d,b)=>[x+Math.cos(a+b)*d,y+Math.sin(a+b)*d],toe=[q(8,-1.2),q(l*.34,-.42),q(l*.62,-.2),q(l*.72,.02),q(l*.56,.26),q(l*.3,.56),q(8,1.3)];c.fillStyle=PAPER;path(c,toe);c.fill();wash(c,[q(l*.2,0),q(l*.55,0)],26,.15,r);B(toe.slice(0,4),[12,19,17,8]);B(toe.slice(3),[8,13,13,8],{dry:.25});for(const t of[.3,.45])B([q(l*t,-.32),q(l*(t+.05),0),q(l*t,.32)],[2,7,2],{a:.75});
    B([q(l*.6,-.02),q(l*.88,-.16),q(l*1.12,-.06),q(l*1.3,.17)],[34,32,19,1],{dry:.02,a:1})}
  return k}
