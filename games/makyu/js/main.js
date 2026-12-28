import * as T from '../lib/three.module.min.js';
import{Pin,mat,skin}from'./pin.js?v=2';import{principal}from'./principal.js';import*as snd from'./audio.js?v=2';import*as rank from'./rank.js?v=3';
import{Sim,COURSE,DT,PH,FZ,WZ,tenth,start,size as room}from'./logic.js?v=2';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const phone=matchMedia('(pointer:coarse)').matches,r=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
const s=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.05,80);let W,H,HX,HY,CZ,sim=null,mode='load';s.background=new T.Color(0x0e0b0a);s.fog=new T.Fog(0x0e0b0a,13,30);
function size(){W=innerWidth;H=innerHeight;r.setPixelRatio(Math.min(devicePixelRatio||1,phone?1.7:2)*(size.k?size.k():1));r.setSize(W,H,false);const a=W/H;cam.aspect=a;[HX,HY]=room(mode=='play'?sim.w:a<1?0:1);CZ=Math.max((HX+.18)/(Math.tan(25*Math.PI/180)*a),(HY/2+.45)/Math.tan(25*Math.PI/180));cam.updateProjectionMatrix();}addEventListener('resize',size);size();
function paint(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;}
const std=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.5,...o}),box=(p,w,h,d,m,x,y,z)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);p.add(b);return b;};

const QG=new T.PlaneGeometry(1,1);
// ───── 夜の道場。奥に灯りのともった障子、手前に磨いた板の間
function alley(){
  const wood=(cs,seed)=>(x,w,h)=>{for(let i=0;i<9;i++){const X=i*w/9;x.fillStyle=cs[i*seed%cs.length];x.fillRect(X,0,w/9+1,h);for(let k=0;k<34;k++){x.strokeStyle=`rgba(20,8,2,${.05+Math.random()*.13})`;x.lineWidth=.6+Math.random();x.beginPath();const a=X+Math.random()*w/9;x.moveTo(a,0);x.bezierCurveTo(a+rnd(-5,5),h*.3,a+rnd(-5,5),h*.7,a+rnd(-3,3),h);x.stroke();}x.fillStyle='rgba(8,3,1,.75)';x.fillRect(X,0,2,h);}};
  const lane=paint(512,2048,(x,w,h)=>{wood(['#744a2c','#6a4227','#7d5232','#633c23'],7)(x,w,h);x.strokeStyle='rgba(240,214,164,.75)';x.lineWidth=3;for(let i=-3;i<4;i++){const X=256+i*62,Y=940+Math.abs(i)*46;x.beginPath();x.moveTo(X-11,Y);x.lineTo(X,Y+52);x.lineTo(X+11,Y);x.stroke();}});
  const l=new T.Mesh(new T.PlaneGeometry(2.7,18),new T.MeshPhysicalMaterial({map:lane,roughness:.3,clearcoat:.8,clearcoatRoughness:.16}));l.rotation.x=-Math.PI/2;l.position.set(0,0,-5);s.add(l);
  const dark=new T.MeshLambertMaterial({color:0x1d1510}),blk=std(0x0c0908,{roughness:.4});
  for(const e of[-1,1]){const g=new T.Mesh(new T.CylinderGeometry(.2,.2,18,14,1,true,Math.PI/2,Math.PI),std(0x120d0b,{side:T.DoubleSide,roughness:.3}));g.rotation.x=Math.PI/2;g.position.set(e*1.55,.02,-5);s.add(g);box(s,.09,.14,18,std(0x8f1f18,{roughness:.3}),e*1.8,.03,-5);box(s,16,.1,22,dark,e*9.85,-.05,-5);}
  // 障子
  const P=6,PW=1.72,PH2=4.7,sho=paint(2048,932,(x,w,h)=>{const g=x.createRadialGradient(w/2,h*.52,60,w/2,h*.5,w*.6);g.addColorStop(0,'#fff0cd');g.addColorStop(.5,'#f0d5a0');g.addColorStop(1,'#b98a50');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.filter='blur(5px)';x.strokeStyle=x.fillStyle='rgba(74,48,24,.34)';for(const[a,b,d]of[[150,17,24],[300,11,-14],[1660,18,-26],[1830,12,12],[1960,15,-20]]){for(let k=0;k<7;k++){x.lineWidth=b;x.beginPath();x.moveTo(a+d*k/6,h-k*140);x.lineTo(a+d*(k+1)/6,h-k*140-134);x.stroke();}for(let k=0;k<16;k++){const X=a+rnd(-110,110),Y=rnd(20,h*.62),q=rnd(-.5,.5)+(X>a?.7:2.4);x.save();x.translate(X,Y);x.rotate(q);x.beginPath();x.moveTo(-46,0);x.quadraticCurveTo(0,-11,52,0);x.quadraticCurveTo(0,11,-46,0);x.fill();x.restore();}}x.filter='none';
    const pw=w/P;x.fillStyle='#1c110b';for(let i=0;i<P;i++){const X=i*pw;x.fillRect(X,0,13,h);x.fillRect(X+pw-13,0,13,h);x.fillRect(X,0,pw,15);x.fillRect(X,h*.80,pw,h*.2);for(let k=1;k<4;k++)x.fillRect(X+k*pw/4-2,0,4,h*.8);for(let k=1;k<7;k++)x.fillRect(X,k*h*.8/7-2,pw,4);}x.fillStyle='#2a1a10';for(let i=0;i<P;i++)x.fillRect(i*pw+20,h*.83,pw-40,h*.14);});
  const sw=P*PW,shm=new T.MeshBasicMaterial({map:sho,fog:false,color:0xe8e0d4});env.sho=shm;env.pan=[];
  for(let i=0;i<P;i++){const g=new T.PlaneGeometry(PW,PH2),u=g.attributes.uv;for(let k=0;k<4;k++)u.setX(k,(i+u.getX(k))/P);const m=new T.Mesh(g,shm),X=q=>(q-(P-1)/2)*PW;m.userData={x:X(i),to:X(i<3?0:5)};m.position.set(X(i),PH2/2,WZ-(i<3?i:5-i)*.05);s.add(m);env.pan.push(m);}
  const wallT=paint(64,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0e0b0a');g.addColorStop(1,'#2b201a');x.fillStyle=g;x.fillRect(0,0,w,h);}),wm=new T.MeshBasicMaterial({map:wallT,fog:false}),wl=(w,h,x,y)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),wm);m.position.set(x,y,WZ-.02);s.add(m);};
  wl(50,8,0,PH2+4);for(const e of[-1,1]){wl(20,PH2,e*(sw/2+10),PH2/2);box(s,.3,PH2+8,.3,blk,e*(sw/2+.12),PH2/2+4,WZ+.1);}box(s,40,.26,.3,blk,0,PH2+.1,WZ+.1);box(s,40,.09,.2,blk,0,PH2+1.0,WZ+.1);
  // 行灯
  const glow=paint(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,176,84,.55)');g.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}),gm=new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),pa=new T.MeshBasicMaterial({color:0xffdca0,fog:false});
  for(const e of[-1,1])for(const z of[-1.5,-5.5,-9.5]){const x=e*2.55;box(s,.34,.62,.34,pa,x,.47,z);for(const a of[-1,1])for(const b of[-1,1])box(s,.035,.86,.035,blk,x+a*.18,.43,z+b*.18);box(s,.42,.04,.42,blk,x,.8,z);box(s,.42,.04,.42,blk,x,.14,z);box(s,.37,.02,.37,blk,x,.47,z);const q=new T.Mesh(QG,gm);q.rotation.x=-Math.PI/2;q.scale.setScalar(2.6);q.position.set(x,.115,z);s.add(q);}
  const q=new T.Mesh(QG,gm);q.rotation.x=-Math.PI/2;q.scale.set(9,8,1);q.position.set(0,.012,WZ+2);s.add(q);
  env.hemi=new T.HemisphereLight(0xffe6c4,0x2a1710,.75);s.add(env.hemi);const k=new T.DirectionalLight(0xfff0dc,2.5);k.position.set(-2.5,5,6);const b=new T.DirectionalLight(0xffc27a,2.4);b.position.set(2.5,3,-7);s.add(k,b);env.key=k;env.rim=b;env.lamp=pa;env.glow=gm;env.wall=wm;
  const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(s,0,.1,60,{size:128,position:V(0,1.6,-3)}).texture;s.environmentIntensity=.75;pm.dispose();
}
// ───── 夜の移り変わり。投数が進むと、障子の向こうと道場の灯りが変わる
let mini=1,C=COURSE[1],ACTS=C.acts; // mini：1＝短夜（約40秒）、0＝百八投（約3分）
const course=m=>{mini=m;C=COURSE[m];ACTS=C.acts;document.body.classList.toggle('mini',!!m);};
const M0={...ACTS[0]},rcA=new T.Color(ACTS[0].rc),rcB=new T.Color();let env={},stage=0,sky,snowP,pair=[],moonHid=0;
function mood(dt){const a=ACTS[stage],k=1-Math.exp(-dt*(stage?mini?3.2:1.5:3));for(const q of['lamp','key','rim','hemi','env','sho','moon','dawn','snow','two'])M0[q]+=(a[q]-M0[q])*k;const od=a.open-M0.open;M0.open+=cl(od,-dt*(mini?2.4:1.05),dt*(mini?2.4:1.05));rcA.lerp(rcB.set(a.rc),k);
  env.key.intensity=M0.key;env.rim.intensity=M0.rim;env.rim.color.copy(rcA);env.hemi.intensity=M0.hemi;s.environmentIntensity=M0.env;env.sho.color.setRGB(.8*M0.sho,.74*M0.sho,.65*M0.sho);env.lamp.color.setRGB(.05+.95*M0.lamp,.03+.69*M0.lamp,.02+.33*M0.lamp);env.glow.opacity=M0.lamp;env.wall.color.setScalar(.25+.75*Math.max(M0.lamp,M0.dawn));
  const o=sm(0,1,M0.open);env.pan.forEach((p,i)=>{p.position.x=mix(p.userData.x,p.userData.to,o);});sky.visible=M0.open>.001;moonHid=Math.max(0,moonHid-dt);const u=sky.material.uniforms;u.uM.value=M0.moon;u.uH.value+=((moonHid>0?0:1)-u.uH.value)*(1-Math.exp(-dt*(moonHid>0?30:2.5)));u.uD.value=M0.dawn;
  for(const[i,g]of pair.entries()){g.visible=M0.two>.02;const e=(i?1:-1)*2.15*sm(0,1,M0.two);for(const m of g.children)m.position.set(e,0,-.35*M0.two);}
  snowP.visible=M0.snow>.02;if(snowP.visible){snowP.material.opacity=M0.snow*.9;const p=snowP.geometry.attributes.position,A=p.array;for(let i=0;i<A.length;i+=3){A[i+1]-=dt*(.55+(i%7)*.06);A[i]+=dt*Math.sin(clock*.8+i)*.22;if(A[i+1]<0){A[i+1]=5.2;A[i]=rnd(-3.6,3.6);}}p.needsUpdate=true;}
}
function enter(i,quiet){stage=i;const a=ACTS[i];if(quiet)return;const e=$('act');e.textContent=a.name;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');if(a.at==C.goal)snd.joya();else{snd.clap();if(i==1)snd.slide();}}
function outside(){
  sky=new T.Mesh(new T.PlaneGeometry(15,7),new T.ShaderMaterial({fog:false,uniforms:{uM:{value:0},uH:{value:1},uD:{value:0}},vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xy;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`varying vec2 p;uniform float uM,uH,uD;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){float y=clamp((p.y-1.)/4.2,0.,1.);vec3 c=mix(vec3(.13,.17,.29),vec3(.03,.04,.10),y);vec3 e=mix(vec3(.62,.33,.30),vec3(.13,.13,.27),smoothstep(0.,.8,y));vec3 g=mix(vec3(1.,.72,.42),vec3(.93,.52,.42),y);c=mix(c,e,smoothstep(0.,.5,uD));c=mix(c,g,smoothstep(.5,1.,uD));
   vec2 q=floor(p*9.);float st=step(.965,h(q))*smoothstep(.16,.0,length(fract(p*9.)-.5))*(1.-smoothstep(.1,.5,uD));c+=st*.6*uM;
   vec2 mc=vec2(.75,mix(.3,3.55,smoothstep(0.,1.,uM)));float d=length(p-mc);float m=smoothstep(1.17,1.14,d)*uH;vec3 mo=mix(vec3(.98,.93,.76),vec3(.80,.74,.60),smoothstep(.45,.75,n(p*1.7+3.)*.65+n(p*4.)*.35));float mv=min(1.,uM*1.6)*(1.-smoothstep(.55,.95,uD));c+=vec3(.42,.40,.32)*exp(-max(0.,d-1.1)*1.5)*mv*uH*.7;c=mix(c,mo,m*mv);
   float su=smoothstep(.6,1.,uD)*uH;float sd=length(p-vec2(0.,mix(-.6,3.35,smoothstep(.6,1.,uD))));c+=vec3(.5,.22,.08)*exp(-max(0.,sd-1.3)*1.1)*su;c=mix(c,vec3(.86,.10,.08),smoothstep(1.36,1.33,sd)*step(.001,su));
   float r1=1.75+.55*sin(p.x*.62+1.)+.20*sin(p.x*1.9)+.10*n(vec2(p.x*7.,1.)),r2=1.05+.35*sin(p.x*.9+3.)+.22*n(vec2(p.x*9.,4.));c=mix(c,mix(vec3(.05,.065,.12),vec3(.50,.24,.24),smoothstep(.1,1.,uD)),smoothstep(r1+.02,r1-.02,p.y));c=mix(c,mix(vec3(.02,.025,.05),vec3(.20,.09,.10),smoothstep(.1,1.,uD)),smoothstep(r2+.02,r2-.02,p.y));gl_FragColor=vec4(c,1.);}`}));
  sky.position.set(0,3.2,WZ-1.4);sky.visible=false;s.add(sky);
  const g=new T.BufferGeometry(),A=new Float32Array(260*3);for(let i=0;i<A.length;i+=3){A[i]=rnd(-3.6,3.6);A[i+1]=rnd(0,5.2);A[i+2]=rnd(WZ+.5,1);}g.setAttribute('position',new T.BufferAttribute(A,3));
  snowP=new T.Points(g,new T.PointsMaterial({size:.085,transparent:true,depthWrite:false,color:0xf4f7ff,map:paint(32,32,x=>{const q=x.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(.5,'rgba(255,255,255,.8)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,32,32);})}));snowP.frustumCulled=false;snowP.visible=false;s.add(snowP);
  // 分身：同じ骨組みで描くので、三人の動きが完全にそろう
  for(let i=0;i<2;i++){const q=new T.Group();for(const o of Object.values(boss.meshes)){const m=new T.SkinnedMesh(o.geometry,o.material);m.bindMode='detached';m.bind(boss.skeleton,new T.Matrix4());m.frustumCulled=false;m.morphTargetInfluences=o.morphTargetInfluences;m.morphTargetDictionary=o.morphTargetDictionary;q.add(m);}q.visible=false;s.add(q);pair.push(q);}
}
// ───── 達人
let boss,bossT={k:-9,mode:''};const aim0=[V(),V(),V(-1,0,0),.9];
function bossPose(dt){
  const a={look:{x:0,y:.02}};let th=.1;if(bossT.mode=='gun')th=bossT.k*34;else{const k=bossT.k;th=k<0?.1:k<.55?mix(.1,-1.75,sm(0,.5,k)):k<1.4?mix(-1.75,2.3,sm(.55,.85,k)):mix(2.3,.1,sm(1.4,2.2,k));}
  if(bossT.bow){a.mode='bow';a.look=null;}
  aim0[0].set(.22,1.34-Math.cos(th)*.52,Math.sin(th)*.52+.02);aim0[1].set(0,-Math.cos(th),Math.sin(th));a.r=aim0;boss.update(dt,a);
}
// ───── 弾
const BG=new T.SphereGeometry(1,32,24),SG=new T.SphereGeometry(1,14,10),BM=[0x223f86,0xb3261e,0x4f6b3a,0x5b3a78,0xc48a2c,0xd23a22].map(c=>new T.MeshPhysicalMaterial({color:c,roughness:.12,clearcoat:1,clearcoatRoughness:.05})),holeM=new T.MeshBasicMaterial({color:0x050507});
const circT=paint(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,63);g.addColorStop(0,'rgba(255,255,255,.30)');g.addColorStop(.84,'rgba(255,255,255,.42)');g.addColorStop(.90,'rgba(255,255,255,1)');g.addColorStop(.97,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
const BS=1.9;
const sunM=new T.MeshStandardMaterial({color:0xd81c12,emissive:0xff2a10,emissiveIntensity:.55,roughness:.7}),darkM=new T.MeshPhysicalMaterial({color:0x0b0c10,roughness:.16,clearcoat:1,clearcoatRoughness:.06}),moonM=new T.MeshStandardMaterial({color:0xfff0c8,emissive:0xffe7b0,emissiveIntensity:.55,roughness:.8});
function ball(rr,mt){const g=new T.Group(),m=new T.Mesh(BG,mt||pick(BM));m.scale.setScalar(rr);g.add(m);for(const[a,b]of[[-.16,.2],[.16,.2],[0,-.12]]){const h=new T.Mesh(new T.CircleGeometry(.075*rr,14),holeM);h.position.set(a*rr,b*rr,Math.sqrt(1-a*a-b*b)*rr+.002);g.add(h);}return g;}
// 勝負（logic.js）から呼ばれる、画面と音
const MAT={dark:darkM,moon:moonM,sun:sunM};
const on={
  fire(o){if(o.small)return;o.spin=rnd(-1,1)*9;o.g=ball(o.big,MAT[o.mat]);o.g.visible=false;s.add(o.g);},
  drop(o){if(o.g)s.remove(o.g);},
  act:i=>enter(i),boss:o=>Object.assign(bossT,o),hide:q=>{moonHid=q;},
  aim:()=>snd.aim(),shot:k=>snd.shot(k),gun:()=>snd.gun(),shu:k=>snd.shu(k),
  miss(o){if(!o.small)shake=Math.max(shake,.25);},hit
};
// ───── 進行
let t=0,px=0,py=.6,tx=0,ty=.6,vx=0,n=0,acc=0,stop=0,shake=0,clock=0,frag=[],chunks,ci=0,bar,barY,pin,tilt=0;
// 自己ベスト（n：投数、c：クリアした時の残り）。0＝百八投、1＝短夜
const KEY=[['makyu.best','makyu.clear'],['makyu.best2','makyu.clear2']],BEST=KEY.map(([a,b])=>{try{return{n:+localStorage.getItem(a)||0,c:+localStorage.getItem(b)||0};}catch(e){return{n:0,c:0};}});
const keep=(n,c)=>{const b=BEST[mini];b.n=Math.max(b.n,n);b.c=Math.max(b.c,c);try{localStorage.setItem(KEY[mini][0],b.n);if(b.c)localStorage.setItem(KEY[mini][1],b.c);}catch(e){}},bestT=b=>b.c?`残り${pct(b.c)}％`:b.n+'投';
const msg=(h,p)=>{$('h').textContent=h;$('p').textContent=p;$('msg').hidden=!h;$('nav').hidden=mode!='wait';$('msg').style.display=h?'':'none';};
function clean(){if(sim){for(const o of sim.shots)if(o.g)s.remove(o.g);sim.shots=[];}bossT.mode='';bossT.k=-9;}
let runId=null,wait=false,paused=false,cd=0;
function begin(m=mini){
  if(wait)return;if(m!=mini)course(m);snd.start();snd.night(.1);window.bkPlay?.();const id=rank.take(mini); // 回の番号は先にもらってあるので、ふつうは待たない
  if(id){wait=true;id.then(play);}else play(null);
}
function play(id){
  wait=false;runId=id;unpause();sweep();
  clean();end.clear=0;nod=0;bossT.bow=0;n=0;acc=0;stop=0;enter(0,1);
  sim=new Sim(runId||String(Math.random()),{w:W<H?0:1,s:mini,...start(px,py)},on);pin.use(sim.body);mode='play';size();px=sim.px;py=sim.py;tx=sim.tx;ty=sim.ty;tilt=vx=0;t=0;
  msg('');$('end').hidden=true;count();
}
const count=hit=>{const v=pin.left>=1?100:Math.min(99,Math.floor(pin.left*100)),e=$('n');e.innerHTML=`残り<b>${v}</b><i>%</i>`;e.classList.toggle('low',v<(mini?70:45));e.classList.remove('hit');if(hit){void e.offsetWidth;e.classList.add('hit');}};
// 結果発表：新しいピンが立ったら止めて見せる
const NAME={renH:'幾重もの列',renV:'幾重もの列',renX:'幾重もの列',renZ:'幾重もの列',mu:'無音の一投',sun:'初日の出',moon:'落ちてきた月',trio:'三人がかりの球',fan:'三人同時の球',hover:'止まる魔球',one:'ただの球',three:'三つの球',rowH:'横一列の球',rowV:'縦一列の球',cross:'十字の球',lanes:'三列の球',huge:'巨大な球',gun:'ガトリング',ten:'十個の球',ghost:'消える魔球',curve:'曲がる魔球',sweep:'薙ぎ払い',gap:'球の壁',ring:'球の輪'},killer=()=>NAME[sim.by];
let card=null,shareText='';
const kan=v=>{const D='〇一二三四五六七八九',f=(q,u)=>q?(q>1?D[q]:'')+u:'';return v?f(v/100|0,'百')+f((v/10|0)%10,'十')+(v%10?D[v%10]:''):D[0];};
async function result(){
  snd.night(.2,3);  $('n').innerHTML='';  if(end.clear)return cleared();
  const by=end.by,rec=end.rec,N=n,h=sim.hurt.size;$('er').textContent=rec?'自己ベスト更新':'';$('eh').textContent=`記録　${N}投`;$('es').textContent=`とどめ：${by}`;$('eb').textContent=`${mini?'半分欠けると倒れます':`無傷 ${Math.max(0,N-h)}投・被弾 ${h}投`}\n夜明けまで あと${C.goal+1-N}投${!rec||BEST[mini].c?`　自己ベスト ${bestT(BEST[mini])}`:''}`;$('up').hidden=true;
  shareText=`【訃報】ピン儀、${mini?'短夜 ':''}${N}投目の${by}により永眠いたしました\n享年 ${N}投（夜明けまで あと${C.goal+1-N}投）`;copyL();
  try{await Promise.race([Promise.all([400,500].map(w=>document.fonts.load(`${w} 40px "Shippori Mincho"`,'訃報ピン儀　よけておりましたが投目のにより永眠いたしました享年なお後任はすでに立っております煩悩払われ夜明けて魔球〇一二三四五六七八九十百'+by))),new Promise(q=>setTimeout(q,900))]);}catch(e){}
  if(mode!='result')return;notice(N,by);$('img').alt=shareText;rank.offer({mini,id:runId,log:sim.log(),score:sim.score()});$('end').hidden=false;$('end').scrollTop=0;end.at=performance.now();window.bkNext?.();snd.rin();if(!phone)$('again').focus({preventScroll:true});
}
const FONT=q=>Promise.race([Promise.all([400,500].map(w=>document.fonts.load(`${w} 40px "Shippori Mincho"`,q))),new Promise(y=>setTimeout(y,900))]).catch(()=>{});
const wari=v=>{const D='〇一二三四五六七八九';return v>=1000?'無傷':[[v/100|0,'割'],[(v/10|0)%10,'分'],[v%10,'厘']].map(([a,u])=>a?D[a]+u:'').join('');};
async function cleared(){
  const v=end.clear,h=sim.hurt.size;$('er').textContent=end.rec?'夜明け　自己ベスト更新':'夜明け';$('eh').textContent=`残り　${pct(v)}％`;$('es').textContent=`${mini?'短夜　':'百八投　'}無傷 ${C.goal-h}投・被弾 ${h}投`;$('up').hidden=!mini;$('eb').textContent=end.rec?'':`自己ベスト ${bestT(BEST[mini])}`;
  shareText=`【${mini?'仮免許':'免許皆伝'}】ピン殿、${mini?'短夜二十七投':'百八投'}をよけて夜明けを迎えました\n残り ${pct(v)}％${v>=1000?'（無傷）':''}`;copyL();await FONT('仮免許皆伝ピン殿　短二七十百八投をよけ残り割分厘の体で傷ひとつない夜明けを迎えられましたなお後任は不要となり無傷道場之印魔球〇一二三四五六七八九');
  if(mode!='result')return;licence(v);$('img').alt=shareText;rank.offer({mini,id:runId,log:sim.log(),score:sim.score()});$('end').hidden=false;$('end').scrollTop=0;end.at=performance.now();window.bkNext?.();snd.joya();if(!phone)$('again').focus({preventScroll:true});
}
// とどめの瞬間を写真に残す（専用の角度で一枚だけ描く）
const shotCv=document.createElement('canvas');shotCv.width=shotCv.height=630;
const sc2=new T.PerspectiveCamera(41,1,.05,80);
function snap(){const d=px>0?-1:1;sc2.position.set(px+d*.75,1.05+py*.35,4.7);sc2.lookAt(px*.62+d*.12,.75+py*.5,-1);r.setPixelRatio(1);r.setSize(630,630,false);r.render(s,sc2);shotCv.getContext('2d').drawImage(r.domElement,0,0,630,630);size();r.render(s,cam);}
// 縦書きの紙。左に写真、右に文面
function paper(bg,draw){
  const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');x.drawImage(shotCv,0,0);x.fillStyle=bg;x.fillRect(630,0,570,630);x.textAlign='center';x.textBaseline='middle';
  const col=(t,X,Y,z,st=z*1.04,w=500)=>{x.font=`${w} ${z}px "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif`;for(const q of t){x.fillText(q,X,Y+z/2);Y+=st;}return Y;};draw(x,col);x.fillStyle='#17100d';x.textAlign='right';x.font='500 24px "Shippori Mincho",serif';x.fillText('魔球ピン',1140,562);card=c;$('img').src=c.toDataURL('image/jpeg',.9);
}
const notice=(N,by)=>paper('#f6f3ec',(x,col)=>{
  x.strokeStyle='#17100d';x.lineWidth=13;x.strokeRect(654.5,24.5,521,581);x.lineWidth=2;x.strokeRect(670,40,490,550);x.fillStyle='#17100d';
  col('訃報',1096,78,86,122,400);col('ピン儀　よけておりましたが',1000,78,32);col(`${kan(N)}投目の${by}により`,950,78,32);col('永眠いたしました',900,78,32);
  const k=kan(N)+'投',z=Math.min(112,(560-182)/k.length/1.04);col('享年',796,78,40,46);col(k,796,190,z,z*1.04,400);col(N==C.goal?'なお　煩悩が一つ残りました':'なお　後任はすでに立っております',708,78,23,24.5);
});
const licence=v=>paper('#f8efd6',(x,col)=>{
  x.strokeStyle='#b08a34';x.lineWidth=9;x.strokeRect(654.5,24.5,521,581);x.lineWidth=2;x.strokeRect(668,38,494,554);x.fillStyle='#17100d';
  col(mini?'仮免許':'免許皆伝',1090,74,92,mini?130:112,400);col(mini?'ピン殿　短夜をよけきり':'ピン殿　百八投をよけ',996,78,32);col(v>=1000?'傷ひとつない体で':'欠けた体で',946,78,32);col('夜明けを迎えられました',896,78,32);
  const k=wari(v),z=Math.min(112,372/k.length/1.04);if(v<1000)col('残り',790,78,40,46);col(k,790,v<1000?184:150,z,z*1.04,400);col(mini?'なお　本免許は百八投にて':'なお　後任は不要となりました',706,78,23,24.5);
  x.save();x.translate(712,528);x.rotate(-.05);x.strokeStyle=x.fillStyle='rgba(184,28,24,.9)';x.lineWidth=4;x.strokeRect(-32,-32,64,64);x.font='500 27px "Shippori Mincho",serif';for(const[q,a,b]of[['道',14,-14],['場',14,16],['之',-14,-14],['印',-14,16]])x.fillText(q,a,b);x.restore();
});
const copyL=()=>$('copy').textContent=navigator.share?'シェアする':'結果をコピー';
async function share(){
  const t=shareText+'\n#魔球ピン'+(location.hostname.endsWith('github.io')?'\n'+location.origin+location.pathname:'');
  if(navigator.share){try{const b=await new Promise(q=>card.toBlob(q,'image/jpeg',.92)),f=new File([b],'makyu-pin.jpg',{type:'image/jpeg'}),d={text:t};if(navigator.canShare?.({files:[f]}))d.files=[f];await navigator.share(d);return;}catch(e){if(e.name=='AbortError')return;}}
  let k=false;try{await navigator.clipboard.writeText(t);k=true;}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{k=document.execCommand('copy');}catch(_){}a.remove();}
  $('copy').textContent=k?'コピーしました':'コピーできませんでした';setTimeout(copyL,1800);
}
// 題名の間だけ、ピンが下の文字に隠れないよう景色ごと上へずらす。始まったらなめらかに戻す
let up=0,lift=1;
function fit(){
  if(mode!='wait')return;cam.clearViewOffset();cam.position.set(0,HY*.5+1.45,CZ);cam.lookAt(0,HY*.5+(W<H?.25:.12),0);cam.updateMatrixWorld();
  up=cl((1-V(0,0,0).project(cam).y)/2*H+10-$('p').getBoundingClientRect().top,0,H*(W<H?.22:.045));
}
addEventListener('resize',fit);
const sweep=()=>{for(const f of frag)f.l=Math.min(f.l,.001);};
const title=()=>{n=0;stop=0;sweep();mode='wait';$('n').textContent='';clean();size();end.clear=0;nod=0;pin.reset();enter(0,1);$('end').hidden=true;for(const[i,m,t]of[['st',1,'約40秒'],['st0',0,'約3分']])$(i).lastElementChild.textContent=t+(BEST[m].n?`　自己ベスト ${bestT(BEST[m])}`:'');msg('魔球ピン','光った所から逃げろ');fit();},tap=f=>()=>{if(performance.now()-end.at>450)f();};
$('st').onclick=()=>{if(mode=='wait')begin(1);};$('st0').onclick=()=>{if(mode=='wait')begin(0);};$('up').onclick=tap(()=>begin(0));$('again').onclick=tap(()=>begin());$('ttl').onclick=tap(()=>{snd.ui();title();});$('copy').onclick=tap(()=>{snd.ui();share();});
const mutes=document.querySelectorAll('.mute'),mute=()=>mutes.forEach(b=>b.textContent=snd.muted()?'音を出す':'音を消す');mutes.forEach(b=>b.onclick=()=>{snd.mute(!snd.muted());mute();});mute();
// 一時停止：続ける時は三つ数えてから動かす。その間に指を置き直せる
const show=(m,c)=>{$('pause').hidden=!m;$('cd').hidden=!c;document.body.classList.toggle('ps',paused);};
function unpause(){paused=false;cd=0;show(false,false);}
function pause(){
  if(mode!='play'||paused&&!cd)return;paused=true;cd=0;pid=null;snd.quiet();rank.ready(mini);show(true,false); // リトライで待たせないよう、次の回の番号をもらっておく
  pause.at=performance.now();if(!phone)$('go').focus({preventScroll:true});
}
function resume(){if(!paused||cd||wait)return;cd=1.8;show(false,true);tick(0);document.activeElement?.blur?.();}
const ptap=f=>()=>{if(!wait&&performance.now()-pause.at>250)f();}; // 続けて触ってしまった時に押されないように
$('pz').onclick=()=>{snd.ui();pause();};$('go').onclick=ptap(()=>{snd.ui();resume();});$('re').onclick=ptap(()=>begin());$('pttl').onclick=ptap(()=>{snd.ui();unpause();title();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(paused)tick(0);});addEventListener('pagehide',pause);
addEventListener('keydown',e=>{if(e.key!='Escape'&&e.key!='p'&&e.key!='P'||e.repeat||rank.isOpen())return;if(paused&&!cd)resume();else pause();});
addEventListener('resize',()=>{if(paused)tick(0);});
rank.setup(()=>mode=='wait'||mode=='result');
function hit(o,res){
  px=sim.px;py=sim.py;tilt=sim.tilt;const X=o.x,Y=o.y;pin.draw();count(true);
  const k=cl(res.n/2600);if(pin.left<C.dead)snd.fatal();else if(o.small&&res.n<900)snd.tick(px/HX*.45);else snd.crack(Math.max(.35,k),px/HX*.45);stop=Math.max(stop,o.small?.018:.07+.10*k);shake=Math.max(shake,o.small?.3:.5+k);if(k>.45)$('fl').animate([{opacity:.6},{opacity:0}],{duration:140});
  const w=(a,b)=>[px+a*Math.cos(tilt)-b*Math.sin(tilt),py+a*Math.sin(tilt)+b*Math.cos(tilt)],lim=o.small?Math.min(70,10*(o.m||1)):70,st=Math.max(1,Math.ceil(res.lost.length/lim));
  for(let i=0;i<res.lost.length;i+=st){const[a,b,z,out]=res.lost[i],[x,y]=w(a,b),f=frag[ci=(ci+1)%frag.length];f.p.set(x,y,z);f.v.set((x-X)*rnd(2,7)+rnd(-1.6,1.6),(y-Y)*rnd(2,6)+rnd(.4,3.6),rnd(1,7.5));f.s=rnd(.016,.044)*(o.small?.8:1);f.w.set(rnd(-9,9),rnd(-9,9),rnd(-9,9));f.r.set(rnd(0,6),rnd(0,6),0);f.l=1.6;f.c=out?WH:pick(WD);}
  for(const g of res.off){const h=skin(g.h);h.translate(-g.x,-g.y,0);const m=new T.Mesh(h,mat),[x,y]=w(g.x,g.y);m.position.set(x,y,0);m.rotation.z=tilt;s.add(m);const d=Math.sign(x-X||rnd(-1,1));loose.push({m,v:V((x-X)*2.4+d*rnd(.3,1.1),2.4+(y-Y)*2.2,rnd(.6,2.2)),w:V(rnd(2,6),rnd(-2,2),-d*rnd(4,9)),l:2.2});}
  if(sim.over){end.by=killer();end.snap=1;stop=Math.max(stop,.4);end();for(const f of frag)if(f.l>0)f.l=9;for(const o of loose)o.l=9;}
}
const WH=new T.Color(0xf4f1e8),WD=[0xd9a05a,0xc4863e,0xe6b878].map(c=>new T.Color(c));let loose=[];
function end(){end.clear=0;snd.night(.42,2.4);mode='end';t=0;sim.q=[];end.rec=n>BEST[mini].n;keep(n,0);sim.shots=sim.shots.filter(o=>o.t>=-o.fl||(on.drop(o),false));}
const E=new T.Euler(),M=new T.Matrix4(),q0=new T.Quaternion(),S1=V();
function step(dt){
  clock+=dt;t+=dt;
  // ピンの動き
  if(mode=='wait'){tx=cl(tx,-HX,HX);ty=cl(ty,PH/2-.02,HY);const ox=px,k=1-Math.exp(-dt*26);px+=cl((tx-px)*k,-7*dt,7*dt);py+=cl((ty-py)*k,-7*dt,7*dt);vx+=((px-ox)/Math.max(dt,.001)-vx)*(1-Math.exp(-dt*14));tilt+=(cl(-vx*.09,-.5,.5)-tilt)*(1-Math.exp(-dt*16));}
  if(mode!='play'&&sim)sim.drift(dt);
  // 破片
  for(const f of frag)if(f.l>0){f.l-=dt;f.v.y-=9.5*dt;f.p.addScaledVector(f.v,dt);if(f.p.y<f.s&&f.v.y<0){f.p.y=f.s;f.v.y*=-.42;f.v.x*=.7;f.v.z*=.7;f.w.multiplyScalar(.6);}f.r.addScaledVector(f.w,dt);if(mode=='end'&&end.w>0&&f.p.z<bar.position.z+.15&&f.p.y<1)f.p.z=bar.position.z+.15;}
  loose=loose.filter(o=>{o.l-=dt;o.v.y-=9.5*dt;o.m.position.addScaledVector(o.v,dt);if(o.m.position.y<.12&&o.v.y<0){o.m.position.y=.12;o.v.y*=-.4;o.v.x*=.7;o.v.z*=.7;}o.m.rotation.x+=o.w.x*dt;o.m.rotation.z+=o.w.z*dt;if(o.l>0)return true;s.remove(o.m);o.m.geometry.dispose();return false;});
  // 倒れて、バーに片付けられ、次のピンが置かれる
  // 落ちる → 間 → 達人が頭を下げる → バーがゆっくり運び去る → 後任が降りてくる → 達人が頭を上げる → チーン
  if(mode=='end'){if(t<.75){const k=t/.75;if(!end.v)end.v=2.2,end.y=py;end.v-=9.5*dt;end.y=Math.max(.16,end.y+end.v*dt);py=end.y;tilt+=dt*5.2*(px>0?-1:1)*(1-k);}
    if(mini){if(t>.8)quick();return;}
    if(t>1.5)bossT.bow=1;if(t>2.3&&!end.s){end.s=1;snd.lower();}if(t>3.3&&end.s==1){end.s=2;snd.drag();}
    const w=cl((t-3.4)/1.9);end.w=w;bar.visible=t>2.2;bar.position.set(0,mix(4.6,.36,cl((t-2.3)/.8)),mix(-1.7,CZ+.6,w));if(w>0){pin.m.position.z=Math.max(pin.m.position.z,bar.position.z+.35);for(const o of loose)if(o.m.position.z<bar.position.z+.2)o.m.position.z=bar.position.z+.2;}
    if(t>5.7)successor();
  }
  if(mode=='clear')clearStep(dt);
  if(mode=='result'&&end.clear&&nod){nod=Math.min(0,nod+dt*.7);}
  if(mode=='set'){const k=cl(t/1.7);py=ty=mix(HY+1.7,PH/2,k);if(k==1)stand();}
  if(mode=='result'&&end.show&&t>.7)bossT.bow=0;
  if(mode=='result'&&end.show&&t>1.7){end.show=0;result();}
}
// 百八投をよけきった：ピンが床に降り、達人たちと礼を交わす
let nod=0;const pct=v=>(v/10).toFixed(1);
function dawn(){mode='clear';t=0;nod=0;const v=tenth(pin.left);end.clear=v;end.rec=v>BEST[mini].c;end.snap=1;end.x=px;end.y=py;end.s=0;keep(C.goal,v);snd.night(.16,3);}
function clearStep(dt){const k=sm(.3,2,t);px=mix(end.x,0,k);py=mix(end.y,PH/2,k);tilt*=Math.exp(-dt*6);if(t>2&&!end.s){end.s=1;snd.set();$('n').innerHTML=`残り<b>${pct(end.clear)}</b><i>%</i>`;}if(t>2.6&&end.s==1){end.s=2;snd.dawn();}
  if(t>3)bossT.bow=1;nod=-.5*(sm(3.3,4.2,t)-sm(5.6,6.4,t));if(t>5.7){mode='result';t=.65;end.show=1;}}
function successor(){end.v=end.s=end.w=0;pin.reset();clean();bar.visible=false;mode='set';t=0;px=tx=0;tilt=vx=0;}
// 短夜：片付けは省いて、すぐ次へ誘う
function quick(){successor();py=ty=PH/2;mode='result';t=.9;snd.hush();result();}
function stand(){py=ty=PH/2;mode='result';t=0;tilt=0;snd.set();end.show=1;count();}
// 演出の途中で触ったら、後任が立った所まで飛ばす
function hurry(){if(mode=='clear'){if(t>2.8){mode='result';t=1.2;end.show=1;px=0;py=PH/2;}return;}if(mode=='end'&&t>1.2)successor();else if(mode!='set')return;snd.hush();stand();bossT.bow=0;t=.9;}
// 予告と小さい球は、それぞれ一回でまとめて描く
const CAP=360,pose=new T.Object3D();let warn,dots;
function place(){let a=0,b=0;const O=warn.geometry.attributes.aO;
  const lead=mode=='play'?acc:0; // 計算は1/120秒ごと。半端な分は先へ進めて描き、動きをなめらかにする
  if(sim)for(const o of sim.shots){
    if(o.t<0&&a<CAP){const v=sm(-o.see,-o.see+.09,o.t)*(o.flash?1-sm(-o.see+.34,-o.see+.46,o.t):1)*(o.dim?mix(.3,1,sm(-o.see*.8,-o.see*.3,o.t)):1)*(.86+.14*Math.sin(clock*38)*sm(-.3,0,o.t));if(v>0){pose.position.set(o.x,o.y,.02);pose.rotation.set(0,0,0);pose.scale.setScalar(o.big*2.06);pose.updateMatrix();warn.setMatrixAt(a,pose.matrix);O.array[a++]=v;}}
    const f=(o.t+lead)/o.fl+1,w=!!o.hv&&f<=0,S=o.hv||o.from,z=w?mix(o.from.z,o.hv.z,sm(0,.4,o.age)):mix(S.z,0,f),e=Math.min(1,f),on=(f>0||w)&&o.t<2&&z<CZ-1.1-o.big*.6&&!(o.ghost&&f>.22&&f<.86);if(o.g)o.g.visible=on;if(!on)continue;
    const h=sm(0,.4,o.age),X=w?mix(o.from.x,o.hv.x,h):mix(S.x,o.x,e)+Math.sin(Math.PI*e)*o.cv,Y=w?mix(o.from.y,o.hv.y,h)+Math.sin(clock*2+o.hv.x*3)*.03:mix(S.y,o.y,e)+Math.sin(Math.PI*e)*o.ch;
    if(o.g){o.g.position.set(X,Y,z);o.g.rotation.z=o.spin*f;o.g.rotation.x=w?0:(f-1)*14*(f<1?1:.2);if(w)o.g.rotation.z=o.age*.5;}else if(b<CAP){pose.position.set(X,Y,z);pose.rotation.set(0,0,0);pose.scale.setScalar(o.big);pose.updateMatrix();dots.setMatrixAt(b++,pose.matrix);}}
  warn.count=a;dots.count=b;warn.instanceMatrix.needsUpdate=dots.instanceMatrix.needsUpdate=O.needsUpdate=true;
  let c=0;for(const f of frag)if(f.l>0){M.compose(f.p,q0.setFromEuler(E.set(f.r.x,f.r.y,f.r.z)),S1.setScalar(f.s*Math.min(1,f.l*4)));chunks.setMatrixAt(c,M);chunks.setColorAt(c++,f.c);}chunks.count=c;if(c)chunks.instanceMatrix.needsUpdate=chunks.instanceColor.needsUpdate=true;
}
// 遅い端末でだけ、少しずつ画素を減らす
let res=1,slow=0,fr=0;
function pace(ms){if(ms>100)return;slow+=ms;if(++fr<50)return;const a=slow/fr;slow=fr=0;if(a>21&&res>.62){res*=.85;size();}}
function frame(now){requestAnimationFrame(frame);const raw=Math.min(.05,(now-(frame.l||now))/1000);if(!paused)pace(now-(frame.l||now));frame.l=now;
  if($('pz').hidden!=(mode!='play'))$('pz').hidden=mode!='play';
  if(paused){if(!cd)return;cd-=raw;const c='一二三'[Math.max(0,Math.ceil(cd/.6)-1)];if($('cd').textContent!=c)$('cd').textContent=c;if(cd<=0)unpause();return;}
  tick(raw);}
function tick(raw){
  let dt=raw;if(stop>0){stop-=raw;dt=raw*.06;}shake=Math.max(0,shake-raw*3.2);
  if(mode=='play'){acc+=dt;while(acc>=DT&&mode=='play'){acc-=DT;sim.step(tx,ty);({px,py,tilt,n}=sim);step(DT);if(sim.over==2)dawn();}}
  else{const k=Math.max(1,Math.ceil(dt/.009));for(let i=0;i<k;i++)step(dt/k);}
  if(bossT.k>-5&&bossT.mode!='gun')bossT.k+=dt*(bossT.sp||1);if(bossT.mode=='gun')bossT.k+=dt;if(!globalThis.__skip)bossPose(raw);
  mood(raw);place();const g=pin.m,q=mode=='play'?acc/DT:0;g.position.x=px+(q&&sim.dx*q);g.position.y=py+(q&&sim.dy*q)+(mode=='wait'&&!n?Math.sin(clock*2.4)*.03:0);if(mode!='end')g.position.z=0;g.rotation.z=tilt;g.rotation.y=0;g.rotation.x=nod;
  sh.position.set(px,.012,0);const sc=mix(.5,.95,cl(py/HY));sh.scale.set(sc,sc*.55,1);sh.material.opacity=mix(.6,.18,cl(py/HY))*(mode=='end'?0:1);
  lift=mode=='wait'?1:lift*Math.exp(-raw*5);if(up*lift>.5)cam.setViewOffset(W,H,0,up*lift,W,H);else if(cam.view?.enabled)cam.clearViewOffset();
  const j=shake*shake*.09;cam.position.set(px*.10+j*Math.sin(clock*91),HY*.5+1.45+j*Math.sin(clock*77),CZ);cam.lookAt(px*.06,HY*.5+(W<H?.25:.12),0);const sn=end.snap&&(mode=='end'&&t>.02||mode=='clear'&&t>4.5||mode=='result');if(!globalThis.__skip||sn)r.render(s,cam);if(sn){end.snap=0;snap();}
}
let sh;
async function load(){
  alley();boss=await principal('a/');boss.group.position.set(0,0,0);boss.update(.016,{});
  const st=new T.Group();st.add(boss.group);st.scale.setScalar(BS);st.position.set(0,0,FZ);s.add(st);
  outside();pin=new Pin();s.add(pin.m);
  sh=new T.Mesh(QG,new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(20,8,0,.85)');g.addColorStop(1,'rgba(20,8,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);})}));sh.rotation.x=-Math.PI/2;s.add(sh);
  chunks=new T.InstancedMesh(new T.TetrahedronGeometry(1.3),new T.MeshStandardMaterial({roughness:.6,flatShading:true}),240);chunks.frustumCulled=false;for(let i=0;i<240;i++){frag.push({p:V(),v:V(),w:V(),r:V(),s:0,l:0,c:WH});chunks.setColorAt(i,WH);}s.add(chunks);
  bar=new T.Group();box(bar,3.0,.62,.12,std(0xb3261e,{roughness:.3}),0,0,0);box(bar,3.02,.06,.13,std(0xe2b45a,{metalness:.8,roughness:.3}),0,.2,0);for(const q of[-1,1])box(bar,.12,5,.12,std(0xb3261e,{roughness:.3}),q*1.42,2.6,0);bar.visible=false;s.add(bar);
  const wg=QG.clone();wg.setAttribute('aO',new T.InstancedBufferAttribute(new Float32Array(CAP),1));const wmt=new T.MeshBasicMaterial({map:circT,color:0xff4a24,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false});
  wmt.onBeforeCompile=q=>{q.vertexShader='attribute float aO;varying float vO;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=aO;');q.fragmentShader='varying float vO;\n'+q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=vO;');};
  warn=new T.InstancedMesh(wg,wmt,CAP);warn.renderOrder=5;dots=new T.InstancedMesh(SG,BM[5],CAP);for(const m of[warn,dots]){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);s.add(m);}
  size.k=()=>res;{const b=ball(.1);s.add(b);bar.visible=true;sky.visible=snowP.visible=true;for(const g of pair)g.visible=true;r.compile(s,cam);s.remove(b);bar.visible=false;} // 初めて球が出た瞬間に止まらないよう、先に準備する
  title();requestAnimationFrame(frame);
}
// ───── 操作
let pid=null,lx=0,ly=0;const cv=$('gl');
const toWorld=e=>{const v=V((e.clientX/W)*2-1,1-(e.clientY/H)*2,.5).unproject(cam).sub(cam.position);const k=-cam.position.z/v.z;return[cam.position.x+v.x*k,cam.position.y+v.y*k];};
cv.addEventListener('pointerdown',e=>{if(mode!='wait')hurry();pid=e.pointerId;lx=e.clientX;ly=e.clientY;try{cv.setPointerCapture(pid);}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){if(mode=='play'&&!paused)[tx,ty]=toWorld(e);return;}if(e.pointerId!=pid||mode!='play')return;if(paused){lx=e.clientX;ly=e.clientY;return;}const k=2*HX/W*1.55;tx=cl(tx+(e.clientX-lx)*k,-HX,HX);ty=cl(ty-(e.clientY-ly)*k,PH/2,HY);lx=e.clientX;ly=e.clientY;});
cv.addEventListener('pointerup',e=>{if(mode=='wait'&&e.pointerId==pid)begin(1);});
for(const x of['pointerup','pointercancel'])cv.addEventListener(x,e=>{if(e.pointerId==pid)pid=null;});
const key={};addEventListener('keydown',e=>{if(rank.isOpen()||e.target.closest?.('input,button,a'))return;if(e.key.startsWith('Arrow')){key[e.key]=1;e.preventDefault();}else if((e.key==' '||e.key=='Enter')){if(mode=='wait')begin(1);else if(!e.repeat)hurry();}});addEventListener('keyup',e=>key[e.key]=0);setInterval(()=>{const a=(key.ArrowRight?1:0)-(key.ArrowLeft?1:0),b=(key.ArrowUp?1:0)-(key.ArrowDown?1:0);if(!paused&&(a||b)){tx=cl(px+a*.22,-HX,HX);ty=cl(py+b*.22,PH/2,HY);}},16);
addEventListener('contextmenu',e=>{if(e.target.id!='img'&&!e.target.closest?.('input'))e.preventDefault();});
globalThis.__g={tick,begin,info:r.info,get st(){return{mode,t,n,left:pin?.left,px,py};},get shots(){return sim?sim.shots:[];},get sim(){return sim;},get b(){return{HX,HY};},set(x,y){tx=x;ty=y;},jump(k){n=sim.n=k;let i=0;while(ACTS[i+1]&&k+1>=ACTS[i+1].at)i++;sim.stage=i;enter(i,1);},stop(){requestAnimationFrame=()=>0;},pin:()=>pin,mood,scene:s,cam};
load().catch(e=>{console.error(e);$('p').textContent='読み込めませんでした。もう一度開いてください';});
