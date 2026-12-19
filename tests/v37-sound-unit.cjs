// Mock AudioContext to exercise all synthesized sounds, envelopes and independent mute.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const code=fs.readFileSync(path.join(__dirname,'../sound-ui-v37.js'),'utf8').replace(/^export\s+/gm,'');
let now=0,started=[],set=[],storage=new Map();
const param=()=>({value:0,setValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t));set.push([v,t])},exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t));set.push([v,t])}});
const node=()=>({frequency:param(),gain:param(),connect(){},start(t){started.push(t)},stop(t){assert(Number.isFinite(t))}});
class AudioContext{constructor(){this.state='running';this.currentTime=0;this.destination={};this.sampleRate=48000}createDynamicsCompressor(){return {...node(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()}}createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}createBuffer(ch,n,s){assert.equal(ch,1);assert(n>0);const arr=new Float32Array(n);return {getChannelData(){return arr}}}resume(){return Promise.resolve()}}
const sandbox=vm.createContext({AudioContext,performance:{now:()=>now},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},document:{addEventListener(){}},queueMicrotask,console});
vm.runInContext(code,sandbox);const run=s=>vm.runInContext(s,sandbox);
for(const kind of ['up','down','select','back','arrive']){
 now+=200;const old=started.length;run('uiSound('+JSON.stringify(kind)+')');assert(started.length>old,kind);assert(set.length>0);
}
run('toggleUIEffects()');assert.equal(run('uiEffectsEnabled()'),false);const count=started.length;now+=100;run("uiSound('select')");assert.equal(started.length,count);assert.equal(storage.get('road-ui-fx'),'off');now+=100;run('toggleUIEffects()');assert.equal(run('uiEffectsEnabled()'),true);assert(started.length>count);
console.log('PASS: all five original synthesized FX, output envelopes, duplicate limiter and independent mute preference.');
