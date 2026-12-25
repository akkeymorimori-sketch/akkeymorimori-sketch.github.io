// おじぎバトルの決まり。ゲーム本体（index.html）と順位表のサーバー（ranking-worker）の両方がこのファイルを使う。
// 相手の動きは「回の番号・何人目・やり直し回数」から決まるので、サーバーは長押しの記録だけで同じ勝負を再現できる。
// ここを変えたら、index.html の logic.js?v= の数字を上げる。
export const SPEED=60, MAX=90, FACE=3, WINDOW=[.45,.4,.36,.32,.3], REACT=.33, SYNC=.1, MULT_STEP=.5, MULT_MAX=5;
export const REDO=5;              // 途中で画面を離れてやり直せる回数。これを超えた回は順位表に載せない
export const ENTER=.58, NEXT=1.25; // 相手が来るまで、判定から次の相手までの秒数
export const GRADES=[
  {to:1,name:'完璧な礼儀',pt:100,up:true,face:1},
  {to:3,name:'礼儀正しい',pt:60,up:true,face:0},
  {to:8,name:'ふつう',pt:30,up:false,face:-1},
  {to:999,name:'へりくだりすぎ',pt:10,up:false,face:-2}];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), mix=(a,b,k)=>a+(b-a)*k;

/* 文字列から決まる乱数。どの端末でも同じ並びになる */
export function dice(seed){
  let h=1779033703^seed.length;
  for(let i=0;i<seed.length;i++){h=Math.imul(h^seed.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;
  return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
}
export const rankOf=n=>n<1?0:n<3?1:n<6?2:n<9?3:4;

/* 動きは「この角度まで・この速さで」と「止まるフリ」の並び */
export function makePlan(seed,n,redo=0){
  const rnd=dice(`${seed}/${n}/${redo}`),rand=(a,b)=>a+rnd()*(b-a);
  const r=rankOf(n),late=Math.max(0,n-9),quick=Math.min(1.5,1+late*.04); let goal,steps=[];
  const go=(to,v)=>steps.push({to,v:v*quick}), feint=()=>steps.push({wait:rand(.12,.19)});
  /* フリの回数は毎回変わる。区切りごとに必ず8度以上は下がる */
  const cut=(k,lo,hi)=>{let a=0;for(let i=0;i<k;i++){const q=goal*(i+rand(.75,1.1))/(k+.75),to=clamp(q,a+8,goal-8*(k-i));go(mix(a,to,.5),rand(lo,hi));go(to,rand(lo,hi));feint();a=to}go(mix(a,goal,.5),rand(lo,hi));go(goal,rand(lo,hi))};
  const p=rnd();
  if(r===0){goal=rand(15,30);cut(0,24,34)}
  if(r===1){goal=rand(30,45);cut(p<.35?1:0,60,85)}
  if(r===2){goal=rand(30,60);cut(p<.2?0:p<.75?1:2,40,70)}
  if(r===3){if(p<.45){goal=rand(10,18);cut(0,22,45)}else{goal=rand(40,70);cut(p<.7?0:1,30,75)}}
  if(r===4){goal=rand(60,80);cut(p<.15?0:p<.45?1:p<.8?2:3,30,90)}
  let t=rand(.4,1.05),ang=0;const segs=[],fakes=[];
  for(const s of steps){
    if(s.wait){fakes.push(t);segs.push({a:t,b:t+s.wait,p:ang,q:ang});t+=s.wait}
    else{const d=(s.to-ang)/s.v;segs.push({a:t,b:t+d,p:ang,q:s.to});t+=d;ang=s.to}
  }
  const base=Math.max(.2,WINDOW[r]-late*.01),win=Math.max(base,goal/SPEED+REACT-(t-segs[0].a));
  return{r,goal,segs,fakes,win,stop:t};
}

/* 長押しの記録 [[押した秒,離した秒],…] を判定する。判定まで押したままなら離した秒は null */
export function settle(p,taps){
  const end=p.stop+p.win;let me=0,last=0,stopAt=null;
  if(!Array.isArray(taps)||taps.length>80)return null;
  for(let i=0;i<taps.length;i++){
    const e=taps[i];if(!Array.isArray(e)||!Number.isFinite(e[0]))return null;
    const[d,u]=e;if(d<last||d>end||me>=MAX)return null;
    if(u===null?i<taps.length-1:!Number.isFinite(u)||u<d||u>end)return null;
    const full=d+(MAX-me)/SPEED,to=u===null?end:u;
    stopAt=full<=to?full:u;me=Math.min(MAX,me+(to-d)*SPEED);last=to;
  }
  const diff=Math.round((Math.round(me*10)/10-Math.round(p.goal*10)/10)*10)/10;
  if(diff<0)return{me,diff,fail:true};
  return{me,diff,...GRADES.find(x=>diff<=x.to),one:taps.length===1,sync:stopAt!==null&&Math.abs(stopAt-p.stop)<=SYNC};
}
export const newRun=()=>({face:FACE,score:0,mult:1,top:1,cards:0,perfect:0,sync:0,one:0});
/* 判定を得点と面目に反映する。もらった点を返す。面目がなくなったら res.lost が付く */
export function apply(run,res){
  if(res.fail)return 0;
  run.face=clamp(run.face+res.face,0,FACE);if(!run.face){res.fail=res.lost=true;return 0}
  const got=Math.round(res.pt*run.mult)+(res.one?20:0)+(res.sync?50:0);
  run.score+=got;run.cards++;run.one+=+res.one;run.sync+=+res.sync;run.perfect+=res.pt===100?1:0;
  run.mult=res.up?Math.min(MULT_MAX,run.mult+MULT_STEP):1;run.top=Math.max(run.top,run.mult);
  return got;
}
/* 順位表用：1回分の記録 [[やり直し回数,[押,離],…],…] を最初から遊び直す */
export function replay(seed,log){
  if(!Array.isArray(log)||!log.length||log.length>400)return{bad:'log'};
  const run=newRun();let sec=0,redo=0;
  for(let n=0;n<log.length;n++){
    const e=log[n];if(!Array.isArray(e)||!Number.isInteger(e[0])||e[0]<0||(redo+=e[0])>REDO)return{bad:'redo'};
    const p=makePlan(seed,n,e[0]),res=settle(p,e.slice(1));if(!res)return{bad:'taps'};
    apply(run,res);sec+=ENTER+p.stop+p.win;
    if(res.fail)return n===log.length-1?{score:run.score,cards:run.cards,sec}:{bad:'after'};
    sec+=NEXT;
  }
  return{bad:'short'};
}
