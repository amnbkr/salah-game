const $=id=>document.getElementById(id);
const layer=$('quickLayer'),actions=$('quickActions'),legend=$('quickLegend');
let suppressedUntil=0,items=[],chosen=0,restore=null,openedFrom=null,closeCallback=null,previousDir=0,previousA=false,previousB=false,previousT=false;
const isVisible=e=>!!e&&!e.hidden&&!(e.closest('[hidden]'))&&!!e.getClientRects().length;
export function controlsOpen(){return !layer.hidden}
export function controlsConsumeInput(){return controlsOpen()||performance.now()<suppressedUntil}
function select(i,focus=true){
 if(!items.length)return;chosen=(i+items.length)%items.length;
 items.forEach((e,j)=>{e.classList.toggle('selected',j===chosen);e.setAttribute('aria-current',String(j===chosen))});if(focus)items[chosen].focus({preventScroll:false});
}
export function closeControls(){
 if(layer.hidden)return;window.caseSound?.('back');layer.hidden=true;suppressedUntil=performance.now()+280;if(openedFrom)openedFrom.inert=false;
 const c=closeCallback;closeCallback=null;c?.();if(restore&&isVisible(restore))restore.focus({preventScroll:true});
}
export function showControls(context,ids,{onOpen,onClose}={}){
 if(!layer.hidden){closeControls();return}
 window.caseSound?.('select');
 restore=document.activeElement;openedFrom=$('gameIntro').hidden?($('game').hidden?$('frontMenu'):$('game')):$('gameIntro');
 openedFrom.inert=true;closeCallback=onClose;onOpen?.();layer.hidden=false;actions.replaceChildren();items=[];
 ids.forEach(({label,id,key,handler,target})=>{
  const original=id?$(id):null;if(id&&!original)return;if(original&&(original.hidden||original.closest('[hidden]')||original.disabled))return;
  const b=document.createElement('button');b.type='button';b.className='quick-action';
  const t=document.createElement('span');t.textContent=label;const kb=document.createElement('kbd');kb.textContent=key||'X / Enter';b.append(t,kb);
  b.addEventListener('focus',()=>select(items.indexOf(b),false));
  b.addEventListener('click',()=>{window.caseSound?.('select');closeControls();if(handler)handler();else if(target)target.click();else original?.click()});
  actions.append(b);items.push(b);
 });
 legend.textContent=context;
 select(0);const p=Array.from(navigator.getGamepads?.()||[]).find(Boolean);previousA=!!p?.buttons[0]?.pressed;previousB=!!p?.buttons[1]?.pressed;previousT=!!p?.buttons[3]?.pressed;previousDir=0;
}
$('quickClose').addEventListener('click',closeControls);
document.addEventListener('keydown',e=>{
 if(layer.hidden)return;const k=e.key.toLowerCase();if(['t','escape','backspace','arrowup','arrowdown','arrowleft','arrowright','w','s','a','d','x','enter',' '].includes(k)){
  e.preventDefault();e.stopImmediatePropagation();
  if(['escape','backspace','t'].includes(k)){if(!e.repeat)closeControls()}
  else if(['arrowup','arrowleft','w','a'].includes(k)){window.caseSound?.('up');select(chosen-1)}
  else if(['arrowdown','arrowright','s','d'].includes(k)){window.caseSound?.('down');select(chosen+1)}
  else if(!e.repeat){if(document.activeElement===$('quickClose'))closeControls();else items[chosen]?.click()}
 }
},true);
function poll(){
 let p;try{p=Array.from(navigator.getGamepads?.()||[]).find(Boolean)}catch{}
 if(p){
  const a=!!p.buttons[0]?.pressed,b=!!p.buttons[1]?.pressed,t=!!p.buttons[3]?.pressed,v=p.buttons[12]?.pressed?-1:p.buttons[13]?.pressed?1:p.axes[1]||0,h=p.buttons[14]?.pressed?-1:p.buttons[15]?.pressed?1:p.axes[0]||0,dir=Math.abs(v)>.55?Math.sign(v):Math.abs(h)>.55?Math.sign(h):0;
  if(!layer.hidden){
   if(dir&&dir!==previousDir){window.caseSound?.(dir>0?'down':'up');select(chosen+dir)}
   if(a&&!previousA)items[chosen]?.click();
   if((b&&!previousB)||(t&&!previousT))closeControls();
  }
  previousDir=dir;previousA=a;previousB=b;previousT=t;
 }else previousDir=0,previousA=false,previousB=false,previousT=false;
 requestAnimationFrame(poll);
}requestAnimationFrame(poll);
