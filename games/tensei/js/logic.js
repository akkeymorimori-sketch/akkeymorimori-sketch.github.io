// 描いた目から特徴を測る。画面とは無関係で、記録した線だけから決まる（端末で答えが変わらないよう、四則と平方根しか使わない）
// 線は {t:0太い 1細い 2白 3紅, p:[x,y,半径, x,y,半径, …]}。座標は整数で、目のまわりが 0〜1000。ひもや眉はその外（-300〜1300）まで描ける
import{MEET,KINDS,FIN,WAY,CALL}from'./tales.js';
export const N=96,MAXP=2000,LO=-300,HI=1300;
export const sock=m=>({x:500+18*m,y:516,rx:371,ry:242}); // m：画面の右の目が1、左が-1
const cl=(v,a,b)=>v<a?a:v>b?b:v;
export function raster(st){const g=new Uint8Array(N*N),k=N/1000;
  for(const s of st){const p=s.p,v=s.t>1?s.t:1;for(let i=0;i<p.length;i+=3){const a=Math.max(0,i-3),d=Math.sqrt((p[i]-p[a])*(p[i]-p[a])+(p[i+1]-p[a+1])*(p[i+1]-p[a+1])),n=Math.max(1,Math.ceil(d/6));
    for(let q=1;q<=n;q++){const u=q/n,x=(p[a]+(p[i]-p[a])*u)*k,y=(p[a+1]+(p[i+1]-p[a+1])*u)*k,r=Math.max(.55,(p[a+2]+(p[i+2]-p[a+2])*u)*k);
      for(let Y=Math.max(0,Math.floor(y-r));Y<=Math.min(N-1,Math.floor(y+r));Y++)for(let X=Math.max(0,Math.floor(x-r));X<=Math.min(N-1,Math.floor(x+r));X++){const e=X+.5-x,f=Y+.5-y;if(e*e+f*f<=r*r)g[Y*N+X]=v}}}}
  return g}
// 同じ種類のマスのつながりを調べる
function parts(ok){const id=new Int16Array(N*N).fill(-1),out=[];for(let i=0;i<N*N;i++){if(id[i]>=0||!ok(i))continue;const q=[i],n=out.length,o={n:0,x:0,y:0,edge:false,cells:q};id[i]=n;
    for(let h=0;h<q.length;h++){const c=q[h],x=c%N,y=(c-x)/N;o.n++;o.x+=x+.5;o.y+=y+.5;if(!x||!y||x===N-1||y===N-1)o.edge=true;
      for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,d=Y*N+X;if(X<0||Y<0||X>=N||Y>=N||id[d]>=0||!ok(d))continue;id[d]=n;q.push(d)}}
    o.x/=o.n;o.y/=o.n;out.push(o)}return out}
// 線の引き方から読み取るもの：つぶった目、ぐるぐる、涙、眉、筆の太さ、荒さ
function lines(o,st,m,S,el,k,g){let len=0,w=0,rev=0;const inn=[];st.forEach((q,j)=>{const p=q.p,n=p.length/3;if(q.t===2)return;let x0=9999,x1=-9999,y0=9999,y1=-9999,L=0,ins=0,go=0,r=0,pdx=0,pdy=0;for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);r=Math.max(r,p[i+2]);if(el(x*k,y*k)<1.02)ins++;
      if(i){const dx=x-p[i-3],dy=y-p[i-2],d=Math.sqrt(dx*dx+dy*dy);L+=d;w+=d*(p[i+2]+p[i-1])/2;go+=dx<0?-dx:dx;if(dx*pdx+dy*pdy<-.5*d*Math.sqrt(pdx*pdx+pdy*pdy))rev++;if(d>4){pdx=dx;pdy=dy}}}
    len+=L;if(ins>n*.55)inn.push({q,x0,x1,y0,y1,L,r});
    // 涙：下のふちから、まっすぐ下へ長く引いた線
    if(x1-x0<150&&y1>905&&y1-y0>150&&y0>S.y&&y0<S.y+S.ry*1.45){o.tear=true;o.skip.push(j)}
    // 眉：目の上に引いた、まっすぐな横線の傾き。鼻のほうが低ければ怒り、高ければ困り顔
    if(q.t<2&&x1-x0>240&&go<(x1-x0)*1.3&&y1<S.y-S.ry*.35){const a=p[0]<p[p.length-3]?0:p.length-3,b=p.length-3-a,X=p[b]-p[a],Y=p[b+1]-p[a+1];let dev=0;for(let i=0;i<p.length;i+=3){const v=p[i+1]-(p[a+1]+Y*(p[i]-p[a])/(X||1));dev=Math.max(dev,v<0?-v:v)}if(dev<X*.17){o.brow=-m*Y/X;o.skip.push(j)}}});
  o.nib=len?w/len:0;o.messy=rev;
  // ぐるぐる：中心のまわりを2周以上し、線のあいだに白がのぞく
  for(const{q,x0,x1,y0,y1}of inn){const p=q.p,X=(x0+x1)/2,Y=(y0+y1)/2,A=(x1-x0)/2,B=(y1-y0)/2;if(A<80||B<80||A>B*2.2||B>A*2.2)continue;let net=0,last=-1;for(let i=0;i<p.length;i+=3){const a=p[i]-X,b=p[i+1]-Y,c=a>=0?b>=0?0:3:b>=0?1:2;if(last>=0&&c!==last){const d=(c-last+4)%4;net+=d===1?1:d===3?-1:0}last=c}
    if((net<0?-net:net)<8)continue;let a=0,b=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=((x+.5)/k-X)/A,v=((y+.5)/k-Y)/B;if(u*u+v*v<.9){b++;if(g[y*N+x]&1)a++}}if(a<b*.76)o.swirl=true}
  // つぶった目：目の中が、横に長い細い線だけ。山なりなら笑っている、それ以外は寝ている
  if(inn.length&&!o.swirl){let x0=9999,x1=0,y0=9999,y1=0,L=0,r=0;for(const q of inn){x0=Math.min(x0,q.x0);x1=Math.max(x1,q.x1);y0=Math.min(y0,q.y0);y1=Math.max(y1,q.y1);L+=q.L;r=Math.max(r,q.r)}const X=x1-x0;
    if(X>300&&y1-y0<X*.62&&r<46&&L<X*2.1){let a=0,an=0,b=0,bn=0;for(const{q}of inn)for(let i=0;i<q.p.length;i+=3){const u=(q.p[i]-x0)/X;if(u>.35&&u<.65){a+=q.p[i+1];an++}else if(u<.2||u>.8){b+=q.p[i+1];bn++}}if(an)o.shut=bn&&b/bn-a/an>X*.09?2:1}}}
// 同じ目なら同じ旅になるように、描いた線から番号を作る
export function seedOf(...sts){let h=2166136261;for(const st of sts)for(const q of st)for(const v of q.p)h=Math.imul(h^(v&1023),16777619);return h>>>0}
function eyeOf(st,m){const S=sock(m),k=N/1000,g=raster(st),ink=i=>g[i]===1,cx=S.x*k,cy=S.y*k,rx=S.rx*k,ry=S.ry*k;
  const el=(x,y)=>Math.sqrt((x-cx)*(x-cx)/(rx*rx)+(y-cy)*(y-cy)/(ry*ry));
  const o={any:false,gx:0,gy:0,size:0,light:0,tips:[],lash:0,lashSt:[],still:[],patch:false,strap:false,diag:false,dark:false,make:0,rr:0,red:false,point:0,flat:false,shut:0,swirl:false,tear:false,brow:0,nib:0,messy:0,skip:[]};lines(o,st,m,S,el,k,g);
  // まわりが墨だらけの点は、線の先ではなく塗りつぶしの一部
  const solid=(px,py)=>{const X=Math.floor(px*k),Y=Math.floor(py*k);let a=0,b=0;for(let y=Y-5;y<=Y+5;y++)for(let x=X-5;x<=X+5;x++)if(x>=0&&y>=0&&x<N&&y<N){b++;if(g[y*N+x]&1)a++}return b>30&&a>b*.46};
  // 眼帯：白目をすっかり覆い、さらに外まではみ出している。大きな黒目と違い、左右の端まで覆う
  {let sc=0,cov=0,dark=0,rc=0,rcov=0,pale=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=g[y*N+x],e=el(x+.5,y+.5);if(e<1){sc++;if(v)cov++;if(v&1)dark++;if(v===2)pale++}else if(e>1.05&&e<1.3){rc++;if(v)rcov++}}
    const far=s=>{for(let i=0;i<s.p.length;i+=3)if(el(s.p[i]*k,s.p[i+1]*k)>1.95&&!solid(s.p[i],s.p[i+1]))return true;return false};o.strap=st.some(far);
    // ななめ：耳のほうではなく、頭の上か下へ回るひも
    o.diag=st.some(q=>{for(let i=0;i<q.p.length;i+=3)if((q.p[i+1]<140||q.p[i+1]>910)&&(q.p[i]<20||q.p[i]>980||q.p[i+1]<40||q.p[i+1]>990)&&el(q.p[i]*k,q.p[i+1]*k)>1.95&&!solid(q.p[i],q.p[i+1]))return true;return false});
    if(cov>=sc*.8&&dark>=sc*.5&&rcov>=rc*(o.strap||bridge(st,m)?.35:.68))o.patch=o.dark=true;
    else if(dark<sc*.14&&(o.diag&&dark<sc*.03||pale>=sc*.5)){ // 白い眼帯：輪郭だけで囲み、中に黒目がない
      const h=parts(i=>g[i]!==1).find(p=>p.n>sc*.85&&!p.edge&&Math.abs(p.x-cx)<rx*.4&&Math.abs(p.y-cy)<ry*.6);if(h&&(h.n>=sc*1.15||pale>=sc*.5))o.patch=true}
    if(o.patch){o.still=st.map((_,j)=>j);return o}}
  // 化粧の濃さ：目のまわりの塗り、涙袋、上下のまつ毛。1を超えると、かなり濃い
  let ring=0;{let a=0,b=0,c=0,e=0,rr=0,sc=0,bk=0,ri=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const l=el(x+.5,y+.5),v=g[y*N+x];if(l>1.04&&l<1.42){a++;if(v===1)b++;if(v===3)rr++}else if(l>=1.42&&l<2.1){c++;if(v&1)e++}else if(l<.8){sc++;if(v===1)bk++;if(v===3)ri++}}ring=b/a;rr/=a;o.rr=rr;
    // 目の中の紅：黒目があれば飾り、なければ紅が黒目になる
    o.red=ri>sc*.05;if(bk<12)for(let i=0;i<N*N;i++)if(g[i]===3)g[i]=1;
    // 涙袋：目の下に、目に沿って引いた横長の線
    const bag=st.some(q=>{let x0=9999,x1=0,ok=0,n=0;for(let i=0;i<q.p.length;i+=3){n++;const l=el(q.p[i]*k,q.p[i+1]*k);if(q.p[i+1]>S.y+S.ry*.5&&l>1.1&&l<2){ok++;x0=Math.min(x0,q.p[i]);x1=Math.max(x1,q.p[i])}}return q.t!==2&&ok>n*.75&&x1-x0>260});
    o.ring=ring;o.wide=e/c;o.bag=bag;o.make=Math.max(0,ring+rr-.12)*1.7+rr*.9+o.wide*1.5+(bag?.3:0)}
  const lim0=ring>.33?.93:9; // 化粧が濃いときは、目の中だけで黒目をさがす
  // 縁からの深さ。いちばん深い所のまわりが黒目
  // 黒目に入れた白い光は、黒目の一部として読む（光の反対側へ視線がずれない）
  const shine=new Uint8Array(N*N);for(const p of parts(i=>g[i]===2)){let a=0,b=0;const own=new Set(p.cells);for(const i of p.cells)for(const e of[1,-1,N,-N])if(!own.has(i+e)){b++;if(ink(i+e))a++}if(p.n<420&&a>b*.4)for(const i of p.cells)shine[i]=1}
  const d=new Int16Array(N*N);let deep=0,tot=0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;d[i]=(ink(i)||shine[i])&&(lim0>2||el(x+.5,y+.5)<lim0)?Math.min(y?d[i-N]:0,x?d[i-1]:0,y&&x?d[i-N-1]:0,y&&x<N-1?d[i-N+1]:0)+1:0}
  for(let y=N-1;y>=0;y--)for(let x=N-1;x>=0;x--){const i=y*N+x;if(d[i])d[i]=Math.min(d[i],(y<N-1?d[i+N]:0)+1,(x<N-1?d[i+1]:0)+1,(y<N-1&&x<N-1?d[i+N+1]:0)+1,(y<N-1&&x?d[i+N-1]:0)+1);if(d[i]&&el(x+.5,y+.5)<1.12){tot++;if(d[i]>deep)deep=d[i]}}
  o.any=tot>0;if(o.any){let n=0,x0=0,y0=0;const lim=deep>=3?Math.max(2,Math.ceil(deep*.5)):1;
    for(let i=0;i<N*N;i++)if(d[i]>=lim){const x=i%N+.5,y=(i-i%N)/N+.5;if(el(x,y)<1.12){n++;x0+=x;y0+=y}}
    x0/=n;y0/=n;o.gx=cl((x0-cx)/rx*1.75,-1,1);o.gy=cl((y0-cy)/ry*1.9,-1,1);
    // 黒目の広さ：黒目の中心につながる黒のうち、目の中にある分
    let c=0,sx=0,sy=0;const P=[],th=Math.min(2,lim),core=parts(i=>d[i]>=th&&el(i%N+.5,(i-i%N)/N+.5)<1.12).sort((a,b)=>b.n-a.n)[0],mine=new Set(core?.cells);for(let i=0;i<N*N;i++){if(!mine.has(i))continue;const X=i%N+.5,Y=(i-i%N)/N+.5;if(d[i]>=Math.min(2,lim)&&el(X,Y)<1.12){c++;sx+=X;sy+=Y;P.push(X,Y)}}o.size=c/(3.14159*rx*ry);
    // とがり：黒目の中心からいちばん遠い点が、同じ広さの丸よりどれだけ外にあるか。丸は1、縦長や三角は大きい
    if(c>8){sx/=c;sy/=c;let far=0,vx=0,vy=0;for(let i=0;i<P.length;i+=2){const a=P[i]-sx,b=P[i+1]-sy;vx+=a*a;vy+=b*b;far=Math.max(far,a*a+b*b)}const q=Math.sqrt(far)/Math.sqrt(c/3.14159);o.flat=vx>vy*2.4;o.point=o.flat||o.swirl?0:cl((q-1.36)/.8,0,1)}
    const pr=Math.sqrt(Math.max(c,30)/3.14159)*1.25;
    // 光：黒に囲まれた白い所。白い筆で縁に入れた分も数える
    const near=p=>(p.x-x0)*(p.x-x0)+(p.y-y0)*(p.y-y0)<pr*pr*1.7,small=p=>p.n>=3&&p.n<Math.max(14,c*.4),W=parts(i=>g[i]===2);
    const holes=parts(i=>!(g[i]&1)),used=new Set();
    for(const p of W){if(!near(p)||!small(p))continue;let a=0,b=0;const own=new Set(p.cells);for(const i of p.cells)for(const e of[1,-1,N,-N])if(!own.has(i+e)){b++;if(ink(i+e))a++}if(a/b>=.42){o.light++;p.cells.forEach(i=>used.add(i))}}
    for(const p of holes)if(!p.edge&&near(p)&&small(p)&&!p.cells.some(i=>used.has(i)))o.light++}
  // まつ毛：目の縁から外へ飛び出す線の先を数える。ぎざぎざに続けて描いても1本ずつ数える
  st.forEach((s,j)=>{if(s.t>1||o.skip.includes(j))return;const e=[];for(let i=0;i<s.p.length;i+=3)e.push(el(s.p[i]*k,s.p[i+1]*k));let lo=e[0],hi=e[0],at=0,up=true,n=0,lo0=9;
    const P=i=>[s.p[i*3],s.p[i*3+1]],last=e.length-1;
    // 線の先か、するどい折り返しだけを先とみなす。目に沿って引いた線（二重・涙袋）の山は数えない
    const spike=(i,l)=>{const[x,y]=P(i);let b=i;for(let j=i;j>=0&&e[j]>Math.max(l,.95)+.03;j--)b=j;if(b>0&&b<i||i&&b===0)b=Math.max(0,b-1);if(i===0){b=0;while(b<last&&e[b]>Math.max(l,.95)+.03)b++}
      const[u,v]=P(b),nx=(x-S.x)/(S.rx*S.rx),ny=(y-S.y)/(S.ry*S.ry),q=Math.sqrt(nx*nx+ny*ny)*Math.sqrt((x-u)*(x-u)+(y-v)*(y-v));if(!q||((x-u)*nx+(y-v)*ny)/q<.42)return false;
      if(i===0||i>=last-1)return true;let a=i,c=i;while(a>0&&(P(a)[0]-x)**2+(P(a)[1]-y)**2<900)a--;while(c<last&&(P(c)[0]-x)**2+(P(c)[1]-y)**2<900)c++;
      const[ax,ay]=P(a),[cx2,cy2]=P(c),d1=Math.sqrt((x-ax)**2+(y-ay)**2),d2=Math.sqrt((cx2-x)**2+(cy2-y)**2);return !d1||!d2||((x-ax)*(cx2-x)+(y-ay)*(cy2-y))/(d1*d2)<.35};
    const add=(h,l,i)=>{const len=h-Math.max(l,.92);
      if(h>1.17&&len>.14&&l<1.35&&!solid(s.p[i*3],s.p[i*3+1])&&spike(i,l)){n++;const x=s.p[i*3],y=s.p[i*3+1];
        if(o.tips.some(t=>(t[0]-x)*(t[0]-x)+(t[1]-y)*(t[1]-y)<500))return;o.lash+=len;o.tips.push([x,y])}}; // 往復して塗った1本は1本と数える
    // 外から内へ描き始めた線も数えるため、最初の点も山として扱う
    for(let i=1;i<e.length;i++){if(up){if(e[i]>hi){hi=e[i];at=i}else if(hi-e[i]>.13){add(hi,at===0?Math.min(...e.slice(0,i+40)):lo,at);up=false;lo=e[i]}}else{if(e[i]<lo)lo=e[i];else if(e[i]-lo>.13){up=true;hi=e[i];at=i}}}
    if(up&&e.length>1)add(hi,at===0?Math.min(...e):lo,at);
    if(n&&Math.min(...e)>.55)o.lashSt.push(j);else if(Math.min(...e)>1.15)o.still.push(j)});
  o.low=o.tips.filter(t=>t[1]>S.y).length;o.make+=Math.min(.3,o.low*.06)+Math.min(.25,(o.tips.length-o.low)*.03);
  return o}
// 鼻のほうへ伸びる横線（メガネのつなぎ）
function bridge(st,m){return st.some(q=>{if(q.t===2)return false;for(let i=0;i<q.p.length;i+=3)if((500-q.p[i])*m>505&&q.p[i+1]>200&&q.p[i+1]<760)return true;return false})}
// 角度の代わりに、まわりを32に分けた区画の番号を返す
function sector(x,y){const a=x<0?-x:x,b=y<0?-y:y,h=a>b?Math.floor(b/a*4):8-Math.floor(a/(b||1)*4)-1,q=Math.min(7,Math.max(0,h));return x>=0?(y>=0?q:31-q):(y>=0?15-q:16+q)}
// メガネの枠：白目の外をぐるっと囲む線。縁に沿ったアイラインや、二重の線・涙袋とは、目とのすき間と両わきの離れ方で見分ける
function frameOf(st,m){const S=sock(m),el=(x,y)=>Math.sqrt((x-S.x)*(x-S.x)/(S.rx*S.rx)+(y-S.y)*(y-S.y)/(S.ry*S.ry)),all=new Array(32).fill(9),use=[];let best=0;
  st.forEach((q,j)=>{if(q.t===2)return;const own=new Array(32).fill(9);let n=0,ins=0;for(let i=3;i<q.p.length;i+=3){const x0=q.p[i-3]-S.x,y0=q.p[i-2]-S.y,x1=q.p[i]-S.x,y1=q.p[i+1]-S.y,dx=x1-x0,dy=y1-y0,e=el(q.p[i],q.p[i+1]);n++;if(e<.9){ins++;continue}
      const t=x1*dy-y1*dx,r=x1*dx+y1*dy;if(q.p[i+2]>42||(t<0?-t:t)<(r<0?-r:r)*.6)continue;
      for(let h=0;h<=4;h++){const c=sector(x0+dx*h/4,y0+dy*h/4);own[c]=Math.min(own[c],e)}}
    const c=own.filter(v=>v<9).length;if(ins>n*.12||c<5||!own.some(v=>v<9&&v>1.2))return;best=Math.max(best,c);use.push(j);own.forEach((v,i)=>all[i]=Math.min(all[i],v))});
  const mean=a=>a.reduce((x,i)=>x+all[i],0)/a.length,up=mean([22,23,24,25]),dn=mean([6,7,8,9]),side=Math.min(mean([0,1,30,31]),mean([14,15,16,17]));
  if(all.filter(v=>v<9).length<28||up<1.3||up>8||dn<1.3||dn>8||side<.98||!(best>=20||side>1.1||bridge(st,m)))return null;
  // 枠と目のすき間が塗られていたら、枠ではなく化粧
  const g=raster(st.filter((_,j)=>!use.includes(j)));let a=0,b=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=(x+.5)*1000/N,Y=(y+.5)*1000/N,e=el(X,Y);if(e>1.1&&e<all[sector(X-S.x,Y-S.y)]*.93){a++;if(g[y*N+x]&1)b++}}
  return b>a*.42||use.length>5?null:use}
export function measure(st,m){const o=eyeOf(st,m);o.frame=false;o.acc=[];o.bridge=bridge(st,m);if(o.patch)return o;const f=frameOf(st,m);if(!f)return o;
  // つなぎ・つる・鎖も、枠と一緒に動くものとして分ける
  const S=sock(m),far=st.map((q,j)=>{if(q.t===2||f.includes(j))return false;let a=9999,b=0;for(let i=0;i<q.p.length;i+=3){const d=Math.abs(q.p[i]-S.x);a=Math.min(a,d);b=Math.max(b,d)}return b>470&&a>250}),keep=st.map((_,j)=>j).filter(j=>!f.includes(j)&&!far[j]),q=eyeOf(keep.map(j=>st[j]),m);
  q.lashSt=q.lashSt.map(j=>keep[j]);q.still=q.still.map(j=>keep[j]);q.patch=q.dark=false;q.frame=true;q.acc=st.map((_,j)=>j).filter(j=>!keep.includes(j));q.strap=o.strap;q.bridge=o.bridge;return q}
// 両目を合わせて、竜の動きのもとにする
// fix：送られてきた竜。行き先と出会いが決まっている
export function dragonOf(L,R,seed=0,seen=[],fix=null){const P=(L.patch?1:0)+(R.patch?1:0),n=(L.any?1:0)+(R.any?1:0)||1,cross=L.any&&R.any?(L.gx-R.gx)/2:0;
  const o={gx:(L.gx+R.gx)/n,gy:(L.gy+R.gy)/n,cross,light:L.light+R.light,lash:(L.lash+R.lash)/2,lashL:L.lash,lashR:R.lash,n:L.tips.length+R.tips.length,patch:P,side:L.patch?-1:R.patch?1:0,blind:P>0&&!L.any&&!R.any};
  // サングラス：両目とも黒く隠れている。ななめのひもが両方にあれば、両目眼帯
  o.shade=L.dark&&R.dark&&!(L.diag&&R.diag);if(o.shade)o.patch=0;
  o.glass=!o.shade&&!P?(L.frame?1:0)+(R.frame?1:0):0;o.gside=o.glass===1?L.frame?-1:1:0;
  o.make=P?Math.max(L.make,R.make):(L.make+R.make)/2;o.made=!o.shade&&o.make>=.62; // 化粧に気合いが入っていると、まつ毛の重さには負けない
  o.beni=L.rr+R.rr>.12;o.redeye=!o.shade&&(L.red||R.red);
  o.heavy=o.lash>=7.5&&!o.made;o.flap=o.lash>=.45;o.dazzle=o.light>=7;
  const mag=Math.sqrt(o.gx*o.gx+o.gy*o.gy);
  o.mode=o.blind?'blind':cross>.3&&cross>mag*.8?'cross':cross<-.3&&-cross>mag*.8?'apart':mag<.2?'front':'go';
  if(o.mode!=='blind'&&(L.shut||L.patch)&&(R.shut||R.patch))o.mode='front';
  // 性格。大きさ・とがり・線の引き方から点をつけ、強い順に効く
  const E=[L,R].filter(q=>q.any&&!q.patch),av=f=>E.length?E.reduce((a,q)=>a+f(q),0)/E.length:0,shut=av(q=>q.shut?1:0)>.5;o.size=av(q=>q.size);o.smile=shut&&av(q=>q.shut)>1.4;o.shut=shut;
  const brow=av(q=>q.brow),pts={sweet:o.smile?1:shut?0:cl((o.size-.2)/.16,0,1),cool:shut||av(q=>q.swirl||q.flat?1:0)>.4?0:cl((.082-o.size)/.045,0,1),sharp:shut?0:av(q=>q.point),sleepy:shut?o.smile?0:1:av(q=>q.flat?1:0)*.55,dizzy:o.mode==='cross'?1:av(q=>q.swirl?1:0),cry:L.tear||R.tear?.95:brow<-.12?.6:0,angry:cl((brow-.3)/.25,0,.98)};
  o.pts=pts;o.sad=!(L.tear||R.tear)&&pts.cry>0;o.tear=!!(L.tear||R.tear);o.too=pts.sharp>=.8;
  const mood=Object.keys(pts).filter(q=>pts[q]>=.3).sort((a,b)=>pts[b]-pts[a]);if(o.blind||o.shade)mood.length=0;o.mood=mood;o.self=mood[0]||'plain';
  // 飛び方：全部が混ざって効く。vel 速さ　weave 左右のうねり　jit ふるえ　drift 風に流される
  o.vel=1+pts.sharp*.75+pts.angry*.2-pts.sweet*.16-pts.sleepy*.34;o.weave=Math.max(.1,1+pts.sweet*1.3-pts.sharp*.95+pts.sleepy*.5);o.jit=cl((av(q=>q.messy)-14)/40,0,1)*.7+pts.angry*.5;o.drift=cl((13-av(q=>q.nib))/8,0,1);
  // 行き先：見ているほうのいちばん近いもの。まっすぐ見ていれば、性格で決まる。まつ毛が重すぎると、どこを見ていても池へ落ちる
  const list=({sweet:['you','you','moon','cloud'],cool:['peak','moon','peak','pond'],sharp:['moon','bell','pine','moon'],sleepy:['cloud','peak','moon','pond','pine','bell'],cry:['cloud','you','peak','pond'],angry:['peak','you','cloud','bell'],dizzy:['pond','cloud','peak','you']}[o.self]||['moon','cloud','peak','you']),ahead=o.made||o.patch?'moon':list[seed%list.length],above=o.self==='sleepy'||o.self==='plain'&&!o.made&&seed%5>2?'cloud':'moon';
  o.dest=o.shade?'bell':o.blind||o.mode==='cross'||o.heavy?'pond':o.mode==='apart'?'none':o.mode==='front'?ahead:Math.abs(o.gx)>Math.abs(o.gy)?o.gx>0?'bell':'pine':o.gy<0?above:'pond';if(fix)o.dest=fix.dest;
  // メガネ：よく見えるので、ぶつかる手前で止まれる
  o.stop=o.glass===2&&o.mode==='go'&&!o.heavy&&!o.dazzle&&o.dest!=='moon';
  // 道中：2つに出会う。1つ目は見た目や一番強い性格で、2つ目は次に強い性格で反応する
  const act=[...(o.shade?['shade']:o.blind?['blind']:o.made?['made']:o.glass===2?['glass']:[]),...mood];if(!act.length)act.push('plain');
  const pool=KINDS.filter(q=>!seen.includes(q)),i=seed%pool.length,j=(i+1+(seed>>>8)%(pool.length-1))%pool.length;o.meet=(fix?fix.meet:[pool[i],pool[j]]).map((k,n)=>{const as=act[n]||act[0],[how,text]=MEET[k][as];return{k,as,how,text}});
  // 結末：同じ場所でも、性格で違うことが起きる
  o.end='';if(o.dest!=='none'&&!o.stop&&!o.shade&&!o.blind&&!o.heavy){const f=FIN[o.dest];[o.fin,o.end]=f[o.self]||f.plain;if(o.made||o.dazzle)o.fin=''}else o.fin='';
  return o}
// 名前と、起きたこと
export function tell(o){const a=[],mt=o.meet.map(q=>q.text);if(o.shade)return{name:'サングラスをかけた竜',text:['かっこつけて、ゆったり飛ぶ。',...mt,'夜なので見えず、鐘にぶつかって知らん顔。']};
  if(o.blind)return{name:o.patch>1?'両目に眼帯をした竜':'眼帯のせいで何も見えない竜',text:['何も見えないので、勘だけで飛ぶ。',...mt,'池に落ちた。眼帯だけ出している。']};
  const worn=o.patch?'眼帯をした':o.glass===2?'メガネをかけた':o.glass?'片メガネの':'';if(worn)a.push([3.4,worn]);if(o.made)a.push([3.1,o.beni?'紅で盛りに盛った':'盛りに盛った']);if(o.redeye)a.push([2.5,'目の赤い']);
  if(o.heavy)a.push([3,'まつ毛が重い']);else if(o.flap)a.push([1.4+Math.min(.8,o.lash/4),'まつ毛で羽ばたく']);
  if(o.dazzle)a.push([2.9,'自分がまぶしい']);else if(o.light>=3)a.push([2.1,'目がきらきらした']);else if(o.light)a.push([1,'目に光のある']);
  o.mood.forEach((q,i)=>{if(q==='dizzy'&&o.mode==='cross')return;a.push([1.75+o.pts[q]*.9-i*.1,q==='sharp'&&o.too?'速すぎて止まれない':q==='sweet'&&o.smile?'にこにこした':q==='sleepy'&&o.shut?'寝たまま飛ぶ':q==='cry'&&o.sad?'しょんぼりした':CALL[q]])});
  if(o.mode!=='front'||!a.length)a.push(o.mode==='cross'?[2.8,'自分の鼻が気になる']:o.mode==='apart'?[2.8,'右と左でもめる']:o.mode==='front'?[1.2,'まっすぐな']:[1.9,{bell:'鐘が気になる',pine:'松が気になる',moon:'月ばかり見る',cloud:'上ばかり見る',pond:'足もとばかり見る'}[Math.abs(o.gx)>Math.abs(o.gy)?o.gx>0?'bell':'pine':o.gy<0?o.dest==='cloud'?'cloud':'moon':'pond']]);
  a.sort((x,y)=>y[0]-x[0]);const top=a.slice(0,2).map(x=>x[1]),name=(top.length>1?`${top[0]}、${top[1]}`:top[0])+'竜';
  // 飛び方は、いちばん目立つことを1つだけ書く
  const way=o.mode==='cross'?'自分の鼻先を追いかけて、ぐるぐる回る。':o.mode==='apart'?'右目は右へ、左目は左へ行きたがる。':o.heavy?'まつ毛が重くて、頭が上がらない。':o.dazzle?`目に入れた${o.light}つの光がまぶしくて、前が見えない。`:o.made?'盛れる角度で、2回きめた。':o.redeye?'通った跡に、赤い光が残る。':o.patch?'片目なので、手前で空振りした。':o.mood[0]?o.smile&&o.self==='sweet'?'にこにこして、前を見ていない。':WAY[o.self]:o.light>=3?'飛んだあとに、きらきらが散る。':o.flap?'まつ毛をぱたぱたさせる。':o.glass===1?'片目だけよく見えるので、気取って飛ぶ。':'';
  const wet=o.made?'池に落ちて、化粧が流れた。':'';
  const fin=o.stop?{bell:'メガネだけ、鐘にぶつかった。',pine:'メガネだけ、松に刺さった。',pond:'のぞきこんで、メガネを落とした。'}[o.dest]:o.dest==='none'?'どちらにも行けず、その場に残った。':o.dest==='pond'&&wet?wet:o.dest==='moon'&&o.made?'月をうしろに、もう1枚きめた。':o.made&&o.dest==='bell'?'鐘に頭からぶつかった。化粧は無事。':o.dazzle&&o.dest==='bell'?'何も見えないまま、鐘にぶつかった。':o.heavy?'まつ毛の重さで、池に落ちた。':o.end;
  return{name,text:[way,...mt,fin].filter(Boolean)}}
