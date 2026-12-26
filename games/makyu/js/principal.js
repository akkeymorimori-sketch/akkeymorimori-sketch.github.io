// 校長の芝居：腕は行き先を決めて肩と肘を逆算、口と眉は表情データで動かす
import * as T from '../lib/three.module.min.js';
import{character}from'./chara.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=cl(x);return x*x*(3-2*x);};
const basis=(e,n)=>{const a=e.clone().normalize(),c=n.clone().addScaledVector(a,-n.dot(a)).normalize(),b=c.clone().cross(a);return new T.Matrix4().makeBasis(a,b,c);};
// 姿勢：[手首の位置, 指先の向き, 手のひらの向き, 指の曲がり]（左手基準。右手はxを反転）
const POSE={desk:[V(.40,1.045,.50),V(-.12,-.10,1),V(0,-1,-.08),.30],head:[V(.150,1.650,.045),V(-.96,.12,.02),V(-.12,-1,0),.36],brow:[V(.150,1.475,.235),V(-.85,.42,-.18),V(-.1,-.25,-1),.30],mouth:[V(.085,1.325,.27),V(-.72,.62,-.25),V(-.25,-.1,-1),1.25],hang:[V(.30,.80,.10),V(0,-1,.12),V(-1,0,0),.4]};
export async function principal(dir,name='principal'){
  const c=await character(dir,name),{bones:B}=c,rest=n=>B[n].userData.rest,arm={};
  for(const[s,q]of[['L',1],['R',-1]]){
    const S=rest('upperarm01.'+s),E=rest('lowerarm01.'+s),Wr=rest('wrist.'+s),u=E.clone().sub(S),l=Wr.clone().sub(E),n0=u.clone().cross(l),f=rest('finger3-1.'+s).clone().sub(Wr),pn=rest('finger2-1.'+s).clone().sub(Wr).cross(rest('finger5-1.'+s).clone().sub(Wr)).multiplyScalar(q);
    const probe=pn.y>0?-1:1;pn.multiplyScalar(probe);  // 休めの形では手のひらは下〜内向き
    arm[s]={q,S,lu:u.length(),ll:l.length(),U:basis(u,n0).invert(),L:basis(l,n0).invert(),H:basis(f,pn).invert(),f,pn,p:{w:V(0,0,0),d:V(0,0,1),n:V(0,-1,0),c:.3}};
    const P=POSE.hang;Object.assign(arm[s].p,{w:P[0].clone(),d:P[1].clone(),n:P[2].clone(),c:P[3]});
  }
  const pq=Q(),wq=Q(),m=new T.Matrix4(),gq=Q(),tmp=V(0,0,0);
  const setW=(b,w)=>{b.parent.getWorldQuaternion(pq);b.quaternion.copy(pq.invert()).multiply(gq.clone().multiply(w));b.updateMatrixWorld(true);};
  function solve(s){
    const a=arm[s],q=a.q,b=B['upperarm01.'+s],mir=v=>V(v.x*q,v.y,v.z);c.group.getWorldQuaternion(gq);
    const S=b.getWorldPosition(V(0,0,0));c.group.worldToLocal(S);const W=mir(a.p.w),d=W.clone().sub(S),D=cl(d.length(),.1,(a.lu+a.ll)*.995);d.normalize();
    const ca=cl((a.lu*a.lu+D*D-a.ll*a.ll)/(2*a.lu*D),-1,1),up=cl((a.p.w.y-1.15)/.4),pole=V(q*(.75+.35*up),-.75+.35*up,-.35);pole.addScaledVector(d,-pole.dot(d)).normalize();
    const u=d.clone().multiplyScalar(ca).addScaledVector(pole,Math.sqrt(1-ca*ca)),El=S.clone().addScaledVector(u,a.lu),l=S.clone().addScaledVector(d,D).sub(El).normalize(),n=u.clone().cross(l);
    setW(b,wq.setFromRotationMatrix(m.copy(basis(u,n)).multiply(a.U)));setW(B['lowerarm01.'+s],wq.setFromRotationMatrix(m.copy(basis(l,n)).multiply(a.L)));setW(B['wrist.'+s],wq.setFromRotationMatrix(m.copy(basis(mir(a.p.d),mir(a.p.n))).multiply(a.H)));
    for(const f of'2345')for(const k of'123')B[`finger${f}-${k}.${s}`].quaternion.setFromAxisAngle(tmp.copy(a.f).cross(a.pn).normalize(),a.p.c*(k=='1'?.6:k=='2'?.9:.5)*(1+(f-3)*.06));
    B['finger1-2.'+s].quaternion.setFromAxisAngle(tmp.copy(a.f).cross(a.pn).normalize(),a.p.c*.3);
  }
  const mixP=(s,A,Bp,t)=>{const p=arm[s].p;p.w.lerpVectors(A[0],Bp[0],t);p.w.x+=Math.sin(Math.PI*t)*.13;p.w.z+=Math.sin(Math.PI*t)*.10;p.d.lerpVectors(A[1],Bp[1],t).normalize();p.n.lerpVectors(A[2],Bp[2],t).normalize();p.c=A[3]+(Bp[3]-A[3])*t;};
  const st={t:0,mouth:0,mT:0,blink:0,nb:2,hx:0,hy:0,hz:0,ex:0,ey:0,brow:0,wide:0,bow:0,fk:null,fkT:0,lookX:0,lookY:0,smile:0,down:0,shiver:0,step:0};
  const to=(k,v,dt,sp)=>st[k]+=(v-st[k])*(1-Math.exp(-dt*sp));
  // a：{talk, level, hand, mode, look:{x,y}}
  function update(dt,a){
    st.t+=dt;const t=st.t,L=a.level||0,frozen=a.mode=='caught';
    st.nb-=dt;if(st.nb<0){st.nb=1.8+Math.random()*3.2;st.blink=1;}st.blink=Math.max(0,st.blink-dt*6.5);
    if(st.fk){st.fkT+=dt/st.fk.d;if(st.fkT>=1)st.fk=null;}
    const h=sm(a.hand||0),fk=st.fk?sm(Math.min(1,Math.min(st.fkT,1-st.fkT)*3.4)):0,fp=st.fk?POSE[st.fk.k]:POSE.hang,pat=a.mode=='caught'?Math.max(0,1-(a.mt||0)*1.2)*.012*Math.sin((a.mt||0)*26):0;
    if(h>0)mixP('R',POSE.hang,POSE.head,h);else mixP('R',POSE.hang,fp,fk);arm.R.p.w.y+=pat+(h==0&&!st.fk?.004*Math.sin(t*1.9):0);
    const ges=a.talk&&!st.fk&&!h?cl(Math.sin(t*.7)*2-1)*.10:0;
    // 礼はマイクに当たらないよう、一歩下がって手を下ろしてから。起き上がってから前へ戻る
    const bow=a.mode=='bow',back=a.back||0,wantS=back&&(bow||st.bow>.06)?1:0;st.step+=cl(wantS-st.step,-dt*2.0,dt*2.0);const sp=sm(st.step);c.group.position.z=-back*sp;
    if(sp>0&&!h&&!st.fk)mixP('R',POSE.hang,POSE.hang,sp);mixP('L',POSE.hang,POSE.hang,sp);arm.L.p.w.y+=ges+.003*Math.sin(t*1.7);arm.L.p.d.y+=ges*3;
    if(a.r)Object.assign(arm.R.p,{w:a.r[0].clone(),d:a.r[1].clone(),n:a.r[2].clone(),c:a.r[3]});
    to('mouth',frozen?.22:a.talk?a.open||0:0,dt,28);
    const lx=a.look?a.look.x:frozen?0:.22*Math.sin(t*.43)+.12*Math.sin(t*.91+1),ly=a.look?a.look.y:frozen?0:.05*Math.sin(t*.6);
    to('hx',(L>=3&&!frozen?-.10:0)+(a.look?-ly:.05*Math.sin(t*2.3)*(a.talk?1:.2)+.02)+(st.fk?.10*fk:0),dt,a.look?2.2:5);to('hy',lx+(st.fk?-.12*fk:0),dt,a.look?2.2:3.5);to('hz',.03*Math.sin(t*.8)+(L>=2?.04:0),dt,4);
    to('brow',frozen?1:L>=3?.9:L>=2?.55:L>=1?.4:0,dt,6);to('wide',frozen?1:L>=3?.35:0,dt,8);to('bow',bow&&(!back||st.step>.7)?1:0,dt,4.2);to('smile',bow?.5:0,dt,4);to('down',L==2&&!frozen?.35:0,dt,4);
    to('ex',a.look?-.10*Math.sign(ly):L>=3?-.36:0,dt,7);to('ey',a.look?0:lx*.5,dt,7);const sh=L==2&&!frozen?Math.max(0,Math.sin(t*2.1)-.55)*.02*Math.sin(t*55):0;
    B.spine04.rotation.x=.03+st.bow*.82;B.spine02.rotation.set(st.bow*.52+.008*Math.sin(t*1.4),st.hy*.10,sh);B.spine01.rotation.x=.006*Math.sin(t*1.4+.4);
    B.neck01.rotation.set(st.hx*.3,st.hy*.25,0);B.neck02.rotation.set(st.hx*.2,st.hy*.2,0);B.head.rotation.set(st.hx*.5+st.bow*.12,st.hy*.55,st.hz+sh);
    for(const s of['L','R'])B['eye.'+s].rotation.set(st.ex,st.ey*.8,0);
    c.group.updateMatrixWorld(true);solve('L');solve('R');
    c.face('open',st.mouth);c.face('blink',frozen&&(a.mt||0)<2?0:cl(Math.sin(cl(st.blink)*Math.PI)*1.15));c.face('up',st.brow*.9);c.face('wide',st.wide);c.face('smile',st.smile);c.face('down',st.down);c.face('press',a.talk?0:.15);
  }
  for(const[s,q]of[['L',1],['R',-1]]){B['upperleg01.'+s].rotation.z=-.105*q;B['foot.'+s].rotation.z=.105*q;}
  return{...c,update,fake(k,d=1.7){st.fk={k,d};st.fkT=0;},reset(){st.fk=null;st.bow=st.step=0;c.group.position.z=0;},head:B.head};
}
