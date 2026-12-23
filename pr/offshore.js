import {dayIndex} from './acs-days.js'
import {osap} from './osap.js'
export const offshoreGuide='https://www.tradesrecognitionaustralia.gov.au/download/170/offshore-skills-assessment-program-applicant-guidelines/647/offshore-skills-assessment-applicant-guidelines/pdf'
export const standards='https://www.tradesrecognitionaustralia.gov.au/download/173/tra-assessment-standards-policy/812/tra-assessment-standards-policy/pdf'
export const osapCountries='https://www.tradesrecognitionaustralia.gov.au/osap-nominated-occupations-countries-and-sars'
export const osapCode=x=>x.codes['2013']||x.codes['2022']
export function trainingOptions(x){
 const table=osap[osapCode(x)]
 if(!table)return {pending:'请先向 TRA 核实项目'}
 return table==='*'?{lf:'持牌工种，有正式培训',ln:'持牌工种，无正式培训'}:{nf:'非持牌工种，有正式培训',nn:'非持牌工种，无正式培训'}
}
export function offshoreRoute(x,p){
 const code=osapCode(x),table=osap[code],licensed=table==='*',first=p.traPath==='os1'
 const visa=p.gate_TRA_visa,passport=p.gate_TRA_passport,issues=[]
 let selection='待核'
 if(!table)issues.push('OSAP 名单无此代码，请先确认适用项目')
 else if(!x.codes['2013']&&p.gate_TRA_osVersion!=='yes')issues.push('仅匹配新版代码，需核实职业名称、签证和 ANZSCO 版本')
 if(visa==='v485')issues.push('485 请另查 PSA，不套用 OSAP')
 else if(visa==='v482')issues.push('482 另查内政部指定评估要求，不套用普通 OSAP 规则')
 else if(visa!=='ordinary')issues.push('待核签证类别或特殊豁免')
 else if(table){
  if(licensed)selection='持牌工种，永久移民适用所有护照'
  else if(table.includes(passport))selection='职业及护照命中指定表'
  else if(passport==='other')selection='非指定护照，可自选 OSAP，另核 RTO'
  else issues.push('请按当前有效护照选择签发地区')
 }
 const training=['nf','lf'].includes(p.osType)
 const need=!table?null:!first?36:!['nf','lf','nn','ln'].includes(p.osType)?null:licensed?(training?48:72):(training?36:60)
 if(first&&table){
  if(!need)issues.push('待核正式培训情况')
  else if(licensed!==p.osType.startsWith('l'))issues.push('所选执照类别与 OSAP 工种标记不一致，按官方工种列出门槛')
  if(p.gate_TRA_osNoVet==='no')issues.push('已持适用澳洲资格或执照，请核对 Pathway 2')
 }
 if(!first&&!['vet','licence'].includes(p.gate_TRA_osBasis))issues.push('Pathway 2 所需澳洲资格或职业执照尚未确认')
 const d=p.gate_TRA_osDate,a=p.gate_TRA_osIssued,b=p.gate_TRA_osExpiry
 if(d&&dayIndex(d)===null)issues.push('递交日期无效，暂不带入')
 if(!first&&p.gate_TRA_osBasis==='licence'){
  if(!d)issues.push('请填 OSAP 递交日期以核对执照效期')
  if(dayIndex(a)===null||b&&dayIndex(b)===null)issues.push('请核对执照生效及截止日期')
  if(a&&b&&a>b)issues.push('执照到期早于生效')
  if(d&&a&&d<a)issues.push('递交时执照尚未生效')
  if(d&&b&&d>b)issues.push('递交时执照已过期')
  if(d&&(d===a||d===b))issues.push('执照边界日期须核对具体时间')
  if(p.gate_TRA_osLicence==='no')issues.push('无适用的无限制职业执照')
 }
 if(!first&&p.gate_TRA_osBasis==='vet'&&p.gate_TRA_osVet==='no')issues.push('适用澳洲 VET 资格证明不足')

 const outcome=!table?'待核':!first?'结果信，不据此自动授予澳洲 VET 资格':licensed?'结果信及 OTSR，申请临时或受限执照、差距培训和受监督工作另核':'结果信及对应澳洲 VET 资格'
 return {code,licensed,selection,need,outcome,issues,blocked:issues.length>0}
}
export function offshoreFields(x,{field,choose,yes,is,links,notes}){
 const os=p=>['os1','os2'].includes(p.traPath),one=p=>p.traPath==='os1'
 const table=osap[osapCode(x)]
 links.push(offshoreGuide+'#page=10',standards+'#page=12')
 if(!table){notes.push('当前职业代码未列于 OSAP 工种表。不要将其他工种的年资门槛作为本职业结论。');return}
 if(!x.codes['2013'])yes('osVersion','已核实本签证允许使用此版本职业代码，RTO 已确认适用',os)
 field('osDate','OSAP · 递交日或模拟日（留空按最后完整月）',{date:true,optional:true},os)
 yes('osNoVet','Pathway 1 · 无相关澳洲 VET 资格或适用的无限制职业执照',one)
 yes('osVet','已核实澳洲 VET 证书、学习单元及 RTO 要求的 AQF 文件',p=>p.traPath==='os2'&&is('osBasis','vet')(p))
 const licence=p=>p.traPath==='os2'&&is('osBasis','licence')(p)
 yes('osLicence','已核实为指定澳洲职业执照、当前有效且无限制',licence)
 field('osIssued','执照生效日',{date:true},licence)
 field('osExpiry','执照到期日（无到期日可留空）',{date:true,optional:true},licence)
 yes('osIdentity','已核实身份、申请缴费凭证及适用翻译',os)
 yes('osEvidence','各段有雇主或承包方书面证明，实际报酬符合适用标准',os)
 if(table!=='*'){
  choose('osPractical','Pathway 1 · RTO 是否要求实操',{yes:'要求',no:'无需',pending:'待 RTO 确认'},one)
  yes('osDemo','已完成 RTO 要求的实操',p=>one(p)&&is('osPractical','yes')(p))
 }
 yes('osTechnical','已通过针对提名工种完整技能范围的技术面谈',os)
 notes.push('OSAP · 按 RTO 核实的全职周工时折算。Pathway 1 按提名工种，Pathway 2 累计允许经确认的直接相关工种。近期初筛保守地只用提名工种本身，相关岗位另列。')
}
export function offshoreChecks(x,p,get,issues,details){
 const route=offshoreRoute(x,p)
 issues.push(...route.issues)
 if(route.selection!=='待核')details.push('OSAP · '+route.selection)
 if(!route.blocked)details.push('通过后可获 · '+route.outcome)
 if(+p.currency>36)issues.push('近期折算不能超过 36 个月')
}
export function offshoreJob(j,path){
 const reasons=[]
 if(!['nominated','related'].includes(j.osRole))reasons.push('待核提名工种或直接相关工种')
 if(j.osRole==='related'&&path==='os1')reasons.push('Pathway 1 暂不计其他工种')
 if(j.osWritten!=='yes')reasons.push('待核合法雇佣或分包、报酬标准及书面证明')
 if(j.relevant!=='yes'||j.proof!=='yes')reasons.push('须逐段确认职责和工时证据')
 return reasons
}
export function offshoreTotals(x,p,work,date,monthLabel,asMonth){
 const route=offshoreRoute(x,p)
 const until=date?asMonth(date.slice(0,7)):work.last+1
 const first=until-36+(date&&date.slice(-2)!=='01'?1:0)
 const map=new Map()
 for(const [i,j] of work.entries.entries()){
  if(!j.verified)continue
  const fraction=Math.min(1,+j.hours/j.osBase)
  const end=Math.min(work.last,j.current?work.last:asMonth(j.end))
  for(let m=asMonth(j.start);m<=end;m++){
   if(j.tradeBreaks?.blocks.some(b=>b.from.slice(0,7)<=monthLabel(m)&&b.to.slice(0,7)>=monthLabel(m)))continue
   const row=map.get(m)||{month:monthLabel(m),job:0,role:'',fraction:0,recentJob:0,recent:0,overlap:false}
   const nominated=j.osRole==='nominated'
   if(row.job)row.overlap=true
   if(fraction>row.fraction||fraction===row.fraction&&nominated&&row.role!=='nominated'){
    row.job=i+1;row.fraction=fraction;row.role=j.osRole
   }
   if(m>=first&&m<until&&nominated&&fraction>row.recent){row.recent=fraction;row.recentJob=i+1}
   map.set(m,row)
  }
 }
 const timeline=[...map].sort(([a],[b])=>a-b).map(([,row])=>row)
 const sum=k=>Math.floor(timeline.reduce((a,r)=>a+r[k],0)+1e-8)
 const total=sum('fraction'),currency=sum('recent')
 return {route,timeline,total,currency,first:monthLabel(first),last:monthLabel(Math.min(work.last,until-1)),
  gap:route.need===null?null:Math.max(0,route.need-total),recentGap:Math.max(0,12-currency)}
}
export function offshoreInputs(os,entries){
 if(os.route.blocked||!(os.daily?os.daily.total.days:os.timeline.length))return {}
 const f={fte:os.total,currency:os.currency}
 if(os.currency>=12)f.gate_TRA_osRole='yes'
 if(entries.every(j=>(j.tradeRange?j.tradeReady:j.verified)||j.reference==='no'))f.gate_TRA_osEvidence='yes'
 return f
}
