// 遊ばれた数を数える。各ゲームの index.html で <script src="../count.js" data-g="フォルダ名" defer></script> と読み込み、
// 遊び始めたところで window.bkPlay?.() を呼ぶ。送るのは「どのゲームか」「前に開いてから何日か」「どこから来たか（Xやインスタなどの区別だけ）」で、個人を見分ける番号は送らない。
{const g=document.currentScript.dataset.g,U=location.hostname==='akkeymorimori-sketch.github.io'?'https://bakage-ranking.akkeymorimori.workers.dev':window.BAKAGE_COUNT||'';
const day=()=>Math.floor((Date.now()+9*36e5)/864e5); // 日本時間の日付を通し番号にしたもの
// 今日もう開いていれば0、初めてなら8、7日以上あいていれば7。記録できない端末では null（人数には入れない）
const gap=k=>{try{const d=day(),p=+localStorage.getItem(k)||0;localStorage.setItem(k,d);if(+localStorage.getItem(k)!==d)return null;return p?Math.min(7,Math.max(0,d-p)):8}catch(e){return null}};
const send=b=>{try{if(!U||localStorage.getItem('bk-me')==='1')return}catch(e){} // 数字のページで「数えない」にした端末は送らない
  fetch(U+'/count',{method:'POST',body:JSON.stringify({g,...b}),keepalive:true}).catch(()=>{})};
// どこから来たか。リンクに ?from=x のような目印があればそれを使い、なければブラウザが伝える前のページで見分ける。前のページのアドレスそのものは送らない
// x：X、ig：インスタ、yt：YouTube、ln：LINE、gg：検索、top：置き場の一覧、next：別のゲーム（「次はこれ」など）、etc：ほかのサイト、no：わからない
const from=()=>{const u=new URL(location.href),f=u.searchParams.get('from');if(f!==null){u.searchParams.delete('from');try{history.replaceState(history.state,'',u)}catch(e){}if(/^(x|ig|yt|ln|gg)$/.test(f))return f}
  let r=null;try{r=new URL(document.referrer)}catch(e){}
  if(r&&r.origin===location.origin){const m=r.pathname.match(/^\/games\/(?:([^/]+)\/)?(?:index\.html)?$/);return m?(m[1]?'next':'top'):'etc'}
  const h=r?r.host:'',is=(...a)=>a.some(d=>h===d||h.endsWith('.'+d)),app=s=>navigator.userAgent.includes(s);
  if(is('t.co','x.com','twitter.com','com.twitter.android')||app('Twitter for'))return'x';if(is('instagram.com','com.instagram.android')||app('Instagram'))return'ig';
  if(is('youtube.com','youtu.be','com.google.android.youtube'))return'yt';if(is('line.me')||app(' Line/'))return'ln';
  if(/(^|\.)(google|bing|yahoo|duckduckgo)\./.test(h)||h==='com.google.android.googlequicksearchbox')return'gg';return r?'etc':'no'};
window.bkPlay=()=>send({k:'p'});
{let s='no';try{s=from()}catch(e){}send({k:'o',v:gap('bk-seen-'+g),a:gap('bk-seen'),s})}}
