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
  if(j===0)img.src=p.src;else if(p.guest){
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
  if(img.dataset.src&&!img.hasAttribute('src'))img.src=img.dataset.src;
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
function setScreen(next){
 screen=next;root.dataset.screen=next;
 root.hidden=next==='timeline';game.hidden=next!=='timeline';
 home.hidden=next!=='home';players.hidden=next!=='players';$('menuBack').hidden=next!=='players';
 if(next==='players'){resizeStage();requestAnimationFrame(resizeStage);prepareGallery()}
 else if(raf){cancelAnimationFrame(raf);raf=0;angle=target}
 if(next==='home'){menuChoice=0;$('launchTimeline').focus({preventScroll:true})}
 if(timeline)timeline.setTimelineActive(next==='timeline');
}
async function launchTimeline(){
 setScreen('timeline');if(timelineLoading)return;
 if(!timeline){
  timelineLoading=true;
  try{timeline=await import('./timeline-career-v30.js');timeline.setTimelineActive(screen==='timeline')}
  catch(e){console.error(e);$('loading').querySelector('strong').textContent='Game could not load. Return to the menu and retry.'}
  finally{timelineLoading=false}
 }
}
$('launchTimeline').addEventListener('focus',()=>menuChoice=0);$('launchPlayers').addEventListener('focus',()=>menuChoice=1);
$('launchTimeline').addEventListener('click',launchTimeline);
$('launchPlayers').addEventListener('click',()=>{setScreen('players');$('playerNext').focus({preventScroll:true})});
$('menuBack').addEventListener('click',()=>setScreen('home'));
$('homeButton').addEventListener('click',()=>setScreen('home'));
$('loadingMenu').addEventListener('click',()=>setScreen('home'));
$('menuFull').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}});
$('playerPrev').addEventListener('click',()=>go(-1));$('playerNext').addEventListener('click',()=>go(1));
window.addEventListener('resize',resizeStage);
let touch=null,swipeUntil=0;
stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touch={id:e.pointerId,x:e.clientX,y:e.clientY}});
stage.addEventListener('pointerup',e=>{if(!touch||touch.id!==e.pointerId)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.2){e.preventDefault();swipeUntil=performance.now()+400;go(dx<0?1:-1)}});
stage.addEventListener('pointercancel',()=>touch=null);
document.addEventListener('keydown',e=>{
 if(document.body.dataset.introActive==='true'||screen==='timeline'||e.altKey||e.ctrlKey||e.metaKey)return;
 if(screen==='players'){
  if(['ArrowLeft','a','A'].includes(e.key)){e.preventDefault();if(!e.repeat)go(-1)}
  else if(['ArrowRight','d','D'].includes(e.key)){e.preventDefault();if(!e.repeat)go(1)}
  else if(e.key==='Escape'||e.key==='Backspace'){e.preventDefault();setScreen('home')}
 }else if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();menuChoice=1-menuChoice;$(['launchTimeline','launchPlayers'][menuChoice]).focus({preventScroll:true})
 }
});
function menuGamepad(){
 if(screen!=='timeline'){
  let p;try{p=Array.from(navigator.getGamepads?.()||[]).find(Boolean)}catch{}
  if(p){
   const horizontal=p.buttons[14]?.pressed?-1:p.buttons[15]?.pressed?1:p.axes[0]||0;
   const vertical=p.buttons[12]?.pressed?-1:p.buttons[13]?.pressed?1:p.axes[1]||0;
   const dir=screen==='players'?(Math.abs(horizontal)>.55?Math.sign(horizontal):0):(Math.abs(vertical)> .55?Math.sign(vertical):Math.abs(horizontal)>.55?Math.sign(horizontal):0);
   const a=!!p.buttons[0]?.pressed,b=!!p.buttons[1]?.pressed;
   if(document.body.dataset.introActive==='true'){previousDir=dir;previousA=a;previousB=b;requestAnimationFrame(menuGamepad);return;}
   if(dir&&dir!==previousDir){if(screen==='players')go(dir);else{menuChoice=1-menuChoice;$(['launchTimeline','launchPlayers'][menuChoice]).focus({preventScroll:true})}}
   if(a&&!previousA&&screen==='home'){if(menuChoice===0)launchTimeline();else setScreen('players')}
   if(b&&!previousB&&screen==='players')setScreen('home');
   previousDir=dir;previousA=a;previousB=b;
  }else{previousDir=0;previousA=previousB=false}
 }
 requestAnimationFrame(menuGamepad)
}
requestAnimationFrame(menuGamepad);
