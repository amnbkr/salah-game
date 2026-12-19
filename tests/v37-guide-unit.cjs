/* Validate sprite-band geometry and invariant face proportions without a browser. */
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../guide-render-v37.js'),'utf8').replace(/^export\s+/gm,'');
const calls=[];const ctx={drawImage(...args){calls.push(args)},save(){},translate(){},rotate(){},restore(){},clearRect(){}};
const sandbox=vm.createContext({document:{createElement:()=>({width:0,height:0,getContext:()=>ctx})},ctx,Math,console});
vm.runInContext(src,sandbox);
const run=s=>vm.runInContext(s,sandbox);
let image=run("composeAminPortrait({width:623,height:1750},'front')");
assert.equal(image.height,1739);assert.equal(image.width,623);
assert.deepEqual(calls[0].slice(1),[0,0]); // face pixels remain unchanged.
assert.equal(calls[1][4],39);assert.equal(calls[1][8],28);assert.equal(calls[2][6],322);
calls.length=0;image=run("composeAminPortrait({width:438,height:1473},'front-left')");assert.equal(image.height,1464);assert.equal(calls[1][2],252);assert.equal(calls[1][4],45);
for(let t=0;t<28;t+=.03){let p=run('calmGuidePose('+t+')');assert(Math.abs(p.lean)<=.003501);assert(p.bend>=0&&p.bend<=.00721);assert(['idle','gentle-warmup'].includes(p.kind))}
calls.length=0;let baseCall;
for(let t of [0,1.7,7.8,8.9,10.2,11.5]){
 const before=calls.length;run('drawCalmGuide(ctx,{width:372,height:1000},200,600,550,'+t+',true)');
 const upper=calls[before];const scale=upper[8]/upper[4];
 if(baseCall===undefined)baseCall=scale;else assert.equal(scale,baseCall);assert.equal(upper[4],670);
}
console.log('PASS: neck strip shortened only below face, upper-body scaling constant, subtle pose bounds.');
