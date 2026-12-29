// 竜を送る画面：リンク、投稿用の絵、送り先のボタン
import{canvas,PAPER,INK,RED}from'./ink.js';
const $=i=>document.getElementById(i),box=$('give');
// リンクの行き先。サイトの外（試作ページ）では、公開後のアドレスを使う
const HOME='https://akkeymorimori-sketch.github.io/games/tensei/',live=/(^|\.)github\.io$|^localhost$/.test(location.hostname),base=live?location.origin+location.pathname:HOME;
const touch=matchMedia('(pointer:coarse)').matches;
let url='',words='',file=null,turn=0,shown='',done=null,peek=null;

// ---- 絵：左に着いた場面、右に縦書きの名前と落款。1080×1200
const FACE='"Yuji Boku","Zen Old Mincho",serif',TURN=/[ー〜～―…（）()「」『』\-–—=<>＜＞]/,HANG=/[、。，．]/,TINY=/[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]/;
const cut=s=>typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter('ja',{granularity:'grapheme'}).segment(s)].map(q=>q.segment):[...s];
// 縦の行に分ける。読点の後ろで折り、それでも長ければ半分にする
function lines(name){const out=[];for(const part of name.match(/[^、]+、?|、/g)||[name]){const g=cut(part);if(g.length<=12)out.push(g);else{const h=Math.ceil(g.length/2);out.push(g.slice(0,h),g.slice(h))}}return out.slice(0,4)}
function column(g,s,x,y,z){for(const q of s){g.save();g.translate(x,y+z/2);if(TURN.test(q))g.rotate(Math.PI/2);if(HANG.test(q))g.translate(z*.6,-z*.6);else if(TINY.test(q))g.translate(z*.1,-z*.08);g.fillText(q,0,0);g.restore();y+=HANG.test(q)?z*.5:z*1.04}}
export async function card(pic,name){await document.fonts?.load(`40px "Yuji Boku"`,name+'点睛').catch(()=>{});const img=await createImageBitmap(pic),k=canvas(1080,1200),g=k.getContext('2d'),ls=lines(name),most=Math.max(...ls.map(s=>s.reduce((a,q)=>a+(HANG.test(q)?.5:1.04),0))),z=Math.min(ls.length>2?64:84,800/most),gap=z*1.24,w=Math.max(250,ls.length*gap+106),pw=1080-w;
  g.fillStyle=PAPER;g.fillRect(0,0,1080,1200);const s=Math.max((pw+60)/img.width,1200/img.height),iw=img.width*s,ih=img.height*s,l=canvas(pw+60,1200),q=l.getContext('2d');q.drawImage(img,(pw+60-iw)/2,(1200-ih)*.3,iw,ih);
  // 絵の右端は、紙ににじませる
  q.globalCompositeOperation='destination-in';const f=q.createLinearGradient(pw-90,0,pw+44,0);f.addColorStop(0,'#000');f.addColorStop(1,'#0000');q.fillStyle=f;q.fillRect(0,0,pw+60,1200);g.drawImage(l,0,0);
  g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.font=`400 ${z}px ${FACE}`;ls.forEach((s,i)=>column(g,s,1080-46-z/2-i*gap,64,z));
  const a=104,X=1080-46-a,Y=1200-56-a;g.save();g.translate(X+a/2,Y+a/2);g.rotate(-.04);g.fillStyle=RED;g.beginPath();g.roundRect(-a/2,-a/2,a,a,9);g.fill();g.fillStyle=PAPER;g.font=`400 46px ${FACE}`;g.fillText('点',0,-22);g.fillText('睛',0,25);g.restore();
  g.strokeStyle=INK;g.lineWidth=6;g.strokeRect(3,3,1074,1194);return new Promise(r=>k.toBlob(r,'image/jpeg',.9))}

// ---- 画面
async function copy(){let ok=false;try{await navigator.clipboard.writeText(url);ok=true}catch(e){const a=$('url');a.focus();a.select();try{ok=document.execCommand('copy')}catch(x){}}$('copy').textContent=ok?'コピーしました':'下の文字を選んでコピー';if(!ok)$('url').hidden=false;const t=turn;setTimeout(()=>{if(t===turn)$('copy').textContent='リンクをコピー'},2200)}
// text は旅の記録から作ったリンクの中身、pic は絵が届く約束
export function open({text,name,pic,closed,look}){const t=++turn;url=base+'#'+text;words=`「${name}」が飛びました。開くと、目を覚まします。`;file=null;done=closed;peek=look;
  $('gname').textContent=name;$('url').value=url;$('url').hidden=true;$('copy').textContent='リンクをコピー';$('card').hidden=true;$('keep').disabled=true;const u=encodeURIComponent;
  $('tox').href=`https://x.com/intent/post?text=${u(words)}&url=${u(url)}`;$('toline').href=`https://line.me/R/share?text=${u(words+'\n'+url)}`;
  $('pass').hidden=!(live&&touch&&navigator.share);$('copy').classList.toggle('go',$('pass').hidden);$('tox').hidden=$('toline').hidden=$('keep').hidden=!live;$('trial').hidden=$('peek').hidden=live;
  box.inert=false;if(!box.open)box.showModal();box.scrollTop=0;
  Promise.resolve(pic).then(p=>p&&card(p,name)).then(b=>{if(!b||t!==turn)return;file=new File([b],'tensei.jpg',{type:'image/jpeg'});if(shown)URL.revokeObjectURL(shown);$('card').src=shown=URL.createObjectURL(b);$('card').alt=name+'の絵';$('card').hidden=false;$('keep').disabled=false;$('keep').textContent=touch&&navigator.canShare?.({files:[file]})?'絵を保存・投稿':'絵を保存'}).catch(()=>{})}
$('copy').onclick=copy;$('url').onfocus=()=>$('url').select();
$('pass').onclick=async()=>{try{await navigator.share({text:words,url})}catch(e){if(e.name!=='AbortError')copy()}};
$('keep').onclick=async()=>{if(!file)return;if(touch&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=shown;a.download='tensei.jpg';a.click()};
$('peek').onclick=()=>{const f=peek;done=null;box.close();f?.()};
$('stay').onclick=()=>box.close();box.addEventListener('close',()=>{turn++;const f=done;done=null;f?.()});
box.addEventListener('click',e=>{if(e.target===box)box.close()});
