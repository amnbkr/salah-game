// Consistent silhouette scale and torso alignment keep the runner's body stable.
// Unlike the former idle scanline animation, no layer is stretched or skewed.
const TAU=Math.PI*2;
const median=arr=>{const sorted=[...arr].sort((a,b)=>a-b);return sorted[Math.floor(sorted.length/2)]};
const filter='brightness(.96) saturate(.9) contrast(1.025)';
export function prepareGait(img,rects){
 // Preserve original, decoded lossless pixels. No blur-producing runtime filter.
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
 const poses=rects.map(rect=>{
  const [a,b,d,e]=rect,w=d-a,h=e-b;c.width=w;c.height=h;
  g.drawImage(img,a,b,w,h,0,0,w,h);
  const data=g.getImageData(0,0,w,h).data;
  // The head stays above shoulders even when the arms and feet swing widely.
  let sum=0,num=0,top=h,bottom=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>100){top=Math.min(top,y);bottom=Math.max(bottom,y)}
  const span=Math.max(1,bottom-top);
  const hy0=Math.floor(top+span*.045),hy1=Math.ceil(top+span*.18);
  for(let y=hy0;y<hy1;y++)for(let x=0;x<w;x++){const a=data[(y*w+x)*4+3];if(a>100){sum+=x*a;num+=a}}
  return {rect,anchor:num?sum/num:w*.5,top,ground:bottom+1,bodyHeight:span+1};
 });
 // One scale across the entire stride; no independently stretched legs or heads.
 return {img,poses,height:median((poses.length===8?[poses[0],poses[1],poses[4],poses[5]]:poses).map(x=>x.bodyHeight))};
}
export function drawGait(g,gait,phase,x,bottom,h,flip,speed=1){
 const count=gait.poses.length;
 const p=((phase%1)+1)%1;
 const f=Math.floor(p*count);
 const pose=gait.poses[f], [a,b,c,d]=pose.rect,w=c-a,sh=d-b;
 const s=h/gait.height;
 // Match the head and torso's screen position from one pose to the next.
 // Keep the sprite above the grass; the height of a shortened airborne pose
 // provides its natural flight without adding abrupt positional jumps.
 const bob=h*.011*Math.cos(TAU*(2*p-.20))*Math.min(1,speed);
 const headY=Math.min(bottom-h+bob,bottom-pose.bodyHeight*s);
 const y=headY-pose.top*s;
 const lean=.004*Math.sin(TAU*p)*Math.min(1,speed);
 g.save();g.translate(x,y);g.scale(flip?-1:1,1);g.rotate(lean);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 g.drawImage(gait.img,a,b,w,sh,-pose.anchor*s,0,w*s,sh*s);
 g.restore();return f;
}
export function drawStanding(g,img,rect,x,bottom,h,t,pace=1,alpha=1){
 // A tiny rigid weight shift (one image draw, no pixel deformation), with
 // the boots supported by the pitch. Continuous independent idle timing.
 const [a,b,c,d]=rect,w=h*(c-a)/(d-b);
 const rot=pace*.0065*Math.sin(TAU*t/3.25);
 const breath=1+pace*.0045*Math.sin(TAU*t/3.75);
 g.save();g.translate(x,bottom);g.rotate(rot);g.globalAlpha=alpha;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 g.drawImage(img,a,b,c-a,d-b,-w/2,-h*breath,w,h*breath);g.restore();
}
export function smoothStep(a,b,x){let p=Math.max(0,Math.min(1,(x-a)/(b-a)));return p*p*(3-2*p)}
// Warm-up intervals are independent from Salah's run. Each exercise returns
// to a neutral stance, with a continuous lift curve instead of frozen hops.
export function warmupPose(t){
 if(t<2.8){
  const p=t/2.8;
  const swing=Math.sin(t*TAU*1.2);
  return {kind:'wave',frame:swing>=0?1:2,lift:0,lean:.007*swing*smoothStep(0,.12,p)*(1-smoothStep(.86,1,p)),size:1};
 }
 const phase=(t-2.8)%13;
 if(phase<2.3||phase>=10.3)return {kind:'idle',frame:0,lift:0,lean:0,size:1};
 if(phase<6.3){
  const step=(phase-2.3)/.8,p=step%1,leg=Math.floor(step)%2;
  const motion=Math.sin(Math.PI*p);
  return {kind:'warmup-knees',exerciseFrame:leg*4+Math.floor(p*4),frame:motion>.47?(leg?4:3):0,lift:.009*motion,lean:(leg?1:-1)*.012*motion,size:1-.007*motion};
 }
 const p=((phase-6.3)/.8)%1;
 const flight=Math.sin(Math.PI*smoothStep(.20,.79,p));
 const press=p<.20?Math.sin(Math.PI*p/.20):p>.79?Math.sin(Math.PI*(p-.79)/.21):0;
 return {kind:'warmup-hops',frame:flight>.20?5:0,lift:.048*flight,lean:0,size:1-.012*press};
}

export function drawExercise(g,gait,frame,x,bottom,height,lean=0){
 const pose=gait.poses[frame], [a,b,c,d]=pose.rect,w=c-a,h=d-b,scale=height/gait.height;
 g.save();g.translate(x,bottom);g.rotate(lean);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 g.drawImage(gait.img,a,b,w,h,-pose.anchor*scale,-pose.ground*scale,w*scale,h*scale);g.restore();
}
