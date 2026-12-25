// 屋根を突き抜けたときの外の景色：空、街並み、校庭
import * as T from '../lib/three.module.min.js';
export function outside(){
  const g=new T.Group(),sky=new T.Mesh(new T.SphereGeometry(700,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}void main(){float y=max(d.y,0.);vec3 c=mix(vec3(.78,.88,.98),vec3(.17,.40,.82),pow(y,.55));vec2 q=d.xz/(y+.12)*1.3;float k=smoothstep(.50,.78,fb(q))*smoothstep(.02,.2,y);c=mix(c,vec3(1.05,1.04,1.02),k*.9);float s=max(0.,dot(d,normalize(vec3(-.6,.55,-.5))));c+=vec3(1.,.9,.7)*(pow(s,900.)*6.+pow(s,14.)*.22);gl_FragColor=vec4(c*1.25,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));g.add(sky);
  const N=1024,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');let sd=9;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,m=v=>N/2+v*N/400;
  x.fillStyle='#7f8a63';x.fillRect(0,0,N,N);for(let i=0;i<260;i++){x.fillStyle=['#86915f','#6f7f52','#9a9a74','#75875a'][R()*4|0];x.fillRect(R()*N,R()*N,20+R()*60,14+R()*50);}
  x.fillStyle='#8d8f90';for(let i=-4;i<=4;i++){x.fillRect(0,m(i*44-20)-6,N,11);x.fillRect(m(i*48+26)-5,0,10,N);}
  x.fillStyle='#c6a97c';x.fillRect(m(-62),m(-8),m(-16)-m(-62),m(62)-m(-8));x.strokeStyle='#f3efe4';x.lineWidth=1.6;for(const q of[0,3,6]){x.beginPath();x.ellipse(m(-39),m(27),(17-q)*2.56,(28-q)*2.56,0,0,7);x.stroke();}x.fillStyle='#b9b6ad';x.fillRect(m(-15),m(-14),m(40)-m(-15),m(48)-m(-14));
  for(let i=0;i<14000;i++){x.fillStyle=R()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';x.fillRect(R()*N,R()*N,2,2);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const fog=mt=>{mt.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\nfloat fz=1.-exp(-pow(vViewZ/330.,1.6));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.78,.88,.98),fz);').replace('void main() {','varying float vViewZ;\nvoid main() {');s.vertexShader='varying float vViewZ;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvViewZ=-mvPosition.z;');};return mt;};
  const gr=new T.Mesh(new T.PlaneGeometry(400,400).rotateX(-Math.PI/2),fog(new T.MeshBasicMaterial({map:t,color:0xffffff})));gr.position.y=-.4;g.add(gr);const far=new T.Mesh(new T.PlaneGeometry(1400,1400).rotateX(-Math.PI/2),fog(new T.MeshBasicMaterial({color:0x7a8a62})));far.position.y=-.9;g.add(far);
  // 家と校舎。面の向きで明るさを変えて日なたと日かげを付ける
  const shade=G=>{const n=G.attributes.normal,q=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){const v=.50+.52*Math.max(0,n.getX(i)*-.55+n.getY(i)*.72+n.getZ(i)*-.35);q[i*3]=v*1.04;q[i*3+1]=v;q[i*3+2]=v*.97+.03;}G.setAttribute('color',new T.BufferAttribute(q,3));return G;};
  const bx=shade(new T.BoxGeometry(1,1,1).translate(0,.5,0).toNonIndexed()),rf=new T.BufferGeometry();{const a=[-.56,0,.56],b=[.56,0,.56],c2=[.56,0,-.56],d=[-.56,0,-.56],e=[-.56,1,0],f=[.56,1,0];rf.setAttribute('position',new T.Float32BufferAttribute([a,b,f,a,f,e,c2,d,e,c2,e,f,b,c2,f,d,a,e].flat(),3));rf.computeVertexNormals();shade(rf);}
  const HN=420,wl=new T.InstancedMesh(bx,fog(new T.MeshBasicMaterial({vertexColors:true})),HN+3),rr=new T.InstancedMesh(rf,fog(new T.MeshBasicMaterial({vertexColors:true})),HN),o=new T.Object3D(),C=new T.Color();let k=0;
  while(k<HN){const X=(R()-.5)*390,Z=(R()-.5)*390;if(X>-68&&X<48&&Z>-20&&Z<68)continue;const a=8+R()*5,b=7+R()*4,h=R()<.12?9+R()*9:3+R()*3.2;o.rotation.y=R()<.5?0:Math.PI/2;o.position.set(X,-.5,Z);o.scale.set(a,h,b);o.updateMatrix();wl.setMatrixAt(k,o.matrix);wl.setColorAt(k,C.set(['#e9e2d2','#d9d2c4','#f1ede4','#cbbfa9','#dcd9d6'][R()*5|0]));o.position.y=h-.5;o.scale.set(a,h>8?.3:1.6+R(),b);o.updateMatrix();rr.setMatrixAt(k,o.matrix);rr.setColorAt(k,C.set(['#4b5560','#7a3f30','#39424a','#5b6a72','#6a5a4a'][R()*5|0]));k++;}
  o.rotation.y=0;for(const[X,Z,a,h,b]of[[31,22,11,8.4,50],[0,47,34,8.4,11],[0,14.2,23.4,8.6,32.6]]){o.position.set(X,-.5,Z);o.scale.set(a,h,b);o.updateMatrix();wl.setMatrixAt(k,o.matrix);wl.setColorAt(k,C.set(k==HN+2?'#d8d2c2':'#e8e3d6'));k++;}
  wl.count=HN+2;
  // 校舎の窓と屋上の設備
  const wn=new T.InstancedMesh(bx,new T.MeshBasicMaterial({vertexColors:true}),260);let q=0;const put=(X,Y,Z,a,h,b,c)=>{o.position.set(X,Y,Z);o.scale.set(a,h,b);o.updateMatrix();wn.setMatrixAt(q,o.matrix);wn.setColorAt(q++,C.set(c));};
  for(let f=0;f<3;f++){for(let i=0;i<20;i++)put(25.45,f*2.7+.9,-1+i*2.4,.12,1.5,1.9,'#5f7f98');for(let i=0;i<13;i++)put(-15.6+i*2.55,f*2.7+.9,41.45,1.9,1.5,.12,'#4f6c84');}
  for(const[X,Z,a,b]of[[31,22,11.4,50.4],[0,47,34.4,11.4]]){put(X-a/2,7.9,Z,.25,.9,b,'#f2eee4');put(X+a/2,7.9,Z,.25,.9,b,'#f2eee4');put(X,7.9,Z-b/2,a,.9,.25,'#f2eee4');put(X,7.9,Z+b/2,a,.9,.25,'#f2eee4');}
  put(31,7.9,8,5,2.8,4,'#ded8ca');put(30,7.9,34,2.2,2.4,2.2,'#7fa6bb');put(-9,7.9,47,4,2.8,4.4,'#ded8ca');for(let i=0;i<7;i++)put(33.4,7.9,14+i*2.1,1.1,1,1.5,'#b9bcbc');wn.count=q;wn.frustumCulled=false;g.add(wn);
  // 木
  const tr=new T.InstancedMesh(shade(new T.IcosahedronGeometry(1,2)),fog(new T.MeshBasicMaterial({vertexColors:true})),420);for(let i=0;i<420;i++){let X,Z;if(i<120){X=i<70?-64+R()*2:-60+R()*44;Z=i<70?-10+i*1.05:64+R()*2;}else do{X=(R()-.5)*380;Z=(R()-.5)*380;}while(X>-66&&X<44&&Z>-18&&Z<66);const a=1.6+R()*1.7;o.position.set(X,a*.9,Z);o.scale.set(a,a*1.25,a);o.updateMatrix();tr.setMatrixAt(i,o.matrix);tr.setColorAt(i,C.setHSL(.25+R()*.07,.32,.24+R()*.12));}tr.frustumCulled=false;g.add(tr);wl.frustumCulled=rr.frustumCulled=false;g.add(wl,rr);
  return{group:g,update(c){sky.position.copy(c.position);}};
}
