import {dayIndex,mergedService,absences} from './acs-days.js'
const iso=d=>new Date(d*86400000).toISOString().slice(0,10)
const first=m=>Date.UTC(Math.floor(m/12),m%12,1)/86400000
const month=v=>/^\d{4}-(0[1-9]|1[012])$/.test(v)?+v.slice(0,4)*12+(+v.slice(5)-1):null
const spans=(rows,cuts=[])=>mergedService(rows,-Infinity,cuts)
function coverage(j,from,to,issues){
 const employee=j.eaType==='employee'
 const source=employee?j.eaGovDates:j.eaInvoiceDates
 if(!source?.trim()||!Number.isFinite(from)||to<from)return null
 const label=employee?'政府文件':'发票'
 const intervals=[]
 for(const line of source.trim().split(/\r?\n/)){
  if(!line.trim())continue
  const pair=line.trim().match(/^(\d{4}-\d\d-\d\d)\s*(?:至|到|to|–|—|~|\.\.|,|，| - )\s*(\d{4}-\d\d-\d\d)$/i)
  const a=dayIndex(pair?.[1]),b=dayIndex(pair?.[2])
  if(a===null||b===null||b<a){issues.push(label+'覆盖日期无效，请每行填写起止日');return null}
  intervals.push({from:a,to:b,index:intervals.length+1})
 }
 const gaps=[]
 const add=(start,end)=>gaps.push({from:iso(start),to:iso(end),days:end-start+1})
 let cursor=from
 for(const item of intervals.sort((a,b)=>a.from-b.from)){
  if(item.from>to)break
  if(item.from>cursor)add(cursor,item.from-1)
  cursor=Math.max(cursor,item.to+1)
 }
 if(cursor<=to)add(cursor,to)
 const days=gaps.reduce((sum,v)=>sum+v.days,0)
 if(days)issues.push(label+'覆盖不完整，尚缺 '+days+' 天')
 return {label,from:iso(from),to:iso(to),days,gaps}
}
function interval(j,index,after,until,preview=false){
 const issues=[...j.engineering.base,...j.engineering.issues]
 if(preview){
  if(j.related!=='direct'||j.negative||j.detached)issues.push('须确认提名职责')
  if(!j.engineering.role)issues.push('须先区分工程及管理岗位')
 }else issues.push(...j.engineering.evidence)
 const role=j.engineering.role
 if(!preview&&j.proof!=='yes')issues.push('工作及薪资证明')
 if(!preview&&j.reference!=='yes')issues.push('本人确认提名职责')
 if(j.current&&!j.engineering.ongoing)issues.push('确认仍在职及截止月')
 const m=month(j.originalStart||j.start),n=month(j.end)
 const start=j.startDay?dayIndex(j.startDay):m===null?null:first(m)
 const end=j.current?until:j.endDay?dayIndex(j.endDay):n===null?null:first(n+1)-1
 if(start===null||end===null||end<start||j.ambiguousDay||j.invalid&&!j.engineering.corrected)issues.push('核对实际任职起止日期')
 const from=Math.max(after,start),to=Math.min(end,until)
 if(start!==null&&end!==null&&from>to)issues.push('任职区间在资格完成后可核算范围之外')
 const pending=j.eaLeave?.includes('待核 · 第 ')
 if(pending)issues.push('原文休假性质或日期待核，请确认应排除的日期')
 const leave=pending?[]:absences(j.eaLeave,start,end,issues)
 const proof=coverage(j,from,to,issues)
 const periods=[]
 let cursor=from
 if(!issues.length){
  for(const block of leave){
   const begin=dayIndex(block.from),finish=dayIndex(block.to)
   if(begin>cursor&&cursor<=to)periods.push({from:cursor,to:Math.min(begin-1,to)})
   cursor=Math.max(cursor,finish+1)
  }
  if(cursor<=to)periods.push({from:cursor,to})
  if(!periods.length)issues.push('扣除休假后无可计入期间')
 }
 return {index,role,proof,issues:[...new Set(issues)],start:start===null?'':iso(start),end:end===null?'':iso(end),
  approximate:!j.startDay||!j.current&&!j.endDay,leave,periods:periods.map(p=>({from:iso(p.from),to:iso(p.to)}))}
}

// Separate from verified service. Use identical interval clipping, leave and date checks.
export function engineeringPreview(entries,engineering){
 const after=dayIndex(engineering.from)??Infinity,until=dayIndex(engineering.until)
 const rows=entries.map((j,i)=>interval(j,i+1,after,until,true))
 const result=spans(rows.flatMap(r=>r.periods.map(p=>({index:r.index,from:dayIndex(p.from),to:dayIndex(p.to)}))))
 return {from:engineering.from,until:engineering.until,manager:engineering.manager,days:result.days,months:result.months,
  approximate:engineering.approximate||rows.some(r=>r.approximate&&r.periods.length),rows}
}

// Sweep inclusive intervals at change points. Concurrent jobs in one role
// share each day. Cross-role conflicts are withheld only on disputed days.
export function engineeringTimeline(work,manager,closed,submitted,completed){
 const {entries,award}=work
 const due=dayIndex(submitted),day=dayIndex(completed)
 const until=Math.min(first(month(closed)+1)-1,due===null?Infinity:due-1)
 const after=day!==null?day+1:award===null?Infinity:first(award+1)
 const rows=entries.map((j,i)=>interval(j,i+1,after,until))
 const changes=new Map()
 const mark=(at,row,on)=>{
  if(!changes.has(at))changes.set(at,[])
  changes.get(at).push({row,on})
 }
 for(const r of rows)for(const t of r.periods){
  mark(dayIndex(t.from),r,true)
  mark(dayIndex(t.to)+1,r,false)
 }
 const active=new Set(),timeline=[],engineer=[],management=[],conflicts=[]
 let cursor
 for(const [at,events] of [...changes].sort(([a],[b])=>a-b)){
  if(active.size){
   const ids=[...active].map(r=>r.index).sort((a,b)=>a-b)
   const roles=new Set([...active].map(r=>r.role))
   const role=roles.size>1?'overlap':[...roles][0]
   const range={from:cursor,to:at-1,index:ids.join('、')}
   const group=role==='overlap'?conflicts:role==='manager'?management:engineer
   group.push(range)
   timeline.push({from:iso(cursor),to:iso(at-1),role,ids})
  }
  for(const {row,on} of events)on?active.add(row):active.delete(row)
  cursor=at
 }
 const professional=spans(engineer,[60]),fifthDay=professional.milestones[60]||''
 const boundary=fifthDay?dayIndex(fifthDay)+1:Infinity
 const executive=mergedService(management,boundary,[24])
 const early=spans(management.filter(v=>v.from<boundary).map(v=>({...v,to:Math.min(v.to,boundary-1)})))
 const overlap=spans(conflicts)
 const secondDay=executive.milestones[24]||''
 return {manager,engineer:professional.months,management:executive.months,early:early.months,overlap:overlap.months,
  fifth:manager?fifthDay.slice(0,7):'',second:secondDay.slice(0,7),fifthDay:manager?fifthDay:'',secondDay,
  from:Number.isFinite(after)?iso(after):'',until:iso(until),approximate:day===null||rows.some(r=>r.approximate&&r.periods.length),
  rows,timeline,professional,executive,earlyDays:early.days,overlapDays:overlap.days}
}
