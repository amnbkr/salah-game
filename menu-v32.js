import {chapters,guides,renderCasePage} from './case-content-v32.js';
const asset=s=>globalThis.roadAsset?.(s)||s;
const $=id=>document.getElementById(id);
const root=$('frontMenu'),home=$('homeScreen'),players=$('playersScreen'),stage=$('playerStage'),game=$('game');
const roster=[
 {name:'Mohamed Salah',short:'SALAH',role:'Egypt · Forward',height:1,id:'salah',src:'menu-art/salah.webp'},
 {name:'Amin Mohamed',short:'AMIN',role:'Presentation guide',height:1.065,id:'amin',src:'amin-v23/front-hd.webp'},
 {name:'Nourhan',short:'NOURHAN',role:'Presentation team · Guest player',height:.94,id:'nourhan',src:'nourhan-v26/front-hd.webp'},
 {name:'Mina',short:'MINA',role:'Presentation team · Guest player',height:1.01,id:'mina',src:'guests-v29/mina/front-hd.webp',guest:true},
 {name:'Shehata',short:'SHEHATA',role:'Presentation team · Guest player',height:1.025,id:'shehata',src:'guests-v29/shehata/front-hd.webp',guest:true},
 {name:'Sadio Mané',short:'MANÉ',role:'Senegal · Forward',height:.99,id:'mane',src:'menu-art/mane.webp'},
 {name:'Jürgen Klopp',short:'KLOPP',role:'Manager · Liverpool era',height:1.075,id:'klopp',src:'menu-art/klopp.webp'}
];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const TAU=Math.PI*2,step=TAU/roster.length;
const headings=['front','front-right','right','back-right','back','back-left','left','front-left'];
const turnStep=TAU/headings.length;
export const radialFacing=t=>Math.round((((t%TAU)+TAU)%TAU)/turnStep)%headings.length;
let screen='home',current=0,target=0,angle=0,from=0,started=0,raf=0,width=1,height=1,personH=1,timeline=null,timelineLoading=false;
let previousDir=0,previousA=false,previousB=false,menuChoice=0;
const nodes=[],dots=[],portraitViews=[];
let galleryLoading=null,galleryReady=false;
const galleryStatus=document.createElement('div');galleryStatus.className='fm-gallery-loading';galleryStatus.textContent='Preparing players…';galleryStatus.setAttribute('role','status');stage.append(galleryStatus);
for(const [i,p] of roster.entries()){
 const btn=document.createElement('button');btn.type='button';btn.className='fm-person';btn.setAttribute('aria-label','Select '+p.name);btn.setAttribute('aria-pressed',String(i===0));btn.style.setProperty('--idle-delay',(-i*.61)+'s');
 const portrait=document.createElement('div');portrait.className='fm-portrait-stack';
 const views=headings.map((direction,j)=>{
  const img=document.createElement('img');img.className='fm-facing-view';
  img.alt='';img.setAttribute('aria-hidden','true');img.draggable=false;img.decoding='async';
  img.dataset.view=direction;img.hidden=j!==0;
  if(j===0)img.src=asset(p.src);else if(p.guest){
   const view=direction==='back'?'back-right':direction.replace('left','right');
   img.dataset.src='guests-v29/'+p.id+'/'+view+'.webp';
   if(direction.includes('left'))img.style.transform='translateX(-50%) scaleX(-1)';
  }else img.dataset.src=p.id==='nourhan'?'nourhan-v26/'+direction+'.webp':p.id==='amin'?'amin-v23/'+direction+'.webp':'menu-turntable-v22/'+p.id+'/'+direction+'.webp';
  portrait.append(img);return img;
 });
 portraitViews.push(views);btn.dataset.facing='front';btn.dataset.viewIndex='0';btn.style.visibility='hidden';
 const label=document.createElement('span');label.className='name-chip';label.textContent=p.short;btn.append(portrait,label);
 btn.addEventListener('click',()=>{if(performance.now()>=swipeUntil)select(i)});
 stage.append(btn);nodes.push(btn);
 const dot=document.createElement('button');dot.type='button';dot.className='fm-dot';dot.setAttribute('aria-label','Select '+p.name);dot.setAttribute('aria-current',String(i===0));dot.addEventListener('click',()=>select(i));$('playerDots').append(dot);dots.push(dot);
}
function prepareGallery(){
 if(galleryReady)return Promise.resolve();
 if(galleryLoading)return galleryLoading;
 galleryStatus.hidden=false;galleryStatus.textContent='Preparing players…';
 galleryLoading=Promise.all(portraitViews.flat().map(img=>{
  if(img.dataset.src&&!img.hasAttribute('src'))img.src=asset(img.dataset.src);
  return img.decode().catch(()=>{throw new Error('Could not load '+img.src)});
 })).then(()=>{
  galleryReady=true;galleryStatus.hidden=true;
  nodes.forEach(n=>n.style.visibility='visible');
  if(screen==='players')resizeStage();
 }).catch(error=>{
  galleryStatus.textContent='Could not load player views. Return to the menu and retry.';
  galleryLoading=null;console.error(error);
 });
 return galleryLoading;
}
function resizeStage(){
 if(screen!=='players')return;
 const box=stage.getBoundingClientRect();width=box.width;height=box.height;
 personH=Math.min(height*(width<560?.74:.75),width*.58);
 stage.style.setProperty('--person-height',personH+'px');place();
}
function place(){
 const r=Math.min(width*.425,height*.88),cx=width*.50;
 const front=height*.93,depth=Math.min(height*.205,personH*.45);
 const ring=stage.querySelector('.fm-ring');
 Object.assign(ring.style,{left:(cx-r)+'px',top:(front-depth*2)+'px',width:(r*2)+'px',height:(depth*2)+'px',transform:'none'});

 for(let i=0;i<roster.length;i++){
  // Spread the seven resting positions across the ellipse to avoid overlapping silhouettes.
  const phase=i*step-angle;
  const t=phase-.2153*Math.sin(phase)-.1014*Math.sin(2*phase)+.1142*Math.sin(3*phase);
  const near=(Math.cos(t)+1)*.5;
  const size=(.40+.60*near)*roster[i].height,x=cx+Math.sin(t)*r,y=front-(1-Math.cos(t))*depth;
  nodes[i].style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-100%) scale('+size.toFixed(4)+')';
  nodes[i].style.zIndex=String(10+Math.round(near*125));
  nodes[i].style.opacity='1';
  // Each person's sight line follows the radius of the circle. The front
  // player faces the camera; sides face outwards; the rear player faces away.
  let facing=radialFacing(t);
  if(roster[i].guest && facing===4)facing=Math.sin(t)<0?5:3;
  if(nodes[i].dataset.viewIndex!==String(facing)){
   const previous=Number(nodes[i].dataset.viewIndex);
   portraitViews[i][previous].hidden=true;portraitViews[i][facing].hidden=false;
   nodes[i].dataset.viewIndex=String(facing);nodes[i].dataset.facing=headings[facing];
  }
 }
}
function animate(t){
 if(screen!=='players'){raf=0;return}
 const duration=motion.matches?1:665,p=Math.min(1,(t-started)/duration),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
 angle=from+(target-from)*e;place();
 if(p<1)raf=requestAnimationFrame(animate);else{angle=target;place();raf=0}
}
function select(i,direction=0){
 let next=(i+roster.length)%roster.length;
 let delta=next-current;
 if(direction)delta=direction;else if(delta>roster.length/2)delta-=roster.length;else if(delta<-roster.length/2)delta+=roster.length;
 if(!delta)return;
 current=next;from=angle;target+=delta*step;started=performance.now();
 if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(animate);
 $('playerName').textContent=roster[current].name;$('playerRole').textContent=roster[current].role;
 nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===current)));dots.forEach((n,j)=>n.setAttribute('aria-current',String(j===current)));
}
function go(d){select(current+d,d)}
const caseScreen=$('caseScreen'),options=[...$('caseOptions').querySelectorAll('button')];
let activeChapter='summary',casePage=0,audioContext=null,previousTriangle=false,repeatAt=0;
function sound(kind='select'){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audioContext ||= new AC();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  const t=audioContext.currentTime,osc=audioContext.createOscillator(),gain=audioContext.createGain();
  const f={up:[650,820],down:[510,400],select:[780,1175],back:[600,310]}[kind]||[600,880];
  osc.type='sine';osc.frequency.setValueAtTime(f[0],t);osc.frequency.exponentialRampToValueAtTime(f[1],t+.10);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.10,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+.14);
  osc.connect(gain).connect(audioContext.destination);osc.start(t);osc.stop(t+.15);
 }catch{}
}
window.caseSound=sound;
function selectHome(i,focus=true){
 menuChoice=(i+options.length)%options.length;options.forEach((b,j)=>{b.classList.toggle('selected',j===menuChoice);b.setAttribute('aria-current',String(j===menuChoice))});
 if(focus&&screen==='home')options[menuChoice].focus({preventScroll:true});
}
function renderChapter(){
 const chapter=chapters[activeChapter],guide=chapter.guide;
 $('caseKicker').textContent='MO SALAH · HBS CASE 9-524-031';
 $('caseTitle').textContent=chapter.title;$('casePage').textContent=String(casePage+1).padStart(2,'0')+' / '+String(chapter.pages.length).padStart(2,'0');
 $('casePresenter').hidden=!guide;
 if(guide){$('casePresenterImage').src=asset(guides[guide]);$('casePresenterImage').alt=guide;$('casePresenterName').textContent=guide}
 $('caseContent').innerHTML=renderCasePage(activeChapter,casePage);$('caseContent').scrollTop=0;
 $('casePrev').disabled=casePage===0;$('caseNext').textContent=casePage===chapter.pages.length-1?'Main menu':'Next  ›';
 $('caseHint').textContent=activeChapter==='characters'?'← → Navigate · △ Lineup · ○ Back':'← → Navigate · ✕ Next · ○ Back';
 $('caseContent').querySelectorAll('[data-place]').forEach(b=>b.addEventListener('click',()=>{sound('select');casePage=+b.dataset.place;renderChapter()}));
 $('openLineup')?.addEventListener('click',()=>{sound('select');setScreen('players')});
}
function setScreen(next){
 screen=next;root.dataset.screen=next;
 root.hidden=next==='timeline';game.hidden=next!=='timeline';home.hidden=next!=='home';players.hidden=next!=='players';caseScreen.hidden=next!=='case';$('menuBack').hidden=next==='home'||next==='timeline';$('menuBack').textContent=next==='players'?'‹  Characters':'‹  Main menu';
 if(next==='players'){resizeStage();requestAnimationFrame(resizeStage);prepareGallery();$('playerNext').focus({preventScroll:true})}
 else if(raf){cancelAnimationFrame(raf);raf=0;angle=target}
 if(next==='home')selectHome(menuChoice);
 if(next==='case'){renderChapter();$('caseContent').focus({preventScroll:true})}
 if(timeline)timeline.setTimelineActive(next==='timeline');
}
async function launchTimeline(){
 setScreen('timeline');if(timelineLoading)return;
 if(!timeline){
  timelineLoading=true;
  try{timeline=await import('./timeline-career-v32.js');timeline.setTimelineActive(screen==='timeline')}
  catch(e){console.error(e);$('loading').querySelector('strong').textContent='Game could not load. Return to the menu and retry.'}
  finally{timelineLoading=false}
 }
}
function openChoice(){sound('select');const choice=options[menuChoice].dataset.section;if(choice==='timeline'){launchTimeline();return}activeChapter=choice;casePage=0;setScreen('case')}
function back(){sound('back');setScreen(screen==='players'?'case':'home')}
function chapterStep(d){
 const next=casePage+d,len=chapters[activeChapter].pages.length;
 if(next>=len){back();return}
 if(next<0)return;
 sound(d>0?'down':'up');casePage=next;renderChapter();
}
options.forEach((btn,i)=>{
 btn.addEventListener('focus',()=>selectHome(i,false));
 btn.addEventListener('mouseenter',()=>{if(menuChoice!==i&&screen==='home'){sound(i>menuChoice?'down':'up');selectHome(i,false)}});
 btn.addEventListener('click',()=>{selectHome(i,false);openChoice()});
});
selectHome(0,false);
$('casePrev').addEventListener('click',()=>chapterStep(-1));
$('caseNext').addEventListener('click',()=>chapterStep(1));
$('menuBack').addEventListener('click',back);
$('homeButton').addEventListener('click',()=>{sound('back');setScreen('home')});
$('loadingMenu').addEventListener('click',()=>setScreen('home'));
$('menuFull').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}});
$('playerPrev').addEventListener('click',()=>{sound('up');go(-1)});$('playerNext').addEventListener('click',()=>{sound('down');go(1)});
window.addEventListener('resize',resizeStage);
let touch=null,swipeUntil=0;
stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touch={id:e.pointerId,x:e.clientX,y:e.clientY}});
stage.addEventListener('pointerup',e=>{if(!touch||touch.id!==e.pointerId)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.2){e.preventDefault();swipeUntil=performance.now()+400;go(dx<0?1:-1)}});
stage.addEventListener('pointercancel',()=>touch=null);
function navigate(d){if(screen==='home'){sound(d>0?'down':'up');selectHome(menuChoice+d)}else if(screen==='players'){sound(d>0?'down':'up');go(d)}else if(screen==='case')chapterStep(d)}
document.addEventListener('keydown',e=>{
 if(document.body.dataset.introActive==='true'||screen==='timeline'||e.altKey||e.ctrlKey||e.metaKey)return;
 const key=e.key;
 if(key==='Escape'||key==='Backspace'){if(screen!=='home'){e.preventDefault();back()}return}
 if(screen==='home'&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','w','W','s','S'].includes(key)){e.preventDefault();navigate(['ArrowUp','ArrowLeft','w','W'].includes(key)?-1:1);return}
 if(screen==='home'&&['Enter',' ','x','X'].includes(key)){if(e.target.closest('button')&&!options.includes(e.target.closest('button')))return;e.preventDefault();if(!e.repeat)openChoice();return}
 if((screen==='players'||screen==='case')&&['ArrowLeft','a','A','ArrowRight','d','D'].includes(key)){e.preventDefault();if(!e.repeat)navigate(['ArrowLeft','a','A'].includes(key)?-1:1);return}
 if(screen==='case'&&['ArrowUp','ArrowDown'].includes(key)){e.preventDefault();$('caseContent').scrollBy({top:key==='ArrowDown'?90:-90,behavior:'smooth'});return}
 if(screen==='case'&&['Enter','x','X',' '].includes(key)&&!e.target.closest('button,a')){e.preventDefault();if(!e.repeat)chapterStep(1)}
 if(screen==='case'&&activeChapter==='characters'&&['t','T'].includes(key)){sound('select');setScreen('players')}
});
function menuGamepad(t){
 let p;try{p=Array.from(navigator.getGamepads?.()||[]).find(Boolean)}catch{}
 if(p){
  const h=p.buttons[14]?.pressed?-1:p.buttons[15]?.pressed?1:p.axes[0]||0,v=p.buttons[12]?.pressed?-1:p.buttons[13]?.pressed?1:p.axes[1]||0;
  const dir=screen==='home'?(Math.abs(v)>.55?Math.sign(v):Math.abs(h)>.55?Math.sign(h):0):(Math.abs(h)>.55?Math.sign(h):0);
  const a=!!p.buttons[0]?.pressed,b=!!p.buttons[1]?.pressed,tri=!!p.buttons[3]?.pressed;
  if(screen!=='timeline'&&document.body.dataset.introActive!=='true'){
   if(dir&&(dir!==previousDir||t>repeatAt&&screen==='home')){navigate(dir);repeatAt=t+(dir!==previousDir?360:160)}
   if(screen==='case'&&Math.abs(v)>.55&&!dir)$('caseContent').scrollTop+=v*8;
   if(a&&!previousA){if(screen==='home')openChoice();else if(screen==='case')chapterStep(1)}
   if(b&&!previousB&&screen!=='home')back();
   if(tri&&!previousTriangle&&screen==='case'&&activeChapter==='characters'){sound('select');setScreen('players')}
  }
  previousDir=dir;previousA=a;previousB=b;previousTriangle=tri;
 }else{previousDir=0;previousA=previousB=previousTriangle=false}
 requestAnimationFrame(menuGamepad);
}
requestAnimationFrame(menuGamepad);
