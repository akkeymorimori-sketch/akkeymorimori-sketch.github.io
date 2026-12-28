// ピンの見た目。体の持ち方と削れ方は logic.js
import * as T from '../lib/three.module.min.js';
import{Body,D0,TOT,PH,NX,NY,NZ,U,OX,OY,OZ}from'./logic.js?v=2';
const id=(i,j,k)=>i+NX*(j+NY*k);const CO=[0,1,NX,NX+1,NX*NY,NX*NY+1,NX*NY+NX,NX*NY+NX+1];
// 面を張る（surface nets）
export function skin(f){
  const pos=[],nor=[],wood=[],idx=[],map=new Int32Array(TOT).fill(-1),c=new Float32Array(8);
  for(let k=0;k<NZ-1;k++)for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const o=i+NX*(j+NY*k);let m=0;for(let q=0;q<8;q++)if(f[o+CO[q]]<0)m|=1<<q;if(m==0||m==255)continue;for(let q=0;q<8;q++)c[q]=f[o+CO[q]];
    let x=0,y=0,z=0,n=0;for(let a=0;a<8;a++)for(let b=1;b<8;b<<=1){const e=a^b;if(e<a||(c[a]<0)==(c[e]<0))continue;const t=c[a]/(c[a]-c[e]);x+=(a&1)+(b==1?t:0);y+=(a>>1&1)+(b==2?t:0);z+=(a>>2)+(b==4?t:0);n++;}
    x/=n;y/=n;z/=n;map[id(i,j,k)]=pos.length/3;pos.push(OX+(i+x)*U,OY+(j+y)*U,OZ+(k+z)*U);
    const g=[c[1]+c[3]+c[5]+c[7]-c[0]-c[2]-c[4]-c[6],c[2]+c[3]+c[6]+c[7]-c[0]-c[1]-c[4]-c[5],c[4]+c[5]+c[6]+c[7]-c[0]-c[1]-c[2]-c[3]],l=Math.hypot(...g)||1;nor.push(g[0]/l,g[1]/l,g[2]/l);
    let d=0;for(let q=0;q<8;q++)d+=D0[id(i+(q&1),j+(q>>1&1),k+(q>>2))];wood.push(d/8<-U*.75?1:0);}
  for(let k=1;k<NZ-1;k++)for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const s=f[id(i,j,k)]<0,Q=(a,b,c,d,r)=>r?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c);
    if(s!=f[id(i+1,j,k)]<0)Q(map[id(i,j-1,k-1)],map[id(i,j,k-1)],map[id(i,j,k)],map[id(i,j-1,k)],s);
    if(s!=f[id(i,j+1,k)]<0)Q(map[id(i-1,j,k-1)],map[id(i-1,j,k)],map[id(i,j,k)],map[id(i,j,k-1)],s);
    if(s!=f[id(i,j,k+1)]<0)Q(map[id(i-1,j-1,k)],map[id(i,j-1,k)],map[id(i,j,k)],map[id(i-1,j,k)],s);}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.Float32BufferAttribute(nor,3));G.setAttribute('wood',new T.Float32BufferAttribute(wood,1));G.setIndex(idx);return G;
}
export const mat=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.22,clearcoat:.8,clearcoatRoughness:.12});
mat.onBeforeCompile=s=>{s.vertexShader='attribute float wood;varying float vW;varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=wood;vO=position;');
  s.fragmentShader='varying float vW;varying vec3 vO;\n'+s.fragmentShader.replace('#include <color_fragment>',`float hh=vO.y/${PH}+.5;float st=step(abs(hh-.715),.016)+step(abs(hh-.775),.016);vec3 pc=mix(vec3(.93,.92,.88),vec3(.72,.02,.03),st);
   float gr=sin(vO.x*150.+sin(vO.y*22.)*1.6)*.5+.5;vec3 wc=mix(vec3(.72,.42,.18),vec3(.90,.64,.34),gr*.7+.15);float ww=smoothstep(.35,.65,vW);diffuseColor.rgb=mix(pc,wc,ww);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,smoothstep(.35,.65,vW));');};
export class Pin{
  constructor(){this.b=new Body();this.m=new T.Mesh(skin(D0),mat);this.fresh=this.m.geometry;}
  set(g){if(this.m.geometry!=this.fresh)this.m.geometry.dispose();this.m.geometry=g;}
  use(b){this.b=b;this.set(this.fresh);}
  reset(){this.b.reset();this.set(this.fresh);}
  draw(){this.set(skin(this.b.f));}
  cut(sd){const r=this.b.cut(sd,true);if(r)this.draw();return r;}   // 確認用
  get left(){return this.b.left;}
}
