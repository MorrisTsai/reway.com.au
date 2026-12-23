import {boundary,iso,shiftMonth,calendarCredit} from './calendar-credit.js'
import {dayIndex} from './acs-days.js'
export const checklist='managersandleaders.com.au/wp-content/uploads/2023/07/IML-Migration-Skills-Assessment-Supporting-Document-Checklist.pdf'
export const management={
 '111111':['企业最高负责人','其他高管','董事会、机构负责人或同等层级','负责主要职能的高级管理人员'],
 '111211':['最高日常运营负责人','其他管理岗','CEO、董事总经理、事业部或部门负责人等','管理人员'],
 '131112':['销售与营销','销售与营销相关岗'],
 '131113':['品牌或产品广告','广告相关岗'],
 '131114':['公共关系','公关相关岗'],
 '132311':['人力资源','人力资源相关岗'],
 '133211':['工程技术','工程相关岗'],
 '133611':['产品供应及分销','分销相关岗'],
 '133612':['采购','采购相关岗']
}
export const separateManagement=code=>['111111','111211','133211'].includes(code)
const risk50=code=>['111111','111211','132311'].includes(code)
export const imlTitles={
 '111111':['chief executive officer','managing director','executive director','director general','首席执行官','董事总经理'],
 '111211':['chief operating officer','hospital administrator','managing editor','trade union secretary','assistant commissioner police','首席运营官'],
 '131112':['business development manager','market research manager','市场研究经理','业务拓展经理'],
 '131113':['advertising manager','广告经理'],
 '131114':['community relations manager','external relations manager','media relations manager','communications manager','corporate affairs manager','corporate relations manager','pr manager','public affairs manager','公关经理'],
 '132311':['occupational health and safety manager','training and development manager','workplace relations manager','hr manager','human resources manager','人力资源经理'],
 '133211':['engineering manager','工程经理'],
 '133611':['logistics manager','logistics officer air force','ordnance corps officer army','supply chain manager','supply officer navy','transport corps officer army','供应链经理','物流经理'],
 '133612':['purchasing manager','采购经理']
}
export const imlDuties={
 '111111':['reported to the board','appointed senior executives','corporate governance','向董事会汇报','任命高管'],
 '111211':['directed daily operations','managed divisional managers','统筹日常运营','管理部门主管'],
 '131112':['sales and marketing strategy','directed sales and marketing','制定销售和营销战略'],
 '131113':['advertising strategy','managed advertising budgets','制定广告策略','审批广告预算'],
 '131114':['public relations strategy','directed media relations','制定公关战略','统筹媒体关系'],
 '132311':['human resources strategy','workforce planning','制定人力资源战略','人力规划'],
 '133211':['engineering strategy','engineering standards','directed engineering operations','制定工程战略','工程标准'],
 '133611':['distribution strategy','supply chain strategy','制定分销策略','供应链战略'],
 '133612':['procurement strategy','supplier selection policy','procurement specialist','purchasing officer','采购专员','採購專員','制定采购战略','供应商遴选政策']
}
const study={
 '111111':/corporate governance|business administration|executive leadership|组织治理|工商管理/i,
 '111211':/operations management|business administration|organisational leadership|运营管理|工商管理/i,
 '131112':/marketing|sales management|市场营销|行銷管理|销售管理/i,
 '131113':/advertising|media planning|brand management|广告|媒介策划|品牌管理/i,
 '131114':/public relations|strategic communication|media relations|公共关系|公共關係|媒体关系/i,
 '132311':/human resources?|industrial relations|workforce planning|人力资源|人力資源|劳动关系/i,
 '133211':/engineering|工程学|工程管理|工程學/i,
 '133611':/supply chain|distribution management|logistics|物流|供应链|供應鏈|分销管理/i,
 '133612':/procurement|strategic sourcing|purchasing management|采购|採購/i
}
export const competences={
 self:['自我管理',['个人发展','时间与优先级','有效沟通','专业网络','情绪管理','商业判断','创意思考','决策与解决问题','影响及谈判','个人身心健康']],
 people:['团队领导',['带领团队','绩效与人员发展','指导与辅导','授权','内外协作','冲突处理','招聘与留任','团队多元化']],
 business:['组织领导',['跨组织领导','愿景、价值及文化','创新、变革和改进','财务及人力资源','机会均等和包容','组织战略方向','目标及关键成果']]
}
const education={
 cn:['中国大陆','学信网 CSSD 中英文在线验证报告及成绩单译本'],
 eu:['欧洲','学位证、成绩单及 Diploma Supplement'],
 ng:['尼日利亚','院校直接密封寄送核证学位证及完整成绩单'],
 pk:['巴基斯坦','HEC 签章学位证与完整成绩单，双面扫描'],
 lb:['黎巴嫩','教育及高教部等值委员会的学历等值批准']
}
export function managementFields(code,{field,choose,yes,min,is,link,notes}){
 link(checklist)
 link('managersandleaders.com.au/migration-skills-assessment/skills-assessment-guide/')
 const [area,prior,boss,team]=management[code]
 field('submission','IML 拟申请日',{date:true})
 yes('highest',boss?'目标岗位为'+area:'目标岗位为机构或事业部最高'+area+'负责人')
 yes('authority','具有相应战略和决策权，职责与提名一致')
 yes('reports','向'+(boss||'高管、事业部或部门负责人等')+'汇报')
 yes('team',team?'直接领导'+team:'持续监督直属下属的表现与发展')
 notes.push('逐段确认'+prior+'与目标岗位。近五年须有至少一年相关带薪全职等值工作。初筛按实际日期及全职比例估算，只有年月时取整月，同一天兼任暂取一份，机构另核。')
 if(code==='133211')notes.push('软件或系统工程背景另查 1351 ICT 管理类，电信工程另查 2633。IML 与 Engineers Australia 分开核算。')
 choose('education','申报的学历资料',{none:'没有申报学历',yes:'有申报学历'})
 const claim=is('education','yes')
 yes('award','每项学历单独 PDF，含授予证书和完整成绩单',claim)
 for(const [k,[country,proof]] of Object.entries(education)){
  choose('source_'+k,'是否包括'+country+'学历',{yes:'包括',no:'不包括'},claim)
  yes('proof_'+k,proof,p=>claim(p)&&is('source_'+k,'yes')(p))
 }
 yes('identity','有效护照资料页、另两份指定证件，至少两份有照片，姓名差异有证明')
 yes('visa','如现居澳洲已备签证获批通知，或不适用')
 yes('cv','十年履历、原件彩色扫描至少 300 DPI，非英文材料附认可翻译')
 yes('referee','推荐人非亲属，有公司邮箱，为现任或最近主管，最高负责人可用业务伙伴')
 choose('examples','管理能力材料核对',{local:'本地核对三份英文事例',ready:'已有文件，按清单核实'})
 for(const [k,[name,options]] of Object.entries(competences)){
  choose(k,name+' · 选择一项',Object.fromEntries(options.map((label,i)=>['c'+i,label])))
  field(k+'Text',name+' · 英文事例（本机计词，请先去除身份资料）',{multiline:true,branchOnly:true},is('examples','local'))
  yes(k+'Ready',name+' · 已核具体情境、本人行动与原因、成果及反思，每份不超过 500 词')
 }
}

export function competencyCounts(get){
 const seen=new Set()
 return Object.entries(competences).map(([key,[label]])=>{
  const text=String(get(key+'Text')||'').normalize('NFKC').trim()
  const words=text.match(/[A-Za-z0-9]+(?:['’.-][A-Za-z0-9]+)*/g)||[]
  const normalized=words.join(' ').toLowerCase()
  const duplicate=!!normalized&&seen.has(normalized)
  seen.add(normalized)
  const manual=/[^\x00-\x7f]/u.test(text.replace(/[‘’“”–—…]/g,''))||!/[a-z]/i.test(text)
  return {key,label,words:words.length,duplicate,manual}
 })
}
export function managementChecks(code,p,get,issues,details){
 if(risk50(code)&&get('staff')!==''&&+get('staff')<50)issues.push('IML · 组织少于 50 人，需补充管理层级和职责依据，不能仅凭规模排除')
 if(p.imlDegree==='yes'&&get('education')==='none')issues.push('高度相关学历与未申报学历不一致')
 if(get('examples')==='local')for(const t of competencyCounts(get)){
  details.push(t.label+' · 本机估算 '+t.words+' / 500 词')
  if(t.words>500)issues.push(t.label+'事例超过 500 词')
  if(t.manual)issues.push(t.label+'事例缺失或含无法可靠计词的文字，请核实英文原件')
  if(t.duplicate)issues.push(t.label+'与其他事例内容重复，请核对所选能力')
 }
 const separate=separateManagement(code)
 if(p.imlRecent>60)issues.push('近五年相关工作不能超过 60 个月')
 if(+p.imlWork+(separate?+p.imlRole||0:0)>120||+p.imlRole>120)issues.push('近十年累计工作不能超过 120 个月')
 if(p.imlWork&&p.imlRole&&+p.imlRecent>+p.imlWork+(separate?+p.imlRole:0)+1e-8)issues.push('近五年工作超过相关工作总数，请核对时段与取整')
}


const whole=v=>/^\d+$/.test(String(v))&&+v<=10000000
export function managementHints(body,code){
 const pull=re=>{
  const hits=[...body.matchAll(re)]
  for(const m of hits){
   const next=body.slice(m.index+m[0].length)
   if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(m[1].replace(/,$/,'')))return ''
   if(/^\s*(?:[-–—~+%/]|至|到|或|to\b|or\b|and\b\s*\d|[kKmM]\b|万|萬|千)/i.test(next))return ''
  }
  const values=[...new Set(hits.map(m=>Number(m[1].replaceAll(',',''))))]
  return values.length===1&&whole(values[0])?String(values[0]):''
 }
 const staff=pull(/(?:company (?:size|headcount)|total (?:employees|staff)|员工总数|公司人数|員工總數)\s*[:：=]?\s*(\d[\d,]*)(?![\d.,\-+])/ig)
 const direct=pull(/(?:\bdirect reports?|直属下属|直屬下屬)\s*[:：=]?\s*(\d[\d,]*)(?![\d.,\-+])/ig)
 const other=Object.entries(imlTitles).filter(([k,titles])=>k!==code&&titles.some(t=>body.toLowerCase().includes(t))).map(([k])=>k)
 const terms=body.toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]+/g,' ')
 const title=!/\b(?:assistant to|report(?:ed)? to|reporting to|supporting|aspiring|deputy|assistant|acting)\b|助理|副经理|向.{1,12}汇报/i.test(body)&&imlTitles[code].some(t=>/^[a-z]/.test(t)?(' '+terms+' ').includes(' '+t+' '):terms.includes(t))
 const warning=code==='133211'?/telecom|电信|電信/i.test(body)?'另查 2633 电信工程':/software|systems? engineering|软件|軟體|系统工程/i.test(body)?'另查 1351 ICT 经理':'':''
 return {staff,direct,other,title,warning}
}
function windowDates(date,closed){
 const until=boundary(closed+1)
 const anchor=dayIndex(date)??until
 return {first:shiftMonth(anchor,-120),recent:shiftMonth(anchor,-60),three:shiftMonth(anchor,-36),last:Math.min(until,anchor)-1}
}
export function managementRange(j,config,asMonth,reasons){
 const {first,last}=windowDates(config.imlDate,config.imlLast)
 const exact=!!(j.startDay||!j.current&&j.endDay)
 const m=asMonth(j.start),n=asMonth(j.end)
 const begin=exact?dayIndex(j.startDay):m===null?null:boundary(m)
 const end=j.current?last:exact?dayIndex(j.endDay):n===null?null:boundary(n+1)-1
 if(begin===null||end===null||end<begin){reasons.push('请核对完整工作起止日期');return null}
 let from=Math.max(begin,first),to=Math.min(end,last)
 if(!exact){
  const start=new Date(from*86400000)
  if(start.getUTCDate()!==1)from=Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,1)/86400000
  to-=new Date((to+1)*86400000).getUTCDate()-1
 }
 if(from>to){reasons.push('近十年申请日前没有可计期间');return null}
 return {from,to,exact}
}
export function managementJob(code,j,change,tag){
 const hints=managementHints(j.body||'',code),reasons=[],warnings=[]
 const staff=change.imlStaff??hints.staff,direct=change.imlDirect??hints.direct
 const target=j.imlType==='target'
 const role=target?'目标管理岗':j.imlType==='prior'?management[code][1]:'未指定'
 if(tag.negative||tag.related==='conflict')reasons.push('原文有职责否定或排除词，请核对')
 if(hints.warning)warnings.push(hints.warning)
 if(!['target','prior'].includes(j.imlType))reasons.push('请确认管理职级或相关领域')
 if(!['signed','affidavit'].includes(j.imlLetter))reasons.push('缺签署的雇主信及组织架构，或合资格第三方声明')
 if(j.imlLetter==='signed'){
  if(j.imlStatement!=='yes')reasons.push('待核雇主信抬头、签署人、职位、起止日、工时、薪资与职责')
  if(j.imlChart!=='yes')reasons.push('待核本段签署的组织图、上下级及下属经理的汇报线')
 }
 if(j.imlLetter==='affidavit'&&j.imlDeclarant!=='yes')reasons.push('声明人须同级或更高，附关系、联络和任职凭证')
 if(j.imlDuties!=='yes')reasons.push('缺本人和适用的下属岗位说明，或表格与证明不一致')
 if(target){
  if(j.imlLevel!=='yes')reasons.push('未核实最高职级、决策权限、上级及下属职责')
  if(!whole(direct)||+direct===0)reasons.push('直属下属人数或管理范围须另核')
  if(!whole(staff))reasons.push('员工总数待核')
  if(whole(staff)&&whole(direct)&&+direct>+staff)reasons.push('直属下属人数超过员工总数')
  if(whole(staff)&&risk50(code)&&+staff<50)warnings.push('少于 50 人，补充规模和管理复杂度证据')
  if(hints.other.length&&!hints.title)warnings.push('另有其他管理岗线索 · '+hints.other.join('、'))
 }
 if(!['owner','employee','head'].includes(j.imlStatus))reasons.push('请核实任职身份')
 if(j.imlStatus==='head'||code==='111111'&&target||j.imlStatus==='owner'&&j.imlOwnerHead==='yes'){
  if(j.imlFinancial!=='yes')reasons.push('最高负责人须提供近三年营收及员工规模的审计或等效文件')
 }
 if(j.imlStatus==='owner'){
  if(!['yes','no'].includes(j.imlOwnerHead))reasons.push('须确认业主是否为最高负责人')
  if(!whole(staff))reasons.push('业主须填写员工数')
  else if(+staff<20&&j.imlPrevious!=='yes')warnings.push('0–19 人企业主，需复核创业前管理经历及经营复杂度')
 }
 if(!['cn','ir','lk','pk','other'].includes(j.imlCountry))reasons.push('请核对任职所在地及雇主适用地区')
 if(['cn','ir'].includes(j.imlCountry)&&j.imlSocial!=='yes')reasons.push('缺该段社会保险记录及英文翻译')
 if(j.imlCountry==='ir'&&j.imlNotice!=='yes')reasons.push('缺公司设立公告及英文翻译')
 if(['lk','pk'].includes(j.imlCountry)&&!['fund','official'].includes(j.imlFund))reasons.push('缺适用基金记录，或缺件说明和政府任职凭证')
 if(j.imlCountry==='pk'&&j.imlFund==='official'&&j.imlPakistan!=='yes')reasons.push('如用巴基斯坦税单须附列有申请人及雇主的个人信息页')
 return {target,role,staff,direct,hints,reasons,warnings}
}
export function managementTimeline(code,p,work,education,monthLabel,asMonth,closed){
 const separate=separateManagement(code)
 const date=p.gate_IML_submission
 const ready=dayIndex(date)!==null
 const need=({yes:36,no:60})[p.imlDegree]??null
 const rows=work.entries.map((j,i)=>({
  index:i+1,start:j.startDay||j.start,end:j.current?monthLabel(closed):j.endDay||j.end,role:j.iml.role,verified:j.verified,used:0,days:0,exact:!!j.iml.range?.exact,
  reasons:[...new Set([...j.reasons,...(j.reference==='yes'?[]:['待核相关职责']),...(j.proof==='yes'?[]:['待核工作、工时及薪酬证据'])])],
  warnings:j.iml.warnings,hints:j.iml.hints
 }))
 const candidate=new Map()
 for(const [i,j] of work.entries.entries()){
  const start=j.iml.range?asMonth(iso(j.iml.range.from).slice(0,7)):asMonth(j.start)
  const end=j.iml.range?asMonth(iso(j.iml.range.to).slice(0,7)):j.current?work.last:asMonth(j.end)
  if(start===null||end===null||j.reference==='no'||j.negative||j.related==='conflict'||j.ambiguousDay||j.detached&&!j.verified||j.paid==='no')continue
  const named=j.iml.hints.title&&j.imlType!=='prior'
  if(!named&&j.related!=='direct'&&j.reference!=='yes')continue
  for(let n=Math.max(start,work.imlFirst-(j.iml.range?.exact?1:0));n<=Math.min(end,work.last+(j.iml.range?.exact?1:0));n++){
   const item=candidate.get(n)||{month:monthLabel(n),sources:[],titles:[]}
   item.sources.push(i+1)
   if(named)item.titles.push(i+1)
   candidate.set(n,item)
  }
 }
 const draft=[...candidate.values()].sort((a,b)=>a.month.localeCompare(b.month))
 const window=windowDates(date,closed),days=new Map()
 for(const [i,j] of work.entries.entries()){
  if(!j.verified||!j.iml.range)continue
  const {from,to,exact}=j.iml.range
  const row=rows[i]
  row.start=iso(from);row.end=iso(to)
  const fraction=j.iml.fraction,target=j.iml.target
  const rank=Number(target)*2+Number(j.imlCurrency==='yes')
  for(let d=from;d<=to;d++){
   const old=days.get(d)
   const overlap=old?[...(old.overlap.length?old.overlap:[old.source]),i+1]:[]
   const currency=j.imlCurrency==='yes'&&(exact?d>=window.recent:iso(d).slice(0,7)>=monthLabel(work.imlRecent))
   if(!old||fraction>old.fraction||fraction===old.fraction&&rank>old.rank){
    days.set(d,{source:i+1,role:j.iml.role,target,currency,fraction,overlap,rank})
   }else old.overlap=overlap
  }
 }
 const dates=[...days.keys()].sort((a,b)=>a-b)
 const timeline=[],allocations=rows.map(()=>[])
 let overlapDays=0
 for(const d of dates){
  const {source,role,target,currency,fraction,overlap}=days.get(d)
  const day=iso(d),month=day.slice(0,7)
  allocations[source-1].push(d)
  if(overlap.length)overlapDays++
  const prev=timeline.at(-1)
  if(prev&&prev.month===month&&prev.source===source&&prev.currency===currency&&prev.overlap.join()===overlap.join()&&dayIndex(prev.to)===d-1){
   prev.to=day;prev.days++
  }else timeline.push({month,source,role,target,currency,fraction,overlap,from:day,to:day,days:1})
 }
 const weight=d=>days.get(d).fraction
 const credit=(list,first,cap,goal)=>calendarCredit(list,first,cap,goal,weight)
 const all=credit(dates,window.first,120,need||36)
 const role=credit(dates.filter(d=>days.get(d).target),window.first,120,24)
 const other=separate?credit(dates.filter(d=>!days.get(d).target),window.first,120,need||36):all
 const recent=credit(dates.filter(d=>days.get(d).currency),window.recent,60,12)
 const count={imlWork:other.total,imlRole:role.total,imlRecent:recent.total}
 const totals={all,role,other,recent,three:credit(dates,window.three,36,12).total,days:dates.length,overlapDays}
 for(const [i,list] of allocations.entries()){
  rows[i].days=list.length
  rows[i].used=credit(list,window.first,120,12).estimate
 }
 const courses=education.rows.filter(r=>study[code].test(r.title+' '+(r.usedOutline?r.outline.content:''))).map(r=>({
  program:r.program,code:r.code,title:r.title,status:r.status,credit:r.credit,grade:r.grade,outline:r.usedOutline,
  candidate:r.credit>0&&r.status==='passed'&&!['conflict','no'].includes(r.related)
 }))
 const examples=p.gate_IML_examples==='local'?competencyCounts(k=>p['gate_IML_'+k]):[]
 return {ready,separate,need,count,totals,rows,draft,timeline,courses,examples,first:iso(window.first),recent:iso(window.recent),last:iso(window.last)}
}
export function managementInputs(r){
 if(!r.ready||!r.timeline.length)return {}
 return r.count
}


export function managementControls(code,d,o,j,periods,ongoing,{control,make,change}){
 const [area,prior,boss,team]=management[code]
 const hints=managementHints(o.body??j.body??'',code)
 make(d,'strong','IML · 任职及证据核对')
 make(d,'small','同一雇主不同职位请分段。每段一份独立材料，逐项核对任职、上下级、薪酬与日期。')
 const checks={'':'待核',yes:'是',no:'否'}
 const inputs={},conditions=[]
 const item=(k,label,type=checks,when,initial='')=>{
  const el=control(d,label,type,o[k]??initial,v=>{o[k]=v;sync();change(o,k,v)})
  inputs[k]=el
  if(when)conditions.push([el,when])
  return el
 }
 function sync(){
  for(const [el,when] of conditions){el.disabled=!when();el.parentElement.hidden=el.disabled}
 }
 const target=()=>o.imlType==='target'
 const owner=()=>o.imlStatus==='owner'
 item('imlType','本段工作类别',{'':'待核',target:'目标管理岗 · '+area,prior})
 item('base','该段当地适用全职周工时（留空沿用上方基准）','number')
 item('imlCurrency','该段直接相关，可核对近五年带薪经验')
 item('imlStatus','任职身份',{'':'待核',employee:'受雇人员',head:'机构最高负责人',owner:'实际经营企业的业主'})
 item('imlStaff','组织员工总数','number',()=>target()||owner(),hints.staff)
 item('imlDirect','直属下属人数','number',target,hints.direct)
 item('imlOwnerHead','业主是否兼任机构最高负责人',checks,owner)
 item('imlPrevious','创业前有管理经验',checks,()=>owner()&&whole(inputs.imlStaff.value)&&+inputs.imlStaff.value<20)
 item('imlFinancial','有近三年收入及人员规模的审计或同等证明',checks,()=>o.imlStatus==='head'||owner()&&o.imlOwnerHead==='yes'||code==='111111'&&target())
 item('imlLevel',boss?'已核最高职级、向'+boss+'汇报及直接管理'+team:'已核本职能最高层级、战略决策权限、向高管或部门主管汇报及下属绩效管理',checks,target)
 item('imlCountry','任职地或雇主适用地区',{'':'待核',cn:'中国公司',ir:'伊朗任职',pk:'巴基斯坦公司',lk:'斯里兰卡公司',other:'其他地区'})
 item('imlSocial','有本段社会保险记录及英文译本',checks,()=>['cn','ir'].includes(o.imlCountry))
 item('imlNotice','有公司设立公告及英文译本',checks,()=>o.imlCountry==='ir')
 item('imlFund','补充任职材料',{'':'待核',fund:'列明本人及雇主的合资格基金或保险记录',official:'无法提供，附原因及官方雇主与时段凭证'},()=>['pk','lk'].includes(o.imlCountry))
 item('imlPakistan','如用税单已附本人及雇主信息页，或未用税单',checks,()=>o.imlCountry==='pk'&&o.imlFund==='official')
 item('imlLetter','雇主信和组织图',{'':'待核',signed:'提供雇主信及组织图，分别核实',affidavit:'缺常规文件，改用第三方同事法定声明或宣誓书'})
 item('imlStatement','雇主证明信有公司抬头、本人姓名、职位、起止日、周工时、薪资与职责，直属主管、人事主管或 CEO 已签署并列明职务、电话和工作邮箱',checks,()=>o.imlLetter==='signed')
 item('imlChart','本岗位组织图有主管、人事主管或 CEO 的签名、职务和联系方式，列明最高负责人及其直属岗位、本人、直属下属和下属经理的下级',checks,()=>o.imlLetter==='signed')
 item('imlDeclarant','声明人同级或更高，已核双方关系、工作信息、联系方式和任职证明',checks,()=>o.imlLetter==='affidavit')
 item('imlDuties','本人详细岗位说明及下属职责摘要完整，与表格一致')
 sync()
 const reset=k=>{inputs[k].value='';inputs[k].syncMaterial?.();o[k]=''}
 inputs.imlLetter.addEventListener('change',()=>{
  for(const k of ['imlStatement','imlChart','imlDeclarant'])reset(k)
  change(o,'imlDuties',o.imlDuties)
 })
 for(const el of [...Object.values(periods),ongoing,inputs.imlType,inputs.imlCountry,inputs.imlStatus,inputs.imlStaff,inputs.imlDirect,inputs.imlOwnerHead,inputs.base].filter(Boolean)){
  el.addEventListener(el.type==='number'?'input':'change',()=>{
   if(el===periods.body){
    const hints=managementHints(o.body||'',code)
    for(const [key,v] of [['imlStaff',hints.staff],['imlDirect',hints.direct]])inputs[key].value=o[key]=v
   }
   if(el===inputs.imlCountry||el===periods.body)for(const k of ['imlFund','imlSocial','imlNotice','imlPakistan'])reset(k)
   if(el===inputs.imlStatus||el===inputs.imlOwnerHead||el===periods.body)for(const k of ['imlFinancial','imlPrevious'])reset(k)
   for(const k of ['imlDuties','imlLevel','imlStatement','imlChart','imlDeclarant'])reset(k)
   if(el===periods.body||el===periods.start||el===periods.end||el===periods.startDay||el===periods.endDay||el===periods.hours||el===ongoing||el===inputs.imlType)for(const k of ['imlLetter','imlStatement','imlChart','imlDeclarant','imlFinancial','imlSocial','imlNotice','imlFund','imlPakistan'])reset(k)
   sync();change(o,'imlDuties','')
  })
 }
}
export function managementView(parent,r,{make,section}){
 const box=section(parent,'IML · 管理岗位与相关领域',true)
 const {imlRole,imlWork,imlRecent}=r.count
 make(box,'p',(r.ready?'申请前':'模拟 · 未填申请日，暂不带入')+' · '+r.first+' 至 '+r.last+'，近期从 '+r.recent+' 起。')
 if(r.draft.length)make(box,'p','履历初读 · 有相关线索的经历 '+new Set(r.draft.flatMap(v=>v.sources)).size+' 段，其中有目标职称线索 '+new Set(r.draft.flatMap(v=>v.titles)).size+' 段。下方只计核实后的全职等值月数。')
 make(box,'small','按连续任职起日逐日折算，只有年月时仅取完整月。同日兼任取较高全职比例，比例相同优先目标岗，再优先直接相关岗。仅近期工作明确要求全职等值，其他时段以 IML 认定为准。')
 make(box,'p','去重后共 '+r.totals.days+' 天 · 其中重叠 '+r.totals.overlapDays+' 天 · 约 '+r.totals.all.estimate+' 个全职等值月')
 const line=(label,n,t)=>make(box,'p',label+' · '+n+' / '+t+' 个月 · 尚差 '+Math.max(0,t-n)+' 个月',n<t?'warn':'')
 const label=r.separate?'其他合资格工作（另计）':'相关领域（含目标岗位）'
 if(r.need)line(label,imlWork,r.need)
 else for(const [name,n] of [['有高度相关等值本科或硕士',36],['无上述学历',60]])line(label+' · '+name,imlWork,n)
 line('目标管理岗',imlRole,24)
 line('近五年相关带薪全职等值',imlRecent,12)
 for(const [name,item] of [[label,r.need&&r.totals.other],['目标管理岗',r.totals.role],['近五年相关工作',r.totals.recent]])if(item?.reached)make(box,'small',name+' · 参考达到日 '+item.reached)
 for(const c of r.courses)make(box,'p',c.code+' · '+c.title+' · '+(c.candidate?'有课程线索，另核学历等值及高度相关性':'成绩、学分或大纲待核'))
 for(const v of r.examples)make(box,'p',v.label+' · '+v.words+' / 500 词'+(v.duplicate?' · 重复事例':'')+(v.manual?' · 需核实英文原件':''),v.manual||v.duplicate||v.words>500?'warn':'')
 for(const j of r.rows){
  const row=make(box,'div','','ledger-item')
  make(row,'strong','第 '+j.index+' 段 · '+j.role+' · '+j.days+' 天 · 约 '+j.used+' 个月')
  if(j.verified)make(row,'small',j.start+' 至 '+j.end+(j.exact?'':'（按整月）')+' · 符合（本人已核實）')
  if(j.hints.title)make(row,'p','有对应职称线索，仍须核实实际职权')
  if(j.hints.staff||j.hints.direct)make(row,'small','原文组织人数 '+(j.hints.staff||'待核')+' · 直属下属 '+(j.hints.direct||'待核'))
  if(j.reasons.length)make(row,'p',j.reasons.join('、'),'warn')
  for(const note of j.warnings)make(row,'p',note,'warn')
 }
 if(r.timeline.length){
  const table=section(box,'逐月分配及证据来源')
  for(const m of r.timeline)make(table,'p',m.from+' 至 '+m.to+' · '+m.days+' 天 · 第 '+m.source+' 段 · '+m.role+' · 全职比例 '+Number((m.fraction*100).toFixed(2))+'%'+(m.currency?' · 计入近期':'')+(m.overlap.length?' · 重叠段 '+m.overlap.join('、'):''))
 }
}

