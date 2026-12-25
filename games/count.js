// 遊ばれた数を数える。各ゲームの index.html で <script src="../count.js" data-g="フォルダ名" defer></script> と読み込み、
// 遊び始めたところで window.bkPlay?.() を呼ぶ。送るのは「どのゲームか」と「前に開いてから何日か」だけで、個人を見分ける番号は送らない。
{const g=document.currentScript.dataset.g,U=location.hostname==='akkeymorimori-sketch.github.io'?'https://bakage-ranking.akkeymorimori.workers.dev':window.BAKAGE_COUNT||'';
const day=()=>Math.floor((Date.now()+9*36e5)/864e5); // 日本時間の日付を通し番号にしたもの
// 今日もう開いていれば0、初めてなら8、7日以上あいていれば7。記録できない端末では null（人数には入れない）
const gap=k=>{try{const d=day(),p=+localStorage.getItem(k)||0;localStorage.setItem(k,d);if(+localStorage.getItem(k)!==d)return null;return p?Math.min(7,Math.max(0,d-p)):8}catch(e){return null}};
const send=b=>{try{if(!U||localStorage.getItem('bk-me')==='1')return}catch(e){} // 数字のページで「数えない」にした端末は送らない
  fetch(U+'/count',{method:'POST',body:JSON.stringify({g,...b}),keepalive:true}).catch(()=>{})};
window.bkPlay=()=>send({k:'p'});
send({k:'o',v:gap('bk-seen-'+g),a:gap('bk-seen')});}
