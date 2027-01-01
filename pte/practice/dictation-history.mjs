import {dictationSource,grade,refreshDictation} from './model.mjs?v=30'

// Both the member and local lists carry complete WFD sentences as titles.
// Two older titles include a translation note absent from the answer key.
function sentence(q){
 const source=dictationSource(q)
 if(typeof source.answer==='string'&&source.answer.trim())return source.answer
 if(typeof source.title!=='string')return ''
 const title=source.title.trim()
  .replace('canceled [美] /cancelled [英]','canceled')
  .replace('Traveling[美]/Travelling[英]','Traveling')
 if(!title||/[\[\]/…]|\.{3}/.test(title))return ''
 // The collection includes one complete sentence without terminal punctuation.
 if(!/[.!?]$/.test(title)&&q.id!=='WFD-131149')return ''
 return title
}

// Return true only for changed rows, so refreshing a page or receiving our
// own sync echo never causes another save. Keep the original attempt object.
export function updateDictation(h,q){
 if(h.type!=='WFD'||q?.type!=='WFD'||q.id!==h.id||typeof h.answer!=='string'||h.pending||h.failed||h.error)return false
 if(Number(/^wfd-count-v(\d+)$/.exec(h.rule)?.[1])>3)return false
 const current=h.rule==='wfd-count-v3'
 let result
 if(current){
  result=refreshDictation(h,q)
  if(result===h||Object.keys(result).every(k=>k==='marks'?JSON.stringify(h.marks)===JSON.stringify(result.marks):h[k]===result[k]))return false
 }else{
  const answer=sentence(q)
  if(!answer)return false
  result=grade({...q,answer},h.answer)
 }
 if(!current&&h.rule!=='wfd-count-v2'&&Number.isFinite(h.score))h.previousOrderedScore??=h.score
 Object.assign(h,result)
 return true
}
