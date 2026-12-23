import {dayIndex} from './acs-days.js'
export const labelMonth=n=>Math.floor(n/12)+'-'+String(n%12+1).padStart(2,'0')
const firstDay=n=>Date.UTC(Math.floor(n/12),n%12,1)/86400000
export const maxHours=(start,end)=>(firstDay(end+1)-firstDay(start))*24
export const validHours=(h,cap)=>/^\d+(?:\.\d{1,2})?$/.test(String(h))&&+h>0&&+h<=cap
export function nursingWindow(p,last,asMonth){
 const submitted=p.nurse==='local'?p.gate_ANMAC_modifiedDate:p.nurse==='other'?p.gate_ANMAC_submitted:''
 const valid=dayIndex(submitted)!==null
 const month=valid?asMonth(submitted.slice(0,7)):last+1
 // Whole months only. A later planned application never extends the CV.
 const start=month-60+(valid&&!submitted.endsWith('-01')?1:0)
 const end=Math.min(last,month-1)
 const reg=p.gate_ANMAC_generalDate
 const extra=p.nurse==='other'&&!(p.gate_ANMAC_degree==='bn'&&['UK','US','HK','IE','CA'].includes(p.gate_ANMAC_country))
 const registered=extra&&dayIndex(reg)!==null?asMonth(reg.slice(0,7))+(reg.endsWith('-01')?0:1):null
 return {submitted:valid?submitted:'',start,end,registered,regCountry:extra?p.gate_ANMAC_reg:''}
}
const iso=day=>new Date(day*86400000).toISOString().slice(0,10)
export function dayWindow(w,last){
 const due=w.submitted?dayIndex(w.submitted):firstDay(last+1)
 const date=new Date(due*86400000)
 date.setUTCFullYear(date.getUTCFullYear()-5)
 return {from:iso(date.getTime()/86400000),until:iso(Math.min(firstDay(last+1),due)-1)}
}
// Count whole anniversary months only after joining adjacent intervals.
// Never turn disjoint residual days into a fabricated 30-day month.
function duration(first,last){
 const start=new Date(first*86400000),end=new Date((last+1)*86400000)
 let m=(end.getUTCFullYear()-start.getUTCFullYear())*12+end.getUTCMonth()-start.getUTCMonth()
 const after=n=>Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+n,start.getUTCDate())/86400000
 if(after(m)>last+1)m--
 return {months:m,remaining:last+1-after(m)}
}
export function summarizeNursing(segments,bucket){
 const groups=[]
 for(const s of segments.sort((a,b)=>a.first-b.first)){
  const prev=groups.at(-1)
  if(prev&&prev.last+1===s.first){
   prev.last=s.last
   prev.rows.push(s.i)
   prev.cents+=Math.round(100*s.hours)
  }else groups.push({first:s.first,last:s.last,rows:[s.i],cents:Math.round(100*s.hours)})
 }
 bucket.hours=groups.reduce((n,g)=>n+g.cents,0)/100
 return groups.map(({first,last,cents,rows})=>{
  const span=duration(first,last)
  bucket.months+=span.months
  return {from:iso(first),through:iso(last),...span,hours:cents/100,rows}
 })
}
export function nursingSpan(j,row,window){
 const exact=!!(j.startDay||j.endDay)
 const complete=dayIndex(j.startDay)!==null&&(j.current||dayIndex(j.endDay)!==null)
 const boundaryOnly=!j.invalid&&!j.partial&&(!j.startDay||dayIndex(j.startDay)!==null&&j.startDay.endsWith('-01'))&&(!j.endDay||dayIndex(j.endDay)!==null&&new Date((dayIndex(j.endDay)+1)*86400000).getUTCDate()===1)
 if(!complete&&!boundaryOnly&&(exact||!j.adjusted))return '请补齐起止日，或核实完整月及对应的实际工时'
 if(!complete&&(row.start===null||row.end===null||row.end<row.start))return '本段起止月份无效'
 const first=complete?dayIndex(j.startDay):firstDay(row.start)
 const last=complete&&!j.current?dayIndex(j.endDay):firstDay(row.end+1)-1
 if(first>last)return '开始日晚于结束日'
 if(complete&&j.ambiguousDay)return '核实日月次序'
 Object.assign(row,{exact:complete,first,last,from:iso(first),through:iso(last)})
 if(row.through>window.until)return '超过核算截止日 '+window.until+'，请按实际时数拆分'
 if(!validHours(row.total,(last-first+1)*24))return '需核实本段实际带薪总小时（最多两位小数）'
}
export function recentPart(row,j,window){
 const first=Math.max(row.first,row.exact?dayIndex(window.from):firstDay(window.start))
 if(first>row.last){row.reasons.push('仅合计地区经历，已在五年以外');return}
 const span={first,last:row.last,i:row.i,...duration(first,row.last)}
 if(first===row.first)return {...span,hours:+row.total}
 const token=row.exact?iso(first)+' 至 '+row.through:labelMonth(window.start)+' 至 '+labelMonth(row.end)
 row.part=token
 if(j.recentRange!==token||!validHours(j.recentPaid,Math.min(+row.total,(row.last-first+1)*24))||+row.total-(+j.recentPaid)>(first-row.first)*24+1e-8){
  row.reasons.push('跨越五年边界，仅合计地区经历。请按证明核实 '+token+' 的带薪时数及区间外余额。')
  return
 }
 return {...span,hours:+j.recentPaid}
}
export function nurseSplit(d,o,i,{make,control,change}){
 const panel=make(d,'div')
 panel.dataset.nurseSplit=String(i)
 panel.hidden=true
 make(panel,'small','')
 const input=control(panel,'仅上述区间内、推荐信可核实的实际带薪小时（不可按比例估算）','number',o.recentPaid,v=>{
  o.recentRange=panel.dataset.range
  change(o,'recentPaid',v)
 })
 input.step='0.01'
 return ()=>{input.value='';o.recentPaid='';o.recentRange=''}
}
export function showNurseSplits(jobs,cfg,report){
 for(const panel of jobs.querySelectorAll('[data-nurse-split]')){
  const i=Number(panel.dataset.nurseSplit),range=report.rows[i]?.part||''
  panel.hidden=!range
  panel.dataset.range=range
  panel.querySelector('small').textContent='本段跨越五年边界 · '+range
  const o=cfg.decisions[i]
  if(o?.recentRange&&o.recentRange!==range){
   o.recentRange='';o.recentPaid='';panel.querySelector('input').value=''
  }
 }
}
