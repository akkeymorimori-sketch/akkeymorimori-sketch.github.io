// カツラの下から出てくるもの。原点は頭のてっぺん
import * as T from '../lib/three.module.min.js';
const P=o=>new T.MeshPhysicalMaterial(o),M=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o;};
const lathe=(p,n=48)=>new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),n);
const curve=(p,n=40)=>new T.SplineCurve(p.map(([x,y])=>new T.Vector2(x,y))).getPoints(n);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
function pudding(){
  const g=new T.Group();g.add(M(new T.LatheGeometry(curve([[.001,.0],[.060,.0],[.066,.004],[.060,.030],[.052,.062],[.047,.068],[.001,.069]],50),56),P({color:0xf0b942,roughness:.28,clearcoat:.5,clearcoatRoughness:.2,sheen:.4,sheenColor:0xffd98a})));
  g.add(M(new T.LatheGeometry(curve([[.0535,.056],[.053,.064],[.048,.0705],[.03,.0722],[.001,.0722]],24),56),P({color:0x3d1405,roughness:.08,clearcoat:1})));
  const plate=M(lathe([[.001,-.004],[.05,-.004],[.085,.005],[.088,.008],[.05,.0005],[.001,.0005]]),P({color:0xf4f2ec,roughness:.12,clearcoat:1}));g.add(plate);
  for(let i=0;i<9;i++){const a=i*.7+R()*.4,l=.012+R()*.022,d=M(new T.CapsuleGeometry(.0042,l,4,8),P({color:0x4a1a07,roughness:.08,clearcoat:1}),Math.sin(a)*(.0525+.002),.060-l/2,Math.cos(a)*(.0525+.002));d.rotation.set(Math.cos(a)*-.12,0,Math.sin(a)*.12);g.add(d);}
  const ch=M(new T.SphereGeometry(.011,24,16),P({color:0xb10f1c,roughness:.12,clearcoat:1}),0,.0815,0);g.add(ch);const s=M(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,.09,0),new T.Vector3(.006,.108,.002),new T.Vector3(.018,.122,.004)]),12,.0008,6),P({color:0x5a6a22,roughness:.6}));g.add(s);
  g.userData.wob=1;return g;
}
function tea(){
  const g=new T.Group(),map=cv(512,256,x=>{x.fillStyle='#3f5648';x.fillRect(0,0,512,256);for(let i=0;i<5000;i++){x.fillStyle=`rgba(${R()<.5?'20,30,24':'190,200,170'},${R()*.18})`;x.fillRect(R()*512,R()*256,1.5,1.5);}x.fillStyle='#b98d5c';x.fillRect(0,222,512,34);for(let i=0;i<26;i++){x.fillStyle=`rgba(214,206,170,${.05+R()*.10})`;x.fillRect(0,R()*110,512,1+R()*3);}});
  g.add(M(lathe([[.001,.004],[.026,.004],[.027,0],[.031,0],[.032,.006],[.0365,.016],[.038,.05],[.0385,.092],[.037,.0935],[.0355,.092],[.035,.05],[.030,.014],[.001,.012]],64),P({map,roughness:.32,clearcoat:.5,clearcoatRoughness:.2,side:T.DoubleSide})));
  g.add(M(new T.CircleGeometry(.0354,40).rotateX(-Math.PI/2),P({color:0x7d8f2c,roughness:.04,clearcoat:1}),0,.080,0));
  const sm=cv(64,64,x=>{const q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64);}),S=[];for(let i=0;i<9;i++){const s=new T.Sprite(new T.SpriteMaterial({map:sm,transparent:true,depthWrite:false,opacity:0}));g.add(s);S.push(s);}
  g.userData.tick=t=>S.forEach((s,i)=>{const u=(t*.32+i/9)%1;s.position.set(Math.sin(u*5+i*2)*.012*u,.085+u*.15,Math.cos(u*4+i)*.010*u);s.scale.setScalar(.03+.06*u);s.material.opacity=.34*Math.sin(Math.PI*u);});return g;
}
function mochi(){
  const g=new T.Group(),w=P({color:0xf5f2ea,roughness:.55,sheen:.6,sheenColor:0xffffff,sheenRoughness:.5}),b=(r,h,y)=>{const m=M(new T.LatheGeometry(curve([[.001,0],[r*.72,.0],[r*.98,h*.22],[r,h*.42],[r*.84,h*.78],[r*.4,h*.98],[.001,h]],44),64),w,0,y,0);g.add(m);};
  const wood=P({color:0xd9b98a,roughness:.6});g.add(M(new T.BoxGeometry(.15,.004,.15),wood,0,.030,0),M(new T.CylinderGeometry(.045,.045,.03,8),wood,0,.015,0));for(const[x,z,a,c]of[[.075,0,.15,.003],[-.075,0,.15,.003],[0,.075,.003,.15],[0,-.075,.003,.15]])g.add(M(new T.BoxGeometry(a==.15?.003:.15,.018,c==.15?.003:.15),wood,x,.041,z));
  const sh=new T.Shape();for(const[x,y]of[[-.06,-.06],[.06,-.06],[.06,.06],[-.06,.06]])sh.lineTo(x,y);b(.056,.040,.033);b(.040,.032,.069);
  const mik=M(new T.SphereGeometry(.021,40,28),P({color:0xee7d0c,roughness:.38,clearcoat:.4,clearcoatRoughness:.35,bumpMap:cv(256,128,x=>{x.fillStyle='#888';x.fillRect(0,0,256,128);for(let i=0;i<1600;i++){x.fillStyle=R()<.8?'#555':'#aaa';x.beginPath();x.arc(R()*256,R()*128,.9,0,7);x.fill();}}),bumpScale:.8}),0,.117,0);mik.scale.y=.86;g.add(mik);
  const lf=new T.Shape();lf.moveTo(0,0);lf.quadraticCurveTo(.014,.010,.034,.002);lf.quadraticCurveTo(.014,-.010,0,0);const lm=P({color:0x2c5a20,roughness:.35,side:T.DoubleSide});for(const r of[.3,2.9]){const l=M(new T.ShapeGeometry(lf,10),lm,0,.1355,0);l.rotation.set(-1.35,0,r);g.add(l);}g.add(M(new T.CylinderGeometry(.0018,.0022,.007,6),P({color:0x6a5a2a,roughness:.8}),0,.137,0));return g;
}
function egg(){
  const g=new T.Group(),n=72,r=12,p=[],ix=[];for(let j=0;j<=r;j++)for(let i=0;i<n;i++){const a=i/n*Math.PI*2,u=j/r,q=.070*(1+.13*Math.sin(a*3+.6)+.07*Math.sin(a*5+2)+.03*Math.sin(a*11)),y=.012*Math.pow(1-u**4,.6)*(1-.25*u)-(u*u)*.026+.0012*Math.sin(a*7+u*9)*u;p.push(Math.sin(a)*q*u,y,Math.cos(a)*q*u);}
  for(let j=0;j<r;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;ix.push(a,a+n,b,b,a+n,b+n);}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setIndex(ix);G.computeVertexNormals();
  g.add(M(G,P({color:0xfbf8f0,roughness:.25,clearcoat:.8,clearcoatRoughness:.15,side:T.DoubleSide})));const y=M(new T.SphereGeometry(.027,40,24,0,7,0,Math.PI/2),P({color:0xf59a0a,roughness:.12,clearcoat:1,clearcoatRoughness:.05}),.006,.0085,.004);y.scale.y=.62;g.add(y);g.userData.wob=.6;return g;
}
function bonsai(){
  const g=new T.Group(),pot=P({color:0x2d4a6a,roughness:.22,clearcoat:.8});const b=M(new T.CylinderGeometry(.062,.05,.032,4,1).rotateY(Math.PI/4),pot,0,.020,0);b.scale.z=.72;g.add(b);const r=M(new T.CylinderGeometry(.067,.067,.006,4).rotateY(Math.PI/4),pot,0,.037,0);r.scale.z=.74;g.add(r);
  const so=M(new T.SphereGeometry(.043,24,12,0,7,0,1.5),P({color:0x3d4a1c,roughness:1}),0,.034,0);so.scale.set(1,.28,.7);g.add(so);
  const bk=cv(128,256,x=>{x.fillStyle='#6a4b34';x.fillRect(0,0,128,256);for(let i=0;i<700;i++){x.strokeStyle=R()<.6?'rgba(30,18,10,.5)':'rgba(170,130,95,.35)';x.lineWidth=1+R()*2;const a=R()*128,c=R()*256;x.beginPath();x.moveTo(a,c);x.lineTo(a+R()*8-4,c+10+R()*24);x.stroke();}}),bm=P({map:bk,bumpMap:bk,bumpScale:3,roughness:.95}),V=(...a)=>new T.Vector3(...a);
  const lim=(ps,r0,r1)=>{const c=new T.CatmullRomCurve3(ps),G=new T.TubeGeometry(c,40,1,10),p=G.attributes.position,N=G.attributes.normal;for(let i=0;i<=40;i++)for(let j=0;j<=10;j++){const k=i*11+j,q=c.getPointAt(i/40),rr=(r0+(r1-r0)*(i/40))*(1+.14*Math.sin(j*2.6+i*.5));p.setXYZ(k,q.x+N.getX(k)*rr,q.y+N.getY(k)*rr,q.z+N.getZ(k)*rr);}G.computeVertexNormals();g.add(M(G,bm));};
  lim([V(-.012,.035,0),V(-.026,.066,.004),V(.006,.094,.008),V(.022,.122,-.002),V(.006,.152,-.004)],.0125,.004);lim([V(-.018,.078,.004),V(-.045,.090,.010),V(-.064,.094,.012)],.005,.002);lim([V(.014,.106,.004),V(.040,.112,-.006),V(.058,.116,-.008)],.0045,.002);
  const q=new T.ConeGeometry(.0007,.013,3),N=2600,m=new T.InstancedMesh(q,P({color:0xffffff,roughness:.6}),N),o=new T.Object3D(),C=new T.Color(),pad=[[-.066,.100,.012,.030],[.060,.122,-.008,.028],[.004,.164,-.004,.034],[-.022,.128,.018,.019],[.030,.142,.016,.017]];
  for(let i=0;i<N;i++){const[a,b2,c,s]=pad[i%5==3?3:i%5==4?4:[0,1,2][i%3]],t=R()*6.28,u=Math.sqrt(R()),h=R();o.position.set(a+Math.sin(t)*u*s,b2+(h-.35)*s*.55*(1-u*u*.7),c+Math.cos(t)*u*s*.85);o.rotation.set((R()-.5)*2+Math.cos(t)*u,R()*6,(R()-.5)*2-Math.sin(t)*u);o.scale.setScalar(.7+R()*.7);o.updateMatrix();m.setMatrixAt(i,o.matrix);C.setHSL(.27+R()*.05,.45,.10+.17*h);m.setColorAt(i,C);}m.castShadow=true;g.add(m);return g;
}
export const LIST=[['bald','つるつる'],['mini','小さい校長'],['blond','金髪のカツラ'],['pudding','プリン'],['bonsai','盆栽'],['tea','湯のみ'],['mochi','鏡もち'],['egg','目玉焼き']];
export function make(id,wig){
  if(id=='blond'){const g=new T.Group(),w=wig.make(0xd9a63a,2.2,0x8a6420);w.scale.set(.985,.985,.985);w.position.y=.0;g.add(w);g.userData.full=1;return g;}
  const g={pudding,tea,mochi,egg,bonsai}[id]?.()||new T.Group();g.children.forEach(c=>c.position.y+=id=='egg'?.0:-.004);return g;
}
