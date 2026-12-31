import {sameDirection} from './writing-meaning.mjs?v=1'
// Display-only check. Keep local edits and conservative
// paraphrases. Do not interpret a shared subject as proof of a whole clause.
const words=s=>s.toLowerCase().replace(/[’‘]/g,"'").match(/[a-z]+(?:'[a-z]+)?/g)||[]
const grammar=/^(?:a|an|the|of|to|in|for|by|is|are|was|were|on|at|and|as|from|with|it|that|this|be|been|being|have|has|had|do|did|does)$/
const anchors=s=>words(s).filter(w=>!grammar.test(w))
const agreement=(w,v)=>w===v||
  (Math.min(w.length,v.length)>2&&(w+'s'===v||v+'s'===w||w+'es'===v||v+'es'===w))
function contentCoverage(before,after){
 const remaining=[...before]
 for(const word of after){
  const i=remaining.findIndex(w=>agreement(w,word))
  if(i<0)return false
  remaining.splice(i,1)
 }
 return true
}
function flippedFrame(from,to){
 if(from.length!==to.length||from.length<3||from.length>160)return false
 for(let i=1;i<from.length-1;i++){
  const j=to.length-i-1
  if(!agreement(from[i],to[j])||from.slice(0,i).every((w,n)=>agreement(w,to[n])))continue
  if(contentCoverage(to.slice(j+1),from.slice(0,i))&&contentCoverage(to.slice(0,j),from.slice(i+1)))return true
 }
 return false
}
function spelling(a,b){
 if(Math.min(a.length,b.length)<5)return false
 let i=0,end=0
 while(i<a.length&&a[i]===b[i])i++
 while(end<Math.min(a.length,b.length)-i&&a.at(-1-end)===b.at(-1-end))end++
 const x=a.slice(i,a.length-end),y=b.slice(i,b.length-end)
 return Math.max(x.length,y.length)===1||x.length===2&&y===x[1]+x[0]
}
export function sameImpact(sentence,revision){
 const from=anchors(sentence),to=anchors(revision)
 const polarity=a=>a.flatMap(w=>{
  if(/^(?:help(?:s|ed|ing)?|benefit(?:s|ed|ted|ing|ting)?|beneficial|improv(?:e[ds]?|ing|ement)|protect(?:s|ed|ing|ion)?|enhanc(?:e[ds]?|ing))$/.test(w))return ['positive']
  if(/^(?:harm(?:s|ed|ing|ful)?|hurt(?:s|ing)?|damag(?:e[ds]?|ing)|destroy(?:s|ed|ing)?|worsen(?:s|ed|ing)?|undermin(?:e[ds]?|ing)|impair(?:s|ed|ing)?)$/.test(w))return ['negative']
  return []
 }).join(' ')
 return polarity(from)===polarity(to)
}
// Keep a transposed/missing letter in a corrected weekday or verb while
// blocking unsubstantiated removal of a date or reversal of an outcome.
export function safePair(a,b){
 if(sameDirection(a,b)&&sameImpact(a,b))return true
 const before=words(a),after=words(b)
 return before.length===after.length&&before.every((w,i)=>w===after[i]||
  (sameDirection(w,'')&&sameImpact(w,'')&&spelling(w,after[i])))
}
export function consistentClaim(sentence,revision,local=false){
 const from=anchors(sentence),to=anchors(revision)
 if(!sameImpact(sentence,revision))return false
 if(local&&from.length===to.length&&from.every((w,i)=>agreement(w,to[i])||spelling(w,to[i])))return true
 // Swapping the subject and object of the same verb is different from
 // a passive or a prepositional paraphrase. Check the explicit verb frame.
 if(!/\b(?:by|from)\b/i.test(sentence+' '+revision)&&flippedFrame(from,to))return false
 if(contentCoverage(from,to))return true
 const before=words(sentence),after=words(revision)
 const added=after.filter(w=>!before.includes(w))
 if(added.some(w=>/^(?:and|or|plus|which|who|including|where|whose|due|thereby|causing|leading|resulting|creating|since|such|because|making|thus|hence|so|also|whereas|therefore)$/.test(w)))return false
 if(after.join(' ').startsWith(before.join(' ')+' '))return false
 // Two distinct shared content words constrain who or what a paraphrase
 // is about. A named participant alone does not establish its actions.
 const common=new Set(from.filter(w=>to.some(v=>agreement(w,v))&&!/^(?:can|could|would|may|might|must|will|should|not|all|some|each|most|many|few|every|several|more|less|any|other|both|neither|either|our|its|his|your|their|we|they|she|i|he|it)$/.test(w)))
 return common.size>=2&&to.length<=from.length
}
