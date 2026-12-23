// 「早弁の時間」の点数を、操作記録だけから計算し直す。ゲーム本体の採点と同じ式。
// 記録は [時刻(秒), 種類, 値...]
//   s: 状態が変わった  [t,'s', 行動(-1〜5), 移動や投げの最中(0/1), 席(0〜5)]
//   m: 席を移動した    [t,'m']
//   w: 物を投げた      [t,'w']
//   h: 命中した        [t,'h', 0=生徒 1=先生]
const K=['eat','phone','stand','dance','throw','move'];
const PTS=[42,15,10,115,130,110],TIRE=[.17,.13,.12,.16,.3,.28],ROWM=[2,1.6,1.3,1,.6,3];
export const LIMIT=90;
export function rescore(log,end){
  const f=[1,1,1,1,1,1],last=[-99,-99,-99,-99,-99,-99],dt=1/60;
  let score=0,all=0,cur=-1,busy=0,row=2,held=0,hk=-1,i=0;
  const combo=t=>last.reduce((n,x)=>n+(t-x<14?1:0),0);
  const gain=(k,p,t)=>{score+=p*f[k]*(1+.5*Math.max(0,combo(t)-1))*ROWM[row]*(k===3&&row===5?2:1)};
  const use=(k,t)=>{last[k]=t;if(combo(t)===6&&t-all>14){all=t;score+=1000*ROWM[row]}};
  for(let t=dt;t<=end+1e-6;t+=dt){
    for(;i<log.length&&log[i][0]<=t+1e-6;i++){const e=log[i];
      if(e[1]==='s'){cur=e[2];busy=e[3];row=e[4]}
      else if(e[1]==='m'){gain(5,PTS[5],t);use(5,t);f[5]=Math.max(.1,f[5]-TIRE[5])}
      else if(e[1]==='w')use(4,t);
      else if(e[1]==='h'){gain(4,e[2]?420:PTS[4],t);f[4]=Math.max(.1,f[4]-TIRE[4])}}
    for(let k=0;k<6;k++)f[k]=k===cur?Math.max(.1,f[k]-TIRE[k]*dt):Math.min(1,f[k]+(cur>=0||busy?.09:.02)*dt);
    if(cur>=0){gain(cur,PTS[cur]*dt,t);held=(hk===cur?held:0)+dt;hk=cur;if(held>.45)use(cur,t)}else hk=-1;
  }
  return score}
// ありえない記録をはじく。問題なければ null、だめなら理由を返す
export function check(log,end,stage){
  if(!Array.isArray(log)||log.length>4000)return'log';
  if(!(end>0&&end<=LIMIT+.2))return'time';
  let t=0,w=-9,m=-9,thr=0,hit=0,row=2;
  for(const e of log){
    if(!Array.isArray(e)||typeof e[0]!=='number'||!(e[0]>=t-1e-6&&e[0]<=end+.05))return'order';t=e[0];
    if(e[1]==='s'){if(!Number.isInteger(e[2])||e[2]<-1||e[2]>3||(e[3]!==0&&e[3]!==1)||!Number.isInteger(e[4])||e[4]<0||e[4]>5)return'state';
      if(e[4]>3&&stage!=='gym')return'spot';if(e[4]!==row&&t-m>4.5)return'jump';row=e[4]}
    else if(e[1]==='w'){if(t-w<.5)return'throw';w=t;thr++}
    else if(e[1]==='m'){if(t-m<.35)return'move';m=t}
    else if(e[1]==='h'){if(++hit>thr)return'hit'}
    else return'kind'}
  return null}
