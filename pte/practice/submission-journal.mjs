import {hiwWords,isChoice} from './model.mjs?v=30'
// A timed answer is fixed before fetching the marking key. Keep the Blob
// off the account transport and out of localStorage.
export function submissionJournal(store,named){
 let cached,durable
 const key=s=>named('pte:submitted:'+s.run)
 const matches=(s,p)=>p&&p.run===s.run&&p.slot===s.i&&p.id===s.ids[s.i]&&p.mode===s.mode
 return {
  async stage(s,p){
   if(!matches(s,p))throw Error('提交记录与本题不符')
   if(p===durable)return
   cached=p
   await store('put',key(s),p)
   durable=p
  },
  async read(s){
   const p=matches(s,cached)?cached:await store('get',key(s))
   if(!matches(s,p))return null
   if(!Number.isSafeInteger(p.time)||!!p.audio!==!!p.blob?.size)throw Error('提交记录不完整，请核对原作答')
   if(p!==cached)durable=cached=p
   return p
  },
  async clear(s){
   await store('delete',key(s))
   if(cached?.run===s.run)cached=undefined
   if(durable?.run===s.run)durable=undefined
  }
 }
}
export function recordedSubmission(history,p){
 const found=history.find(h=>h.time===p.time)
 if(!found)return
 if(found.run!==p.run||found.id!==p.id||found.type!==p.type||found.mode!==p.mode||found.slot!==p.slot)
  throw Error('提交时间与其他记录冲突，请保留本机记录')
 return found
}
// A crash can occur between saving a batch of expired questions and
// advancing the run cursor. Recover by section position, never ID alone.
export function expiredSlots(s,history,end){
 const recorded=new Map(),remaining=[],saved=[]
 for(const h of history){
  if(h.run!==s.run||h.mode!==s.mode||!Number.isSafeInteger(h.slot)||h.slot<=s.i||h.slot>=end)continue
  if(s.ids[h.slot]!==h.id||recorded.has(h.slot))throw Error('限时记录与题目顺序不符，请先核对练习记录。')
  recorded.set(h.slot,h.time)
 }
 for(let slot=s.i+1;slot<end;slot++){
  if(recorded.has(slot))saved.push(recorded.get(slot))
  else remaining.push({slot,id:s.ids[slot]})
 }
 return {saved,remaining}
}
// Bind an in-progress answer to the displayed text, not to the answer key.
// Ignore renewed signatures and reviewer-only fields. Only a digest is
// needed for later grading; no card text or choices are copied to history.
function indexes(values,length){
 return Array.isArray(values)&&new Set(values).size===values.length&&
  Array.from(values).every(i=>Number.isSafeInteger(i)&&i>=0&&i<length)
}
function permutation(values,length){
 return indexes(values,length)&&values.length===length
}
function validGaps(q,answer){
 const length=String(q.prompt??'').split('{}').length-1
 if(!length||!Array.isArray(q.answer)||q.answer.length!==length||
    !Array.isArray(answer)||answer.length!==length||!Array.from(answer).every(v=>typeof v==='string'))return false
 if(q.type==='FIB-L')return true
 if(!Array.isArray(q.options))return false
 if(q.type==='FIB-D')return q.options.length===length&&answer.every((v,i)=>
  Array.isArray(q.options[i])&&(!v||q.options[i].includes(v)))
 const pool=q.options.slice()
 for(const word of answer){
  if(!word)continue
  const i=pool.indexOf(word)
  if(i<0)return false
  pool.splice(i,1)
 }
 return true
}
// Practice.Link renews expiry and signature even when the media is identical.
function mediaPath(value){
 if(typeof value!=='string')return value||null
 return value.split(/[?#]/,1)[0].replace(/^.*?\/practice\/files\/\d+\/[^/]+\//,'')
}
export async function visibleSource(q,solution=false){
 if(q.state==='review')return null
 let cards=q.cards
 if(q.type==='RO'){
  if(!Array.isArray(cards)||cards.length<2)return null
  if(solution&&q.order!=null){
   if(!permutation(q.order,cards.length))return null
   cards=q.order.map(i=>q.cards[i])
  }
 }
 // Drag and drop saves the words themselves. Distractors must still match.
 const options=q.type==='FIB-W'&&Array.isArray(q.options)?q.options.slice().sort():q.options
 const parts=[q.id,q.type,q.prompt,q.question,options,cards]
 if(q.audio||q.image||q.images?.length||q.transcript)
  parts.push(mediaPath(q.audio),mediaPath(q.image),q.images?.map(mediaPath),q.audio?null:q.transcript)
 return digestParts(parts)
}
async function digestParts(parts){
 if(!globalThis.crypto?.subtle)return undefined
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(parts)))
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
}
// Objective history uses bank indexes after grading. A different permutation
// of those same cards is fine. A replacement key or transcript is not.
export async function objectiveSource(q){
 const visible=await visibleSource(q.type==='RO'?{...q,order:null}:q,true)
 if(!visible)return undefined
 const key=Array.isArray(q.answer)&&(q.type==='HIW'||q.type.startsWith('MCMA'))?
  q.answer.slice().sort((a,b)=>a-b):q.answer
 return 'v2:'+await digestParts([visible,key,q.transcript])
}
export async function matchesGradeSource(q,h){
 if(q.id!==h.id||q.type!==h.type||q.state==='review')return false
 // Old attempts predate source stamps. Never invent their original prompt.
 if(h.gradeSource===undefined)return true
 if(!/^v[12]:[a-f0-9]{64}$/.test(h.gradeSource))return false
 if(h.gradeSource.startsWith('v2:'))return !h.manual&&h.gradeSource===await objectiveSource(q)
 return h.gradeSource==='v1:'+await visibleSource(q,true)
}
export async function resolveSubmission(full,packet){
 const {id,type,answer,sourceStamp}=packet
 if(full.id!==id||full.type!==type||sourceStamp===null)return null
 const stamp=await visibleSource(full,true)
 if(stamp===null||sourceStamp!==undefined&&stamp!==sourceStamp)return null
 if(type==='HIW'||isChoice(type)){
  const length=type==='HIW'?hiwWords(full.prompt).length:Array.isArray(full.options)?full.options.length:0
  const multi=type==='HIW'||type.startsWith('MCMA')
  if(!length||!indexes(multi?answer:answer===null?[]:[answer],length))return null
 }
 if(type.startsWith('FIB-')&&!validGaps(full,answer))return null
 if(type!=='RO')return {answer}
 if(!indexes(answer,full.cards.length)||!permutation(full.answer,full.cards.length))return null
 return {answer:full.order?answer.map(i=>full.order[i]):answer}
}
