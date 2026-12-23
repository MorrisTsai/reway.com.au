import {sidList} from './sid-list.js'
import {dayIndex} from './acs-days.js'
import {asMonth,monthLabel} from './work-ledger.js'

// Conservative estimate only. Full-time basis comes from the applicant's RTO,
// not from the distinct MSA, JRP, OSAP or points-test rules.
export function sidWork(x,p,employment,options,closed){
 const code=x.codes?.['2022']
 const row=sidList[code]
 if(!x.visas.includes('482')||!row?.countries?.includes(p.sidPassport)||p.sidReview!=='yes'||p.sidClaim!=='none'||p.sidBasis!=='none'||!['prepare','pending'].includes(p.sidStatus))return null
 const issues=[],calendar=new Map()
 let last=asMonth(closed)
 if(last===null)issues.push('请选择最后完整月')
 const date=p.sidApplication
 if(dayIndex(date)==null||date<'2024-12-14')issues.push('请核对适用的签证申请日')
 else last=Math.min(last,asMonth(date.slice(0,7))-1)
 if(p.sidStatus==='pending'){
  if(dayIndex(p.sidStarted)==null||p.sidStarted>=date)issues.push('请确认早于签证递交日的实际评估启动日期')
  else last=Math.min(last,asMonth(p.sidStarted.slice(0,7))-1)
 }
 const jobs=[...employment.jobs,...options.extra||[]]
 const rows=jobs.map((item,i)=>{
  const d=options.decisions?.[i]||{},j={...item,...d}
  const reasons=[]
  const start=asMonth(j.start),end=j.current?last:asMonth(j.end)
  if(start===null||end===null||end<start)reasons.push('起止月无效或在截止月之后')
  if(item.ambiguousDay&&!(d.start&&d.end))reasons.push('须核实日月顺序并修正完整月份')
  if(j.current&&d.current!==true)reasons.push('须确认在职')
  if(item.detached&&!d.body?.trim()||!j.body?.trim())reasons.push('工作内容须与日期绑定')
  if(item.conflict&&!(d.paid&&d.hours))reasons.push('请澄清工时与薪酬冲突')
  if(d.relevant!=='yes')reasons.push('提名职责未确认')
  if(d.proof!=='yes')reasons.push('缺工时或薪资证据')
  if(j.paid!=='yes')reasons.push('未确认带薪')
  const hours=+j.hours,full=+d.sidFull
  if(!(hours>0&&hours<=168))reasons.push('周工时待核')
  if(!(full>0&&full<=168))reasons.push('请向 RTO 核实全职周工时基准')
  if(d.sidVerified!=='yes')reasons.push('须确认整段为提名工种、工时固定且已排除未工作期间')
  const share=Math.min(1,hours/full)
  const r={index:i+1,reasons,months:0,overlap:0,used:0,start:j.start,end:monthLabel(Math.min(end,last))}
  if(!issues.length&&!reasons.length){
   for(let m=start;m<=Math.min(last,end);m++){
    r.months++
    const prior=calendar.get(m)
    if(!prior||prior.share<share)calendar.set(m,{row:i,share})
   }
  }
  return r
 })
 let fte=0
 const timeline=[...calendar].sort(([a],[b])=>a-b).map(([m,{row,share}])=>{
  rows[row].used++
  fte+=share
  return {month:monthLabel(m),index:row+1,share}
 })
 for(const r of rows)r.overlap=r.months-r.used
 const total=Math.floor(fte+1e-9)
 const need=sidMonths(code,p.sidTraining)
 if(!timeline.length)issues.push('暂无已核实的完整工作月')
 return {last:issues.length&&!timeline.length?'':monthLabel(last),rows,timeline,total,fte,need,issues,gap:need==null?null:Math.max(0,need-total)}
}
export function sidMonths(code,training){
 const licensed=['341111','341112'].includes(code)
 return training==='yes'?(licensed?48:36):training==='no'?(licensed?72:60):null
}
