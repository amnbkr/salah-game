export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export class TimelineRun {
 constructor(count){this.gates=Array.from({length:count},(_,i)=>7+i*11.5);this.end=this.gates.at(-1)+7;this.reset()}
 reset(){this.x=0;this.depth=0;this.speed=0;this.face=1;this.discovered=new Set();this.autotarget=null}
 get next(){return this.gates.findIndex((x,i)=>!this.discovered.has(i))}
 get progress(){return this.discovered.size/this.gates.length}
 nearest(radius=1.5){let best=-1,dist=radius;for(let i=0;i<this.gates.length;i++){const d=Math.abs(this.gates[i]-this.x);if(d<=dist){best=i;dist=d}}return best}
 mark(i){if(i>=0&&i<this.gates.length)this.discovered.add(i)}
 jump(i){this.x=this.gates[i];this.speed=0;this.autotarget=null;this.mark(i)}
 moveToward(i){if(i<0||i>=this.gates.length)return false;this.autotarget=i;return true}
 stop(){this.speed=0;this.autotarget=null}
 brake(){this.autotarget=null}
 step(dt,dx,dy=0){
  dt=clamp(dt,0,.10);
  if(Math.abs(dx)>.12||Math.abs(dy)>.12)this.autotarget=null;
  let input=clamp(dx,-1,1);let targeted=this.autotarget;
  if(targeted!==null){const distance=this.gates[targeted]-this.x;input=Math.abs(distance)>.035?Math.sign(distance):0;if(input===0){this.x=this.gates[targeted];this.mark(targeted);this.stop();return{index:targeted,auto:true}}}
  const prev=this.x,oldSpeed=this.speed;
  let desired=input*5.9;
  // Decelerate toward the destination, rather than slamming to a stop at a gate.
  if(targeted!==null){
   const distance=this.gates[targeted]-this.x;
   desired=Math.sign(distance)*Math.min(5.9,Math.sqrt(2*29*Math.abs(distance)));
  }
  const accel=Math.abs(desired)<Math.abs(oldSpeed)||desired*oldSpeed<0?29:24;
  this.speed=oldSpeed+clamp(desired-oldSpeed,-accel*dt,accel*dt);
  if(Math.abs(this.speed)<.045)this.speed=0;
  if(Math.abs(this.speed)>.14)this.face=Math.sign(this.speed);
  let dest=clamp(prev+(oldSpeed+this.speed)*.5*dt,0,this.end);
  this.depth=clamp(this.depth+dy*dt*.6,-.5,.5);
  let index=-1;const dir=Math.sign(dest-prev);
  // Check every gate crossed this frame in travel order, including on faster devices.
  if(dir){const ids=this.gates.map((x,i)=>i);if(dir<0)ids.reverse();
   for(const i of ids){const g=this.gates[i];
    if((!this.discovered.has(i)||targeted===i)&&((dir>0&&prev<=g&&dest>=g)||(dir<0&&prev>=g&&dest<=g))){index=i;dest=g;break}
   }}
  this.x=dest;if(index>=0){const auto=targeted!==null;this.stop();this.mark(index);return{index,auto}}
  if(targeted!==null&&Math.abs(this.x-this.gates[targeted])<.035){const i=targeted;this.x=this.gates[i];this.stop();this.mark(i);return{index:i,auto:true}}
  if((dest===0&&this.speed<0)||(dest===this.end&&this.speed>0))this.speed=0;
  return null;
 }
}
