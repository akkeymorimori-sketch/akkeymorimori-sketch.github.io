// 冒険記：飛んだ竜の旅を、この端末のブラウザの中に残し、絵巻にして見せる
const $=i=>document.getElementById(i);

// ---- 描いた線を短い文字にする（前の点からの差だけを書く。戻すと元とぴったり同じになる）
export function pack(L,R){const b=[],put=v=>{v=v<0?-v*2-1:v*2;while(v>127){b.push(v&127|128);v=v>>>7}b.push(v)};
  for(const st of[L,R]){put(st.length);for(const s of st){put(s.t);put(s.p.length/3);let a=[500,500,0];for(let i=0;i<s.p.length;i++){put(s.p[i]-a[i%3]);a[i%3]=s.p[i]}}}
  let t='';for(const v of b)t+=String.fromCharCode(v);return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
export function unpack(t){const b=atob(t.replace(/-/g,'+').replace(/_/g,'/'));let j=0;
  const get=()=>{let v=0,k=0,q;do{if(j>=b.length)throw Error('短い');q=b.charCodeAt(j++);v|=(q&127)<<k;k+=7}while(q>127&&k<28);return v&1?-(v+1)/2:v/2};
  return[0,1].map(()=>Array.from({length:get()},()=>{const t=get(),n=get()*3,p=[],a=[500,500,0];for(let i=0;i<n;i++)p.push(a[i%3]+=get());return{t,p}}))}

// ---- しまう所。使えないときは、開いている間だけ覚えておく
export let log=[],kept=true;
let db=null;
const ask=q=>new Promise((ok,ng)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>ng(q.error)});
const open=()=>new Promise((ok,ng)=>{const q=indexedDB.open('tensei',1);q.onupgradeneeded=()=>q.result.createObjectStore('trips',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=q.onblocked=()=>ng(q.error)});
const store=m=>db.transaction('trips',m).objectStore('trips');
export const ready=(async()=>{try{db=await open();const old=await ask(store('readonly').getAll());log=[...old,...log].sort((a,b)=>a.id-b.id)}catch(e){db=null;kept=false}})();
// 旅を1つ書く、または書き直す。しまえたら true
export async function write(e){if(!log.includes(e))log.push(e);hang(e);await ready;if(!db)return false;try{await ask(store('readwrite').put(e));navigator.storage?.persist?.().catch(()=>{});return true}catch(x){kept=false;return false}}
export async function erase(e){log=log.filter(q=>q!==e);if(url.has(e)){URL.revokeObjectURL(url.get(e).u);url.delete(e)}await ready;if(db)try{await ask(store('readwrite').delete(e.id))}catch(x){}}
export const trips=eyes=>log.filter(e=>e.eyes===eyes&&!e.from); // from：送られてきた竜

// ---- 絵巻
const url=new Map(),pic=e=>{if(!e.pic)return'';const a=url.get(e);if(a?.b===e.pic)return a.u;if(a)URL.revokeObjectURL(a.u);const u=URL.createObjectURL(e.pic);url.set(e,{b:e.pic,u});return u};
const D='〇一二三四五六七八九',num=n=>n<10?D[n]:(n<20?'':D[n/10|0])+'十'+(n%10?D[n%10]:'');
const day=(t,prev)=>{const d=new Date(t),y=d.getFullYear();return(prev&&new Date(prev).getFullYear()===y?'':[...String(y)].map(v=>D[v]).join('')+'年')+num(d.getMonth()+1)+'月'+num(d.getDate())+'日'};
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
let now=null,sure=0,back=null,acts={};
const roll=$('roll'),arts=()=>[...roll.querySelectorAll('article')];
function paint(){const seen={};roll.querySelectorAll('article').forEach(a=>a.remove());let prev=0;
  for(const e of log){const n=e.from?0:seen[e.eyes]=(seen[e.eyes]||0)+1,a=el('article');a.trip=e;const w=el('div','words');
    w.append(el('time','',day(e.id,prev)+(e.from?'　届いた竜':n>1?'　'+num(n)+'度目の旅':'')),el('h3','',e.own||e.name),...e.text.map(s=>el('p','',s.replace(/\d/g,v=>D[v]))));prev=e.id;
    a.append(w);$('tail').before(a);hang(e)}
  $('none').hidden=!!log.length;$('safe').textContent=kept?'この端末のブラウザの中だけに残ります。':'このブラウザでは残せないので、閉じると消えます。'}
// 絵をはる。開いている間に絵ができたときも、ここではり替わる
function hang(e){const a=arts().find(a=>a.trip===e),u=a&&pic(e);if(!u)return;let i=a.querySelector('img');if(!i){i=el('img');i.alt=(e.own||e.name)+'の絵';i.decoding='async';i.draggable=false;a.append(i)}i.src=u}
// いま真ん中に見えている旅
function look(){const r=roll.getBoundingClientRect(),x=r.left+r.width/2;let b=null,d=1e9;for(const a of arts()){const q=a.getBoundingClientRect(),v=x<q.left?q.left-x:x>q.right?x-q.right:0;if(v<d){d=v;b=a}}
  if(b?.trip!==now?.trip||!b){now=b;calmDown()}$('acts').classList.toggle('off',!b);$('who').textContent=b?b.trip.own||b.trip.name:'';
  const l=arts(),i=l.indexOf(b);$('older').disabled=i<=0;$('newer').disabled=i<0||i>=l.length-1}
const calmDown=()=>{sure=0;$('burn').textContent='消す';$('burn').classList.remove('sure')};
// 旅を画面に合わせる。画面より広いときは、書き出しの右端から
function go(a,smooth){if(!a)return;const r=roll.getBoundingClientRect(),q=a.getBoundingClientRect(),d=q.width<r.width?q.left+q.width/2-(r.left+r.width/2):q.right-r.right;roll.scrollBy({left:d,behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'auto'})}
const next=d=>{const l=arts();go(l[l.indexOf(now)+d],true)};
export function show(h){acts=h;back=document.activeElement;paint();document.body.dataset.book='1';for(const e of document.body.children)if(e.id!=='book')e.inert=true;now=null;calmDown();const l=arts();if(l.length)go(l[l.length-1]);else roll.scrollLeft=0;look();roll.focus({preventScroll:true})}
export function shut(){if(!document.body.dataset.book)return;delete document.body.dataset.book;for(const e of document.body.children)e.inert=false;acts.closed?.();back?.focus?.({preventScroll:true})}
roll.addEventListener('scroll',look,{passive:true});addEventListener('resize',()=>document.body.dataset.book&&look());
roll.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<=Math.abs(e.deltaX)||e.ctrlKey)return;e.preventDefault();roll.scrollLeft-=e.deltaY*(e.deltaMode?30:1)},{passive:false});
$('older').onclick=()=>next(-1);$('newer').onclick=()=>next(1);$('shut').onclick=shut;
$('book').addEventListener('keydown',e=>{if($('give').open)return;if(e.key==='Escape')shut();else if(e.key==='ArrowLeft')next(1);else if(e.key==='ArrowRight')next(-1);else return;e.preventDefault()});
$('again').onclick=()=>{const e=now?.trip;if(e){shut();acts.again(e)}};
$('more').onclick=()=>{const e=now?.trip;if(e){shut();acts.more(e)}};
$('hand').onclick=()=>{const e=now?.trip;if(e)acts.send(e)};
$('fresh').onclick=()=>{shut();acts.fresh()};
// 消すのは、2回押したときだけ
$('burn').onclick=async()=>{const e=now?.trip;if(!e)return;if(!sure){sure=1;$('burn').textContent='本当に消す';$('burn').classList.add('sure');return}
  const l=arts(),i=l.indexOf(now);await erase(e);paint();now=null;calmDown();const m=arts();go(m[Math.min(i,m.length-1)]);look();if(!m.length){$('fresh').focus({preventScroll:true});roll.scrollLeft=0}};
