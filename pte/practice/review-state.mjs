import {countedAttempt,practiceRate} from './model.mjs?v=29'

import {practiceId} from './practice-identity.mjs?v=1'
import {samePracticeEvidence} from './practice-focus.mjs?v=37'

// Same exercise and key, not just the same passage. FIB-W-081324 uses
// different distractors from FIB-W-081208, so keep its mistakes separate.
// Retain raw IDs in the index for recordings, answers and explicit pins.
const siblings=new Map()
for(const id of ['ASQ-051477','ASQ-051505','ASQ-051196-p51-595',
 'WE-101075','WE-101149','RO-061169','RO-061262-p143-3085','RO-061263-p143-3086','RTS-221103']){
 const key=practiceId(id),group=siblings.get(key)||[key]
 group.push(id)
 siblings.set(key,group)
 siblings.set(id,group)
}
function mostRecent(index,id){
 const group=siblings.get(id)
 if(!group)return index.get(id)
 let recent,tied=false
 for(const key of group){
  const other=index.get(key)
  if(!other)continue
  if(!recent||other.time>recent.time){recent=other;tied=false}
  else if(other.time===recent.time)tied=true
 }
 // Neither ID establishes the last attempt when timestamps collide.
 return tied?undefined:recent
}
const reviewableAttempt=h=>!h.estimate?.contentDisputed&&!h.estimate?.review?.uncertain&&countedAttempt(h)
// Preserve the full history separately. An unscored drill should neither
// hide a previous mistake nor displace a correct attempt in the review list.
export function reviewAttempts(history){
 const index=new Map()
 for(const h of history){
  if(!reviewableAttempt(h))continue
  const prior=index.get(h.id)
  if(!prior||prior.time<h.time)index.set(h.id,h)
  else if(prior.time===h.time&&!samePracticeEvidence(prior,h)){
   // Keep the timestamp to prevent an older sibling from resurfacing.
   // This placeholder belongs to the index only, never to the saved log.
   index.set(h.id,{id:h.id,type:h.type,time:h.time,reviewConflict:true})
  }
 }
 return index
}
// New submissions are already indexed on insertion. A later background
// grade updates only the question it belongs to. If a previously counted
// grade becomes unavailable, fall back to its previous counted attempt.
export function updateReviewAttempt(index,history,h){
 const prior=index.get(h.id)
 if(prior&&(prior.reviewConflict||prior.time===h.time&&prior!==h||prior===h&&!reviewableAttempt(h))){
  const next=reviewAttempts(history.filter(row=>row.id===h.id)).get(h.id)
  if(next)index.set(h.id,next)
  else index.delete(h.id)
 }else if(reviewableAttempt(h)&&(!prior||prior.time<h.time)){
  index.set(h.id,h)
 }
}
export function mistake(h){
 if(!h||!reviewableAttempt(h))return false
 const rate=practiceRate(h)
 return Number.isFinite(rate)&&rate<1
}
// A dismissal applies through the attempt the learner saw. A later
// mistake may arrive via sync without ever running the local grader.
export function reviewDue(state,index,id){
 if(state.review?.includes(id))return true
 const h=index.get(id)
 if(!h||mostRecent(index,id)!==h)return false
 const through=state.reviewedThrough?.[id]
 if(Number.isSafeInteger(through)?h.time<=through:state.mastered?.includes(id))return false
 // If a dismissed result is regraded, do not resurrect an older alias.
 const group=siblings.get(id)
 if(group?.some(key=>Number.isSafeInteger(state.reviewedThrough?.[key])&&h.time<=state.reviewedThrough[key]))return false
 return mistake(h)
}
export function dismissReview(state,index,id){
 state.review=(state.review||[]).filter(x=>x!==id)
 const prior=state.reviewedThrough?.[id],time=index.get(id)?.time
 state.reviewedThrough??={}
 state.reviewedThrough[id]=Math.max(Number.isSafeInteger(prior)?prior:0,Number.isSafeInteger(time)?time:0)
 state.mastered=(state.mastered||[]).filter(x=>x!==id)
}
export function applyReviewResult(state,index,h){
 if(h.self||mostRecent(index,h.id)!==h||!mistake(h)||!state.mastered?.includes(h.id))return false
 state.mastered=state.mastered.filter(id=>id!==h.id)
 return true
}
