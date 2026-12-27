// 墨の筆づかい。紙の色と墨の色はここで決める
export const PAPER='#f1f0ec',INK='#15151a',RED='#c0272d';
export function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
// 点をなめらかにつなぎ、細かい点の列にする
export function curve(p,step=4,closed=false){const o=[],n=p.length,g=i=>closed?p[(i+n)%n]:p[clamp(i,0,n-1)];
  for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),m=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));
    for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3);o.push([f(0),f(1)])}}
  if(!closed)o.push(p[n-1]);return o}
const prof=(w,t)=>{if(typeof w==='number')return w;const x=t*(w.length-1),i=Math.min(w.length-2,x|0);return lerp(w[i],w[i+1],x-i)};
// 筆の一本。w：太さ（配列なら始めから終わりへ変わる）　dry：かすれ　a：濃さ
export function brush(c,pts,w,{dry=.25,a=.92,col=INK,r=Math.random,step=4}={}){
  const s=curve(pts,step),n=s.length;if(n<2)return;const N=s.map((p,i)=>{const q=s[Math.max(0,i-1)],e=s[Math.min(n-1,i+1)],dx=e[0]-q[0],dy=e[1]-q[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]}),W=s.map((_,i)=>prof(w,i/(n-1))/2),mx=Math.max(...W)*2;
  c.save();c.fillStyle=c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';
  // 芯：かすれが強いほど薄い
  const core=clamp(1-dry*1.25);if(core>0){c.globalAlpha=a*core;c.beginPath();let j=0;
    for(let i=0;i<n;i++){j=lerp(j,(r()-.5)*.22,.3);const v=W[i]*(1+j);c[i?'lineTo':'moveTo'](s[i][0]+N[i][0]*v,s[i][1]+N[i][1]*v)}
    for(let i=n-1;i>=0;i--){j=lerp(j,(r()-.5)*.22,.3);const v=W[i]*(1+j);c.lineTo(s[i][0]-N[i][0]*v,s[i][1]-N[i][1]*v)}c.closePath();c.fill()}
  // 毛：一本ずつ、途切れながら走る
  const h=Math.max(3,Math.round(mx*(.5+dry*.5)));
  for(let k=0;k<h;k++){const u=(k+.5)/h*2-1+(r()-.5)*.1,f1=.02+r()*.03,p1=r()*9,p2=r()*9,ink=r();c.globalAlpha=a*(.35+.6*r());c.lineWidth=Math.max(.7,mx/h*(.6+r()*.9));let on=false;c.beginPath();
    for(let i=0;i<n;i++){const t=i/n,z=.5+.32*Math.sin(i*f1*step+p1)+.18*Math.sin(i*f1*step*2.7+p2),go=z*.55+ink*.45>dry*(.45+t*.75)&&W[i]>.25;
      if(go){const x=s[i][0]+N[i][0]*W[i]*u*1.03,y=s[i][1]+N[i][1]*W[i]*u*1.03;c[on?'lineTo':'moveTo'](x,y)}on=go}
    c.stroke()}
  c.restore()}
export function path(c,pts,step=6){const s=curve(pts,step,true);c.beginPath();s.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.closePath()}
// にじみ：柔らかい点を重ねる
let dot;const soft=()=>{if(dot)return dot;dot=canvas(128,128);const c=dot.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(21,21,26,1)');g.addColorStop(.5,'rgba(21,21,26,.42)');g.addColorStop(1,'rgba(21,21,26,0)');c.fillStyle=g;c.fillRect(0,0,128,128);return dot};
export function wash(c,pts,rad,a,r=Math.random){const s=curve(pts,rad*.28);c.save();s.forEach(p=>{const q=rad*(.75+r()*.5);c.globalAlpha=a*(.6+r()*.8);c.drawImage(soft(),p[0]-q+(r()-.5)*rad*.4,p[1]-q+(r()-.5)*rad*.4,q*2,q*2)});c.restore()}
// 和紙：繊維と淡いむら
export function paper(w,h,seed=1,tone=PAPER){const k=canvas(w,h),c=k.getContext('2d'),r=rng(seed);c.fillStyle=tone;c.fillRect(0,0,w,h);
  for(let i=0;i<26;i++)wash(c,[[r()*w,r()*h],[r()*w,r()*h]],Math.max(w,h)*.12,.004,r);
  c.lineWidth=1;for(let i=0;i<w*h/2600;i++){const x=r()*w,y=r()*h,a=r()*6.3,l=6+r()*22;c.strokeStyle=r()<.5?`rgba(255,255,255,${.3+r()*.4})`:`rgba(70,66,60,${.03+r()*.06})`;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.5+(r()-.5)*8,y+Math.sin(a)*l*.5+(r()-.5)*8,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}
  return k}
