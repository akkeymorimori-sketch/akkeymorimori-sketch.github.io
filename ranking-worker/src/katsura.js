// 「校長のカツラ釣り」の今日・昨日・通算の順位表。遊びの決まりはゲーム本体のファイルをそのまま使うので、直すのは1か所でよい。
// ゲームは「何回目か」と「押す・離すが切り替わった時点」だけを送り、点数（高さ＋戻し）はここで遊び直して出す。
import {replay,daySeed,dayOf,cm,points,DT} from '../../games/katsura/js/logic.js';
const HOUR=36e5,SHOW=20,KEEP=5000;
export function table(sql){sql.exec(`CREATE TABLE IF NOT EXISTS krun(id TEXT PRIMARY KEY,day TEXT,pid TEXT,at INTEGER,sent INTEGER DEFAULT 0);
  CREATE INDEX IF NOT EXISTS krun_i ON krun(day,pid);
  CREATE TABLE IF NOT EXISTS kday(day TEXT,pid TEXT,n TEXT,s INTEGER,at INTEGER,PRIMARY KEY(day,pid));`);
  // あとから足した列。w：何回目の揺れか、h：高さ(cm)。s は点数。点数制の前の記録は、高さの点だけとして残す
  const has=(t,c)=>sql.exec(`PRAGMA table_info(${t})`).toArray().some(x=>x.name===c);
  if(!has('krun','w'))sql.exec('ALTER TABLE krun ADD COLUMN w INTEGER DEFAULT 0');
  if(!has('kday','h')){sql.exec('ALTER TABLE kday ADD COLUMN h INTEGER');sql.exec('UPDATE kday SET h=s');}
  // 通算：1人1つ、いちばんよかった1回。kday は7日で消えるので別に残す。初めて作るときは、残っている日の記録から始める
  if(!sql.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='kbest'").toArray().length){
    sql.exec('CREATE TABLE kbest(pid TEXT PRIMARY KEY,day TEXT,n TEXT,s INTEGER,h INTEGER,at INTEGER)');
    sql.exec('INSERT OR IGNORE INTO kbest(pid,day,n,s,h,at) SELECT pid,day,n,s,h,at FROM kday ORDER BY s DESC,at');}}
const PID=/^[a-z0-9]{16}$/;
// カツラが浮いた時点で呼ばれる。0時をまたいだ回は、2分までは前の日の校長として受け付ける
export function start(sql,b,now=Date.now()){
  if(!PID.test(b.pid))return{error:'pid'};
  const d=dayOf(now),day=b.day===d||b.day===dayOf(now-12e4)?b.day:null;if(!day)return{error:'day',now};
  sql.exec('DELETE FROM krun WHERE day<?',dayOf(now-864e5*2));
  // 揺れは回ごとに決まっている。同じ回をやり直して有利な揺れを選べないよう、番号は進むだけにする（番号なしは更新前の画面）
  const w=b.n??0;if(!Number.isInteger(w)||w<0||w>99999)return{error:'n',now};
  if(w&&w<=(sql.exec('SELECT MAX(w) m FROM krun WHERE day=? AND pid=?',day,b.pid).toArray()[0].m??0))return{error:'n',now};
  const id=crypto.randomUUID();sql.exec('INSERT INTO krun(id,day,pid,at,w) VALUES(?,?,?,?,?)',id,day,b.pid,now,w);return{run:id,day,now}}
export function submit(sql,b,n,hide,now=Date.now()){
  const r=sql.exec('SELECT * FROM krun WHERE id=?',String(b.run)).toArray()[0];
  if(!r||r.pid!==b.pid)return{error:'run'};
  if(r.sent)return{ok:true,...list(sql,b.pid,hide,now)};       // 返事が届かずに送り直した場合
  if(r.day!==dayOf(now)&&now-r.at>HOUR)return{error:'day'};
  const s=replay(daySeed(r.day),b.log,r.w??0);
  if(!s||s.state!=='done')return{error:'check',why:'log'};
  if(now-r.at<s.k*DT*1000-1500)return{error:'check',why:'fast'};
  sql.exec('UPDATE krun SET sent=1 WHERE id=?',r.id);
  sql.exec('INSERT INTO kday(day,pid,n,s,h,at) VALUES(?,?,?,?,?,?) ON CONFLICT(day,pid) DO UPDATE SET n=excluded.n,s=excluded.s,h=excluded.h,at=excluded.at WHERE excluded.s>kday.s',r.day,b.pid,n,points(s),cm(s.peak),now);
  sql.exec(`DELETE FROM kday WHERE day=? AND pid NOT IN (SELECT pid FROM kday WHERE day=? ORDER BY s DESC,at LIMIT ${KEEP})`,r.day,r.day);
  sql.exec('DELETE FROM kday WHERE day<?',dayOf(now-864e5*7));
  sql.exec('INSERT INTO kbest(pid,day,n,s,h,at) VALUES(?,?,?,?,?,?) ON CONFLICT(pid) DO UPDATE SET day=excluded.day,n=excluded.n,s=excluded.s,h=excluded.h,at=excluded.at WHERE excluded.s>kbest.s',b.pid,r.day,n,points(s),cm(s.peak),now);
  sql.exec(`DELETE FROM kbest WHERE pid NOT IN (SELECT pid FROM kbest ORDER BY s DESC,at LIMIT ${KEEP})`);
  return{ok:true,...list(sql,b.pid,hide,now)}}
// 本人が別のブラウザからも登録して2人になった分を外す（2026年12月25日の「こんぴゅーた」）。ちょうど2人のときだけ、下の順位の方を kgone に移す
const kana=s=>s.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[ー\s]/g,'');
export function dedupe(sql){sql.exec('CREATE TABLE IF NOT EXISTS kgone(day TEXT,pid TEXT,n TEXT,s INTEGER,h INTEGER,at INTEGER)');
  const day='2026-12-25',a=sql.exec('SELECT pid,n FROM kday WHERE day=? ORDER BY s DESC,at',day).toArray().filter(x=>kana(x.n)==='こんぴゅた');
  if(a.length!==2)return;
  sql.exec('INSERT INTO kgone(day,pid,n,s,h,at) SELECT day,pid,n,s,h,at FROM kday WHERE day=? AND pid=?',day,a[1].pid);
  sql.exec('DELETE FROM kday WHERE day=? AND pid=?',day,a[1].pid)}
export const gone=sql=>sql.exec('SELECT pid FROM kgone').toArray().map(x=>x.pid);
// 同じ点は同じ順位。20位までと、自分の順位、人数を返す
function one(rows,day,pid,hide){const a=rows.toArray().filter(x=>!hide.includes(x.n));
  let r=0;a.forEach((x,i)=>{if(!i||x.s!==a[i-1].s)r=i+1;x.r=r});const m=a.find(x=>x.pid===pid);
  return{day,count:a.length,me:m?{r:m.r,s:m.s}:null,top:a.slice(0,SHOW).map(x=>({r:x.r,n:x.n,s:x.s,h:x.h??x.s,...(x.day?{d:x.day}:{}),me:x.pid===pid}))}}
export function list(sql,pid,hide,now=Date.now()){
  const on=d=>one(sql.exec('SELECT pid,n,s,h FROM kday WHERE day=? ORDER BY s DESC,at',d),d,pid,hide);
  return{now,today:on(dayOf(now)),prev:on(dayOf(now-864e5)),all:one(sql.exec('SELECT pid,day,n,s,h FROM kbest ORDER BY s DESC,at'),null,pid,hide)}}
