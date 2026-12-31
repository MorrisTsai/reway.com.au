// Check internal consistency only. Never re-tokenize raw audio transcripts
// here: number handling, fillers and edge material have already been resolved.
function tally(rows,excerpt=false){
 if(!Array.isArray(rows))return null
 const counts={ok:0,miss:0,replace:0,extra:0,unread:0},reference=[],spoken=[]
 let started=false,ended=false
 for(const row of rows){
  if(!Array.isArray(row))return null
  const [kind,word,substitute]=row
  if(typeof kind!=='string'||!Object.hasOwn(counts,kind)||row.length!==(kind==='replace'?3:2)||
     row.slice(1).some(w=>typeof w!=='string'||!w.trim()))return null
  if(kind==='unread'){
   if(!excerpt)return null
   if(started)ended=true
  }else{
   if(ended)return null
   started=true
  }
  counts[kind]++
  if(kind!=='extra')reference.push(word)
  // An "ok" row stores the reference spelling only. The actual spoken
  // token may be an equivalent variant, e.g. traveling vs travelling.
  if(kind!=='miss'&&kind!=='unread')spoken.push(kind==='ok'?null:substitute??word)
 }
 return {...counts,reference,spoken}
}
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===null||b[i]===null||x===b[i])
const agrees=(saved,actual)=>saved===undefined||saved===actual
export function consistentWords(type,a,content){
 if(!a||typeof a!=='object'||Array.isArray(a))return false
 const {marks,correct,miss,changed,insertions,total,full}=a
 const span=marks===undefined?null:tally(marks,type==='RA')
 if(marks!==undefined&&(!span||!agrees(correct,span.ok)||!agrees(miss,span.miss)||
    !agrees(changed,span.replace)||!agrees(insertions,span.extra)||!agrees(total,span.reference.length)))return false
 if(type==='RS'){
  // Below half, the guide does not quantify "almost nothing".
  const matches=correct??span?.ok,length=total??span?.reference.length
  const extra=insertions??span?.extra,value=a.value??content
  if(length===0||value===3&&(extra>0||miss>0||changed>0))return false
  if(matches===0&&value!=null)return value===0
  if(!Number.isInteger(matches)||!Number.isInteger(length)||value==null)return true
  if(matches===length&&extra===undefined)return value===2||value===3
  if(matches===length&&!extra)return value===3
  return matches*2>=length?value===2:value===0||value===1
 }
 if(span&&(!agrees(a.unread,span.unread)||!agrees(a.spoken,span.spoken.length)||
    !agrees(a.compared,marks.length-span.unread)||!agrees(a.value,span.ok)||!agrees(content,span.ok)))return false
 if(full?.marks===undefined)return true
 const all=tally(full.marks)
 if(!all)return false
 const errors=all.miss+all.extra+all.replace
 return agrees(full.errors,errors)&&agrees(full.credit,Math.max(0,all.reference.length-errors))&&
  agrees(full.omitted,all.miss)&&agrees(full.inserted,all.extra)&&
  agrees(full.replaced,all.replace)&&agrees(full.max,all.reference.length)&&
  (!span||same(span.reference,all.reference)&&same(span.spoken,all.spoken))
}
