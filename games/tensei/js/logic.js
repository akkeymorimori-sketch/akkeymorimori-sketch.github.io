// 描いた目から特徴を測る。画面とは無関係で、記録した線だけから決まる（端末で答えが変わらないよう、四則と平方根しか使わない）
// 線は {t:0太い 1細い 2白, p:[x,y,半径, x,y,半径, …]}。座標は整数で、目のまわりが 0〜1000。ひもや眉はその外（-300〜1300）まで描ける
export const N=96,MAXP=2000,LO=-300,HI=1300;
export const sock=m=>({x:500+18*m,y:516,rx:371,ry:242}); // m：画面の右の目が1、左が-1
const cl=(v,a,b)=>v<a?a:v>b?b:v;
export function raster(st){const g=new Uint8Array(N*N),k=N/1000;
  for(const s of st){const p=s.p,v=s.t===2?2:1;for(let i=0;i<p.length;i+=3){const a=Math.max(0,i-3),d=Math.sqrt((p[i]-p[a])*(p[i]-p[a])+(p[i+1]-p[a+1])*(p[i+1]-p[a+1])),n=Math.max(1,Math.ceil(d/6));
    for(let q=1;q<=n;q++){const u=q/n,x=(p[a]+(p[i]-p[a])*u)*k,y=(p[a+1]+(p[i+1]-p[a+1])*u)*k,r=Math.max(.55,(p[a+2]+(p[i+2]-p[a+2])*u)*k);
      for(let Y=Math.max(0,Math.floor(y-r));Y<=Math.min(N-1,Math.floor(y+r));Y++)for(let X=Math.max(0,Math.floor(x-r));X<=Math.min(N-1,Math.floor(x+r));X++){const e=X+.5-x,f=Y+.5-y;if(e*e+f*f<=r*r)g[Y*N+X]=v}}}}
  return g}
// 同じ種類のマスのつながりを調べる
function parts(ok){const id=new Int16Array(N*N).fill(-1),out=[];for(let i=0;i<N*N;i++){if(id[i]>=0||!ok(i))continue;const q=[i],n=out.length,o={n:0,x:0,y:0,edge:false,cells:q};id[i]=n;
    for(let h=0;h<q.length;h++){const c=q[h],x=c%N,y=(c-x)/N;o.n++;o.x+=x+.5;o.y+=y+.5;if(!x||!y||x===N-1||y===N-1)o.edge=true;
      for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,d=Y*N+X;if(X<0||Y<0||X>=N||Y>=N||id[d]>=0||!ok(d))continue;id[d]=n;q.push(d)}}
    o.x/=o.n;o.y/=o.n;out.push(o)}return out}
export function measure(st,m){const S=sock(m),k=N/1000,g=raster(st),ink=i=>g[i]===1,cx=S.x*k,cy=S.y*k,rx=S.rx*k,ry=S.ry*k;
  const el=(x,y)=>Math.sqrt((x-cx)*(x-cx)/(rx*rx)+(y-cy)*(y-cy)/(ry*ry));
  const o={any:false,gx:0,gy:0,size:0,light:0,tips:[],lash:0,lashSt:[],still:[],patch:false,strap:false};
  // まわりが墨だらけの点は、線の先ではなく塗りつぶしの一部
  const solid=(px,py)=>{const X=Math.floor(px*k),Y=Math.floor(py*k);let a=0,b=0;for(let y=Y-5;y<=Y+5;y++)for(let x=X-5;x<=X+5;x++)if(x>=0&&y>=0&&x<N&&y<N){b++;if(g[y*N+x]===1)a++}return b>30&&a>b*.46};
  // 眼帯：白目をすっかり覆い、さらに外まではみ出している。大きな黒目と違い、左右の端まで覆う
  {let sc=0,cov=0,dark=0,rc=0,rcov=0,pale=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=g[y*N+x],e=el(x+.5,y+.5);if(e<1){sc++;if(v)cov++;if(v===1)dark++;if(v===2)pale++}else if(e>1.05&&e<1.3){rc++;if(v)rcov++}}
    const far=s=>{for(let i=0;i<s.p.length;i+=3)if(el(s.p[i]*k,s.p[i+1]*k)>1.95&&!solid(s.p[i],s.p[i+1]))return true;return false};o.strap=st.some(far);
    if(cov>=sc*.8&&dark>=sc*.5&&rcov>=rc*(o.strap?.35:.68))o.patch=true;
    else if(dark<sc*.14&&(o.strap||pale>=sc*.5)){ // 白い眼帯：輪郭だけで囲み、中に黒目がない
      const h=parts(i=>g[i]!==1).find(p=>p.n>sc*.85&&!p.edge&&Math.abs(p.x-cx)<rx*.4&&Math.abs(p.y-cy)<ry*.6);if(h&&(h.n>=sc*1.15||pale>=sc*.5))o.patch=true}
    if(o.patch){o.still=st.map((_,j)=>j);return o}}
  // 縁からの深さ。いちばん深い所のまわりが黒目
  const d=new Int16Array(N*N);let deep=0,tot=0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;d[i]=ink(i)?Math.min(y?d[i-N]:0,x?d[i-1]:0,y&&x?d[i-N-1]:0,y&&x<N-1?d[i-N+1]:0)+1:0}
  for(let y=N-1;y>=0;y--)for(let x=N-1;x>=0;x--){const i=y*N+x;if(d[i])d[i]=Math.min(d[i],(y<N-1?d[i+N]:0)+1,(x<N-1?d[i+1]:0)+1,(y<N-1&&x<N-1?d[i+N+1]:0)+1,(y<N-1&&x?d[i+N-1]:0)+1);if(d[i]&&el(x+.5,y+.5)<1.12){tot++;if(d[i]>deep)deep=d[i]}}
  o.any=tot>0;if(o.any){let n=0,x0=0,y0=0;const lim=deep>=3?Math.max(2,Math.ceil(deep*.5)):1;
    for(let i=0;i<N*N;i++)if(d[i]>=lim){const x=i%N+.5,y=(i-i%N)/N+.5;if(el(x,y)<1.12){n++;x0+=x;y0+=y}}
    x0/=n;y0/=n;o.gx=cl((x0-cx)/rx*1.75,-1,1);o.gy=cl((y0-cy)/ry*1.9,-1,1);
    // 黒目の広さ：黒目の中心につながる黒のうち、目の中にある分
    let c=0;for(let i=0;i<N*N;i++)if(d[i]>=Math.min(2,lim)&&el(i%N+.5,(i-i%N)/N+.5)<1.12)c++;o.size=c/(3.14159*rx*ry);
    const pr=Math.sqrt(Math.max(c,30)/3.14159)*1.25;
    // 光：黒に囲まれた白い所。白い筆で縁に入れた分も数える
    const near=p=>(p.x-x0)*(p.x-x0)+(p.y-y0)*(p.y-y0)<pr*pr*1.7,small=p=>p.n>=3&&p.n<Math.max(14,c*.4),W=parts(i=>g[i]===2);
    const holes=parts(i=>g[i]!==1),used=new Set();
    for(const p of W){if(!near(p)||!small(p))continue;let a=0,b=0;const own=new Set(p.cells);for(const i of p.cells)for(const e of[1,-1,N,-N])if(!own.has(i+e)){b++;if(ink(i+e))a++}if(a/b>=.42){o.light++;p.cells.forEach(i=>used.add(i))}}
    for(const p of holes)if(!p.edge&&near(p)&&small(p)&&!p.cells.some(i=>used.has(i)))o.light++}
  // まつ毛：目の縁から外へ飛び出す線の先を数える。ぎざぎざに続けて描いても1本ずつ数える
  st.forEach((s,j)=>{if(s.t===2)return;const e=[];for(let i=0;i<s.p.length;i+=3)e.push(el(s.p[i]*k,s.p[i+1]*k));let lo=e[0],hi=e[0],at=0,up=true,n=0,lo0=9;
    const add=(h,l,i)=>{const len=h-Math.max(l,.92);
      if(h>1.17&&len>.14&&l<1.35&&!solid(s.p[i*3],s.p[i*3+1])){n++;o.lash+=len;o.tips.push([s.p[i*3],s.p[i*3+1]])}};
    // 外から内へ描き始めた線も数えるため、最初の点も山として扱う
    for(let i=1;i<e.length;i++){if(up){if(e[i]>hi){hi=e[i];at=i}else if(hi-e[i]>.13){add(hi,at===0?Math.min(...e.slice(0,i+40)):lo,at);up=false;lo=e[i]}}else{if(e[i]<lo)lo=e[i];else if(e[i]-lo>.13){up=true;hi=e[i];at=i}}}
    if(up&&e.length>1)add(hi,at===0?Math.min(...e):lo,at);
    if(n&&Math.min(...e)>.55)o.lashSt.push(j);else if(Math.min(...e)>1.15)o.still.push(j)});
  return o}
// 両目を合わせて、竜の動きのもとにする
export function dragonOf(L,R){const P=(L.patch?1:0)+(R.patch?1:0),n=(L.any?1:0)+(R.any?1:0)||1,cross=L.any&&R.any?(L.gx-R.gx)/2:0;
  const o={gx:(L.gx+R.gx)/n,gy:(L.gy+R.gy)/n,cross,light:L.light+R.light,lash:(L.lash+R.lash)/2,lashL:L.lash,lashR:R.lash,n:L.tips.length+R.tips.length,patch:P,side:L.patch?-1:R.patch?1:0,blind:P>0&&!L.any&&!R.any};
  o.heavy=o.lash>=7.5;o.flap=o.lash>=.45;o.dazzle=o.light>=7;
  const mag=Math.sqrt(o.gx*o.gx+o.gy*o.gy);
  o.mode=o.blind?'blind':cross>.3&&cross>mag*.8?'cross':cross<-.3&&-cross>mag*.8?'apart':mag<.2?'front':'go';
  // 行き先：見ているほうのいちばん近いもの。まつ毛が重すぎると、どこを見ていても池へ落ちる
  o.dest=o.blind||o.mode==='cross'||o.heavy?'pond':o.mode==='apart'?'none':o.mode==='front'?'moon':Math.abs(o.gx)>Math.abs(o.gy)?o.gx>0?'bell':'pine':o.gy<0?'moon':'pond';
  return o}
// 名前と、起きたこと
export function tell(o){const a=[];if(o.blind){return{name:o.patch>1?'両目に眼帯をした竜':'眼帯のせいで何も見えない竜',text:['壁を破って飛び出した。','何も見えないので、勘だけで飛ぶ。','池に落ちた。眼帯だけ出している。']}}
  if(o.patch)a.push([3.4,'眼帯をした']);
  if(o.heavy)a.push([3,'まつ毛が重い']);else if(o.flap)a.push([1.6+Math.min(1,o.lash/3),'まつ毛で羽ばたく']);
  if(o.dazzle)a.push([2.9,'自分がまぶしい']);else if(o.light>=3)a.push([2.1,'目がきらきらした']);else if(o.light)a.push([1,'目に光のある']);
  if(o.mode!=='front'||!a.length)a.push(o.mode==='cross'?[2.8,'自分の鼻が気になる']:o.mode==='apart'?[2.8,'右と左でもめる']:o.mode==='front'?[1.2,'まっすぐな']:[1.9,{bell:'鐘が気になる',pine:'松が気になる',moon:'月ばかり見る',pond:'足もとばかり見る'}[Math.abs(o.gx)>Math.abs(o.gy)?o.gx>0?'bell':'pine':o.gy<0?'moon':'pond']]);
  a.sort((x,y)=>y[0]-x[0]);const top=a.slice(0,2).map(x=>x[1]),name=(top.length>1?o.patch?top[0]+top[1]:`${top[0]}、${top[1]}`:top[0])+'竜';
  const t=['壁を破って飛び出した。'];
  if(o.mode==='cross')t.push('自分の鼻先を追いかけて、ぐるぐる回る。');else if(o.mode==='apart')t.push('右目は右へ、左目は左へ行きたがる。');
  if(o.dazzle)t.push(`目に入れた${o.light}つの光がまぶしくて、前が見えない。`);else if(o.light>=3)t.push('飛んだあとに、きらきらが散る。');
  if(o.patch)t.push('片目なので距離がつかめず、手前で空振りした。');
  if(o.heavy)t.push(`${o.n}本のまつ毛が重くて、頭が上がらない。`);else if(o.flap)t.push(`${o.n}本のまつ毛をぱたぱたさせる。`);
  t.push(o.mode==='cross'?'目を回して、池に落ちた。目だけ出している。':o.dest==='none'?'どちらにも行けず、その場に残った。':o.mode==='front'&&!o.heavy?'雲を抜け、まっすぐ月まで昇った。':{bell:o.dazzle?'何も見えないまま、鐘に頭からぶつかった。':'よく見ていたはずの鐘に、頭からぶつかった。',pine:'松に突っこんで、出られなくなった。',moon:'月まで行って、そのまま離れない。',pond:'池に落ちた。目だけ出している。'}[o.dest]);
  return{name,text:t.length>4?[t[0],...t.slice(-3)]:t}}
