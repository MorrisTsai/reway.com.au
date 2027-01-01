import {listResult,responseMode} from './asq-response.mjs?v=2'
import {practiceId} from './practice-identity.mjs?v=1'
// Teaching only. Never change a grade, select phrases from a student's
// private text for display, or make a claim about official proficiency.
import {byType,countedAttempt,readingTotals,scoringView,traitLimits} from './model.mjs?v=30'
import {dictationCues,onlyCapitalLoss} from './dictation-advice.mjs?v=4'
import {gapReason} from './reading-gap-advice.mjs?v=2'
import {orderCues} from './order-advice.mjs?v=2'

// RA content depends on the actual reference length. For all fixed scales,
// never infer a weakness by dividing by an incompatible legacy maximum.
export function validTraitScale(type,key,value,max){
 const limits=traitLimits[type]
 if(!limits||!Object.hasOwn(limits,key)||!Number.isFinite(max)||max<=0)return false
 const wordCount=type==='RA'&&key==='content'
 if(wordCount?!Number.isInteger(max):max!==limits[key])return false
 if(value!=null&&(limits.form||type==='ASQ')&&!Number.isInteger(value))return false
 return value==null||Number.isFinite(value)&&value>=0&&value<=max
}

const advice={
 RA:'回听有差异的片段，先核对文字稿，再按意群重读。不要为了追赶语速跳过词尾。',
 RS:'听完先复述第一个意群，再按原顺序接上后半句。回听时只核对漏、换、加词。',
 DI:'先说图中最重要的信息，再用图上的两项细节解释它们的关系。',
 RL:'用一句话讲清主旨，再用一个事实说明讲者如何支持这个主旨。',
 ASQ:'先听清问题要找的概念，单项可用等义词，要求列举时要答全。',
 SGD:'按讲者记下立场和理由，复述时说清谁同意谁、分歧在哪里。',
 RTS:'先确认要和谁说话、希望对方做什么，再检查日期、数量和语气。',
 SWT:'先找主旨和关键关系。合成一句后检查转折和因果是否保留原意。',
 WE:'圈出题目的每一问，为每个主张找出一个具体理由或情境，再检查有没有答非所问。',
 SST:'听完先还原主旨和关键事实，再核对因果、否定及数字。',
 'FIB-D':'先判断空格需要的词性，再用前后的搭配和整段意思筛选选项。',
 'FIB-W':'从搭配最明确的空格开始，再检查剩余词卡的词形和上下文。',
 'MCMA-R':'为每个选项找原文依据。只有部分内容符合时，先核对范围和限定词。',
 'MCSA-R':'先定位问题中的限定条件，再比较选项与原文的差异。',
 RO:'把句子两两配对，寻找代词指向、时间顺序和前一句引出的新概念。',
 'FIB-L':'先听目标词的词尾，再用句法确认单复数和时态，最后检查拼写。',
 'MCMA-L':'听前看清筛选条件，听时记录每个选项是否得到明确支持。',
 HCS:'先用一句话概括讲者结论，再排除只提及例子或改变立场的选项。',
 'MCSA-L':'先抓问题里的对象和条件，留意转折后讲者真正支持的观点。',
 SMW:'回听末句，判断消音前后需要的是延续、转折还是结论。',
 HIW:'跟着录音逐词定位，听到与文字不同的词再标记，尤其注意重复词所在的位置。',
 WFD:'按意群再听一遍，先还原漏词，再核对词形、所有格和连字符。'
}
const traits={
 content:'内容',form:'格式',clarity:'发音',fluency:'流利度',grammar:'语法',vocabulary:'词汇',
 organisation:'结构与论证',spelling:'拼写',range:'表达范围',extra:'误选',blank:'漏填',
 missed:'漏选',case:'首字母大小写',multiple:'一空多词',misplaced:'词卡放错位置'
}
const drills={
 clarity:'回听录音和文字稿，选一个不清楚的词，慢读后放回原句，检查重音与词尾。',
 fluency:'按意思分组回听，标记打断句意的停顿。保持自然节奏再说一遍。',
 grammar:'先圈出每句主语和谓语，再核对时态、一致性和从句连接。',
 vocabulary:'结合上下文检查词义和搭配，优先保留准确术语。',
 organisation:'用一句话概括每段的作用，再检查论点、依据和结论如何衔接。',
 spelling:'对照原文核对拼写，再遮住正确写法默写一次。',
 range:'选一个复杂观点，分别写清条件与结果，并保留原本的限定。',
 extra:'回看误选位置，区分有直接依据的选项和听起来合理的干扰项。',
 missed:'逐项对照材料，补找支持漏选项的具体依据，避免只凭关键词猜选。',
 case:'对照答案，检查星期、专名等词的首字母。普通单词不用一律大写。',
 multiple:'每空只保留一个词。听到两个可能的答案时，用前后文判断词形再选一个。',
 misplaced:'先找词性和搭配最明确的空格，放好词卡后再通读，检查有没有放错位置。',
 blank:'先填有把握的空格，再回到留空处核对词性、搭配和上下文。'
}
const format={
 SWT:'将核心意思合成一个完整句子，检查是否在 5–75 词之间。',
 SST:'先检查标点与句子完整性，再把摘要调整到 50–70 词。',
 WE:'检查完整段落、大小写与标点，把文章调整到 200–300 词。'
}
function issues(h){
 const d=h.estimate
 if(d?.traits){
  const valid=k=>validTraitScale(h.type,k,d.traits[k],d.maxima?.[k])
  if(d.gate){
   if(d.traits.form===0&&valid('form'))return ['form']
   return d.traits.content===0&&valid('content')?['content']:[]
  }
  // In a timed read-aloud, the excerpt may be perfect even when words
  // elsewhere were missed. Mirror the full-text score shown on the card.
  const full=readingTotals(h)
  if(full?.timed){
   if(!full.credit)return ['content']
   return [full.credit<full.max&&'content',...['clarity','fluency'].filter(k=>valid(k)&&Number.isFinite(d.traits[k])&&d.traits[k]<d.maxima[k])].filter(Boolean)
  }
  return Object.entries(d.traits).filter(([k,v])=>traits[k]&&valid(k)&&Number.isFinite(v)&&v<d.maxima[k]).map(([k])=>k)
 }
 if(h.score>=h.max||traitLimits[h.type]&&h.type!=='ASQ')return []
 const cues=[]
 if(['FIB-L','FIB-D','FIB-W'].includes(h.type)&&Array.isArray(h.reasons)){
  const reasons=new Set(h.reasons.map((_,i)=>gapReason(h,i)))
  if(reasons.has('empty'))cues.push('blank')
  if(h.type==='FIB-L')for(const key of ['case','multiple','spelling']){
   if(reasons.has(key))cues.push(key)
  }
  if(h.type==='FIB-W'&&reasons.has('misplaced'))cues.push('misplaced')
 }
 if(['HIW','MCMA-L','MCMA-R'].includes(h.type)){
  if(h.bad>0)cues.push('extra')
  if(h.misses?.length)cues.push('missed')
 }
 if(cues.length)return cues
 return ['content']
}

// Use the same alignment as the displayed grade. In RS the grader has
// already removed hesitations and material outside the repeated span.
// In a free RA excerpt never diagnose omissions from the full prompt.
function wordIssues(h,full){
 const a=h.estimate?.alignment
 if(!a||!['RA','RS'].includes(h.type))return []
 const counts=full?.timed?[full.omitted,full.replaced,full.inserted]:
  [h.type==='RS'?a.miss:0,a.changed,a.insertions]
 if(!counts.every(n=>Number.isSafeInteger(n)&&n>=0))return []
 if(!full?.timed){
  if(!Number.isSafeInteger(a.correct)||a.correct<0)return []
  if(h.type==='RS'&&(a.correct+a.miss+a.changed!==a.total||a.value!==h.estimate.traits.content))return []
  if(h.type==='RA'&&(a.correct+a.changed+a.insertions!==a.spoken||a.correct!==h.estimate.traits.content))return []
 }
 return ['omitted','replaced','inserted'].filter((_,i)=>counts[i]>0)
}
const wordLabels={omitted:'漏词',replaced:'换词',inserted:'插词'}
function wordTip(type,pattern){
 if(type==='RS')return {
  omitted:'听完后先按顺序复述两个相邻意群，再补上中间漏掉的词。',
  replaced:'回听被替换的词和前后词，按原词复述，留意词尾和时态。',
  inserted:'对照原句找出意群中多加的词，按原顺序重说。首尾附加语和犹豫音不计为内容插词。'
 }[pattern]
 return {
  omitted:'对照全文找出漏读位置，先从前一个意群读到下一个意群，再完整读一遍。',
  replaced:'在原文中标出换词位置，回听核对文字稿，再把原词放回句子重读。',
  inserted:'回听多读的词，沿原文继续读，避免读错后从头重复整个意群。'
 }[pattern]
}
function tipFor(type,issue){
 if(type==='HIW'&&issue==='extra')return '只回听误选词和前后几个词。录音与文字相同就不要点，误选会扣分。'
 if(type==='HIW'&&issue==='missed')return '对照漏选词前后的录音，听清实际读出的词。相同的词出现多次时，逐个核对位置。'
 if(type==='FIB-L'&&issue==='blank')return '漏听时先用 Tab 跳到下一空，跟上录音后再回头检查空格。'
 if(type==='FIB-L'&&issue==='spelling')return '回听目标词，先确认听到的是哪个词，再核对拼写、单复数和时态。'
 return (issue==='form'&&format[type])||drills[issue]||advice[type]
}

export function practiceFocus(history,now=Date.now(),limit=3){
 return focusEvidence(history,now).filter((g,i,all)=>all.findIndex(v=>v.type===g.type)===i).slice(0,limit)
}
// Same-time copies cannot establish which mark was later. Compare evidence
// only on collisions, ignoring unrelated sync metadata and property order.
function equalValue(a,b){
 if(a===b)return true
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
 const keys=Object.keys(a)
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equalValue(a[k],b[k]))
}
export function samePracticeEvidence(a,b){
 if(responseMode(a)!==responseMode(b))return false
 return ['id','type','run','slot','mode','skipped','max','score','rule','gradeSource','spellingRevision','estimate',
  'marks','answer','checks','reasons','bad','misses','pairs','missingPairs'].every(k=>equalValue(a[k],b[k]))
}
export function practiceSamples(history,now){
 const entries=new Map()
 for(const h of history){
  if(!Number.isSafeInteger(h.time)||h.time<now-30*86400000||h.time>now||!countedAttempt(h))continue
  const stamp=typeof h.id==='string'&&h.id.trim()?h.type+'/'+h.id+'/'+h.time:Symbol()
  const prior=entries.get(stamp)
  if(!prior)entries.set(stamp,{h})
  else if(!samePracticeEvidence(prior.h,h))prior.conflict=true
 }
 return entries.values()
}
const newer=(h,old)=>!old||h.time>old.time||h.time===old.time&&h.id<old.id
// Rank by the share of distinct questions affected, not raw practice volume.
function priority(a,b){
 return Number(b.hurdles>=2)-Number(a.hurdles>=2)||
  b.count*a.total-a.count*b.total||b.count-a.count||
  Number(!!b.repeatedWordError)-Number(!!a.repeatedWordError)||b.time-a.time||
  a.type.localeCompare(b.type)||a.issue.localeCompare(b.issue)
}
export function skillEvidence(history,now){
 const evidence=focusEvidence(history,now)
 if(!evidence.some(g=>g.type==='WFD'&&g.hasCapital))return {evidence,listening:evidence}
 // Only dictation has a second interpretation. Reuse the other 21 types,
 // including their recording analysis, and re-rank after exclusions.
 const dictation=focusEvidence(history.filter(h=>h.type==='WFD'),now,{listening:true})
 const listening=evidence.filter(g=>g.type!=='WFD').concat(dictation).sort(priority)
 return {evidence,listening}
}
// Keep separate issues until the target skill is known. A frequent fluency
// issue in RS must neither enter listening nor hide a repeated content issue.
function contentCues(h,full){
 if(h.type==='WFD')return dictationCues(h)
 if(h.type==='RO')return orderCues(h)
 if(h.type==='ASQ'){
  if(listResult(h)===0)
   return [{key:'set',label:'列举的项目',tip:'先听题目要求列出哪些项目，答完后逐项核对有没有漏答或多答。'}]
  return []
 }
 return wordIssues(h,full).map(key=>({key}))
}
export function focusEvidence(history,now=Date.now(),{listening=false}={}){
 const latest=new Map()
 for(const {h,conflict} of practiceSamples(history,now)){
  if(!Object.hasOwn(advice,h.type)||typeof h.id!=='string'||!h.id.trim()||
     !conflict&&(h.estimate?.contentDisputed||h.estimate?.review?.uncertain||h.skipped))continue
  const key=h.type+'/'+practiceId(h.id)
  const prior=latest.get(key)
  if(!prior||prior.h.time<h.time)latest.set(key,{h,conflict})
  else if(prior.h.time===h.time&&!samePracticeEvidence(h,prior.h))prior.conflict=true
 }
 const totals=new Map(), groups=new Map()
 for(const {h:raw,conflict} of latest.values()){
  if(conflict)continue
  const h=scoringView(raw),full=h.type==='RA'?readingTotals(h):null
  totals.set(h.type,(totals.get(h.type)||0)+1)
  const caseOnly=onlyCapitalLoss(h)
  if(listening&&caseOnly)continue
  for(const issue of issues(h)){
   const key=h.type+'/'+issue
   const group=groups.get(key)||{type:h.type,issue,count:0,time:0,hurdles:0,patterns:{},zeroPatterns:{}}
   group.count++
   if(caseOnly)group.capitalOnly=(group.capitalOnly||0)+1
   const zero=h.estimate?.gate||full?.timed&&full.credit===0
   if(zero){
    group.hurdles++
    if(newer(h,group.zero))group.zero={id:h.id,time:h.time}
   }
   if(issue==='content')for(const cue of contentCues(h,full)){
    if(h.type==='WFD'&&cue.key==='capital'){
     if(listening)continue
     group.hasCapital=true
    }
    const name=cue.key
    for(const bucket of zero?[group.patterns,group.zeroPatterns]:[group.patterns]){
     const p=bucket[name]??={count:0,time:0,cue,links:0}
     p.count++
     if(h.type==='WFD'||name==='set'&&h.type==='ASQ')(p.targetItems??=[]).push({id:h.id,time:h.time})
     // In RO a single attempt can include both types of broken links.
     // Only break ties by frequency after counting distinct attempts.
     p.links+=cue.links?.length??0
     if(p.count>=2)group.repeatedWordError=true
    if(!p.id||newer(h,p)){p.time=h.time;p.id=h.id}
    }
   }
   if(!group.id||newer(h,group)){group.time=h.time;group.id=h.id}
   groups.set(key,group)
  }
 }
 return [...groups.values()].filter(g=>g.count>=2)
  .map(({patterns,zeroPatterns,zero,...g})=>{
   // Do not attach a partial-credit recording to a zero-credit warning.
   const [pattern,example]=Object.entries(g.hurdles>=2?zeroPatterns:patterns).filter(([,p])=>p.count>=2)
    .sort(([a,x],[b,y])=>y.count-x.count||y.links-x.links||y.time-x.time||a.localeCompare(b))[0]||[]
   const label=g.type==='ASQ'?'词义':g.type==='FIB-L'&&g.issue==='spelling'?'听辨与拼写':traits[g.issue]
   const tip=pattern&&['WFD','RO','ASQ'].includes(g.type)?'其中 '+example.count+' 题可先核对'+example.cue.label+'。'+example.cue.tip:
    pattern?'其中 '+example.count+' 题的文字稿出现'+wordLabels[pattern]+'。'+wordTip(g.type,pattern):tipFor(g.type,g.issue)
   const sample=example??(g.hurdles>=2?zero:g)
   return {...g,...(example?.targetItems?{target:g.type==='ASQ'?'list':pattern,
     targetIds:example.targetItems.sort((a,b)=>b.time-a.time||a.id.localeCompare(b.id)).map(x=>x.id)}:{}),id:sample.id,exampleTime:sample.time,total:totals.get(g.type),title:byType[g.type].cn+' · '+label,
    tip:(g.hurdles>=2?'有 '+g.hurdles+' 题因此计零分，建议先处理。':'')+tip}
  }).sort(priority)
}
