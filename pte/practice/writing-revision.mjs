import {sameQuantityNotation} from './writing-quantities.mjs?v=1'
import {sameDirection} from './writing-meaning.mjs?v=1'
import {consistentClaim,safePair,sameImpact} from './writing-claims.mjs?v=1'
import {writingSentences} from './model.mjs?v=29'

// Rendering guard. A generated sentence is not itself evidence for a fact.
// An explicit correction can remain useful even if the surrounding
// suggested sentence also changes the meaning, scope or attribution.
const normal=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()
const tokens=s=>normal(s).match(/[\p{L}\p{N}]+(?:['.-][\p{L}\p{N}]+)*|[%$£€]/gu)||[]
const qualification=/^(?:not|no|none|without|never|only|unless|before|after|if|because|until|except|rather|although|earlier|later|can|cannot|could|may|might|must|shall|should|would|will|possibly|probably|likely|unlikely|always|sometimes|usually|rarely|often|all|any|some|each|every|either|neither|nor|few|fewer|fewest|several|many|most|least|more|less|higher|lower|above|below|maximum|minimum|under|over|almost|approximately|exactly|between|since|despite|while|yet|but|provided|assuming|january|february|march|april|june|july|august|september|october|november|december)$|n't$/
const scoped=s=>tokens(s).filter(w=>qualification.test(w)).join(' ')
function correctionPair(line){
 const pair=line.split(/\s*(?:→|->)\s*/)
 if(pair.length===2)return pair
 const m=line.match(/(?:changed?|replaced?|correct(?:ed)?|把|将)\s*['"“]([^'"”]+)['"”]\s*(?:to|with|改为|换成)\s*['"“]([^'"”]+)['"”]/i)
    ||line.match(/['"“]([^'"”]+)['"”]\s*(?:should be|应改为)\s*['"“]([^'"”]+)['"”]/i)
 return m&&[m[1],m[2]]
}
function supported(sentence,revision,advice){
 if(!sameQuantityNotation(sentence,revision)||!sameDirection(sentence,revision)||!sameImpact(sentence,revision))return false
 const a=tokens(sentence),b=tokens(revision)
 if(a.length!==b.length||!a.length)return false
 const changes=[]
 for(let i=0;i<a.length;i++){
  if(a[i]===b[i])continue
  if(qualification.test(a[i])||qualification.test(b[i]))return false
  changes.push(i)
 }
 if(!changes.length)return true
 // A local correction must be quoted in the advice and leave the rest of
 // the original sentence intact. Do not use free-form text as a rewrite.
 const edits=String(advice).split(/[;；\n]/).map(normal).map(correctionPair)
  .filter(Boolean).map(pair=>pair.map(tokens)).filter(([x,y])=>x.length===y.length&&x.length<=6)
 return changes.every(i=>edits.some(([x,y])=>x.some((_,j)=>{
  const start=i-j
  return start>=0&&x.every((v,k)=>a[start+k]===v&&b[start+k]===y[k])
 })))
}
function figures(s){
 return normal(s).match(/\b\d+(?:[.,]\d+)*(?:\s*(?:%|per cent|percent))?/g)||[]
}
function citations(s){
 // Compare the actual cited names/clauses. The existence of a citation
 // elsewhere in the student answer cannot support a new attributed claim.
 return normal(s).match(/\b(?:according to\s+[^,;:!?]+|(?:a |the )?(?:recent )?(?:study|survey|report|research)\b[^,;:!?]*?\b(?:found|showed|shows|indicates|suggests|reported)\b)/g)||[]
}
const orderedValues=s=>figures(s).map(v=>v.replace(/\s*(?:per cent|percent|%)$/,'%')).join('|')
function essayEvidence(sentences,revision,advice){
 const cited=citations(revision)
 // Compare scope and numbers against the sentence with the strongest
 // shared wording, never the entire essay's pool of figures or sources.
 const anchors=s=>new Set(tokens(s).filter(w=>/^\p{L}/u.test(w)&&!qualification.test(w)&&
  !/^(?:a|an|the|of|to|in|for|by|is|are|was|were|on|at|and|as|from|with|it|that|this)$/.test(w)))
 const target=anchors(revision)
 const ranked=sentences.map(sentence=>{
  const set=anchors(sentence)
  const matched=[...set].filter(w=>target.has(w)).length
  return {sentence,overlap:matched/Math.max(1,target.size+set.size)}
 })
 const best=Math.max(0,...ranked.map(x=>x.overlap))
 if(!best)return false
 return ranked.some(({sentence,overlap})=>{
  if(overlap!==best||orderedValues(sentence)!==orderedValues(revision)||
     !sameQuantityNotation(sentence,revision)||!sameDirection(sentence,revision)||scoped(sentence)!==scoped(revision))return false
  const local=supported(sentence,revision,advice)
  if(!consistentClaim(sentence,revision,local))return false
  const from=citations(sentence)
  return !cited.length&&!from.length||cited.length===from.length&&cited.every((x,i)=>x===from[i])&&
    local
 })
}
export function revisionDisplay(h,d,sentences){
 if(!d||d.needsRubricReview)return d
 if(typeof d.languageAdvice==='string'){
  const lines=d.languageAdvice.split(/[;；\n]/)
  const kept=lines.filter(line=>{
   const pair=correctionPair(line)
   if(!pair)return true
   const [a,b]=pair
   if(!safePair(a,b))return false
   return scoped(a)===scoped(b)&&sameQuantityNotation(a,b)&&(h.type!=='WE'||orderedValues(a)===orderedValues(b))
  })
  if(kept.length!==lines.length)d={...d,languageAdvice:kept.join('；')}
 }
 if(d.revision!=null&&typeof d.revision!=='string')return {...d,revision:undefined}
 const fragment=h.type==='SWT'&&d.gate&&d.traits?.form===0&&
  /主句|单句主干|句子不完整|sentence fragment|independent clause/i.test([d.reason,d.comment].join(' '))
 if(fragment){
  const languageAdvice=String(d.languageAdvice||'').split(/[;；\n]/).map(s=>
   s.split(/(?:\b(?:for example|example|e\.g\.)|例如|例句|示例|改写示范)\s*[:,，：]?/i)[0].trim()
  ).filter(Boolean).join('；')
  return {...d,revision:undefined,languageAdvice}
 }
 // A zero form score can stop content assessment before a content field
 // exists. Generated advice still needs evidence in the student's text.
 if(!d.revision)return d
 if(typeof h.answer!=='string'||!h.answer.trim())return {...d,revision:undefined}
 if(writingSentences(d.revision).length!==1)return {...d,revision:undefined}
 if(h.type==='WE'){
  if(!essayEvidence(sentences,d.revision,d.languageAdvice||''))return {...d,revision:undefined}
 }else if(['SWT','SST'].includes(h.type)&&!sentences.some(s=>supported(s,d.revision,d.languageAdvice||''))){
  return {...d,revision:undefined}
 }
 return d
}
