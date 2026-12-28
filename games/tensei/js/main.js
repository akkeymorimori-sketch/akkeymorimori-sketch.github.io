import{PAPER,INK,RED,rng,clamp,lerp,canvas,paper,curve}from'./ink.js';
import{EYE,HEAD,BODY,LEG,MANE,socket,X0,X1,LID,drawHead,drawBody,drawLeg,drawMane}from'./dragon.js';
import{MAXP,LO,HI,measure,dragonOf,tell}from'./logic.js';
import{build,back,front,put,SPOT,WATER}from'./world.js';
import*as snd from'./sound.js';
const $=i=>document.getElementById(i),cv=$('c'),c=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,D=1,tall=true;
// ---- 絵の用意
const HS=1.5,head=drawHead(HS),headS=canvas(HEAD.w*.5,HEAD.h*.5),BS=.55,body=drawBody(BS),leg=drawLeg(.7),mane=drawMane(.6),wall=paper(1100,1100,4,'#ebeae6');
headS.getContext('2d').drawImage(head,0,0,headS.width,headS.height);
// ---- 描いた目
// 描いた絵は、描いたまま目にくっついている。太さも形も変えず、ふちも足さない。分けるのは次の3つだけ
// iris：白目の中だけにある線（黒目。目を動かすと一緒に動く）　acc：メガネ（ずれたり落ちたりする）　art：それ以外
const Q=2,K=EYE.s/1000,EB=EYE.s*(HI-LO)/1000,EC=EB*Q,KEY='tensei.draft';
const eyes={};for(const m of[-1,1])eyes[m]={m,st:[],art:canvas(EC,EC),iris:canvas(EC,EC),lid:canvas(EC,EC),lidK:-1,acc:canvas(EC,EC),accH:canvas(EC,EC),as:[],ls:[],fs:[],patch:false};
const ctxOf=k=>{const g=k.getContext('2d');g.setTransform(K*Q,0,0,K*Q,-LO*K*Q,-LO*K*Q);return g};
let order=[];                                              // 一筆戻すための、描いた順
const COL=['#121217','#121217','#fdfcf9',RED];
// 線を1区間ずつ置く。丸をつなぐので、ゆっくり描くほど濃く太くなる
function seg(g,s,i){const p=s.p,a=Math.max(0,i-3);g.strokeStyle=g.fillStyle=COL[s.t];g.lineCap='round';const x0=p[a],y0=p[a+1],x1=p[i],y1=p[i+1],r0=p[a+2],r1=p[i+2],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/Math.max(1,Math.min(r0,r1)*.35)));
  const put=k=>{g.beginPath();for(let q=1;q<=n;q++){const u=q/n,x=lerp(x0,x1,u),y=lerp(y0,y1,u),r=Math.max(1,lerp(r0,r1,u)*k);g.moveTo(x+r,y);g.arc(x,y,r,0,7)}g.fill()};
  if(s.t!==3)return put(1);
  // 紅：ごく薄い丸を細かく重ねてにじませる。墨の上では透け、白の上では染まる
  g.save();g.globalCompositeOperation='multiply';const len=Math.hypot(x1-x0,y1-y0),N=i?Math.max(1,Math.ceil(len/Math.max(1.5,r1*.15))):1,thin=i?Math.min(1,len/N/Math.max(1.5,r1*.15)):1;
  for(const[k,a]of[[1.3,.018],[1,.036],[.62,.05]]){g.globalAlpha=i?a*thin:a*6;for(let q=1;q<=N;q++){const u=q/N;g.beginPath();g.arc(lerp(x0,x1,u),lerp(y0,y1,u),Math.max(1,lerp(r0,r1,u)*k),0,7);g.fill()}}g.restore()}
// 絵の点 → 顔の座標
const faceX=(m,x)=>m*EYE.x+(x-500)*K,faceY=y=>EYE.y+(y-500)*K;
// 目の中心からの離れ方。白目のふちが1
const away=(m,x,y)=>Math.hypot((x-500-18*m)/371,(y-516)/242);
function inner(m,s){for(let i=0;i<s.p.length;i+=3)if(away(m,s.p[i],s.p[i+1])+s.p[i+2]/300>.97)return false;return true}
function redraw(e,split=false){const a=ctxOf(e.art),b=ctxOf(e.iris),w=ctxOf(e.acc),h=ctxOf(e.accH);for(const g of[a,b,w,h])g.clearRect(LO,LO,HI-LO,HI-LO);hiKey='';e.lidK=-1;
  e.st.forEach((s,j)=>{const worn=split&&e.as.includes(j),g=!split?a:worn?w:e.ls.includes(j)||e.fs.some(q=>q[0]===j)?null:!e.patch&&inner(e.m,s)?b:a;if(!g)return;
    if(worn&&s.t!==2){const q={t:2,p:s.p.map((v,i)=>i%3===2?v+10:v)};for(let i=0;i<q.p.length;i+=3)seg(h,q,i)}
    for(let i=0;i<s.p.length;i+=3)seg(g,s,i)})}
// まぶた。o=1で開き、0で閉じる。目じりと目がしらは動かない
const lidAt=(k,x)=>{const v=clamp(Math.abs(x)-X0,0,X1-X0-.001),i=v|0;return lerp(LID[k][i],LID[k][i+1],v-i)};
const fall=(x,o)=>{x=Math.abs(x);return (lidAt(1,x)-lidAt(0,x))*(1-o)*soft((x-X0)/46)*soft((X1-x)/40)},RIM=14,FOLD=46;
function opening(g,m,o){g.beginPath();for(let x=X0;x<=X1;x+=6)g.lineTo(m*x,lerp(lidAt(1,x),lidAt(0,x),o));for(let x=X1;x>=X0;x-=6)g.lineTo(m*x,lidAt(1,x));g.closePath()}
// 目のまわりの絵。ふちに引いた線は太さを変えずに降り、そのすぐ上はまぶたの皮のように伸びる。二重の線より上は動かない。
// 同じ開き具合なら作り直さない
function lidArt(g,e,o){const m=e.m,X=m*EYE.x-EB/2,Y=EYE.y-EB/2;o=Math.round(o*50)/50;if(o>.98)return g.drawImage(e.art,X,Y,EB,EB);
  if(e.lidK!==o){e.lidK=o;const c=e.lid.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,e.lid.width,e.lid.height);c.setTransform(Q,0,0,Q,-X*Q,-Y*Q);
    const far=m*2000,line=(f,a,b)=>{for(let x=a;a<b?x<=b:x>=b;x+=a<b?4:-4)c.lineTo(m*x,f(x));c.lineTo(m*b,f(b))},top=x=>lidAt(0,x)-FOLD,low=x=>lidAt(0,x)+fall(x,o);
    c.save();c.beginPath();c.moveTo(-far,-2000);c.lineTo(-far,top(X0));line(top,X0,X1);c.lineTo(far,top(X1));c.lineTo(far,-2000);c.closePath();
    c.moveTo(-far,top(X0));c.lineTo(m*X0,top(X0));line(low,X0,X1);c.lineTo(m*X1,top(X1));c.lineTo(far,top(X1));c.lineTo(far,2000);c.lineTo(-far,2000);c.closePath();c.clip();c.drawImage(e.art,X,Y,EB,EB);c.restore();
    for(let x=X0;x<X1;x++){const u=lidAt(0,x+.5),v=u+fall(x+.5,o),l=m>0?x:-x-1,put=(a,b,t,w)=>c.drawImage(e.art,(l-X)*Q,(a-Y)*Q,Q,(b-a)*Q,l,t,1.15,w-t);put(u-FOLD,u-RIM,u-FOLD,v-RIM+.4);put(u-RIM,u,v-RIM,v)}}
  g.drawImage(e.lid,X,Y,EB,EB)}
// 二重やアイラインのように、目の上に沿って引いた1本の線。太さを変えずに、目に近いほど大きく下がる
function along(m,s){if(s.t===2||s.p.length<18)return false;const p=s.p;let n=0,a=0,go=0,x0=9e3,x1=-9e3;for(let i=0;i<p.length;i+=3){const x=faceX(m,p[i]);if(p[i+1]>560||p[i+2]>(s.t===3?16:36))return false;if(i)go+=Math.abs(p[i]-p[i-3]);x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);if(x*m<X0+20||x*m>X1-20)continue;n++;a+=lidAt(0,x)-faceY(p[i+1])}
  if(n<4||x1-x0<230||go>(x1-x0)*1.35)return false;a/=n;return a>-14&&a<90&&clamp(1.05-Math.max(0,a-6)/52,.12,1)}
// 目のふちから上へ短く引いた線は、影の上に描いてあっても、まつ毛として動かす
function root(m,s){if(s.t>1||s.p.length<6)return false;const p=s.p;let a=9e3,b=-9e3,lo=9,hi=0,k=0;for(let i=0;i<p.length;i+=3){if(p[i+2]>18)return false;a=Math.min(a,p[i]);b=Math.max(b,p[i]);const d=away(m,p[i],p[i+1]);if(d<lo){lo=d;k=p[i+1]}hi=Math.max(hi,d)}return b-a<190&&lo>.82&&lo<1.16&&hi-lo>.12&&k<516}
function creases(g,e,o){const m=e.m;g.lineCap='round';for(const[j,f]of e.fs){const s=e.st[j],p=s.p;g.strokeStyle=COL[s.t];g.globalAlpha=s.t===3?.75:1;let a=0,b=0;for(let i=0;i<p.length;i+=3){const x=faceX(m,p[i]),y=faceY(p[i+1])+lerp((1-o)*f*70*Math.sin(Math.PI*clamp((Math.abs(x)-X0)/(X1-X0))),fall(x,o),clamp((f-.7)*4));if(i){g.lineWidth=Math.max(1,p[i-1]+p[i+2])*K;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()}a=x;b=y}g.globalAlpha=1}}
// まつ毛。長さも太さも変えない。根もとは目についたまま、まぶたと一緒に降りて、先だけがしなる
function lashes(g,e,o){const m=e.m,A=Math.sin(dr.flap)*(dr.beat||0);g.lineCap='round';for(const j of e.ls){const s=e.st[j],p=s.p;let a=0,b=0,near=9,rx=0,ry=0,x0=9e3,x1=-9e3;
    for(let i=0;i<p.length;i+=3){const d=away(m,p[i],p[i+1]);if(d<near){near=d;rx=p[i];ry=p[i+1]}x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i])}
    const one=x1-x0<190,R=faceY(ry),D=fall(faceX(m,rx),o),turn=lerp(-.45,1,clamp(o*1.6));g.strokeStyle=COL[s.t];
    for(let i=0;i<p.length;i+=3){const d=clamp(away(m,p[i],p[i+1])-1.03,0,.8),up=p[i+1]<516,x=faceX(m,p[i]);let y=faceY(p[i+1]+(up?-1:.55)*A*95*d);
      if(o<.99&&up){const r=one?R:lidAt(0,x);y=r+(one?D:fall(x,o))+(y<r?(y-r)*turn:y-r)}
      if(i||p.length===3){g.lineWidth=Math.max(1,p[Math.max(0,i-3)+2]+p[i+2])*K;g.beginPath();g.moveTo(i?a:x-.1,i?b:y);g.lineTo(x,y);g.stroke()}a=x;b=y}}}
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify([eyes[-1].st,eyes[1].st]))}catch(e){}};
let hiKey='';
function load(L,R){eyes[-1].st=L;eyes[1].st=R;order=[...L.map(()=>-1),...R.map(()=>1)];redraw(eyes[-1]);redraw(eyes[1]);ui()}
// ---- 竜
const SEG=20,LEN=7400,NB=LEN/SEG;
// 絵の姿勢。頭の後ろから出て、画面いっぱいにうねる
const pose=()=>curve(tall?[[0,0],[250,-240],[500,-560],[420,-980],[20,-1190],[-420,-1040],[-590,-600],[-470,-130],[-560,360],[-400,800],[60,960],[470,800],[610,400],[700,60],[930,-160],[1200,-200]]
  :[[0,0],[330,-330],[800,-610],[1290,-480],[1440,-20],[1130,350],[560,560],[-60,640],[-660,560],[-1010,150],[-900,-330],[-520,-640],[-60,-760],[300,-900],[620,-1060]],8).map(([x,y])=>[x,y,1]);
const dr={x:0,y:0,s:1,rot:0,sx:1,open:1,ex:0,ey:0,beat:0,flap:0,wave:0,squint:0,hx:0,hy:0,gx:0,gy:0,ga:0,gone:false,run:0,flip:-1,trail:[]};
function resetDragon(){Object.assign(dr,{x:0,y:0,s:1,rot:0,sx:1,open:1,ex:0,ey:0,beat:0,flap:0,wave:0,hx:0,hy:0,gx:0,gy:0,ga:0,gone:false,run:0,flip:-1,trail:[]});
  // 絵の姿勢を、等間隔の通り道に直す
  const p=pose();let acc=0;dr.trail.push([0,0,1]);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let d=SEG-acc;while(d<=l){const u=d/l;dr.trail.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u),1]);d+=SEG}acc=(acc+l)%SEG}
  while(dr.trail.length<=NB+2){const a=dr.trail.at(-1),b=dr.trail.at(-2);dr.trail.push([a[0]*2-b[0],a[1]*2-b[1],1])}}
function moveTo(x,y,s,back){const t=dr.trail;
  // 後ろへ下がるときは、通った道を巻き戻す（胴が折れ重ならない）
  if(back)while(t.length>NB+4&&(x-t[0][0])*(t[1][0]-t[0][0])+(y-t[0][1])*(t[1][1]-t[0][1])>0)t.shift();
  const h=t[0];let d=Math.hypot(x-h[0],y-h[1]);dr.x=x;dr.y=y;dr.s=s;const st=SEG*s;while(d>=st){const a=t[0],u=st/d;t.unshift([lerp(a[0],x,u),lerp(a[1],y,u),s]);d-=st}while(t.length>NB+160)t.pop()}
// 太さ：首は細め、胸でふくらみ、尾へ向かって細くなる
const girth=u=>u<.16?lerp(.7,1,Math.sin(u/.16*1.5708)):u<.36?1:lerp(1,.1,((u-.36)/.64)**1.12);
// 前後の平均をとって角を丸める（両端は動かさない）
function round(P,r,times){const n=P.length-1;for(let z=0;z<times;z++){const X=[0],Y=[0];for(let i=0;i<=n;i++){X.push(X[i]+P[i][0]);Y.push(Y[i]+P[i][1])}for(let i=1;i<n;i++){const m=Math.min(i,n-i,r),c=m*2+1;P[i]=[(X[i+m+1]-X[i-m])/c,(Y[i+m+1]-Y[i-m])/c,P[i][2]]}}return P}
// 等しい間隔に置き直す。詰まったり開いたりすると、うろこがめくれて見える
function even(P,max){const o=[P[0]];let need=SEG*P[0][2];for(let i=1;i<P.length&&o.length<=max;i++){let a=P[i-1];const b=P[i];let l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(l>=need&&o.length<=max){const u=need/l;a=[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)];o.push(a);l-=need;need=SEG*a[2]}need-=l}return o}
const soft=v=>{v=clamp(v);return v*v*(3-2*v)};
function drawBodyAll(g,time,view){const F=dr.flip,base=even(round([[dr.x,dr.y,dr.s],...dr.trail],18,2),NB),m=base.length-1;
  const pts=even(round(base.map((q,i)=>{const e=base[Math.min(m,i+8)],b=base[Math.max(0,i-8)],dx=e[0]-b[0],dy=e[1]-b[1],l=Math.hypot(dx,dy)||1,far=clamp((i-6)/70),
    w=(Math.sin(i*.034-time*2.3)*230+Math.sin(i*.019-time*1.3)*110)*dr.wave*q[2]*far; // 大きくうねる
    return[q[0]-dy/l*w+dr.hx*dr.s*soft(1-i/46),q[1]+dx/l*w+dr.hy*dr.s*soft(1-i/46),q[2]*(1+Math.sin(i*.034-time*2.3+1.6)*.17*dr.wave*far)*(1-i/NB*.12)]}),10,2),NB),n=pts.length-1; // 手前へ来ると太く、奥へ行くと細い
  const ang=i=>{const p=pts[i],q=pts[Math.min(n,i+3)];return Math.atan2(q[1]-p[1],q[0]-p[0])},near=[n*.17|0,n*.50|0],back=near.map(i=>i+11);
  // 足は腹側から生え、奥の足は胴の後ろに隠れる
  const limb=(i,far)=>{const p=pts[i],k=p[2]*(i>n*.4?1.15:1.38)*(far?.92:1);g.save();g.translate(p[0],p[1]);g.rotate(ang(i));g.scale(k,k*F);g.translate(-20,far?150:120);g.rotate((far?1.25:.66)+Math.sin(time*2.3+i*.4+(far?1.4:0))*.2*dr.wave);g.drawImage(leg,LEG.x0,LEG.y0,LEG.w,LEG.h);g.restore()};
  // 尾の先：筆の穂のような毛
  const a=pts[n],an=ang(n-5);g.fillStyle=INK;for(let i=-4;i<=4;i++){g.save();g.translate(a[0],a[1]);g.rotate(an+i*.13+Math.sin(time*3+i*.7)*.09*dr.wave);g.scale(a[2],a[2]);g.beginPath();g.moveTo(-90,-20);g.bezierCurveTo(60,-60,190,-52,430-Math.abs(i)*46,i*14);g.bezierCurveTo(190,18,60,44,-90,20);g.fill();g.restore()}
  for(let i=n-1;i>=0;i--){const p=pts[i],q=pts[i+1];if(i%20===19||i===n-1){ // 胴の重なった所に落ちる影
      const e=i-i%20;g.lineCap='butt';g.lineJoin='round';g.strokeStyle='rgba(21,21,26,.10)';for(const w of[30,76]){g.lineWidth=(520*girth((i+e)/2/n)+w)*p[2];g.beginPath();for(let j=e;j<=i+1;j++)g[j===e?'moveTo':'lineTo'](pts[j][0],pts[j][1]);g.stroke()}}
    const b=back.indexOf(i);if(b>=0)limb(i,true);const k=girth(i/n)*p[2],R=520*p[2];
    if(p[0]+R>view[0]&&p[0]-R<view[2]&&p[1]+R>view[1]&&p[1]-R<view[3]){const v=pts[Math.max(0,i-1)],w=pts[Math.min(n,i+2)],d=Math.hypot(q[0]-p[0],q[1]-p[1])||1,turn=(a,b,c)=>Math.abs(Math.atan2((c[0]-b[0])*(b[1]-a[1])-(c[1]-b[1])*(b[0]-a[0]),(c[0]-b[0])*(b[0]-a[0])+(c[1]-b[1])*(b[1]-a[1]))),l=d+4*p[2]+Math.min(300*p[2],Math.max(turn(v,p,q),turn(p,q,w))*500*k);
      g.save();g.translate(p[0],p[1]);g.rotate(Math.atan2(q[1]-p[1],q[0]-p[0]));g.scale(1,k*F);g.drawImage(body,((i*SEG)%BODY.w)*BS,0,(SEG+7)*BS,BODY.h*BS,0,-BODY.y,l,BODY.h);g.restore()}
    // 首のたてがみ
    if(i>4&&i<44&&i%12===0)for(const m of[-1,0,1]){g.save();g.translate(p[0],p[1]);g.rotate(ang(i));g.scale(p[2]*(1.05-i*.007),p[2]*(1.05-i*.007)*F);g.translate(0,m*165);g.rotate(m*.2+Math.sin(time*2.7-i*.2+m)*.09*dr.wave);g.drawImage(mane,MANE.x0,MANE.y0,MANE.w,MANE.h);g.restore()}
    if(near.includes(i))limb(i,false)}}
function whisk(g,time){for(const m of[-1,1]){const n=26,w=(k)=>Math.sin(time*2.1-k*.24+m)*(8+k*3.4)*(.35+dr.wave*.65),P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([m*(186+u*560+Math.sin(u*3)*70),352+Math.sin(u*3.3)*190-u*u*120+w(i)])}g.fillStyle=INK;g.beginPath();P.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y-(15*(1-i/n)+1)));for(let i=n;i>=0;i--)g.lineTo(P[i][0],P[i][1]+15*(1-i/n)+1);g.fill()}}
function drawHeadAll(g,time,big){g.save();g.translate(dr.x+dr.hx*dr.s,dr.y+dr.hy*dr.s);g.rotate(dr.rot);g.scale(dr.s*dr.sx,dr.s/Math.sqrt(dr.sx));
  g.drawImage(big?head:headS,HEAD.x0,HEAD.y0,HEAD.w,HEAD.h);whisk(g,time);
  for(const m of[-1,1]){const e=eyes[m],o=e.patch?1:clamp(dr.open);
    if(o<.99){g.fillStyle='#d5d4d0';socket(g,m);g.fill();opening(g,m,o);g.fillStyle='#fbfaf7';g.fill()}
    if(!hiOn){g.save();if(!e.patch){opening(g,m,o);g.clip()}g.drawImage(e.iris,m*EYE.x-EB/2+(e.patch?0:dr.ex*22),EYE.y-EB/2+dr.ey*18,EB,EB);g.restore();lidArt(g,e,o)}
    if(o<.99){g.strokeStyle=INK;g.lineCap='round';g.lineWidth=15;g.beginPath();for(let x=X0;x<=X1;x+=6)g.lineTo(m*x,lerp(lidAt(1,x),lidAt(0,x),o));g.stroke()}
    if(!hiOn||o<.99)creases(g,e,o);if(e.ls.length)lashes(g,e,o);
    if(dr.run>0)run(g,m);if(e.tie)tie(g,m)}
  wear(g);
  g.restore()}
// ---- 進行
let mode='title',T=0,t0=0,view='both',tool=0,cam={x:0,y:0,z:.3},goal=null,o=null,ev={},parts=[],shards=null,shake=0,fly=null,fast=false,said=0;
const uiH=()=>$('tools').offsetHeight||0;
let ucam=null,hiOn=false;
function shot(free=true){if(mode==='draw'){if(ucam&&free)return ucam;const u=uiH(),h=H-u,one=view!=='both',z=Math.min(W*.96/(one?400:800),h*.9/(one?430:470));return{x:one?view*EYE.x:0,y:(one?-6:-4)+u/2/z,z}}
  if(mode==='title')return tall?{x:0,y:250,z:Math.min(W/1250,H/2500)}:{x:-W*.17/Math.min(W/2900,H/1960),y:-70,z:Math.min(W/2900,H/1960)};
  return tall?{x:0,y:-60,z:Math.min(W/1290,H/2300)}:{x:0,y:-90,z:H/1900}}
function resize(){W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);tall=H>W*1.05;cv.width=W*D;cv.height=H*D;ucam=null;if(mode==='title'||mode==='draw'){resetDragon();cam=shot()}}
function set(m){mode=m;say('');t0=T;document.body.dataset.m=m;ui()}
function ui(){for(const b of document.querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',+b.dataset.t===tool);for(const b of document.querySelectorAll('[data-v]'))b.setAttribute('aria-pressed',b.dataset.v===String(view));$('undo').disabled=$('clear').disabled=!order.length;$('stamp').classList.toggle('dry',!order.length)}
function say(s){$('say').textContent=s;clearTimeout(say.t);if(s)say.t=setTimeout(()=>$('say').textContent='',2600)}
function begin(){snd.wake();ev={};parts=[];shards=null;fly=null;o=null;for(const m of[-1,1]){Object.assign(eyes[m],{ls:[],as:[],fs:[],patch:false,tie:false});redraw(eyes[m])}resetDragon();ucam=null;set('draw');if(!hinted){hinted=true;say(matchMedia('(pointer:coarse)').matches?'2本の指で、拡大・縮小と移動ができます':'ホイールで拡大・縮小、右ドラッグで移動できます')};build()}
let hinted=false;
// ひもを描き忘れた眼帯には、ひもを足す
function tie(g,m){g.lineCap='round';for(const[w,col]of[[22,PAPER],[13,INK]]){g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(m*90,-60);g.quadraticCurveTo(-m*40,-190,-m*215,-262);g.moveTo(m*300,-60);g.quadraticCurveTo(m*370,-96,m*408,-150);g.stroke()}}
// メガネ・サングラス・片メガネ。頭とは別に、ずれたり落ちたりする
let linked=false,rims={},thick=8;
function rim(e){let a=9e3,b=-9e3,y=-60,q=9e3;for(const j of e.as){const p=e.st[j].p;for(let i=0;i<p.length;i+=3)if(p[i]>10&&p[i]<990){a=Math.min(a,p[i]);b=Math.max(b,p[i]);q=Math.min(q,p[i+1])}}const f=v=>e.m*EYE.x+(v-500)*K;return b<a?null:e.m<0?{o:f(a),i:f(b),y}:{o:f(b),i:f(a),y}}
function wear(g){const L=rims[-1],R=rims[1];if(!eyes[-1].as.length&&!eyes[1].as.length||dr.gone)return;g.save();g.translate(dr.gx,dr.gy);g.translate(0,-20);g.rotate(dr.ga);g.translate(0,20);
  const off=Math.abs(dr.gx)+Math.abs(dr.gy)>3; // 顔から離れている間だけ、見えるように紙色のふちを付ける
  // つなぎ・つる・鎖を描き忘れていたら足す
  const line=f=>{g.lineCap='round';for(const[w,col]of[...(off?[[thick+8,PAPER]]:[]),[thick,INK]]){g.lineWidth=w;g.strokeStyle=col;g.beginPath();f();g.stroke()}};
  if(L&&R){if(!linked)line(()=>{g.moveTo(L.i-6,-34);g.quadraticCurveTo((L.i+R.i)/2,-72,R.i+6,-34);g.moveTo(L.o+6,-52);g.lineTo(L.o-64,-84);g.moveTo(R.o-6,-52);g.lineTo(R.o+64,-84)})}
  else{const q=L||R,m=L?-1:1;line(()=>{g.moveTo(q.o,20);g.bezierCurveTo(q.o+m*70,190,q.o+m*20,330,q.o+m*120+Math.sin(T*2)*18,430)})}
  for(const m of[-1,1])if(eyes[m].as.length)for(const k of off?['accH','acc']:['acc'])g.drawImage(eyes[m][k],m*EYE.x-EB/2,EYE.y-EB/2,EB,EB);g.restore()}
// 化粧が水で流れる
function run(g,m){const r=rng(m+9);for(let i=0;i<7;i++){const x=m*(74+i*40)+(r()-.5)*16,y0=66+r()*26,l=(150+r()*250)*clamp(dr.run*1.3-r()*.3),w=5+r()*10;if(l<4)continue;g.fillStyle=o.beni&&i%2?RED:'#1b1b21';g.globalAlpha=.72;g.beginPath();g.moveTo(x-w,y0);g.quadraticCurveTo(x-w*.4+Math.sin(i)*14,y0+l*.6,x-w*.6,y0+l);g.arc(x,y0+l,w*.8,3.14,0,true);g.quadraticCurveTo(x+w*.6+Math.sin(i)*14,y0+l*.5,x+w,y0);g.fill()}g.globalAlpha=1}
// 落款を押す
function stamp(){snd.wake();if(mode!=='draw')return;if(!order.length)return say('まだ真っ白です。目を描いてください');
  const L=measure(eyes[-1].st,-1),R=measure(eyes[1].st,1);if(!L.any&&!R.any&&!L.patch&&!R.patch)return say('白目の中にも墨を入れてください');
  for(const[e,q]of[[eyes[-1],L],[eyes[1],R]]){e.ls=q.lashSt;e.as=q.acc;e.patch=q.patch;e.tie=q.patch&&!q.strap}o=dragonOf(L,R);if(o.made)for(const m of[-1,1]){const e=eyes[m];e.ls=e.ls.filter(j=>{const x=e.st[j].p.filter((_,i)=>i%3===0);return e.st[j].t!==3&&Math.max(...x)-Math.min(...x)<200})} // 塗った影や涙袋は、まつ毛と一緒に動かさない
  if(o.shade)for(const m of[-1,1]){const e=eyes[m];e.as=e.st.map((_,j)=>j);e.ls=[];e.tie=false}linked=L.bridge||R.bridge;rims={[-1]:rim(eyes[-1]),1:rim(eyes[1])};for(const m of[-1,1]){const e=eyes[m];if(!e.patch&&!o.shade)e.ls=e.st.map((_,j)=>j).filter(j=>e.ls.includes(j)||!e.as.includes(j)&&root(m,e.st[j]));e.fs=e.patch||o.shade?[]:e.st.map((q,j)=>[j,e.as.includes(j)||e.ls.includes(j)?false:along(m,q)]).filter(q=>q[1])}{let a=0,n=0;for(const m of[-1,1])for(const j of eyes[m].as){const p=eyes[m].st[j].p;for(let i=2;i<p.length;i+=3){a+=p[i];n++}}thick=n&&!o.shade?clamp(a/n*2*K,5,22):10}redraw(eyes[-1],true);redraw(eyes[1],true);try{sessionStorage.removeItem(KEY)}catch(e){}snd.play('stamp');said=0;set('wake')}
const spark=(x,y,vx,vy,s,l,k='star')=>{if(parts.length<420)parts.push({x,y,vx,vy,s,l,L:l,k,r:Math.random()*6})};
const once=(k,t,f)=>{if(T-t0>=t&&!(said&k)){said|=k;f()}};
function burst(){fly={t:0,vx:0,vy:0,cx:0,cy:0,ang:-1.57,dir:Math.random()<.5?-1:1,end:0,sp:0};dr.flip=o.mode==='cross'?-fly.dir:o.dest!=='moon'&&o.gx<-.2?1:-1;shake=calm?0:1;snd.play('burst');snd.play('roar');
  // 壁を画面いっぱいの破片に割る
  const r=rng(Date.now()),nx=tall?8:14,ny=tall?14:8,g=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)g.push([(i+(i&&i<nx?(r()-.5)*.8:0))/nx*(W+40)-20,(j+(j&&j<ny?(r()-.5)*.8:0))/ny*(H+40)-20]);
  shards=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,q=[g[a],g[a+1],g[a+nx+2],g[a+nx+1]];for(const tr of r()<.5?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]){const p=tr.map(k=>q[k]),x=(p[0][0]+p[1][0]+p[2][0])/3,y=(p[0][1]+p[1][1]+p[2][1])/3,dx=x-W/2,dy=y-H*.45,d=Math.hypot(dx,dy)||1,v=(calm?.5:1)*(500+r()*900)*(1.25-Math.min(1,d/Math.max(W,H)));shards.push({p:p.map(([a,b])=>[a-x,b-y]),x,y,vx:dx/d*v,vy:dy/d*v-260,a:0,w:(r()-.5)*(calm?1:9),s:1,vs:r()*1.3,d:d/Math.max(W,H)*.22,tone:225+r()*16|0})}}
  for(let i=0;i<60;i++){const a=r()*6.3,v=700+r()*2600;spark(0,0,Math.cos(a)*v,Math.sin(a)*v,14+r()*46,.7+r()*.9,'ink')}
  set('fly')}
const poseAt=()=>o.dest==='pond'?.8:2.1; // 池は近いので、早めにきめる
function flight(dt){const f=fly,S=SPOT[o.dest]||[0,-900],big=.62;f.t+=dt;const t=f.t;f.sp=lerp(f.sp,1,dt*1.6);
  // 盛れる角度で止まって、きめる
  const p0=poseAt(),pose=o.made&&!f.end&&o.mode!=='cross'&&t>p0&&t<p0+2.2?t<p0+1.1?1:-1:0;if(pose)f.sp=lerp(f.sp,.06,dt*9);
  if(o.made&&!f.end)for(const[k,a]of[[1,p0+.65],[2,p0+1.75]])if(t>a&&!(f.snap&k)){f.snap|=k;snap()}
  if(o.made&&f.end&&f.k==='moon'&&t-f.end>2.6&&!(f.snap&4)){f.snap|=4;snap()}
  dr.wave=lerp(dr.wave,1,dt*2);dr.beat=lerp(dr.beat,!o.flap?0:f.end?.35:1,dt*2);let tx=dr.x,ty=dr.y,s=lerp(dr.s,big,dt*.8),rot=0;
  dr.squint=o.dazzle?1:0;
  if(o.flap){dr.flap+=dt*(o.heavy?7:15);if(!f.end&&Math.sin(dr.flap)>.9&&!f.fl){snd.play('flap');f.fl=1}else if(Math.sin(dr.flap)<0)f.fl=0}
  if(!f.end){
    let vx=0,vy=0;const mag=Math.hypot(o.gx,o.gy)||1;
    if(o.mode==='cross'&&t<6.2){const R=330+t*46;f.ang+=dt*f.dir*(2.2+t*.95);f.cx+=o.gx*180*dt;f.cy+=(-190+o.gy*160)*dt;const k=clamp(t*1.4);tx=f.cx+Math.cos(f.ang)*R*k;ty=f.cy+Math.sin(f.ang)*R*.72*k+R*.72*k*0;rot=Math.cos(f.ang)*.25*f.dir+(t>4?Math.sin(t*9)*.22:0);s=lerp(dr.s,.58,dt)}
    else if(o.mode==='apart'&&!o.heavy){const k=clamp(t/5.5),q=Math.sin(t*2.3+Math.sin(t*1.1)*1.4);vx=Math.cos(t*2.3)*(900+k*900);vy=-170-Math.sin(t*2.3)**2*980;dr.sx=lerp(dr.sx,1+.34*Math.abs(q)*k+.08,dt*7);rot=q*.24;tx+=vx*dt*f.sp;ty+=vy*dt*f.sp;if(t>6.6)end('none')}
    else{ // 見ているほうへまっすぐ出て、だんだん行き先へ曲がる
      let ax=o.gx/mag,ay=o.gy/mag;if(o.mode==='front'){ax=0;ay=-1}const dx=S[0]-dr.x,dy=S[1]-dr.y,d=Math.hypot(dx,dy)||1,b=clamp((t-(o.mode==='cross'?6.2:1.1))/1.7);
      if(o.mode==='cross'){ax=0;ay=1;dr.rot+=0;rot=Math.sin(t*7)*.5}
      let X=lerp(ax,dx/d,b),Y=lerp(ay,dy/d,b);
      if(o.heavy&&t<3.4){X=ax*.8;Y=-.35+t*.36;rot=.1*Math.sin(t*5)}
      if(o.dazzle||o.blind&&!o.shade){const a=(o.blind?Math.sin(t*1.9)+Math.sin(t*2.9+1)*.5:Math.sin(t*2.9)+Math.sin(t*4.7+1))*.85*clamp(1.7-d/9000)*clamp(d/1500),q=Math.cos(a),z=Math.sin(a);[X,Y]=[X*q-Y*z,X*z+Y*q];rot+=a*.34}
      const front=o.mode==='front'&&!o.heavy;let v=o.shade?900:front?(t<1.9?150:1500):o.heavy?(t<3.4?520:1050+(t-3.4)*300):1330+Math.max(0,t-3)*120;
      if(front)s=t<1.9?lerp(dr.s,1.75,dt*1.7):lerp(dr.s,.66,dt*1.3);
      vx=X*v;vy=Y*v;const w=Math.sin(t*2.6)*300*clamp(d/1200);vx+=-Y*w;vy+=X*w;
      if(o.flap&&!o.heavy)vy+=Math.cos(dr.flap)*460;
      tx+=vx*dt*f.sp;ty+=vy*dt*f.sp;rot+=clamp(vx/1500,-1,1)*.26;
      // 片目：行き先の手前で、距離を見あやまって空振りする
      if(o.patch&&!o.blind&&!f.missed&&b>=.6&&(o.dest==='bell'?dr.x>S[0]-1700:o.dest==='pine'?dr.x<S[0]+1700:o.dest==='pond'?dr.y>WATER-1500:d<1800)){f.missed=1;f.miss=t;f.mx=dr.x;f.my=dr.y;f.dx=dx/d;f.dy=dy/d;ev.miss=T;ev.sx=dr.x;ev.sy=dr.y;snd.play('miss')}
      if(f.miss&&t-f.miss<2.1){const e=t-f.miss,j=e<.95?Math.sin(clamp(e/.5)*3.1416)*620:Math.sin(clamp((e-1)/.5)*3.1416)*760;tx=lerp(dr.x,f.mx+f.dx*j,dt*13);ty=lerp(dr.y,f.my+f.dy*j,dt*13);rot=e<1.6?(f.dx||.3)*.5*Math.sin(clamp((e%1)/.5)*3.1416):Math.sin((e-1.6)*13)*.22;if(e>1&&!f.m2){f.m2=1;ev.miss=T;snd.play('miss')}}
      if(o.stop&&t>1.2&&(o.dest==='bell'?dr.x>S[0]-1040:o.dest==='pine'?dr.x<S[0]+1000:dr.y>WATER-640)){f.still=1;end(o.dest)}
      else{const near=o.dest==='bell'?Math.hypot(dr.x-(S[0]-330),dr.y-600)<360||dr.x>S[0]-420:o.dest==='pine'?dr.x<S[0]+500:o.dest==='moon'?d<520:dr.y>WATER-260;if(near)end(o.dest)}}
    if(o.heavy)rot+=Math.sin(t*2.2)*.06;if(pose)rot=pose*.34;else if(o.glass===1||o.shade)rot=rot*.5+.15*(o.gside||1)}
  else if(f.still){const e=t-f.end,k=f.k;tap(e,k);tx=lerp(dr.x,f.px+(k==='bell'?70:k==='pine'?-70:0),dt*5);ty=lerp(dr.y,k==='pond'?WATER-560:k==='bell'?600:40,dt*2.4);rot=k==='pond'?Math.sin(e*1.3)*.05+(e>1?.16:0):Math.sin(e*2)*.04;dr.wave=lerp(dr.wave,.5,dt);if(e>4&&mode==='fly')result()}
  else{const e=t-f.end,k=f.k;
    if(k==='bell'){tx=lerp(dr.x,S[0]-760,dt*3);ty=lerp(dr.y,560,dt*2.6);dr.hy=Math.sin(e*1.3)*56*clamp(e-.6);rot=Math.sin(e*9)*.3*Math.exp(-e*.5)+Math.sin(e*2)*.05}
    if(k==='pine'){tx=lerp(dr.x,S[0]+90,dt*4);ty=lerp(dr.y,40,dt*3);dr.hy=Math.sin(e*1.2)*14*clamp(e-.6);rot=lerp(dr.rot,-.2,dt*4)+Math.sin(e*14)*.02*Math.exp(-e)}
    if(k==='pond'){tx=lerp(dr.x,f.px,dt*2);const dive=e<1.3?WATER+900:WATER-(o.made?330:o.blind?96:104);dr.hy=Math.sin(e*1.5)*30*clamp((e-2.4)*.6);ty=lerp(dr.y,dive,dt*(e<1.3?3.2:1.9));rot=lerp(dr.rot,0,dt*3)}
    if(k==='moon'){const a=f.a0+e*.95,R=lerp(520,430,clamp(e/3));if(e<5.2){tx=lerp(dr.x,S[0]+Math.cos(a)*R*1.25,dt*3.4);ty=lerp(dr.y,S[1]+Math.sin(a)*R,dt*3.4)}else{tx=lerp(dr.x,S[0],dt*1.2);ty=lerp(dr.y,S[1]+60,dt*1.2)}dr.hy=Math.sin(e)*36*clamp((e-5.2)*.5);s=lerp(dr.s,.6,dt);rot=Math.sin(e*1.2)*.06}
    if(k==='none'){dr.hx=Math.sin(e*2.1)*120*clamp(e);dr.sx=1.12+Math.abs(Math.sin(e*2.1))*.24;rot=Math.sin(e*2.1)*.12}
    if(o.made&&k==='pond'&&e>1.5)dr.run=Math.min(1,dr.run+dt*.45);
    // ぶつかった拍子に、サングラスはずれて直り、片メガネは外れて鎖でぶら下がる
    if(o.shade){dr.ga=.3*clamp(e*9)*clamp((2.3-e)*4);dr.gy=62*clamp(e*9)*clamp((2.3-e)*4);if(e>2.3&&!f.gl){f.gl=1;gleam()}}
    if(o.glass===1&&(k==='bell'||k==='pine')){const q=clamp(e*3);dr.gy=230*q;dr.gx=o.gside*150*q;dr.ga=Math.sin(e*5)*.5*Math.exp(-e*.5)*q}
    dr.wave=lerp(dr.wave,.55,dt);if(e>(k==='moon'?4.4:2.6)&&mode==='fly')result()}
  const vx0=tx-dr.x,vy0=ty-dr.y;
  moveTo(tx,ty,s,(f.miss&&t-f.miss<2.4)||(f.end&&f.k!=='moon'&&f.k!=='none'));dr.rot=lerp(dr.rot,rot,dt*7);
  // まばたき。まぶしいと細目、重いと半目
  const bl=((t+2.2)*1000|0)%3100,base=o.blind?1:pose?.98:o.dazzle?.55+.3*Math.sin(t*11):o.heavy?.62:1;dr.open=lerp(dr.open,bl<130?.05:base,dt*22);
  dr.ex=lerp(dr.ex,f.end?Math.sin(t*.8)*.5:clamp(o.gx*.6,-.6,.6),dt*3);
  if(o.shade&&!f.end)for(const[k,a]of[[1,1.2],[2,3.4],[4,5.8]])if(t>a&&!(f.gm&k)){f.gm|=k;gleam()}
  // 赤い目の光が、通った跡に尾を引く
  if(o.redeye&&!f.end){f.rl=(f.rl||0)+dt*70;while(f.rl>1){f.rl--;for(const m of[-1,1]){const u=Math.random(),co=Math.cos(dr.rot),si=Math.sin(dr.rot),x=m*EYE.x;spark(dr.x+x*co*dr.s-vx0*u,dr.y+(x*si+EYE.y)*dr.s-vy0*u,0,0,58*dr.s,.95,'beni')}}}
  // きらきら
  if(o.light){f.sl=(f.sl||0)+dt*o.light*(f.end?1.6:4.2);while(f.sl>1){f.sl--;const m=Math.random()<.5?-1:1,a=Math.random()*6.3;spark(dr.x+(m*430*Math.cos(dr.rot))*dr.s+(Math.random()-.5)*260,dr.y+(m*430*Math.sin(dr.rot))*dr.s-90+(Math.random()-.5)*300,m*160+Math.cos(a)*190,Math.sin(a)*190-60,34+Math.random()*(50+o.light*7),1+Math.random()*1.2);if(Math.random()<.35)snd.play('star')}}
  if(o.mode==='front'&&!o.heavy&&!f.end&&t>2&&Math.random()<dt*9)spark(dr.x+(Math.random()-.5)*1900,dr.y-500+(Math.random()-.5)*2200,0,0,300+Math.random()*420,.16,'bolt')}
// 写真をとる
let flash=0;function snap(){flash=1;snd.play('snap')}
const gleam=()=>{const q=rims[1]||rims[-1];if(!q)return;snd.play('star');spark(dr.x+(q.o*.8)*dr.s,dr.y-110*dr.s,0,0,190,.7)};
// 手前で止まって、メガネだけが先へ行く
function tap(e,k){const f=fly,go=(e-.7)/.5;if(k==='pond'){if(e>1.3){const u=e-1.3;dr.gy=60*clamp(u*6)+Math.max(0,u-.7)**2*2400;dr.ga=.2*clamp(u*4)+Math.max(0,u-.7)*1.6;if(dr.y+dr.gy*dr.s>WATER+40&&!dr.gone){dr.gone=true;ev.pond=T;f.wet=1;snd.play('splash');for(let i=0;i<34;i++){const a=-1.57+(Math.random()-.5)*1.1,v=300+Math.random()*900;spark(dr.x+(Math.random()-.5)*200,WATER,Math.cos(a)*v,Math.sin(a)*v,10+Math.random()*24,.8+Math.random()*.7,'drop')}}}return}
  const m=k==='bell'?1:-1,far=k==='bell'?660:700;if(k==='bell'){dr.gx=m*far*(go<0?0:go<1?go*go:Math.max(.05,1-(go-1)*1.1));dr.ga=go<1?0:Math.sin(e*8)*.24*Math.exp(-(e-1.2)*1.2)}
  else{dr.gx=m*far*clamp(go)**2;dr.ga=go<1?0:-.3+Math.sin(e*24)*.12*Math.exp(-(e-1.2)*3)}
  if(go>=1&&!f.tap){f.tap=1;ev[k]=T;if(k==='bell'){snd.play('bell',.5);shake=calm?0:.2}else{snd.play('pine');for(let i=0;i<40;i++)spark(dr.x-560*dr.s+(Math.random()-.5)*300,dr.y+(Math.random()-.5)*260,(Math.random()-.5)*700,(Math.random()-.8)*500,50+Math.random()*40,1+Math.random(),'needle')}}}
function end(k){const f=fly;f.end=f.t;f.k=k;f.px=dr.x;f.py=dr.y;f.a0=Math.atan2(dr.y-SPOT.moon[1],dr.x-SPOT.moon[0]);ev.px=dr.x;if(f.still)return;if(k!=='none')ev[k]=T;
  if(k==='bell'){snd.play('bell');shake=calm?0:.6;for(let i=0;i<14;i++)spark(dr.x+130,dr.y-100,(Math.random()-.5)*1500,(Math.random()-.9)*900,50,1)}
  if(k==='pine'){snd.play('pine');for(let i=0;i<120;i++)spark(dr.x+(Math.random()-.5)*700,dr.y+(Math.random()-.5)*600,(Math.random()-.3)*1300,(Math.random()-.8)*900,60+Math.random()*50,1+Math.random()*1.6,'needle')}
  if(k==='pond'){snd.play('splash');for(let i=0;i<130;i++){const a=-1.57+(Math.random()-.5)*1.5,v=500+Math.random()*1900;spark(dr.x+(Math.random()-.5)*500,WATER,Math.cos(a)*v,Math.sin(a)*v,12+Math.random()*40,1+Math.random()*1.1,'drop')}}
  if(k==='moon')snd.play('moon')}
let given='',named='';
function result(){const r=tell(o);given=r.name;$('name').textContent=named||given;naming(false);$('tale').replaceChildren(...r.text.map(x=>{const s=document.createElement('span');s.textContent=x;return s}));set('end')}
function naming(on){$('rename').hidden=!on;$('name').hidden=$('edit').hidden=on;if(on){$('own').value=$('name').textContent;$('own').focus();$('own').select()}}
$('edit').onclick=()=>naming(true);
$('rename').onsubmit=e=>{e.preventDefault();named=$('own').value.trim();$('name').textContent=named||given;$('own').blur();naming(false)};
// 文字盤が出ても、名前の欄が隠れないようにする
const lift=()=>{const v=window.visualViewport;$('end').style.transform=v&&!$('rename').hidden&&innerHeight-v.height-v.offsetTop>60?`translateY(${v.offsetTop+v.height-innerHeight}px)`:''};window.visualViewport?.addEventListener('resize',lift);window.visualViewport?.addEventListener('scroll',lift);
// ---- 毎フレーム
function wake(){const t=T-t0,b=(a,d=.16)=>1-Math.exp(-(((t-a)/d)**2)*4);dr.open=Math.min(b(1.35),b(1.95),b(2.2),b(3.5));
  once(1,1.3,()=>snd.play('blink'));once(2,1.9,()=>snd.play('blink'));
  const L=t<2.5?0:t<3?-1:t<3.45?1:0;if(L)once(L<0?4:8,0,()=>snd.play('look'));dr.ex=lerp(dr.ex,L*1.2,.22);
  once(16,3.6,()=>{snd.play('rumble');shake=calm?0:.35});if(t>3.6){dr.wave=clamp((t-3.6)*.7);shake=calm?0:Math.max(shake,.25)}if(t>4.5){dr.open=1;burst()}}
function step(dt){T+=dt;if(mode==='wake')wake();if(fly)flight(dt);
  if(mode==='title')dr.wave=calm?0:.0;
  const k=1-Math.exp(-dt*(mode==='wake'?4:6));let g=shot();
  if(fly){const e=mode==='end',ps=o.made&&o.mode!=='cross'&&!fly.end&&fly.t>poseAt()&&fly.t<poseAt()+2.2,z=(tall?W/1290:H/1900)*(ps?o.mode==='front'?1.1:1.45:e?(tall?1.12:1.15):o.mode==='front'&&fly.t<2.2?.9:.84),pan=e?(tall?$('end').offsetHeight/2/z:0):0;g={x:dr.x+(e&&!tall?W*.2/z:fly.end?(fly.still?{bell:400,pine:-400,pond:0}[fly.k]:fly.k==='bell'?230:0):o.gx*150),y:(fly.k==='pond'&&fly.end?WATER-(fly.still?430:o.made?300:170):dr.y)+(e?pan-40:0),z}}
  const kk=fly&&!fly.end?1-Math.exp(-dt*4.4):k;cam.x=lerp(cam.x,g.x,kk);cam.y=lerp(cam.y,g.y,kk);cam.z*=(g.z/cam.z)**(fly?1-Math.exp(-dt*2):k);shake=Math.max(0,shake-dt*.9);flash=Math.max(0,flash-dt*3.2);
  parts=parts.filter(p=>{p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*2;if(p.k!=='star'&&p.k!=='bolt'&&p.k!=='beni')p.vy+=1900*dt;else{p.vx*=1-dt*1.6;p.vy*=1-dt*1.6}return p.l>0});
  if(shards){let live=0;for(const s of shards){if((s.d-=dt)>0){live++;continue}s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=1500*dt;s.a+=s.w*dt;s.s+=s.vs*dt;if(s.y<H+260)live++}if(!live)shards=null}}
// 描いている間の線は、画面の細かさで別に描く（拡大してもぼやけない）。画面が動いている間は使わない
let hi=canvas(1,1),hiCam='';
const hiCtx=m=>{const g=hi.getContext('2d'),k=cam.z*D*K;g.setTransform(k,0,0,k,(W/2+(m*EYE.x-EYE.s/2-cam.x)*cam.z)*D,(H/2+(EYE.y-EYE.s/2-cam.y)*cam.z)*D);return g};
function hires(){const s=[cam.x.toFixed(1),cam.y.toFixed(1),cam.z.toFixed(4),W,H].join();if(s!==hiCam){hiCam=s;hiKey='';return false}
  if(hiKey!==s){hiKey=s;if(hi.width!==cv.width||hi.height!==cv.height){hi.width=cv.width;hi.height=cv.height}const g=hi.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,hi.width,hi.height);for(const m of[-1,1]){const q=hiCtx(m);for(const s of eyes[m].st)for(let i=0;i<s.p.length;i+=3)seg(q,s,i)}}
  return true}
const ink=(E,s,i)=>{seg(ctxOf(E.art),s,i);if(hiKey)seg(hiCtx(E.m),s,i)};
function zoom(k,px=W/2,py=(H-uiH())/2){const a=ucam||shot(),b=shot(false),z=clamp(a.z*k,Math.min(W/1500,H/2100),Math.min(W/110,b.z*(view==='both'&&tall?7:4)));place(z,(px-W/2)/a.z+a.x,(py-H/2)/a.z+a.y,px,py)}
// 絵の点 (ex,ey) が画面の (px,py) に来るように置く
function place(z,ex,ey,px,py){ucam={x:clamp(ex-(px-W/2)/z,-640,640),y:clamp(ey-(py-H/2)/z,-800,820),z}}
let pat,stillKey='',stillOn='';const still=canvas(1,1);
function bits(behind){const st=build().star;for(const p of parts){if((p.k==='star'||p.k==='beni')!==behind)continue;const a=clamp(p.l/p.L*1.8);c.globalAlpha=a;if(p.k==='beni'){c.globalAlpha=a*.5;c.fillStyle=RED;c.beginPath();c.arc(p.x,p.y,p.s*(.25+.75*p.l/p.L),0,7);c.fill();continue}
    if(p.k==='star'){const z=p.s*(1.15-Math.abs(p.l/p.L-.5));c.drawImage(st.k,p.x-z,p.y-z,z*2,z*2)}
    else if(p.k==='bolt'){c.strokeStyle='#fffefb';c.lineWidth=16;c.lineJoin='miter';c.beginPath();let x=p.x,y=p.y;c.moveTo(x,y);for(let i=1;i<7;i++){x+=Math.sin(i*2.4+p.r*9)*p.s*.3;y+=p.s*.3;c.lineTo(x,y)}c.stroke();c.strokeStyle=INK;c.lineWidth=4;c.stroke()}
    else if(p.k==='needle'){c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+Math.cos(p.r)*p.s,p.y+Math.sin(p.r)*p.s);c.stroke()}
    else{c.fillStyle=p.k==='drop'?'#5d5f69':INK;c.beginPath();c.ellipse(p.x,p.y,p.s*.55,p.s*.9,Math.atan2(p.vy,p.vx)+1.57,0,7);c.fill()}}
  c.globalAlpha=1}
function render(){c.setTransform(D,0,0,D,0,0);const q=shake*shake*26,sx=(Math.random()-.5)*q,sy=(Math.random()-.5)*q;c.translate(sx,sy);
  const V=[cam.x-W/2/cam.z,cam.y-H/2/cam.z,cam.x+W/2/cam.z,cam.y+H/2/cam.z],into=()=>{c.translate(W/2,H/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y)};
  const paint=c=>{pat||=c.createPattern(wall,'repeat');c.save();c.translate(W/2,H/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);c.fillStyle=pat;c.fillRect(V[0]-40,V[1]-40,V[2]-V[0]+80,V[3]-V[1]+80);c.restore();
    const g=c.createRadialGradient(W/2,H*.45,Math.min(W,H)*.3,W/2,H*.45,Math.max(W,H)*.8);g.addColorStop(0,'rgba(20,20,28,0)');g.addColorStop(1,'rgba(20,20,28,.20)');c.fillStyle=g;c.fillRect(-30,-30,W+60,H+60);};
  // 動いていない間は、壁と胴を1枚に描いておいて使い回す
  const key=!fly&&!dr.wave&&!shake?[...V.map(v=>Math.round(v*cam.z*2)),W,H,D,dr.x,dr.y,dr.s].join():'',kept=key&&key===stillKey;
  if(kept&&stillOn!==key){still.width=cv.width;still.height=cv.height;const g=still.getContext('2d');g.setTransform(D,0,0,D,0,0);paint(g);g.translate(W/2,H/2);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);drawBodyAll(g,T,V);stillOn=key}
  stillKey=key;
  if(!fly){if(kept){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(still,0,0);c.restore()}else paint(c);
    if(mode==='wake'&&T-t0>3.6)cracks(clamp((T-t0-3.6)/.85))}
  else back(c,cam,W,H,T,ev);
  hiOn=mode==='draw'&&hires();c.save();into();if(!kept)drawBodyAll(c,T,V);bits(true);drawHeadAll(c,T,cam.z*dr.s*D>.62);c.restore();if(hiOn){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(hi,0,0);c.restore()}
  if(fly)front(c,cam,W,H,T,ev);
  c.save();into();bits(false);if(ev.bell&&T-ev.bell<3.4)gong(T-ev.bell);if(ev.miss&&T-ev.miss<1)word('スカッ',ev.sx,ev.sy-650,190,(T-ev.miss)/1);c.restore();
  if(o?.dazzle&&fly&&!fly.end){const a=.02+.14*Math.sin(T*7),x=W/2+(dr.x-cam.x)*cam.z,y=H/2+(dr.y-cam.y)*cam.z,g=c.createRadialGradient(x,y,0,x,y,Math.max(W,H)*.7);g.addColorStop(0,`rgba(255,255,252,${Math.max(0,a+.22)})`);g.addColorStop(1,'rgba(255,255,252,0)');c.fillStyle=g;c.fillRect(-30,-30,W+60,H+60)}
  if(shards)for(const s of shards){c.save();c.translate(s.x,s.y);c.rotate(s.a);c.scale(s.s,s.s);c.beginPath();s.p.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.closePath();c.fillStyle=`rgb(${s.tone},${s.tone-1},${s.tone-5})`;c.fill();c.lineWidth=1.4;c.strokeStyle='rgba(21,21,26,.75)';c.stroke();c.restore()}
  if(flash>0){c.fillStyle=`rgba(255,255,253,${flash**1.5*(calm?.45:.95)})`;c.fillRect(-30,-30,W+60,H+60)}
  if(mode==='wake')seal()}
function cracks(k){const r=rng(77);c.strokeStyle=INK;c.lineCap='round';for(let i=0;i<15;i++){let a=i/15*6.3+r()*.3,x=W/2,y=H*.45,l=Math.max(W,H)*.075;c.beginPath();for(let j=0;j<12;j++){const nx=x+Math.cos(a)*l*(.6+r()),ny=y+Math.sin(a)*l*(.6+r());a+=(r()-.5)*1.1;if(j/12<k){c.moveTo(x,y);c.lineTo(nx,ny)}x=nx;y=ny}c.lineWidth=2.6;c.globalAlpha=.85;c.stroke()}c.globalAlpha=1}
function gong(t){c.save();const x=5200,y=600;c.strokeStyle=INK;for(let i=0;i<4;i++){const q=t-i*.22;if(q<0)continue;c.globalAlpha=clamp(1-q/1.7)*.7;c.lineWidth=16*(1-clamp(q/1.7))+1;c.beginPath();c.arc(x,y,260+q*1100,0,7);c.stroke()}
  c.globalAlpha=clamp(t*9)*clamp(3.2-t);c.translate(x-(tall?640:760),y-(tall?900:560));c.rotate(-.1+(calm?0:Math.sin(t*46)*.02*Math.exp(-t)));c.font=`${330}px "Yuji Boku","Yuji Syuku",serif`;c.textAlign='center';c.lineWidth=34;c.lineJoin='round';c.strokeStyle=PAPER;c.fillStyle=INK;c.strokeText('ゴーン',0,0);c.fillText('ゴーン',0,0);c.restore()}
function word(s,x,y,z,k){c.save();c.globalAlpha=clamp(k*9)*clamp((1-k)*4);c.translate(x,y-k*60);c.rotate(-.12);c.font=`${z}px "Yuji Boku","Yuji Syuku",serif`;c.textAlign='center';c.lineWidth=z*.13;c.lineJoin='round';c.strokeStyle=PAPER;c.fillStyle=INK;c.strokeText(s,0,0);c.fillText(s,0,0);c.restore()}
// 落款
function seal(){const t=T-t0,s=Math.min(W,H)*.17,k=t<.12?lerp(2.1,1,t/.12):1,x=tall?W*.8:W*.76,y=tall?H*.8:H*.78;c.save();c.translate(x,y);c.rotate(-.05);c.scale(k,k);c.globalAlpha=clamp(t*12)*.94;c.fillStyle=RED;c.beginPath();c.roundRect(-s/2,-s/2,s,s,s*.09);c.fill();c.fillStyle=PAPER;c.font=`${s*.76}px "Yuji Boku","Yuji Syuku",serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('睛',0,s*.03);c.restore()}
let last=0,stop=false;
function loop(now){const dt=Math.min(.04,(now-last)/1000||.016);last=now;if(!stop){const n=fast&&(mode==='fly'||mode==='wake')?3:1;for(let i=0;i<n;i++)step(dt);render()}requestAnimationFrame(loop)}
// ---- 描く
let pen=null;
const toEye=e=>{const x=(e.clientX-W/2)/cam.z+cam.x,y=(e.clientY-H/2)/cam.z+cam.y;return[x,y]};
const local=(m,x,y)=>[clamp((x-m*EYE.x+EYE.s/2)/EYE.s*1000,LO+4,HI-4),clamp((y-EYE.y+EYE.s/2)/EYE.s*1000,LO+4,HI-4)];
// 拡大すると線も細くなり、細かい所を描き込める
let BASE=[31,9,17,25];const nib=()=>{const k=clamp((shot(false).z/cam.z*(view==='both'&&tall?.5:1))**.75,.2,1.25);BASE=[31,9,17,25].map(v=>Math.max(1.6,v*k))};
const fing=new Map();let pinch=null;
function grip(){const[a,b]=[...fing.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y))}}
function down(e){if(mode==='wake'||mode==='fly'){fast=true;return}if(mode!=='draw')return;snd.wake();try{cv.setPointerCapture(e.pointerId)}catch(q){}
  if(e.button>0){pinch={drag:e.pointerId,x:e.clientX,y:e.clientY};return}
  if(e.pointerType==='touch'){fing.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fing.size===2){ // 2本目が触れたら拡大縮小。描きかけの短い線は取り消す
      if(pen){if(performance.now()-pen.t0<350||pen.s.p.length<18)drop();else up()}const g=grip(),a=ucam||{...cam};pinch={...g,z:a.z,ex:(g.x-W/2)/a.z+a.x,ey:(g.y-H/2)/a.z+a.y};return}if(fing.size>2)return}
  if(pen||pinch)return;const[x,y]=toEye(e);if(Math.abs(x)>EYE.x+EYE.s*.8||Math.abs(y-EYE.y)>EYE.s*.8)return;nib();
  const m=x<0?-1:1,E=eyes[m],used=E.st.reduce((a,s)=>a+s.p.length/3,0);if(used>=MAXP)return say('こちらの目は、もう墨でいっぱいです。戻すか消すと、また描けます');
  const p=local(m,x,y),s={t:tool,p:[Math.round(p[0]),Math.round(p[1]),Math.round(BASE[tool]*.55)]};E.st.push(s);order.push(m);pen={id:e.pointerId,m,E,s,x:p[0],y:p[1],r:BASE[tool]*.55,left:MAXP-used,t:performance.now(),t0:performance.now(),hold:0};ink(E,s,0);ui()}
function drop(){pen.E.st.pop();order.pop();redraw(pen.E);pen=null;snd.stroke(0);ui()}
function move(e){if(fing.has(e.pointerId))fing.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch?.drag===e.pointerId){const a=ucam||shot();place(a.z,(pinch.x-W/2)/a.z+a.x,(pinch.y-H/2)/a.z+a.y,e.clientX,e.clientY);pinch.x=e.clientX;pinch.y=e.clientY;cam={...ucam};return}
  if(pinch&&!pinch.drag&&fing.size===2){const g=grip(),b=shot(false);place(clamp(pinch.z*g.d/pinch.d,Math.min(W/1500,H/2100),Math.min(W/110,b.z*(view==='both'&&tall?7:4))),pinch.ex,pinch.ey,g.x,g.y);cam={...ucam};return}
  if(!pen||e.pointerId!==pen.id)return;for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const[a,b]=toEye(q),[tx,ty]=local(pen.m,a,b);
    // 手ぶれを少しならす
    pen.x+=(tx-pen.x)*.62;pen.y+=(ty-pen.y)*.62;const p=pen.s.p,n=p.length,d=Math.hypot(pen.x-p[n-3],pen.y-p[n-2]);if(d<clamp(pen.r*.5,2.5,7)||pen.left<=0)continue;
    const now=performance.now(),v=d/Math.max(4,now-pen.t);pen.t=now;pen.hold=0;const B=BASE[pen.s.t],to=pen.s.t>1?B:clamp(B*(1.28-v*.16),B*.42,B*1.3);pen.r+=(to-pen.r)*.3;p.push(Math.round(pen.x),Math.round(pen.y),Math.max(1,Math.round(pen.r)));pen.left--;ink(pen.E,pen.s,p.length-3);snd.stroke(v);if(!pen.left)say('墨がいっぱいになりました')}}
function up(e){if(e?.type==='blur'){fing.clear();pinch=null}else if(e){fing.delete(e.pointerId);if(pinch&&(pinch.drag?pinch.drag===e.pointerId:!fing.size))pinch=null}if(e&&(e.type!=='blur')&&pen&&e.pointerId!==pen.id)return;fast=false;if(!pen)return;snd.stroke(0);
  // 払い：最後の点を細くして、すっと抜く
  const p=pen.s.p,n=p.length;if(n>=12&&pen.s.t<2&&pen.left>2){const dx=p[n-3]-p[n-6],dy=p[n-2]-p[n-5],l=Math.hypot(dx,dy);if(l>9&&p[n-1]>2){p.push(clamp(Math.round(p[n-3]+dx*.9),LO,HI),clamp(Math.round(p[n-2]+dy*.9),LO,HI),Math.min(2,p[n-1]));ink(pen.E,pen.s,n)}}
  pen=null;save()}
// 止めていると墨がたまる
setInterval(()=>{if(!pen||pen.s.t>1)return;pen.hold++;if(pen.hold<4)return;snd.stroke(0);const p=pen.s.p,n=p.length,B=BASE[pen.s.t];if(p[n-1]<B*2.1){p[n-1]=Math.min(Math.round(B*2.1),p[n-1]+Math.max(1,Math.round(B*.07)));pen.r=p[n-1];ink(pen.E,pen.s,n-3)}},45);
cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{if(mode!=='draw'||pen)return;e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?18:1),-160,160)*(e.ctrlKey?.009:.0022)),e.clientX,e.clientY)},{passive:false});
for(const n of['gesturestart','touchmove'])document.addEventListener(n,e=>{if(mode==='draw')e.preventDefault()},{passive:false});
$('in').onclick=()=>zoom(1.5);$('out').onclick=()=>zoom(1/1.5);
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);addEventListener('blur',up);
const undo=()=>{const m=order.pop();if(!m)return;eyes[m].st.pop();redraw(eyes[m]);save();ui()};
$('go').onclick=begin;$('stamp').onclick=stamp;$('undo').onclick=undo;$('clear').onclick=()=>{const v=view==='both'?[-1,1]:[view];for(const m of v){eyes[m].st=[];redraw(eyes[m])}order=order.filter(m=>!v.includes(m));save();ui()};
for(const b of document.querySelectorAll('[data-t]'))b.onclick=()=>{tool=+b.dataset.t;ui()};
for(const b of document.querySelectorAll('[data-v]'))b.onclick=()=>{view=b.dataset.v==='both'?'both':+b.dataset.v;ucam=null;ui()};
$('new').onclick=()=>{named='';eyes[-1].st=[];eyes[1].st=[];order=[];save();begin()};$('fix').onclick=()=>{begin();save()};
let mt=false;$('mute').onclick=()=>{mt=!mt;snd.mute(mt);$('mute').textContent=mt?'音を出す':'音を消す'};
addEventListener('keydown',e=>{if(mode==='draw'&&(e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();undo()}});
addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>stop=document.hidden);
document.fonts?.load('40px "Yuji Boku"','睛ゴーンスカッ').catch(()=>{});
resize();view=tall?-1:'both';cam=shot();set('title');
try{const d=JSON.parse(sessionStorage.getItem(KEY));if(d?.[0]&&d[1])load(d[0],d[1])}catch(e){}
requestAnimationFrame(loop);setTimeout(build,300);
window.tensei={load,begin,stamp,state:()=>({mode,o,fly,view,n:order.length,x:dr.x,y:dr.y}),cam:()=>({...cam}),run:s=>{for(let i=0;i<s*60;i++)step(1/60);render()},pause:v=>stop=v}; // 動作確認用
