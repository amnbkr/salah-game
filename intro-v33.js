const $=id=>document.getElementById(id);
const intro=$('gameIntro'),video=$('introVideo'),gate=$('introGate'),menu=$('frontMenu'),
 startBtn=$('introStart'),skip=$('introSkip'),pause=$('introPause'),sound=$('introSound'),progress=$('introProgress'),status=$('introStatus');
let active=true,started=false,pending=false,wasPlaying=false,manualPaused=false;
video.defaultPlaybackRate=1;video.volume=.9;video.muted=false;
const mediaPath=globalThis.roadAsset?.(video.dataset.src)||video.dataset.src;
let mediaPromise=null,objectUrl=null;
function prepareMedia(){
 if(mediaPromise)return mediaPromise;
 // Some static hosts return complete 200 responses to video range requests.
 // Fetch the optimized movie once and play a local Blob URL so the browser
 // can perform its own media seeks without relying on HTTP Range support.
 mediaPromise=(async()=>{
  try{
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),30000);
   let blob;
   try{
    const response=await fetch(mediaPath,{signal:controller.signal,cache:'force-cache'});
    if(!response.ok)throw new Error('Intro download failed');
    blob=await response.blob();if(blob.size<100000)throw new Error('Incomplete intro download');
   }finally{clearTimeout(timeout)}
   objectUrl=URL.createObjectURL(blob.type==='video/mp4'?blob:new Blob([blob],{type:'video/mp4'}));video.src=objectUrl;video.load();
  }catch(e){video.src=mediaPath;video.load()}
 })();
 return mediaPromise;
}
window.addEventListener('pagehide',e=>{if(!e.persisted&&objectUrl)URL.revokeObjectURL(objectUrl)});
function updateSound(){
 sound.textContent=video.muted?'Sound off':'Sound on';
 sound.setAttribute('aria-label',video.muted?'Unmute intro sound':'Mute intro sound');
 sound.setAttribute('aria-pressed',String(!video.muted));
}
function updatePause(){
 pause.textContent=video.paused?'Resume':'Pause';
 pause.setAttribute('aria-label',video.paused?'Resume intro':'Pause intro');
}
function ready(){
 gate.hidden=true;pause.hidden=false;sound.hidden=false;progress.hidden=false;startBtn.disabled=false;started=true;updatePause();
}
async function play(explicit=true){
 if(!active||pending)return;
 pending=true;
 if(explicit){startBtn.disabled=true;status.textContent='Loading cinematic…'}
 try{await prepareMedia();if(!active)return;await video.play();if(!active){video.pause();return}ready()}
 catch(e){
  if(!active)return;
  if(!started){gate.hidden=false;status.textContent=explicit?'Tap Play intro to try again, or skip to the menu.':'39-second opening cinematic with sound'}
  else updatePause();
 }finally{pending=false;startBtn.disabled=false}
}
function show(){
 if(active)return;
 active=true;started=false;wasPlaying=false;manualPaused=false;
 document.body.dataset.introActive='true';menu.inert=true;intro.hidden=false;
 gate.hidden=false;pause.hidden=true;sound.hidden=true;progress.hidden=true;
 progress.firstElementChild.style.width='0%';status.textContent='39-second opening cinematic with sound';
 if(Number.isFinite(video.duration))video.currentTime=0;video.muted=false;updateSound();
 document.dispatchEvent(new CustomEvent('stadium:intro-start'));
 play(true);
}
function finish(){
 if(!active)return;
 active=false;pending=false;video.pause();
 intro.hidden=true;menu.inert=false;document.body.dataset.introActive='false';
 document.dispatchEvent(new CustomEvent('stadium:intro-end'));
 $('select-summary').focus({preventScroll:true});
}
startBtn.addEventListener('click',()=>play(true));
skip.addEventListener('click',finish);
$('replayIntro').addEventListener('click',show);
pause.addEventListener('click',()=>{if(video.paused){manualPaused=false;play(true)}else{manualPaused=true;wasPlaying=false;video.pause()}updatePause()});
sound.addEventListener('click',()=>{video.muted=!video.muted;updateSound()});
video.addEventListener('playing',()=>{if(active)ready();else video.pause()});
video.addEventListener('pause',updatePause);
video.addEventListener('ended',finish);
video.addEventListener('timeupdate',()=>{if(Number.isFinite(video.duration)&&video.duration>0)progress.firstElementChild.style.width=(100*video.currentTime/video.duration).toFixed(2)+'%'});
video.addEventListener('error',()=>{if(!active)return;gate.hidden=false;startBtn.disabled=false;status.textContent='Intro could not load. You can skip to the game.'});
document.addEventListener('visibilitychange',()=>{
 if(!active||!started)return;
 if(document.hidden){wasPlaying=!video.paused&&!manualPaused;video.pause()}
 else if(wasPlaying&&!manualPaused){wasPlaying=false;play(false)}
});
document.addEventListener('keydown',e=>{
 if(!active)return;
 if(e.key==='Escape'||e.key==='Backspace'){e.preventDefault();finish()}
 else if(['m','M'].includes(e.key)){e.preventDefault();sound.click()}
 else if(['x','X'].includes(e.key)){e.preventDefault();if(!started)play(true);else pause.click()}
 else if(!started&&['Enter',' '].includes(e.key)&&!e.target.closest?.('button')){e.preventDefault();play(true)}
});
let priorA=false,priorB=false,priorY=false;
function controller(){
 if(active){
  let pad;try{pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean)}catch{}
  if(pad){const a=!!pad.buttons[0]?.pressed,b=!!pad.buttons[1]?.pressed,y=!!pad.buttons[3]?.pressed;if(a&&!priorA){if(!started)play(true);else pause.click()}if(b&&!priorB)finish();if(y&&!priorY)sound.click();priorA=a;priorB=b;priorY=y}else priorA=priorB=priorY=false;
 }else priorA=priorB=priorY=false;
 requestAnimationFrame(controller)
}
requestAnimationFrame(controller);updateSound();
document.dispatchEvent(new CustomEvent('stadium:intro-start'));
// Try a genuine autoplay on browsers that permit it; otherwise the visible play
// button provides the first user gesture needed for audible playback.
prepareMedia().then(()=>{if(active&&!started&&!pending&&!matchMedia('(prefers-reduced-motion: reduce)').matches)play(false)});
