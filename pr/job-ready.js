import {payroll,finalPayroll} from './job-pay.js'
import {dayIndex} from './acs-days.js'
export const jrpGuide='https://www.tradesrecognitionaustralia.gov.au/download/347/job-ready-program-guidelines/729/job-ready-program-applicant-guidelines/pdf'
export const jrpFaq='https://www.tradesrecognitionaustralia.gov.au/help/job-ready-program-faqs'
const ms=86400000
const iso=n=>new Date(n*ms).toISOString().slice(0,10)
const plus=(start,months)=>{
 const d=new Date(start*ms),yr=d.getUTCFullYear(),mo=d.getUTCMonth()+months
 return Date.UTC(yr,mo,Math.min(d.getUTCDate(),new Date(Date.UTC(yr,mo+1,0)).getUTCDate()))/ms
}
export const psaBoundary=day=>iso(plus(day,36))
const whole=v=>Math.floor(v+1e-8)
const present=v=>v!=null&&v!==''
const rounded=v=>Math.round(v*10000)/10000
export function jrpFields({field,yes,min,choose,links},active){
 links.push(jrpFaq,'https://www.tradesrecognitionaustralia.gov.au/programs-job-ready-program/job-ready-employment')
 min('single','同一登记雇主的最长全职等值月数',6,'个月',active,36)
 yes('passportValid','已核实有效护照及 PSA 对应同一提名工种',active)
 yes('registered','已登记所有雇主，每段工作均在澳洲并获 TRA 接受',active)
 yes('pays','各段薪资凭证可核验，已核查申请当时在职、日期与适用付款记录',active)
 yes('progress','已核实各雇主需要的 SPR，由签署 EVR 的雇主或主管签署',p=>active(p)&&+p.jrpMonths>=6)
 yes('finalPay','最终阶段 · 有涵盖 12 个月节点的薪资证明、现行护照及 TRA 通知',p=>active(p)&&+p.jrpMonths>=12)
 yes('leaveReview','超过四周的休假已由 TRA 确认调整后的进度',p=>active(p)&&+p.gate_TRA_leave>4)
 field('milestone','JRFA · TRA 通知所列满 12 个月全职等值日期（选填，非发信日）',{date:true,optional:true},p=>active(p)&&p.gate_TRA_stage==='final')
 choose('stage','当前核对阶段',{entry:'JRE · 登记',work:'JRWA · 现场评估',final:'JRFA · 最终评估'},active)
}
export function jrpDates(p){
 const get=k=>p['gate_TRA_'+k]
 const [psa,jre,start,at]=['psaDate','jreDate','jrpStart','jrpAt'].map(k=>dayIndex(get(k)))
 const issues=[]
 for(const [from,to,title] of [[psa,jre,'PSA 至 JRE 申请'],[start,at,'JRP 起算至核对日']]){
  if(from===null||to===null)continue
  if(to<from)issues.push(title+' · 日期倒置')
  else if(to>plus(from,36))issues.push(title+' · 超过三年期限')
  else if(to===plus(from,36))issues.push(title+' · 三周年边界请向 TRA 确认')
 }
 if(jre!==null&&at!==null&&at<jre)issues.push('项目核对日早于申请日')
 if(jre!==null&&start!==null&&start<jre){
  if(+get('prior')>0&&+get('prior')<3&&start<plus(jre,-Math.ceil(+get('prior'))))issues.push('提前起算日期超出已申报月数')
  if(start<plus(jre,-3))issues.push('提前起算超过三个月，请核实获批日期')
  if(!(+get('prior')>0&&+get('prior')<=3)||get('priorProof')!=='yes')issues.push('起算早于申请日，需核实申请时已提出连续工作申报、同一雇主及未用于 PSA')
 }
 return {psa,jre,start,at,issues}
}
export function checkJrp(p,get,issues,details){
 const dates=jrpDates(p)
 const {start,at}=dates
 issues.push(...dates.issues)
 if(start!==null&&at!==null&&at>=start){
  details.push('三周年边界 '+iso(plus(start,36))+' · 所有阶段须在期限内完成')
  if(+p.jrpMonths>0&&(+p.jrpMonths>36||plus(start,Math.floor(+p.jrpMonths))>at+1))issues.push('申报超过项目日期跨度可覆盖的完整月份')
 }
 if(+get('leave')>4&&get('leaveReview')!=='yes')issues.push('累计休假超过四周，核实 TRA 更新日期，不按固定天数扣减')
 if(present(p.jrpMonths)){
  if(+p.jrpMonths<6&&get('onsite')==='yes')issues.push('工作场所评估与未满六个月的申报冲突')
  for(const [k,label] of [['single','同一雇主'],['contract','同一承包方']])
   if((k==='single'||get('sub')==='yes')&&+get(k)>+p.jrpMonths)issues.push(label+'月数不能高于计划累计月数')
 }
 if(get('stage')==='final'&&get('milestone')){
  const day=dayIndex(get('milestone'))
  if(day!==null&&start!==null&&at!==null){
   if(day<plus(start,12)-1||day>at)issues.push('JRFA · 所填通知日期早于可能满十二个月的日期或晚于核对日，请核对起算日及通知')
   else details.push('JRFA · 所填 TRA 通知节点 '+iso(day))
  }
 }
 if(get('stage')==='final'&&get('onsite')!=='yes')issues.push('进入最终评估前须通过 JRWA')
}
function endpoint(month,day,last=false){
 if(day)return dayIndex(day)
 const first=dayIndex(month+'-01')
 return first===null?null:last?plus(first,1)-1:first
}
function verify(j,i,dates,cut){
 const reasons=[]
 const id=String(j.jrId||'')
 const reg=dayIndex(j.jrRegistered),start=endpoint(j.start,j.startDay),end=j.current?cut:endpoint(j.end,j.endDay,true)
 const sub=j.jrKind==='sub'
 const skip=j.reference==='no'
 if(skip)return {id,i,skip,reasons:['已排除本段']}
 if(!/^[1-9]\d?$/.test(id))reasons.push('请按登记单位分配编号')
 if(j.region!=='au')reasons.push('须确认在澳洲工作')
 if(j.reference!=='yes'||j.proof!=='yes'||j.paid!=='yes')reasons.push('待核本人提名职责、带薪及工时凭证')
 if(j.jrApproved!=='yes')reasons.push('待核 TRA 接受、雇主登记及实际获认可期间')
 if(j.jrEvr!=='yes')reasons.push('缺签署完成的 EVR')
 if(!['employee','sub'].includes(j.jrKind))reasons.push('须核对受雇或获认可分包，普通自雇不自动计入')
 if(sub&&j.jrSign!=='yes')reasons.push('承包方须可签署 EVR 和 SPR')
 if(j.jrPay!=='yes')reasons.push(sub?'待核双方 ABN、逐项工时、总额、日期及发票与入账对应':'待核工资单或薪资表、双方资料、适用 ABN、工时或费率、总额及日期')

 if(j.jrNet!=='yes'||!(+j.hours>0&&+j.hours<=168))reasons.push('须核实工作周平均工时，已列明的休假不重复扣除')
 if(start===null||end===null||end<start||j.ambiguousDay)reasons.push('工作起止日期待核')
 if(reg===null||reg>cut||reg<dates.jre)reasons.push('请核实雇主在 JRE 申请日或之后的登记日期')

 for(const r of j.reasons)if(!r.includes('起止月份'))reasons.push(r)
 const prior=j.jrPrior==='yes'&&dates.start<dates.jre
 if(prior&&(reg!==dates.jre||start>dates.start||end<dates.jre))reasons.push('提前期间须由申请时的同一雇主覆盖至申请日')
 const from=Math.max(dates.start,start,prior?dates.start:reg)
 const to=Math.min(cut,end)
 if(to<from)reasons.push('审批期内没有重叠工作日')
 return {i,id,reg,from,to,sub,skip,prior,host:j.jrHost==='yes'&&end>=cut,hours:+j.hours,weeks:+j.jrWeeks,approx:!j.startDay||!j.current&&!j.endDay,reasons:[...new Set(reasons)]}
}
// Leave dates are inclusive. Merge duplicate periods only within the same employer.
function leaveCalendar(active,entries,issues){
 const calendar=new Map()
 for(const r of active){
  const raw=String(entries[r.i-1].jrLeave||'').trim()
  if(!raw)continue
  if(!calendar.has(r.id))calendar.set(r.id,new Map())
  const days=calendar.get(r.id)
  for(const [i,line] of raw.split(/\r?\n/).entries()){
   if(!line.trim())continue
   if(line.includes('待核 · 第 ')){issues.push('工作段 '+r.i+' · 休假第 '+(i+1)+' 行日期或薪资性质待核');continue}
   const m=line.trim().match(/^(paid|unpaid|带薪|帶薪|无薪|無薪)\s+(\d{4}-\d{2}-\d{2})(?:\s*(?:to|至|到|~|–|-)\s*(\d{4}-\d{2}-\d{2}))?$/i)
   const a=m&&dayIndex(m[2]),b=m&&dayIndex(m[3]||m[2])
   if(a===null||b===null||a>b||a<r.from||b>r.to){
    issues.push('工作段 '+r.i+' · 休假第 '+(i+1)+' 行日期无效或超出本段核算范围')
    continue
   }
   const type=/^(paid|带薪|帶薪)$/i.test(m[1])?'paid':'unpaid'
   for(let d=a;d<=b;d++){
    if(days.has(d)&&days.get(d)!==type){
     issues.push('单位 '+r.id+' · '+iso(d)+' 带薪与无薪休假冲突')
     break
    }
    days.set(d,type)
   }
  }
 }
 return calendar
}
function reportNeeds(active,entries,p,cut){
 if(p.gate_TRA_onsite==='yes')return []
 const result=[]
 for(const id of new Set(active.map(r=>r.id))){
  const rows=active.filter(r=>r.id===id).sort((a,b)=>a.from-b.from||a.to-b.to)
  const reasons=[]
  let end=-Infinity,days=0
  for(const r of rows){
   if(end>0&&r.from>end+1)reasons.push('登记期间中断，请核对是否离职')
   days+=Math.max(0,r.to-Math.max(end+1,r.from)+1)
   end=Math.max(end,r.to)
  }
  const jobs=rows.map(r=>entries[r.i-1])
  if(end<cut||jobs.some(j=>j.jrEnding==='yes'))reasons.push('离开登记单位')
  if(days>plus(rows[0].from,6)-rows[0].from)reasons.push('登记任职超过六个月')
  if(jobs.some(j=>j.jrRequested==='yes'))reasons.push('TRA 要求提交')
  if(reasons.length)result.push({id,reasons:[...new Set(reasons)],confirmed:jobs.some(j=>j.jrSpr==='yes')&&!jobs.some(j=>j.jrSpr==='no')})
 }
 return result
}
// Estimate using successive calendar months from the accepted JRE start date.
// Duplicate records for one employer use the larger weekly rate. Distinct hosts
// add up to at most one FTE. This does not determine TRA's official completion date.
export function jobReady(p,entries,closed,excluded){
 const dates=jrpDates(p)
 const {start,at,jre,psa}=dates
 const issues=[...dates.issues]
 const result={issues,rows:[],timeline:[],employers:[],total:0,host:0,best:0,contract:0,six:'',twelve:'',blocked:true}
 if(excluded){issues.push('该持牌工种不适用 JRP');return result}
 if([start,at,jre,psa].includes(null)){issues.push('填写 PSA、JRE、TRA 起算日与核对日后核算计划工时');return result}
 if(issues.length)return result
 if(p.psa==='no'||p.gate_TRA_passportValid==='no'||p.gate_TRA_registered==='no'||p.gate_TRA_pays==='no')issues.push('已申报未通过 PSA 或登记及凭证不完整，暂不带入')
 const cut=Math.min(at,endpoint(closed,'',true))
 if(entries.some(j=>j.jrHost==='yes')&&at>cut)issues.push('核对日晚于所选完整月，无法确认现场单位在职状态')
 if(cut<start){issues.push('所选完整月早于计划开始');return result}
 result.cut=iso(cut)
 const rows=entries.map((j,i)=>verify(j,i+1,dates,cut))
 result.rows=rows
 const groups=new Map()
 for(const r of rows){
  if(r.skip||!r.id)continue
  if(!groups.has(r.id))groups.set(r.id,[])
  groups.get(r.id).push(r)
 }
 if(p.gate_TRA_employers&&+p.gate_TRA_employers!==groups.size)issues.push('申报雇主数量与记录中的单位编号数不一致')
 if(groups.size>5||+p.gate_TRA_employers>5)issues.push('累计登记雇主超过五家，须先复核')
 for(const list of groups.values()){
  const pay=payroll(list,entries,start)
  if(pay){
   result.payroll??=[]
   result.payroll.push(pay)
   for(const r of list){
    r.weeks=pay.weeks
    r.reasons.push(...pay.issues)
   }
  }else for(const r of list)if(!(r.weeks>=3&&r.weeks<=160))r.reasons.push('须有至少三周连续薪酬证明')
  if(list.some(r=>r.reg!==list[0].reg||r.sub!==list[0].sub))for(const r of list)r.reasons.push('同一单位的登记日或雇佣类型冲突')
 }
 const active=rows.filter(r=>!r.skip&&!r.reasons.length)
 if(!active.some(r=>r.from<=jre&&r.to>=jre)&&start===jre)issues.push('没有已核实的申请日在职记录')
 if(new Set(active.filter(r=>r.prior).map(r=>r.id)).size>1)issues.push('多个单位同时申报提前起算，需核实 TRA 核准范围')
 if(start<jre&&!active.some(r=>r.prior))issues.push('没有已核实的提前起算雇主')
 const hostIds=new Set(active.filter(r=>r.host).map(r=>r.id))
 if(entries.some((j,i)=>j.jrHost==='yes'&&!rows[i].host&&!rows[i].skip))issues.push('当前评估单位须于核对日仍在职')
 if(hostIds.size>1)issues.push('请指定一个当前现场评估单位')
 const byId=new Map()
 for(const r of active)if(!byId.has(r.id))byId.set(r.id,{id:r.id,sub:r.sub,reg:iso(r.reg),fte:0,days:0,host:hostIds.has(r.id)})
 const employers=[...byId.values()]
 result.spr=reportNeeds(active,entries,p,cut)
 const calendar=leaveCalendar(active,entries,issues)
 const leave={paid:0,unpaid:0,days:0,paused:0,allowed:0}
 const lengths=Array.from({length:36},(_,i)=>plus(start,i+1)-plus(start,i))
 const dayLengths=lengths.flatMap(n=>Array(n).fill(n))
 const pauses=new Map()
 let total=0,conflicting=false
 for(let i=0;i<36;i++){
  const left=plus(start,i),right=plus(start,i+1)
  if(left>cut)break
  const row={start:iso(left),end:iso(Math.min(right-1,cut)),credit:0,duplicate:false,concurrent:false,parts:{}}
  for(let day=left;day<right&&day<=cut;day++){
   const hours=new Map()
   for(const r of active){
    if(day<r.from||day>r.to)continue
    if(hours.has(r.id)){row.duplicate=true;if(hours.get(r.id)!==r.hours){conflicting=true;row.disputed=true}}
    hours.set(r.id,Math.max(r.hours,hours.get(r.id)||0))
   }
   if(hours.size>1)row.concurrent=true
   if([...hours.values()].reduce((n,h)=>n+h,0)>168)conflicting=true
   const absent=new Map([...hours.keys()].map(id=>[id,calendar.get(id)?.get(day)]).filter(([,type])=>type))
   const paid=[...absent.values()].includes('paid')
   if(absent.size){
    leave.days++
    if(paid)leave.paid++
    if([...absent.values()].includes('unpaid'))leave.unpaid++
    row.leave=(row.leave||0)+1
   }
   const allow=paid&&leave.paid<=28
   if(allow)leave.allowed++
   let weekly=0
   for(const [id,h] of hours){
    const type=absent.get(id)
    if(type&&!(allow&&type==='paid')){
     pauses.set(id,(pauses.get(id)||0)+1)
     continue
    }
    weekly+=h
    const item=byId.get(id)
    const part=Math.min(38,h)/38/dayLengths[day-start-(pauses.get(id)||0)]
    item.fte+=part
    if(!type&&day>=dayIndex(item.reg))item.days++
    row.parts[id]=(row.parts[id]||0)+part
   }
   if(!weekly&&absent.size){leave.paused++;continue}
   const gain=Math.min(38,weekly)/38/dayLengths[day-start-leave.paused]
   row.credit+=gain;total+=gain
   if(!result.six&&whole(total)>=6)result.six=iso(day)
   if(!result.twelve&&whole(total)>=12)result.twelve=iso(day)
  }
  for(const k of Object.keys(row.parts))row.parts[k]=rounded(row.parts[k])
  row.credit=rounded(row.credit)
  result.timeline.push(row)
 }
 if(conflicting)issues.push('同一单位重叠工时不一致或并行工时不合理，仅供对照，须核实后重算')
 result.total=whole(total)
 result.employers=employers.map(v=>({...v,fte:whole(v.fte),estimate:rounded(v.fte)}))
 result.best=Math.max(0,...result.employers.map(v=>v.fte))
 result.contract=Math.max(0,...result.employers.filter(v=>v.sub).map(v=>v.fte))
 const host=employers.find(v=>v.host)
 if(host){
  const reg=dayIndex(host.reg)
  while(result.host<36&&plus(reg,result.host+1)-reg<=host.days)result.host++
 }
 if(rows.some(r=>!r.skip&&r.reasons.length))issues.push('尚有工作段未核实，暂不带入。无关工作可在职责栏排除。')
 if(!entries.length||!active.length)issues.push('未找到已核实的计划内工作')
 if(calendar.size){
  result.leave={...leave,weeks:Math.round(leave.days*10/7)/10}
  if(present(p.gate_TRA_leave)&&+p.gate_TRA_leave!==result.leave.weeks)issues.push('累计休假与逐段明细不一致，请核对合计 '+result.leave.weeks+' 周')
 }else if(+p.gate_TRA_leave>0)issues.push('须填写各段休假日期与类型，无法仅凭周数确定进度')
 if(issues.some(s=>s.includes('休假'))){result.six='';result.twelve='';result.unresolvedLeave=true}
 if((p.gate_TRA_leave>4||leave.days>28)&&p.gate_TRA_leaveReview!=='yes')issues.push('总休假超过四周，待核 TRA 调整进度')
 result.blocked=issues.length>0
 const final=finalPayroll(p,entries,result,calendar,plus(start,12)-1,endpoint(closed,'',true))
 if(final)result.finalPayroll=final
 return result
}
export function jrpInputs(r,p){
 if(r.blocked)return {}
 const fields={jrpMonths:r.total,gate_TRA_single:r.best}
 if(r.leave)fields.gate_TRA_leave=r.leave.weeks
 const jobs=r.rows.filter(j=>!j.skip)
 fields.gate_TRA_employers=r.employers.length
 fields.gate_TRA_payWeeks=Math.min(...jobs.map(j=>j.weeks))
 fields.gate_TRA_evr=fields.gate_TRA_registered=fields.gate_TRA_pays='yes'
 if(r.employers.some(e=>e.host))fields.gate_TRA_host=r.host
 if(r.employers.some(e=>e.sub)){
  fields.gate_TRA_sub=fields.gate_TRA_sign='yes'
  fields.gate_TRA_contract=r.contract
 }else fields.gate_TRA_sub='no'
 return fields
}

// Only labelled calendar dates. A successful date match never establishes approval.
const dateLabels={
 milestone:/^(?:(?:TRA\s+)?(?:JRFA|JRP)\s+12[ -]month(?:s)?\s+(?:employment\s+)?milestone(?: date)?|(?:TRA\s+)?(?:JRFA|JRP)\s*(?:12|十二)(?:个月|個月)(?:节点|節點)日期)\s*[:：-]\s*(.*)$/i,
 psaDate:/^(?:PSA|Provisional Skills Assessment|JRPRE)\s+(?:outcome|issue|result)(?:\s+(?:letter )?date)?\s*[:：-]\s*(.*)$/i,
 jreDate:/^(?:JRE|Job Ready Employment)\s+(?:application|submission|lodgement)(?:\s+date)?\s*[:：-]\s*(.*)$/i,
 jrpStart:/^(?:(?:confirmed|approved|adjusted)\s+)?(?:JRP|JRE|Job Ready Program|Job Ready Employment)\s+(?:start|commencement)\s+date\s*[:：-]\s*(.*)$/i
}
const monthNames='january february march april may june july august september october november december'.split(' ')
function readDay(v){
 const isoDay=v.match(/^((?:19|20)\d{2})[-./年](\d{1,2})[-./月](\d{1,2})日?$/)
 const named=v.match(/^(\d{1,2})[\s-]+([a-z]+)[\s,-]+((?:19|20)\d{2})$/i)
 const numeric=v.match(/^(\d{1,2})[/.](\d{1,2})[/.]((?:19|20)\d{2})$/)
 let date
 if(isoDay)date=isoDay.slice(1)
 else if(named)date=[named[3],1+monthNames.findIndex(n=>[n,n.slice(0,3)].includes(named[2].toLowerCase())),named[1]]
 else if(numeric&&(+numeric[1]>12||+numeric[1]===+numeric[2]))date=numeric.slice(1).reverse()
 else return ''
 const day=date.map(k=>String(k).padStart(2,'0')).join('-')
 return dayIndex(day)===null?'':day
}
export function jobDates(files){
 const hits=[],values={},unresolved=[]
 for(const [i,raw] of files.entries()){
  const blocked=/未获批|未獲批|待定|已撤回|已取消|拒絕|拒绝|作废|作廢|\b(?:unsuccessful|refused|rejected|expired|cancelled|withdrawn|invalid|pending|not approved)\b/i.test(raw)
  for(const [n,line] of raw.normalize('NFKC').split(/\r?\n/).entries())for(const [k,re] of Object.entries(dateLabels)){
   const m=line.trim().match(re)
   if(m)hits.push({key:k,file:i+1,line:n+1,date:blocked?'':readDay(m[1].trim())})
  }
 }
 for(const k of Object.keys(dateLabels)){
  const days=new Set(hits.filter(r=>r.key===k).map(r=>r.date))
  if(days.size===1&&!days.has(''))values[k]=[...days][0]
  else if(days.size)unresolved.push(k)
 }
 return {hits,values,unresolved}
}
