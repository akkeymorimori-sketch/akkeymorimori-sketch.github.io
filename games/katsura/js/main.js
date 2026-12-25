import * as T from '../lib/three.module.min.js';
import{world}from'./world.js';import{crowd,place,crowdU}from'./crowd.js';import{principal}from'./principal.js';import{loadWig,hairU}from'./wig.js';
import{LIST,make}from'./items.js';import{create,step,fmt,DT,R,dayOf,dayName,daySeed,cm,TRIES}from'./logic.js';import*as snd from'./audio.js';import{outside}from'./outside.js';import*as rank from'./rank.js';
const $=i=>document.getElementById(i),V=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t,pick=a=>a[Math.random()*a.length|0];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(pointer:coarse)').matches;
const store={get(k,d){try{const v=localStorage.getItem('katsura.'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('katsura.'+k,JSON.stringify(v));}catch(e){}}};
let best=+store.get('best',0)||0,found=new Set([].concat(store.get('found',[])).filter(x=>LIST.some(l=>l[0]==x)));

// 今日の校長の記録（日付が変わったら空から）
let day=store.get('day',null);const left=()=>Math.max(0,TRIES-dayRec(today()).n),today=()=>dayOf(rank.now()),dayRec=d=>day&&day.d==d&&isFinite(day.best)&&isFinite(day.n)?day:(day={d,best:0,n:0});

// ───── せりふ。どれも、うっかり今の状況を言い当てている
const TALK=[['えー、みなさん、おはようございます。','えー、今日は、大切なお話が、三つあります。','頭の片すみに、置いておいてください。','えー、人は、見た目では、ありません。','隠しごとは、いつか必ず、明らかになります。','目標は、高ければ高いほど、よろしい。','えー、先生にも、若い頃が、ありました。','上には、上が、あります。','身だしなみの乱れは、心の乱れです。','えー、大事なのは、中身です。','失って、初めて気づくものが、あります。','常に、上を、目指しましょう。'],
 ['…えー、みなさん、よく顔が上がっていますね。','たいへん、よい姿勢です。','…みなさん、今日は、目が輝いています。','えー、先生の話が、心に響いていますか。'],
 ['…今日は、なんだか、涼しいですね。','…えー、どこか、風が入っていますか。','…頭が、さえてきました。','…なにか、軽くなった気がします。'],
 ['……みなさん、どこを、見ていますか。','……上に、なにか、ありますか。','……えー、……？'],['…………ん？','…………おや？']];
const GRADE=[[1,'そよ風級'],[2,'背伸び級'],[3.05,'脚立級'],[4.5,'バスケットゴール級'],[6.5,'二階席級'],[9.8,'天井級'],[13,'屋上級'],[99,'大空級']],grade=m=>GRADE.find(g=>m<g[0])[1];

// ───── 画面の準備
const el=$('gl'),r=new T.WebGLRenderer({canvas:el,antialias:true,powerPreference:'high-performance'});r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=1.3;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.autoClear=false;
const s=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.05,900),face=new T.PerspectiveCamera(17,1,.1,60);let pr=Math.min(devicePixelRatio||1,phone?1.75:2),W=1,H=1;
function size(){W=innerWidth;H=innerHeight;r.setPixelRatio(pr);r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();}
addEventListener('resize',size);size();
let w,P,wigK,wig,mini,crowds=[],out,line,hookM,key,shaft,item=null,itemId='bald',items={};
const HEAD=V(0,0,0),home=V(0,0,0);  // 頭のてっぺん（いま／休めの位置）
async function load(){
  let n=0;const N=5,bar=p=>p.then(x=>{n++;$('lb').style.width=n/N*100+'%';return x;});
  const kitP=bar(crowd('a/',['m0','m1','m2','m3','f0','f1','f2','f3','t0','t1'].map(x=>'s_'+x)));
  let kit;[w,P,wigK,mini,kit]=await Promise.all([bar(world('a/')),bar(principal('a/')),bar(loadWig('a/wig.bin')),bar(principal('a/')),kitP]);
  s.add(w.group);out=outside();s.add(out.group);out.group.visible=false;
  // 部屋そのものを映り込みと環境光に使う
  s.background=new T.Color(.55,.75,1.05);const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(s,0,.1,100,{size:256,position:V(0,3.2,9)}).texture;pm.dispose();
  const list=w.h.crowd.map(c=>phone&&c[1]==0?[c[0],1,...c.slice(2)]:c);crowds=place(kit,list,s);
  P.group.position.y=1;s.add(P.group);P.update(.016,{});P.group.updateMatrixWorld(true);
  wig=wigK.make();s.add(wig);
  key=new T.SpotLight(0xffefd6,330,0,.17,.75,2);key.position.set(.7,13.2,1.5);key.target.position.set(0,1.4,.2);key.castShadow=true;key.shadow.mapSize.set(phone?1024:2048,phone?1024:2048);key.shadow.camera.near=2;key.shadow.camera.far=16;key.shadow.normalBias=.014;key.shadow.bias=-.0005;s.add(key,key.target);
  const fill=new T.DirectionalLight(0xdfeaff,.75);fill.position.set(-8,6,9);s.add(fill);
  // 天窓からの光の筋
  const G=new T.CylinderGeometry(.9,1.75,11.2,40,1,true),sh=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'varying vec3 n,v;varying vec2 u;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;varying vec2 u;uniform float t;void main(){float e=pow(abs(dot(n,v)),2.2);float k=.86+.14*sin(u.x*60.+t*.3)*sin(u.x*23.-t*.2);gl_FragColor=vec4(vec3(1.,.93,.8)*e*k*.075*smoothstep(0.,.35,u.y)*smoothstep(1.,.9,u.y),1.);}'});
  shaft=new T.Mesh(G,sh);shaft.position.set(.25,6.6,.5);shaft.rotation.set(.055,0,-.05);s.add(shaft);
  line=new T.Mesh(new T.CylinderGeometry(.0016,.0016,1,5,1,true).translate(0,.5,0),new T.MeshStandardMaterial({color:0xeef6ff,emissive:0x8899aa,emissiveIntensity:.6,roughness:.2}));line.frustumCulled=false;s.add(line);
  const hc=new T.CatmullRomCurve3([[0,.052,0],[0,.02,0],[.001,.006,0],[.008,-.004,0],[.016,.002,0],[.016,.013,0]].map(a=>V(...a)));hookM=new T.Group();hookM.add(new T.Mesh(new T.TubeGeometry(hc,24,.0014,8),new T.MeshStandardMaterial({color:0xdde2e6,metalness:1,roughness:.18})),new T.Mesh(new T.SphereGeometry(.0055,16,12),new T.MeshStandardMaterial({color:0x777a80,metalness:.8,roughness:.4})));hookM.children[1].position.y=.056;hookM.scale.setScalar(1.5);s.add(hookM);
  // 小さい校長
  mini.group.scale.setScalar(.115);mini.group.traverse(o=>{if(o.isMesh)o.castShadow=false;});const mw=wigK.make();mini.head.add(mw);mw.position.fromArray(wigK.h.origin).sub(mini.head.userData.rest);items.mini=new T.Group();items.mini.add(mini.group);mini.group.position.y=-.004;
  for(const[id]of LIST)if(id!='mini')items[id]=make(id,wigK);
  top(home);HEAD.copy(home);warm();title();requestAnimationFrame(frame);
}
// 遊んでいる途中で引っかからないよう、まだ映っていない物も先に全部1回描いておく
function warm(){
  const L=Object.values(items),keep=[];L.forEach((g,i)=>{s.add(g);g.position.set((i-4)*.3,2.6,-.4);g.scale.setScalar(1);});
  s.traverse(o=>{keep.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false;});
  cam.position.set(-1.2,2.8,2.6);cam.lookAt(0,2.4,0);r.setViewport(0,0,64,64);r.clear();r.render(s,cam);
  for(const[o,v,f]of keep){o.visible=v;o.frustumCulled=f;}L.forEach(g=>g.removeFromParent());
  for(const[id]of LIST){setItem(id);item.scale.setScalar(1);item.visible=true;r.clear();r.render(s,cam);}  // 影の描き方は置き場所で変わるので、本番と同じ形でも描く
  r.setViewport(0,0,W,H);
}
const hw=V(0,0,0),top=o=>{o.fromArray(wigK.h.origin).sub(P.head.userData.rest);P.head.localToWorld(o);return o;};
function setItem(id){for(const g of Object.values(items))g.removeFromParent();itemId=id;item=items[id];P.head.add(item);item.position.fromArray(wigK.h.origin).sub(P.head.userData.rest);item.scale.setScalar(.001);}

// ───── 進行
const S={m:'load',t:0,g:null,hold:false,acc:0,talk:0,tl:null,sy:0,syOn:0,open:0,laugh:0,gig:0,lv:0,look:null,shot:null,shotY:0,want:false,itemS:0,itemV:0,cam:V(0,0,0),at:V(0,0,0),fov:40,drop:null,mode:'day',day:'',shake:0,runs:0,skip:false,mt:0};
const show=(i,on)=>{$(i).hidden=!on;};
function sub(t,big){$('sub').textContent=t||'';$('sub').classList.toggle('big',!!big);}
function say(lv){const l=TALK[Math.min(lv,4)];let t=pick(l);if(t==S.last)t=l[(l.indexOf(t)+1)%l.length];S.last=t;S.tl={t,i:0,d:0,rest:.9+Math.random()*.7};sub(t);}
function hush(){S.tl=null;S.open=0;S.syOn=0;snd.syl(false);}
function nextItem(){const un=LIST.map(l=>l[0]).filter(x=>!found.has(x));if(!S.runs&&!found.size)return'mini';return un.length&&Math.random()<.7?pick(un):pick(LIST)[0];}
function title(){S.m='title';S.t=0;S.g=null;S.drop=null;S.laugh=0;hush();sub('');show('title',true);show('end',false);show('hud',false);show('load',false);S.day=today();const k=dayRec(S.day),n=left();$('go').hidden=!n;$('go').textContent=`今日の校長を釣る（あと${n}回）`;$('free').className=n?'plain':'go';$('over').hidden=!!n;$('td').textContent=k.n?`今日 ${k.best?fmt(k.best):'記録なし'}`:'';$('tb').textContent=best?`自己ベスト ${fmt(best)}`:'';$('tf').textContent=found.size?`カツラの下 ${found.size}/${LIST.length} 発見`:'';reset();}
function reset(){P.reset();S.g=create(S.mode=='day'?daySeed(S.day):(Math.random()*2**31)|0);S.look=null;S.mt=0;S.lv=0;S.shot=null;S.want=false;S.itemS=0;S.itemV=0;S.drop=null;S.laugh=0;S.capY=0;setItem(nextItem());}
function begin(mode){if(mode=='day'||mode=='free')S.mode=mode;S.used=false;if(S.mode=='day'&&!left())S.mode='free';S.day=today();snd.start();reset();S.runs++;S.hold=false;S.m='intro';S.t=0;S.dur=S.runs>1?1.0:2.1;show('title',false);show('end',false);show('hud',true);$('hud').className='';$('m').textContent='0cm';$('hint').textContent='押しているあいだ、上がる';$('hint').style.opacity=1;say(0);}
function press(on){if(on&&S.m=='intro'&&S.t>.35){S.t=Math.max(S.t,S.dur-.02);}S.hold=on;$('hud').classList.toggle('dn',on);}
function finish(ok){hush();$('m').textContent=fmt(S.g.peak);S.m=ok?'land':'fail';S.why=ok?null:S.g.why;S.t=0;S.hold=false;$('hud').classList.remove('dn');$('hud').className='over';
  S.dayBest=false;if(S.mode=='day'){const k=dayRec(S.day);S.dayBest=ok&&S.g.peak>k.best;if(S.dayBest){k.best=S.g.peak;const p={run:null,log:[...S.g.log],cm:cm(S.g.peak)};
      S.run?.then(id=>{if(!id)return;p.run=id;if(!k.post||p.cm>=k.post.cm)k.post=p;store.set('day',k);rkUi();});}store.set('day',k);}
  if(ok){snd.plop();S.laugh=.5;found.add(itemId);store.set('found',[...found]);S.rec=S.g.peak;S.isBest=S.rec>best;if(S.isBest){best=S.rec;store.set('best',best);}sub(['…えー、以上です。','…はい。では、本日は、ここまで。'][S.g.rank==2?0:1]);setTimeout(()=>S.m=='land'&&snd.clap(2.6),700);}
  else{S.rec=S.g.peak;found.add(itemId);store.set('found',[...found]);S.shot=null;if(S.g.why=='touch'){sub('…………');snd.thud();S.look={x:-.30,y:.42};}else{sub('');S.drop={v:V(S.g.vx*1.2,-1.1,S.g.vz+.4),p:wig.position.clone(),a:0,rest:0};S.look={x:-.05,y:-.45};}}}
const shotCv=document.createElement('canvas');shotCv.width=900;shotCv.height=900;
function grab(){  // いま描いた画面から、正方形に写真を切り取る
  const c=shotCv.getContext('2d'),k=el.width,h=el.height,q=Math.min(k,h),x=(k-q)/2,y=k>h?0:Math.max(0,(h-q)*.36);c.drawImage(el,x,y,q,q,0,0,900,900);S.shot=true;}

// ───── 1コマ
let last=0,slow=0,cnt=0,lower=0;
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000||.016);last=now;if(document.hidden)return;tick(dt);
  // 重い端末では画質を下げる
  if(S.m=='play'||S.m=='title'){slow+=dt;if(++cnt==50){const a=slow/50;if(a>.030)lower=Math.max(lower,a>.040?2:1);slow=cnt=0;}}
  if(lower&&(S.m=='title'||S.m=='intro'||S.m=='end')){if(pr>1){pr=Math.max(1,pr-.25*lower);size();}else if(lower>1)for(const c of crowds)if(c.count>14)c.count=Math.ceil(c.count*.7);lower=0;}
}
function tick(dt,draw=true){
  if(S.m=='title'&&S.day!=today())title();S.t+=dt;const g=S.g;crowdU.tm.value+=dt;hairU.time.value+=dt;shaft.material.uniforms.t.value+=dt;
  if(S.m=='intro'&&S.t>=S.dur){S.m='play';S.t=0;snd.hook();}
  if(S.m=='play'){S.acc+=dt;while(S.acc>=DT){S.acc-=DT;step(g,S.hold);for(const e of g.ev){
      if(e=='lift'){if(S.mode=='day'&&!S.used){S.used=true;const k=dayRec(S.day);k.n++;store.set('day',k);S.run=rank.start(S.day);}  // 浮いた時点で1回。途中で閉じても戻らない
        snd.pop();$('hint').textContent='離すと、下がる';S.gig=.5;}
      else if(e=='again'){$('hint').textContent='もっと長く押す';}
      else if(e.startsWith('level')){S.lv=+e[5];hush();say(S.lv);if(S.lv==4)$('hud').classList.add('danger');}
      else if(e=='fake'){P.fake(Math.random()<.6?'brow':'mouth');}
      else if(e=='land'){finish(true);}else if(e=='fail')finish(false);}
      if(S.m!='play')break;}
    if(S.m=='play'){if(g.v<0&&g.peak>S.capY+.02&&g.y>.12&&!S.want){S.want=true;S.capY=g.peak;}snd.reel(g.v,dt);$('m').textContent=fmt(Math.max(0,g.state=='air'?g.y:0));$('hint').style.opacity=g.v>0&&g.y>2.2?0:1;if(g.y>.5&&g.v<0)$('hint').textContent=Math.hypot(g.x,g.z)>R.LAND*.9?'揺れが大きい。真上に来たときに':'頭に戻せば、記録になる';}
  }
  // 話す
  if(S.tl&&S.m!='title'){const l=S.tl;S.sy-=dt;if(l.i<l.t.length){if(S.sy<=0){const c=l.t[l.i++],q='、。…？'.includes(c);S.syOn=!q;S.sy=q?(c=='…'?.22:.26):.115;snd.syl(!q,l.i<4?1.12:1);S.open=q?0:.25+Math.random()*.6;}}
    else{S.open=0;S.syOn=0;snd.syl(false);l.rest-=dt;if(l.rest<0&&(S.m=='play'||S.m=='intro'))say(S.lv);}}
  // 生徒の笑い
  const airy=S.m=='play'&&g.state=='air',wantL=S.m=='land'?.75:airy?cl(.25+g.y*.08):0;S.laugh+=(wantL-S.laugh)*(1-Math.exp(-dt*1.6));crowdU.laugh.value=S.m=='fail'?0:S.laugh;if(airy||S.m=='land'){S.gig-=dt;if(S.gig<0){S.gig=.10+.9*Math.random()/(1+S.laugh*3);snd.giggle(S.laugh);}}
  // 校長
  if(S.m=='land'||S.m=='fail')S.mt+=dt;const caught=S.m=='fail'||(S.m=='end'&&S.bad);
  P.update(dt,{back:.42,talk:!!S.tl&&S.tl.i<S.tl.t.length,open:S.open,level:S.m=='play'?S.lv:caught?4:0,hand:S.m=='play'?g.hand:caught&&S.why=='touch'?1:S.m=='land'?Math.max(0,g.hand-S.mt*1.5):0,mode:caught&&(S.mt>.5||S.why=='touch')?'caught':(S.m=='land'&&S.mt>.8)?'bow':'',mt:S.mt,look:caught?(S.mt>1.15?S.look:{x:0,y:0}):null});
  if(S.m=='fail'&&!S.why)S.why=g.why;if(S.m!='fail'&&S.m!='end')S.why=null;
  if(S.m!='title')mini.update(dt,{talk:!!S.tl,open:S.open*.9,level:0,mode:S.m=='land'&&S.mt>1.0?'bow':'',look:null});
  top(HEAD);
  // カツラの位置
  const onHead=g.state=='on'||g.state=='done'||S.m=='title'||S.m=='intro';P.head.getWorldQuaternion(wq);
  if(S.drop){const d=S.drop;if(d.rest<1){d.v.y-=9.8*dt*.7;d.p.addScaledVector(d.v,dt);d.a+=dt*5;const fl=2.045;if(d.p.y<fl&&d.p.z>.3&&d.p.z<.98){d.p.y=fl;d.rest=1;snd.plop();}else if(d.p.y<1.1){d.p.y=1.1;d.rest=1;}d.p.z=mix(d.p.z,.60,1-Math.exp(-dt*7));d.p.x=mix(d.p.x,-.12,1-Math.exp(-dt*4));}wig.position.copy(d.p);wig.quaternion.setFromEuler(e1.set(-.3*Math.min(1,d.a),d.a*.4,.25*Math.min(1,d.a)));wig.quaternion.normalize();}
  else if(onHead){const k=g.state=='done'?1:0;tv.set(g.x*k*.55,-Math.abs(g.off*k)*.10,g.z*k*.55).applyQuaternion(wq);wig.position.copy(HEAD).add(tv);wig.quaternion.copy(wq).multiply(q2.setFromEuler(e1.set(g.z*k*2.6,g.x*k*3.5,-g.x*k*3.4)));}
  else{const k=sm(.45,0,g.y);wig.position.set(mix(home.x,HEAD.x,k)+g.x,mix(home.y,HEAD.y,k)+g.y,mix(home.z,HEAD.z,k)+g.z);const u=sm(0,.5,g.y);wig.quaternion.copy(q2.identity()).slerp(wq,1-u).multiply(q3.setFromEuler(e1.set(g.vz*.55+.05*u,Math.sin(crowdU.tm.value*.7)*.5*u,-g.vx*.55)));}
  hairU.sway.value.lerp(tv.set(-g.vx*1.2,cl(-g.v*.35,-1,.8),-g.vz*1.2).multiplyScalar(airy?1:0),1-Math.exp(-dt*7));
  // 中から出るもの
  if(item){const want=(airy&&g.y>.16)||S.m=='fail'||(S.m=='end'&&S.bad)?1:0;if(item.userData.full){item.scale.setScalar(airy||caught?1:.001);item.visible=airy||caught;}else{S.itemV+=((want-S.itemS)*190-S.itemV*(want?13:24))*dt;S.itemS=Math.max(0,S.itemS+S.itemV*dt);if(!want&&onHead)S.itemS=0;item.visible=S.itemS>.02;const wb=(item.userData.wob||0)*.05*Math.sin(crowdU.tm.value*17)*Math.min(1,Math.abs(S.itemV)*.4+.12);item.scale.set(S.itemS*(1+wb),S.itemS*(1-wb*1.4),S.itemS*(1+wb));}item.userData.tick?.(crowdU.tm.value);}
  // 糸と針
  const lift=S.m=='title'?3:S.m=='intro'?2.2*(1-sm(0,S.dur*.92,S.t)):0;hw.set(.012,.012+lift,.0).applyQuaternion(lift?q2.identity():wig.quaternion).add(wig.position);if(S.m=='land'||S.m=='end'||S.m=='fail')hw.y+=S.m=='end'?9:Math.max(0,S.mt-.25)*5;hookM.position.copy(hw);hookM.position.y-=.004;line.position.copy(hw);line.position.y+=.08;const ey=Math.max(16,hw.y+14);tv.set(home.x,ey,home.z).sub(line.position);line.scale.y=tv.length();line.quaternion.setFromUnitVectors(up,tv.normalize());const show1=S.m!='end';line.visible=hookM.visible=show1;
  camera(dt,g,airy);look(dt,airy);
  if(S.m=='land'&&S.t>3.3)result(true);if(S.m=='fail'&&S.t>3.6)result(false);
  if(draw)render(airy);
}
const wq=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),e1=new T.Euler(),tv=V(0,0,0),up=V(0,1,0),cp=V(0,0,0),ca=V(0,0,0);
function look(dt,airy){const on=S.m=='title'||S.m=='intro'?0:1;crowdU.amt.value+=((airy||S.m=='fail'?1:on*.35)-crowdU.amt.value)*(1-Math.exp(-dt*2.2));tv.copy(S.m=='fail'||S.m=='land'?HEAD:wig.position);crowdU.look.value.lerp(tv,1-Math.exp(-dt*5));}
function camera(dt,g,airy){
  const por=cl((1.15-W/H)/.65),y=airy?g.y:0;let f,sp=4;  // por=1でスマホ縦
  if(S.m=='title'){const a=calm?0:S.t*.10;cp.set(-1.25+.25*Math.sin(a),2.72,mix(2.05,2.6,por)+.12*Math.cos(a));ca.set(mix(-.62,0,por),mix(2.40,2.12,por),0);f=mix(33,40,por);sp=3;}
  else if(S.m=='intro'){cp.set(-1.02,2.98,mix(1.62,2.1,por));ca.set(0,2.62,.02);f=mix(38,44,por);sp=3.2;}
  else if(S.m=='play'||S.m=='land'){
    const k=sm(.35,2.4,y),Y=wig.position.y;  // 低いときは正面、高くなるとカツラの後ろ上から見下ろす
    const hi=sm(9.3,12.5,y),pt=mix(mix(1.20,1.25,por),mix(.70,.80,por),hi),cy=Y+mix(1.0,1.15,hi),cz=mix(-.62,-1.75,hi);ca.set(mix(0,g.x*.5-.05,k),mix(2.6+y*.55,cy-1.5*Math.sin(pt),k)-Math.sin(Math.PI*k)*.08,mix(.02,cz+1.5*Math.cos(pt),k));
    cp.set(mix(-1.02,-.30,k),mix(2.95+y*.45,cy,k),mix(mix(1.55,2.05,por)+y*.9,cz,k));if(k>0&&k<1){const b=Math.sin(Math.PI*k);cp.x-=b*1.25;}
    f=mix(mix(41,47,por),mix(mix(60,72,por),82,hi),k);sp=S.m=='land'?6:7;if(S.m=='land'){cp.set(-.72,2.78,mix(1.5,1.95,por));ca.set(0,2.42,.05);f=mix(36,42,por);sp=3;}}
  else{const b=S.bad||S.m=='fail';if(b&&S.why!='drop'){cp.set(-.42,3.30,mix(.98,1.25,por));ca.set(0,2.50,.06);f=mix(38,46,por);}else if(b){cp.set(-.55,2.95,mix(1.7,2.1,por));ca.set(-.03,2.35,.25);f=mix(38,46,por);}else{cp.set(-.85,2.7,mix(1.7,2.2,por));ca.set(0,2.36,0);f=mix(36,42,por);}sp=5;if(S.m=='fail'&&S.t<dt*1.5){S.cam.copy(cp);S.at.copy(ca);S.fov=f;}}
  if(!S.cam.lengthSq()){S.cam.copy(cp);S.at.copy(ca);S.fov=f;}
  if(S.m=='play'){const d=(y-(S.py||0))*sm(.35,2.4,y);S.cam.y+=d;S.at.y+=d;}S.py=y;const a=1-Math.exp(-dt*sp);S.cam.lerp(cp,a);S.at.lerp(ca,a);S.fov+=(f-S.fov)*a;
  cam.position.copy(S.cam);const t=crowdU.tm.value;if(!calm){cam.position.x+=.006*Math.sin(t*1.1);cam.position.y+=.005*Math.sin(t*1.7);}cam.fov=S.fov;cam.lookAt(S.at);cam.updateProjectionMatrix();
}
function render(airy){
  out.group.visible=cam.position.y>8.6;out.update(cam);
  r.setViewport(0,0,W,H);r.setScissorTest(false);r.clear();r.render(s,cam);
  if(S.want){S.want=false;grab();}if(S.m=='fail'&&!S.shot&&S.t>2.6)grab();
  // 校長の顔の小窓
  const on=airy&&S.g.y>.9;$('pip').classList.toggle('on',on);
  if(on){const b=$('pip').getBoundingClientRect(),z=S.g.hand>.05?1:0;face.position.set(-.35,2.72,2.75);face.lookAt(0,2.50+.03*z,.03);face.aspect=1;face.updateProjectionMatrix();r.setViewport(b.left,H-b.bottom,b.width,b.height);r.setScissor(b.left,H-b.bottom,b.width,b.height);r.setScissorTest(true);
    const v=out.group.visible;out.group.visible=false;crowds.forEach(c=>c.visible=false);line.visible=hookM.visible=wig.visible=shaft.visible=false;const su=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.clear();r.render(s,face);r.shadowMap.autoUpdate=su;crowds.forEach(c=>c.visible=true);line.visible=hookM.visible=wig.visible=shaft.visible=true;out.group.visible=v;r.setScissorTest(false);}
}

// ───── 結果：表彰状
let card=null,shareText='';
async function result(ok){
  S.m='end';S.bad=!ok;S.t=0;sub('');show('hud',false);const h=fmt(S.rec),nm=LIST.find(l=>l[0]==itemId)[1];
  const D=S.mode=='day',k=D?dayRec(S.day):null;
  shareText=(D?`【${dayName(S.day)}】\n`:'')+(ok?`校長のカツラを ${h} 浮かせました（${grade(S.rec)}）\n下から出てきたもの：${nm}`:S.why=='touch'?`校長のカツラを ${h} まで浮かせたところで、校長と目が合いました`:`校長のカツラを ${h} 浮かせて、頭に戻しそこねました`)+(D?`\n${k.n}/${TRIES}回目`:'');
  $('eh').textContent=ok?((D?S.dayBest:S.isBest)?(D?'今日のベスト':'自己ベスト'):'記録成立'):S.why=='touch'?'見つかりました':'戻しそこねました';$('ep').textContent=`カツラの下：${nm}（${found.size}/${LIST.length} 発見）`;const n=left();$('again').textContent=D?(n?`もう一回（あと${n}回）`:'練習する'):'もう一回';$('swap').hidden=!n;$('swap').textContent=D?'練習する':`今日の校長へ（あと${n}回）`;$('eb').textContent=D?(S.dayBest&&n?'':k.best?`今日のベスト ${fmt(k.best)}。`:'今日は記録なし。')+(n?`${k.n}回目の挑戦`:'今日の3回はおしまい。次の校長は0時から'):ok?(S.isBest?'':`自己ベスト ${fmt(best)}`):best?`自己ベスト ${fmt(best)}`:'まだ記録なし';$('copy').textContent=navigator.share?'シェアする':'結果をコピー';
  try{await Promise.race([Promise.all(['800 60px "Shippori Mincho B1"','700 30px "Shippori Mincho B1"'].map(f=>document.fonts.load(f,'表彰状校長頭'))),new Promise(q=>setTimeout(q,900))]);}catch(e){}
  if(S.m!='end')return;rkUi();certificate(ok,h,nm);$('img').alt=shareText;show('end',true);$('again').focus({preventScroll:true});
}
const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d'),d=x.createImageData(200,200);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=11;}x.putImageData(d,0,0);return c;})();
function certificate(ok,h,nm){
  const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d'),F=(w,z)=>`${w} ${z}px "Shippori Mincho B1","Hiragino Mincho ProN","Yu Mincho",serif`;
  x.fillStyle='#1a1312';x.fillRect(0,0,1200,630);if(S.shot)x.drawImage(shotCv,0,0,630,630);
  const X=560,Wd=640;const g=x.createLinearGradient(X,0,1200,630);g.addColorStop(0,'#fbf5e2');g.addColorStop(1,'#efe4c6');x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=30;x.fillStyle=g;x.fillRect(X,0,Wd,630);x.shadowBlur=0;x.fillStyle=x.createPattern(grain,'repeat');x.fillRect(X,0,Wd,630);
  x.strokeStyle='#b08a34';x.lineWidth=7;x.strokeRect(X+24,24,Wd-48,582);x.lineWidth=1.5;x.strokeRect(X+36,36,Wd-72,558);
  for(const[a,b,q]of[[X+36,36,0],[1164,36,1],[1164,594,2],[X+36,594,3]]){x.save();x.translate(a,b);x.rotate(q*Math.PI/2);for(let i=0;i<3;i++){x.beginPath();x.arc(0,0,20+i*11,0,Math.PI/2);x.stroke();}x.restore();}
  const m=X+Wd/2;x.textAlign='center';x.fillStyle='#1d1611';const sp=(t,y,f,k)=>{x.font=f;const z=[...t],ws=z.map(q=>x.measureText(q).width+k);let a=m-(ws.reduce((p,q)=>p+q)-k)/2;x.textAlign='left';z.forEach((q,i)=>{x.fillText(q,a,y);a+=ws[i];});x.textAlign='center';};
  sp(ok?'表彰状':'反省文',132,F(800,70),34);
  x.font=F(800,h.length>5?100:116);x.fillStyle=ok?'#8c1420':'#3a3430';x.fillText(h,m,268);x.fillStyle='#1d1611';x.font=F(700,30);x.fillText(ok?grade(S.rec):'（幻の記録）',m,318);
  x.font=F(700,25);const L=ok?['あなたは 全校朝礼において','校長先生のカツラを だれよりも静かに','高々と浮かせ 元に戻しました',`下から出てきたのは ${nm} でした`]:S.why=='touch'?['わたしは 全校朝礼において','校長先生のカツラを浮かせている最中に','校長先生と 目が合ってしまいました','もうしません たぶん']:['わたしは 全校朝礼において','校長先生のカツラを浮かせましたが','頭に戻しそこねました','いま 演台の上にあります'];L.forEach((t,i)=>x.fillText(t,m,372+i*39));
  x.font=F(700,21);x.textAlign='left';x.fillText('校長のカツラ釣り　'+(S.mode=='day'?dayName(S.day):'練習'),X+72,562);x.save();x.translate(1108,549);x.rotate(-.06);x.strokeStyle=x.fillStyle='rgba(176,24,28,.88)';x.lineWidth=5;x.strokeRect(-34,-34,68,68);x.font=F(800,29);x.textAlign='center';x.fillText(ok?'校長':'反省',0,-2);x.fillText(ok?'之印':'中',0,28);x.restore();
  card=c;$('img').src=c.toDataURL('image/jpeg',.9);
}
async function share(){
  const m=rank.mine(),url=location.hostname.endsWith('github.io')?location.origin+location.pathname:'',t=shareText+(S.mode=='day'&&m&&m.day==S.day?`\nいま${m.count}人中${m.r}位`:'')+'\n#校長のカツラ釣り'+(url?'\n'+url:'');
  if(navigator.share){try{const b=await new Promise(q=>card.toBlob(q,'image/jpeg',.92)),f=new File([b],'katsura.jpg',{type:'image/jpeg'}),d={text:t};if(navigator.canShare?.({files:[f]}))d.files=[f];await navigator.share(d);return;}catch(e){if(e.name=='AbortError')return;}}
  try{await navigator.clipboard.writeText(t);$('copy').textContent='コピーしました';}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();let k=false;try{k=document.execCommand('copy');}catch(_){}a.remove();$('copy').textContent=k?'コピーしました':'コピーできませんでした';}
  setTimeout(()=>$('copy').textContent=navigator.share?'シェアする':'結果をコピー',1800);
}

// 順位表の入口とまわりの表示
function rkUi(){if(!rank.on)return;const p=rank.canPost(),m=rank.mine(),f=rank.first(),mt=m&&m.day==today();
  $('rk2').textContent=p?'順位表に載せる':'順位表';$('rk2').className='rkb '+(p?'':'plain');
  $('rkl').textContent=mt?`いま ${m.count}人中 ${m.r}位`:f?`今日の1位 ${fmt(f.s/100)}（${f.n}）`:'';$('er').textContent=S.mode=='day'&&mt?`今日の順位 ${m.count}人中 ${m.r}位`:'';}

// ───── 操作
const st=$('stage');let pid=null;
st.addEventListener('pointerdown',e=>{if(e.button||pid!==null)return;e.preventDefault();pid=e.pointerId;try{st.setPointerCapture(pid);}catch(_){}snd.resume();if(S.m=='title')return;if(S.m=='play'||S.m=='intro')press(true);});
const upP=e=>{if(e.pointerId!==pid)return;pid=null;press(false);};for(const n of['pointerup','pointercancel','lostpointercapture'])st.addEventListener(n,upP);
for(const n of['contextmenu','selectstart','dragstart'])document.addEventListener(n,e=>{if(e.target.id!='img'&&!e.target.closest?.('input'))e.preventDefault();});document.addEventListener('touchmove',e=>{if(!e.target.closest?.('#end,#rank'))e.preventDefault();},{passive:false});
addEventListener('keydown',e=>{if(rank.isOpen()||e.target.closest?.('input,a'))return;if(e.code!='Space'&&e.code!='Enter'||e.target.closest?.('button'))return;e.preventDefault();if(e.repeat)return;if(S.m=='title'||S.m=='end')begin();else press(true);});addEventListener('keyup',e=>{if(e.code=='Space'||e.code=='Enter')press(false);});
const off=()=>{pid=null;press(false);};addEventListener('blur',off);document.addEventListener('visibilitychange',()=>{off();document.hidden?snd.suspend():snd.resume();});
$('go').onclick=()=>begin('day');$('free').onclick=()=>begin('free');$('again').onclick=()=>begin();$('swap').onclick=()=>begin(S.mode=='day'?'free':'day');$('copy').onclick=share;let mu=!!store.get('mute',false);const ml=()=>{$('mute').textContent=mu?'音を出す':'音を消す';$('mute').setAttribute('aria-pressed',mu);snd.setMute(mu);};$('mute').onclick=()=>{mu=!mu;store.set('mute',mu);ml();};ml();
el.addEventListener('webglcontextlost',e=>{e.preventDefault();$('lt').textContent='画面の描画が止まりました。ページを開き直してください。';show('load',true);});
rank.setup({rec:()=>day&&day.d==today()?day:null,save:()=>store.set('day',day),change:rkUi});
load().catch(e=>{console.error(e);$('lt').textContent='読み込めませんでした。通信を確かめて、開き直してください。';});
if(new URLSearchParams(location.search).has('dev'))window.__k={S,tick,begin,press,cam,r,setItem,get P(){return P;},get wig(){return wig;},size};
