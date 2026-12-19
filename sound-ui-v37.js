// Original football-presentation interface FX. Synthesized locally; no copyrighted game audio.
let audio=null,output=null,enabled=true,lastAt=-Infinity;
try{enabled=localStorage.getItem('road-ui-fx')!=='off'}catch{}
export function uiEffectsEnabled(){return enabled}
export function toggleUIEffects(){
 enabled=!enabled;try{localStorage.setItem('road-ui-fx',enabled?'on':'off')}catch{}
 if(enabled)uiSound('select');return enabled
}
function ensureAudio(){
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return false;
 if(!audio){
  audio=new Audio();
  const comp=audio.createDynamicsCompressor();comp.threshold.value=-17;comp.knee.value=16;comp.ratio.value=3;comp.attack.value=.002;comp.release.value=.10;
  output=audio.createGain();output.gain.value=.35;output.connect(comp);comp.connect(audio.destination);
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 return true
}
function tone(time,from,to,duration,volume,type='sine',attack=.005){
 const o=audio.createOscillator(),g=audio.createGain();o.type=type;
 o.frequency.setValueAtTime(from,time);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),time+duration);
 g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(volume,time+attack);
 g.gain.exponentialRampToValueAtTime(.0001,time+duration);
 o.connect(g);g.connect(output);o.start(time);o.stop(time+duration+.01);
}
function transient(t,duration,volume,low,high){
 const n=Math.max(1,Math.ceil(audio.sampleRate*duration)),b=audio.createBuffer(1,n,audio.sampleRate),data=b.getChannelData(0);
 // Deterministic noise avoids a different loudness on every menu move.
 let seed=193;for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/2147483648-1)*Math.exp(-5*i/n)}
 const s=audio.createBufferSource(),hp=audio.createBiquadFilter(),lp=audio.createBiquadFilter(),g=audio.createGain();
 s.buffer=b;hp.type='highpass';hp.frequency.value=low;lp.type='lowpass';lp.frequency.value=high;g.gain.value=volume;
 s.connect(hp);hp.connect(lp);lp.connect(g);g.connect(output);s.start(t);
}
export function uiSound(kind='select'){
 if(!enabled)return;
 const now=performance.now();if(now-lastAt<32)return;
 try{
  if(!ensureAudio())return;
  lastAt=now;const t=audio.currentTime+.006;
  if(kind==='up'||kind==='down'){
   const up=kind==='up';transient(t,.040,.19,1050,4600);
   tone(t,up?660:515,up?880:395,.065,.12,'triangle');
   tone(t+.004,up?1320:1030,up?1010:730,.038,.032);
  }else if(kind==='back'){
   transient(t,.080,.18,430,2800);tone(t,400,175,.115,.16,'triangle');
   tone(t+.009,730,315,.086,.07);
  }else if(kind==='arrive'){
   transient(t,.085,.16,720,5000);
   tone(t,190,120,.12,.13,'sine');tone(t+.025,587,780,.13,.16,'triangle');
   tone(t+.075,880,880,.19,.08);
  }else{
   transient(t,.065,.24,600,4200);tone(t,245,126,.10,.25,'sine');
   tone(t+.012,620,783,.105,.16,'triangle');tone(t+.046,988,988,.13,.10);
  }
 }catch{}
}
export function installClickSounds(){
 // Manual keyboard/controller SFX win; ordinary pointer/touch clicks get a fallback cue.
 document.addEventListener('click',e=>{
  const button=e.target?.closest?.('button');if(!button||button.disabled||button.id==='menuFX')return;
  queueMicrotask(()=>{if(performance.now()-lastAt>42)uiSound(/back|close|prev/i.test(button.id)?'back':'select')});
 });
}
