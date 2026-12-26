// 結果画面の「次はこれ」。使い方：結果画面に <div id="bknext"></div> を置き、games.js のあとに
// <script src="../next.js" data-g="フォルダ名" defer></script> と読み込む。結果画面を作り直すゲームは、そのたびに window.bkNext?.() を呼ぶ。
// ほかのゲーム2つと、置き場へ戻る「ほかのバカゲーを見る」を出す。まだ開いていないものが先（開いたかどうかは count.js がこの端末に残した印で見る）。題名と画像は games.js から取る。
// カードの色は、置き場所の #bknext に --bk（地の色）を付けて変える
{const me=document.currentScript.dataset.g,ORDER=['gomiri','makyu','ojigi','hayaben','katsura','sandal']; // 先に出したい順。ここにないゲームは、そのあとに続く
const st=document.createElement('style');st.textContent=`#bknext:empty{display:none}#bknext{margin-top:28px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;text-align:left;width:100%;pointer-events:auto}
#bknext .t{grid-column:1/-1;font-size:20px;font-weight:900;line-height:1.3;margin:0;color:inherit}
#bknext a{display:grid;grid-template-columns:136px minmax(0,1fr);gap:14px;align-items:center;background:var(--bk,#ffffff24);color:inherit;text-decoration:none;border-radius:6px;overflow:hidden;min-height:84px;text-shadow:none}
#bknext a.all{display:flex;grid-column:1/-1;justify-self:center;min-height:44px;padding:0 12px;background:none;font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:3px}
#bknext a:hover{filter:brightness(1.12)}#bknext a:focus-visible{outline:3px solid currentColor;outline-offset:3px}
#bknext img{display:block;width:136px;height:100%;min-height:84px;object-fit:cover;object-position:12% 50%}#bknext a span{padding:8px 12px 8px 0}#bknext b{display:block;font-size:16px;font-weight:900;line-height:1.4}
#bknext small{display:block;font-size:14px;font-weight:500;line-height:1.5;opacity:.82;word-break:auto-phrase;text-wrap:balance}`;document.head.prepend(st);
const seen=g=>{try{return localStorage.getItem('bk-seen-'+g)?1:0}catch(e){return 0}},at=g=>(ORDER.indexOf(g.id)+99)%99,el=(t,s)=>{const e=document.createElement(t);if(s)e.textContent=s;return e};
window.bkNext=()=>{const box=document.getElementById('bknext');if(!box)return;
  const a=(window.GAMES||[]).filter(g=>g.id!==me).sort((x,y)=>seen(x.id)-seen(y.id)||at(x)-at(y)).slice(0,2);if(!a.length)return;
  const h=el('p','次はこれ');h.className='t';
  const all=el('a','ほかのバカゲーを見る');all.href='../';all.className='all';
  box.replaceChildren(h,...a.map(g=>{const l=el('a'),i=el('img'),d=el('span');i.loading='lazy';i.alt='';i.src='../'+g.img;l.href=`../${g.id}/`;d.append(el('b',g.title),el('small',g.lead));l.append(i,d);return l}),all)};
window.bkNext()}
