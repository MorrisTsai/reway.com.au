import {tradeLeaveDraft} from './employment-leave.js'
import {dayIndex,netPeriods,employmentAbsences} from './acs-days.js'
const day=86400000
const iso=d=>new Date(d*day).toISOString().slice(0,10)
const first=m=>Date.UTC(Math.floor(m/12),m%12,1)/day
const month=d=>{const dt=new Date(d*day);return 12*dt.getUTCFullYear()+dt.getUTCMonth()}

// The applicant may supply exact boundaries that contain no whole civil month.
// Keep those boundaries independent of the monthly visa-points ledger.
export function tradeRange(j,config,asMonth){
 const cap=first(asMonth(config.tradeClosed)+1)
 const cutoff=dayIndex(config.tradeSubmit)??cap
 const start=dayIndex(j.startDay),end=dayIndex(j.endDay)
 const exact=start!==null&&(j.current||end!==null)
 if(!exact)return null
 const stop=j.current?Math.min(cap,cutoff):end+1
 const until=Math.min(stop,cap,cutoff)
 const error=asMonth(config.tradeClosed)===null||config.tradeSubmit&&dayIndex(config.tradeSubmit)===null?'截止月或递交日期无效':stop<=start||until<=start?'日期倒置或不在核算期内':stop>cap&&!config.capEnd?'任职晚于所选截止月':''
 return {start,until,error}
}

// Calculate anniversary periods (including a partial final period) from its original start date,
// weighting the selected jobs by their actual covered days within that month.
function allocate(entries,ranges,recent,need){
 const blocks=[],events=new Map()
 const edge=(at,i,v)=>{
  if(!events.has(at))events.set(at,new Map())
  events.get(at).set(i,v)
 }
 for(const r of ranges){
  const fraction=recent?r.recent:r.rate
  if(!fraction)continue
  const a=recent?Math.max(r.start,r.window):r.start
  if(a>=r.end)continue
  edge(a,r.i,{...r,fraction});edge(r.end,r.i,null)
 }
 const active=new Map(),points=[...events.keys()].sort((a,b)=>a-b)
 for(let n=0;n+1<points.length;n++){
  const start=points[n],end=points[n+1]
  for(const [i,r] of events.get(start))if(r)active.set(i,r);else active.delete(i)
  if(!active.size)continue
  let best=null
  for(const r of active.values())if(!best||r.fraction>best.fraction||r.fraction===best.fraction&&r.nominated&&!best.nominated)best=r
  const job=best.i+1
  const prev=blocks.at(-1)
  const sources=[...active.keys()].map(i=>i+1).sort((a,b)=>a-b)
  if(prev&&prev.end===start&&prev.job===job&&prev.sources.join()===sources.join())prev.end=end
  else blocks.push({start,end,job,sources,fraction:best.fraction})
 }
 let amount=0,complete=0,met='',days=0,rest=0
 const spans=[],calendar=[]
 for(let i=0;i<blocks.length;){
  const a=blocks[i].start
  let end=blocks[i].end,j=i+1
  while(j<blocks.length&&blocks[j].start===end)end=blocks[j++].end
  const origin=month(a),offset=a-first(origin)
  let left=a,k=i,whole=0,partialDays=0
  for(let m=origin+1;left<end;m++){
   const anniversary=Math.min(first(m)+offset,first(m+1))
   const right=Math.min(anniversary,end),denominator=anniversary-left
   const jobs=[]
   let weighted=0
   while(k<j&&blocks[k].start<right){
    const v=blocks[k]
    const start=Math.max(left,v.start),used=Math.min(right,v.end)-start
    const remaining=(need-amount)*denominator-weighted
    if(!met&&need&&remaining<=used*v.fraction+1e-8*denominator){
     const count=Math.max(1,Math.ceil((remaining-1e-8*denominator)/v.fraction))
     met=iso(start+Math.min(count,used)-1)
    }
    weighted+=used*v.fraction
    jobs.push({job:v.job,days:used,fraction:v.fraction})
    if(v.end>right)break
    k++
   }
   const fraction=weighted/denominator
   amount+=fraction
   const partial=right<anniversary
   if(partial)partialDays=right-left
   else{whole++;complete+=fraction}
   calendar.push({from:iso(left),to:iso(right-1),jobs,fraction,partial,denominator})
   left=right
  }
  spans.push({from:iso(a),to:iso(end-1),whole,partialDays})
  days+=end-a;rest+=partialDays;i=j
 }
 const months=Math.floor(amount+1e-8),wholeOnly=Math.floor(complete+1e-8)
 const dependsOnPartial=!!need&&months>=need&&wholeOnly<need
 const rows=blocks.map(b=>({from:iso(b.start),to:iso(b.end-1),job:b.job,sources:b.sources,fraction:b.fraction,role:entries[b.job-1].osRole||''}))
 return {rows,calendar,spans,days,rest,amount,months,wholeOnly,dependsOnPartial,met}
}
export function datedTrade(result,entries,config,asMonth){
 if(!entries.some(j=>j.tradeRange))return
 const msa=!!config.msa,close=first(asMonth(config.tradeClosed)+1)
 const cutoff=dayIndex(config.tradeSubmit)??close
 const until=Math.min(cutoff,close)
 const dt=new Date(cutoff*day)
 const ago=years=>Date.UTC(dt.getUTCFullYear()-years,dt.getUTCMonth(),dt.getUTCDate())/day
 const window=ago(3)
 const ranges=[],counts={}
 for(const [i,j] of entries.entries()){
  const range=j.tradeRange
  if(range?!j.tradeReady:!j.verified)continue
  const start=range?range.start:first(asMonth(j.start))
  const end=range?range.until:Math.min(first(j.current?asMonth(config.asOf)+1:asMonth(j.end)+1),first(asMonth(config.asOf)+1))
  const nominated=msa||j.osRole==='nominated'
  const rate=Math.min(1,+j.hours/(msa?j.msa.basis:j.osBase))
  const recent=nominated?(msa?Math.min(1,+j.hours/38):rate):0
  const limit=range?window:first(month(window)+(window===first(month(window))?0:1))
  const insert=(a,b)=>{
   if(a>=b)return
   for(const [from,to] of netPeriods(j,a,b-1))ranges.push({i,start:from,end:to+1,nominated,rate,recent,window:limit})
  }
  if(!msa){insert(start,end);continue}
  const key=j.msa.type.endsWith('Employee')?'employee':j.msa.type
  for(const row of j.msa.rows){
   if(!row.eligible)continue
   const before=ranges.length
   if(row.key==='period')insert(start,end)
   else insert(Math.max(start,first(+row.key*12)),Math.min(end,first((+row.key+1)*12)))
   if(ranges.length>before)counts[key]=Math.min(counts[key]??Infinity,row.count)
  }
 }
 const need=msa?36:result.route.need
 const total=allocate(entries,ranges,false,need),recent=allocate(entries,ranges,true,12)
 const after=config.qualification&&asMonth(config.qualification)!==null?first(asMonth(config.qualification)+1):null
 const since=cut=>allocate(entries,ranges.filter(r=>r.end>cut).map(r=>({...r,start:Math.max(r.start,cut)})),false,null).months
 const periods={ten:since(ago(10)),recent:since(ago(5)),post:after===null?null:since(after),work:after===null?null:since(Math.max(after,ago(5)))}
 result.daily={periods,from:iso(window),until:iso(until-1),total,recent,mixed:ranges.some(r=>!entries[r.i].tradeRange)}
 result.overlap=total.rows.some(r=>r.sources.length>1)
 result.total=total.months;result.currency=recent.months
 if(msa){
  result.counts=counts
  result.gaps=[]
  if(result.total<36)result.gaps.push('累计尚差 '+(36-result.total)+' 个月')
  if(result.currency<12)result.gaps.push('近三年尚差 '+(12-result.currency)+' 个月')
 }else{
  result.gap=need===null?null:Math.max(0,need-result.total)
  result.recentGap=Math.max(0,12-result.currency)
 }
}

export function tradeDaysView(box,daily,{make,section}){
 if(!daily)return
 make(box,'small','近期窗口 '+daily.from+' 起，计至 '+daily.until+'。每段连续工作从起日逐月试算，月内按实际覆盖天数加权。重叠日期仅取较高比例。不足月天数除以该段对应整月天数，再按工时折算。间隔日不计入。')
 if(daily.mixed)make(box,'small','仅有月份的记录只按完整自然月参与本次试算。')
 for(const [name,s] of [['累计',daily.total],['近期',daily.recent]]){
  make(box,'p',name+' · '+s.days+' 天覆盖 · '+s.months+' 个完整全职等值月'+(s.rest?' · '+s.rest+' 天不足整月已折算 · 仅算整段完整月为 '+s.wholeOnly+' 个月':'')+(s.met?' · 年资达到日试算 '+s.met:''))
  if(s.dependsOnPartial)make(box,'p',name+'年资计入不足月天数后才达到门槛，须请评估机构确认折算。','warn')
  if(!s.days)continue
  const ledger=section(box,name+' · 查看期间、重叠及折算明细')
  for(const b of s.spans)make(ledger,'strong',b.from+' 至 '+b.to+' · 连续 '+b.whole+' 个月，余 '+b.partialDays+' 天')
  for(const v of s.rows)make(ledger,'p',v.from+' 至 '+v.to+' · 第 '+v.job+' 段'+(v.role==='nominated'?' 提名':v.role==='related'?' 直接相关':'')+' × '+v.fraction.toFixed(4)+(v.sources.length>1?' · 重叠经历 '+v.sources.join('、'):''))
  for(const m of s.calendar)make(ledger,'small',m.from+' 至 '+m.to+(m.partial?' · 不足月，按 '+m.denominator+' 天折算':'')+' · '+m.jobs.map(j=>'第 '+j.job+' 段 '+j.days+' 天').join('、')+' · '+m.fraction.toFixed(4)+' 个月')
 }
 make(box,'small','仅供初筛，具体折算及并行兼职由评估机构认定。年资达到日不直接作为签证加分起点。')
}


// Submission preview only. Reuse the service allocator without supplying
// dummy confirmations, payment documents, a visa choice or an application.
export function msaScenario(entries,asOf,asMonth){
 const closed=asMonth(asOf),until=first(closed+1),window=first(closed+1-36)
 const ranges=[],pending=[],included=[]
 let unknownBasis=false
 for(const [i,j] of entries.entries()){
  if(j.related!=='direct'||j.negative)continue
  const hold=issue=>pending.push({job:i+1,issue})
  if(j.invalid||j.detached||j.ambiguousDay||j.conflict){hold('日期、职责归属或工时有冲突');continue}
  if(j.paid!=='yes'||!(+j.hours>0&&+j.hours<=168)){hold(j.paid==='no'?'无薪期间不计入':'待核带薪情况及每周工时');continue}
  if(j.current){hold('待确认仍在职及实际截止日期');continue}
  const a=asMonth(j.start),b=asMonth(j.end)
  if(!!j.startDay!==!!j.endDay){hold('起止日期精度不一致，请补齐日期');continue}
  const exact=tradeRange(j,{tradeClosed:asOf},asMonth)
  if(exact?.error||!exact&&(a===null||b===null||b<a||b>closed)){
   hold(exact?.error||'起止月份无效或超过截止月');continue
  }
  const start=exact?exact.start:first(a),end=exact?exact.until:first(b+1)
  const tradeBreaks=employmentAbsences(j,asOf,tradeLeaveDraft(j))
  if(tradeBreaks?.issues.length){hold(tradeBreaks.issues.join('、'));continue}
  // Only the recent-work rule explicitly specifies 38 hours. For the
  // cumulative estimate use the Australian form default only within AU.
  const recent=Math.min(1,Number(j.hours)/38)
  if(j.region!=='au'){
   unknownBasis=true
   hold(j.region==='off'?'海外全职基准待核，仅试算近期':'工作地区与当地全职基准待核，仅试算近期')
  }
  for(const [from,to] of netPeriods({tradeBreaks},start,end-1)){
   ranges.push({i,start:from,end:to+1,nominated:true,rate:j.region==='au'?recent:0,recent,window})
  }
  included.push(i+1)
 }
 const summarize=(recent,need)=>{
  const {months,rows,dependsOnPartial}=allocate(entries,ranges,recent,need)
  return {months,need,missing:Math.max(0,need-months),dependsOnPartial,rows}
 }
 return {included,pending,from:iso(window),until:iso(until-1),
  total:included.length&&!unknownBasis?summarize(false,36):null,
  recent:included.length?summarize(true,12):null}
}
