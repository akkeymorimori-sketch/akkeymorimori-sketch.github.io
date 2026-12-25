// 遊びの中身（画面とは無関係）。1/120秒ずつ進めるので、端末の速さで記録が変わらない
export const DT=1/120;
export const R={UP0:.35,UP1:1.32,UPT:4.2,DOWN:2.35,ACC:7,TOUCH:2.3,FIT:.055,LAND:.15,MIN:.10};
// 種から同じ並びの乱数を作る
export function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export const fmt=m=>{const c=cm(m);return c<100?`${c}cm`:`${Math.floor(c/100)}m${String(c%100).padStart(2,'0')}cm`;};
// n：その日の何回目か。気づく早さは種だけで決まり、糸の揺れは回ごとに変わる（n回目の揺れは全員同じ）。0なら種だけで決まる
export function create(seed,n=0){
  const r=rng(seed),limit=9+r()*8;                       // 手が伸び始めるまでの秒数。毎回違う
  const s={seed,r,t:0,y:0,v:0,hold:0,peak:0,air:0,x:0,z:0,vx:0,vz:0,limit,sus:0,level:0,hand:0,state:'on',ev:[],
    gust:1.2+r()*1.5,at:[.16+r()*.10,.38+r()*.14,.62+r()*.20],fakes:[.30+r()*.06,.56+r()*.05],off:0,k:0,h:false,log:[]};
  if(n){s.r=rng(Math.imul(seed^Math.imul(n,0x9E3779B1),0x85EBCA6B));s.r();s.gust=1.2+s.r()*1.5;}
  return s;  // log：押す・離すが切り替わった時点(k)の並び。順位表のサーバーが同じ動きを再現するのに使う
}
// 怪しみの段階：0なにもなし 1眉 2涼しい 3上を気にする 4手が伸びる
export function step(s,hold){
  s.ev.length=0;if(s.state=='done'||s.state=='fail')return s;
  s.t+=DT;hold=!!hold;if(hold!==s.h){s.h=hold;s.log.push(s.k);}
  if(s.state=='on'){                                       // まだ頭の上
    if(!hold){s.v=0;return s;}
    s.state='air';s.ev.push('lift');s.vx=(s.r()-.5)*.12;s.vz=(s.r()-.5)*.06;
  }
  s.air+=DT;s.k++;
  if(hold){s.hold+=DT;const u=Math.min(1,s.hold/R.UPT);s.v+=Math.max(-R.ACC*DT,Math.min(R.ACC*DT,R.UP0+(R.UP1-R.UP0)*u-s.v));}
  else{s.hold=Math.max(0,s.hold-DT*3);const near=Math.min(1,.28+Math.max(0,s.y)/1.1);s.v+=Math.max(-R.ACC*DT,Math.min(R.ACC*DT,-R.DOWN*near-s.v));}
  s.y+=s.v*DT;if(s.y>s.peak)s.peak=s.y;
  // 糸の揺れ。高いほどゆっくり大きく、下りるときに少しおさまる
  s.gust-=DT;if(s.gust<0){s.gust=1.6+s.r()*2.6;const p=.27+.22*Math.min(1,s.y/8);s.vx+=(s.r()<.5?-1:1)*p*(.6+s.r()*.8);s.vz+=(s.r()-.5)*p;}
  const k=5.2,d=s.v<0?.62:.40;s.vx+=(-k*s.x-d*s.vx)*DT;s.vz+=(-k*s.z-d*s.vz)*DT;s.x+=s.vx*DT;s.z+=s.vz*DT;
  // 怪しみ
  s.sus=Math.min(1,s.air/s.limit);
  const L=s.sus>=1?4:s.sus>s.at[2]?3:s.sus>s.at[1]?2:s.sus>s.at[0]?1:0;if(L>s.level){s.level=L;s.ev.push('level'+L);}
  if(L==4){s.hand+=DT/R.TOUCH;if(s.hand>=1){s.state='fail';s.why='touch';s.ev.push('fail');return s;}}
  if(s.fakes.length&&s.sus>s.fakes[0]&&L<4){s.fakes.shift();s.ev.push('fake');}
  // 着地
  if(s.v<0&&s.y<=0){
    s.y=0;const o=Math.sqrt(s.x*s.x+s.z*s.z);s.off=o;
    if(s.peak<R.MIN){s.state='on';s.v=0;s.peak=0;s.hold=0;s.x=s.z=s.vx=s.vz=0;s.ev.push('again');return s;}
    if(o>R.LAND){s.state='fail';s.why='drop';s.ev.push('fail');}
    else{s.state='done';s.rank=o<R.FIT*.45?0:o<R.FIT?1:2;s.ev.push('land');}
  }
  return s;
}
// 今日の校長：日本時間の日付から種を決める。同じ日は、だれが遊んでも気づくまでの時間と揺れが同じ
export const dayOf=ms=>new Date(ms+9*36e5).toISOString().slice(0,10);
export const dayName=d=>`${+d.slice(5,7)}月${+d.slice(8,10)}日の校長`;
export const daySeed=d=>{let h=2166136261;for(const c of'katsura1:'+d)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return(h^h>>>13)>>>1;};
// 操作の並びだけから遊び直す。どの端末でも同じ結果になる。おかしな並びなら null
export function replay(seed,log,n=0){
  if(!Array.isArray(log)||!log.length||log.length>600||log[0]!==0)return null;
  for(let i=0;i<log.length;i++)if(!Number.isInteger(log[i])||log[i]>9999||i&&log[i]<log[i-1])return null;
  const s=create(seed,n);let i=0,h=false;
  for(let n=0;n<12000;n++){if(i<log.length&&log[i]===s.k){h=!h;i++;}else if(s.state==='on'&&!h)return null;  // 途中で終わっている
    step(s,h);if(s.state==='done'||s.state==='fail')return i===log.length?s:null;}
  return null;
}
// 点数：高さ1cmで1点＋戻しの点（真ん中ぴったりで300点、ズレ15cmで0点）
export const CLEAN=300,clean=s=>Math.round(CLEAN*Math.max(0,1-s.off/R.LAND)),points=s=>cm(s.peak)+clean(s),gap=s=>(s.off*1000).toFixed(1)+'mm';
export const cm=m=>Math.floor(m*100+1e-6);
