// 壁の外の景色。単位は竜の顔と同じ。空の高い所に月、右に鐘、左に松、下に池
import{PAPER,INK,rng,canvas,brush,wash,path,clamp}from'./ink.js';
export const GROUND=1500,WATER=2350;
export const SPOT={moon:[0,-5600],bell:[5200,260],pine:[-5200,420],pond:[0,WATER],you:[300,-2300],cloud:[1500,-3000],peak:[-2500,-1700]};
let S=null;
const mk=(w,h,sc,f)=>{const k=canvas(w*sc,h*sc),c=k.getContext('2d');c.scale(sc,sc);f(c);return{k,w,h}};
export function build(){if(S)return S;const r=rng(11);const B=(c,p,w,o={})=>brush(c,p,w,{r,...o});S={};
  // 山なみ：上の縁が濃く、下へ霧に消える
  const hills=(seed,top,dark)=>mk(3200,900,.5,c=>{const q=rng(seed),p=[];for(let i=0;i<=16;i++)p.push([i*200,(i%2?top+q()*150:top+190+q()*190)]);p[16][1]=p[0][1];
    c.beginPath();c.moveTo(0,900);p.forEach(([x,y],i)=>{if(!i)c.lineTo(x,y);else{const[a,b]=p[i-1];c.bezierCurveTo(a+80,b+(q()-.5)*60,x-80,y+(q()-.5)*60,x,y)}});c.lineTo(3200,900);c.closePath();const g=c.createLinearGradient(0,top,0,860);g.addColorStop(0,`rgba(28,30,40,${dark})`);g.addColorStop(.55,`rgba(28,30,40,${dark*.28})`);g.addColorStop(1,'rgba(28,30,40,0)');c.fillStyle=PAPER;c.fill();c.fillStyle=g;c.fill();
    c.globalCompositeOperation='source-atop';for(let i=0;i<34;i++){const x=q()*3200,y=top+70+q()*200,d=q()<.5?-1:1;brush(c,[[x,y],[x+d*50,y+70],[x+d*(120+q()*90),y+150+q()*60]],[4,46,2],{r:q,dry:.78,a:dark*.42})}
    c.globalCompositeOperation='destination-out';const f=c.createLinearGradient(0,560,0,900);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=f;c.fillRect(0,560,3200,340)});
  S.far=hills(5,170,.30);S.near=hills(9,150,.62);
  S.moon=mk(2400,2400,.4,c=>{const g=c.createRadialGradient(1200,1200,540,1200,1200,1180);g.addColorStop(0,'rgba(34,36,50,.5)');g.addColorStop(.35,'rgba(34,36,50,.2)');g.addColorStop(1,'rgba(34,36,50,0)');c.fillStyle=g;c.fillRect(0,0,2400,2400);c.translate(300,300);c.fillStyle='#fdfcf8';c.beginPath();c.arc(900,900,560,0,7);c.fill();for(const[x,y,q]of[[740,760,130],[1010,1020,170],[1060,700,80]])wash(c,[[x,y],[x+60,y+20]],q,.05,r)});
  // 瑞雲
  S.cloud=mk(1300,560,.5,c=>{const spiral=(x,y,R,d)=>{const p=[];for(let i=0;i<=26;i++){const t=i/26,a=t*8.2*d+(d>0?3.1:0);p.push([x+Math.cos(a)*R*(1-t*.88),y+Math.sin(a)*R*(1-t*.88)])}return p};
    const bl=[[330,270,150],[560,200,175],[800,260,150],[1010,330,105],[160,350,90]];c.fillStyle=PAPER;for(const[x,y,q]of bl){c.beginPath();c.arc(x,y,q,0,7);c.fill()}c.fillRect(120,300,960,130);
    for(const[x,y,q]of bl){wash(c,[[x-q*.3,y+q*.45],[x+q*.4,y+q*.5]],q*.6,.11,r);B(c,spiral(x,y,q,x>600?-1:1),[4,17,13,8,3],{dry:.25})}
    B(c,[[20,440],[300,424],[620,440],[960,418],[1270,436]],[2,15,9,16,1],{dry:.4});B(c,[[180,486],[520,474],[900,490]],[1,10,1],{dry:.5})});
  // 鐘つき堂
  S.tower=mk(1900,2000,.5,c=>{const x=950,box=(p,a=.16)=>{c.fillStyle=PAPER;c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.closePath();c.fill();wash(c,[p[0],p[2]],70,a,r)};
    box([[330,1720],[1570,1720],[1680,1990],[220,1990]]);for(let j=0;j<3;j++){B(c,[[320-j*38,1722+j*88],[950,1716+j*88],[1580+j*38,1722+j*88]],[14,18,14]);for(let i=0;i<7;i++)B(c,[[380+i*190+(j%2)*90,1724+j*88],[376+i*190+(j%2)*90,1806+j*88]],[5,8],{dry:.4})}
    for(const s of[-1,1])for(const[d,w]of[[520,64],[430,40]]){box([[x+s*d-w/2,640],[x+s*d+w/2,640],[x+s*(d+36)+w/2,1722],[x+s*(d+36)-w/2,1722]],.12);B(c,[[x+s*d-w/2,640],[x+s*(d+36)-w/2,1722]],[14,18],{dry:.2});B(c,[[x+s*d+w/2,640],[x+s*(d+36)+w/2,1722]],[10,15],{dry:.35})}
    box([[380,690],[1520,690],[1520,770],[380,770]]);B(c,[[370,690],[1530,690]],20);B(c,[[370,770],[1530,770]],16);
    const roof=[[950,120],[1120,150],[1180,330],[1400,520],[1840,610],[1760,690],[950,660],[140,690],[60,610],[500,520],[720,330],[780,150]];c.fillStyle='#d9d8d4';path(c,roof,10);c.fill();c.save();path(c,roof,10);c.clip();for(let i=-14;i<=14;i++)B(c,[[950+i*14,130],[950+i*30,360],[950+i*62,680]],[4,9,16],{dry:.28,a:.85});c.restore();
    B(c,[[60,604],[500,520],[730,330],[780,140]],[34,22,18,14]);B(c,[[1840,604],[1400,520],[1170,330],[1120,140]],[34,22,18,14]);B(c,[[50,606],[140,694],[950,664],[1760,694],[1850,606]],[20,34,26,34,20]);B(c,[[740,132],[950,112],[1160,132]],[26,38,26])});
  S.bell=mk(520,720,.6,c=>{const p=[[260,60],[392,96],[430,260],[440,470],[486,660],[260,694],[34,660],[80,470],[90,260],[128,96]];B(c,[[232,64],[228,14],[292,14],[288,64]],20);c.fillStyle='#a9a9ab';path(c,p);c.fill();c.save();path(c,p);c.clip();wash(c,[[120,120],[90,640]],110,.30,r);wash(c,[[430,140],[450,640]],70,.16,r);for(const y of[190,205,430,446,600])B(c,[[60,y],[260,y+18],[470,y]],[8,11,8],{dry:.2});for(const s of[-1,1])for(let i=0;i<9;i++){c.fillStyle=INK;c.beginPath();c.arc(260+s*(56+i%3*36),240+(i/3|0)*58,10,0,7);c.fill()}c.restore();B(c,[...p.slice(6),...p.slice(0,1)],[26,16,16,18,16]);B(c,p.slice(0,6),[16,18,16,16,24,28])});
  // 松
  const pine=bare=>mk(2600,2300,.5,c=>{const bough=(p,w)=>{c.save();B(c,p,w,{dry:.16});c.restore();const s=p.length;for(let i=0;i<60*s;i++){const t=r()*(s-1),k=t|0,f=t-k,a=p[k],b=p[Math.min(s-1,k+1)],W=(w[0]*(1-t/(s-1))+w[w.length-1]*t/(s-1))*.4,x=a[0]+(b[0]-a[0])*f+(r()-.5)*W*2,y=a[1]+(b[1]-a[1])*f+(r()-.5)*W;c.strokeStyle='rgba(225,224,220,.5)';c.lineWidth=2+r()*3;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*22,y+20+r()*26);c.stroke()}};
    bough([[1240,2290],[1330,1900],[1190,1500],[1340,1080],[1250,700]],[210,170,140,104,60]);bough([[1230,1560],[900,1400],[560,1430],[300,1310]],[92,64,44,20]);bough([[1330,1120],[1700,960],[2060,1000],[2330,880]],[84,58,40,18]);bough([[1280,860],[1000,640],[760,620]],[58,38,16]);
    if(bare)return;const fan=(x,y,R)=>{wash(c,[[x-R*.7,y-R*.1],[x+R*.7,y-R*.1]],R*.7,.13,r);for(let i=0;i<R*1.0;i++){const a=-3.3+r()*3.5,l=R*(.55+r()*.5),X=x+(r()-.5)*R*1.5,Y=y+(r()-.5)*R*.3;c.strokeStyle=INK;c.globalAlpha=.45+r()*.5;c.lineWidth=2+r()*3.4;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+Math.cos(a)*l*.5,Y+Math.sin(a)*l*.34-8,X+Math.cos(a)*l,Y+Math.sin(a)*l*.62);c.stroke()}c.globalAlpha=1};
    for(const[x,y,q]of[[330,1290,190],[620,1330,210],[900,1300,190],[2300,860,190],[2020,920,220],[1720,890,190],[740,580,190],[1000,560,210],[1260,560,250],[1500,680,180],[1230,380,190]])fan(x,y,q)});S.pine=pine(false);S.bare=pine(true);
  // いちばん高い山。竜があごをのせる
  S.peak=mk(3400,1900,.4,c=>{const p=[[1700,70],[1890,170],[2060,420],[2330,640],[2560,1010],[2950,1330],[3390,1890],[10,1890],[460,1350],[830,1040],[1040,700],[1330,440],[1510,170]];c.fillStyle='#dfded9';path(c,p,14);c.fill();c.save();path(c,p,14);c.clip();for(let i=0;i<54;i++){const x=1700+(r()-.5)*2500,y=300+Math.abs(x-1700)*.72+r()*640,d=x<1700?-1:1;B(c,[[x,y-120],[x+d*50,y+40],[x+d*150,y+260]],[6,70,3],{dry:.72,a:.6})}for(let i=0;i<9;i++)B(c,[[1700+(i-4)*26,110+Math.abs(i-4)*26],[1700+(i-4)*74,380],[1700+(i-4)*150,820]],[6,26,3],{dry:.55});c.restore();
    B(c,[[460,1350],[830,1040],[1040,700],[1330,440],[1510,170],[1700,70],[1890,170],[2060,420],[2330,640],[2560,1010],[2950,1330]],[5,20,30,34,34,28,36,30,32,22,5],{dry:.18});
    c.globalCompositeOperation='destination-out';const g=c.createLinearGradient(0,1100,0,1850);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=g;c.fillRect(0,1100,3400,800)}); // すそは霧に消える
  // 目の光の粒
  S.star=mk(120,120,1,c=>{c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?13:56;c[i?'lineTo':'moveTo'](60+Math.cos(a)*q,60+Math.sin(a)*q)}c.closePath();c.fillStyle='#fffefb';c.fill();c.lineWidth=5;c.lineJoin='round';c.strokeStyle=INK;c.stroke()});
  return S}
export const put=(c,s,x,y,k=1)=>c.drawImage(s.k,x-s.w*k/2,y-s.h*k/2,s.w*k,s.h*k);
const CL=[[-1700,-500,1],[1500,-900,1.1],[-600,-1900,.9],[1300,-2500,1.2],[-1500,-3300,1.2],[700,-3900,1],[-1100,-4900,1.1],[1500,-5200,1],[-3200,-1000,1.1],[3100,-1200,1],[-3700,-2600,1.2],[3500,-3000,1.3],[2500,300,.8],[-2700,400,.9]];
// 竜の後ろの景色。cam：{x,y,z}、VW,VH：画面の大きさ
export function back(c,cam,VW,VH,t,ev){build();c.fillStyle=PAPER;c.fillRect(0,0,VW,VH);const sky=clamp((-cam.y-600)/4200);if(sky>0){c.fillStyle=`rgba(40,43,58,${sky*.34})`;c.fillRect(0,0,VW,VH)}
  const layer=(s,p,y,k)=>{const w=s.w*k*cam.z,X=VW/2-cam.x*p*cam.z,Y=VH/2+(y-cam.y*p)*cam.z;let x=((X%w)-w)%w;if(Y>VH||Y+s.h*k*cam.z<0)return;for(;x<VW;x+=w)c.drawImage(s.k,x,Y,w+1,s.h*k*cam.z)};
  layer(S.far,.35,-560,1.5);layer(S.near,.6,-60,1.5);
  c.save();c.translate(VW/2,VH/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  put(c,S.moon,SPOT.moon[0],SPOT.moon[1]);if(ev.hole)hole(c,clamp((t-ev.hole)*5));CL.forEach(([x,y,k],i)=>put(c,S.cloud,x+Math.sin(t*.25+i)*60,y,k));
  c.fillStyle='rgba(30,32,42,.16)';c.fillRect(cam.x-VW/cam.z,GROUND+130,VW/cam.z*2,14);
  put(c,S.tower,5200,GROUND+130-1000);const sw=ev.bell?Math.sin((t-ev.bell)*4.2)*(ev.soft?.2:.42)*Math.exp(-(t-ev.bell)*.34):0,q=ev.off?t-ev.off:0;c.save();c.translate(5200+q*1500,300-q*900+q*q*520);c.rotate(ev.off?q*4.4:sw);c.drawImage(S.bell.k,-260,-40,520,720);c.restore();
  put(c,ev.bare?S.bare:S.pine,-5200,GROUND+130-1130);c.restore()}
// 月にあいた穴と、ひび
function hole(c,k){const[x,y]=SPOT.moon,r=rng(8),n=22;c.save();c.translate(x,y);c.scale(k,k);c.strokeStyle=INK;c.lineCap='round';for(let i=0;i<11;i++){let a=i/11*6.283+r()*.3,X=Math.cos(a)*270,Y=Math.sin(a)*270;c.lineWidth=11;c.beginPath();c.moveTo(X,Y);while(X*X+Y*Y<530*530){a+=(r()-.5)*.9;X+=Math.cos(a)*80;Y+=Math.sin(a)*80;c.lineTo(X,Y)}c.stroke()}
  c.beginPath();for(let i=0;i<n;i++){const a=i/n*6.283,q=i%2?300+r()*50:235+r()*40;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fillStyle='#6f7079';c.fill();c.lineWidth=12;c.stroke();c.restore()}
// 竜の手前に来るもの：あごをのせる雲と山、裏にかくれるときの月
export function near(c,cam,VW,VH,t,ev){const w=VW/cam.z/2,h=VH/cam.z/2,see=(x,y,a,b)=>Math.abs(x-cam.x)<w+a&&Math.abs(y-cam.y)<h+b;c.save();c.translate(VW/2,VH/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  let[x,y]=SPOT.cloud;if(ev.land==='cloud'&&see(x,y+700,1500,700)){put(c,S.cloud,x-560,y+760+Math.sin(t*.8)*10,1.5);put(c,S.cloud,x+520,y+790+Math.sin(t*.7+2)*10,1.55);put(c,S.cloud,x,y+800+Math.sin(t*.9+1)*12,1.7)}
  [x,y]=SPOT.peak;if(ev.land==='peak'&&see(x,y+1150,1700,1000))put(c,S.peak,x,y+360+950-70);
  if(ev.hide){const[x,y]=SPOT.moon;c.beginPath();c.arc(x,y,560,0,7);c.clip();put(c,S.moon,x,y)}c.restore()}
// 竜の手前：池。水面より下を隠す
export function front(c,cam,VW,VH,t,ev){const w=VW/cam.z,h=VH/cam.z;if(cam.y+h/2<WATER-60)return;c.save();c.translate(VW/2,VH/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  const g=c.createLinearGradient(0,WATER,0,WATER+1300);g.addColorStop(0,'rgba(236,236,234,.97)');g.addColorStop(.12,'rgba(206,207,210,.98)');g.addColorStop(1,'rgba(120,122,132,1)');c.fillStyle=g;c.beginPath();const x0=cam.x-w/2-20,x1=cam.x+w/2+20;c.moveTo(x0,WATER+3000);for(let x=x0;x<=x1;x+=30)c.lineTo(x,WATER+Math.sin(x*.006+t*1.6)*9);c.lineTo(x1,WATER+3000);c.fill();
  c.strokeStyle=INK;c.lineCap='round';for(let i=0;i<34;i++){const y=WATER+30+i*i*1.5,l=90+i*13,x=((i*733+Math.sin(t*.5+i)*40)%2800)-1400;c.globalAlpha=.5-i*.011;c.lineWidth=4+i*.2;c.beginPath();c.moveTo(x-l,y);c.quadraticCurveTo(x,y-12-6*Math.sin(t+i),x+l,y);c.stroke()}
  if(ev.pond)for(let i=0;i<4;i++){const q=(t-ev.pond)*.42-i*.35,m=((q%1.4)+1.4)%1.4;if(q<0)continue;c.globalAlpha=clamp(1-m/1.4)*.75;c.lineWidth=9;c.beginPath();c.ellipse(ev.px||0,WATER+26,300+m*1000,30+m*120,0,0,7);c.stroke()}
  c.restore()}
