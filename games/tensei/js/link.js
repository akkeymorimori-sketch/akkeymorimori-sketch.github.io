// 竜を送るリンク：描いた目・名前・行き先・出会いを、URLの # の後ろに入る短い文字にする。サーバーは使わない
// 一度送られたリンクは、あとの版でも開けるようにする。並び（DEST, MEETS）は後ろに足すだけにし、形を変えるときは MARK の数字を上げる
import{MAXP,LO,HI,measure,dragonOf,tell}from'./logic.js';
export const MARK='r1',OWN=20;
const DEST=['moon','cloud','peak','you','bell','pine','pond','none'],MEETS=['crane','kite','storm','blank','lamp','moth','hanabi','carp'];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

// ---- 出やすい形ほど短くなる書き方（適応型の算術符号）。w に値を渡すと書き、渡さなければ読む
function coder(src){let a=0,b=0xffffffff,x=0,j=0;const out=[],P=new Map();if(src)for(let i=0;i<4;i++)x=(x*256+(src[j++]??0))>>>0;
  const bit=(k,v)=>{const p=P.get(k)??2048,m=(a+Math.floor((b-a)/4096)*p)>>>0;if(src)v=x<=m?1:0;if(v){b=m;P.set(k,p+((4096-p)>>4))}else{a=(m+1)>>>0;P.set(k,p-(p>>4))}
    while(((a^b)&0xff000000)===0){if(src)x=((x<<8)|(src[j++]??0))>>>0;else out.push(b>>>24);a=(a<<8)>>>0;b=((b<<8)|255)>>>0}return v};
  // 0以上の整数：けた数を先に、残りのけたを後に
  const num=(k,v=0)=>{let n=0;if(!src)while(v+1>>n+1)n++;let c=0;while(bit(k+'n'+c,c<n?1:0)){if(++c>16)throw Error('壊れている')}let r=1;for(let i=c-1;i>=0;i--)r=r*2+bit(k+c+(i>c-3?'_'+i+(r&3):'-'+i),v+1>>i&1);return r-1};
  const int=(k,v=0)=>{const n=num(k,Math.abs(v));return n?bit(k+'s',v<0?1:0)?-n:n:0};
  // 終わりの印。読む側は足りない分を0とみなすので、a以上b以下で、後ろが0の数を1つ書く
  const end=()=>{for(const n of[24,16,8,0]){const v=(b>>>n)*2**n;if(v>=a){for(let i=24;i>=n;i-=8)out.push(v/2**i&255);break}}while(out.length&&!out.at(-1))out.pop();return out};
  return{num,int,end}}
// 書くのも読むのも同じ道すじを通る
function body(q,d){const s=!!d;d=d||{};const name=[...d.own||''],n=q.num('N',name.length);if(n>OWN)throw Error('名前が長い');let own='';for(let i=0;i<n;i++){const hi=q.num('H',s?name[i].codePointAt(0)>>7:0);own+=String.fromCodePoint(Math.min(0x10ffff,hi*128+q.num('L',s?name[i].codePointAt(0)&127:0)))}
  const dest=DEST[q.num('d',s?DEST.indexOf(d.dest):0)],meet=[0,1].map(i=>MEETS[q.num('m',s?MEETS.indexOf(d.meet[i]):0)]);
  let total=0;const eyes=[0,1].map(e=>{const st=s?d.eyes[e]:[],out=[];const c=q.num('c',st.length);if(c>MAXP)throw Error('多い');let at=[500,500,12],t=0;
    for(let i=0;i<c;i++){t=q.num('t'+t,s?st[i].t:0);const p=s?st[i].p:[],k=q.num('k',p.length/3-1)+1,o=[];if(t>3||(total+=k)>MAXP*2)throw Error('多い');let m=0,sx=0,sy=0;
      for(let j=0;j<k;j++){const h=j?'p'+m:'q',dx=q.int(h+'x'+(j?sx:''),s?p[j*3]-at[0]:0),dy=q.int(h+'y'+(j?sy:''),s?p[j*3+1]-at[1]:0),dr=q.int((j?'r':'R')+Math.min(1,t>>1),s?p[j*3+2]-at[2]:0);
        at=[at[0]+dx,at[1]+dy,at[2]+dr];sx=Math.sign(dx);sy=Math.sign(dy);m=Math.min(3,Math.log2(1+Math.max(Math.abs(dx),Math.abs(dy)))/2|0);o.push(clamp(at[0],LO,HI),clamp(at[1],LO,HI),clamp(at[2],1,120))}
      out.push({t,p:o})}return out});
  return{own,dest,meet,eyes}}
const sum=b=>{let h=7;for(const v of b)h=(h*31+v)%65521;return[h>>8,h&255]};
const text=b=>{let t='';for(const v of b)t+=String.fromCharCode(v);return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
// 最後の z は、途中で切れたリンクを見分け、末尾の記号がリンクから外れるのも防ぐ
export function encode(d){const q=coder();body(q,d);const b=q.end();return MARK+text([...sum(b),...b])+'z'}
export function decode(t){const m=/^r1([\w-]+)z$/.exec(t);if(!m||t.length>60000)throw Error('途中で切れている');const s=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),b=Array.from(s,c=>c.charCodeAt(0)),h=b.splice(0,2),k=sum(b);if(h[0]!==k[0]||h[1]!==k[1])throw Error('途中で切れている');
  const d=body(coder(b));if(!d.dest||d.meet.some(x=>!x))throw Error('知らない旅');d.own=clean(d.own);return d}
// 名前に、見えない文字や向きを変える文字を入れさせない
export const clean=s=>[...s.replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'')].slice(0,OWN).join('').trim();

// ---- 見た目が変わらない点を抜く。k は、抜いてよいずれの大きさ（目の幅が1000）。細い線ほど、形を残す
export function thin(st,k){return k?st.map(({t,p})=>{let r=0;for(let i=2;i<p.length;i+=3)r+=p[i];const n=p.length/3,e=k*clamp(r/n/14,.35,1.4),keep=new Uint8Array(n);keep[0]=keep[n-1]=1;const todo=[[0,n-1]];
  while(todo.length){const[a,b]=todo.pop();if(b-a<2)continue;const v=[0,1,2].map(k=>p[b*3+k]-p[a*3+k]),l=v[0]*v[0]+v[1]*v[1];let w=0,x=0;for(let i=a+1;i<b;i++){const q=[0,1,2].map(k=>p[i*3+k]-p[a*3+k]),u=l?clamp((q[0]*v[0]+q[1]*v[1])/l,0,1):0,d=Math.hypot(...q.map((z,k)=>z-v[k]*u));if(d>w){w=d;x=i}}if(w>e){keep[x]=1;todo.push([a,x],[x,b])}}
  return{t,p:p.filter((_,i)=>keep[i/3|0])}}):st}
export const fate=d=>dragonOf(measure(d.eyes[0],-1),measure(d.eyes[1],1),0,[],d);
// 旅の記録からリンクの中身を作る。相手の所でも同じ名前・同じ出来事になることを、ここで確かめてから選ぶ
export function wrap(e,eyes,max=1600){const same=d=>{const r=tell(fate(d));return r.name===e.name&&r.text.join()===e.text.join()};let best=null;
  const K=[1,1.4,1.8,2.1,2.4,2.6,2.8,3,3.2,3.5,4],M=[2.4,2.9,1.8,3.3,1.2]; // 同じ加減でだめなら、左右で変えてみる
  for(const[k,l]of[...K.map(k=>[k,k]),...M.flatMap(k=>M.filter(l=>l!==k).map(l=>[k,l])),[0,0]]){const d={own:e.own||'',dest:e.dest,meet:e.meet.map(q=>q[0]),eyes:[thin(eyes[0],k),thin(eyes[1],l)]};if(k&&!same(d))continue;const t=encode(d);if(!best||t.length<best.length)best=t;if(best.length<=max)break}
  return best}
