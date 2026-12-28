// 「魔球ピン」の決まり。ゲーム本体（main.js）と順位表のサーバー（ranking-worker）の両方がこのファイルを使う。
// 球の来かたは「回の番号」から決まるので、サーバーは指の動きの記録だけで同じ勝負を再現し、記録を出し直せる。
// ここを変えたら、読み込みの logic.js?v= の数字を main.js と pin.js の両方で上げる。
// sin・cos・hypot は端末によって最後の桁が違うことがあるので使わず、下の sin・cos・len を使う。
export const DT=1/120,GOAL=108,DEAD=.2,FZ=-11,WZ=-14.6;
const STEP=.0075,LIM=45;                       // 指の動きを記録する細かさ（m）と、1回で動ける目盛り。1/60秒ごとに横・縦を1文字ずつ
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,v3=(x,y,z)=>({x,y,z}),len=(x,y)=>Math.sqrt(x*x+y*y);
const TAU=6.283185307179586;
export const sin=x=>{x-=TAU*Math.round(x/TAU);const q=x*x;let s=0;for(let k=23;k>1;k-=2)s=(s+1)*-q/(k*(k-1));return x*(1+s);},cos=x=>sin(x+TAU/4);
/* 文字列から決まる乱数。どの端末でも同じ並びになる */
export function dice(seed){
  let h=1779033703^seed.length;for(let i=0;i<seed.length;i++){h=Math.imul(h^seed.charCodeAt(i),3432918353);h=h<<13|h>>>19;}
  h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;
  return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
}
// ───── ピンの体：細かいマス目で持ち、当たった形のまま削れる
export const PH=.86,NX=24,NY=62,NZ=24,U=PH/(NY-4),OX=-(NX-1)*U/2,OY=-PH/2-1.5*U,OZ=OX;
const PR=[[0,.200],[.02,.225],[.10,.262],[.22,.306],[.32,.316],[.42,.296],[.54,.216],[.62,.160],[.70,.128],[.76,.124],[.84,.152],[.91,.168],[.96,.142],[.99,.080],[1,.0]];  // 高さ：半径（高さに対する比の半分強）
const rad=h=>{if(h<=0)return PR[0][1];for(let i=1;i<PR.length;i++)if(h<=PR[i][0]){const a=PR[i-1],b=PR[i],k=(h-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*k;}return 0;};
const id=(i,j,k)=>i+NX*(j+NY*k);
export const TOT=NX*NY*NZ,D0=new Float32Array(TOT);
for(let k=0;k<NZ;k++)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=OX+i*U,y=OY+j*U,z=OZ+k*U,h=y/PH+.5;D0[id(i,j,k)]=Math.max((len(x,z)-rad(h)*PH*.5)*.9,-(y+PH/2),y-PH/2);}
export const FULL=D0.reduce((n,v)=>n+(v<0),0);
export class Body{
  constructor(){this.reset();}
  reset(){this.f=D0.slice();this.left=1;this.cx=this.cy=0;}
  // sd(x,y)：当たった物の形（内側が負）。x,y はピンの中の座標。戻り値：削れた点と、離れたかけら
  cut(sd,pieces){
    const f=this.f,lost=[];let n=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const d=sd(OX+i*U,OY+j*U);if(d>U*2)continue;for(let k=0;k<NZ;k++){const q=id(i,j,k);if(-d>f[q]){if(f[q]<0&&d<0){n++;if(n%9==0)lost.push([OX+i*U,OY+j*U,OZ+k*U,D0[q]>-U*1.6]);}f[q]=-d;}}}
    if(n<6)return null;
    // つながっていない部分を探す
    const lab=new Int32Array(TOT),parts=[],st=[];let L=0;for(let s=0;s<TOT;s++){if(f[s]>=0||lab[s])continue;L++;let c=0;st.push(s);lab[s]=L;while(st.length){const q=st.pop();c++;for(const d of[1,-1,NX,-NX,NX*NY,-NX*NY]){const e=q+d;if(e>=0&&e<TOT&&f[e]<0&&!lab[e]){lab[e]=L;st.push(e);}}}parts.push([L,c]);}
    parts.sort((a,b)=>b[1]-a[1]);const off=[];for(const[l,c]of parts.slice(1)){if(pieces&&c>90){const h=new Float32Array(TOT);let y=0,x=0;for(let q=0;q<TOT;q++){h[q]=lab[q]==l||f[q]>=0?f[q]:U*.5;if(lab[q]==l){y+=(q/NX|0)%NY;x+=q%NX;}}off.push({h,x:OX+x/c*U,y:OY+y/c*U});}for(let q=0;q<TOT;q++)if(lab[q]==l)f[q]=U*.5;}
    let c=0,x=0,y=0;for(let q=0;q<TOT;q++)if(f[q]<0){c++;x+=q%NX;y+=(q/NX|0)%NY;}this.left=c/FULL;if(c){this.cx=OX+x/c*U;this.cy=OY+y/c*U;}
    return{n,lost,off};
  }
}
// ───── 夜の移り変わり。投数が進むと、障子の向こうと道場の灯り、投げ方が変わる
export const ACTS=[
 {at:1,lamp:1,key:2.5,rim:2.4,rc:0xffc27a,hemi:.75,env:.75,sho:1,open:0,moon:0,dawn:0,snow:0,two:0,P:[.98,.62],G:[.42,.22],L:['one','three','rowH','huge','gun','curve','cross','gap','ten','ghost','sweep','lanes']},
 {at:13,name:'月',lamp:.7,key:2.1,rim:3,rc:0xa9c4ff,hemi:.6,env:.6,sho:.72,open:1,moon:1,dawn:0,snow:0,two:0,P:[.74,.60],G:[.28,.18],L:['moon','ring','curve','rowV','gun','rowH+one','sweep','moon','gap','ten','ghost','curve+rowH','ring','cross','huge','moon']},
 {at:29,name:'闇',lamp:0,key:.8,rim:1.7,rc:0x7f9fe8,hemi:.1,env:.16,sho:.07,open:1,moon:1,dawn:0,snow:0,two:0,P:[.92,.72],G:[.34,.2],flash:1,L:['three','rowH','ten','rowV','cross','huge','curve','lanes','ring','gun']},
 {at:47,name:'分身',lamp:1,key:2.3,rim:2.6,rc:0xffc27a,hemi:.7,env:.7,sho:.9,open:1,moon:1,dawn:0,snow:0,two:1,P:[.70,.58],G:[.24,.15],mu:[.15,.28],L:['mu','trio','lanes','trio','fan','gun','curve','fan','gap','trio','cross+one','ring','fan']},
 {at:67,name:'雪',lamp:.6,key:2,rim:3,rc:0xc4d6ff,hemi:.7,env:.65,sho:.7,open:1,moon:.8,dawn:.12,snow:1,two:0,P:[.68,.56],G:[.22,.13],mu:[.28,.4],L:['mu','renV','hover','renH','rowH+one','hover','gap','hover+rowV','sweep','hover','moon','ring','hover+rowH']},
 {at:87,name:'夜明け前',lamp:.3,key:2,rim:3,rc:0xe8a7a0,hemi:.75,env:.6,sho:.7,open:1,moon:.35,dawn:.5,snow:.25,two:1,P:[.61,.50],G:[.17,.10],mu:[.45,.65],L:['mu','renX','renH','renV','renX','trio','hover+rowH','fan+one','gap','curve+rowV','ring','trio+rowH','moon','sweep','cross+one','gun','hover']},
 {at:108,name:'百八',lamp:0,key:2.6,rim:4,rc:0xff8a4a,hemi:1.1,env:.9,sho:1.1,open:1,moon:0,dawn:1,snow:0,two:1,P:[.72,.72],G:[1,1],mu:[1,1],L:['trio+sun']}];
// ───── 短夜：四半分の二十七投、約四十秒。同じ技は続けず、見せ場だけを急ぎ足で。後半は G が負で、前の球が着く前に次が来る。L は場面ごとに切り混ぜて順に使う
const act=(i,o)=>({...ACTS[i],mu:0,...o});
export const MINI=[
 act(0,{at:1,P:[.92,.76],G:[.2,.1],fix:1,L:['one','rowH','three','curve','huge']}),
 act(1,{at:6,mu:[.3,.3],P:[.64,.55],G:[.05,-.05],fix:1,L:['moon','ring','gun','cross','sweep']}),
 act(2,{at:11,mu:[.6,.6],P:[.58,.52],G:[0,-.1],L:['ten','rowV','lanes','three']}),
 act(3,{at:15,mu:[.8,.8],P:[.48,.44],G:[-.12,-.2],L:['trio','fan','mu','hover','gap']}),
 act(5,{at:20,mu:[.9,.9],P:[.45,.41],G:[-.18,-.28],L:['renX','trio+rowH','moon','fan+one','hover+rowH','renV']}),
 act(6,{at:27,name:'夜明け',mu:[1,1],P:[.55,.55]})];
// 二つの長さ。goal：何投か、wait・last：場面の変わり目と最後の一投の前の間、f：球の飛ぶ時間（最初・最後・何投で最後になるか）、mu：この投数から無音の一投が紛れる、dead：残りがこれを切ると倒れる
export const COURSE=[{acts:ACTS,goal:GOAL,wait:2.7,last:4.6,f:[.4,.24,24],mu:50,dead:DEAD},{acts:MINI,goal:27,wait:1.05,last:2.2,f:[.33,.24,12],mu:5,dead:.5}];
// ───── 投げ方（g は勝負そのもの、P は光ってから着くまで、F は飛んでいる秒数）
const HAND=v3(-.42,2.5,FZ+1.1);
const ACT={
  one(g,P,F){const[x,y]=g.aim();g.fire({r:.30,x:x+(x>0?-1:1)*(g.n==1?.27:g.rnd(-.1,.1)),y:y+(g.n==1?.1:0),at:P,fl:F});},
  three(g,P,F){const[x,y]=g.aim(),a=g.rnd(0,3);for(let i=0;i<3;i++)g.fire({r:.27,x:i?cl(x+cos(a+i*2.6)*.78,-g.HX-.1,g.HX+.1):x,y:i?cl(y+sin(a+i*2.6)*.78,.15,g.HY):y,at:P,fl:F});},
  rowH(g,P,F){const[,y]=g.aim();for(let x=-g.HX-.3;x<=g.HX+.31;x+=.135)g.fire({r:.058,x,y,at:P,fl:F});},
  rowV(g,P,F){const[x]=g.aim();for(let y=.04;y<=g.HY+.3;y+=.135)g.fire({r:.058,x,y,at:P,fl:F});},
  cross(g,P,F){const[x,y]=g.aim(),d=g.R()<.5?1:-1;for(let t=-3.4;t<=3.4;t+=.135)for(const q of[1,-1]){const X=x+t*.707,Y=y+t*.707*q*d;if(Math.abs(X)<g.HX+.35&&Y>0&&Y<g.HY+.35)g.fire({r:.058,x:X,y:Y,at:P,fl:F});}},
  lanes(g,P,F){const[x]=g.aim(),o=g.rnd(-.1,.1);for(const c of[x+o,x+o-.72,x+o+.72])for(let y=.04;y<=g.HY+.3;y+=.135)if(Math.abs(c)<g.HX+.3)g.fire({r:.058,x:c,y,at:P,fl:F});},
  huge(g,P,F){const[x,y]=g.aim();g.fire({r:g.HX*.82,x:cl(x,-g.HX*.55,g.HX*.55),y:cl(y,.6,g.HY-.4),at:P*1.12,fl:F*1.2});},
  gun(g,P,F){g.on.boss?.({mode:'gun'});let[x,y]=g.aim();const n=26;for(let i=0;i<n;i++)g.later(i*.062,()=>{const[a,b]=g.aim();x+=(a-x)*.23;y+=(b-y)*.23;g.fire({r:.062,x:x+g.rnd(-.05,.05),y:y+g.rnd(-.09,.09),at:P*.42,fl:F*.62});if(i%2)g.on.gun?.();if(i==n-1)g.on.boss?.({mode:''});});return n*.062;},
  ten(g,P,F){let[x,y]=g.aim();y=Math.max(y,.96);for(let a=0;a<4;a++)for(let b=0;b<=a;b++)g.fire({r:.16,x:x+(b-a/2)*.56,y:y+.6-a*.46,at:P,fl:F});},
  ghost(g,P,F){const[x,y]=g.aim();for(let i=0;i<2;i++)g.later(i*.28,()=>{const[a,b]=g.aim();g.fire({r:.34,x:a,y:b,at:P*.95,fl:F,ghost:1,see:P*.95});});return .28;},
  // 曲がる魔球：大きく外へふくらんで、光った所へ戻ってくる
  curve(g,P,F){const[x,y]=g.aim(),d=x>0?-1:1;for(let i=0;i<3;i++)g.fire({r:.24,x:cl(x+(i-1)*.62,-g.HX-.1,g.HX+.1),y:cl(y+(i%2?0:g.rnd(-.35,.35)),.2,g.HY),at:P*1.05,fl:F*1.75,cv:d*(2.6-i*2.6),ch:i==1?2.6:.4});},
  // 薙ぎ払い：縦一列が端から順に来る。すき間を通り抜ける
  sweep(g,P,F){const d=g.R()<.5?1:-1,k=9,gy=g.rnd(.75,g.HY-.5);for(let i=0;i<k;i++)g.later(i*.075,()=>{const x=d*(i/(k-1)*2-1)*(g.HX+.12);for(let y=.06;y<=g.HY+.3;y+=.2)if(Math.abs(y-gy)>.72)g.fire({r:.07,x,y,at:P*1.1,fl:F});});return k*.075;},
  // 球の壁：一か所だけ空いている
  gap(g,P,F){const[x,y]=g.aim(),sx=x>0?-1:1,gx=cl(x+sx*g.rnd(.45,.8),-g.HX+.1,g.HX-.1),gy=cl(y+g.rnd(-.6,.6),.66,g.HY-.3);for(let a=-g.HX-.2;a<=g.HX+.21;a+=.235)for(let b=.08;b<=g.HY+.35;b+=.26)if(((a-gx)/.37)**2+((b-gy)/.82)**2>1)g.fire({r:.07,x:a,y:b,at:P*1.3,fl:F});},
  // 輪：外から縮んでくる。最後は真ん中が危ない
  ring(g,P,F){const[x,y]=g.aim();for(let k=0;k<4;k++)g.later(k*.16,()=>{const R0=1.25-k*.36,m=Math.max(5,Math.round(R0*17));for(let i=0;i<m;i++){const a=i/m*6.283,X=x+cos(a)*R0,Y=y+sin(a)*R0;if(Y>0&&Math.abs(X)<g.HX+.35)g.fire({r:.065,x:X,y:Y,at:P*1.05,fl:F});}});return .5;},
  // 月が落ちてくる。落ちているあいだ、空の月は消える
  moon(g,P,F){const[x,y]=g.aim(),a=P*1.75,f=P*1.45;g.later(a-f,()=>{g.on.hide?.(f+.5);g.on.shot?.(1);});g.fire({r:g.HX*.84,mat:'moon',from:v3(.75,3.55,WZ-1),x:cl(x,-g.HX*.55,g.HX*.55),y:cl(y,.6,g.HY-.4),at:a,fl:f,ch:.5});return P*.5;},
  // 最後の一投：初日の出が落ちてくる
  sun(g,P,F){const[x,y]=g.aim(),a=P*1.8,f=P*1.5;g.later(a-f,()=>{g.on.hide?.(f+.7);g.on.shot?.(1);});g.fire({r:g.HX*.9,mat:'sun',from:v3(0,3.35,WZ-1),x:cl(x,-g.HX*.5,g.HX*.5),y:cl(y,.6,g.HY-.4),at:a,fl:f,ch:.5});return P;},
  // 幾重もの列：一列ずつ、今いる所をねらい直しながら畳みかける
  renH:(g,P,F)=>chain(g,P,.44,6,.15,()=>0),
  renV:(g,P,F)=>chain(g,P,.44,6,.15,()=>1),
  renX:(g,P,F)=>chain(g,P,.44,8,.155,i=>i>>1&1),
  renZ:(g,P,F)=>chain(g,P,.44,12,.155,i=>[0,0,1,1,2,2,0,0,3,3,1,1][i]),
  // 無音の一投：構えも音もなく、光だけが出る。達人が立ったまま、間をずらして来る
  mu(g,P,F){let d=.5+g.rnd(0,.45);const k=g.stage>4?4:3;for(let i=0;i<k;i++){g.later(d,()=>silent(g,P));if(i<k-1)d+=g.rnd(.26,.62);}return d;},
  // 三人が順に一球ずつ、よけた先をねらう
  trio(g,P,F){for(const[i,q]of[-1,1,0].entries())g.later(i*.26,()=>{const[a,b]=g.aim();g.fire({r:.31,src:q,x:a,y:b,at:P,fl:F});if(i)g.on.shot?.(.4);});return .52;},
  // 三人が同時に、扇のように
  fan(g,P,F){const[x,y]=g.aim();for(const q of[-1,0,1])for(let i=0;i<3;i++)g.fire({r:.2,src:q,x:cl(x+q*.72+(i-1)*.12,-g.HX-.1,g.HX+.1),y:cl(y+(i-1)*.62*(q?1:.9)+q*.1,.2,g.HY),at:P*1.05,fl:F});},
  // 止まる魔球：空中で止まり、一つずつ不意に動き出す
  hover(g,P,F){const k=5,ord=g.mix([0,1,2,3,4]);for(let i=0;i<k;i++){const h=.75+ord[i]*.36,go=g.mini?Math.max(.42,P*.72):P*.72;g.fire({r:.27,x:0,y:9,hv:v3((i-2)*.78,1.5+(i%2?.75:0)+g.rnd(-.1,.1),-5.2),go,at:h+go,fl:F*.9,see:go,ch:.05});}return .75+4*.36;},
};
// 向き d：0＝横、1＝縦、2と3＝斜め。先に来る列ほど濃く光る
function chain(g,P,F,k,gap,dir){
  const w=Math.max(.54,P);g.on.boss?.({mode:'gun',k:0});
  for(let i=0;i<k;i++){g.later(i*gap,()=>{const[x,y]=g.aim(),a=[0,Math.PI/2,.72,-.72][dir(i)],c=cos(a),q=sin(a);for(let t=-3.6;t<=3.6;t+=.145){const X=x+t*c,Y=y+t*q;if(Math.abs(X)<g.HX+.3&&Y>0&&Y<g.HY+.3)g.fire({r:.058,x:X,y:Y,at:w,fl:F,dim:1,ch:.1});}});g.later(i*gap+w-F,()=>g.on.shu?.(i/(k-1)));}
  g.later((k-1)*gap+w-F,()=>{g.on.boss?.({mode:'',k:1.2});});return(k-1)*gap+w-P;
}
// 光ってから着くまでの時間だけは、ほかの球と変わらないようにする
const silent=(g,P)=>{const[x,y]=g.aim(),w=Math.max(.52,P);g.fire({r:.27,mat:'dark',src:g.acts[g.stage].two?g.pick([-1,0,1]):0,x,y,at:w,fl:.26,ch:.05});};
// ───── 勝負。画面や音のことは on に渡された関数を呼ぶだけ
const KX=1-0.8051983240180706,KV=1-0.8898817709880238,KT=1-0.8751733190429475;    // 1コマ分の追いつき方（exp(-26/120)、exp(-14/120)、exp(-16/120)）
export const size=wide=>wide?[1.9,2.35]:[1.12,2.75];
export class Sim{
  constructor(seed,{w=0,x=0,y=57,s=0}={},on={}){
    this.mini=s?1:0;this.c=COURSE[this.mini];this.acts=this.c.acts;this.goal=this.c.goal;this.deck=[];
    this.R=dice(seed);this.on=on;this.w=w;[this.HX,this.HY]=size(w);this.body=new Body();
    this.x0=this.ix=x;this.y0=this.iy=y;this.m='';this.k=0;this.aimTo();this.px=this.tx;this.py=this.ty;this.vx=this.tilt=this.dx=this.dy=0;
    this.n=0;this.stage=0;this.next=.35;this.shots=[];this.q=[];this.land=[];this.hurt=new Set();this.over=0;this.by='';this.act='';this.src=0;this.last='';
  }
  rnd(a,b){return a+this.R()*(b-a);}
  pick(a){return a[this.R()*a.length|0];}
  mix(a){for(let i=a.length;i-->1;){const j=this.R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
  aim(){return[cl(this.px+this.body.cx,-this.HX,this.HX),cl(this.py+this.body.cy,.1,this.HY)];}
  aimTo(){this.tx=cl(this.ix*STEP,-this.HX,this.HX);this.ty=cl(this.iy*STEP,PH/2-.02,this.HY);}
  later(d,f){const a=this.act,s=this.src;this.q.push([d,()=>{const b=this.act,r=this.src;this.act=a;this.src=s;f();this.act=b;this.src=r;}]);}
  // at：着弾までの秒数、fl：飛んでいる秒数
  fire(o){
    const q={x:o.x,y:Math.max(o.y,o.r+.01)};   // 球は床より下に沈まない
    Object.assign(q,{from:o.from||v3(HAND.x+(o.src??this.src)*2.15,HAND.y,HAND.z),mat:o.mat,hv:o.hv,go:o.go||0,age:0,flash:!!this.acts[this.stage].flash,no:this.n,act:this.act,sd:(a,b)=>len(a-q.x,b-q.y)-o.r,t:-o.at,fl:o.fl,see:o.see||o.at,big:o.r,ghost:o.ghost,dim:o.dim,cv:o.cv||0,ch:o.ch??.25,small:o.r<.1});
    this.shots.push(q);this.on.fire?.(q);
  }
  throwOne(){
    if(this.n>=this.goal){this.next=9;return;}
    const nx=this.acts[this.stage+1];if(nx&&this.n+1>=nx.at){this.stage++;this.src=0;this.on.act?.(this.stage);this.next=nx.at==this.goal?this.c.last:this.c.wait;return;}
    const n=++this.n,A=this.acts[this.stage],i=n-A.at,all=(this.acts[this.stage+1]?.at||this.goal+1)-A.at,q=cl(i/Math.max(1,all-1)),P=mix(...A.P,q),F=mix(this.c.f[0],this.c.f[1],cl(n/this.c.f[2]));
    let k;if(this.mini){if(!i)this.deck=A.fix?A.L.slice():this.mix(A.L.slice());k=n==this.goal-1?'renZ':this.deck[i%this.deck.length];}
    else{k=this.stage<2&&i<A.L.length?A.L[i]:this.pick(A.L.length>1?A.L.filter(x=>x!=this.last):A.L);if(n==50)k='mu';if(n==90)k='renX';if(n==GOAL-1)k='renZ';}this.last=k;
    this.src=A.two?this.pick([-1,0,1]):0;const[a,b]=k.split('+');this.act=a;if(a!='mu')this.on.boss?.({k:0,sp:.75/Math.max(.2,P-F)});
    let ex=ACT[a](this,P,F)||0;if(b){const d=ex+P*.5;this.later(d,()=>{this.act=b;ACT[b](this,P,F);});ex=d;}
    if(a!='moon'&&a!='hover'&&a!='mu'&&!a.startsWith('ren'))this.later(Math.max(0,P-F),()=>this.on.shot?.(a=='huge'?1:.4));
    if(a!='mu')this.on.aim?.();const L=P*(a=='moon'?1.75:1)+ex;this.next=L+mix(...A.G,q);
    // 普通の球に紛れて、着いた直後のほっとした所へ来る
    if(a!='mu'&&A.mu&&(k.includes('sun')||n>this.c.mu&&this.R()<mix(...A.mu,q))){this.act='mu';this.later(k.includes('sun')?ex+P*1.8+.3:Math.max(.1,L+(k.includes('gap')?P*.3:0)-this.rnd(.06,.28)),()=>silent(this,P));this.act=a;}
  }
  hit(o){
    const c=cos(-this.tilt),q=sin(-this.tilt),res=this.body.cut((a,b)=>o.sd(this.px+a*c+b*q,this.py-a*q+b*c),!!this.on.hit);
    if(!res){this.on.miss?.(o);return;}
    this.hurt.add(o.no);if(this.body.left<this.c.dead&&!this.over){this.over=1;this.by=o.act;}
    this.on.hit?.(o,res);
  }
  // 1コマ（1/120秒）。X・Y は指がねらっている場所。2コマに1回だけ読んで、そのまま記録になる
  step(X,Y){
    if(!(this.k&1)){const a=cl(Math.round(X/STEP)-this.ix,-LIM,LIM),b=cl(Math.round(Y/STEP)-this.iy,-LIM,LIM);this.move(a,b);this.m+=code(a)+code(b);}
    this.sub();
  }
  move(a,b){this.ix+=a;this.iy+=b;this.aimTo();}
  sub(){
    this.k++;const ox=this.px,oy=this.py,v=7*DT;
    this.px+=cl((this.tx-this.px)*KX,-v,v);this.py+=cl((this.ty-this.py)*KX,-v,v);this.dx=this.px-ox;this.dy=this.py-oy;
    this.vx+=(this.dx/DT-this.vx)*KV;this.tilt+=(cl(-this.vx*.09,-.5,.5)-this.tilt)*KT;
    this.next-=DT;if(this.next<=0)this.throwOne();
    if(this.n>=this.goal&&!this.shots.length&&!this.q.length){this.over=2;return;}
    for(let i=this.q.length;i--;){this.q[i][0]-=DT;if(this.q[i][0]<=0){const f=this.q[i][1];this.q.splice(i,1);f();}}
    for(const o of this.shots){o.t+=DT;o.age+=DT;if(o.hv&&!o.rel&&o.t>=-o.go){o.rel=1;[o.x,o.y]=this.aim();o.y=Math.max(o.y,o.big+.01);this.on.aim?.();}
      if(o.t>=0&&!o.did){o.did=1;if(this.over)continue;if(!o.small)this.hit(o);else if(Math.abs(o.x-this.px)<.9&&Math.abs(o.y-this.py)<.9)this.land.push(o);}}
    // 同時に着いた小さい球は、まとめて一回で削る
    const L=this.land;if(L.length){this.land=[];const k=L.length;if(!this.over)this.hit(k==1?L[0]:{...L[0],x:L.reduce((q,o)=>q+o.x,0)/k,y:L.reduce((q,o)=>q+o.y,0)/k,m:k,sd:(a,b)=>{let d=9;for(const o of L){const e=o.sd(a,b);if(e<d)d=e;}return d;}});}
    this.sweep();
  }
  sweep(){if(this.shots.some(o=>o.t>.6))this.shots=this.shots.filter(o=>{if(o.t<=.6)return true;this.on.drop?.(o);return false;});}
  // 終わったあと、飛んでいた球だけを通り過ぎさせる
  drift(dt){for(const o of this.shots){o.t+=dt;o.age+=dt;}this.sweep();}
  log(){return{w:this.w,x:this.x0,y:this.y0,m:this.m,...(this.mini?{s:1}:{})};}
  score(){return this.over==2?1000+tenth(this.body.left):this.n;}
}
// クリアした人は 1000＋残り（0.1％きざみ）、まだの人は何投目まで行ったか。だから、クリアした人が必ず上に来る
export const tenth=v=>Math.min(1000,Math.floor(v*1000+1e-6)),start=(px,py)=>({x:Math.round(px/STEP),y:Math.round(py/STEP)});
export const label=s=>s>1000?`残り${((s-1000)/10).toFixed(1)}％`:`${s}投`;
const BASE=80,code=v=>{const c=BASE+v;return String.fromCharCode(c>=92?c+1:c);},read=c=>(c>92?c-1:c)-BASE;  // 1目盛り＝1文字。送るときにふくらむ文字（円記号の仲間）は飛ばす
/* 順位表用：指の動きの記録から、最初から遊び直す */
export function replay(seed,log,mini=0){   // mini：短夜の表なら1。記録の長さの種類と合わなければ断る
  if(!log||typeof log!='object'||(log.w!==0&&log.w!==1)||(log.s===1?1:0)!==mini||(log.s!==undefined&&log.s!==1)||![log.x,log.y].every(Number.isInteger)||typeof log.m!='string'||log.m.length%2||log.m.length>2*60*600)return{bad:'log'};
  const[X,Y]=size(log.w);if(Math.abs(log.x*STEP)>X+.01||log.y*STEP<PH/2-.03||log.y*STEP>Y+.01)return{bad:'start'};
  const g=new Sim(seed,log),m=log.m;
  for(let i=0;i<m.length;i+=2){const a=read(m.charCodeAt(i)),b=read(m.charCodeAt(i+1));if(!(Math.abs(a)<=LIM&&Math.abs(b)<=LIM))return{bad:'move'};
    g.move(a,b);g.sub();if(!g.over)g.sub();if(g.over)return i+2==m.length?{score:g.score(),clear:g.over==2,n:g.n,sec:g.k*DT}:{bad:'after'};}
  return{bad:'short'};
}
