import {types,sections,countedAttempt,traitLimits,readingTotals,scoringView,scoreReview} from './model.mjs?v=29'
import {reportAttempts,withheldMaxima} from './score-export.mjs?v=26'
import {materialId} from './paper.mjs?v=1'

// PTE Mat (Oct 2026), lecture 1 slide 7 and lecture 8 slide 42.
// Order: speaking, writing, reading, listening. These are rounded shares.
// The last column is independent: tenths of a percent of overall raw marks
// from Pearson, Concordance Study Background, July 2025, pp.12–73.
// See p.12 note 1: the actual scoring model may adjust these weights.
const weights={
 RA:[9,0,0,0,43],RS:[16,0,0,17,72],DI:[31,0,0,0,145],RL:[13,0,0,13,58],
 ASQ:[0,0,0,4,18],SGD:[19,0,0,20,87],RTS:[13,0,0,0,58],
 SWT:[0,28,23,0,65],WE:[0,31,0,0,72],
 'FIB-D':[0,0,25,0,80],'MCMA-R':[0,0,5,0,14],RO:[0,0,9,0,25],
 'FIB-W':[0,0,20,0,54],'MCSA-R':[0,0,3,0,7],
 SST:[0,18,0,10,43],'MCMA-L':[0,0,0,3,14],'FIB-L':[0,0,0,8,33],
 HCS:[0,0,3,2,7],'MCSA-L':[0,0,0,2,7],SMW:[0,0,0,1,4],
 HIW:[0,0,13,8,36],WFD:[0,23,0,13,54]
}
const inputOnly={RS:3,RL:3,SGD:3,SWT:2,SST:3}
const labels=[...sections,'整卷']
const usable=(n,m)=>Number.isFinite(n)&&Number.isFinite(m)&&m>0&&n>=0&&n<=m
// Local projection. On an integrated response the receptive skill uses
// content only. Production and overall use the complete task rubric.
// Never use a predicted 10–90 grade or a practice-only bonus as raw marks.
function evidence(h){
 if(h.reviewConflict||h.sourceChanged||!countedAttempt(h)||scoreReview(h)||
    !h.estimate?.gate&&(h.estimate?.contentDisputed||h.estimate?.review?.uncertain))return null
 const limits=traitLimits[h.type]
 if(!limits){
  if(h.manual||!Number.isSafeInteger(h.max)||h.max<1||withheldMaxima([h]))return null
  const score=h.skipped?0:h.score
  return Number.isSafeInteger(score)&&usable(score,h.max)?{rate:score/h.max,score,max:h.max}:null
 }
 if(h.skipped)return {rate:0,content:0}
 const row=scoringView(h),d=row.estimate
 if(d?.gate)return {rate:0,content:0}
 if(h.type==='ASQ')return row.max===1&&[0,1].includes(row.score)?{rate:row.score}:null
 if(h.type==='RA'){
  const full=readingTotals(row)
  return full?.timed&&usable(full.score,full.total)?{rate:full.score/full.total}:null
 }
 let score=0,max=0
 for(const [key,limit] of Object.entries(limits)){
  const n=d?.traits?.[key]
  if(d?.maxima?.[key]!==limit||!usable(n,limit))return null
  score+=n
  max+=limit
 }
 return {rate:score/max,content:d.traits.content/limits.content}
}
export function mockScore(history){
 const rows=reportAttempts(history).filter(h=>h.id!=='intro'&&Object.hasOwn(weights,h.type))
 const runs=new Set(rows.map(h=>h.run)),modes=new Set(rows.map(h=>h.mode))
 const mode=rows[0]?.mode
 const timed=['long','mock','short','quick','mini'].includes(mode)
 if(!timed||rows[0].run==null||runs.size!==1||modes.size!==1)return null
 const slots=new Map(),groups=new Map(),ids=new Set()
 let repeat=false
 for(const h of rows){
  const key=materialId(h.id)
  if(!key||ids.has(key))repeat=true
  ids.add(key)
  if(Number.isSafeInteger(h.slot))slots.set(h.slot,1+(slots.get(h.slot)||0))
 }
 let scored=0,skips=0
 for(const h of rows){
  const group=groups.get(h.type)??{count:0,done:0,rate:0,content:0,score:0,max:0}
  groups.set(h.type,group)
  group.count++
  const e=slots.get(h.slot)>1?null:evidence(h)
  if(!e)continue
  scored++
  if(h.skipped)skips++
  group.done++
  group.rate+=e.rate
  group.content+=e.content??0
  group.score+=e.score??0
  group.max+=e.max??0
 }
 const long=mode==='long'||mode==='mock'
 const slotOrder=[...slots.keys()].sort((a,b)=>a-b)
 const consistent=!rows.some(h=>h.slot!=null)||slotOrder.length===rows.length&&
  [0,1].includes(slotOrder[0])&&slotOrder.every((slot,i)=>slot===i+slotOrder[0])
 const full=long&&consistent&&!repeat&&types.every(t=>groups.get(t.code)?.count===t.count)
 const scores=labels.map((label,i)=>{
  let points=0,covered=0,weight=0,done=0,count=0
  const parts=[]
  for(const {code,cn} of types){
   const w=weights[code][i]/(i===4?10:1)
   if(!w)continue
   weight+=w
   const g=groups.get(code)
   if(!g)continue
   count+=g.count
   done+=g.done
   const input=inputOnly[code]===i
   const rate=!g.done?null:input?g.content/g.done:g.max?g.score/g.max:g.rate/g.done
   if(rate!==null){covered+=w;points+=w*rate}
   parts.push({code,cn,weight:w,rate,input,done:g.done,count:g.count,score:g.score,max:g.max})
  }
  const fraction=covered?Math.min(1,points/covered):null
  const complete=full&&scored===rows.length&&fraction!==null
  return {label,done,count,weight,covered,parts,complete,
   percent:fraction===null?null:Math.round(fraction*1000+1e-10)/10,
   index:complete?Math.round(10+80*fraction+1e-10):null}
 })
 return {full,repeat,consistent,scored,skips,total:rows.length,scores}
}

export const skillLabels=code=>sections.filter((_,i)=>weights[code]?.[i]).join('、')
const pct=n=>n===null?'—':n.toFixed(1)+'%'
function breakdown(s){
 return '<details data-mock="'+s.label+'"><summary>'+s.label+' · 已评 '+s.done+' / '+s.count+' 题</summary>'+
 s.parts.map(p=>'<div class="item"><div class="grow"><b>'+p.code+' '+p.cn+'</b><p>权重 '+p.weight+'% · 已评 '+p.done+'/'+p.count+
 (p.input?' · 仅内容':p.max?' · 原始分 '+p.score+'/'+p.max:'')+'</p></div><div><b>'+pct(p.rate===null?null:100*p.rate)+'</b><p>'+
 (p.rate===null?'暂未计入':'贡献 '+(100*p.rate*p.weight/s.covered).toFixed(2)+' 分')+'</p></div></div>').join('')+
 (!s.count?'<p>本次没有该科题目。</p>':'')+'</details>'
}
export function mockScorePanel(history){
 const result=mockScore(history)
 if(!result)return ''
 const {scored,total,skips,repeat,consistent,scores}=result
 const ordered=[scores[4],...scores.slice(0,4)],show=ordered[0].complete
 return '<section class="box mockScore"><h3>'+(show?'全卷模考指数':'已评题型加权得分率')+'</h3><p>已评 '+scored+' / '+total+' 题'+
 (skips?'，含限时未答 '+skips+' 题（零分）':'')+'。'+(repeat?'含重复材料。':'')+(!consistent?'题号位置重复或不连续。':'')+
 (show?'本机指数按 10 + 80 × 加权得分率换算，仅供练习，不能预测官方成绩。':'仅完整且无重复材料的全长卷全部评完后显示指数。待评、资料冲突、设备异常、无录音演练及缺少评分依据的题目暂不计入。当前比例可能变化。')+
 '</p><div class="mockGrid">'+ordered.map(s=>'<div>'+s.label+'<strong>'+(show?s.index:pct(s.percent))+'</strong>'+(show?pct(s.percent):s.done+' / '+s.count+' 题')+'</div>').join('')+
 '</div><p class="muted">四科按 PTE Mat 课程占比估算。整卷按 Pearson 公布的近似原始分权重独立计算，每道题只计一次。展开查看各题型对百分制得分率的贡献。</p>'+
 ordered.map(breakdown).join('')+
 '<details data-mock="method"><summary>计分方法与限制</summary><p>同题型客观题合并原始分和满分，主观题取各题量表得分率的平均值。跨科题中，RS、RL、SGD、SST 的听力与 SWT 的阅读只取内容，整题判零时各科均为零。WFD、HIW、HCS 两科共用答题结果。</p><p>上述拆分为本机估算。各项按已评题型的权重之和归一化，部分题型尚未评完时，以已评题代表该题型。原权重有取整，贡献分显示到小数点后两位。</p></details></section>'
}
