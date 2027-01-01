import {consistentWords} from './word-evidence.mjs?v=2'
import {words,scoringView,countedAttempt,practiceRate,traitLimits} from './model.mjs?v=30'
// Keep the user's pending choice on the device with the recording. An
// explicit return to the recording must survive retries just like an edit.
export function matchesRegrade(result,correction,original){
 if(!Number.isFinite(result?.max)||result.max<=0||!Number.isFinite(result.score)||
    result.score<0||result.score>result.max)return false
 if(correction?.trim())return result.transcript===correction.trim()
 if(original){
  // A silent take is rejected before either recognizer has produced text.
  if(result.gate===true&&result.score===0&&result.transcript==null&&result.recognized==null&&
    result.traits&&Object.keys(result.traits).length===0)return true
  return typeof result.recognized==='string'&&result.transcript===result.recognized
 }
 return true
}
// Only for fresh responses. Historical grades have their own read-only
// projection. A malformed replacement must never overwrite the last grade.
export function validGrade(type,d,limits,expectedForm){
 const record=x=>x&&typeof x==='object'&&!Array.isArray(x)
 if(!limits||!record(d)||!record(d.traits)||!record(d.maxima))return false
 // These are local review states, never fields of a valid fresh assessment.
 if(['needsRubricReview','needsAcousticReview','invalidBand','scaleConflict','evidenceConflict',
     'objectiveConflict','inconsistentTotal'].some(key=>d[key]))return false
 const keys=Object.keys(limits),{traits,maxima,score,max,gate=false}=d
 if(typeof gate!=='boolean'||Object.keys(maxima).length!==keys.length||
    Object.keys(traits).some(k=>!Object.hasOwn(limits,k)))return false
 let total=0,sum=0
 for(const k of keys){
  const upper=maxima[k],value=traits[k]
  if(type==='RA'&&k==='content'){
   if(!Number.isSafeInteger(upper)||upper<=0)return false
  }else if(upper!==limits[k])return false
  total+=upper
  if(gate&&!Object.hasOwn(traits,k))continue
  if(!Number.isFinite(value)||value<0||value>upper)return false
  // Acoustic estimates can be fractional. Content and writing rubric
  // bands are discrete, including the binary ASQ vocabulary decision.
  if(k!=='clarity'&&k!=='fluency'&&!Number.isInteger(value))return false
  sum+=value
 }
 if(total!==max||score!==(gate?0:Math.round(sum*100)/100))return false
 if(d.prediction!=null&&(!['RA','RL'].includes(type)||!Number.isFinite(d.prediction)||
    d.prediction<10||d.prediction>90||gate&&d.prediction!==10))return false
 if(!limits.fluency&&d.delivery!=null)return false
 if(type==='RL'&&d.lecture?.band!=null&&d.lecture.band!==traits.content)return false
 if(d.alignment!=null&&(!['RA','RS'].includes(type)||!record(d.alignment)||
    type==='RA'&&gate||!consistentWords(type,d.alignment,traits.content)))return false
 // The browser has the submitted text, even when a different release of
 // the helper calculated the grade. SWT can also fail the sentence check.
 if(limits.form&&expectedForm!==undefined&&traits.form!==expectedForm&&
    !(type==='SWT'&&gate&&traits.form===0&&Object.keys(traits).length===1))return false
 if(type==='RS'&&d.alignment!=null){
  const {value,correct,miss,changed,insertions,total}=d.alignment
  if(value!==traits.content||![correct,miss,changed,insertions,total].every(n=>Number.isSafeInteger(n)&&n>=0)||
     !total||correct+miss+changed!==total)return false
 }
 if(gate){
  if(traits.content===0||traits.form===0)return true
  if(d.prediction!=null)return false
  // Prompt echoes may stop after the form check. In speech an empty
  // rubric can only represent silence or a transcript without words.
  if(limits.form)return Object.keys(traits).length===1&&traits.form!=null
  return Object.keys(traits).length===0&&
   [d.transcript,d.recognized].every(s=>s==null||typeof s==='string'&&!words(s).length)
 }
 if(traits.form===0||traits.content===0&&type!=='ASQ'&&type!=='RA')return false
 if(type==='RA'){
  const a=d.alignment,f=a?.full
  // The excerpt counts spoken words. Full-text credit has its own
  // denominator and can differ even on a correctly scored recording.
  if(!f||!Number.isSafeInteger(f.max)||f.max<=0||f.max!==a.total||
     !Number.isSafeInteger(a.spoken)||a.spoken<0||Math.max(1,a.spoken)!==maxima.content||
     a.correct!==traits.content||a.correct>a.spoken||
     ![f.omitted,f.inserted,f.replaced].every(n=>Number.isSafeInteger(n)&&n>=0)||
     f.omitted+f.replaced>f.max||a.spoken!==f.max-f.omitted+f.inserted||a.correct>f.max||
     f.errors!==f.omitted+f.inserted+f.replaced||f.credit!==Math.max(0,f.max-f.errors))return false
 }
 return true
}
// Read the grade retained underneath a pending/failed request. Never change
// the attempt or count the reference as another submission.
export function retainedGrade(h){
 if(!h.estimate||!Object.hasOwn(traitLimits,h.type)||h.skipped||h.self)return null
 const row={...h,pending:false,failed:false,offline:false}
 if(!countedAttempt(row))return null
 const view=scoringView(row),d=view.estimate
 if(!d?.traits||!d.maxima||d.review?.uncertain||d.contentDisputed)return null
 const rate=practiceRate(view)
 if(!Number.isFinite(rate)||rate<0||rate>1)return null
 const {version,rubricRevision,scoringModel,prediction,gate,traits,maxima}=d
 const bands=values=>Object.fromEntries(Object.keys(traitLimits[h.type])
  .filter(k=>Number.isFinite(values[k])).map(k=>[k,values[k]]))
 return {kind:'prior-grade',version:Number.isSafeInteger(version)?version:undefined,
  rubricRevision:Number.isSafeInteger(rubricRevision)?rubricRevision:undefined,
  scoringModel:scoringModel==='oral-v1'?scoringModel:undefined,
  prediction:Number.isFinite(prediction)?prediction:undefined,gate:gate===true,
  score:view.score,max:view.max,rate,traits:bands(traits),maxima:bands(maxima)}
}

export function gradeHistory(h,data,migrating=false){
 const old=h.estimate
 if(!old)return h.priorEstimates
 const previous=Array.isArray(h.priorEstimates)?h.priorEstimates:[]
 if(migrating||old.version!==data.version||old.rubricRevision!==data.rubricRevision){
  const {version,rubricRevision,scoringModel,score,max,prediction,traits,transcript,recognized,asr}=old
  return [...previous.filter(x=>x?.kind!=='prior-grade'),{version,rubricRevision,scoringModel,score,max,prediction,traits,transcript,recognized,asr}]
 }
 const saved=retainedGrade(h)
 if(!saved)return h.priorEstimates
 const changed=old.transcript!==data.transcript||old.score!==data.score||old.max!==data.max||
  old.prediction!==data.prediction||!!old.gate!==!!data.gate||
  Object.keys(traitLimits[h.type]).some(k=>old.traits?.[k]!==data.traits[k]||old.maxima?.[k]!==data.maxima[k])
 return changed?[...previous.filter(x=>x?.kind!=='prior-grade'),saved]:h.priorEstimates
}

export function regradeDrafts(store,named){
 const drafts=new Map()
 const key=h=>named('pte:regrade:'+h.time)
 const get=h=>{
  const item=drafts.get(h.time)
  return item?.id===h.id?item:undefined
 }
 return {
  get,
  async restore(history,keys){
   const available=new Set(keys)
   for(const h of history){
    if(!h.audio||!available.has(key(h)))continue
    const item=await store('get',key(h))
    if(item?.id===h.id&&(item.text===null||typeof item.text==='string'&&item.text.trim()))drafts.set(h.time,item)
   }
  },
  async save(h,text){
   const item={id:h.id,text:text??null}
   drafts.set(h.time,item)
   await store('put',key(h),item)
  },
  async clear(h){
   if(!get(h))return
   await store('delete',key(h))
   drafts.delete(h.time)
  },
  correction(h){
   const pending=get(h)
   if(pending)return pending.text??undefined
   const d=h.estimate
   return d?.transcript!==d?.recognized||h.type==='ASQ'&&d?.transcriptConfirmed===true?d?.transcript:undefined
  }
 }
}

// An optional RS rule update uses the same transcript and recording.
// A failed update must not replace the last valid grade or a pending edit.
export function repeatUpgradeText(h){
 const d=h.estimate
 if(h.type!=='RS'||!h.audio||h.skipped||!h.manual||h.sourceChanged||d?.version!==4||
    d.rubricRevision!=null||d.scoringModel!=='oral-v1'||d.contentDisputed||d.review?.uncertain||
    typeof d.transcript!=='string'||!d.transcript.trim()||!countedAttempt(h)||
    !['content','clarity','fluency'].every(k=>Number.isFinite(d.traits?.[k])))return ''
 return d.transcript.trim()
}
export function repeatUpgradeMatches(h,data){
 const text=repeatUpgradeText(h)
 return !!text&&data?.version===4&&data.rubricRevision===1&&data.scoringModel==='oral-v1'&&
  data.transcript===text&&Array.isArray(data.alignment?.marks)&&data.alignment.marks.length>0&&
  !data.contentDisputed&&!data.review?.uncertain&&['clarity','fluency'].every(k=>data.traits?.[k]===h.estimate.traits[k])&&
  validGrade('RS',data,traitLimits.RS)
}
