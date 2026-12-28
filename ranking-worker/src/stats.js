import {DurableObject} from 'cloudflare:workers';
// 遊ばれた数の集計。cnt の k は、o：開いた回数、p：遊んだ回数、v1〜v8：その日初めて開いた人（数字は前に開いてからの日数。7は7日以上、8は初めて）
// s-x などは、どこから来たか（印の意味は games/count.js）。同じ人が同じゲームを同じ日に何度開いても1回だけ数える
// g はゲームのフォルダ名。top は置き場の一覧、all は置き場全体の人数用
const DAY=864e5,day=t=>new Date(t+9*36e5).toISOString().slice(0,10),SPAN=14,VOICE=300,SRC=['x','ig','yt','ln','gg','top','next','etc','no'];
export class Stats extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;this.hits=new Map();
    this.sql.exec(`CREATE TABLE IF NOT EXISTS cnt(d TEXT,g TEXT,k TEXT,c INTEGER,PRIMARY KEY(d,g,k));
      CREATE TABLE IF NOT EXISTS player(g TEXT,pid TEXT,last INTEGER,PRIMARY KEY(g,pid));
      CREATE TABLE IF NOT EXISTS voice(id INTEGER PRIMARY KEY AUTOINCREMENT,at INTEGER,m TEXT);`)}
  limit(ip,max){const now=Date.now();if(this.hits.size>5000)this.hits.clear();const a=(this.hits.get(ip)||[]).filter(t=>now-t<60000);a.push(now);this.hits.set(ip,a);return a.length>max}
  add(d,g,k){this.sql.exec('INSERT INTO cnt VALUES(?,?,?,1) ON CONFLICT(d,g,k) DO UPDATE SET c=c+1',d,g,k)}
  count(ip,b){if(this.limit(ip,120))return{error:'busy'};
    const g=b.g,v=x=>Number.isInteger(x)&&x>=1&&x<=8;
    if(!/^[a-z0-9-]{1,20}$/.test(g)||g==='all'||(b.k!=='o'&&b.k!=='p'))return{error:'bad'};
    const known=this.sql.exec('SELECT DISTINCT g FROM cnt').toArray().map(x=>x.g);if(!known.includes(g)&&known.length>=60)return{error:'bad'};
    const d=day(Date.now());this.add(d,g,b.k);
    if(b.k==='o'){if(v(b.v))this.add(d,g,'v'+b.v);if(v(b.a))this.add(d,'all','v'+b.a);if(SRC.includes(b.s)&&b.v!==0)this.add(d,g,'s-'+b.s)}
    return{ok:true}}
  // 意見箱。読めるのは合言葉を知っている人だけ。誰が書いたかわかるものは残さない
  say(ip,b){if(this.limit('m'+ip,6))return{error:'busy'};
    const m=String(b.m??'').replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').replace(/\n{3,}/g,'\n\n').trim();
    if(!m||[...m].length>VOICE)return{error:'bad'};
    const now=Date.now(),q=(s,...a)=>this.sql.exec(s,...a);
    if(q('SELECT 1 FROM voice WHERE m=? AND at>?',m,now-DAY).toArray().length)return{ok:true}; // 二度押しで同じものを増やさない
    if(q('SELECT COUNT(*) c FROM voice WHERE at>?',now-DAY).one().c>=300)return{error:'busy'}; // いたずらで埋まらないように、1日300件まで
    q('INSERT INTO voice(at,m) VALUES(?,?)',now,m);q('DELETE FROM voice WHERE id NOT IN (SELECT id FROM voice ORDER BY id DESC LIMIT 2000)');return{ok:true}}
  unsay(id){this.sql.exec('DELETE FROM voice WHERE id=?',id);return{ok:true}}
  player(g,pid,at){this.sql.exec('INSERT INTO player VALUES(?,?,?) ON CONFLICT(g,pid) DO UPDATE SET last=MAX(last,excluded.last)',g,pid,at)}
  // old：順位表に残っている人。数え始める前に登録した人を足すために渡す
  view(old,gone=[]){const now=Date.now();for(const[g,pid,at]of old)this.player(g,pid,at);
    for(const pid of gone)this.sql.exec("DELETE FROM player WHERE g='katsura' AND pid=?",pid); // 二重に登録した分は、カツラ釣りの人数に入れない
    const ds=Array.from({length:SPAN},(_,i)=>day(now-(SPAN-1-i)*DAY)),week=ds.slice(-7),games={},of=g=>games[g]??={today:{o:0,p:0,v:0,r:0},week:{o:0,p:0,v:0,r:0},all:{o:0,p:0,v:0,r:0},src:{today:{},week:{},all:{}},days:ds.map(d=>({d,o:0,p:0}))};
    for(const{d,g,k,c}of this.sql.exec('SELECT * FROM cnt')){const x=of(g),w=week.indexOf(d),t=d===ds[SPAN-1];
      if(k==='o'||k==='p'){x.all[k]+=c;if(w>=0)x.week[k]+=c;if(t)x.today[k]+=c;const q=ds.indexOf(d);if(q>=0)x.days[q][k]+=c;continue}
      if(k[0]==='s'){const s=k.slice(2),q=x.src,up=z=>z[s]=(z[s]||0)+c;up(q.all);if(w>=0)up(q.week);if(t)up(q.today);continue}
      const n=+k[1];if(n===8)x.all.v+=c;if(t)x.today.v+=c;if(w>=0&&n>w)x.week.v+=c} // 期間の中で初めて開いた日だけを数えるので、同じ人は1回になる
    const start=d=>Date.parse(d+'T00:00:00+09:00');
    for(const r of this.sql.exec('SELECT g,COUNT(*) a,SUM(last>=?) w,SUM(last>=?) t FROM player GROUP BY g',start(week[0]),start(ds[SPAN-1]))){const x=of(r.g);x.all.r=r.a;x.week.r=r.w;x.today.r=r.t}
    return{now,since:this.sql.exec('SELECT MIN(d) d FROM cnt').one().d,srcSince:this.sql.exec("SELECT MIN(d) d FROM cnt WHERE k LIKE 's-%'").one().d,games,voice:this.sql.exec('SELECT id,at,m FROM voice ORDER BY id DESC LIMIT 300').toArray()}}
}
