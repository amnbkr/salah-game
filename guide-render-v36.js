// Game-rendering correction only. The original face artwork is never regenerated.
// Each view is composed from three contiguous sprite bands; only the neck band
// is shortened. Above that band, opaque face pixels are drawn 1:1.
const neckBands={
 'front':[294,333,22],
 'front-left':[81,96,6],
 'left':[80,96,5],
 'back-left':[71,84,4],
 'back':[67,76,5],
 'back-right':[83,97,4],
 'right':[81,99,5],
 'front-right':[84,98,6]
};
const cache=new Map();
export function neckBand(view='front'){return neckBands[view]||neckBands.front}
export function composeAminPortrait(source,view='front'){
 const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height,[start,end,trim]=neckBand(view);
 if(h<=end||w<=0)return source;
 const c=document.createElement('canvas');c.width=w;c.height=h-trim;const g=c.getContext('2d');
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(source,0,0); // draw the canonical image unscaled, then replace only the bands below the face
 g.clearRect(0,start,w,h-trim-start);
 g.drawImage(source,0,start,w,end-start,0,start,w,end-start-trim);
 g.drawImage(source,0,end,w,h-end,0,end-trim,w,h-end);
 return c;
}
const asset=s=>globalThis.roadAsset?.(s)||s;
export function loadAminPortrait(src='amin-v23/front-hd.webp',view='front'){
 const key=src+'|'+view;
 if(!cache.has(key)){
  const task=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(composeAminPortrait(img,view));img.onerror=()=>reject(new Error('Could not load Amin portrait'));img.src=asset(src)});
  cache.set(key,task);task.catch(()=>cache.delete(key));
 }
 return cache.get(key);
}
export function aminPortraitURL(src='amin-v23/front-hd.webp',view='front'){
 return loadAminPortrait(src,view).then(canvas=>canvas.toDataURL?canvas.toDataURL('image/png'):asset(src));
}
const TAU=Math.PI*2;
// Calm presenter's warm-up: two gentle knee flexes at long intervals,
// with natural weight shifts. Never swaps the face or expression frame.
export function calmGuidePose(t){
 const time=Math.max(0,t),phase=time%14,active=phase>=7&&phase<10.6;
 const pulse=active?Math.pow(Math.sin(Math.PI*((phase-7)%1.8)/1.8),2):0;
 return {kind:active?'gentle-warmup':'idle',lean:.0035*Math.sin(TAU*time/6),bend:.006*pulse+.0012*(1+Math.sin(TAU*time/4.8))*.5};
}
export function drawCalmGuide(g,img,x,bottom,height,t,animate=true){
 const p=animate?calmGuidePose(t):{kind:'idle',lean:0,bend:0};
 const iw=img.width,ih=img.height,w=height*iw/ih,sy=Math.round(ih*.67),upper=height*sy/ih;
 // Slight bend in the lower portion only. Upper body (and face) is rigid;
 // the boots stay planted and no facial features are interpolated.
 const bend=height*p.bend,lower=height-upper;
 g.save();g.translate(x,bottom);g.rotate(p.lean);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 g.drawImage(img,0,0,iw,sy,-w/2,-height+bend,w,upper);
 g.drawImage(img,0,sy,iw,ih-sy,-w/2,-lower+bend,w,lower-bend);
 g.restore();return p.kind;
}
