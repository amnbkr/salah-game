import {uiSound,uiEffectsEnabled,toggleUIEffects,installClickSounds} from './sound-ui-v37.js';
import {showControls,controlsConsumeInput} from './controls-v37.js';
import {chapters,guides,renderCasePage,updateMapPage} from './case-content-v36.js';
import {aminPortraitURL} from './guide-render-v37.js';
const asset=s=>globalThis.roadAsset?.(s)||s;
let aminFrontURL=null;
const aminFrontTask=aminPortraitURL().then(url=>{aminFrontURL=url;const homePortrait=document.getElementById('aminHomePortrait');if(homePortrait)homePortrait.src=url;return url}).catch(()=>null);

const $=id=>document.getElementById(id);
const profileScreen=$('playerCardScreen');
const root=$('frontMenu'),home=$('homeScreen'),players=$('playersScreen'),stage=$('playerStage'),game=$('game');
const roster=[
 {name:'Mohamed Salah',short:'SALAH',role:'Egypt · Forward',height:1,id:'salah',src:'menu-art/salah.webp',brief:'Egyptian forward and the central case decision maker: balancing sporting ambition, guaranteed compensation and commercial brand value.'},
 {name:'Amin Abobakr',short:'AMIN',role:'Presentation team · Timeline',height:1.065,id:'amin',src:'amin-v23/front-hd.webp',dir:'amin-v37',newViews:true,realViews:['front-left','left','back-left','back','back-right','right','front-right'],brief:'Guides the audience through Salah’s career milestones from Nagrig to the 2022 contract decision.'},
 {name:'Nourhan',short:'NOURHAN',role:'Presentation team · Executive summary',height:.94,id:'nourhan',src:'nourhan-v26/front-hd.webp',dir:'nourhan-v26',newViews:true,realViews:['front-left','left','back-left','back','back-right','right','front-right'],brief:'Presents the business case: elite talent management, strategic partnership and value creation.'},
 {name:'Mina',short:'MINA',role:'Presentation team · Map',height:1.01,id:'mina',src:'kit-v36/mina/front.webp',dir:'kit-v36/mina',newViews:true,realViews:['front-left'],brief:'Introduces the geography of Salah’s journey, from Egypt through Europe, and his Colombian representation connection.'},
 {name:'Shehata',short:'SHEHATA',role:'Presentation team · Terms & Players',height:1.025,id:'shehata',src:'kit-v33/shehata/front.webp',dir:'kit-v34/shehata',newViews:true,realViews:['front-left'],brief:'Explains football institutions, definitions and the people involved in the case.'},
 {name:'Sadio Mané',short:'MANÉ',role:'Senegal · Forward',height:.99,id:'mane',src:'menu-art/mane.webp',brief:'A key Liverpool attacker alongside Salah in Klopp’s squad. His 2022 departure helps frame the club’s talent-retention dilemma.'},
 {name:'Jürgen Klopp',short:'KLOPP',role:'Manager · Liverpool era',height:1.075,id:'klopp',src:'menu-art/klopp.webp',brief:'Liverpool’s manager during the 2022 negotiation. His team strategy depended on retaining elite contributors while protecting squad balance.'},
 {name:'Ramy Abbas Issa',short:'ABBAS',role:'Lawyer · Salah’s representative',height:1.02,id:'abbas',src:'players-v33/abbas/front.webp',dir:'players-v33/abbas',newViews:true,brief:'Salah’s lawyer and agent, responsible for contract negotiations, commercial deals and image rights. Their partnership rests on trust and aligned interests.'},
 {name:'Arne Slot',short:'SLOT',role:'Head coach · From June 2024',height:1.055,id:'slot',src:'players-v33/slot/front.webp',dir:'players-v33/slot',newViews:true,brief:'Klopp’s successor, appointed in 2024 after the case’s June 2022 decision. He represents the club’s post-case leadership context.'}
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
  if(j===0)img.src=asset(p.src);else if(p.newViews){const real=p.realViews?.includes(direction);const v=real?direction:direction.replace('left','right');img.dataset.src=p.dir+'/'+v+'.webp';if(!real&&direction.includes('left'))img.style.transform='translateX(-50%) scaleX(-1)';}else if(p.guest){
   const view=direction==='back'?'back-right':direction.replace('left','right');
   img.dataset.src='guests-v29/'+p.id+'/'+view+'.webp';
   if(direction.includes('left'))img.style.transform='translateX(-50%) scaleX(-1)';
  }else img.dataset.src=p.dir?p.dir+'/'+direction+'.webp':'menu-turntable-v22/'+p.id+'/'+direction+'.webp';
  if(p.id==='amin'){img.dataset.aminView=j===0?'front':p.realViews?.includes(direction)?direction:direction.replace('left','right');img.dataset.aminSrc=j===0?p.src:img.dataset.src}
  portrait.append(img);return img;
 });
 portraitViews.push(views);btn.dataset.facing='front';btn.dataset.viewIndex='0';btn.style.visibility='hidden';
 const label=document.createElement('span');label.className='name-chip';label.textContent=p.short;btn.append(portrait,label);
 btn.addEventListener('click',()=>{if(performance.now()>=swipeUntil){if(i===current)openProfile();else {sound(i>current?'down':'up');select(i)}}});
 stage.append(btn);nodes.push(btn);
 const dot=document.createElement('button');dot.type='button';dot.className='fm-dot';dot.setAttribute('aria-label','Select '+p.name);dot.setAttribute('aria-current',String(i===0));dot.addEventListener('click',()=>{sound(i>current?'down':'up');select(i)});$('playerDots').append(dot);dots.push(dot);
}
function prepareGallery(){
 if(galleryReady)return Promise.resolve();
 if(galleryLoading)return galleryLoading;
 galleryStatus.hidden=false;galleryStatus.textContent='Preparing players…';
 galleryLoading=Promise.all(portraitViews.flat().map(async img=>{
  if(img.dataset.aminSrc){try{img.src=await aminPortraitURL(img.dataset.aminSrc,img.dataset.aminView)}catch{img.src=asset(img.dataset.aminSrc)}}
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
 personH=Math.min(height*(width<560?.69:.74),width*.47);
 stage.style.setProperty('--person-height',personH+'px');place();
}
function place(){
 const r=Math.min(width*.455,height*1.05),cx=width*.50;
 const front=height*.93,depth=Math.min(height*.205,personH*.45);
 const ring=stage.querySelector('.fm-ring');
 Object.assign(ring.style,{left:(cx-r)+'px',top:(front-depth*2)+'px',width:(r*2)+'px',height:(depth*2)+'px',transform:'none'});

 for(let i=0;i<roster.length;i++){
  // Spread the seven resting positions across the ellipse to avoid overlapping silhouettes.
  const phase=i*step-angle;
  const t=phase-.10*Math.sin(phase)-.06*Math.sin(2*phase)+.04*Math.sin(3*phase);
  const near=(Math.cos(t)+1)*.5;
  const size=(.38+.62*near)*roster[i].height,x=cx+Math.sin(t)*r,y=front-(1-Math.cos(t))*depth;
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
 if(!delta){renderPlayerBrief();return;}
 current=next;from=angle;target+=delta*step;started=performance.now();
 if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(animate);
 renderPlayerBrief();
 nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===current)));dots.forEach((n,j)=>n.setAttribute('aria-current',String(j===current)));
}
function renderPlayerBrief(){$('playerName').textContent=roster[current].name;$('playerRole').textContent=roster[current].role;$('playerOpen').setAttribute('aria-label','View profile for '+roster[current].name);}
function go(d){select(current+d,d)}
renderPlayerBrief();
const personDetails={
  amin:['Timeline','Amin guides the audience through Salah’s journey, from childhood in Nagrig through the club milestones and the 2022 contract renewal. The timeline uses the stadium to connect each era with its business lessons.'],
  nourhan:['Executive summary','Nourhan introduces the strategic dilemma: elite talent management, the role of representation, and the value created by exceptional sporting performance and commercial recognition.'],
  mina:['Map','Mina presents the locations that connect Salah’s rise from Egypt to European football, and the international context of Ramy Abbas’s representation.'],
  shehata:['Abbreviations and Players','Shehata explains key football institutions and definitions, then introduces the people whose roles shape the case.']
};
function renderProfile(){
 const person=roster[current],i=chapters.characters.pages.findIndex(p=>p.title===person.name);
 $('profileImage').src=person.id==='amin'&&aminFrontURL?aminFrontURL:asset(person.src);$('profileImage').alt=person.name;
 if(person.id==='amin'&&!aminFrontURL)aminFrontTask.then(url=>{if(url&&$('profileImage').alt===person.name)$('profileImage').src=url});
 $('profileName').textContent=person.short;
 $('profileTitle').textContent=person.name;$('profileRole').textContent=person.role;
 $('profileCount').textContent=String(current+1).padStart(2,'0')+' / '+String(roster.length).padStart(2,'0');
 const body=$('profileBio');body.replaceChildren();
 if(i>=0){body.innerHTML=chapters.characters.pages[i].body}
 else{const [section,desc]=personDetails[person.id]||['Presentation team',person.brief];const p=document.createElement('p');p.textContent=desc;const label=document.createElement('div');label.className='profile-presentation';label.textContent='Presentation section · '+section;body.append(p,label)}
 $('profileContent').scrollTop=0;
}
function openProfile(){if(screen!=='players')return;sound('select');setScreen('profile')}
function profileStep(d){sound(d>0?'down':'up');current=(current+d+roster.length)%roster.length;angle=current*step;target=angle;from=angle;nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===current)));dots.forEach((n,j)=>n.setAttribute('aria-current',String(j===current)));renderPlayerBrief();renderProfile()}
const caseScreen=$('caseScreen'),options=[...$('caseOptions').querySelectorAll('button')];
let activeChapter='summary',casePage=0,mapOverview=false,audioContext=null,previousTriangle=false,repeatAt=0;
function sound(kind='select'){uiSound(kind)}
const fx=$('menuFX');
function syncFX(){fx.setAttribute('aria-pressed',String(uiEffectsEnabled()));fx.setAttribute('aria-label',uiEffectsEnabled()?'Mute interface sounds':'Enable interface sounds');fx.title=uiEffectsEnabled()?'Interface sounds on':'Interface sounds off';$('fxState').textContent=uiEffectsEnabled()?'FX on':'FX off'}
fx.addEventListener('click',()=>{toggleUIEffects();syncFX()});syncFX();
installClickSounds();
window.caseSound=sound;
function selectHome(i,focus=true){
 menuChoice=(i+options.length)%options.length;options.forEach((b,j)=>{b.classList.toggle('selected',j===menuChoice);b.setAttribute('aria-current',String(j===menuChoice))});
 if(focus&&screen==='home')options[menuChoice].focus({preventScroll:true});
}
function renderChapter(){
 const chapter=chapters[activeChapter],guide=chapter.guide;
 $('caseKicker').textContent='MO SALAH · HBS CASE 9-524-031';
 $('caseTitle').textContent=chapter.title;$('casePage').textContent=String(casePage+1).padStart(2,'0')+' / '+String(chapter.pages.length).padStart(2,'0');
 const hasPortrait=Boolean(guides[guide]);
 $('casePresenter').hidden=!hasPortrait;
 if(hasPortrait){$('casePresenterImage').src=asset(guides[guide]);$('casePresenterImage').alt=guide;$('casePresenterName').textContent=guide}
 const content=$('caseContent');
 if(activeChapter==='map'){
  if(!content.querySelector('#worldMap')){
   content.innerHTML=renderCasePage(activeChapter,casePage);
   // Paint the full map first for a smooth first-arrival camera move.
   updateMapPage(content,casePage,true);
   requestAnimationFrame(()=>requestAnimationFrame(()=>{if(screen==='case'&&activeChapter==='map')updateMapPage(content,casePage,mapOverview)}));
   content.querySelectorAll('[data-place]').forEach(b=>b.addEventListener('click',()=>{sound('select');casePage=+b.dataset.place;mapOverview=false;renderChapter()}));
   $('mapViewToggle').addEventListener('click',toggleMapView);
  }else updateMapPage(content,casePage,mapOverview);
 }else content.innerHTML=renderCasePage(activeChapter,casePage);
 content.scrollTop=0;
 $('casePrev').disabled=casePage===0;$('caseNext').textContent=casePage===chapter.pages.length-1?'Main menu':'Next  ›';
 $('caseHint').textContent=activeChapter==='map'?'← → Locations · O Overview · ✕ Next · ○ Back':activeChapter==='characters'?'← → Navigate · △ Lineup · ○ Back':'← → Navigate · ✕ Next · ○ Back';

 $('openLineup')?.addEventListener('click',()=>{sound('select');setScreen('players')});
}
function toggleMapView(){if(screen!=='case'||activeChapter!=='map')return;mapOverview=!mapOverview;sound('select');updateMapPage($('caseContent'),casePage,mapOverview)}
function resetLineup(){
 if(raf){cancelAnimationFrame(raf);raf=0}
 current=0;target=0;angle=0;from=0;started=0;
 nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===0)));dots.forEach((n,j)=>n.setAttribute('aria-current',String(j===0)));renderPlayerBrief();
}
function setScreen(next){
 const before=screen;
 if(next==='home'&&before!=='home'){resetLineup();casePage=0;mapOverview=false;$('caseContent').scrollTop=0;$('profileContent').scrollTop=0}
 screen=next;root.dataset.screen=next;
 root.hidden=next==='timeline';game.hidden=next!=='timeline';home.hidden=next!=='home';players.hidden=next!=='players';caseScreen.hidden=next!=='case';profileScreen.hidden=next!=='profile';$('menuBack').hidden=next==='home'||next==='timeline';$('menuBack').textContent=next==='profile'?'‹  Players':'‹  Main menu';$('menuBack').setAttribute('aria-label',next==='profile'?'Return to Players':'Return to main menu');
 const credit=$('sectionPresenterCredit');const presenter=next==='players'||next==='profile'?'Shehata':next==='case'?chapters[activeChapter]?.guide:null;credit.hidden=!presenter;credit.textContent=presenter?'Presented by '+presenter:'';
 if(next==='players'){resizeStage();requestAnimationFrame(resizeStage);prepareGallery();$('playerOpen').focus({preventScroll:true})}
 else if(raf){cancelAnimationFrame(raf);raf=0;angle=target}
 if(next==='home')selectHome(menuChoice);
 if(next==='profile'){renderProfile();$('profileContent').focus({preventScroll:true})}
 if(next==='case'){$('caseContent').replaceChildren();renderChapter();$('caseContent').focus({preventScroll:true})}
 if(timeline)timeline.setTimelineActive(next==='timeline');
}
async function launchTimeline(){
 setScreen('timeline');if(timelineLoading)return;
 if(!timeline){
  timelineLoading=true;
  try{timeline=await import('./timeline-career-v37.js');timeline.setTimelineActive(screen==='timeline')}
  catch(e){console.error(e);$('loading').querySelector('strong').textContent='Game could not load. Return to the menu and retry.'}
  finally{timelineLoading=false}
 }
}
function openChoice(){sound('select');const choice=options[menuChoice].dataset.section;if(choice==='timeline'){launchTimeline();return}if(choice==='players'){setScreen('players');return}activeChapter=choice;casePage=0;mapOverview=false;setScreen('case')}
function back(){sound('back');setScreen(screen==='profile'?'players':'home')}
function chapterStep(d){
 const next=casePage+d,len=chapters[activeChapter].pages.length;
 if(next>=len){back();return}
 if(next<0)return;
 sound(d>0?'down':'up');casePage=next;mapOverview=false;renderChapter();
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
$('playerOpen').addEventListener('click',openProfile);$('profileBack').addEventListener('click',back);$('profilePrev').addEventListener('click',()=>profileStep(-1));$('profileNext').addEventListener('click',()=>profileStep(1));
$('playerPrev').addEventListener('click',()=>{sound('up');go(-1)});$('playerNext').addEventListener('click',()=>{sound('down');go(1)});
window.addEventListener('resize',resizeStage);
let touch=null,swipeUntil=0;
stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touch={id:e.pointerId,x:e.clientX,y:e.clientY}});
stage.addEventListener('pointerup',e=>{if(!touch||touch.id!==e.pointerId)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.2){e.preventDefault();swipeUntil=performance.now()+400;sound(dx<0?'down':'up');go(dx<0?1:-1)}});
stage.addEventListener('pointercancel',()=>touch=null);
$('menuControls').addEventListener('click',menuControls);
function menuControls(){
 const music=root.querySelector('[data-music-toggle]'),entries=[
  {label:'Music on / off',target:music,key:'M'},
  {label:'Interface sounds on / off',id:'menuFX',key:'U'},
  {label:'Full screen',id:'menuFull',key:'F'},
  {label:'Replay opening cinematic',id:'replayIntro',key:'R',handler:()=>$('replayIntro').click()},
 ];
 if(screen!=='home')entries.push({label:screen==='profile'?'Back to Players':'Main menu',id:'menuBack',key:'Esc'});
 if(screen==='profile')entries.push({label:'Previous profile',id:'profilePrev',key:'← / A'},{label:'Next profile',id:'profileNext',key:'→ / D'});
 if(screen==='players')entries.push({label:'View selected profile',id:'playerOpen',key:'X / Enter'},{label:'Previous player',id:'playerPrev',key:'← / A'},{label:'Next player',id:'playerNext',key:'→ / D'});
 if(screen==='case'&&activeChapter==='map')entries.push({label:'Map overview / focus',id:'mapViewToggle',key:'O'});
 if(screen==='case')entries.push({label:'Previous page',id:'casePrev',key:'← / A'},{label:'Next page',id:'caseNext',key:'→ / D'});
 showControls('Keyboard: arrows or WASD navigate; X / Enter selects; Esc returns; T opens these controls.',entries)
}
function navigate(d){if(screen==='home'){sound(d>0?'down':'up');selectHome(menuChoice+d)}else if(screen==='players'){sound(d>0?'down':'up');go(d)}else if(screen==='profile')profileStep(d);else if(screen==='case')chapterStep(d)}
document.addEventListener('keydown',e=>{
 if(document.body.dataset.introActive==='true'||screen==='timeline'||controlsConsumeInput()||e.altKey||e.ctrlKey||e.metaKey)return;
 const key=e.key;
 if(!e.repeat&&['t','T','f','F','m','M','r','R','u','U'].includes(key)){e.preventDefault();if(key.toLowerCase()==='t')menuControls();else if(key.toLowerCase()==='f')$('menuFull').click();else if(key.toLowerCase()==='m')root.querySelector('[data-music-toggle]').click();else if(key.toLowerCase()==='u')fx.click();else if(screen==='home')$('replayIntro').click();return}
 if(!e.repeat&&(key==='o'||key==='O')&&screen==='case'&&activeChapter==='map'){e.preventDefault();toggleMapView();return}
 if(key==='Escape'||key==='Backspace'){if(screen!=='home'){e.preventDefault();back()}return}
 if(screen==='home'&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','w','W','s','S'].includes(key)){e.preventDefault();navigate(['ArrowUp','ArrowLeft','w','W'].includes(key)?-1:1);return}
 if(screen==='home'&&['Enter',' ','x','X'].includes(key)){if(!['x','X'].includes(key)&&e.target.closest('button')&&!options.includes(e.target.closest('button')))return;e.preventDefault();if(!e.repeat)openChoice();return}
 if((screen==='players'||screen==='case'||screen==='profile')&&['ArrowLeft','a','A','ArrowRight','d','D'].includes(key)){e.preventDefault();if(!e.repeat)navigate(['ArrowLeft','a','A'].includes(key)?-1:1);return}
 if((screen==='case'||screen==='profile')&&['ArrowUp','ArrowDown'].includes(key)){e.preventDefault();$(screen==='profile'?'profileContent':'caseContent').scrollBy({top:key==='ArrowDown'?90:-90,behavior:'smooth'});return}
 if(screen==='case'&&['Enter','x','X',' '].includes(key)&&(['x','X'].includes(key)||!e.target.closest('button,a'))){e.preventDefault();if(!e.repeat)chapterStep(1)}
 if(screen==='players'&&['x','X','Enter',' '].includes(key)){if(!['x','X'].includes(key)&&e.target.closest('button')&&e.target.closest('button')!==$('playerOpen'))return;e.preventDefault();if(!e.repeat)openProfile();return}
 if(screen==='profile'&&['x','X','Enter',' '].includes(key)){if(!['x','X'].includes(key)&&e.target.closest('button,a'))return;e.preventDefault();if(!e.repeat)back()}
});
function menuGamepad(t){
 let p;try{p=Array.from(navigator.getGamepads?.()||[]).find(Boolean)}catch{}
 if(p){
  const h=p.buttons[14]?.pressed?-1:p.buttons[15]?.pressed?1:p.axes[0]||0,v=p.buttons[12]?.pressed?-1:p.buttons[13]?.pressed?1:p.axes[1]||0;
  const dir=screen==='home'?(Math.abs(v)>.55?Math.sign(v):Math.abs(h)>.55?Math.sign(h):0):(Math.abs(h)>.55?Math.sign(h):0);
  const a=!!p.buttons[0]?.pressed,b=!!p.buttons[1]?.pressed,tri=!!p.buttons[3]?.pressed;
  if(screen!=='timeline'&&document.body.dataset.introActive!=='true'&&!controlsConsumeInput()){
   if(dir&&(dir!==previousDir||t>repeatAt&&screen==='home')){navigate(dir);repeatAt=t+(dir!==previousDir?360:160)}
   if((screen==='case'||screen==='profile')&&Math.abs(v)>.55&&!dir)$(screen==='profile'?'profileContent':'caseContent').scrollTop+=v*8;
   if(a&&!previousA){if(screen==='home')openChoice();else if(screen==='case')chapterStep(1);else if(screen==='players')openProfile();else if(screen==='profile')back()}
   if(b&&!previousB&&screen!=='home')back();
   if(tri&&!previousTriangle)menuControls()
  }
  previousDir=dir;previousA=a;previousB=b;previousTriangle=tri;
 }else{previousDir=0;previousA=previousB=previousTriangle=false}
 requestAnimationFrame(menuGamepad);
}
requestAnimationFrame(menuGamepad);
