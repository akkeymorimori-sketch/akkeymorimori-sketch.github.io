// 録音した木・太鼓・虫の声を混ぜて作った音を鳴らす（素材はすべてCC0。作り方は snd/mix.py）
const N='start hit1 hit2 hit3 big fatal tick1 tick2 tick3 gun1 gun2 thr thrB aim lower drag set ui rin night joya slide dawn'.split(' '),B={},live=new Set();
let A,out,bed,last={},level=0;
const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
const get=async(n,k=2)=>{try{const q=await fetch(`s/${n}.mp3`);if(!q.ok)throw 0;return await q.arrayBuffer();}catch(e){if(!k)throw e;await new Promise(y=>setTimeout(y,500));return get(n,k-1);}};
const ready=Promise.all(N.map(async n=>{try{const a=await get(n),b=await new Promise((y,x)=>new OC(2,1,44100).decodeAudioData(a,y,x));
  if(n=='night'){B[n]=seam(b);return;}const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.002)i++;b.at=Math.max(0,i/b.sampleRate-.001);B[n]=b;}catch(e){}})); // 頭の無音を飛ばして、絵と音をずらさない
// 虫の声：終わりと始まりを重ねて、つなぎ目を消す
function seam(b){const r=b.sampleRate,p=.06*r|0,m=r|0,n=b.length-2*p-m,o=new OC(2,n,r).createBuffer(2,n,r);for(let c=0;c<2;c++){const s=b.getChannelData(c),d=o.getChannelData(c);for(let i=0;i<n;i++)d[i]=i<m?s[p+i]*Math.sqrt(i/m)+s[p+n+i]*Math.sqrt(1-i/m):s[p+i];}return o;}
// iPhone は指を離した瞬間にしか音を許さない。また、画面を離れたり電話などで一度止まると、
// 「鳴っている」と言いながら無音のままになることがある。その時は音の出口ごと作り直す
let off=false;try{off=localStorage.getItem('makyu.mute')=='1';}catch(e){}
export const muted=()=>off,mute=v=>{off=v;try{localStorage.setItem('makyu.mute',v?'1':'0');}catch(e){}if(A)out.gain.setTargetAtTime(v?0:.7,A.currentTime,.03);};
let stale=false,seen=-1,seenAt=0;
function open(){
  const old=A;live.clear();last={};bed=null;stale=false;seen=-1;
  try{A=new(window.AudioContext||window.webkitAudioContext)();}catch(e){A=old;return;}
  if(old){old.onstatechange=null;try{old.close()?.catch?.(()=>{});}catch(e){}}
  const me=A;out=A.createGain();out.gain.value=off?0:.7;const c=A.createDynamicsCompressor();c.threshold.value=-9;c.knee.value=8;c.ratio.value=5;c.attack.value=.004;c.release.value=.18;out.connect(c).connect(A.destination);
  A.onstatechange=()=>{if(me==A&&me.state=='interrupted')stale=true;};
  const z=A.createBufferSource();z.buffer=A.createBuffer(1,1,A.sampleRate);z.connect(A.destination);z.start(); // 許可をもらうための無音
  A.resume?.()?.catch?.(()=>{});
  ready.then(()=>{if(!B.night||me!=A)return;const s=A.createBufferSource();s.buffer=B.night;s.loop=true;bed=A.createGain();bed.gain.value=0;s.connect(bed).connect(out);s.start();night(level);});
}
export function wake(){
  if(!A)return;const w=performance.now();
  if(stale||A.state=='closed'||A.state=='running'&&seen==A.currentTime&&w-seenAt>250){open();return;}
  if(A.state!='running')A.resume?.()?.catch?.(()=>{});
  if(seen!=A.currentTime){seen=A.currentTime;seenAt=w;}
}
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,wake,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stale=true;});addEventListener('pagehide',()=>{stale=true;});
export function start(){if(!A||stale)open();wake();play('start',.8);}
// n：音の名前、g：大きさ、v：高さのばらつき、x：左右、gap：同じ音を続けて鳴らさない秒数
function play(n,g=1,v=0,x=0,gap=0,w=0,rate=1){
  if(!A)return;if(!B[n]){ready.then(()=>{if(n=='start'&&B[n])play(n,g);});return;}const t=A.currentTime,k=n.replace(/\d/,'');if(t-(last[k]??-9)<gap)return;last[k]=t;
  globalThis.__slog?.push([n,g,t]);const s=A.createBufferSource(),e=A.createGain();s.buffer=B[n];s.playbackRate.value=rate+(Math.random()*2-1)*v;e.gain.value=g;s.connect(e);if(x&&A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=x;e.connect(p).connect(out);}else e.connect(out);
  const o={s,e,n};live.add(o);s.onended=()=>live.delete(o);s.start(t+w,B[n].at||0);
}
const any=(n,k)=>n+(1+Math.random()*k|0);
export const night=(g,sec=1.2)=>{level=g;if(bed)bed.gain.setTargetAtTime(g,A.currentTime,sec/3);};
export const crack=(k,x)=>k>.62?play('big',.9,.04,x):play(any('hit',3),.5+.5*k,.07,x,.025);
export const fatal=()=>{for(const o of live)if(o.n!='big')o.e.gain.setTargetAtTime(0,A.currentTime,.03);play('fatal',.88);};
export const tick=x=>play(any('tick',3),.6,.12,x,.03);
export const gun=()=>play(any('gun',2),.8,.08);
export const shot=k=>k>.7?play('thrB',.9,.05):play('thr',.75,.14,0,.05);
// 続けて来る列：後のものほど少しずつ高く
export const shu=k=>play('thr',.8,.03,(Math.random()-.5)*.5,0,0,.94+.3*k);
export const aim=()=>play('aim',.7,.05);
export const lower=()=>play('lower',.85,0,0,0,.72);
export const drag=()=>play('drag',.8);
export const set=()=>play('set',1);
export const rin=()=>play('rin',.85);
export const joya=()=>play('joya',.95);
export const dawn=()=>play('dawn',.8);
export const slide=()=>play('slide',.8);
export const clap=()=>play('start',.55);
export const ui=()=>play('ui',.8);
export const quiet=()=>{if(A)for(const o of live)o.e.gain.setTargetAtTime(0,A.currentTime,.05);};
export const hush=()=>{if(A)for(const o of live)if('drag lower fatal big'.includes(o.n))o.e.gain.setTargetAtTime(0,A.currentTime,.12);};
