// カツラ：毛を1本ずつ帯にして、髪特有の輪っか状のつやを付ける
import * as T from '../lib/three.module.min.js';
import{bin}from'./chara.js';
export const hairU={sway:{value:new T.Vector3()},time:{value:0}};
export function hairMat(col,spec=1){
  const m=new T.MeshPhysicalMaterial({color:col,roughness:.42,side:T.DoubleSide,specularIntensity:.5});
  m.onBeforeCompile=s=>{
    s.uniforms.sway=hairU.sway;s.uniforms.tm=hairU.time;
    s.vertexShader='attribute vec3 tang;attribute vec2 st;varying vec3 vT;varying vec2 vSt;uniform vec3 sway;uniform float tm;\n'+s.vertexShader
      .replace('#include <begin_vertex>','vec3 transformed=position;float fw=st.x*st.x;transformed+=fw*(sway*.03+.0012*vec3(sin(tm*3.+st.y*40.),0.,cos(tm*2.3+st.y*60.))*min(1.,length(sway)*4.));vT=normalize(normalMatrix*tang);vSt=st;');
    s.fragmentShader='varying vec3 vT;varying vec2 vSt;\n'+s.fragmentShader
      .replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment
        .replace('reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );',
          `vec3 hT=normalize(vT+geometryNormal*(vSt.y-.5)*.22),hH=normalize(directLight.direction+geometryViewDir);float tA=dot(hT,hH),sA=sqrt(max(0.,1.-tA*tA)),tB=dot(normalize(hT+geometryNormal*.16),hH),sB=sqrt(max(0.,1.-tB*tB));float wr=saturate(dot(geometryNormal,directLight.direction)*.75+.25);
          reflectedLight.directSpecular+=wr*directLight.color*(${(.05*spec).toFixed(3)}*pow(sA,130.)*vec3(1.,.97,.92)+${(.06*spec).toFixed(3)}*pow(sB,34.)*(material.diffuseColor*3.+.06));`)
        .replace('reflectedLight.indirectSpecular += radiance * singleScattering;','float hz=abs(dot(normalize(vT),reflect(-geometryViewDir,geometryNormal)));reflectedLight.indirectSpecular += radiance * singleScattering*(1.6-1.3*hz);'))
      .replace('#include <color_fragment>','diffuseColor.rgb*=(.55+.75*vSt.y)*mix(.35,1.1,smoothstep(0.,.5,vSt.x));')
      .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;');
  };m.customProgramCacheKey=()=>'hair'+spec;return m;
}
export async function loadWig(url){
  const{h,a}=await bin(url),{K,n}=h,W=.00105,nv=n*K*2,pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),tan=new Float32Array(nv*3),st=new Float32Array(nv*2),idx=new Uint32Array(n*(K-1)*6);
  const p=new T.Vector3(),q=new T.Vector3(),t=new T.Vector3(),N=new T.Vector3(),s=new T.Vector3(),at=(v,i)=>v.fromArray(a.p,i*3).multiplyScalar(1e-5);let o=0;
  for(let i=0;i<n;i++)for(let k=0;k<K;k++){
    const c=i*K+k;at(p,c);at(q,i*K+Math.min(K-1,k+1));at(t,i*K+Math.max(0,k-1));t.subVectors(q,t).normalize();N.fromArray(a.n,c*3).normalize();s.crossVectors(t,N).normalize();
    const u=k/(K-1),w=W*(.75+a.r[i]/400)*(u<.8?1:Math.max(.12,1-(u-.8)*4.4));
    for(let e=0;e<2;e++){const v=(c*2+e)*3,g=e?1:-1;pos[v]=p.x+s.x*w*g;pos[v+1]=p.y+s.y*w*g;pos[v+2]=p.z+s.z*w*g;const b=g*.45;nor[v]=N.x+s.x*b;nor[v+1]=N.y+s.y*b;nor[v+2]=N.z+s.z*b;tan[v]=t.x;tan[v+1]=t.y;tan[v+2]=t.z;st[(c*2+e)*2]=u;st[(c*2+e)*2+1]=a.r[i]/255;}
    if(k<K-1){const v=c*2;idx.set([v,v+1,v+2,v+1,v+3,v+2],o);o+=6;}
  }
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('tang',new T.BufferAttribute(tan,3));G.setAttribute('st',new T.BufferAttribute(st,2));G.setIndex(new T.BufferAttribute(idx,1));
  const cp=new Float32Array(a.cp.length);a.cp.forEach((v,i)=>cp[i]=v*1e-5);
  const C=new T.BufferGeometry();C.setAttribute('position',new T.BufferAttribute(cp,3));C.setAttribute('normal',new T.BufferAttribute(new Float32Array(a.cn).map(v=>v/127),3));C.setIndex(new T.BufferAttribute(a.ci,1));
  const uv=new Float32Array(cp.length/3*2);for(let i=0;i<uv.length/2;i++){uv[i*2]=Math.atan2(cp[i*3],cp[i*3+2]+.02)*9;uv[i*2+1]=cp[i*3+1]*110;}C.setAttribute('uv',new T.BufferAttribute(uv,2));
  const rim=[...a.rim].map(i=>new T.Vector3().fromArray(cp,i*3)),curve=new T.CatmullRomCurve3(rim.filter((_,i)=>i%2==0),true),R=new T.TubeGeometry(curve,220,.0011,5,true);
  // 裏側のネット
  const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.fillStyle='#8f7355';x.fillRect(0,0,64,64);x.strokeStyle='#d8bd98';x.lineWidth=7;for(const f of[-32,0,32,64]){x.beginPath();x.moveTo(f,0);x.lineTo(f+64,64);x.moveTo(f+64,0);x.lineTo(f,64);x.stroke();}
  const net=new T.CanvasTexture(cv);net.wrapS=net.wrapT=T.RepeatWrapping;net.repeat.set(1.6,.42);net.colorSpace=T.SRGBColorSpace;net.anisotropy=8;
  return{h,make(col=0x1b1310,spec=1,tone=0x0d0908){
    const g=new T.Group(),H=new T.Mesh(G,hairMat(col,spec));H.castShadow=true;H.receiveShadow=true;H.frustumCulled=false;
    const o1=new T.Mesh(C,new T.MeshStandardMaterial({color:tone,roughness:.9,side:T.FrontSide})),i1=new T.Mesh(C,new T.MeshStandardMaterial({map:net,roughness:.85,side:T.BackSide,bumpMap:net,bumpScale:.8})),r1=new T.Mesh(R,new T.MeshStandardMaterial({color:0xb99873,roughness:.8}));
    o1.castShadow=true;g.add(H,o1,i1,r1);g.userData={hair:H,rim:r1};return g;}};
}
