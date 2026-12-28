// 音はすべてその場で作る
let A,out,brushG,brushF;let muted=false,held=false;
// スキップの間は、途中の音をまとめて鳴らさない
export const hold=v=>{held=v};
export function wake(){if(A){A.resume?.();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  out=A.createGain();out.gain.value=muted?0:.8;const cp=A.createDynamicsCompressor();out.connect(cp);cp.connect(A.destination);
  const n=A.createBufferSource();n.buffer=noise(2);n.loop=true;brushF=A.createBiquadFilter();brushF.type='bandpass';brushF.frequency.value=1800;brushF.Q.value=.7;brushG=A.createGain();brushG.gain.value=0;n.connect(brushF);brushF.connect(brushG);brushG.connect(out);n.start()}
let nb;function noise(s){if(nb)return nb;nb=A.createBuffer(1,A.sampleRate*s,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return nb}
export const mute=v=>{muted=v;if(out)out.gain.setTargetAtTime(v?0:.8,A.currentTime,.02)};
export const stroke=v=>{if(!A)return;brushG.gain.setTargetAtTime(Math.min(.16,v*.05),A.currentTime,.03);brushF.frequency.setTargetAtTime(1100+Math.min(2600,v*900),A.currentTime,.05)};
const tone=(f,t,d,v,type='sine',f2)=>{const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)};
const hiss=(t,d,v,f,f2=f,type='lowpass')=>{const n=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();n.buffer=noise(2);n.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0004,t+d);n.connect(b);b.connect(g);g.connect(out);n.start(t,Math.random());n.stop(t+d+.05)};
export const play=(k,v=1)=>{if(!A||held)return;const t=A.currentTime+.01;
  if(k==='stamp'){tone(150,t,.22,.7,'sine',60);hiss(t,.09,.4,1400,300)}
  if(k==='taiko'){tone(120,t,.9,.9*v,'sine',48);hiss(t,.12,.3*v,900,200)}
  if(k==='blink')tone(1500,t,.05,.08,'triangle',900);
  if(k==='look')tone(420,t,.12,.06,'triangle',560);
  if(k==='rumble')hiss(t,1.1,.5,60,260);
  if(k==='burst'){tone(90,t,1.6,1,'sine',32);hiss(t,1.7,.95,3800,120);for(let i=0;i<9;i++)hiss(t+.12+Math.random()*.8,.07,.25,2600,700,'bandpass')}
  if(k==='roar'){tone(110,t,1.5,.28,'sawtooth',62);tone(83,t,1.5,.28,'sawtooth',47);hiss(t,1.5,.35,900,180)}
  if(k==='bell')for(const[f,g,d]of[[98,.7,6],[163,.34,4.5],[207,.2,3.6],[277,.2,2.8],[391,.12,2],[560,.08,1.2]]){tone(f,t,d,g*v);tone(f*1.004,t,d,g*.6*v)}
  if(k==='splash'){hiss(t,1.1,.8,2600,320);hiss(t+.12,1.4,.35,5200,900,'bandpass');for(let i=0;i<7;i++)tone(500+Math.random()*900,t+.5+Math.random()*1.1,.09,.06,'sine',1400)}
  if(k==='pine'){for(let i=0;i<9;i++)hiss(t+i*.05,.12,.3,3600+Math.random()*2600,2200,'bandpass');tone(130,t,.3,.5,'sine',60)}
  if(k==='star')tone([1568,1760,2093,2349,2637,3136][Math.random()*6|0],t,.5,.045*v,'sine');
  if(k==='flap')hiss(t,.16,.13,500,1500,'bandpass');
  if(k==='snap'){hiss(t,.05,.5,5200,2600,'bandpass');hiss(t+.09,.07,.4,3400,1600,'bandpass')}
  if(k==='miss'){hiss(t,.28,.5,420,3400,'bandpass');hiss(t+.16,.2,.2,2600,700,'bandpass')}
  if(k==='moon')for(const[i,f]of[523,659,784,1047].entries())tone(f,t+i*.14,1.6,.1)};
