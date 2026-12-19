/* Standalone Node regression tests: application logic, not a real browser or hardware controller. */
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const base=path.join(__dirname,'..');
class Node {
 constructor(id=''){this.id=id;this.dataset={};this.hidden=false;this.children=[];this.attrs={};this.listeners={};this.style={setProperty(k,v){this[k]=v}};this.classList={_set:new Set(),toggle(k,v){v??=!this._set.has(k);if(v)this._set.add(k);else this._set.delete(k)},contains(k){return this._set.has(k)}};this.textContent='';this.scrollTop=0;}
 setAttribute(k,v){this.attrs[k]=String(v)} getAttribute(k){return this.attrs[k]} hasAttribute(k){return k in this.attrs||k in this}
 append(...n){this.children.push(...n)} appendChild(n){this.append(n)} replaceChildren(...n){this.children=n;this._html=''}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
 click(){for(const f of this.listeners.click||[])f({target:this})}
 focus(){document.activeElement=this} getBoundingClientRect(){return {width:1200,height:650}}
 querySelector(sel){return this.queries?.[sel]??new Node(sel)}
 querySelectorAll(sel){return this.queryArrays?.[sel]||[]}
 getClientRects(){return [{}]} decode(){return Promise.resolve()} closest(){return null}
 get innerHTML(){return this._html||''} set innerHTML(val){this._html=val}
}
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
const nodes=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new Node(m[1])]));
const opts=['summary','terms','players','timeline','map','quotes','social'].map((section,i)=>Object.assign(new Node('choice'+i),{dataset:{section}}));
nodes.caseOptions.queryArrays={button:opts};
nodes.playerStage.queries={'.fm-ring':new Node()};
const docEvents={};const document={getElementById:id=>nodes[id]||null,createElement:tag=>new Node(tag),body:{dataset:{}},addEventListener:(k,f)=>(docEvents[k]??=[]).push(f)};
const queue=[];let gp=null;
const context=vm.createContext({document,window:{addEventListener(){},caseSound:null},queueMicrotask,localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),performance:{now:()=>10000},requestAnimationFrame:f=>(queue.push(f),queue.length),cancelAnimationFrame(){},navigator:{getGamepads:()=>gp?[gp]:[]},console,aminPortraitURL:()=>Promise.resolve('data:image/png;base64,test'),showControls(){},controlsConsumeInput:()=>false});
const read=name=>fs.readFileSync(path.join(base,name),'utf8').replace(/^import[^\n]*\n/gm,'').replace(/^export\s+(?=(const|function))/gm,'').replace(/^export\s+\{[^}]+\};/gm,'');
vm.runInContext(read('case-content-v36.js')+'\n'+read('sound-ui-v37.js')+'\n'+read('menu-v37.js'),context);
const run=cmd=>vm.runInContext(cmd,context);
// Check every authentic directional sprite and all front portraits exist.
let roster=JSON.parse(run('JSON.stringify(roster)'));
assert.equal(roster.length,9);
for(const r of roster){assert(fs.existsSync(path.join(base,r.src)),r.src);for(const direction of ['front-right','right','back-right','back','back-left','left','front-left']){
 const v=r.newViews?(r.realViews?.includes(direction)?direction:direction.replace('left','right')):direction;
 const image=r.newViews?r.dir+'/'+v+'.webp':'menu-turntable-v22/'+r.id+'/'+v+'.webp';
 assert(fs.existsSync(path.join(base,image)),image);
}}
assert.equal(run("roster.find(p=>p.id==='nourhan').realViews.length"),7);assert.equal(run("roster.find(p=>p.id==='amin').realViews.length"),7);assert.equal(run("roster.find(p=>p.id==='amin').name"),'Amin Abobakr');assert.equal(run('roster.length'),9);assert.equal(run("roster.find(p=>p.id==='amin').dir"),'amin-v37');
assert.equal(nodes.menuFX.attrs['aria-pressed'],'true');nodes.menuFX.click();assert.equal(nodes.menuFX.attrs['aria-pressed'],'false');nodes.menuFX.click();assert.equal(nodes.menuFX.attrs['aria-pressed'],'true');
run("setScreen('players')");
const press=key=>{const e={key,target:{closest:()=>null},preventDefault(){},repeat:false};for(const listener of docEvents.keydown||[])listener(e)};
press('ArrowRight');press('ArrowRight');press('ArrowRight');
assert.equal(nodes.playerName.textContent,'Mina');press('Enter');assert.equal(run('screen'),'profile');assert.equal(nodes.profileTitle.textContent,'Mina');assert.equal(nodes.profileImage.alt,'Mina');assert.equal(nodes.profileName.textContent,'MINA');assert(nodes.profileBio.children.length);
press('Escape');assert.equal(run('screen'),'players');assert.equal(nodes.playerName.textContent,'Mina');
// Drive the registered gamepad polling callback with a synthetic standard controller.
gp={axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
function tap(n){gp.buttons[n].pressed=true;run('menuGamepad(15000)');gp.buttons[n].pressed=false;run('menuGamepad(15150)')}
tap(0);assert.equal(run('screen'),'profile');assert.equal(nodes.profileTitle.textContent,'Mina');tap(1);assert.equal(run('screen'),'players');
for(let i=0;i<9;i++){press('x');assert.equal(run('screen'),'profile');assert.equal(nodes.profileImage.alt,nodes.profileTitle.textContent);assert(nodes.profileBio.children.length||nodes.profileBio.innerHTML.length);press('Escape');press('ArrowRight')}
assert.equal(nodes.playerName.textContent,'Mina');
assert.equal(nodes.sectionPresenterCredit.textContent,'Presented by Shehata');
run("setScreen('home')");assert.equal(nodes.playerName.textContent,'Mohamed Salah');assert.equal(run('current'),0);
run("setScreen('players')");assert.equal(nodes.sectionPresenterCredit.textContent,'Presented by Shehata');
run("setScreen('home');activeChapter='summary';casePage=2;mapOverview=true;setScreen('case')");assert.equal(nodes.sectionPresenterCredit.textContent,'Presented by Nourhan');run("setScreen('home')");assert.equal(run('casePage'),0);assert.equal(run('mapOverview'),false);
run("activeChapter='terms';casePage=0;setScreen('case')");assert.equal(nodes.sectionPresenterCredit.textContent,'Presented by Shehata');run("setScreen('home')");
run("activeChapter='quotes';casePage=0;setScreen('case')");assert.equal(nodes.sectionPresenterCredit.textContent,'Presented by Darin');assert(nodes.casePresenter.hidden);run("setScreen('home');activeChapter='social';casePage=0;setScreen('case')");assert.equal(nodes.sectionPresenterCredit.textContent,'Presented by Raneem');assert(nodes.casePresenter.hidden);run("setScreen('home')");
// isolated map DOM: verify every selection centers the active marker and locks to the right label.
const ids=['worldMap','mapPlane','placeTitle','placeEra','placeDescription','mapViewToggle'];const mapNodes=Object.fromEntries(ids.map(id=>['#'+id,new Node(id)]));
const mapPins=Array.from({length:8},()=>new Node());const locations=Array.from({length:8},()=>new Node());
mapNodes['#worldMap'].queryArrays={'.world-pin':mapPins};
const parent=new Node('mapParent');parent.queries=mapNodes;parent.queryArrays={'.place-list button':locations};context.mapParent=parent;
let transforms=[];
for(let i=0;i<8;i++){run('updateMapPage(mapParent,'+i+',false)');const pin=mapPins[i];assert(pin.classList.contains('active'));assert.equal(pin.attrs['aria-current'],'true');assert.equal(pin.tabIndex,0);assert(Math.abs(parseFloat(pin.style.left)-50)<0.001);assert(Math.abs(parseFloat(pin.style.top)-50)<0.001);assert.equal(mapNodes['#worldMap'].dataset.overview,'false'); assert.equal(mapNodes['#placeTitle'].textContent.trim(),run('places['+i+'][0]'));transforms.push(mapNodes['#mapPlane'].style.transform)}
assert.equal(new Set(transforms).size,8);
run('updateMapPage(mapParent,6,true)');assert.equal(mapNodes['#worldMap'].dataset.overview,'true');assert.match(mapNodes['#mapPlane'].style.transform,/scale\(1\)/);assert(mapPins.every(pin=>pin.tabIndex===0));
console.log('PASS: nine roster assets, keyboard and mocked controller profile navigation, all eight location camera transforms & overview');
