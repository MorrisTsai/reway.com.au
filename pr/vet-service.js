import {dayIndex,mergedService,netPeriods} from './acs-days.js'

export const concurrentGuide='https://www.vetassess.com.au/resources/faqs/skilled-migration-for-professionals'
const iso=d=>new Date(d*86400000).toISOString().slice(0,10)
const start=m=>Date.UTC(Math.floor(m/12),m%12,1)/86400000
const month=d=>{const v=new Date(d*86400000);return v.getUTCFullYear()*12+v.getUTCMonth()}
const yearsBack=(day,n)=>{
 const d=new Date(day*86400000)
 return Date.UTC(d.getUTCFullYear()-n,d.getUTCMonth(),d.getUTCDate())/86400000
}
const targets=[12,24,36,48,60,72]
const span=(ranges,from)=>mergedService(ranges,from,targets)

// Only jobs that independently reach 20 hours enter this separate preview.
// Merge adjacent jobs before counting anniversaries. Do not credit either
// region twice for overlapping Australian and overseas declarations.
function pointIntervals(parts){
 const events=new Map()
 for(const [from,to,region] of parts)for(const [day,n] of [[from,1],[to+1,-1]]){
  if(!events.has(day))events.set(day,[])
  events.get(day).push([region,n])
 }
 const counts=new Map(),ranges=[]
 let previous
 for(const day of [...events.keys()].sort((a,b)=>a-b)){
  if(counts.size)ranges.push({index:ranges.length,from:previous,to:day-1,region:counts.size===1?counts.keys().next().value:''})
  for(const [region,n] of events.get(day)){
   const count=(counts.get(region)||0)+n
   if(count)counts.set(region,count)
   else counts.delete(region)
  }
  previous=day
 }
 return ranges
}
function pointService(ranges,from){
 const total=span(ranges,from)
 const domestic=span(ranges.filter(v=>v.region==='au'),from).months
 const overseas=span(ranges.filter(v=>v.region==='off'),from).months
 return {eligible:total.months,domestic,overseas,days:total.days}
}
// Only a user-confirmed distinct position can add sub-threshold hours.
// Sweep endpoints instead of summing all jobs that touch the same month.
export function vetCoverage(entries,config,last,asMonth){
 const cutoff=dayIndex(config.vetSubmission)??start(last+1)
 const max=start(asMonth(config.vetClosed)+1)-1
 const until=Math.min(max,cutoff-1)
 const events=new Map()
 const event=(day,index,job)=>{
  if(!events.has(day))events.set(day,[])
  events.get(day).push([index,job])
 }
 const pending=[],pointParts=[]
 for(const [index,j] of entries.entries()){
  if(!j.vetReady&&!j.vetClose)continue
  const h=+j.hours
  const partial=h<20
  if(partial&&!/^[1-9]\d{0,5}$/.test(j.vetPosition||'')){pending.push(index+1);continue}
  const fromMonth=asMonth(j.start),toMonth=asMonth(j.end)
  const from=j.startDay?dayIndex(j.startDay):fromMonth===null?null:start(fromMonth)
  const to=j.current?until:j.endDay?dayIndex(j.endDay):toMonth===null?null:start(toMonth+1)-1
  if(from===null||to===null||from>to||from>until||to>max&&!config.capEnd)continue
  const exact=!!j.startDay&&(j.current||!!j.endDay)
  const end=Math.min(to,exact?until:start(last+1)-1)
  if(from>end)continue
  for(const [a,b] of netPeriods(j,from,end)){
   if(!partial)pointParts.push([a,b,j.region])
   if(!j.vetReady)continue
   event(a,index,{index,position:String(j.vetPosition||''),h,exact})
   event(b+1,index,null)
  }
 }
 const days=[...events.keys()].sort((a,b)=>a-b)
 const active=new Map(),ranges=[],combined=[],conflicts=[],short=[]
 for(const [i,d] of days.entries()){
  for(const [key,v] of events.get(d))if(v)active.set(key,v);else active.delete(key)
  if(!active.size||i===days.length-1)continue
  const end=days[i+1]-1
  const list=[...active.values()]
  const solo=list.filter(v=>v.h>=20).sort((a,b)=>Number(b.exact)-Number(a.exact))[0]
  const positions=new Map(),ambiguous=new Set()
  if(!solo?.exact)for(const v of list){
   if(v.h>=20)continue
   const old=positions.get(v.position)
   if(old&&old.h!==v.h)ambiguous.add(v.position)
   if(!old||v.exact)positions.set(v.position,v)
  }
  for(const key of ambiguous){
   conflicts.push({from:iso(d),to:iso(end),position:key})
   positions.delete(key)
  }
  const distinct=[...positions.values()]
  const precise=distinct.filter(v=>v.exact)
  const enough=group=>group.reduce((sum,v)=>sum+v.h,0)+1e-9>=20
  const used=solo?.exact?[solo]:enough(precise)?precise:solo?[solo]:distinct
  const hours=used.reduce((n,v)=>n+v.h,0)
  const jobs=used.map(v=>v.index+1).sort((a,b)=>a-b)
  const row={from:iso(d),to:iso(end),jobs,hours:+hours.toFixed(6)}
  if(hours+1e-9<20){if(used.length)short.push(row);continue}
  if(used.length>1)combined.push(row)
  ranges.push({index:ranges.length+1,from:d,to:end,jobs,exact:used.every(v=>v.exact)})
 }
 const total=span(ranges,-Infinity)
 const full=[]
 for(const b of total.blocks){
  const a=dayIndex(b.from),z=dayIndex(b.to)
  let cursor=b.entries[0]-1
  for(let m=month(a);m<=Math.min(month(z),last);m++){
   if(a>start(m)||z<start(m+1)-1)continue
   while(ranges[cursor].to<start(m))cursor++
   full.push({m,job:ranges[cursor].jobs[0]-1})
  }
 }
 const sources=[]
 if(entries.some(j=>j.vetBreaks)){
  for(const r of ranges){
   const last=sources.at(-1)
   if(last&&dayIndex(last.to)+1===r.from&&last.jobs.join()===r.jobs.join())last.to=iso(r.to)
   else sources.push({from:iso(r.from),to:iso(r.to),jobs:r.jobs})
  }
 }
 // Older month-only records still contribute to lifetime experience. They
 // cannot change a precise qualifying period inside the assessment window.
 const ten=yearsBack(cutoff,10)
 const relevant=ranges.filter(v=>v.to>=ten)
 const exact=(relevant.length?relevant:ranges).every(v=>v.exact)&&ranges.length>0
 return {ranges,pointRanges:pointIntervals(pointParts),sources,combined,short,pending,conflicts,full,total,until,cutoff,exact}
}
// The general guide permits relevant work in the first stage. Occupation
// pages also say highly relevant. Never use this scenario for a skilled date.
export function priorScenario(c,prior,tenMonth,fiveMonth,label,spans){
 const wide=c.scenario
 const {jobs}=wide
 const ten=yearsBack(c.cutoff,10),five=yearsBack(c.cutoff,5)
 if(wide.exact&&c.ranges.every(v=>v.exact||v.to<ten)){
  const early=span(wide.ranges,ten)
  const end=early.milestones[prior]
  const late=span(c.ranges,end?Math.max(five,dayIndex(end)+1):Infinity)
  return {jobs,exact:true,priorCount:Math.min(prior,early.months),first:show(early,end),count:Math.min(12,late.months),used:show(late,late.milestones[12])}
 }
 const first=wide.full.map(v=>v.m).filter(m=>m>=tenMonth).slice(0,prior)
 const recent=first.length===prior?c.full.map(v=>v.m).filter(m=>m>first.at(-1)&&m>=fiveMonth).slice(0,12):[]
 return {jobs,exact:false,priorCount:first.length,first:spans(first,label),count:recent.length,used:spans(recent,label)}
}
export function vetDayPlan(coverage,award,completed){
 if(!coverage?.exact)return null
 const {cutoff,until,ranges,total}=coverage
 const five=yearsBack(cutoff,5),ten=yearsBack(cutoff,10)
 const finish=dayIndex(completed)
 const after=finish!==null?finish+1:award===null?Infinity:start(award+1)
 // Suitability needs recent experience. The qualifying period for the
 // skilled date can start earlier, as in VETASSESS's Marketing Specialist example.
 const decade=span(ranges,ten),qualified=span(ranges,Math.max(after,ten))
 const recent=span(ranges,five),post=span(ranges,Math.max(after,five))
 const answers={total:total.months,ten:decade.months,recent:recent.months,work:award===null?'':post.months}
 const allocate=(r,qualification)=>{
  const prior=r.pre?r.need-12:0
  const before=prior?decade.milestones[prior]:''
  const group=r.pre?span(ranges,before?Math.max(five,dayIndex(before)+1):Infinity):r.kind==='recent'?recent:post
  const target=r.need-prior
  const met=group.milestones[target]
  const anchor=r.kind==='recent'?dayIndex(qualification):finish
  // Ordered and special routes retain their own recent-year and award gates.
  const period=r.kind==='post'?qualified:group
  const qualifyingEnd=met&&period.milestones[target]||''
  const date=qualifyingEnd&&anchor!==null&&anchor<=until?iso(Math.max(dayIndex(qualifyingEnd)+1,anchor)):''
  const remaining=date?span(ranges,Math.max(ten,dayIndex(date))):null
  const points=date?pointService(coverage.pointRanges||[],Math.max(ten,dayIndex(date))):null
  return {priorCount:Math.min(prior,decade.months),first:prior?show(decade,before):'',used:show(group,met),count:Math.min(target,group.months),met:met||'',
   points,qualifyingEnd,qualifying:qualifyingEnd?show(period,qualifyingEnd):'',date,after:remaining?.days??null,afterMonths:remaining?.months??null}
 }
 return {answers,allocate,from:iso(five),ten:iso(ten),until:iso(until),finish,blocks:total.blocks,older:total.blocks.some(b=>dayIndex(b.from)<ten),crossing:total.blocks.some(b=>dayIndex(b.from)<ten&&dayIndex(b.to)>=ten)}
}
function show(s,end){
 return s.blocks.filter(b=>!end||b.from<=end).map(b=>b.from+' 至 '+(end&&end<b.to?end:b.to)).join('、')
}

