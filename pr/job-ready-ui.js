import {jrpGuide,jrpFaq} from './job-ready.js'
export function readyReport(parent,r,{make,section,link}){
 const jr=r.jrp
 const box=section(parent,'TRA JRP · 按登记雇主核算',true)
 for(const issue of jr.issues)make(box,'p',issue,'warn')
 if(jr.cut){
  if(jr.blocked)make(box,'small','以下为待核试算，不自动回填。')
  if(!jr.unresolvedLeave)make(box,'p','截至 '+jr.cut+' · 计划内全职等值 '+jr.total+' / 12 个月 · 单一雇主最长 '+jr.best+' / 6 个月')
  if(!jr.unresolvedLeave)make(box,'p','六个月参考日 '+(jr.six||'未达到')+' · 十二个月参考日 '+(jr.twelve||'未达到'))
  if(jr.leave)make(box,'p','休假共 '+jr.leave.days+' 个日历日（'+jr.leave.weeks+' 周） · 带薪 '+jr.leave.paid+' 天 · 无薪 '+jr.leave.unpaid+' 天 · 计划暂停 '+jr.leave.paused+' 天。同日跨单位合计只算一天。')
  if(jr.finalPayroll){
   const v=jr.finalPayroll
   make(box,'p',v.label,v.matched?'':'warn')
   if(v.estimate&&v.estimate!==v.date)make(box,'small','本地试算 '+v.estimate+' 与所填通知日期不同，薪期按所填通知日期对照，请核对差异。')
   for(const line of v.issues)make(box,'p',line,'warn')
   for(const item of v.items)make(box,'small','单位 '+item.id+' · '+item.periods.map(pair=>pair.join(' 至 ')).join('、')+' · '+(item.reason||'覆盖节点'),item.reason?'warn':'')
   link(box,'JRFA 最终阶段证明要求',jrpGuide+'#page=18')
  }
  for(const p of jr.payroll||[]){
   const latest=p.merged.at(-1)
   make(box,'p','单位 '+p.id+' · '+p.periods.length+' 个去重薪期 · '+(p.prior?'提前起算抽样，连续周数以本人核对为准':latest?'最近连续 '+latest.join(' 至 ')+' · '+p.days+' 天，折合 '+p.weeks+' 个完整周':'无可用薪期')+(p.gap!==null?' · 距登记日 '+p.gap+' 天，请确认已提供当时最近的凭证':''),p.issues.length?'warn':'')
   for(const line of p.issues)make(box,'small',line,'warn')
  }
  for(const s of jr.spr||[])make(box,'p','单位 '+s.id+' · '+s.reasons.join('、')+' · SPR '+(s.confirmed?'符合（本人已核实）':'待本人核实'),s.confirmed?'':'warn')
  if(jr.best<6&&jr.employers.length)make(box,'p','单一雇主仍差 '+(6-jr.best)+' 个完整全职等值月。','warn')
  if(jr.employers.some(e=>e.sub))make(box,'p','单一承包方最长 '+jr.contract+' / 6 个月',jr.contract<6?'warn':'')
  if(!jr.employers.some(e=>e.host))make(box,'p','待指定当前登记的现场评估单位。','warn')
  else make(box,'p','现场单位登记后工作 '+jr.host+' 个完整月，至少需 1 个月。',jr.host<1?'warn':'')
  for(const e of jr.employers)make(box,'p','单位 '+e.id+' · '+(e.sub?'分包':'受雇')+' · 登记日 '+e.reg+' · 折算约 '+e.estimate+' 个月 · 登记后工作 '+e.days+' 天'+(e.host?' · 现场评估单位':''))
 }
 for(const [i,j] of r.entries.entries()){
  const row=jr.rows[i]
  const item=make(box,'div','','ledger-item')
  make(item,'strong','第 '+(i+1)+' 段 · '+(j.startDay||j.start||'待核')+' 至 '+(j.current?'在职':j.endDay||j.end||'待核'))
  make(item,'p',(j.hours?j.hours+' 小时/周 · ':'')+(row?.id?'单位 '+row.id+' · ':'')+(j.reasons.length?j.reasons.join('、'):'已按核实工时折算'),j.reasons.length?'warn':'')
  if(row?.approx)make(item,'small','日期仅到月份，暂按覆盖整月。可补充实际起止日。')
 }
 if(jr.timeline.length){
  const months=section(box,'查看每个计划月的折算依据')
  for(const v of jr.timeline){
   const parts=Object.entries(v.parts).map(([id,n])=>'单位 '+id+' × '+n).join('、')
   make(months,'p',v.start+' 至 '+v.end+' · '+(parts||'无合资格记录')+' · 计 '+v.credit+' 个月'+(v.leave?' · 涉及休假 '+v.leave+' 天':'')+(v.disputed?' · 同单位工时冲突，暂列较高值':v.duplicate?' · 同单位重叠只计一次':'')+(v.concurrent?' · 多单位合并封顶':''))
  }
 }
 make(box,'small','本地试算以确认起算日为每月起点，逐日按平均周工时 ÷ 38 折算。登记前暂不计入，获批提前起算除外。重复记录不叠加，多单位每天合计最多一份全职。休假不算实际工作。计划进度试算保留首 28 个带薪休假日，无薪或超额部分暂停该单位累积。零散日期、休假与并行工作的实际进度以 TRA 通知为准。')
 link(box,'JRP 指南',jrpGuide+'#page=11')
 link(box,'JRP 雇主及兼职说明',jrpFaq)
}
export function readyControls(d,o,periods,ongoing,{control,make,change},draft='',payDraft='',finalDraft=''){
 const opts={'':'待核',yes:'已核实',no:'缺件或不适用'}
 const own=(k,title,kind=opts)=>{
  const input=control(d,kind===opts?'材料 · '+title:title,kind,o[k],v=>change(o,k,v))
  input.dataset.jrpItem=k
  return input
 }
 make(d,'small','同一单位的多段经历请用相同编号，不同单位请分开编号。只需编号，无须输入姓名、ABN 或银行资料。')
 const id=own('jrId','JRP · 登记单位编号','number')
 id.step=1;id.min=1;id.max=99
 const kind=own('jrKind','JRP · 工作安排',{'':'待核',employee:'受雇',sub:'TRA 接受的分包',self:'一般自雇或其他'})
 const reg=own('jrRegistered','雇主在线登记日','date')
 const prior=own('jrPrior','本段包含申请时同一雇主已获批的提前起算期间',{'':'无或待核',yes:'已获批并连续工作至申请日'})
 own('jrHost','是否在这家单位进行现场评估',{'':'否或待定',yes:'是，核对日仍在此工作'})
 const payDates=control(d,'登记时的薪期（选填，每行一个起止期间，含首尾）','textarea',o.jrPayPeriods??payDraft,v=>change(o,'jrPayPeriods',v))
 payDates.dataset.jrpItem='jrPayPeriods'
 payDates.placeholder='2024-12-09 至 2024-12-22\n2024-12-23 至 2024-12-29'
 make(d,'small','同一单位按最近连续薪期计算完整周数。填写薪期后可留空周数。提前起算请列出起点、中间及最近的薪期，并手填核实的连续周数。只需日期，请勿填写姓名、账号或金额。')
 const finalDates=control(d,'JRFA · 最终评估薪期（选填，每行一个起止期间）','textarea',o.jrFinalPeriods??finalDraft,v=>{
  clearFinal()
  change(o,'jrFinalPeriods',v)
 })
 finalDates.dataset.jrpItem='jrFinalPeriods'
 finalDates.addEventListener('input',()=>{
  clearFinal()
  change(o,'jrFinalPeriods',finalDates.value)
 })
 finalDates.placeholder='2025-12-22 至 2026-01-04'
 make(d,'small','只需本单位涵盖满 12 个月全职等值节点的薪期。最终阶段按所填 TRA 通知日期核对，未填时按本地试算日。填写日期不会代为核实证明。')
 const weeks=own('jrWeeks','连续薪酬证明周数（可直接手填）','number')
 weeks.min=0;weeks.max=160
 const signed=own('jrSign','承包方可签署 EVR 与 SPR')
 const show=()=>{
  signed.disabled=signed.parentElement.hidden=kind.value!=='sub'
  if(signed.disabled)o.jrSign=signed.value=''
  signed.syncMaterial?.()
 }
 show();kind.addEventListener('change',show)
 const evr=own('jrEvr','EVR 已由雇主或提名主管签署')
 const pay=own('jrPay','已核实工资单或薪资表及适用入账凭证，分包须有逐项发票与对应银行入账')
 const leave=control(d,'本段核算期内休假（含首尾，每行一段）','textarea',o.jrLeave??draft,v=>change(o,'jrLeave',v))
 leave.dataset.jrpLeave='1'
 if(draft)make(d,'small','请核对原文带入的日期和薪资类别，仅保留本段计划核算期内的休假。请将待核行改为带薪或无薪及日期。')
 leave.placeholder='带薪 2025-05-01 至 2025-06-04\n无薪 2025-07-01'
 make(d,'small','填写工作周的平均工时，已列休假由系统扣除。请同步填写总休假周数，保留一位小数。')
 const net=own('jrNet','已核实日期与工作周平均工时，已列休假未重复扣除')
 const trigger={'':'否或待核',yes:'是'}
 const ending=own('jrEnding','本次即将或已经离开登记单位',trigger)
 const requested=own('jrRequested','TRA 已要求该单位提交 SPR',trigger)
 const spr=own('jrSpr','本单位所有适用的新版 SPR 证明已由登记雇主或 EVR 主管签署')
 const approved=own('jrApproved','本段澳洲提名工种工作、单位和有效期间已获 TRA 接受')
 for(const field of [ending,requested])field.addEventListener('change',()=>{
  spr.value='';spr.syncMaterial?.();change(o,'jrSpr','')
 })
 function clearFinal(){
  const proof=document.querySelector('[name=gate_TRA_finalPay]')
  if(proof?.value==='yes'){proof.value='';proof.syncMaterial?.()}
 }
 const reset=()=>{
  clearFinal()
  const review=document.querySelector('[name=gate_TRA_leaveReview]')
  if(review){review.value='';review.syncMaterial?.()}
  o.jrNet=net.value=o.jrApproved=approved.value=o.jrPay=pay.value=''
  o.jrSpr=spr.value=o.jrSign=signed.value=''
  change(o,'jrEvr',evr.value='')
  for(const field of [net,approved,pay,evr,spr,signed])field.syncMaterial?.()
 }
 for(const [input,key] of [[payDates,'jrPayPeriods'],[leave,'jrLeave']]){
  input.addEventListener('input',()=>{
   o[key]=input.value
   reset()
  })
 }
 for(const el of [id,kind,reg,prior,weeks,payDates,leave,...Object.values(periods),ongoing].filter(Boolean))el.addEventListener(el.type==='number'?'input':'change',reset)
}
