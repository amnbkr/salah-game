// The visual era changes halfway between adjacent milestone stations. Reversing
// or jumping to a station restores that point in the career, not just the latest unlocked era.
export function careerStageIndex(gates,x,last=6){
 const cap=Math.min(last,gates.length-1);
 for(let i=0;i<cap;i++)if(x<(gates[i]+gates[i+1])/2)return i;
 return Math.max(0,cap);
}
