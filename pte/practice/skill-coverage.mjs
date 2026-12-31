import {responseMode} from './asq-response.mjs?v=2'
import {skillEvidence,samePracticeEvidence,practiceSamples} from './practice-focus.mjs?v=37'
import {practiceId} from './practice-identity.mjs?v=1'
import {sections,practiceSection,practiceRate,countedAttempt,scoringView,readingTotals} from './model.mjs?v=29'
// Pearson Academic Test Taker Score Guide, pp. 15–44. These are type
// memberships only. Never turn them into weights or copy a grade.
export const typesBySkill=[
 ['RA','RS','DI','RL','SGD','RTS'],
 ['SWT','WE','SST','WFD'],
 ['SWT','FIB-D','MCMA-R','RO','FIB-W','MCSA-R','HCS','HIW'],
 ['RS','RL','ASQ','SGD','SST','MCMA-L','FIB-L','HCS','MCSA-L','SMW','HIW','WFD']
]
// Coaching routes, never skill scores. Integrated content can break down
// at input, recall or output (PTE Mat lecture 3, slide 10).
const jointChecks={
 RS:'先听一句，按意群说出意思，再对照原句复述，分清没听懂、没记住和没说出来的部分。',
 RL:'回听讲座后先核对笔记里的主旨和依据，再听自己的复述，找出遗漏发生在哪一步。',
 SGD:'逐人核对笔记中的观点和分歧，再听复述是否把观点归给了正确的人。',
 SWT:'先在原文标出主旨和关键关系，再对照摘要检查是否遗漏或改动原意。',
 SST:'回听时先核对笔记，再看摘要是否写出了已听到的关键信息。',
 WFD:'回听后先口头还原句子，再对照听写稿，区分漏听与拼写错误。',
 HCS:'先不看选项复述讲者的结论，再逐项核对文字是否改变原意。',
 HIW:'回听时指读原文，先确认实际听到的词，再核对标记位置。'
}
export function skillPractice(history,now=Date.now()){
 const {evidence,listening}=skillEvidence(history,now)
 return typesBySkill.map((types,i)=>{
  const result=[]
  for(const g of i===3?listening:evidence){
   if(!types.includes(g.type)||result.some(x=>x.type===g.type))continue
   const integrated=Object.hasOwn(jointChecks,g.type)
   const spoken=['clarity','fluency'].includes(g.issue)
   const written=['form','grammar','vocabulary','spelling','organisation','range'].includes(g.issue)
   if(spoken&&i!==0||written&&i!==1&&integrated)continue
   const nameSpelling=g.type==='WFD'&&g.capitalOnly===g.count
   const joint=integrated&&!spoken&&!written&&!nameSpelling
   const {type,title,count,total,tip}=g
   result.push({type,...(g.target?{target:g.target,...(type==='WFD'&&i===3?{listening:true}:{})}:{}),title:nameSpelling?'听写句子 · 首字母大小写':title,count,total,tip,check:joint?jointChecks[type]:''})
   if(result.length===2)break
  }
  return result
 })
}
// Compare the same items under the same conditions, once per passage.
// A timed full reading cannot be compared to a self-selected excerpt.
// Group different items by grading rules. The per-question answer-key
// hash must agree for a retry, but two different questions have different
// hashes. Only the source format participates in a new-item comparison.
// Older RL recordings used a content-weighted practice rate. Timed RA
// can have a full-text rate even when a prediction is also present.
// Identify the formula actually used by practiceRate, not just the
// version labels saved by a particular client.
function rateMethod(h){
 if(h.type!=='RL'&&h.type!=='RA')return 'raw'
 const view=scoringView(h),d=view.estimate
 if(readingTotals(view)?.timed)return 'full'
 if(Number.isFinite(d?.prediction))return 'prediction'
 if(d?.scoringModel!=='oral-v1'&&d?.delivery&&d.maxima?.fluency)return 'legacy-delivery'
 return 'raw'
}
function versionKey(h){
 const d=h.estimate
 const spelling=['WFD','FIB-L'].includes(h.type)?h.spellingRevision:undefined
 const values=[h.rule,spelling,d?.version,d?.rubricRevision,d?.scoringModel]
 if(values.some(x=>x!==undefined&&!(typeof x==='string'&&x.trim()||Number.isSafeInteger(x))))return null
 return JSON.stringify([h.gradeSource?.slice(0,2),!!d,...values,Number.isFinite(d?.prediction),rateMethod(h)])
}
export function comparisonBlock(a,b){
 if(a.type!==b.type||a.id!==b.id||a.sourceChanged||b.sourceChanged||a.gradeSource!==b.gradeSource||
   a.gradeSource!==undefined&&(typeof a.gradeSource!=='string'||!/^v[12]:[a-f0-9]{64}$/.test(a.gradeSource)))
  return '上次作答的题目版本无法确认一致，暂不对照。'
 if(['WFD','FIB-L'].includes(a.type)&&(a.spellingRevision!==b.spellingRevision||
    a.spellingRevision!==undefined&&a.spellingRevision!==28))
  return '两次作答的拼写判定版本无法确认一致，暂不对照。'
 if(a.mode!==b.mode||!['free','long','short','mini','mock','quick'].includes(a.mode))
  return '两次练习模式不同或记录不完整，暂不对照。'
 if(a.type==='ASQ'&&(responseMode(a)==='unknown'||responseMode(a)!==responseMode(b)))
  return '两次作答方式不同或记录不完整，录音与文字输入分开比较。'
 if(a.type==='RA'&&a.mode==='free')return '自由朗读的选段可能不同，暂不对照。'
 const key=versionKey(a)
 if(a.max!==b.max||scoringView(a).max!==scoringView(b).max||key===null||key!==versionKey(b))return '两次评分标准或满分无法确认一致，暂不对照。'
 return ''
}
// Sync order is not attempt order. A failed recording or a timed skip
// cannot serve as the baseline for a completed retry.
export function priorComparison(history,current){
 const valid=h=>!h.skipped&&!h.estimate?.contentDisputed&&!h.estimate?.review?.uncertain&&countedAttempt(h)
 if(!Number.isSafeInteger(current.time)||!valid(current))return {}
 let prior,conflict=false
 const held={reason:'同一时间的作答记录不一致，暂不对照。'}
 for(const h of history){
  if(h.id!==current.id||h.type!==current.type||!Number.isSafeInteger(h.time)||h.time>current.time||
     h.time<(prior?.time??-Infinity)||!countedAttempt(h))continue
  if(h.time===current.time){
   if(!samePracticeEvidence(h,current))return held
  }else if(!prior||h.time>prior.time){
   prior=h
   conflict=false
  }else if(!samePracticeEvidence(h,prior))conflict=true
 }
 if(conflict)return held
 if(!prior)return {}
 if(!valid(prior))return {reason:'上次作答未完成或评分待核对，暂不对照。'}
 const reason=comparisonBlock(prior,current)
 return reason?{reason}:{prior}
}
// Fractions like 2/6 and 4/6 can otherwise make 37.5% display as
// either 37% or 38% depending on sync order. Keep the rounding residual
// while accumulating, then round only the displayed mean.
class RateSum{
 sum=0
 residual=0
 add(rate){
  const total=this.sum+rate
  this.residual+=this.sum>=rate?(this.sum-total)+rate:(rate-total)+this.sum
  this.sum=total
 }
 percent(count){
  if(!count)return null
  const value=100*(this.sum+this.residual)/count
  return Math.round(value+2*Number.EPSILON*value)
 }
}
// Report rows already collapse same-ID copies. A tied first exposure
// across verified aliases is not resolved by sync order, and a later
// retry cannot become the first answer while that tie is outstanding.
export function firstByMaterial(rows){
 const first=new Map()
 for(const h of rows){
  if(!h.reviewConflict&&!countedAttempt(h))continue
  const id=practiceId(h.id),prior=first.get(id)
  if(!prior||h.time<prior.time)first.set(id,h)
  else if(h.time===prior.time&&!samePracticeEvidence(h,prior))first.set(id,{time:h.time,reviewConflict:true})
 }
 return [...first.values()].filter(h=>!h.reviewConflict)
}
export function meanPracticePercent(rows){
 const sum=new RateSum()
 let count=0
 for(const h of rows){
  const rate=practiceRate(h)
  if(!Number.isFinite(rate))continue
  sum.add(rate)
  count++
 }
 return sum.percent(count)
}
function pairedPractice(latest,exposure){
 const groups=new Map()
 for(const items of latest)for(const [key,row] of items){
  if(row.held)continue
  const {last,rate,attempts}=row
  // Anchor the comparison to the most recent valid attempt. An older
  // practice mode or answer-key revision must not hide later retries.
  const conflict=h=>attempts.some(other=>other.time===h.time&&!samePracticeEvidence(other,h))
  let first=last
  if(row.retries){
   if(conflict(last))continue
   for(const h of attempts)if(h.time<first.time&&!comparisonBlock(h,last))first=h
   if(first===last||conflict(first))continue
  }
  const firstRate=practiceRate(first)
  const response=responseMode(first)
  if(comparisonBlock(first,first))continue
  const family=first.type+'/'+first.mode+'/'+response
  const version=versionKey(first)
  const groupKey=family+'/'+version
  const group=groups.get(groupKey)??{family,version,type:first.type,mode:first.mode,response,pairs:0,before:new RateSum(),after:new RateSum(),newCount:0,newSum:new RateSum()}
  groups.set(groupKey,group)
  if(first.time===last.time){
   if(!row.retries&&first.time===exposure.get(key)){group.newCount++;group.newSum.add(firstRate)}
   continue
  }
  group.before.add(firstRate)
  group.after.add(rate)
  group.pairs++
 }
 const paired=[...groups.values()].filter(g=>g.pairs)
 // Number only sibling groups, without disclosing answer hashes, model
 // identifiers or saved response text on the goals page.
 const families=new Map()
 for(const group of paired){
  if(!families.has(group.family))families.set(group.family,[])
  families.get(group.family).push(group)
 }
 for(const siblings of families.values())if(siblings.length>1){
  siblings.sort((a,b)=>a.version<b.version?-1:a.version>b.version?1:0)
  siblings.forEach((g,i)=>{g.versionGroup=i+1})
 }
 return paired.sort((a,b)=>b.pairs-a.pairs||a.family.localeCompare(b.family)||(a.versionGroup??0)-(b.versionGroup??0))
  .map(({type,mode,response,pairs,before,after,newCount,newSum,versionGroup})=>({type,mode,...(response?{response}:{}),pairs,
   ...(versionGroup?{versionGroup}:{}),
   first:before.percent(pairs),latest:after.percent(pairs),
   newCount,newPercent:newSum.percent(newCount)}))
}
export function recentPractice(history,now=Date.now()){
 let conflicts=0
 const done=new Set(),exposure=new Map()
 const rates=sections.map(()=>({sum:new RateSum(),count:0,skipped:0}))
 const latest=sections.map(()=>new Map())
 for(const h of history){
  if(!Number.isSafeInteger(h.time)||h.time>now)continue
  const key=typeof h.id==='string'&&h.id.trim()?h.type+'/'+practiceId(h.id):null
  if(key&&h.time<(exposure.get(key)??Infinity))exposure.set(key,h.time)
 }
 for(const {h,conflict} of practiceSamples(history,now)){
  const section=practiceSection(h.type),group=rates[section]
  if(!group)continue
  const rate=practiceRate(h)
  if(conflict)conflicts++
  if(!conflict){
   group.sum.add(rate)
   group.count++
   if(h.skipped)group.skipped++
   else done.add(h.type)
   if(h.skipped||h.estimate?.contentDisputed||h.estimate?.review?.uncertain)continue
  }
  if(typeof h.id!=='string'||!h.id.trim())continue
  const key=h.type+'/'+practiceId(h.id)
  const prior=latest[section].get(key)
  if(!prior)latest[section].set(key,{last:h,attempts:conflict?[]:[h],rate,retries:0,conflict,held:!!conflict})
  else{
   if(conflict)prior.held=true
   else prior.attempts.push(h)
   if(h.time===prior.last.time&&!samePracticeEvidence(prior.last,h))prior.conflict=true
   if(h.time>prior.last.time){prior.last=h;prior.rate=rate;prior.conflict=conflict}
  }
 }
 const coverage=typesBySkill.map((codes,i)=>({
  skill:sections[i],total:codes.length,covered:codes.filter(k=>done.has(k)),remaining:codes.filter(k=>!done.has(k))
 }))
 const distinct=latest.map(rows=>{
  const sum=new RateSum()
  let retries=0
  for(const [key,row] of rows){
   if(row.conflict){rows.delete(key);continue}
   if(row.attempts.length>1)row.retries=new Set(row.attempts.map(h=>h.time)).size-1
   sum.add(row.rate)
   retries+=row.retries
  }
  return {count:rows.size,retries,percent:sum.percent(rows.size)}
 })
 return {coverage,distinct,conflicts,paired:pairedPractice(latest,exposure),rates:rates.map(({sum,count,skipped})=>({count,skipped,percent:sum.percent(count)}))}
}
export function skillCoverage(history,now=Date.now()){
 return recentPractice(history,now).coverage
}
