// 「5ミリ上」の点数を、撃った記録だけから計算し直す。ゲーム本体（games/gomiri/index.html）の採点と同じ式。
// 点数・制限時間・逃がせる範囲を変えたら、ゲーム側と必ずそろえる。
// 記録は1体につき1つ [何体目(0〜6), 種類, 秒, 横mm, 縦mm, 心臓のふくらみ, 透視を切ってからの秒]
//   種類 0:胸に当たった 1:胸以外か空振り 2:時間切れ
const HA=34,HB=40,GOAL=5,NEAR=GOAL-.05,MEMO=1.5,MEMOX=1.5,FAST=300;
const LV=[[45,20],[40,20],[36,18],[36,18],[34,16],[34,16],[30,14]]; // [制限時間, 逃がせる範囲mm]
const clamp=x=>Math.min(1,Math.max(0,x));
const score=e=>Math.round(100+900*Math.exp(-Math.pow(e/5,1.2)));
const dist=(k,x,y)=>{let m=1e9;const A=HA*k,B=HB*k;for(let i=0;i<1440;i++){const t=i/720*Math.PI,q=A*Math.cos(t),w=B*Math.sin(t),e=Math.hypot(q-x,w-y);if(e<m)m=e}return m};
// 正しければ {score, saved, sec}、おかしければ {bad:理由}
export function judge(log){
  if(!Array.isArray(log)||!log.length||log.length>7)return{bad:'log'};
  let total=0,saved=0,sus=0,sec=0;
  for(let i=0;i<log.length;i++){const e=log[i];
    if(sus>=3)return{bad:'after'};
    if(!Array.isArray(e)||e[0]!==i||![0,1,2].includes(e[1])||!Number.isFinite(e[2]))return{bad:'order'};
    const[time,far]=LV[i],[,k,el,lx,ly,s,off]=e;
    if(el<0||el>time+.1)return{bad:'time'};sec+=el;
    if(k===2){if(el<time-.1)return{bad:'late'};sus++;continue}
    if(k===1){sus++;continue}
    if(![lx,ly,s,off].every(Number.isFinite)||Math.abs(lx)>600||Math.abs(ly)>600||s<1||s>1.12||off<0||off>el+1.1)return{bad:'shot'};
    const inH=(lx/(HA*s))**2+(ly/(HB*s))**2<1,d=dist(s,lx,ly);
    if(inH||d<NEAR)continue;               // 本当に壊れた
    if(d>=far+.05){sus++;continue}         // 疑われた
    const base=score(Math.hypot(lx,ly-HB*s-GOAL)),fast=Math.round(FAST/10*clamp(1-el/(time*.5)))*10;
    total+=Math.round(base*(off>=MEMO?MEMOX:1))+Math.round(fast*base/10000)*10;saved++}
  if(log.length<7&&sus<3)return{bad:'short'};
  return{score:total,saved,sec}}
