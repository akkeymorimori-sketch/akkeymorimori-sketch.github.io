// 人物データ（.bin）の読み込みと、肌・布・髪の質感
import * as T from '../lib/three.module.min.js';
const TY={f4:Float32Array,i2:Int16Array,u2:Uint16Array,u1:Uint8Array,u4:Uint32Array,i1:Int8Array};
export async function bin(url){
  const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
  const a={};for(const[k,t,o,c]of h.arrays)a[k]=new TY[t](b,4+n+o,c);return{h,a};
}
const L=new T.TextureLoader();
export const tex=(u,srgb=true)=>new Promise((ok,ng)=>L.load(u,t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;ok(t);},undefined,()=>ng(Error(u))));
// 肌：影の境目に赤みを足し、光が中で散る感じを出す
export function skinMat(map,o={}){
  const m=new T.MeshPhysicalMaterial({map,roughness:.5,bumpMap:map,bumpScale:.7,specularIntensity:.75,...o});
  m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;','vec3 wr=vec3(.42,.16,.09);vec3 irradiance=clamp((vec3(dot(geometryNormal,directLight.direction))+wr)/(1.+wr),0.,1.)*directLight.color;').replace('reflectedLight.directSpecular += irradiance * BRDF_GGX','reflectedLight.directSpecular += smoothstep(0.,.25,dot(geometryNormal,geometryViewDir))*irradiance * BRDF_GGX').replace('reflectedLight.indirectSpecular += radiance * singleScattering;','reflectedLight.indirectSpecular += smoothstep(-.02,.22,dot(geometryNormal,geometryViewDir))*radiance * singleScattering;'));
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(nonPerturbedNormal,normal,smoothstep(.12,.4,dot(nonPerturbedNormal,normalize(vViewPosition)))));');if(!s.fragmentShader.includes('vec3 wr='))console.warn('肌の光の置き換えに失敗');
  };m.customProgramCacheKey=()=>'skin';return m;
}
export const clothMat=(map,o={})=>new T.MeshPhysicalMaterial({map,roughness:.82,bumpMap:map,bumpScale:.6,sheen:.35,sheenRoughness:.6,sheenColor:0x8a90a0,side:T.DoubleSide,...o});
export async function character(dir,name){
  const {h,a}=await bin(dir+name+'.bin'),g=new T.Group(),bones={},list0=[],list=h.bones.map(([n,p,x,y,z])=>{const b=new T.Bone();b.name=n;b.userData.rest=new T.Vector3(x,y,z);b.position.set(x,y,z);if(p>=0){b.position.sub(list0[p].userData.rest);list0[p].add(b);}list0.push(b);bones[n]=b;return b;});
  g.add(list[0]);g.updateMatrixWorld(true);const sk=new T.Skeleton(list),meshes={};
  const tx=Object.fromEntries(await Promise.all([...new Set(h.parts.map(p=>p.tex).filter(Boolean))].map(async t=>[t,await tex(dir+t+'.webp')])));
  h.parts.forEach((p,k)=>{
    const G=new T.BufferGeometry(),A=(n,c,nz)=>new T.BufferAttribute(a[k+'.'+n],c,nz);
    G.setAttribute('position',A('pos',3));G.setAttribute('normal',A('nor',3,true));G.setAttribute('uv',A('uv',2));G.setAttribute('skinIndex',A('ji',4));G.setAttribute('skinWeight',A('jw',4,true));G.setIndex(A('idx',1));
    if(p.morphs.length){G.morphTargetsRelative=true;const nv=G.attributes.position.count;G.morphAttributes.position=p.morphs.map(m=>{const f=new Float32Array(nv*3),i=a[`${k}.m.${m}.i`],d=a[`${k}.m.${m}.d`];i.forEach((v,j)=>{for(let c=0;c<3;c++)f[v*3+c]=d[j*3+c]/1e5;});return new T.BufferAttribute(f,3);});}
    const map=tx[p.tex];let m;
    if(p.kind=='skin')m=skinMat(map);
    else if(p.kind=='outfit')m=clothMat(map);else if(p.kind=='shoes')m=new T.MeshPhysicalMaterial({map,roughness:.35});
    else if(p.kind=='eyes')m=new T.MeshPhysicalMaterial({map,roughness:.08,clearcoat:1,clearcoatRoughness:.03,alphaTest:.5});
    else if(p.kind=='eyebrows'||p.kind=='eyelashes')m=new T.MeshStandardMaterial({map,transparent:true,roughness:.8,depthWrite:false,side:T.DoubleSide});
    else m=new T.MeshPhysicalMaterial({map,roughness:.3,color:p.kind=='teeth'?0xfff2dc:0xc08080,side:T.DoubleSide,alphaTest:p.kind=='teeth'?.5:0});
    const M=new T.SkinnedMesh(G,m);M.name=p.name;M.bind(sk,new T.Matrix4());M.frustumCulled=false;M.castShadow=p.kind=='skin'||p.kind=='outfit';M.receiveShadow=true;
    if(p.morphs.length){M.morphTargetInfluences=p.morphs.map(()=>0);M.morphTargetDictionary=Object.fromEntries(p.morphs.map((n,i)=>[n,i]));}
    g.add(M);meshes[p.kind]=M;
  });
  const face=(n,v)=>{for(const m of Object.values(meshes)){const i=m.morphTargetDictionary?.[n];if(i!==undefined)m.morphTargetInfluences[i]=v;}};
  return{group:g,bones,meshes,face,skeleton:sk};
}
