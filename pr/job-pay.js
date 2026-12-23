import {dayIndex} from './acs-days.js'
const iso=d=>new Date(d*86400000).toISOString().slice(0,10)
const finalLabel=/^(?:(?:JRFA|JRP final|JRP 12[ -]month|12[ -]month milestone) (?:pay(?:roll)?|payslip) period|(?:JRFA\s*)?(?:最終|最终|十二個月|十二个月|12個月|12个月)薪期)\s*[:：]\s*(.*)$/i
const label=/^(?:pay(?:roll)? period|payslip period|工资周期|工資週期|薪資期間|薪资期间|薪期)\s*[:：]\s*(.*)$/i

// Remove payroll ranges before the general employment range scanner runs.
// Only attach consecutive labelled lines immediately below a unique dated job.
export function splitPayroll(lines){
 const items=[]
 const work=lines.map((line,i)=>{
  const final=line.trim().match(finalLabel)
  const m=final||line.trim().match(label)
  if(!m)return line
  const after=items.at(-1)
  items.push({i,key:final?'finalPayDraft':'payDraft',anchor:after?.i===i-1?after.anchor:i-1,value:m[1]})
  return ''
 })
 return {items,work}
}
export function bindPayroll(items,jobs,warnings,offset){
 for(const {i,anchor,value,key} of items){
  const matches=jobs.filter(j=>j.source===anchor+1&&!j.detached)
  if(matches.length!==1){
   warnings.push('第 '+(i+1+offset)+' 行薪期未能关联唯一工作段，请按单位核实。')
   continue
  }
  const j=matches[0]
  j[key]=[j[key],value.trim()||'待核 · 第 '+(i+1+offset)+' 行'].filter(Boolean).join('\n')
 }
}
function parsePair(line){
 const m=line.trim().match(/^(\d{4}-\d\d-\d\d)\s*(?:至|到|to|–|—|~|-)\s*(\d{4}-\d\d-\d\d)$/i)
 if(!m)return
 const a=dayIndex(m[1]),b=dayIndex(m[2])
 if(a===null||b===null||b<a)return
 return [a,b]
}

// A payroll period is inclusive. Aggregate by registered employer, never
// across employers. Work before the program start can support registration.
export function payroll(group,entries,start){
 const id=group[0].id,reg=group[0].reg
 const prior=group.some(r=>r.prior)
 const slips=new Map(),issues=[]
 let supplied=false
 for(const r of group){
  const raw=String(entries[r.i-1].jrPayPeriods??'').trim()
  if(!raw)continue
  supplied=true
  for(const [n,line] of raw.split(/\r?\n/).entries()){
   if(!line.trim())continue
   const pair=parsePair(line)
   if(!pair){issues.push('第 '+r.i+' 段薪期第 '+(n+1)+' 行须核对起止日');continue}
   slips.set(pair.join('/'),pair)
  }
 }
 if(!supplied)return
 const sorted=[...slips.values()].sort(([a,b],[c,d])=>a-c||b-d)
 const merged=[]
 for(const [a,b] of sorted){
  if(reg==null||b>reg){issues.push('薪期结束日晚于登记日或登记日待核，请核对登记时已取得的凭证');continue}
  const last=merged.at(-1)
  if(last&&a<=last[1]+1)last[1]=Math.max(last[1],b)
  else merged.push([a,b])
 }
 const latest=merged.at(-1)
 const days=latest?latest[1]-latest[0]+1:0
 const weeks=Math.floor(days/7)
 const manual=group.filter(r=>String(entries[r.i-1].jrWeeks??'').trim()!=='').map(r=>r.weeks)
 if(prior){
  // TRA requests three samples for prior employment. Gaps between
  // those samples do not establish an interruption in employment.
  const first=sorted.filter(([a,b])=>a<=start&&b>=start)
  const last=sorted.at(-1)
  if(!first.length)issues.push('提前起算缺少覆盖起算日的薪期')
  if(!last||!first.some(([,end])=>sorted.some(([a,b])=>a>end&&b<last[0])))issues.push('提前起算须分别核对起点、中间及最近三个薪期')
  if(!manual.length||manual.some(n=>!Number.isInteger(n)||n<3||n>160)||new Set(manual).size>1)
   issues.push('抽样薪期不能推算连续工作，请核对并填写同一单位的连续证明周数')
 }else{
  if(days<21)issues.push('最近连续薪期不足三周，还差 '+(21-days)+' 个日历日')
  if(weeks>160)issues.push('薪期超过表格范围，请核对登记时的凭证')
  if(manual.some(n=>n!==weeks))issues.push('填写周数与最近连续薪期不一致，请核实或清空手填周数')
 }
 const show=rows=>rows.map(([a,b])=>[iso(a),iso(b)])
 return {id,prior,periods:show(sorted),merged:show(merged),days,weeks:prior?manual[0]||0:weeks,
  gap:latest?reg-latest[1]:null,issues:[...new Set(issues)]}
}


// This is a coverage check, never an assertion about the documents themselves.
// Keep it separate from the calculation of time worked.
export function finalPayroll(p,entries,result,calendar,earliest,closed){
 if(p.gate_TRA_stage!=='final')return
 const notice=p.gate_TRA_milestone||''
 const supplied=result.rows.filter(r=>!r.skip&&String(entries[r.i-1].jrFinalPeriods??'').trim())
 if(!supplied.length)return
 const date=notice||result.twelve
 const day=dayIndex(date)
 const issues=[],items=[]
 const source=notice?'所填 TRA 通知日期':'全职等值试算日'
 const title='JRFA · '+source+' '+(date||'待核')
 const cut=dayIndex(result.cut)
 if(day===null||day>cut||day<earliest){
  issues.push('十二个月节点未确定或超出已核对期间')
 }
 if(result.blocked||!result.twelve)issues.push('请先核对十二个月工作进度、休假及雇主登记')
 const ids=new Map()
 for(const r of supplied){
  const raw=entries[r.i-1].jrFinalPeriods
  for(const [n,line] of raw.split(/\r?\n/).entries()){
   if(!line.trim())continue
   const pair=parsePair(line)
   if(!pair){issues.push('第 '+r.i+' 段最终薪期第 '+(n+1)+' 行起止日期待核');continue}
   if(!ids.has(r.id))ids.set(r.id,new Map())
   ids.get(r.id).set(pair.join('/'),pair)
  }
 }
 for(const [id,periods] of [...ids].sort(([a],[b])=>Number(a)-Number(b))){
  const same=result.rows.filter(r=>!r.skip&&r.id===id&&!r.reasons.length)
  const active=same.filter(r=>day!==null&&r.reg<=day&&r.from<=day&&day<=r.to)
  const rows=[...periods.values()].sort(([a,b],[c,d])=>a-c||b-d)
  const hit=rows.some(([a,b])=>day!==null&&a<=day&&day<=b)
  const matches=rows.some(([a,b])=>day!==null&&a<=day&&day<=b&&b<=closed)
  const reason=!hit?'薪期未涵盖节点':!matches?'涵盖节点的薪期晚于最后完整月，请核实薪期':
   !active.length?'节点当天没有该单位已核实的登记工作':
   active.every(r=>r.approx)?'工作起止仅到月份，请核实节点当天仍在职':
   calendar.get(id)?.has(day)?'节点当天涉及休假，请核对实际薪资和 TRA 通知':''
  items.push({id,periods:rows.map(([a,b])=>[iso(a),iso(b)]),hit,reason})
 }
 const covered=items.filter(item=>!item.reason).map(item=>item.id)
 if(!covered.length)issues.push('未能将覆盖节点的薪期与同一登记单位的有效工作对应')
 const matched=!issues.length
 const label=title+' · '+(matched?'单位 '+covered.join('、')+' 薪期覆盖，仅核对日期，仍须本人核实材料':'待核对最终薪资证明')
 return {date,source,estimate:result.twelve,items,covered,matched,label,issues}
}

