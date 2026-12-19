// An original, local orchestral score. It follows the game between screens.
const score=new Audio(globalThis.roadAsset?.('stadium-anthem-v23.mp3')||'stadium-anthem-v23.mp3');
score.loop=true;score.preload='none';score.volume=.62;
const buttons=[...document.querySelectorAll('[data-music-toggle]')];
let enabled=true,hasStarted=false,loading=false;
try{enabled=localStorage.getItem('salah-stadium-music')!=='off'}catch{}
const read=()=>!score.paused&&!score.ended;
const introActive=()=>document.body.dataset.introActive==='true';
function update(){
 const audible=enabled&&read();
 for(const button of buttons){
  button.setAttribute('aria-pressed',String(audible));
  const text=audible?'Mute stadium music':'Play stadium music';
  button.setAttribute('aria-label',text);button.title=text;
  button.dataset.musicState=audible?'playing':enabled?'ready':'muted';
 }
}
function play(){
 if(!enabled||loading||document.hidden||read()||introActive())return;
 loading=true;score.play().then(()=>{hasStarted=true;if(introActive())score.pause();update()}).catch(()=>update()).finally(()=>loading=false);
}
function preference(next){
 enabled=next;try{localStorage.setItem('salah-stadium-music',next?'on':'off')}catch{}
 if(next)play();else score.pause();update();
}
for(const b of buttons)b.addEventListener('click',()=>{
 if(read())preference(false);
 else preference(true);
});
function unlock(e){if(introActive()||e.target?.closest?.('[data-music-toggle], #replayIntro'))return;play()}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,{capture:true});
document.addEventListener('click',unlock,{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)score.pause();else if(hasStarted&&enabled)play();update()});
document.addEventListener('stadium:intro-start',()=>{score.pause();update()});
document.addEventListener('stadium:intro-end',()=>play());
score.addEventListener('play',()=>{if(introActive())score.pause();update()});score.addEventListener('pause',update);
score.addEventListener('error',()=>{loading=false;update()});
const overlays=['slideOverlay','mapOverlay'].map(id=>document.getElementById(id)).filter(Boolean);
const level=()=>{score.volume=overlays.some(e=>!e.hidden)?.24:.62};
const observer=new MutationObserver(level);overlays.forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['hidden']}));
level();update();
