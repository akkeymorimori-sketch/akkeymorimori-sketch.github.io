// 音は全部その場で合成。体育館の響き・マイク越しの声・くすくす笑い・リール
let A=null,out,rev,pa,voice=[],vg,reelT=0,mute=false;
const noise=()=>{const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;};let nb;
export function start(){
  if(A){A.resume?.().catch(()=>{});return;}
  try{A=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  nb=noise();out=A.createGain();out.gain.value=mute?0:.85;const lim=A.createDynamicsCompressor();lim.threshold.value=-10;out.connect(lim).connect(A.destination);
  const L=A.sampleRate*2.4|0,ir=A.createBuffer(2,L,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<L;i++){const t=i/A.sampleRate,k=Math.min(.95,.35+t*.35);lp=lp*k+(Math.random()*2-1)*(1-k);d[i]=lp*Math.exp(-t*2.7)*(i<900?.2:1);}}
  rev=A.createConvolver();rev.buffer=ir;const rg=A.createGain();rg.gain.value=1.5;rev.connect(rg).connect(out);
  // 放送の声
  pa=A.createBiquadFilter();pa.type='bandpass';pa.frequency.value=1100;pa.Q.value=.35;const pg=A.createGain();pg.gain.value=1.5;pa.connect(pg);pg.connect(out);pg.connect(rev);
  vg=A.createGain();vg.gain.value=0;const o=A.createOscillator(),o2=A.createOscillator();o.type='sawtooth';o2.type='square';o.frequency.value=112;o2.frequency.value=112;const m=A.createGain(),m2=A.createGain();m.gain.value=.5;m2.gain.value=.12;o.connect(m).connect(vg);o2.connect(m2).connect(vg);o.start();o2.start();
  const F=[600,1200,2500].map((f,i)=>{const b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=[7,10,12][i];const g=A.createGain();g.gain.value=[1,.6,.3][i];vg.connect(b).connect(g).connect(pa);return b;});voice={o,o2,F};
  // 部屋の気配
  const h=A.createBufferSource();h.buffer=nb;h.loop=true;const hf=A.createBiquadFilter();hf.type='lowpass';hf.frequency.value=220;const hg=A.createGain();hg.gain.value=.05;h.connect(hf).connect(hg).connect(out);h.start();
}
export const setMute=m=>{mute=m;if(out)out.gain.setTargetAtTime(m?0:.85,A.currentTime,.03);};
export const suspend=()=>A?.suspend?.().catch(()=>{});export const resume=()=>A?.resume?.().catch(()=>{});
const VW=[[760,1250,2500],[320,2200,2900],[340,1250,2300],[520,1850,2500],[520,900,2450]];
export function syl(on,stress=1){if(!A)return;const t=A.currentTime;if(!on){vg.gain.setTargetAtTime(0,t,.03);return;}const v=VW[Math.random()*5|0],f=(100+Math.random()*26)*stress;voice.F.forEach((b,i)=>b.frequency.setTargetAtTime(v[i],t,.025));voice.o.frequency.setTargetAtTime(f,t,.03);voice.o2.frequency.setTargetAtTime(f*1.003,t,.03);vg.gain.cancelScheduledValues(t);vg.gain.setTargetAtTime(.34,t,.012);vg.gain.setTargetAtTime(.10,t+.09,.03);}
function burst(f,q,d,g,when=0,type='bandpass',dry=.6){if(!A)return;const t=A.currentTime+when,s=A.createBufferSource(),b=A.createBiquadFilter(),e=A.createGain();s.buffer=nb;b.type=type;b.frequency.value=f;b.Q.value=q;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.004);e.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(b).connect(e);const w=A.createGain();w.gain.value=dry;e.connect(w).connect(out);e.connect(rev);s.start(t,Math.random());s.stop(t+d+.05);}
function tone(f,f2,d,g,type='sine',when=0,dry=.6){if(!A)return;const t=A.currentTime+when,o=A.createOscillator(),e=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.008);e.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(e);const w=A.createGain();w.gain.value=dry;e.connect(w).connect(out);e.connect(rev);o.start(t);o.stop(t+d+.05);}
export const giggle=l=>{const n=2+Math.random()*4|0,b=260+Math.random()*340,g=.02+.045*l;for(let i=0;i<n;i++){const w=i*(.10+Math.random()*.03);burst(b*5,1.4,.07,g*1.5,w,'bandpass',.25);tone(b*(1.15-.04*i),b*(.95-.04*i),.075,g*.55,'triangle',w,.2);}};
export const laugh=()=>{for(let i=0;i<46;i++)setTimeout(()=>giggle(1.6),Math.random()*1700);};
export const clap=(d=2.4)=>{if(!A)return;for(let i=0;i<d*110;i++){const w=Math.random()*d;burst(900+Math.random()*1500,1.2,.035,.05*Math.min(1,w*3)*Math.min(1,(d-w)*1.4),w,'bandpass',.35);}};
export const reel=(v,dt)=>{if(!A)return;reelT-=dt*Math.abs(v)*15;if(reelT<0){reelT=1;burst(v>0?3400:2300,6,.018,v>0?.10:.06,0,'bandpass',1);}};
export const hook=()=>{tone(2900,2500,.12,.10,'sine');burst(5200,5,.05,.18);},plop=()=>{burst(420,1.4,.10,.5,0,'lowpass',1);burst(1800,1,.05,.12);},pop=()=>{tone(300,980,.13,.18,'sine');burst(900,1,.04,.2);};
export const squeal=()=>{tone(2350,2480,1.5,.16,'sine',0,.8);tone(4710,4900,1.1,.05,'sine',.1,.5);},thud=()=>{burst(150,.8,.22,.9,0,'lowpass',1);},wind=v=>{};
