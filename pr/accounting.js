export const accountants=['CAANZ','CPAA','IPA']
export const accountingHints={
 '221111':['general ledger reconciliation','preparing financial statements','总账核对','编制财务报表'],
 '221112':['cost accounting','variance analysis','成本核算','成本差异分析'],
 '221113':['tax return preparation','tax compliance','所得税申报','税务合规'],
 '221212':['treasury operations','foreign exchange hedging','外汇套期保值','资金头寸管理'],
 '221213':['external audit','statutory audit','外部审计','法定审计'],
 '132211':['financial management strategy','directing financial operations','财务战略管理','统筹财务运营']
}
const patterns={
 systems:/\baccounting (?:information systems?|systems?|processes)\b|會計資訊系統|会计信息系统|会计系统/i,
 basic:/\b(?:(?:principles of|introduction to|basic|introductory) accounting|accounting (?:principles|fundamentals))\b|基础会计|會計學原理|会计学原理/i,
 reporting:/\bfinancial (?:accounting|reporting)\b|财务会计|财务报告|財務會計|財務報告/i,
 management:/\b(?:management|managerial) accounting\b|管理会计|管理會計/i,
 cost:/\bcost (?:accounting|and management accounting)|\bcosting\b|成本会计|成本會計|成本与管理会计/i,
 finance:/\bfinance\b|金融学|公司金融|公司理財/i,
 financial:/\bfinancial management\b|财务管理|財務管理/i,
 business:/\b(?:commercial|business) law\b|商法|商业法|商業法/i,
 corporate:/\b(?:corporate|company|corporations) law\b|公司法/i,
 economics:/\b(?:macro|micro)?economics\b|经济学|經濟學/i,
 quantitative:/\bquantitative methods\b|定量方法|量化方法/i,
 statistics:/\bstatistics\b|统计学|統計學/i,
 tax:/\b(?:australian (?:income )?tax(?:ation)?(?: law)?|tax(?:ation)? law (?:in|of) australia)\b|澳(?:洲|大利亚|大利亞)税法|澳洲稅法/i,
 audit:/\baudit(?:ing)?\b|审计|審計/i,
 assurance:/\bassurance\b|鉴证|確信|鑒證/i
}
export function competencies(a,code){
 const list=a==='IPA'?[['基础会计','basic'],['成本与管理会计','cost','management'],['财务会计与报告','reporting'],['财务管理','financial'],['经济学','economics'],['商法及公司法','business','corporate'],['统计学','statistics']]:
 [['会计系统与流程','systems'],['财务会计与报告','reporting'],['管理会计','management'],a==='CPAA'?['金融及财务管理','finance','financial']:['金融','finance|financial'],['商法','business'],['经济学','economics'],['定量方法','quantitative|statistics']]
 if(code==='221113')list.push(['澳洲税法','tax'])
 if(code==='221213')list.push(['审计与鉴证','audit','assurance'])
 return list
}
export function accountingTopics(a,code,rows,confirmed={}){
 const topics=competencies(a,code).map(([label,...needs],i)=>{
  const key=a+'topic'+i,matches=[]
  for(const r of rows){
   if(r.status==='excluded')continue
   const text=(r.title+' '+(r.usedOutline?r.outline.content:'')).replace(/\s*&\s*/g,' and ').replace(/\s+/g,' ')
   const hits=needs.filter(k=>k.split('|').some(t=>{
    if(t==='assurance'&&/\b(?:quality|software|information|cyber|safety) assurance\b|质量保证|品質保證/i.test(text))return false
    if(t==='audit'&&/\b(?:energy|safety|environmental|software|security|clinical|quality) audit(?:ing)?\b/i.test(text))return false
    return patterns[t].test(text)
   }))
   if(!hits.length&&!(needs.includes('tax')&&/\btax(?:ation)?\b|税法|稅法/i.test(text)))continue
   const valid=hits.length>0&&r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)&&!/\b(?:excludes?|not covered|does not|without|no coverage|not included|not taught|not assessed|excluded)\b|不涉及|不包括|不包含|不涵蓋|不涵盖|未教授|未涵盖|未涵蓋/i.test(text)
   matches.push({program:r.program,code:r.code,title:r.title,grade:r.grade,status:r.status,credit:r.credit,hits,valid,outline:r.usedOutline,content:r.usedOutline?r.outline.content:''})
  }
  const usable=matches.filter(m=>m.valid)
  const covers=list=>needs.every(k=>list.some(m=>m.hits.includes(k)))
  const complete=Object.values(Object.groupBy(usable,m=>m.program)).some(covers)
  const combinedOnly=!complete&&covers(usable)
  const signature=JSON.stringify([a,code,key,matches])
  return {key,label,matches,complete,combinedOnly,signature,confirmed:complete&&confirmed[key]===signature}
 })
 return topics
}
export function accountingCourse(a,code,row){
 if(row.related==='conflict'||row.status!=='passed'||!(row.credit>0))return
 const hits=accountingTopics(a,code,[row]).filter(t=>t.matches.some(m=>m.valid)).map(t=>t.label)
 if(hits.length){
  row.related='direct'
  row.subjects=hits
  row.hits=[...new Set([...hits,...row.hits])]
 }
}
import {dayIndex} from './acs-days.js'
import {iso,boundary,shiftMonth,calendarCredit} from './calendar-credit.js'
// Half-open service intervals. Never pool hours across different roles.
function accountRange(a,j,award,start,end,cut,config,issues){
 const submit=dayIndex(config.accountSubmit),completion=dayIndex(config.accountCompleted)
 const exact=!!(j.startDay||!j.current&&j.endDay)
 if(config.accountCompleted&&completion===null)issues.push('资格完成日期无效')
 if(award===null||submit===null||cut==null||config.accountLast===null)return null
 if(!exact){
  const first=Math.max(start,award+1,cut)
  if(start===null||end===null||first>end){issues.push('近十年内没有取得等值资格后的完整月');return null}
  return {from:boundary(first),until:boundary(end+1),exact}
 }
 const begin=dayIndex(j.startDay),last=j.current?boundary(config.accountLast+1)-1:dayIndex(j.endDay)
 if(begin===null||last===null||begin>last){issues.push('须补齐有效的实际工作起止日');return null}
 const eligible=completion===null?boundary(award+1):completion+(a==='CAANZ'?0:1)
 const from=Math.max(begin,eligible,shiftMonth(submit,-120))
 const until=Math.min(last+1,submit,boundary(config.accountLast+1))
 if(from>=until){issues.push('资格、申请前十年及核对截止日内无可计期间');return null}
 return {from,until,exact}
}
export function accountingReport(a,code,rows,work,confirmed={},config={}){
 const topics=accountingTopics(a,code,rows,confirmed)

 const days=new Map(),intervals=[]
 for(const [i,j] of work.entries.entries()){
  if(!j.verified||!j.account?.range)continue
  const {from,until,exact}=j.account.range
  let added=0
  for(let d=from;d<until;d++){
   if(!days.has(d)){days.set(d,[]);added++}
   days.get(d).push(i+1)
  }
  intervals.push({job:i+1,from:iso(from),to:iso(until-1),exact,days:until-from,added})
 }
 // Complete calendar anniversaries per continuous run, with prorated
 // remainders for separate runs. This is a local estimate.
 const dates=[...days.keys()].sort((a,b)=>a-b)
 const monthly=new Map()
 let overlap=0
 for(const d of dates){
  const dt=new Date(d*86400000)
  const key=dt.getUTCFullYear()*12+dt.getUTCMonth()
  const record=monthly.get(key)||{month:key,job:days.get(d)[0],sources:[],days:0,overlap:0}
  if(days.get(d).length>1){overlap++;record.overlap++}
  for(const id of days.get(d))if(!record.sources.includes(id))record.sources.push(id)
  record.days++
  monthly.set(key,record)
 }
 const months=[...monthly.values()]
 const submitted=dayIndex(config.accountSubmit)
 const cutoff=submitted===null||config.accountLast===null?'':iso(Math.min(submitted,boundary(config.accountLast+1))-1)
 function windowCredit(n){
  const first=submitted===null?-Infinity:shiftMonth(submitted,-n)
  return calendarCredit(dates,first,n)
 }
 const full=windowCredit(120)
 const recent=Math.min(full.total,windowCredit(60).total)
 const currency=Math.min(recent,windowCredit(36).total)
 return {topics,months,intervals,days:days.size,overlap,cutoff,...full,recent,currency}
}
export function accountingJob(a,j,award,start,end,cut,multiple,config){
 const issues=[]
 if(award===null)issues.push('缺等值资格完成月')
 if(cut==null)issues.push('缺工作评估申请日期')
 const range=accountRange(a,j,award,start,end,cut,config,issues)
 const first=Math.max(start,award+1,cut??0)
 if(range&&a!=='CAANZ'&&shiftMonth(range.from,3)>range.until)issues.push('本段在可计范围内不足三个月，请核对实际日期')
 if(j.continuous!=='yes')issues.push('须核实连续每周至少 20 小时')
 if(j.accountDocs!=='yes')issues.push('缺机构要求的逐段证明')
 if((a==='IPA'||j.accountType==='employee')&&j.originalDuties!=='yes')issues.push('须核实证明逐项说明实际职责，不能照抄 ABS 或使用通用岗位说明')
 if(a==='IPA'&&j.market!=='yes')issues.push('市场薪资待核')
 if(a==='CPAA'&&(/\b(?:mandatory internship|education placement|placement for credit)\b|学分实习/i.test(j.body)||j.placement!=='no'))issues.push('需排除课程实习')
 if(a==='CPAA'||a==='CAANZ'){
  if(j.accountType==='employee'){
   if(j.accountRef==='declaration'){
    if(j.accountReason!=='yes')issues.push('声明须列明缺信原因、工作期间与实际任职情况')
    if(a==='CAANZ'&&j.thirdParty!=='yes')issues.push('须核对独立第三方佐证，单凭声明不足以自动认列')
    if(j.accountAccepted!=='yes')issues.push('替代声明是否获机构接受仍待确认')
   }else if(j.accountRef!=='employer')issues.push('须确认雇主证明或可接受的替代材料，不能只用履历')
   if(a==='CPAA'&&j.accountRef==='employer'&&j.accountSigner!=='yes')issues.push('须核实签署权限、职级、公司抬头及工作联系方式')
   if(a==='CPAA'&&(!Number.isInteger(+j.slips)||+j.slips<(multiple?3:1)))issues.push(multiple?'多段申报时每段至少三张工资单':'缺工资单')
  }else if(j.accountType==='self'){
   if(j.selfDeclaration!=='yes')issues.push('缺抬头证明或真实性法定声明')
   if(j.registration!=='yes')issues.push('缺企业注册、执业证书或适用等效证明')
   if(j.returns!=='yes')issues.push('缺适用的首、中、末年度税表')
   if(!Number.isInteger(+j.clients)||+j.clients<2)issues.push('缺至少两名客户的抬头证明及服务日期')
   if(a==='CPAA'&&j.external!=='yes')issues.push('仅为自己企业记账须另核')
  }else issues.push('请区分受雇或自雇')
 }
 return {first,issues,range}
}
export function accountingFields(a,{choose,yes,is,min,field,links,notes}){
 const base=a==='IPA'?'https://www.publicaccountants.org.au/migration-assessments/':a==='CPAA'?'https://www.cpaaustralia.com.au/migration-services/migration-to-australia':'https://www.charteredaccountantsanz.com/migration-skills-assessment/skills-assessment-requirements/'
 links.push(base+(a==='IPA'?'qualifications-assessments/':a==='CPAA'?'':'competency-areas'),base+(a==='IPA'?'skilled-employment-assessments/':a==='CPAA'?'/skilled-employment-assessment':'skilled-employment-assessment'))
 if(a==='CAANZ')links.push('https://www.charteredaccountantsanz.com/-/media/2e6f5129d3a34fdeb394f64ae0c6330f.ashx')
 if(a==='IPA'){
  yes('major','会计或相关领域主修')
  choose('basis','用于认定本科学历等值的资格',{degree:'相关本科学历',mpa:'依靠专业会计硕士 MPA 认定等值'})
  const mpa=is('basis','mpa')
  yes('full','获认可澳洲大学完整 MPA，无课程豁免',mpa)
  min('units','完整 MPA 科目数',12,'门',mpa,16,1)
 }
 choose('scope','本次核对范围',{qualification:'仅学历与能力',work:'同时核对后续工作评估'})
 const active=is('scope','work')
 yes('outcome','已取得本机构同一职业的合适学历评估结果',active)
 field('submission','工作评估申请日',{date:true},active)
 yes('award',a==='CAANZ'?'核算起点为获认可的相关等值学历或专业会员资格完成月':'核算起点为获认可的等值学历完成月（组合学历取完成全部要求时）',active)
 min('months','近十年资格后已核实的不重叠工作',12,'个月',active,120,1)
 notes.push('工作评估单独核算。有起止日时逐日去重，只有月份时按完整月估算。每段须每周达到 20 小时，不能以多周平均或跨岗位相加。')
}
