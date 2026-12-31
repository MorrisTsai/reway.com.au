import {sourceReviewReason,byType,sections,practiceSection,countedAttempt,practiceRate,scoringView,readingTotals,scoreReview,traitLimits} from './model.mjs?v=29'
import {dayKey} from './notebook.mjs?v=4'
import {samePracticeEvidence} from './practice-focus.mjs?v=37'

// Build a read-only report projection. Never modify the backup, replace an
// original answer, or choose a winner based on the arrival order of a sync.
export function reportAttempts(history){
 const rows=[],seen=new Map()
 for(const h of history){
  if(!Number.isSafeInteger(h?.time)||typeof h.id!=='string'||!h.id.trim()){
   rows.push(h)
   continue
  }
  const key=h.type+'/'+h.id+'/'+h.time
  const pos=seen.get(key)
  if(pos===undefined){
   seen.set(key,rows.length)
   rows.push(h)
   continue
  }
  const prior=rows[pos]
  // Most records are unique. Avoid reconstructing every historical rubric
  // just to check whether a duplicate exists.
  if(!countedAttempt(h)){rows.push(h);continue}
  // A third copy can disagree on which run owns the conflict.
  if(!prior.reviewConflict&&!countedAttempt(prior)){
   seen.set(key,rows.length)
   rows.push(h)
   continue
  }
  if(!prior.reviewConflict&&samePracticeEvidence(prior,h))continue
  rows[pos]={id:h.id,type:h.type,time:h.time,reviewConflict:true,
   mode:prior.mode===h.mode?h.mode:undefined,run:prior.run===h.run?h.run:undefined,
   elapsed:prior.elapsed===h.elapsed?h.elapsed:0}
 }
 return rows
}

// A shareable view, separate from the original JSON backup. Only generated
// labels, canonical item IDs and numbers may enter spreadsheet cells.
export function attemptStatus(h){
 if(h.reviewConflict)return '同一时间的作答记录有冲突 · 待核对'
 if(h.type==='INTRO'||h.id==='intro')return '自我介绍 · 未计分'
 if(h.self)return '自评 · 未计分'
 if(sourceReviewReason(h.id))return '资料待核对 · 未计分'
 if(h.sourceChanged&&h.error)return '题目版本待核对 · 未计分'
 if(h.error)return '设备异常'
 if(h.pending)return '批改中'
 if(h.failed)return h.offline?'待连接批改程序':h.unclearAudio?'录音未能辨识':'待重试'
 if(h.rehearsal)return '无录音演练 · 未计分'
 if(h.textOnly)return '文字速记 · 未计分'
 if(h.focused)return '错空重练 · 未计分'
 if(h.skipped){
  if(scoreReview(h))return '作答状态待核对 · 未计分'
  if(!countedAttempt(h))return '跳过'
  return objective(h)&&!objectiveMax(h)?'限时未答 · 满分待核对':'限时未答'
 }
 if(h.type==='ASQ'&&h.mode==='free'&&h.estimate?.review?.uncertain&&!countedAttempt(h)&&!scoreReview(h))
  return h.estimate.traits?.content===1?'课堂试词 1 / 1 · 不计入统计':'课堂试词 · 不计入统计'
 return ''
}
function result(h){
 const status=attemptStatus(h)
 if(status){
  if(status==='限时未答 · 满分待核对')return [status,0]
  if(status!=='限时未答')return [status]
  return objectiveMax(h)?[status,0,0,h.max]:[status,0]
 }
 if(scoreReview(h))return ['待核对']
 if(!countedAttempt(h))return ['未计分']
 const rate=practiceRate(h)
 if(!(rate>=0&&rate<=1))return ['待核对']
 const percent=Math.round(rate*10000)/100
 const row=scoringView(h),full=readingTotals(row)
 if(full?.timed)return ['全文估分',percent,full.score,full.total]
 // Calibrated estimates and older weighted oral rates cannot be reconstructed
 // by dividing the stored trait sum by its maximum.
 if(row.estimate?.gate)return ['本题零分',0,0,row.max]
 if(Number.isFinite(row.estimate?.prediction)||row.estimate?.delivery&&row.estimate.scoringModel!=='oral-v1')
  return ['口语估分',percent]
 if(objective(row)&&['WFD','FIB-L'].includes(row.type))
  return [row.spellingRevision===28?'按答案计分 · 本机拼写规则 v28':'按答案计分 · 拼写版本未确认',percent,row.score,row.max]
 return [row.manual||row.estimate?'练习估分':'按答案计分',percent,row.score,row.max]
}

export function scoreCsv(history){
 const rows=['练习日期,题型,题号,练习分区,状态,练习得分率(%),题目得分,题目满分']
 for(const h of reportAttempts(history)){
  if(typeof h?.type!=='string'||!Object.hasOwn(byType,h.type)||h.type==='INTRO'||h.id==='intro')continue
  const date=Number.isFinite(h.time)&&h.time>=0&&h.time<253402214400000?dayKey(h.time):''
  const id=typeof h.id==='string'&&h.id.startsWith(h.type+'-')&&/^[A-Z]+(?:-[A-Z]+)?-\d+(?:-p\d+-\d+)?$/.test(h.id)?h.id:''
  const [status,percent,score,max]=result(h)
  const raw=Number.isFinite(score)&&Number.isFinite(max)&&score>=0&&score<=max&&max>0
  rows.push([date,h.type,id,sections[practiceSection(h.type)],status,percent,raw?score:'',raw?max:''].join(','))
 }
 return '\uFEFF'+rows.join('\r\n')+'\r\n'
}

// Older synced responses can lack the manual flag. The task, not this
// optional flag, determines whether a raw mark belongs in the objective sum.
function objective(h){
 return h.type!=='INTRO'&&h.id!=='intro'&&!h.self&&Object.hasOwn(byType,h.type)&&
  !Object.hasOwn(traitLimits,h.type)&&!h.manual
}
// A timed omission has a known rate of zero, but a legacy raw maximum can
// contradict the evidence. Do not infer a historic key from the current bank.
function objectiveMax(h){
 if(!objective(h)||!Number.isSafeInteger(h.max)||h.max<1)return false
 if(!h.skipped)return true
 if(['MCSA-L','MCSA-R','HCS','SMW'].includes(h.type))return h.max===1
 const evidence=h.type==='RO'?h.missingPairs:h.type==='WFD'?
  (h.rule==='wfd-count-v3'?h.marks:null):h.type.startsWith('FIB')?h.checks:h.misses
 if(evidence!=null&&(!Array.isArray(evidence)||evidence.length!==h.max))return false
 return !scoringView({...h,skipped:false,score:0}).estimate?.objectiveConflict
}
export const withheldMaxima=history=>reportAttempts(history).filter(h=>h.skipped&&objective(h)&&countedAttempt(h)&&!objectiveMax(h)).length
export function objectiveTotals(history){
 let score=0,max=0
 for(const h of reportAttempts(history)){
  if(!objectiveMax(h)||!countedAttempt(h))continue
  if(!h.skipped&&(!Number.isSafeInteger(h.score)||h.score<0||h.score>h.max))continue
  score+=h.skipped?0:h.score
  max+=h.max
 }
 return max?score+' / '+max:'—'
}
