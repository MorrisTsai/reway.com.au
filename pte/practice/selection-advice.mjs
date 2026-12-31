// Review only. The grader owns the key, the deductions and the floor.
export function selectionSummary(r,h){
 const changed=Number.isFinite(h.score)&&Number.isFinite(h.max)&&(r.score!==h.score||r.max!==h.max)
 const notice=changed?'按当前题库复核 '+r.score+' / '+r.max+'，原记录未改动。':''
 return notice+'选对 +'+r.good+'　误选 '+(r.bad?'−'+r.bad:'0')+'　漏选 '+r.misses.length+'（不扣分）　整题最低 0 分'+(r.bad>r.good?'，本题按 0 分计':'')
}

export function alignedListeningKey(shown,heard,key){
 return !!shown.length&&shown.length===heard.length&&Array.isArray(key)&&key.length>0&&
  key.every(i=>Number.isInteger(i)&&i>=0&&i<shown.length)
}

export function listeningContexts(words){
 const keys=words.map(w=>w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,''))
 const counts=new Map(),seen=new Map()
 for(const k of keys)counts.set(k,(counts.get(k)||0)+1)
 return keys.map((k,i)=>{
  const n=(seen.get(k)||0)+1
  seen.set(k,n)
  return {
   occurrence:k&&counts.get(k)>1?'同词第 '+n+' / '+counts.get(k)+' 次':'',
   before:words.slice(Math.max(0,i-3),i).join(' '),
   after:words.slice(i+1,i+4).join(' ')
  }
 })
}
