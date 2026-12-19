/* Unit-level input and state regression with lightweight DOM/render fixtures. */
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const base=path.join(__dirname,'..'),html=fs.readFileSync(path.join(base,'index.html'),'utf8');
const ctx=new Proxy({},{get:(t,k)=>t[k]||(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
class Node{
 constructor(id=''){this.id=id;this.children=[];this.dataset={};this.listeners={};this.attrs={};this.style={setProperty(k,v){this[k]=v}};this.hidden=false;this.inert=false;this.className='';this.classList={add(){}};this.textContent='';}
 append(...n){this.children.push(...n)} replaceChildren(...n){this.children=n}
 get firstChild(){return this.children[0]} get firstElementChild(){return this.children[0]} get lastElementChild(){return this.children.at(-1)}
 setAttribute(k,v){this.attrs[k]=String(v)} getAttribute(k){return this.attrs[k]}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)} click(){for(const f of this.listeners.click||[])f({target:this})}
 querySelector(k){this.selectors??={};return this.selectors[k]??=new Node(k)}
 querySelectorAll(){return []} getContext(){return ctx} focus(){document.activeElement=this}
 hasPointerCapture(){return false} releasePointerCapture(){} getAnimations(){return []} animate(){}
}
const nodes=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new Node(m[1])]));
nodes.continue.append(new Node('button label'));nodes.heroTag.selectors={b:new Node('era tag')};
const docEvents={},document={getElementById:k=>nodes[k],createElement:k=>new Node(k),querySelectorAll:()=>[],addEventListener:(k,f)=>(docEvents[k]??=[]).push(f),title:''};
let pad=null;
const sandbox=vm.createContext({document,window:{addEventListener(){},caseSound(){},innerWidth:1600,innerHeight:900},performance:{now:()=>10000},matchMedia:()=>({matches:false}),navigator:{getGamepads:()=>pad?[pad]:[]},requestAnimationFrame:()=>0,console,controlsConsumeInput:()=>false,controlsOpen:()=>false,showControls(){},devicePixelRatio:1});
const read=n=>fs.readFileSync(path.join(base,n),'utf8').replace(/^import[^\n]*\n/gm,'').replace(/^export\s+(?=(const|function|class))/gm,'').replace(/^export\s+\{[^}]+\};/gm,'');
const src=read('run-engine-v33.js')+'\n'+read('era-engine-v10.js')+'\n'+read('timeline-data.js')+'\n'+read('timeline-career-v37.js').replace(/\nboot\(\);\s*$/,'');
vm.runInContext(src,sandbox);
const run=s=>vm.runInContext(s,sandbox);
run("ready=true;eraMedia=eras.map(()=>({bg:{src:'fixture'},idle:{width:20,height:80},idleRect:[0,0,20,80]}));render=function(){syncEra(false);renderState={cam:cameraX,x:run.x,depth:run.depth,moving}};drawPlayers=function(){};buildMarkers();syncEra(false)");
const press=(key,repeat=false)=>{const e={key,repeat,target:{tagName:'DIV'},preventDefault(){}};for(const f of docEvents.keydown)f(e)};
let time=10000;
const tick=(n=1)=>{for(let i=0;i<n;i++){time+=16;run('loop('+time+')')}};
const untilGate=i=>{for(let a=0;a<700&&run('pendingGate')!==i;a++)tick();assert.equal(run('pendingGate'),i,'stop at gate '+i);assert.equal(run('run.x'),run('run.gates['+i+']'));assert.equal(run('run.speed'),0);assert.equal(run('run.autotarget'),null)};
const getPosition=()=>run('run.x');
assert.equal(run('currentStage()'),0);press('x');assert.equal(run('slideIndex'),0);assert.equal(run('mode'),'slide');press('x');assert.equal(run('mode'),'run');assert.equal(getPosition(),0);assert.equal(run('run.autotarget'),null);
// Arrow taps navigate one stage at a time, without requiring the brief.
press('ArrowRight');untilGate(0);const at0=getPosition();
press('ArrowRight',true);tick(70);assert.equal(getPosition(),at0);
press('ArrowRight');untilGate(1);assert.equal(run('run.discovered.size'),1);
assert.equal(nodes.game.dataset.era,'mokawloon');
press('x');assert.equal(run('slideIndex'),1);assert.equal(run('mode'),'slide');const position=getPosition();press('x');assert.equal(run('mode'),'run');assert.equal(getPosition(),position);assert.equal(run('run.autotarget'),null);
press('x');assert.equal(run('slideIndex'),1);press('Escape');
// Allow brief off station, with the region/kit currently on screen.
press('ArrowRight');tick(24);assert(getPosition()>position);assert.equal(run('currentStage()'),1);press('x');assert.equal(run('slideIndex'),1);const mid=getPosition();press('x');assert.equal(getPosition(),mid);assert.equal(run('run.autotarget'),null);
press('ArrowRight');tick(64);assert.equal(run('currentStage()'),2);assert.equal(nodes.game.dataset.era,'basel');press('x');assert.equal(run('slideIndex'),2);press('Escape');press('ArrowRight');untilGate(2);
// All remaining forward and backward arrivals, reviews optional, stop each time.
for(let i=3;i<12;i++){press('ArrowRight');untilGate(i)}
assert.equal(nodes.game.dataset.era,'liverpool');press('x');assert.equal(run('slideIndex'),11);assert.match(nodes.continue.firstChild.textContent,/Main menu/);press('Escape');
for(let i=10;i>=0;i--){press('ArrowLeft');untilGate(i)}
assert.equal(nodes.game.dataset.era,'nagrig');assert.equal(run('run.discovered.size'),4);
// D-pad hold never bypasses a stop; releasing and tapping is enough to continue.
pad={axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};tick();
pad.buttons[15].pressed=true;untilGate(1);const x1=getPosition();tick(130);assert.equal(getPosition(),x1);
pad.buttons[15].pressed=false;tick();pad.buttons[15].pressed=true;untilGate(2);pad.buttons[15].pressed=false;tick();
pad.buttons[0].pressed=true;tick();assert.equal(run('slideIndex'),2);assert.equal(run('mode'),'slide');pad.buttons[0].pressed=false;tick();pad.buttons[0].pressed=true;tick();assert.equal(run('mode'),'run');pad.buttons[0].pressed=false;tick();
pad.axes[0]=1;untilGate(3);const x3=getPosition();tick(130);assert.equal(getPosition(),x3);pad.axes[0]=0;tick();pad.axes[0]=-1;untilGate(2);pad.axes[0]=0;tick();
// Exit from inside a slide resets pitch, discovered milestones, camera, overlays, presenter and input.
run("view='wide';presenterVisible=false;presenterTime=12");press('x');assert.equal(run('mode'),'slide');
run("setTimelineActive(false)");assert.equal(getPosition(),0);assert.equal(run('run.discovered.size'),0);assert.equal(run('mode'),'run');assert.equal(run('view'),'close');assert.equal(run('presenterVisible'),true);assert.equal(run('presenterTime'),0);assert.equal(run('pendingGate'),null);assert(nodes.slideOverlay.hidden);assert(nodes.mapOverlay.hidden);assert(!nodes.hud.inert);assert.equal(nodes.progressText.textContent,'0 / 12');assert.equal(nodes.game.dataset.era,'nagrig');
run("setTimelineActive(true)");assert.equal(getPosition(),0);assert.equal(run('currentStage()'),0);
press('ArrowRight');untilGate(0);press('g');assert.equal(run('mode'),'map');run('setTimelineActive(false)');assert.equal(run('mode'),'run');assert(nodes.mapOverlay.hidden);assert.equal(getPosition(),0);
console.log('PASS: 12 forward + 11 backward stops, optional stage presentations, current-kit regional briefs, D-pad and analog neutral gate lock, full timeline reset.');
