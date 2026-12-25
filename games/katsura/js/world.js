// 体育館：焼き込んだ光＋床や木の映り込み
import * as T from '../lib/three.module.min.js';
import{bin,tex}from'./chara.js';
// 映り込みを部屋の大きさに合わせて補正する（床に窓がちゃんと映る）
const BOX={lo:new T.Vector3(-11,0,-1.6),hi:new T.Vector3(11,10.6,30),c:new T.Vector3(0,3.2,9)};
function boxEnv(m){
  m.onBeforeCompile=s=>{s.uniforms.bLo={value:BOX.lo};s.uniforms.bHi={value:BOX.hi};s.uniforms.bC={value:BOX.c};
    s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 vWp;uniform vec3 bLo,bHi,bC;\n'+s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',T.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );','reflectVec = inverseTransformDirection( reflectVec, viewMatrix );vec3 t1=(bHi-vWp)/reflectVec,t2=(bLo-vWp)/reflectVec,tm=max(t1,t2);reflectVec=normalize(vWp+reflectVec*min(min(tm.x,tm.y),tm.z)-bC);'));
    if(!s.fragmentShader.includes('tm=max(t1'))console.warn('映り込みの補正に失敗');
  };m.customProgramCacheKey=()=>'box';return m;
}
export const LM=6;  // 焼いた光の最大値
export async function world(dir){
  const[{h,a},lm,...tx]=await Promise.all([bin(dir+'gym.bin'),tex(dir+'light.webp'),...['floor','stage','panel','wood','lectern','wall','board','ceil','velvet','drape'].map(n=>tex(dir+'t_'+n+'.webp')),...['banner','crest','clock','motto','back','exit'].map(n=>tex(dir+'sign_'+n+'.webp'))]);
  const[floor,stage,panel,wood,lectern,wall,board,ceil,velvet,drape,...sg]=tx;[floor,stage,panel,wood,lectern,wall,board,ceil,velvet,drape].forEach(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;});floor.anisotropy=stage.anisotropy=16;
  lm.channel=1;lm.anisotropy=4;lm.generateMipmaps=false;lm.minFilter=T.LinearFilter;
  const P=o=>new T.MeshPhysicalMaterial(o),S=o=>new T.MeshStandardMaterial(o);
  const M={floor:boxEnv(P({map:floor,roughness:.30,bumpMap:floor,bumpScale:.12,clearcoat:.55,clearcoatRoughness:.10})),stage:boxEnv(P({map:stage,roughness:.38,bumpMap:stage,bumpScale:.2,clearcoat:.25,clearcoatRoughness:.2})),panel:S({map:panel,roughness:.5,bumpMap:panel,bumpScale:.6}),woodD:S({map:wood,roughness:.42}),wood:S({map:wood,roughness:.5,color:0xd8c0a0}),lectern:P({map:lectern,roughness:.34,clearcoat:.4,clearcoatRoughness:.15}),wall:S({map:wall,roughness:.9,side:T.DoubleSide}),board:S({map:board,roughness:.9,bumpMap:board,bumpScale:1}),ceil:S({map:ceil,roughness:.8}),velvet:P({map:velvet,roughness:.95,sheen:1,sheenColor:0x8c1420,sheenRoughness:.45,side:T.DoubleSide}),back:P({map:velvet,color:0xd8c4c4,roughness:.95,sheen:.8,sheenColor:0x7a1018,sheenRoughness:.5,side:T.DoubleSide}),drape:S({map:drape,roughness:.95,side:T.DoubleSide}),dark:S({color:0x3a3b3d,roughness:.8,side:T.DoubleSide}),door:S({color:0x7c8a80,roughness:.45,metalness:.2}),
    lw:boxEnv(P({color:0xe9e6dc,roughness:.35,clearcoat:.5,clearcoatRoughness:.1})),lr:boxEnv(P({color:0xb02420,roughness:.35,clearcoat:.5,clearcoatRoughness:.1})),ly:boxEnv(P({color:0xd8a624,roughness:.35,clearcoat:.5,clearcoatRoughness:.1})),lg:boxEnv(P({color:0x1f7a4c,roughness:.35,clearcoat:.5,clearcoatRoughness:.1})),
    steelw:S({color:0xb9b9b2,roughness:.55,metalness:.1}),steel:S({color:0x8b9092,roughness:.45,metalness:.5}),alu:S({color:0x9a9da0,roughness:.4,metalness:.6}),black:S({color:0x141416,roughness:.5}),chrome:S({color:0xcfd2d6,roughness:.16,metalness:1}),orange:S({color:0xd2521c,roughness:.5}),net:S({color:0xe8e6e0,roughness:.9}),hoopb:S({color:0xe6e4dc,roughness:.4}),vase:S({color:0xdfe6ea,roughness:.16}),paper:S({color:0xf0ece0,roughness:.9}),roofout:ROOF(),
    sky:new T.MeshBasicMaterial({color:new T.Color(3.4,3.9,4.5)}),lamp:new T.MeshBasicMaterial({color:new T.Color(7,6.4,5.2),side:T.DoubleSide})};
  M.lecternf=M.lectern;['banner','crest','clock','motto','back','exit'].forEach((n,i)=>M['sign_'+n]=n=='exit'?new T.MeshBasicMaterial({map:sg[i],color:new T.Color(1.3,1.3,1.3)}):S({map:sg[i],roughness:.8}));
  const g=new T.Group(),dyn=new Set(['stage','lectern','lecternf','floor','woodD','panel']);
  for(const[m,lit]of h.mats){
    const G=new T.BufferGeometry(),A=(k,n,z)=>new T.BufferAttribute(a[m+'.'+k],n,z);G.setAttribute('position',A('p',3));G.setAttribute('normal',A('n',3,true));G.setAttribute('uv',A('u',2));G.setAttribute('uv1',A('l',2,true));G.setIndex(A('i',1));
    const x=M[m];if(!x){console.warn('材料なし',m);continue;}if(lit&&!x.lightMap){x.lightMap=lm;x.lightMapIntensity=Math.PI*LM;x.envMapIntensity=1;x.userData.lit=1;}
    const o=new T.Mesh(G,x);o.name=m;o.receiveShadow=dyn.has(m);o.castShadow=m=='lectern'||m=='lecternf';o.matrixAutoUpdate=false;g.add(o);
  }
  // 焼いた面は、環境光の拡散ぶんを二重に足さない
  for(const m of Object.values(M))if(m.userData.lit){const f=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );',''));};m.customProgramCacheKey=()=>'lit'+(k.length<9?k:'');}
  return{group:g,h,M};
}

// 屋根は外の光だけで見せる（中の照明が映らないように自前の明るさ）。縦の継ぎ目と汚れつき
function ROOF(){return new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:`varying vec3 p;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float s=abs(fract(p.z/.45)-.5)*.45,w=max(fwidth(p.z),.006),e=1.-smoothstep(.0,.012+w,.225-s),sh=1.-smoothstep(.0,.05+w,.225-s);float d=n(p.xz*vec2(.35,2.2))*.6+n(p.xz*7.)*.4;vec3 c=mix(vec3(.20,.33,.29),vec3(.29,.44,.38),d);c*=1.-.35*sh;c+=e*vec3(.20,.24,.22);c*=.62+p.x*-.022;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});}
