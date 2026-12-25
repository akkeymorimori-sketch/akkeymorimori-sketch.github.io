// 生徒と先生：同じ型をまとめて描き、頭の向きと笑いのふるえは頂点の計算で動かす
import * as T from '../lib/three.module.min.js';
import{bin,tex}from'./chara.js';
export const crowdU={look:{value:new T.Vector3(0,2,0)},amt:{value:0},laugh:{value:0},tm:{value:0}};
const VS=`attribute float hw;attribute vec4 rnd;uniform vec3 look,neck;uniform float amt,laugh,tm;
mat3 headR(){vec3 o=(instanceMatrix*vec4(neck,1.)).xyz;vec3 d=normalize(transpose(mat3(instanceMatrix))*(look-o));float k=amt*(.72+.28*rnd.x);
 float yw=clamp(atan(d.x,d.z),-1.1,1.1)*k,pt=clamp(asin(clamp(d.y,-1.,1.)),-.5,.95)*k*.85-(1.-amt)*.06*rnd.y+laugh*(.10+.13*sin(rnd.z*40.)+.022*sin(tm*(19.+rnd.x*7.)+rnd.y*20.))*step(.25,rnd.w);
 yw+=.05*sin(tm*.5+rnd.y*30.);float cy=cos(yw),sy=sin(yw),cx=cos(-pt),sx=sin(-pt);return mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);}
`;
export function crowdMat(map,neck,skin=true){
  const m=new T.MeshStandardMaterial({map,roughness:.72,alphaTest:.42,side:T.DoubleSide,bumpMap:map,bumpScale:.4});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,crowdU,{neck:{value:neck}});
    s.vertexShader=VS+s.vertexShader.replace('#include <beginnormal_vertex>','mat3 hR=headR();vec3 objectNormal=mix(normal,hR*normal,hw);').replace('#include <begin_vertex>','vec3 transformed=mix(position,neck+hR*(position-neck),hw);float bw=smoothstep(.75,1.45,position.y);transformed.y+=bw*laugh*step(.25,rnd.w)*(.006*sin(tm*(19.+rnd.x*7.)+rnd.y*20.)-.012);transformed.z+=bw*laugh*step(.25,rnd.w)*.03*rnd.y;transformed.x+=bw*.012*sin(tm*(.5+rnd.x*.4)+rnd.y*20.);');
  };m.customProgramCacheKey=()=>'crowd';return m;
}
export async function crowd(dir,names){
  const out={};await Promise.all(names.map(async n=>{const[{h,a},map]=await Promise.all([bin(dir+n+'.bin'),tex(dir+n+'.webp')]);map.anisotropy=4;
    const mat=crowdMat(map,new T.Vector3(...h.neck)),geo=[0,1].map(l=>{const g=new T.BufferGeometry(),p=a[l+'.pos'],f=new Float32Array(p.length);p.forEach((v,i)=>f[i]=v/1e4);
      g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',new T.BufferAttribute(a[l+'.nor'],3,true));g.setAttribute('uv',new T.BufferAttribute(a[l+'.uv'],2,true));g.setAttribute('hw',new T.BufferAttribute(a[l+'.h'],1,true));g.setIndex(new T.BufferAttribute(a[l+'.idx'],1));return g;});
    out[n]={mat,geo,h};}));return out;
}
// 並べる場所：[型, 細かさ, x, y, z, 向き, 大きさ, 乱数4つ]
export function place(kit,list,parent){
  const by={};for(const l of list)(by[l[0]+l[1]]??=[]).push(l);const M=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),ms=[];
  for(const L of Object.values(by)){const k=kit[L[0][0]],g=k.geo[L[0][1]].clone(),r=new Float32Array(L.length*4),m=new T.InstancedMesh(g,k.mat,L.length);
    L.forEach((l,i)=>{M.compose(new T.Vector3(l[2],l[3],l[4]),q.setFromAxisAngle(Y,l[5]),new T.Vector3(l[6],l[6],l[6]));m.setMatrixAt(i,M);r.set(l[7],i*4);});
    g.setAttribute('rnd',new T.InstancedBufferAttribute(r,4));m.frustumCulled=false;parent.add(m);ms.push(m);}
  return ms;
}
