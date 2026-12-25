// 「校長のカツラ釣り」の今日の順位表。遊びの決まりはゲーム本体のファイルをそのまま使うので、直すのは1か所でよい。
// ゲームは「押す・離すが切り替わった時点」だけを送り、記録（cm）はここで遊び直して出す。
import {replay,daySeed,dayOf,cm,DT,TRIES} from '../../games/katsura/js/logic.js';
const HOUR=36e5,SHOW=20,KEEP=5000;
export function table(sql){sql.exec(`CREATE TABLE IF NOT EXISTS krun(id TEXT PRIMARY KEY,day TEXT,pid TEXT,at INTEGER,sent INTEGER DEFAULT 0);
  CREATE INDEX IF NOT EXISTS krun_i ON krun(day,pid);
  CREATE TABLE IF NOT EXISTS kday(day TEXT,pid TEXT,n TEXT,s INTEGER,at INTEGER,PRIMARY KEY(day,pid));`)}
const PID=/^[a-z0-9]{16}$/;
// カツラが浮いた時点で呼ばれる。0時をまたいだ回は、2分までは前の日の校長として受け付ける
export function start(sql,b,now=Date.now()){
  if(!PID.test(b.pid))return{error:'pid'};
  const d=dayOf(now),day=b.day===d||b.day===dayOf(now-12e4)?b.day:null;if(!day)return{error:'day',now};
  sql.exec('DELETE FROM krun WHERE day<?',dayOf(now-864e5*2));
  if(sql.exec('SELECT COUNT(*) c FROM krun WHERE day=? AND pid=?',day,b.pid).toArray()[0].c>=TRIES)return{error:'tries',now};
  const id=crypto.randomUUID();sql.exec('INSERT INTO krun(id,day,pid,at) VALUES(?,?,?,?)',id,day,b.pid,now);return{run:id,day,now}}
export function submit(sql,b,n,hide,now=Date.now()){
  const r=sql.exec('SELECT * FROM krun WHERE id=?',String(b.run)).toArray()[0];
  if(!r||r.pid!==b.pid)return{error:'run'};
  if(r.sent)return{ok:true,...list(sql,b.pid,hide,now)};       // 返事が届かずに送り直した場合
  if(r.day!==dayOf(now)&&now-r.at>HOUR)return{error:'day'};
  const s=replay(daySeed(r.day),b.log);
  if(!s||s.state!=='done')return{error:'check',why:'log'};
  if(now-r.at<s.k*DT*1000-1500)return{error:'check',why:'fast'};
  sql.exec('UPDATE krun SET sent=1 WHERE id=?',r.id);
  sql.exec('INSERT INTO kday(day,pid,n,s,at) VALUES(?,?,?,?,?) ON CONFLICT(day,pid) DO UPDATE SET n=excluded.n,s=excluded.s,at=excluded.at WHERE excluded.s>kday.s',r.day,b.pid,n,cm(s.peak),now);
  sql.exec(`DELETE FROM kday WHERE day=? AND pid NOT IN (SELECT pid FROM kday WHERE day=? ORDER BY s DESC,at LIMIT ${KEEP})`,r.day,r.day);
  sql.exec('DELETE FROM kday WHERE day<?',dayOf(now-864e5*7));
  return{ok:true,...list(sql,b.pid,hide,now)}}
// 同じ高さは同じ順位。20位までと、自分の順位、人数を返す
function one(sql,day,pid,hide){const a=sql.exec('SELECT pid,n,s FROM kday WHERE day=? ORDER BY s DESC,at',day).toArray().filter(x=>!hide.includes(x.n));
  let r=0;a.forEach((x,i)=>{if(!i||x.s!==a[i-1].s)r=i+1;x.r=r});const m=a.find(x=>x.pid===pid);
  return{day,count:a.length,me:m?{r:m.r,s:m.s}:null,top:a.slice(0,SHOW).map(x=>({r:x.r,n:x.n,s:x.s,me:x.pid===pid}))}}
export function list(sql,pid,hide,now=Date.now()){return{now,today:one(sql,dayOf(now),pid,hide),prev:one(sql,dayOf(now-864e5),pid,hide)}}
