// Amin stays at the opening pitch and warms up at his own rhythm.
export function presenterWorldX(mobile){return mobile?3.8:-3.45}
export function presenterPose(seconds){
 const t=Math.max(0,seconds);
 if(t<2.8)return {kind:'wave',frame:Math.floor(t/.29)%2,lift:0,size:1};
 const phase=(t-2.8)%12;
 if(phase<2)return {kind:'idle',frame:-1,lift:0,size:1};
 if(phase<5.2){
  const step=(phase-2)/.5,p=step%1;
  const frame=p>.12&&p<.83?(Math.floor(step)%2?3:2):0;
  return {kind:'warmup-knees',frame,lift:.009*Math.sin(Math.PI*p),size:frame===0?.985:1};
 }
 if(phase<8.4){
  const p=((phase-5.2)/.64)%1;
  const flight=p>.12&&p<.83?Math.sin(Math.PI*(p-.12)/.71):0;
  const bend=flight===0?Math.sin(Math.PI*Math.min(p<.12?p/.12:(1-p)/.17,1)):0;
  return {kind:'warmup-hops',frame:0,lift:.055*flight,size:1-.04*bend};
 }
 return {kind:'idle',frame:-1,lift:0,size:1};
}
