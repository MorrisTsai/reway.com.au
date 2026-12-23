import {legalEvidence,legalView} from './law-certificates.js'
import {pltSource,pltView} from './law-plt.js'
import {stateFields,stateReview,stateView} from './law-states.js'
import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
const areas=[
 ['行政法',/\badministrative law\b|行政法/i],
 ['民事争议解决',/\bcivil (?:litigation|procedure|dispute resolution)|\bpractice (?:and|&) procedure\b|民事诉讼|民事訴訟/i],
 ['公司法',/\b(?:company|corporate|corporations) law\b|\blaw of (?:business )?associations\b|公司法/i],
 ['合同法',/^(?:law of )?contracts?(?: law)?(?: [a-z0-9]+)?$|\blaw of contracts?\b|\bcontract law\b|^contracts?\s+(?:and|&)\s+torts?\b|合同法|契約法/i],
 ['刑法与刑事程序',/\bcriminal law\b|刑法/i,/\bcriminal (?:law (?:and|&) )?procedure\b|刑事诉讼|刑事訴訟/i],
 ['衡平法',/\bequity (?:and|&) trusts?\b|^equity$|衡平法/i],
 ['法律伦理与专业责任',/\blegal ethics\b|\b(?:professional responsibility|ethics) (?:and|&) (?:ethics|professional responsibility)\b|法律伦理|法律倫理/i],
 ['证据法',/\blaw of evidence\b|^evidence$|\bevidence law\b|证据法|證據法/i],
 ['联邦与州宪法',/\b(?:australian|federal (?:and|&) state) constitutional law\b|澳洲宪法|澳洲憲法/i],
 ['财产法',/\breal (?:property|estate law)\b|\bland law\b|不动产法|不動產法/i,/\bpersonal property\b|\bcommercial transactions\b|(?<!不)动产法|(?<!不)動產法/i],
 ['侵权法',/\btorts?\b|侵权法|侵權法/i]
]
export function lawFields({field,is,link,notes}){
 link(pltSource.slice(8))
 link('lpab.nsw.gov.au/admission-lawyer/starting-ply-early.html')
 link('lpab.nsw.gov.au/documents/guides-and-facts-sheets/Guidelines_-_Assessments_under_r._11_UAR_-_14_April_2026_.pdf')
 link('lpab.nsw.gov.au/admission-lawyer/qualifications-more-than-5-years-ago.html')
 link('lpab.nsw.gov.au/documents/guides-and-facts-sheets/guide_for_applicants_for_admission_version_5.2.pdf')
 link('legislation.nsw.gov.au/view/whole/html/inforce/current/sl-2015-0240')
 notes.push('成绩单可对照 Priestley 11。可选择拟申请地核对部分准入条件。预审不能替代准入文件。')
 const optional=(k,l,props,when)=>field(k,l,{branchOnly:true,...props},when)
 stateFields(optional,is,link)
 const nsw=is('prep','au','foreign','public')
 optional('application','拟向 NSW 申请准入日期',{date:true},nsw)
 optional('academic','法律课程最后就读日（核实最后注册学年）',{date:true},is('prep','au'))
 optional('years','全日制等值法律学习年数',{unit:'年',step:0.01,max:80},is('prep','au'))
 optional('course','已核课程及就读年份的认可状态',{},is('prep','au'))
 optional('plt','PLT 情况',{values:{au:'澳洲认可实务训练',foreign:'澳新以外实务训练及当地准入',nz:'新西兰准入，另核互认',exempt:'已有豁免决定',pending:'尚未完成或其他'}},nsw)
 optional('pltDate','澳洲 PLT 最后就读日（核实最后注册学年）',{date:true},p=>nsw(p)&&is('plt','au')(p))
 optional('age','申请时周岁',{unit:'岁',max:120},is('prep','public'))
 optional('type','NSW 服务类别',{values:{legal:'政府或相关机构法律服务',court:'法院行政'}},is('prep','public'))
}
// LPAB r 11 guidance §2.1.3–5. Hours are a comparator, never an admission decision.
function teachingHours(row){
 if(!row.usedOutline||row.outline.truncated)return null
 const text=row.outline.content
 const labels=text.match(/\bteaching hours\b|教學時數|教学时数/gi)||[]
 if(labels.length!==1)return null
 const match=row.outline.teaching?.[0]?.match(/^(?:total teaching hours|teaching hours|教學時數|教学时数)\s*[:：]\s*(\d{1,3}(?:\.\d{1,2})?)(?:\s*(?:hours?|小時|小时))?\s*[.;。；]?$/i)
 if(!match||!+match[1]||/\b(?:weekly|per week|estimated|planned|minimum|maximum|up to|optional|online only|independent study)\b|每周|每週|自修|自学|自學|估計|估计/i.test(text))return null
 return +match[1]
}
export function lawTopics(rows){
 const topics=areas.map(([name,...patterns])=>{
  const hits=[]
  for(const r of rows){
   const parts=[r.title.trim(),...(r.usedOutline?[r.outline.content]:[])]
   const found=patterns.map((re,i)=>parts.some(s=>re.test(s))?i:-1).filter(i=>i!==-1)
   const partial=name==='财产法'&&/\bproperty law\b|财产法|財產法/i.test(r.title)||name==='联邦与州宪法'&&/constitutional law/i.test(r.title)
   if(!found.length&&!partial)continue
   const valid=r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)&&!parts.some(s=>/\b(?:not covered|excludes?|excluded|does not|without|no coverage|not included|not taught|not assessed|not offered|no instruction)\b|不涉及|不包括|不包含|不涵蓋|不涵盖|未教授|不教授|未涵蓋|未涵盖/i.test(s))
   hits.push({program:r.program,code:r.code,title:r.title,grade:r.grade,status:r.status,credit:r.credit,valid,found,outline:!!r.usedOutline,hours:valid&&found.length?teachingHours(r):null})
  }
  return {name,hits,parts:patterns.length}
 })
 const byCourse=Object.groupBy(topics.flatMap(t=>t.hits),h=>h.program+'-'+h.code)
 for(const topic of topics){
  for(const hit of topic.hits){
   hit.shared=byCourse[hit.program+'-'+hit.code].length>1
   if(hit.shared)hit.hours=null
  }
  const valid=topic.hits.filter(h=>h.valid&&h.found.length)
  const complete=hits=>new Set(hits.flatMap(h=>h.found)).size===topic.parts
  topic.programs=Object.entries(Object.groupBy(valid,h=>h.program)).map(([program,hits])=>{
   const count=hits.filter(h=>h.hours!==null)
   const hours=count.length?Math.round(count.reduce((n,h)=>n+h.hours,0)*100)/100:null
   return {program,complete:complete(hits),hours,unknown:hits.length-count.length}
  })
  topic.candidate=topic.programs.some(p=>p.complete)
  topic.combinedOnly=!topic.candidate&&complete(valid)
 }
 return topics
}
export function lawCourse(row){
 if(row.related==='conflict'||row.status!=='passed'||!(row.credit>0))return
 const topics=lawTopics([row]).filter(t=>t.hits.length)
 if(!topics.length)return
 const hits=topics.filter(t=>t.hits[0].valid&&t.hits[0].found.length).map(t=>t.name)
 if(hits.length){
  row.related='direct'
  row.subjects=hits
  row.hits=[...new Set([...hits,...row.hits])]
 }else if(topics.every(t=>!t.hits[0].valid))row.related='conflict'
}
export function lawAnalysis(p,rows,entries,closed,asMonth,monthLabel){
 const read=k=>p['gate_Legal_'+k]
 const mode=read('prep'),date=read('application'),topics=lawTopics(rows),issues=[],history=[],months=[]
 const result={mode,topics,issues,history,months}
 const certificates=legalEvidence(p)
 if(certificates)result.certificates=certificates
 stateReview(p,result)
 if(!['au','foreign','public'].includes(mode))return result
 if(dayIndex(date)===null)issues.push('缺 NSW 准入申请日期')
 function check(label,d){
  if(dayIndex(d)===null)issues.push(label+'最后就读日待核')
  else if(dayIndex(date)!==null){
   if(d>date)issues.push(label+'晚于申请日')
   else if(shifted(d,5)<date)issues.push(label+'已超过五年，请先向 LPAB 申请复核'+(label==='澳洲 PLT'?' · Form P3':''))
   else if(shifted(d,5)===date)issues.push(label+' · 五周年边界，请核实就读学年和申请时点')
  }
 }
 if(mode==='au'){
  check('澳洲法律课程',read('academic'))
  if(!(Number(read('years'))>=3&&+read('years')<=80))issues.push('未核足三年全日制等值法律学习')
  if(read('course')!=='yes')issues.push('请核课程认可')
 }
 if(read('plt')==='au')check('澳洲 PLT',read('pltDate'))
 else if(read('plt')==='foreign')issues.push('澳新以外实务训练与当地准入 · 请核 LPAB Form P1')
 else if(read('plt')==='nz')issues.push('新西兰准入请另核跨塔斯曼互认')
 else if(read('plt')!=='exempt')issues.push('PLT 完成或豁免证明待核')
 if(mode==='au')return result
 if(mode==='foreign')issues.push('海外学历须按 LPAB 指示核对补修。七年为经验审查参考，不足七年仍可个别审查。')
 if(mode==='public'){
  issues.push('政府服务 PLT 豁免须另核 LPAB Form P2')
  if(!Number.isInteger(+read('age'))||+read('age')<30||+read('age')>120)issues.push('政府服务豁免需核实年满 30 岁')
  if(!['court','legal'].includes(read('type')))issues.push('请确定政府服务类别')
 }
 const target=mode==='foreign'?'foreign':read('type')
 const iso=d=>new Date(d*86400000).toISOString().slice(0,10)
 const boundary=m=>Date.UTC(Math.floor(m/12),m%12,1)/86400000
 const application=dayIndex(date),last=asMonth(closed)
 const limit=application===null||last===null?null:Math.min(boundary(last+1),application)
 const days=new Map()
 result.need=target==='court'?180:84
 for(const [i,j] of entries.entries()){
  const why=[],exact=!!(j.startDay||!j.current&&j.endDay)
  const start=asMonth(j.start),end=asMonth(j.end)
  const from=exact?dayIndex(j.startDay):start===null?null:boundary(start)
  const through=j.current?limit:exact?dayIndex(j.endDay):end===null?null:boundary(end+1)-1
  // Only complete declared months for month-only statements. Exact periods
  // are inclusive through the day before the application, capped at closing.
  const stop=limit===null?null:exact?limit:limit-new Date(limit*86400000).getUTCDate()+1
  const to=through===null||stop===null?null:Math.min(through,stop-1)
  if(from===null||to===null||from>to||j.ambiguousDay||j.invalid&&!exact)why.push('期间不明、起止日不完整或超出核算期')
  if(j.current&&j.reasons?.some(s=>s.includes('请确认仍在职')))why.push('请确认仍在职')
  if(target==='foreign'&&j.legalType==='supervised'){
   if(j.legalTraining!=='yes')why.push('须确认境外律师督导及当地注册或执业授权所需训练')
   if(j.legalSystem!=='yes')why.push('须核对该地法律制度及监管框架实质等同')
  }else if(!['foreign','court','legal'].includes(target)||j.legalType!==target)why.push('工作类别不符或未核')
  if(!(Number(j.hours)>0&&+j.hours<=168&&+j.base>0&&+j.base<=168))why.push('缺工时或全职标准')
  if(j.negative)why.push('原文含否定职责，请核对')
  if(j.legalProof!=='yes'||j.detached&&!j.correctedBody)why.push('缺职责、期间或工时证明')
  const ratio=why.length?0:Math.min(1,+j.hours/+j.base)
  history.push({i:i+1,start:ratio?iso(from):j.startDay||j.start,end:ratio?iso(to):j.endDay||j.end,why,ratio,exact,supervised:j.legalType==='supervised'})
  if(ratio)for(let day=from;day<=to;day++){
   const v=days.get(day)||{sources:[],ratio:0}
   v.sources.push(i+1);v.ratio=Math.max(v.ratio,ratio)
   days.set(day,v)
  }
 }
 result.days=days.size
 result.cut=limit===null?'':iso(limit-1)
 const calendar=new Map()
 let total=0,previous,anchor,offset,left,right
 for(const day of [...days.keys()].sort((a,b)=>a-b)){
  // Anchor each continuous run to its first date so a mid-month anniversary
  // counts as twelve months even across February and shorter months.
  if(day!==previous+1){anchor=new Date(day*86400000);offset=0;right=day}
  if(day===right){
   left=right
   const y=anchor.getUTCFullYear(),m=anchor.getUTCMonth()+(++offset)
   right=Date.UTC(y,m,Math.min(anchor.getUTCDate(),new Date(Date.UTC(y,m+1,0)).getUTCDate()))/86400000
  }
  previous=day
  const {sources,ratio}=days.get(day),month=iso(day).slice(0,7)
  const v=calendar.get(month)||{month,sources:[],ratio:0,days:0,overlap:0}
  for(const i of sources)if(!v.sources.includes(i))v.sources.push(i)
  if(sources.length>1)v.overlap++
  v.days++
  const gain=ratio/(right-left)
  v.ratio+=gain;total+=gain
  calendar.set(month,v)
  if(!result.reached&&total+1e-8>=result.need)result.reached=iso(day)
 }
 months.push(...[...calendar.values()].map(m=>({...m,ratio:+m.ratio.toFixed(6)})))
 result.count=Math.floor(total+1e-8)
 result.estimate=Math.floor((total+1e-8)*1000)/1000
 if(months.some(m=>m.overlap))issues.push('重叠日期只取最高工时比例，需另核是否可以合并')
 return result
}


export function lawControls(d,o,j,periods,ongoing,{change,control}){
 const type=control(d,'准入预审 · 本段实际工作',{'':'待核',foreign:'已取得资格的境外法律执业',supervised:'境外注册所需的受督导执业',legal:'NSW 政府或相关机构法律服务',court:'NSW 法院行政'},o.legalType,v=>change(o,'legalType',v))
 const extra=document.createElement('div')
 d.append(extra)
 const checks=['legalTraining','legalSystem'].map((k,i)=>control(extra,i?'已核实当地法律制度及监管框架与 NSW 实质等同的证据':'已核实境外律师督导及为取得当地注册或执业授权所需的证明',{'':'待核',yes:'已核实',no:'排除'},o[k],v=>change(o,k,v)))
 const toggle=()=>{extra.hidden=type.value!=='supervised'}
 toggle();type.addEventListener('change',toggle)
 const base=control(d,'该段全职每周标准工时','number',o.base,v=>change(o,'base',v))
 const proof=control(d,'已核准入预审所需的工作性质、实际起止日（仅填月份时已核实整月）和工时证明',{'':'待核',yes:'已核实',no:'排除'},o.legalProof,v=>change(o,'legalProof',v))
 for(const el of [base,type,...Object.values(periods),ongoing].filter(Boolean))el.addEventListener(el.type==='number'?'input':'change',()=>{
  if(el===periods.body)o.correctedBody=true
  checks.forEach((field,i)=>{o[i?'legalSystem':'legalTraining']=field.value='';field.syncMaterial?.()})
  proof.value='';proof.syncMaterial?.();change(o,'legalProof','')
 })
}
export function lawView(parent,r,{make,section}){
 legalView(parent,r.certificates,{make,section})
 const box=section(parent,'澳洲法律准入 · Priestley 11 课程线索',true)
 make(box,'small','按学历分组，多门课可以共同提供线索。跨学历证据请逐项核实。NSW LPAB 指引 2.1.4 一般参考每领域 36 教学小时，仅比较大纲明确列出的时数。多领域课程须另核分配。')
 for(const t of r.topics){
  make(box,'p',t.name+' · '+(t.candidate?'有线索，待核大纲':t.combinedOnly?'线索分散在不同学历，请核对能否合并':t.hits.length?'证据不足':'未找到对应记录'))
  for(const p of t.programs)make(box,'small','学历 '+p.program+' · '+(p.complete?'主题有线索':'仅涉及部分主题')+' · '+(p.hours===null?'教学时数待核':'已识别 '+p.hours+' 小时'+(p.hours<36?'，距参考值 '+Number((36-p.hours).toFixed(2))+' 小时':'，达到参考时数'))+(p.unknown?' · '+p.unknown+' 门课时数待核':''))
  for(const h of t.hits)make(box,'small',['学历 '+h.program,h.hours!==null?h.hours+' 小时':h.shared?'跨领域时数待分配':'',h.code,h.title,h.grade,h.outline?'含大纲':'课名',h.valid?'':'成绩、学分或内容待核'].filter(Boolean).join(' · '))
 }
 pltView(box,r.plt,{make,section})
 stateView(box,r.local,make)
 if(r.need){
  make(box,'p','截至 '+(r.cut||'待核')+' · 覆盖 '+r.days+' 天 · 全职等值初估 '+r.estimate+' / '+r.need+' 个月 · '+(r.reached?'参考达到日 '+r.reached:'距参考值 '+Number((r.need-r.estimate).toFixed(3))+' 个月'))
  make(box,'small','按每段连续期间的起日逐日折算至申请前一天，最晚计至所选完整月底。仅有月份时只计确认的整月。同日重叠取最高比例。折算为本站估计，境外七年是审查参考，政府服务须另申请豁免。')
  const calendar=section(box,'按月查看日期重叠与折算')
  for(const m of r.months)make(calendar,'p',m.month+' · 第 '+m.sources.join('、')+' 段 · 覆盖 '+m.days+' 天 · 重叠 '+m.overlap+' 天 · 折算 '+m.ratio+' 个月')
  for(const h of r.history)make(box,'p','第 '+h.i+' 段 · '+(h.why.join('、')||(h.supervised?'境外受督导 · ':'')+h.start+' 至 '+h.end+(h.exact?'':'（整月申报）')+' · 全职比例 '+(h.ratio*100).toFixed(1)+'%'))
 }
 for(const v of r.issues)make(box,'p',v,'warn')
}

