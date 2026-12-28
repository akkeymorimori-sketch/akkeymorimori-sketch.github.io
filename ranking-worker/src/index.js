import {DurableObject} from 'cloudflare:workers';
import {rescore,check} from './rescore.js';
import {judge} from './gomiri.js';
import * as katsura from './katsura.js';
import {replay as ojigi} from '../../games/ojigi/logic.js';
import {replay as makyu} from '../../games/makyu/js/logic.js';
export {Stats} from './stats.js';
// バカゲー置き場の共通ランキング。新しいゲームはここに足す
const BOARDS={'hayaben-cls':'cls','hayaben-lab':'lab','hayaben-gym':'gym','gomiri':'gomiri','katsura':'katsura','ojigi':'ojigi','makyu':'makyu','makyu-mini':'makyu-mini','test-cls':'cls','test-gomiri':'gomiri','test-katsura':'katsura','test-ojigi':'ojigi','test-makyu':'makyu','test-makyu-mini':'makyu-mini'}; // test- で始まる表は動作確認用。ゲームには出ない
const ORIGIN='https://akkeymorimori-sketch.github.io';
const NG=/死ね|しね|殺|ころす|レイプ|セックス|ちんこ|まんこ|ちんぽ|fuck|nigg|shit/i;
// 消したい名前はここに書いてプッシュすると、表示されなくなる
const HIDE=[];
// 1件だけ消したいときは、名前と点数をここに書く（同じ人が別のブラウザから二重に登録したときなど）。記録そのものは残るので、行を消せば元に戻る
const HIDE_ONE=[['こんぴゅーた',8248]]; // 早弁の時間の教室
const CLEAR=1.5; // クリアした記録の倍率。ゲームは倍率をかける前の点を送り、ここでかける（ゲーム側の CLEAR_BONUS とそろえる）
const VIEW='f0c40ff49407a6ebf87900d40bfd905c03dd12c28b6c9686b9fe39795a37d911'; // 数字のページ（games/stats/）を開く合言葉の SHA-256。合言葉そのものは書かない
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const TOP=20,json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const day=t=>new Date(t+9*36e5).toISOString().slice(0,10); // 日本時間の日付

export class Board extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;this.hits=new Map();
    this.sql.exec(`CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY,at INTEGER);
      CREATE TABLE IF NOT EXISTS total(pid TEXT PRIMARY KEY,n TEXT,s INTEGER,c INTEGER,at INTEGER);
      CREATE TABLE IF NOT EXISTS daily(day TEXT,pid TEXT,n TEXT,s INTEGER,c INTEGER,at INTEGER,PRIMARY KEY(day,pid));`);
    katsura.table(this.sql);
    // t は生き残った秒数。あとから足した列なので、前からの記録では空になる
    for(const k of['total','daily'])if(!this.sql.exec(`PRAGMA table_info(${k})`).toArray().some(c=>c.name==='t'))this.sql.exec(`ALTER TABLE ${k} ADD COLUMN t REAL`);
    // クリアの倍率を入れる前の記録を、一度だけ直す
    this.sql.exec('CREATE TABLE IF NOT EXISTS done(k TEXT PRIMARY KEY)');
    if(!this.sql.exec("SELECT k FROM done WHERE k='clear15'").toArray().length)ctx.storage.transactionSync(()=>{for(const k of['total','daily'])this.sql.exec(`UPDATE ${k} SET s=CAST(ROUND(s*1.5) AS INTEGER) WHERE c=1`);this.sql.exec("INSERT INTO done VALUES('clear15')")});
    if(!this.sql.exec("SELECT k FROM done WHERE k='kdup1225'").toArray().length)ctx.storage.transactionSync(()=>{katsura.dedupe(this.sql);this.sql.exec("INSERT INTO done VALUES('kdup1225')")})}
  gone(){return katsura.gone(this.sql)}
  limit(ip,max){const now=Date.now();if(this.hits.size>5000)this.hits.clear();const a=(this.hits.get(ip)||[]).filter(t=>now-t<60000);a.push(now);this.hits.set(ip,a);return a.length>max}
  start(ip,stage,b){if(this.limit('s'+ip,150))return{error:'busy'};if(stage==='katsura')return katsura.start(this.sql,b);const now=Date.now(),id=crypto.randomUUID();
    this.sql.exec('DELETE FROM runs WHERE at<?',now-36e5*2);this.sql.exec('INSERT INTO runs VALUES(?,?)',id,now);return{run:id}}
  submit(ip,stage,b){if(this.limit('p'+ip,40))return{error:'busy'};
    const kat=stage==='katsura',now=Date.now(),r=kat||this.sql.exec('SELECT at FROM runs WHERE id=?',String(b.run)).toArray()[0];
    if(!r)return{error:'run'};
    const n=String(b.name??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,10);
    if(!n||NG.test(n))return{error:'name'};
    if(!/^[a-z0-9]{16}$/.test(b.pid))return{error:'pid'};
    if(kat)return katsura.submit(this.sql,b,n,HIDE);
    if(stage==='gomiri'){const j=judge(b.log); // 5ミリ上：t には逃がした数、c には全員逃がしたかを入れる
      if(j.bad)return{error:'check',why:j.bad};
      if(now-r.at<(j.sec+b.log.length*2)*1000-1500)return{error:'check',why:'fast'};
      if(!(j.score>=1)||j.score!==b.score)return{error:'check',why:'score'};
      return this.save(b,n,j.score,j.saved===7?1:0,j.saved,now)}
    if(stage==='ojigi'){const j=ojigi(String(b.run),b.log); // おじぎバトル：t にはもらった名刺の枚数を入れる
      if(j.bad)return{error:'check',why:j.bad};
      if(now-r.at<j.sec*1000-1500)return{error:'check',why:'fast'};
      if(!(j.score>=1)||j.score!==b.score)return{error:'check',why:'score'};
      return this.save(b,n,j.score,0,j.cards,now)}
    if(stage==='makyu'||stage==='makyu-mini'){const j=makyu(String(b.run),b.log,stage==='makyu-mini'?1:0); // 魔球ピン：点は、クリアなら 1000＋残り（0.1％きざみ）、まだなら投数。t には投数を入れる。短い「短夜」は makyu-mini の表
      if(j.bad)return{error:'check',why:j.bad};
      if(now-r.at<j.sec*1000-1500)return{error:'check',why:'fast'};
      if(!(j.score>=1)||j.score!==b.score)return{error:'check',why:'score'};
      return this.save(b,n,j.score,j.clear?1:0,j.n,now)}
    const end=b.end,bad=check(b.log,end,stage);if(bad)return{error:'check',why:bad};
    if(now-r.at<end*1000-1500)return{error:'check',why:'fast'};
    const real=rescore(b.log,end,stage),raw=Math.round(+b.score);
    if(!(raw>=1)||Math.abs(real-raw)>40+raw*.03)return{error:'check',why:'score'};
    const c=end>=89.9&&b.clear===true?1:0;
    return this.save(b,n,c?Math.round(raw*CLEAR):raw,c,Math.min(90,Math.floor(end*10)/10),now)}
  save(b,n,s,c,t,now){const d=day(now);
    this.sql.exec('DELETE FROM runs WHERE id=?',String(b.run)); // 1回の記録で登録できるのは1度だけ
    this.sql.exec('INSERT INTO total(pid,n,s,c,at,t) VALUES(?,?,?,?,?,?) ON CONFLICT(pid) DO UPDATE SET n=excluded.n,s=excluded.s,c=excluded.c,at=excluded.at,t=excluded.t WHERE excluded.s>total.s',b.pid,n,s,c,now,t);
    this.sql.exec('INSERT INTO daily(day,pid,n,s,c,at,t) VALUES(?,?,?,?,?,?,?) ON CONFLICT(day,pid) DO UPDATE SET n=excluded.n,s=excluded.s,c=excluded.c,at=excluded.at,t=excluded.t WHERE excluded.s>daily.s',d,b.pid,n,s,c,now,t);
    this.sql.exec(`DELETE FROM total WHERE pid NOT IN (SELECT pid FROM total ORDER BY s DESC,at LIMIT ${TOP})`);
    this.sql.exec(`DELETE FROM daily WHERE day=? AND pid NOT IN (SELECT pid FROM daily WHERE day=? ORDER BY s DESC,at LIMIT ${TOP})`,d,d);
    this.sql.exec('DELETE FROM daily WHERE day<?',day(now-864e5*7));
    return{ok:true,...this.list(b.pid)}}
  pids(stage){return(stage==='katsura'?this.sql.exec('SELECT pid,MAX(at) at FROM kday GROUP BY pid'):this.sql.exec('SELECT pid,MAX(at) at FROM (SELECT pid,at FROM total UNION ALL SELECT pid,at FROM daily) GROUP BY pid')).toArray()}
  list(pid,stage){if(stage==='katsura')return katsura.list(this.sql,pid,HIDE);
    const f=q=>q.toArray().filter(x=>!HIDE.includes(x.n)&&!HIDE_ONE.some(([n,v])=>n===x.n&&v===x.s)).map(x=>({n:x.n,s:x.s,c:!!x.c,t:x.c?90:x.t??null,me:x.pid===pid}));
    return{total:f(this.sql.exec('SELECT * FROM total ORDER BY s DESC,at')),daily:f(this.sql.exec('SELECT * FROM daily WHERE day=? ORDER BY s DESC,at',day(Date.now())))}}
}
export default{async fetch(q,env,ctx){
  const o=q.headers.get('Origin'),ok=o===ORIGIN||(env.DEV_ORIGIN&&o===env.DEV_ORIGIN),cors=r=>{if(ok){r.headers.set('Access-Control-Allow-Origin',o);r.headers.set('Vary','Origin')}return r};
  if(q.method==='OPTIONS'){const r=cors(new Response(null,{status:204}));r.headers.set('Access-Control-Allow-Methods','POST');r.headers.set('Access-Control-Allow-Headers','Content-Type');r.headers.set('Access-Control-Max-Age','86400');return r}
  const path=new URL(q.url).pathname,stats=()=>env.STATS.get(env.STATS.idFromName('stats')),from=q.headers.get('CF-Connecting-IP')||'x';
  if(q.method==='POST'&&['/count','/stats','/voice','/unvoice'].includes(path)){if(!ok)return json({error:'origin'},403);
    try{const raw=await q.text();if(raw.length>(path==='/voice'?2000:500))throw 0;const b=JSON.parse(raw);if(!b||typeof b!=='object')throw 0;
      if(path==='/voice'){const r=await stats().say(from,b);return cors(json(r,r.error==='busy'?429:r.error?400:200))} // 意見箱
      if(path==='/count'){const r=/bot|crawl|spider|lighthouse/i.test(q.headers.get('User-Agent')||'')?{ok:true}:await stats().count(from,b);return cors(json(r,r.error==='busy'?429:r.error?400:200))}
      if(await sha(String(b.key))!==VIEW)return cors(json({error:'key'},403));
      if(path==='/unvoice'){if(!Number.isInteger(b.id))throw 0;return cors(json(await stats().unsay(b.id)))}
      const old=await Promise.all(Object.keys(BOARDS).filter(k=>!k.startsWith('test-')).map(async k=>(await env.BOARD.get(env.BOARD.idFromName(k)).pids(BOARDS[k])).map(x=>[k.split('-')[0],x.pid,x.at])));
      return cors(json(await stats().view(old.flat(),await env.BOARD.get(env.BOARD.idFromName('katsura')).gone())))}
    catch(e){return cors(json({error:'bad'},400))}}
  const m=path.match(/^\/([a-z-]+)\/(start|submit|list)$/),stage=m&&Object.hasOwn(BOARDS,m[1])?BOARDS[m[1]]:null;
  if(!stage||q.method!=='POST')return cors(json({error:'not found'},404));
  if(!ok)return json({error:'origin'},403);
  try{const raw=await q.text();if(raw.length>150000)return cors(json({error:'size'},413));const b=raw?JSON.parse(raw):{};if(!b||typeof b!=='object')throw 0;
    const s=env.BOARD.get(env.BOARD.idFromName(m[1])),ip=from;
    const r=m[2]==='start'?await s.start(ip,stage,b):m[2]==='list'?await s.list(String(b.pid||''),stage):await s.submit(ip,stage,b);
    if(m[2]==='submit'&&r.ok&&!m[1].startsWith('test-'))ctx.waitUntil(stats().player(m[1].split('-')[0],String(b.pid),Date.now()).catch(()=>{})); // 登録した人の数
    return cors(json(r,r.error==='busy'?429:r.error?400:200))}
  catch(e){return cors(json({error:'bad'},400))}}};
