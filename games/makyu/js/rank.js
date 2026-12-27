// 順位表。公開サイトの上でだけ動く（ほかの場所では入口ごと隠す）
import{label}from'./logic.js?v=1';
const $=i=>document.getElementById(i),SITE='akkeymorimori-sketch.github.io';
const URL_=location.hostname===SITE?'https://bakage-ranking.akkeymorimori.workers.dev/makyu/':window.BAKAGE_RANK||'';
const get=k=>{try{return localStorage.getItem(k)||'';}catch(e){return'';}},put=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
let pid=get('makyu.pid');if(!/^[a-z0-9]{16}$/.test(pid)){pid=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>(b%36).toString(36)).join('');put('makyu.pid',pid);}
let posted={};try{posted=JSON.parse(get('makyu.posted')||'{}')||{};}catch(e){}
let next=null,run=null,data=null,daily=1,seq=0,idle=()=>true;
const today=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
async function call(op,b){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{const x=await fetch(URL_+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{}),signal:c.signal}),j=await x.json();if(!x.ok)throw Object.assign(Error('rank'),{code:j.error});return j;}finally{clearTimeout(t);}}
// 回の番号は先にもらっておく。球の来かたもこの番号で決まる
const reserve=()=>{if(URL_)next={at:Date.now(),id:call('start').then(r=>r.run,()=>null)};};
export const ready=()=>{if(URL_&&!next)reserve();};
export function take(){if(!URL_)return null;if(!next||Date.now()-next.at>45*6e4)reserve();const q=next;next=null;return Promise.race([q.id,new Promise(r=>setTimeout(r,1500,null))]);}
export function offer(r){
  run=r;$('post').hidden=true;$('pmsg').textContent='';if(!URL_)return;reserve();
  if(!r.id){$('pmsg').textContent='通信できなかったため、この回は順位表に載せられません。';return;}
  if(posted.d===today()&&r.score<=(posted.s||0))return;
  $('nm').value=get('makyu.name')||get('gomiri-name')||get('katsura.name')||get('ojigi-name')||get('hayaben-name');$('pb').disabled=false;$('post').hidden=false;
}
const WHY={name:'その名前は使えません。',busy:'混み合っています。少し待ってからもう一度押してください。',run:'時間がたちすぎたため、この回は載せられません。',check:'この記録は登録できませんでした。ページを読み込み直すと直ることがあります。'};
async function send(e){
  e.preventDefault();const q=run,name=$('nm').value.trim(),say=t=>{if(run===q)$('pmsg').textContent=t;};if(!name)return say('名前を入れてください。');
  $('nm').blur();$('pb').disabled=true;say('送信中');
  try{const r=await call('submit',{run:q.id,pid,name,score:q.score,log:q.log});posted={d:today(),s:q.score};put('makyu.posted',JSON.stringify(posted));put('makyu.name',name);if(run!==q||!idle()||$('end').hidden)return;
    $('post').hidden=true;const a=r.daily.some(x=>x.me),b=r.total.some(x=>x.me);if(a||b){say('順位表に載りました。');daily=a?1:0;open(r);}else say('今回は20位に届きませんでした。');
  }catch(x){if(run===q)$('pb').disabled=false;say(WHY[x.code]||'送れませんでした。通信を確かめて、もう一度押してください。');}
}
function draw(){
  document.querySelectorAll('#rday button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===daily));const a=data?daily?data.daily:data.total:[];
  $('rl').replaceChildren(...a.map((x,i)=>{const l=document.createElement('li');if(x.me)l.className='me';for(const[t,v]of[['span',i+1+'位'],['span',x.n],['b',label(x.s)]]){const c=document.createElement(t);c.textContent=v;l.append(c);}return l;}));
  if(data)$('rmsg').textContent=a.length?'':daily?'今日はまだ誰もいません。':'まだ誰もいません。';
}
export async function open(ready){
  const id=++seq;data=ready||null;$('rank').hidden=false;$('rank').scrollTop=0;draw();$('rx').focus({preventScroll:true});if(ready)return;$('rmsg').textContent='読み込み中';
  try{const r=await call('list',{pid});if(id===seq){data=r;draw();}}catch(e){if(id===seq)$('rmsg').textContent='順位表を読み込めませんでした。';}
}
export const isOpen=()=>!$('rank').hidden;
export function setup(f){idle=f;document.querySelectorAll('.rkb').forEach(b=>{b.hidden=!URL_;b.onclick=()=>open();});document.querySelectorAll('.bk').forEach(b=>b.hidden=location.hostname!==SITE&&!URL_);if(!URL_)return;
  const close=()=>{seq++;$('rank').hidden=true;};$('rx').onclick=close;$('rank').addEventListener('keydown',e=>{if(e.key=='Escape')close();});document.querySelectorAll('#rday button').forEach(b=>b.onclick=()=>{daily=+b.dataset.d;draw();});$('post').onsubmit=send;reserve();}
