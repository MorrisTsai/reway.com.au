import {payStatus,neverHeld,workWarning} from './evidence-status.js'
import {splitPayroll,bindPayroll} from './job-pay.js'
import {splitLeave,bindLeave,tradeLeaveDraft,roleLeaveDraft} from './employment-leave.js'
import {employmentProof,alternateDates,mixedEvidence} from './acs-employment.js'
import {vetJobEvidence} from './vet-evidence.js'
import {vetCoverage} from './vet-service.js'
import {excludedTitle} from './vet-study.js'
import {surveyJob} from './survey.js'
import {quantityJob} from './quantity.js'
import {physioJob} from './physio.js'
import {physicsJob,medicalTitle} from './physics.js'
import {aopaJob} from './aopa.js'
import {otJob} from './occupational.js'
import {speechJob} from './speech.js'
import {dietJob} from './dietetics.js'
import {veterinaryJob} from './veterinary.js'
import {architectureJob} from './architecture.js'
import {nuclearJob} from './nuclear.js'
import {aviationJob} from './aviation.js'
import {dentalJob} from './dental.js'
import {pharmacyJob} from './pharmacy.js'
import {naatiJob} from './naati.js'
import {imagingJob} from './imaging.js'
import {labJob,labOverlaps} from './laboratory.js'
import {psychJob} from './psychology.js'
import {careJob} from './childcare.js'
import {socialJob} from './social.js'
import {communityJob,communityRange} from './community.js'
import {managementJob,managementRange} from './management.js'
import {accountants,accountingJob} from './accounting.js'
import {offshoreJob} from './offshore.js'
import {tradeRange} from './trade-days.js'
import {msaJob,msaMonth} from './msa.js'
import {teachingJob} from './teacher.js'
import {engineeringJob,engineeringTimeline} from './engineering.js'
import {practiceLines} from './practice.js'
import {dayIndex,absences,employmentAbsences} from './acs-days.js'
import {relevance} from './relevance.js'
import {splitLines,documentBreak} from './course-ledger.js'
const monthNames='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ')
const monthWord='(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)'
const year='(?:19|20)\\d{2}',mm='(?:1[0-2]|0?[1-9])'
const namedDay='\\d{1,2}(?:st|nd|rd|th)?'
const date='(?:'+year+'(?:[./-]'+mm+'(?:[./-]\\d{1,2})?|\\s*年\\s*'+mm+'\\s*月(?:\\s*\\d{1,2}\\s*日)?)|(?:\\d{1,2}[./-])?'+mm+'[./-]'+year+'|(?:'+namedDay+'[ -])?'+monthWord+'[ ,.-]+'+year+'|'+monthWord+'\\.? '+namedDay+',? '+year+')'
const joiner='(?:-|–|—|~|～|to|through|until|至|到)'
const range=new RegExp('(?<![a-z0-9])(?<!\\d[./-])('+date+')\\s*'+joiner+'\\s*('+date+'|current|present|now|ongoing|目前|至今|今|现在|現在)(?![a-z0-9]|[./-]\\d|(?<=月)\\s*\\d+\\s*日)','ig')
// Rejoin only an explicit date range at a line break. Empty placeholders
// keep all original source indices, including payroll, leave and warnings.
const wrapEnd=new RegExp('(?:'+date+')(?:\\s*'+joiner+')?$','i')
const wrapSeparator=new RegExp('^'+joiner+'$','i')
function joinPeriods(lines){
 const result=[...lines],ends=new Map()
 for(let i=0;i<result.length-1;i++){
  const first=result[i],second=result[i+1]
  if(!first||!second||rangeCheck(first)||!wrapEnd.test(first)||rangeCheck(second))continue
  const last=wrapSeparator.test(second)?i+2:i+1
  if(!result[last]||rangeCheck(result[last]))continue
  const joined=result.slice(i,last+1).join(' ')
  const hits=[...joined.matchAll(range)]
  if(hits.length!==1||hits[0].index>=first.length||hits[0].index+hits[0][0].length<=first.length)continue
  result[i]=joined
  result.fill('',i+1,last+1)
  ends.set(i,last)
  i=last
 }
 return {result,ends}
}
const monthIndex=(y,m)=>+y*12+Number(m)-1
export const monthLabel=m=>Number.isInteger(m)?Math.floor(m/12)+'-'+String(m%12+1).padStart(2,'0'):''
const pattern=s=>s&&s.match(/^((?:19|20)\d{2})-(0[1-9]|1[012])$/)
export function asMonth(s){
 const a=pattern(s)
 return a?monthIndex(a[1],a[2]):null
}
function parseDate(s){
 const nums=s.match(/\d+/g)||[],yr=nums.find(x=>x.length===4)
 if(!yr)return {ongoing:true}
 const name=s.match(/[a-z]{3,}/i)?.[0].toLowerCase().slice(0,3)
 const values=nums.filter(v=>v!==yr)
 const month=name?monthNames.indexOf(name)+1:nums[0]===yr?+values[0]:+values.at(-1)
 const d=name?+values[0]:values.length>1?+(nums[0]===yr?values[1]:values[0]):null
 const days=new Date(Date.UTC(+yr,month,0)).getUTCDate()
 const suffix=s.match(/\d(st|nd|rd|th)\b/i)?.[1].toLowerCase()
 const expected=d>=11&&d<=13?'th':({1:'st',2:'nd',3:'rd'}[d%10]||'th')
 const ambiguous=!name&&nums[0]!==yr&&d&&d<=12&&month!==d
 const iso=d?yr+'-'+String(month).padStart(2,'0')+'-'+String(d).padStart(2,'0'):''
 return {value:monthIndex(yr,month),day:d||null,iso,ambiguous:!!ambiguous,days,invalid:!month||month>12||d>days||d===0||!!suffix&&suffix!==expected}
}
// A standalone title can precede or follow its dates. Keep the date as
// the evidence anchor and never borrow a title from an adjacent period.
const titleKey=s=>s.normalize('NFKC').replace(/^(?:job title|position|role|職稱|职称|職位|职位)\s*[:：]\s*/i,'').trim().toLowerCase()
let titleNames=new Set()
export function indexJobTitles(rows){
 titleNames=new Set(rows.flatMap(r=>[r.name,r.cn]).filter(Boolean).map(titleKey))
}
function boundaries(lines,all){
 for(const [k,item] of all.entries()){
  const {i,multi,last}=item
  item.standalone=lines[i].replace(range,'').trim().length<3
  item.detached=multi||item.standalone&&(all[k-1]?.last===i-1||all[k+1]?.i===last+1)
  item.leading=i
  if(item.detached||!item.standalone)continue
  const before=i>0&&titleNames.has(titleKey(lines[i-1]))
  const after=last+1<lines.length&&titleNames.has(titleKey(lines[last+1]))
  if(before&&after||before&&all[k-1]?.following===i-1){
   item.detached=true
   if(before&&all[k-1]?.following===i-1)all[k-1].detached=true
  }else if(after)item.following=last+1
  else if(before||!k&&i>0&&!rangeCheck(lines[i-1]))item.leading=i-1
 }
}
const weeklyPattern=/(?:每[週周]\s*(?:工作|工時|工时)?\s*:?\s*(\d+(?:\.\d+)?)\s*(?:小时|小時)|(\d+(?:\.\d+)?)\s*(?:paid\s+)?(?:hours?|hrs?|h)\s*(?:per\s+(?:week|wk)|\/\s*(?:week|wk|w)|p\.?\s*\/?\s*w\.?(?![a-z])|weekly|a week)\b|(?<!(?:translation|interpreting) minimum )(?:weekly hours?|hours? per week|hrs?\/wk|weekly working hours?)\s*:?\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*小[時时]\s*\/\s*[週周])/gi
const uncertainHours=/(?:\d+(?:\.\d+)?\s*(?:h(?:ours?|rs?)?|小时|小時)?\s*(?:[-–—~～至到/]|to\b|or\b|and\b|或)\s*|\b(?:up to|less than|under|maximum(?: of)?|at most|approximately|about|average(?: of)?|between|varies from)\s*|[<>≤≥~约約]|最多|少于|少於|不足|平均)\s*$/i
function workHours(body){
 const found=[...body.matchAll(weeklyPattern)]
 const weekly=[...new Set(found.map(m=>+(m[1]||m[2]||m[3]||m[4])))]
 const uncertain=found.some(m=>{
  const prefix=body.slice(0,m.index).split(' · ').at(-1)
  const suffix=body.slice(m.index+m[0].length).split(' · ')[0]
  return /(?:\d[,.]|[−-])$/.test(prefix)||/^[,.]\d/.test(suffix)||uncertainHours.test(prefix)||/(?:^|\s)(?:average|maximum|approximate)\s*$/i.test(prefix)||/^\s*(?:[-–—~～至到/]|to\b|or\b|或)\s*\d|^\s*(?:on average|maximum|or less|以下|左右|不等)/i.test(suffix)
 })
 const conflict=uncertain||/每[周週]\s*(?:工作|工時|工时)?\s*:?\s*\d+(?:\.\d+)?\s*(?:[-–—~～至到/]|或)\s*\d+(?:\.\d+)?\s*小[時时]/.test(body)||weekly.length>1||/更正|冲突|修正|排班不固定|工[時时]不固定|\b(?:vary|variable|varies|varying|corrected(?!\s+(?:rounding|software|code|calculation|spelling|programming)\b)|disputed)\b/i.test(body)
 return {found,weekly,conflict}
}
export function parseJobs(text,offset=0,visit){
 const lines=splitLines(text),jobs=[],warnings=[],all=[],excludedLines=[]
 if(lines.includes(documentBreak)){
  let start=0
  for(let i=0;i<=lines.length;i++){
   if(i<lines.length&&lines[i]!==documentBreak)continue
   const doc=parseJobs(lines.slice(start,i).join('\n'),start+offset,visit)
   jobs.push(...doc.jobs.map(j=>({...j,source:start+j.source,...(j.headingLine?{headingLine:start+j.headingLine}:{})})))
   excludedLines.push(...(doc.excludedLines||[]).map(n=>n+start))
   warnings.push(...doc.warnings)
   start=i+1
  }
  return {lines,jobs,warnings:[...new Set(warnings)],...(excludedLines.length?{excludedLines}:{})}
 }
 const pay=splitPayroll(lines)
 const {result,ends}=joinPeriods(pay.work)
 const {work,items}=splitLeave(result,date)
 const {logs,scan}=practiceLines(work)
 for(const [i,line] of scan.entries()){
  const runs=[...line.matchAll(range)]
  for(const match of runs)all.push({match,i,last:ends.get(i)??i,multi:runs.length>1})
 }
 boundaries(work,all)
 for(const [k,{i,match,leading,detached,following}] of all.entries()){
  const from=parseDate(match[1]),to=parseDate(match[2])
  const start=monthLabel(from.value+(from.day>1?1:0)),end=to.ongoing?'':monthLabel(to.value-(to.day&&to.day<to.days?1:0))
  const next=all[k+1]?.leading??lines.length
  const trailing=detached?i+1:Math.min(next,lines.length,(ends.get(i)??i)+16)
  const schedules=[]
  for(let pos=i;pos<Math.min(next,lines.length);pos++)if(!detached&&logs.has(pos))schedules.push(logs.get(pos))
  const body=(schedules.length?scan:work).slice(leading,Math.max(i+1,trailing)).filter(Boolean).join(' · ')
  const {found,weekly,conflict:earlyConflict}=workHours(body)
  // A later hours correction must invalidate the initial value even when
  // it falls outside the short duty excerpt. Never infer hours from it.
  const later=trailing<next&&!detached&&found.length?workHours(scan.slice(trailing,next).join(' · ')):null
  const conflict=earlyConflict||!!(later&&(later.conflict||later.weekly.some(h=>!weekly.includes(h))))
  const title=found.reduce((s,m)=>s.replace(m[0],''),scan[following??leading]).replace(range,'').replace(/\b(?:paid|full[ -]time|part[ -]time|in australia|overseas employment|work experience)\b|带薪|有薪|帶薪|澳洲境内|境外工作/gi,'').trim()
  // Keep standalone pay/status declarations even before the first dated
  // job or after the duty excerpt limit. Never borrow from a different job.
  const first=k===0?0:leading
  const status=[]
  for(let pos=first;pos<next;pos++)if(work[pos]&&workWarning(work[pos]))status.push(pos)
  visit?.(first+offset,next+offset,status.map(pos=>pos+offset),i+offset)
  const evidence=status.length?[body,...status.map(pos=>work[pos])].join(' · '):body
  const paid=payStatus(evidence)
  const domestic=/\b(?:in australia|australian employment|work location: australia)\b|澳洲境[内內]|澳大利[亚亞]境[内內]/i.test(body)
  const overseas=/\b(?:overseas employment|outside Australia|work location: overseas)\b|境外工作/i.test(body)
  const region=domestic===overseas||/\bnot (?:in australia|overseas|outside australia|australian employment)\b/i.test(body)?'':domestic?'au':'off'
  const absent=neverHeld(evidence)
  if(absent||paid==='no'){
   for(let line=first;line<next;line++)excludedLines.push(line)
   if(absent)warnings.push('工作日期行 '+(offset+i+1)+' · 记录注明未任职，已排除该段，请核对原文')
  }
  const invalid=from.invalid||to.invalid||(!to.ongoing&&(from.value>to.value||!!from.iso&&!!to.iso&&from.iso>to.iso))
  jobs.push({...(absent?{absent:true}:{}),...(schedules.length?{practiceLog:schedules.join('\n')}:{}),startDay:from.ambiguous||from.invalid?'':from.iso,endDay:to.ambiguous||to.invalid?'':to.iso||'',ambiguousDay:!!(from.ambiguous||to.ambiguous),source:i+1,...(leading<i?{headingLine:leading+1}:{}),period:match[0],body,title,start:invalid?'':start,end:invalid?'':end,current:!!to.ongoing,paid:detached||conflict?'':paid,hours:detached||conflict||weekly.length!==1?'':String(weekly[0]),region,detached,conflict,invalid,partial:!!(from.day>1||to.day&&to.day<to.days)})
 }
 // A labelled pay period after a wrapped range still refers to the
 // first source line of that range. Do not cross a non-date line.
 const starts=new Map([...ends].map(([first,last])=>[last,first]))
 bindPayroll(pay.items.map(r=>({...r,anchor:starts.get(r.anchor)??r.anchor})),jobs,warnings,offset)
 bindLeave(items,jobs,lines,warnings,offset)
 for(let i=jobs.length-1;i>=0;i--)if(jobs[i].absent)jobs.splice(i,1)
 if(jobs.some(j=>j.detached))warnings.push('日期与职位可能分栏排列，请逐条确认职责归属')
 if(!jobs.length&&text)warnings.push('没有可靠起止月份，可手动补充期间。年份或累计小时不能自动换算为工作月数。')
 if(/\b(19|20)\d\d\s*[-–—]\s*(?:(?:19|20)\d\d|current|present)\b/i.test(text))warnings.push('仅写年份的记录需要补充月份')
 return {jobs,warnings,lines,...(excludedLines.length?{excludedLines}:{})}
}
export function dateOnly(line){
 const matches=[...line.matchAll(range)]
 return matches.length===1&&matches[0][0]===line
}
function rangeCheck(s){
 range.lastIndex=0
 const matched=range.test(s)
 range.lastIndex=0
 return matched
}
const months=(map,cut=-Infinity)=>Math.floor([...map.entries()].reduce((a,[m,v])=>a+(m>=cut?v.fraction:0),0)+1e-8)
export function ledger(parsed,profile,config){
 const {asOf,qualification,authority,decisions=[],extra=[],fullTime,skilled}=config
 const last=asMonth(asOf),award=asMonth(qualification),official=asMonth(skilled)
 if(last===null)throw Error('An explicit last closed month is required')
 const type=authority?.split(' (')[0]||''
 const sv=type==='ISNSW'
 const qs=type==='AIQS'
 const pt=type==='APC'
 const mp=type==='ACPSEM'
 const op=type==='AOPA'
 const otc=type==='OTC'
 const spa=type==='SPA'
 const diet=type==='DAA'
 const avbc=type==='AVBC'
 const arch=type==='AACA'
 const nm=type==='ANZSNM'
 const casa=type==='CASA'
 const dental=type==='ADC'
 const pharmacy=type==='APharmC'
 const naati=type==='NAATI'
 const naDate=config.naati?.date
 const naEnd=naati&&dayIndex(naDate)!==null?asMonth(naDate.slice(0,7)):null
 const naFirst=naEnd===null?null:naEnd-120+(naDate.endsWith('-01')?0:1)
 const imaging=type==='ASMIRT'
 const aims=type==='AIMS'
 const aps=type==='APS'
 const psychFirst=aps&&dayIndex(config.psychRequest)!==null?asMonth(config.psychRequest.slice(0,7))-120+(config.psychRequest.endsWith('-01')?0:1):last-119
 const care=type==='ACECQA'
 const aasw=type==='AASW'
 const socialAnchor=aasw&&dayIndex(config.socialDate)!==null?asMonth(config.socialDate.slice(0,7))+(config.socialDate.endsWith('-01')?0:1):last+1
 const cwa=type==='Community Work Australia'
 const cwaAnchor=cwa&&dayIndex(config.cwaDate)!==null?asMonth(config.cwaDate.slice(0,7))+(config.cwaDate.endsWith('-01')?0:1):last+1
 const management=type==='IML'
 const anchor=management&&dayIndex(config.imlDate)!==null?asMonth(config.imlDate.slice(0,7))+(config.imlDate.endsWith('-01')?0:1):last+1
 const imlFirst=anchor-120,imlRecent=anchor-60
 const accounting=accountants.includes(type)
 const floor=['ISNSW','AIQS','APC','ACPSEM','AOPA','OTC','SPA','DAA','AVBC','ANZSNM','CASA','ADC','APharmC','NAATI','APS','AASW',...accountants,'AITSL','ACS','VETASSESS','Engineers Australia'].includes(type)?20:null
 const pointMonths=new Map(),record=new Map(),relatedMonths=new Set(),possible=new Set(),uncertain=new Set()
 const warnings=[...parsed.warnings]
 const jobs=[...parsed.jobs,...extra]
 if(!['ACS','VETASSESS'].includes(type)&&jobs.some(j=>j.leaveDraft))warnings.push('工作记录含休假。该机构未自动采用提取日期，请按适用途径核实可计期间。')
 const traces=config.traceMonths?jobs.map(()=>[]):null
 const multiple=accounting&&jobs.filter((_,i)=>decisions[i]?.relevant==='yes').length>1
 const entries=jobs.map((item,i)=>{
  const change=decisions[i]||{}
  const j={...item,...change}
  if(config.practice){
   for(const key of ['start','end'])if(Object.hasOwn(change,key)&&!Object.hasOwn(change,key+'Day'))j[key+'Day']=''
   if(j.current){
    j.practiceCurrent=change.current===true
    j.practiceThrough=monthLabel(last)
   }
  }
  if(config.voyages&&change.body)j.detached=false
  const acs=type==='ACS'
  const trade=config.msa||config.offshore
  if(type==='ANMAC'&&change.start&&(change.end||change.current===true)&&change.proof==='yes')j.adjusted=true
  if(type==='ANMAC'||type==='Engineers Australia'||trade||type==='VETASSESS'||sv||qs||pt||mp||op||otc||spa||diet||avbc||acs||config.jrp||accounting||type==='AITSL'||config.surveyor||config.law||management||cwa||aasw||care||aps||aims||imaging||naati||pharmacy||arch||nm||casa||dental){
   if(Object.hasOwn(change,'start')&&!Object.hasOwn(change,'startDay'))j.startDay=''
   if(Object.hasOwn(change,'end')&&!Object.hasOwn(change,'endDay'))j.endDay=''
   for(const [k,delta] of [['start',1],['end',-1]]){
    const iso=j[k+'Day'],day=dayIndex(iso)
    if(day===null)continue
    const month=asMonth(iso.slice(0,7))
    const boundary=delta===1?iso.endsWith('-01'):new Date((day+1)*86400000).getUTCDate()===1
    j[k]=monthLabel(month+(boundary?0:delta))
   }
   if(j.startDay&&(j.current||j.endDay))j.ambiguousDay=false
  }
  const ea=type==='Engineers Australia'
  const rawStart=asMonth(j.start)
  if(ea&&award!==null&&rawStart!==null&&rawStart<=award&&(j.current||asMonth(j.end)>award)){
   j.originalStart=j.start
   j.start=monthLabel(award+1)
  }
  const m=asMonth(j.start),rawEnd=j.current?last:asMonth(j.end)
  const end=config.capEnd&&rawEnd!==null?Math.min(rawEnd,last):rawEnd
  const tag=relevance(j.body,profile,'work',change.body?'':item.title)
  const reasons=[]
  const valid=m!==null&&end!==null&&end>=m&&end<=last&&m>=1900*12
  if(j.ambiguousDay&&!acs&&type!=='VETASSESS'&&change.start&&change.end)j.ambiguousDay=false
  if(j.ambiguousDay)reasons.push('日月顺序不明确，请确认实际日期')
  if(item.current&&!change.current&&change.current!==false&&!change.end)reasons.push('请确认仍在职及实际截止月')
  if(j.detached&&!change.body)reasons.push('日期与工作未绑定')
  if(j.conflict&&!(change.hours&&change.paid))reasons.push('工时或薪资冲突')
  if(!type)reasons.push('请选择适用评估机构')
  const survey=sv?surveyJob(j,config.survey,reasons):null
  if(survey){reasons.push(...survey.why.slice(reasons.length));if(!survey.points)reasons.push('签证月份须核学历日期、带薪、工时与地区')}
  const quantity=qs?quantityJob(j,config.quantity,reasons):null
  if(quantity){reasons.push(...quantity.why.slice(reasons.length));if(!quantity.points)reasons.push('签证月份须核带薪、工时与地区')}
  const physio=pt?physioJob(j,config.physio,reasons):null
  if(physio){reasons.push(...physio.why.slice(reasons.length));if(!physio.points)reasons.push('须核每周工时及工作地区')}
  const physics=mp?physicsJob(j,config.physics,reasons):null
  if(physics){reasons.push(...physics.why.slice(reasons.length));if(!physics.points)reasons.push('签证月份另核学位、职责、地区及带薪证明')}
  const aopa=op?aopaJob(j,config.aopa,reasons):null
  if(aopa){reasons.push(...aopa.why.slice(reasons.length));if(!aopa.points)reasons.push('签证月份另核专业职责、地区及带薪证明')}
  const ot=otc?otJob(j,config.ot,reasons):null
  if(ot){reasons.push(...ot.why.slice(reasons.length));if(!ot.points)reasons.push('签证月份另核专业资格后任职、执业依据和带薪证明')}
  const speech=spa?speechJob(j,config.speech,reasons):null
  if(speech){reasons.push(...speech.why.slice(reasons.length));if(!speech.points)reasons.push('签证月份另核地区、薪资和工时')}
  const dietitian=diet?dietJob(j,config.dietitian,reasons):null
  if(dietitian){reasons.push(...dietitian.why.slice(reasons.length));if(!dietitian.points)reasons.push('签证月份另核地区、薪资和工时')}
  const veterinary=avbc?veterinaryJob(j,config.veterinary,reasons,config.veterinary.last):null
  if(veterinary)reasons.push(...veterinary.why.slice(reasons.length))
  const architecture=arch?architectureJob(j,config.architecture,valid?m:null,valid?end:null,Number(j.base||fullTime),reasons):null
  if(architecture)reasons.push(...architecture.why.filter(v=>!reasons.includes(v)))
  const nmt=nm?nuclearJob(j,config.nuclear):null
  if(nmt)reasons.push(...nmt.why)
  const flying=casa?aviationJob(j,config.flying,reasons,change.current===true):null
  if(flying)reasons.push(...flying.alerts.filter(v=>!reasons.includes(v)))
  const adc=dental?dentalJob(j,config.dental,valid?m:null,valid?end:null,reasons):null
  if(adc)reasons.push(...adc.reasons.slice(reasons.length))
  const dutyGap=change.relevant==='no'||!change.relevant&&tag.related!=='direct'
  if(j.paid!=='yes')reasons.push(j.paid==='no'?'无薪':'缺带薪证明')
  if(!(Number(j.hours)>0&&Number(j.hours)<=168))reasons.push('周工时待核')
  else if(floor&&+j.hours<floor)reasons.push('不足每周 '+floor+' 小时')
  if(config.jrp&&j.finalPayDraft)j.jrFinalPeriods??=j.finalPayDraft
  if(config.jrp&&j.payDraft)j.jrPayPeriods??=j.payDraft
  if(config.jrp&&j.leaveRows)j.jrLeave??=tradeLeaveDraft(j,true)
  const tradeBreaks=trade?employmentAbsences(j,config.tradeClosed||asOf,j.tradeLeave??tradeLeaveDraft(j)):null
  if(tradeBreaks)reasons.push(...tradeBreaks.issues)
  const exact=trade?tradeRange(j,config,asMonth):null
  if(exact?.error)reasons.push(exact.error)
  if(trade&&((j.startDay&&dayIndex(j.startDay)===null)||(!j.current&&j.endDay&&dayIndex(j.endDay)===null)||item.invalid&&!exact&&!change.start&&!change.end))reasons.push('实际工作日期无效')
  const msa=config.msa?exact&&!exact.error?msaJob(j,asMonth(j.startDay.slice(0,7)),asMonth(new Date((exact.until-1)*86400000).toISOString().slice(0,7))):msaJob(j,valid?m:null,end):null
  if(msa){
   if(!msa.usable)reasons.push(...msa.issues)
   if(change.relevant!=='yes'||change.proof!=='yes')reasons.push('MSA 需逐段核实职责、工时及证据')
  }
  if(config.offshore)reasons.push(...offshoreJob(j,config.offshore))
  const base=imaging?Number(j.base):aims?35:care?Number(j.base):cwa?30:msa?msa.basis:Number(j.base||fullTime)
  if(config.surveyor&&award===null)reasons.push('缺相关学位完成月')
  if(config.surveyor&&end<=award)reasons.push('取得学位前的经历')
  if(type!=='ANMAC'&&!config.surveyor&&!floor&&!(base>0&&base<=168))reasons.push('缺适用全职周工时基准')
  const fraction=config.surveyor||floor||type==='ANMAC'?1:Math.min(1,+j.hours/base)
  if(acs){
   if(j.eligibility==='no')reasons.push('非合资格 ACS 工作时段')
   if(j.proof==='no')reasons.push('薪资或工作证据不足')
   if(/partially paid leave|half.pay leave|半薪假|部分带薪假/i.test(j.body)&&j.eligibility!=='yes')reasons.push('需排除部分带薪休假')
   if(config.adultDate&&dayIndex(config.adultDate)!==null){
    if(dayIndex(j.startDay)!==null?j.startDay<=config.adultDate:j.start&&j.start<=config.adultDate.slice(0,7))reasons.push('须确认工作在年满 18 岁后开始')
   }
  }
  if(type==='VETASSESS'){
   if(profile.code==='234915'&&/^(?:physiotherap(?:ist|y)|physical therapist|物理治療師|物理治疗师)$/i.test((change.body||j.title||'').trim()))reasons.push('物理治疗工作不能用于运动生理学家评估')
   const excluded=excludedTitle(config.vetRef,j,change)
   if(excluded&&j.vetScope!=='close')reasons.push('职位与专页排除岗位一致 · '+excluded+'，请核实实际职务及提名代码')
   if(profile.code==='234914'&&medicalTitle.test(j.body))reasons.push('医学物理师须另核 ACPSEM')
   if(j.vetEligible==='no'||j.proof==='no')reasons.push('未满足技能层级或证据要求')
   if(j.vetEligible!=='yes'&&/partially paid leave|half.pay leave|unpaid leave|placement for credit|mandatory internship|半薪假|部分带薪假|无薪假|学分实习/i.test(j.body))reasons.push('请拆分并排除非全薪休假和取得资格的实习')
  }
  const vetDocs=type==='VETASSESS'&&config.vetDocs?vetJobEvidence(change,config.vetDocs.chart):null
  if(vetDocs?.issues.length)reasons.push('本段工作材料待核 · '+vetDocs.issues.length+' 项')
  const vetBreaks=type==='VETASSESS'?employmentAbsences(j,config.vetClosed||asOf,j.vetLeave??j.leaveDraft):null
  if(vetBreaks)reasons.push(...vetBreaks.issues)
  let vetClose=false
  if(type==='VETASSESS'&&j.vetScope==='close'){
   const same=/^\d{6}$/.test(j.vetCode||'')&&j.vetCode.slice(0,4)===profile.code.slice(0,4)&&j.vetCode!==profile.code
   const precise=dayIndex(j.startDay)!==null&&(j.current?change.current===true:dayIndex(j.endDay)!==null&&j.startDay<=j.endDay)
   vetClose=same&&!reasons.length&&(valid||precise)&&(!j.current||change.current===true)&&change.relevant==='yes'&&change.proof==='yes'&&j.vetEligible==='yes'
   reasons.push(!same?'请核对同一 ANZSCO 单元组的另一职业代码，跨组晋升另核':vetClose?'仅核认定日起的密切相关工作，不用于满足提名门槛':'同组经历，待核职责、技能层级及证据')
  }
  const teaching=type==='AITSL'?teachingJob(j,profile.code,award,last,asMonth,config):null
  if(teaching){
   teaching.first=Math.max(m,teaching.from)
   teaching.end=Math.min(end,teaching.until)
   reasons.push(...teaching.reasons)
   if(item.invalid&&!change.start&&!change.startDay)reasons.push('原工作日期无效，请修正')
  }
  const account=accounting?accountingJob(type,j,award,m,end,config.accountCut,multiple,config):null
  if(account&&item.invalid&&!change.start&&!change.startDay)reasons.push('请修正原文中的无效日期')
  if(account)reasons.push(...account.issues)
  const ap=pharmacy?pharmacyJob(j,config.pharmacy,m,end,rawEnd):null
  if(ap)reasons.push(...ap.reasons)
  const naItem=naati?naatiJob(j,config.naati):null
  if(naItem){
   reasons.push(...naItem.reasons)
   if(valid&&naEnd!==null&&(end<naFirst||m>=naEnd))reasons.push('不在评估前十年完整月份内')
  }
  const imagingItem=imaging?imagingJob(j,change,config,award,valid?end:null):null
  if(imagingItem)reasons.push(...imagingItem.reasons)
  const lab=aims?labJob(j,change,config,award,valid?end:null):null
  if(lab)reasons.push(...lab.reasons)
  const psych=aps?psychJob(j,change,config,valid?end:null,award,psychFirst):null
  if(psych)reasons.push(...psych.reasons)
  const child=care?careJob(j,change,valid?end:null,award,config):null
  if(child)reasons.push(...child.reasons)
  const social=aasw?socialJob(j,valid?m:null,valid?end:null,award,socialAnchor,config):null
  if(social)reasons.push(...social.reasons)
  const serviceRange=cwa?communityRange(profile.code,j,config,asMonth,reasons):null
  if(cwa){
   reasons.push(...communityJob(profile.code,j))
   if(item.invalid&&!change.start&&!change.startDay)reasons.push('原文工作日期无效，请修正')
   if(change.proof!=='yes'||change.relevant!=='yes')reasons.push('须确认相关职责、薪酬与工时')
   if(j.current&&change.current!==true)reasons.push('须确认目前在职')
  }
  const iml=management?managementJob(profile.code,j,change,tag):null
  if(iml){
   reasons.push(...iml.reasons)
   iml.range=managementRange(j,config,asMonth,reasons)
   iml.fraction=Number.isFinite(fraction)?fraction:0
   if(item.invalid&&!change.start&&!change.startDay)reasons.push('原日期无效，请核实实际日期')
   if(j.current&&change.current!==true)reasons.push('请先确认目前仍在职')
   if(!['yes','no'].includes(j.imlCurrency))reasons.push('请区分与提名直接相关的近期工作')
  }
  if(ea&&j.leaveRows)j.eaLeave??=roleLeaveDraft(j)
  const eaLeaveIssues=[]
  const eaOmitted=ea&&j.eaLeave?absences(j.eaLeave,-Infinity,Infinity,eaLeaveIssues):[]
  const engineering=ea?engineeringJob(j,change,award,m,profile.code==='133211'):null
  if(engineering){
   engineering.base=[...reasons]
   engineering.ongoing=change.current===true
   engineering.corrected=!!(change.startDay&&(change.endDay||change.current))
   reasons.push(...engineering.issues)
   if(engineering.monthHold)reasons.push('仅计算工程学历完成之后的完整月')
  }
  const nursingBase=type==='ANMAC'?[...reasons]:undefined
  if(dutyGap)reasons.push(change.relevant==='no'?'排除此段':'职责相关性待核')
  if(type==='ANMAC'&&(j.proof==='no'||j.letter==='no'))reasons.push('缺 ANMAC 推荐信或工作证明')
  const acsBreaks=acs?employmentAbsences(j,config.acsClosed||asOf,j.acsLeave??j.leaveDraft):null
  if(acsBreaks)reasons.push(...acsBreaks.issues)
  const acsMixed=acs&&config.acsMode==='mixed'?mixedEvidence(j):null
  const acsMode=acsMixed?.mode??config.acsMode
  if(acsMixed?.issues.length)reasons.push('ACS · '+acsMixed.label+' · '+acsMixed.issues.length+' 项证明条件待处理')
  const acsDates=acs?alternateDates(j,acsMode,asOf,config.acsSubmission):null
  if(acsDates)reasons.push(...acsDates.issues)
  const dayIssues=[...reasons]
  const vetPrior=type==='VETASSESS'&&j.vetScope==='prior'
  const vetConfirm=type==='VETASSESS'&&(!j.vetScope||vetPrior)&&j.vetEligible==='yes'&&change.proof==='yes'&&change.relevant==='yes'&&(!j.current||change.current===true)&&dayIssues.every(v=>v==='不足每周 20 小时')
  const vetReady=vetConfirm&&!vetPrior
  if(vetPrior)reasons.push(vetConfirm?'仅供前段相关经验试算，不计入高度相关工作和计分':'前段相关经验待核职责、技能层级、工时及证据')
  else if(type==='VETASSESS'&&j.vetScope&&j.vetScope!=='close')reasons.push('工作用途无效，请重新选择')
  if(!valid&&!serviceRange?.exact&&!iml?.range?.exact&&!account?.range?.exact&&!teaching?.range?.exact)reasons.push('起止月份无效、非完整月或超过截止月')
  const count=valid?end-m+1:null
  const qualified=(cwa?!!serviceRange:iml?!!iml.range:account?!!account.range:teaching?!!teaching.range:valid)&&!reasons.length
  const acsProof=acs&&['staff','agency'].includes(acsMode)?employmentProof(j,acsMode):null
  const verified=qualified&&(!ea||engineering.ready)&&(type!=='VETASSESS'||j.vetEligible==='yes')&&(type!=='ANMAC'||j.letter==='yes')&&(!acs||change.eligibility==='yes')&&change.relevant==='yes'&&change.proof==='yes'
  if(valid)for(let n=m;n<=end;n++){
   const slot=traces?{month:n,kind:'held'}:null
   if(slot)traces[i].push(slot)
   possible.add(n)
   if((!j.detached||change.body)&&(change.relevant==='yes'||!change.relevant&&tag.related==='direct'))relatedMonths.add(n)
   const leave=ea?eaOmitted:(acsBreaks||vetBreaks||tradeBreaks)?.blocks
   if(eaLeaveIssues.length||leave?.some(b=>b.from.slice(0,7)<=monthLabel(n)&&b.to.slice(0,7)>=monthLabel(n))){
    if(slot)slot.kind=eaLeaveIssues.length?'leaveCheck':'leave'
    continue
   }
   if(survey&&(!verified||dayIndex(monthLabel(n)+'-01')<survey.from||dayIndex(monthLabel(n+1)+'-01')-1>survey.to))continue
   if(quantity&&(!verified||dayIndex(monthLabel(n)+'-01')<quantity.from||dayIndex(monthLabel(n+1)+'-01')-1>quantity.to))continue
   if(physio&&(!verified||dayIndex(monthLabel(n)+'-01')<physio.from||dayIndex(monthLabel(n+1)+'-01')-1>physio.to))continue
   if(physics&&(!verified||dayIndex(monthLabel(n)+'-01')<physics.from||dayIndex(monthLabel(n+1)+'-01')-1>physics.to))continue
   if(aopa&&(!verified||dayIndex(monthLabel(n)+'-01')<aopa.from||dayIndex(monthLabel(n+1)+'-01')-1>aopa.to))continue
   if(ot&&(!verified||dayIndex(monthLabel(n)+'-01')<ot.from||dayIndex(monthLabel(n+1)+'-01')-1>ot.to))continue
   if(speech&&(!verified||dayIndex(monthLabel(n)+'-01')<speech.from||dayIndex(monthLabel(n+1)+'-01')-1>speech.to))continue
   if(dietitian&&(!verified||dayIndex(monthLabel(n)+'-01')<dietitian.from||dayIndex(monthLabel(n+1)+'-01')-1>dietitian.to))continue
   if(veterinary&&(!verified||dayIndex(monthLabel(n)+'-01')<veterinary.from||dayIndex(monthLabel(n+1)+'-01')-1>veterinary.to))continue
   if(architecture&&(!verified||n<architecture.from))continue
   if(nmt&&(!verified||nmt.first===null||n<nmt.first))continue
   if(flying&&(!verified||flying.firstMonth===null||n<flying.firstMonth))continue
   if(adc&&(!verified||n<adc.from||n>adc.until))continue
   if(ap&&(!verified||n<ap.from||n>ap.until))continue
   if(naati&&(!verified||naEnd===null||n<naFirst||n>=naEnd))continue
   if((imaging||aims)&&(!verified||n<=award))continue
   if(aps&&(!verified||n<psych.first))continue
   if(care&&(!verified||n<=award))continue
   if(aasw&&(!verified||n<social.first))continue
   if(cwa&&(!verified||n<=award||profile.code!=='134214'&&n<cwaAnchor-48))continue
   if(iml&&(!verified||n<imlFirst))continue
   if(config.voyages||config.surveyor&&(!verified||n<=award))continue
   if(account&&(!verified||n<account.first))continue
   if(config.jrp)continue
   if(config.offshore&&!verified)continue
   if(msa&&(!verified||!msaMonth(msa,n)))continue
   if(teaching&&(n<teaching.first||n>teaching.end||!verified))continue
   if(type&&(!iml||j.imlCurrency==='yes')&&(!config.offshore||j.osRole==='nominated')&&(!ea||verified)&&(!['ANMAC','VETASSESS'].includes(type)||verified||vetClose)&&(!acs||verified)&&change.relevant==='yes'&&change.proof==='yes'&&j.paid==='yes'&&+j.hours>=20&&+j.hours<=168&&(!j.conflict||change.hours&&change.paid)&&(!j.detached||change.body)&&(!j.current||change.current)){
    if(pointMonths.has(n)&&pointMonths.get(n)!==j.region)pointMonths.set(n,'')
    else pointMonths.set(n,j.region)
   }
   if(!qualified)continue
   if(slot)slot.kind='candidate'
   const old=record.get(n)
   if(old&&old.region!==j.region)uncertain.add(n)
   if(sv||qs||pt||mp||op||otc||spa||diet||avbc||iml||cwa||aasw||care||aps||aims||imaging||naati||pharmacy||arch||nm||casa||dental){
    const overlap=old?[...(old.overlap||[old.job+1]),i+1]:undefined
    // A month has a single source. Prefer the highest FTE, then the nominated role.
    const score=j=>sv||qs||pt||mp||op||otc||spa||diet||avbc||aasw||care||aps||aims||imaging||naati||pharmacy||arch||nm||casa||dental?0:cwa?Number(j.cwaRole==='manager'):Number(j.imlType==='target')*2+Number(j.imlCurrency==='yes')
    if(!old||old.fraction<fraction||old.fraction===fraction&&score(j)>score(decisions[old.job]))record.set(n,{fraction,region:j.region,verified,job:i,overlap})
    else old.overlap=overlap
   }else if(!old||old.fraction<fraction||old.fraction===fraction&&verified&&!old.verified)record.set(n,{fraction,region:j.region,verified,job:i})
  }
  return {...j,...tag,...(survey?{survey}:{}),...(quantity?{quantity}:{}),...(physio?{physio}:{}),...(physics?{physics}:{}),...(aopa?{aopa}:{}),...(ot?{ot}:{}),...(speech?{speech}:{}),...(dietitian?{dietitian}:{}),...(veterinary?{veterinary}:{}),...(architecture?{architecture}:{}),...(flying?{flying}:{}),...(adc?{dental:adc}:{}),...(ap?{pharmacy:ap}:{}),...(naItem?{naati:naItem}:{}),...(imagingItem?{imaging:imagingItem}:{}),...(lab?{lab}:{}),...(psych?{psych}:{}),...(child?{care:child}:{}),...(social?{social}:{}),...(iml?{iml}:{}),...(serviceRange?{serviceRange}:{}),...(account?{account}:{}),...(tradeBreaks?{tradeBreaks}:{}),...(exact?{tradeRange:exact,tradeReady:!dayIssues.length&&(!j.current||change.current===true),tradeIssues:dayIssues}:{}),...(config.offshore?{osBase:base}:{}),...(msa?{msa}:{}),...(teaching?{teaching}:{}),...(engineering?{engineering}:{}),...(type==='VETASSESS'?{vetClose,vetReady,...(vetPrior?{vetPriorReady:vetConfirm}:{})}:{}),...(nursingBase?{nursingBase}:{}),...(acsProof?{acsProof}:{}),...(acsDates?{acsDates}:{}),...(acsMixed?{acsMixed}:{}),...(acsBreaks?{acsBreaks}:{}),...(vetBreaks?{vetBreaks}:{}),...(vetDocs?{vetDocs}:{}),...(acs?{dayIssues,ongoingConfirmed:change.current===true,dayVerified:change.relevant==='yes'&&change.proof==='yes'&&change.eligibility==='yes'&&!dayIssues.length}:{}),verified,qualified,reasons,count,reference:change.relevant||'auto',used:0}
 })
 const labConflicts=aims?labOverlaps(record,entries,pointMonths):[]
 // A short locum assignment in another country can overlap a full month.
 if(sv||qs||pt||mp||op||otc||spa||diet||avbc)for(const entry of entries){
  const v=sv?entry.survey:qs?entry.quantity:pt?entry.physio:mp?entry.physics:op?entry.aopa:otc?entry.ot:spa?entry.speech:diet?entry.dietitian:entry.veterinary
  if((sv||qs||pt||mp||op||otc||spa||diet)&&!v.points)continue
  if(v.from===null)continue
  for(let m=asMonth(new Date(v.from*86400000).toISOString().slice(0,7));m<=asMonth(new Date(v.to*86400000).toISOString().slice(0,7));m++){
   if(record.has(m)&&record.get(m).region!==v.region)uncertain.add(m)
  }
 }
 const socialConflicts=sv||qs||pt||mp||op||otc||spa||diet||avbc||aasw||naati||pharmacy||arch||nm||casa||dental?[...uncertain].sort((a,b)=>a-b):[]
 for(const m of socialConflicts){record.delete(m);pointMonths.delete(m)}
 const vetService=type==='VETASSESS'?vetCoverage(entries,{...config,vetClosed:config.vetClosed||asOf},last,asMonth):null
 if(vetService&&entries.some(j=>j.vetScope==='prior')){
  const broad=entries.map(j=>j.vetPriorReady?{...j,vetReady:true}:j)
  vetService.scenario=vetCoverage(broad,{...config,vetClosed:config.vetClosed||asOf},last,asMonth)
  vetService.scenario.jobs=entries.flatMap((j,i)=>j.vetScope==='prior'?[i+1]:[])
 }
 if(vetService)for(const row of vetService.combined)for(const i of row.jobs)entries[i-1].vetCombined=true
 if(vetService)for(const {m,job} of vetService.full){
  if(record.get(m)?.verified)continue
  possible.add(m);relatedMonths.add(m)
  record.set(m,{fraction:1,verified:true,region:'',job,joint:true})
 }
 const engineering=type==='Engineers Australia'?engineeringTimeline({entries,award},profile.code==='133211',config.eaClosed||asOf,config.eaSubmit,config.eaCompleted):null
 if(engineering){
  // The points preview uses only whole months. Never restore a disputed
  // day, leave or unverified month through the separate migration ledger.
  const verifiedMonths=new Set()
  for(const b of [...engineering.professional.blocks,...engineering.executive.blocks]){
   const start=asMonth(b.from.slice(0,7))+(b.from.endsWith('-01')?0:1)
   const end=asMonth(b.to.slice(0,7))
   for(let n=start;n<=end;n++)if(n<end||new Date((dayIndex(b.to)+1)*86400000).getUTCDate()===1)verifiedMonths.add(n)
  }
  for(const [m,row] of record)if(row.verified&&!verifiedMonths.has(m)){
   record.delete(m)
   pointMonths.delete(m)
  }
 }
 const series=new Map([...record].sort(([a],[b])=>a-b))
 if(traces)for(const [i,trace] of traces.entries()){
  // Resolve against the final month owner, after overlap and region checks.
  // Only an eligible candidate may be described as removed for overlap.
  const spans=[]
  for(const {month,kind} of trace){
   const owner=series.get(month)
   const result=kind!=='candidate'?kind:!owner?'held':owner.joint?'combined':owner.job===i?'used':'overlap'
   const job=result==='overlap'?owner.job+1:null
   const fraction=result==='used'?owner.fraction:0
   const last=spans.at(-1)
   if(last&&last.kind===result&&last.other===job&&last.fraction===fraction){
    last.end=monthLabel(month)
    last.count++
   }else spans.push({kind:result,start:monthLabel(month),end:monthLabel(month),count:1,other:job,fraction})
  }
  entries[i].monthSpans=spans
 }
 for(const v of series.values())if(!v.joint)entries[v.job].used+=v.fraction
 for(const j of entries)j.used=Math.round(j.used*100)/100
 if(!cwa&&!management&&!accounting&&entries.some(j=>j.qualified&&!j.teaching&&!j.acsBreaks&&!j.vetBreaks&&!j.tradeBreaks&&!j.eaLeave&&j.count>j.used&&floor))warnings.push('同月经历已去重，不重复计年')
 if(uncertain.size)warnings.push('重叠月份的工作地区不一致，不分配地区分')
 const after=award===null?null:award+1
 const five=(config.vetAnchor??(last+1))-60,ten=five-60
 const periods={calendar:possible.size,related:relatedMonths.size,total:months(series),ten:months(series,ten),recent:months(series,five),currency:months(series,last-35),post:after===null?null:months(series,after),work:after===null?null:months(series,Math.max(after,five)),checked:months(new Map([...series].filter(([,v])=>v.verified)))}
 const met=(n,min=-Infinity)=>{let count=0;for(const [m,v] of series)if(m>=min&&(count+=v.fraction)>=n-1e-8)return m;return null}
 const offsets=[]
 const add=(label,end,need,cut,why='')=>{
  const date=end==null?null:end
  const from=date===null?null:Math.max(date+1,ten)
  const eligible=from===null?null:[...pointMonths.keys()].filter(m=>m>=from).length
  const split=region=>from===null?null:[...pointMonths].filter(([m,r])=>m>=from&&r===region&&!uncertain.has(m)).length
  offsets.push({label,need,cut,date:monthLabel(date),eligible,domestic:split('au'),overseas:split('off'),why})
 }
 if(official!==null&&!config.jrp&&!config.voyages){
  if(official<=last)add('指定技能认定月之后',official,null,null,'以机构结果为准，认定当月不重复计算')
  else warnings.push('认定月晚于截止月')
 }
 return {entries,warnings,periods,offsets,series,met,add,engineering,last,five,ten,award,vetService,vetCompleted:config.vetCompleted,labConflicts,socialConflicts,cwaAnchor,imlFirst,imlRecent,monthsFrom:cut=>months(series,cut),pointsWindow:monthsFrom=>[...pointMonths.keys()].filter(m=>m>=monthsFrom).length}
}

