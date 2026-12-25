// 今日・昨日・通算（1人1つ、いちばんよかった1回）の順位表。公開サイトの上でだけ動く（ほかの場所では入口ごと隠す）
import{fmt,dayName}from'./logic.js?v=2';
const $=i=>document.getElementById(i),SITE='akkeymorimori-sketch.github.io';
const URL_=location.hostname===SITE?'https://bakage-ranking.akkeymorimori.workers.dev/katsura/':window.BAKAGE_RANK||'';
export const on=!!URL_;
const NG=/死ね|しね|殺|ころす|レイプ|セックス|ちんこ|まんこ|ちんぽ|fuck|nigg|shit/i;
const get=k=>{try{return localStorage.getItem(k)||'';}catch(e){return'';}},put=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
let pid=get('katsura.pid');if(!/^[a-z0-9]{16}$/.test(pid)){pid=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>(b%36).toString(36)).join('');put('katsura.pid',pid);}
let off=0,data=null,tab='today',seq=0,H={rec:()=>null,save(){},change(){}};
export const now=()=>Date.now()+off;                       // 端末の時計がずれていても、日付はサーバーに合わせる
async function call(op,b){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000),a=Date.now();try{const x=await fetch(URL_+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pid,...b}),signal:c.signal}),j=await x.json();
  if(Number.isFinite(j.now)){const z=Date.now(),d=j.now-(a+z)/2;off=Math.abs(d)>5000?d:0;}if(!x.ok)throw Object.assign(Error('rank'),{code:j.error});return j;}finally{clearTimeout(t);}}
// カツラが浮いた瞬間に参加番号をもらう。だめでもゲームは続ける
export const start=(day,n)=>on?call('start',{day,n}).then(r=>r.day===day?r.run:null,()=>null):Promise.resolve(null);
export async function load(){if(!on)return null;const n=++seq;try{const r=await call('list');if(n===seq){data=r;draw();H.change();}return r;}catch(e){if(n===seq&&!data)$('rmsg').textContent='順位表を読み込めませんでした。少し待って、もう一度開いてください';return null;}}
export const mine=()=>data?.today?.me?{...data.today.me,count:data.today.count,day:data.today.day}:null,first=()=>data?.today?.top[0]||null;
const pending=()=>{const k=H.rec();return k&&k.post&&k.post.run&&!k.post.sent?k:null;};
export const canPost=()=>on&&!!pending();
function draw(){
  document.querySelectorAll('#rday button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===tab));
  const k=tab=='today'?pending():null;$('rp').hidden=!k;if(k)$('rpl').textContent=`今日の ${k.post.pt}点 を載せる名前`;
  const d=data&&data[tab];$('rmine').textContent='';$('rl').replaceChildren();$('rtt').textContent=tab=='all'?'通算の順位':d?dayName(d.day):'順位表';if(!d){if(data)$('rmsg').textContent='順位表を読み込めませんでした。少し待って、もう一度開いてください';return;}
  $('rmsg').textContent=d.count?`${d.count}人が載せています`:tab=='prev'?'この日は記録がありません':'まだ誰も載っていません。最初の1人になれます';
  if(d.me)$('rmine').textContent=`あなたは ${d.me.r}位、${d.me.s}点`;
  $('rl').replaceChildren(...d.top.map(x=>{const l=document.createElement('li'),e=(t,s)=>{const q=document.createElement(t);q.textContent=s;return q;};const v=e('b',x.s+'点');v.append(e('small',`${fmt(x.h/100)}＋戻し${x.s-x.h}`));const w=e('span',x.n);if(x.d)w.append(e('small',`${+x.d.slice(5,7)}/${+x.d.slice(8)}`));l.append(e('span',x.r+'位'),w,v);if(x.me)l.className='me';return l;}));}
export function open(){tab='today';$('rank').hidden=false;$('rank').scrollTop=0;$('rmsg').textContent=data?'':'読み込み中';$('rpm').textContent='';$('nm').value=get('katsura.name')||get('gomiri-name')||get('hayaben-name');draw();load();(canPost()?$('nm'):$('rx')).focus({preventScroll:true});}
export const isOpen=()=>!$('rank').hidden,close=()=>{$('rank').hidden=true;document.activeElement?.blur();};
export function setup(h){H=h;document.querySelectorAll('.rkb').forEach(b=>{b.hidden=!on;b.onclick=open;});document.querySelectorAll('.bk').forEach(b=>b.hidden=location.hostname!==SITE);if(!on)return;
  $('rx').onclick=close;$('rank').addEventListener('keydown',e=>{if(e.key=='Escape')close();});document.querySelectorAll('#rday button').forEach(b=>b.onclick=()=>{tab=b.dataset.d;draw();});
  $('rp').onsubmit=async e=>{e.preventDefault();const k=pending(),say=t=>$('rpm').textContent=t,n=$('nm').value.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,10);if(!k)return;
    if(!n)return say('名前を入れてください');if(NG.test(n))return say('その名前は使えません');const p=k.post;$('pb').disabled=true;say('送信中');$('nm').blur();
    try{const r=await call('submit',{run:p.run,log:p.log,name:n});seq++;p.sent=true;H.save();put('katsura.name',n);data=r;say('');draw();H.change();$('rl').querySelector('.me')?.scrollIntoView({block:'nearest'});}
    catch(x){const dead=['run','check','day'].includes(x.code);if(dead){p.sent=true;H.save();}say(dead?'この記録は載せられませんでした':x.code=='name'?'その名前は使えません':'送れませんでした。少し待って、もう一度押してください');}
    $('pb').disabled=false;};
  load();}
