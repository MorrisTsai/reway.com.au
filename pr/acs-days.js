// Local calendar-day arithmetic. Never invent a day from a month-only record.
const length=86400000
const format=n=>new Date(n*length).toISOString().slice(0,10)
export function dayIndex(value){
 if(typeof value!=='string'||value.length!==10||!/^(19|20)\d\d-\d\d-\d\d$/.test(value))return null
 const day=Date.parse(value)/length
 return Number.isInteger(day)&&format(day)===value?day:null
}
export function completionDate(study){
 const values=new Set()
 for(const [,d] of study.matchAll(/(?:completion date|date of completion|completed on|course completed|毕业日期|畢業日期|完成日期)[ \t]*[:：]?[ \t]*(\d{4}[-./年]\d{1,2}[-./月]\d{1,2}日?|\d{1,2}[./-]\d{1,2}[./-]\d{4}|\d{1,2}[ -][a-z]{3,9}[ -]\d{4}|[a-z]{3,9} \d{1,2},? \d{4})/gi)){
  const parts=d.toLowerCase().match(/[a-z]+|\d+/g)
  const month='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ')
  const name=parts.find(s=>/^[a-z]/.test(s))
  const y=parts.find(n=>/^\d{4}$/.test(n))
  const m=name?month.indexOf(name.slice(0,3))+1:+parts[1]
  const n=parts[0]===y?parts[2]:name===parts[0]?parts[1]:parts[0]
  if(!name&&parts[0]!==y&&+parts[0]<=12&&parts[0]!==parts[1])return ''
  const iso=y+'-'+String(m).padStart(2,'0')+'-'+String(n).padStart(2,'0')
  if(dayIndex(iso)===null)return ''
  values.add(iso)
 }
 return values.size===1?[...values][0]:''
}
// Only accept a complete date. A short numeric day/month can be ambiguous.
export function evidenceDate(value){
 const month='(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)'
 if(!/^(?:\d{4}([./-])\d{1,2}\1\d{1,2}|\d{4}年\d{1,2}月\d{1,2}日?|\d{1,2}([./-])\d{1,2}\2\d{4})$/.test(value)&&
    !new RegExp('^(?:\\d{1,2}[ -]'+month+'[ -]\\d{4}|'+month+' \\d{1,2},? \\d{4})$','i').test(value))return ''
 return completionDate('Completion date: '+value)
}
export function checkWindow(from,to,years){
 const a=dayIndex(from),b=dayIndex(to)
 if(a===null||b===null)return 'missing'
 if(b<a)return 'future'
 const last=(Number(from.slice(0,4))+years)+from.slice(4)
 if(last===to||dayIndex(last)===null&&to===last.slice(0,8)+'28')return 'boundary'
 return to>last?'expired':'within'
}
// Intersect complete dates with the period after completion, merge overlaps,
// then find the first calendar day reaching 365 distinct eligible days.
function combine(ranges){
 let total=0,through=-Infinity,met=''
 for(const [a,b] of ranges.sort(([a],[b])=>a-b)){
  const start=Math.max(a,through+1)
  if(b<start)continue
  if(!met&&total+b-start+1>=365)met=format(start+364-total)
  total+=b-start+1
  through=b
 }
 return {total,met}
}
export function postStudyDays(entries,completion,asOf,submitted){
 const degree=dayIndex(completion)
 const [y,m]=asOf.split('-').map(Number)
 const cut=Date.UTC(y,m,0)/length
 const submit=dayIndex(submitted)
 const last=submit===null?cut:Math.min(cut,submit-1)
 const ranges=[],confirmed=[],rows=[]
 for(const [i,j] of entries.entries()){
  const start=dayIndex(j.startDay),end=j.current&&j.ongoingConfirmed?last:dayIndex(j.endDay)
  let reason='',days=null
  if(degree===null)reason='缺明确课程完成日'
  else if(degree>=last)reason='完成日后没有可核对日期'
  else if(start===null||end===null||j.ambiguousDay)reason='需核对日级起止日期'
  else if(start>end)reason='日期倒置'
  else if(j.dayIssues?.length)reason=j.dayIssues.join('、')
  else{
   const a=Math.max(degree+1,start),b=Math.min(end,last)
   days=0
   for(const range of netPeriods(j,a,b)){
    days+=range[1]-range[0]+1
    ranges.push(range)
    if(j.dayVerified)confirmed.push(range)
   }
  }
  rows.push({i:i+1,days,reason})
 }
 return {completion,until:format(last),rows,estimate:combine(ranges),verified:combine(confirmed),missing:rows.filter(r=>r.reason).length}
}

// Work from inclusive calendar dates. Only adjoining coverage can complete
// an anniversary month. Never pool disconnected fragments as 30-day months.
const monthStart=s=>dayIndex((s||'')+'-01')
function monthEnd(s){
 if(monthStart(s)===null)return null
 const [y,m]=s.split('-').map(Number)
 return Date.UTC(y,m,0)/length
}
export function absences(text,start,end,issues){
 const blocks=[]
 for(const line of String(text||'').split(/\r?\n/)){
  if(!line.trim())continue
  const match=line.trim().match(/^(\d{4}-\d\d-\d\d)(?:\s*(?:至|到|to|–|—|~|\.\.|,|，| - )\s*(\d{4}-\d\d-\d\d))?$/i)
  const a=dayIndex(match?.[1]),b=dayIndex(match?.[2]||match?.[1])
  if(a===null||b===null||b<a||a<start||b>end){issues.push('排除日期无效或超出任职区间，请逐行核对');return []}
  blocks.push({from:a,to:b,index:blocks.length+1})
 }
 return mergedService(blocks.sort((a,b)=>a.from-b.from),-Infinity,[]).blocks
}
// Dates are inclusive. Validate against the job before clipping to the
// submission, qualification and lookback windows. Merge within one job only.
export function employmentAbsences(job,closed,text){
 if(!text?.trim())return null
 const start=dayIndex(job.startDay)
 const end=job.current?monthEnd(closed):dayIndex(job.endDay)
 const issues=[]
 if(start===null||end===null||job.ambiguousDay||start>end)
  return {issues:['扣除休假需要准确的任职起止日期'],blocks:[],days:0}
 if(text.includes('待核 · 第 '))return {issues:['休假日期或薪资性质待核，请修正工作记录中的待核行'],blocks:[],days:0}
 const intervals=absences(text,start,end,issues)
 const blocks=intervals.map(({from,to})=>({from,to,days:dayIndex(to)-dayIndex(from)+1}))
 const days=blocks.reduce((n,b)=>n+b.days,0)
 if(days===end-start+1)issues.push('扣除休假后无可计入期间')
 return {issues,blocks,days}
}
export function netPeriods(job,start,end){
 const ranges=[]
 let cursor=start
 for(const b of job.acsBreaks?.blocks||job.vetBreaks?.blocks||job.tradeBreaks?.blocks||[]){
  const first=dayIndex(b.from),last=dayIndex(b.to)
  if(first>end)break
  if(first>cursor)ranges.push([cursor,first-1])
  cursor=Math.max(cursor,last+1)
 }
 if(cursor<=end)ranges.push([cursor,end])
 return ranges
}
function intervalMonths(start,end){
 const a=new Date(start*length),b=new Date((end+1)*length)
 return (b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth()-Number(b.getUTCDate()<a.getUTCDate())
}
export function mergedService(ranges,from,targets=[24,48,60,72]){
 const blocks=[]
 for(const row of ranges){
  if(row.to<from)continue
  const a=Math.max(from,row.from),last=blocks.at(-1)
  if(!last||last.to+1<a)blocks.push({from:a,to:row.to,entries:[row.index]})
  else{last.to=Math.max(row.to,last.to);if(!last.entries.includes(row.index))last.entries.push(row.index)}
 }
 let months=0,days=0
 const milestones={}
 for(const block of blocks){
  const n=intervalMonths(block.from,block.to)
  for(const need of targets){
   if(months>=need||months+n<need)continue
   const a=new Date(block.from*length)
   const due=Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+need-months,1)/length
   const next=Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+need-months+1,1)/length
   milestones[need]=format(Math.min(next,due+a.getUTCDate()-1)-1)
  }
  months+=n
  days+=block.to-block.from+1
  block.months=n
  block.from=format(block.from)
  block.to=format(block.to)
 }
 return {months,days,blocks,milestones}
}
export function acsService(entries,asOf,submitted){
 const closed=monthEnd(asOf)
 const anchor=dayIndex(submitted)??(closed+1)
 const limit=Math.min(closed,anchor-1)
 const d=new Date(anchor*length)
 // 29 February without a corresponding day starts at 1 March.
 const from=Date.UTC(d.getUTCFullYear()-10,d.getUTCMonth(),d.getUTCDate())/length
 const rows=[]
 for(const [i,j] of entries.entries()){
  if(j.dayIssues?.length||j.ambiguousDay||j.current&&!j.ongoingConfirmed)continue
  const a=j.startDay?dayIndex(j.startDay):monthStart(j.start)
  const b=j.current?limit:j.endDay?dayIndex(j.endDay):monthEnd(j.end)
  if(a===null||b===null||b<a||a>limit||!j.current&&b>closed&&anchor>closed+1)continue
  for(const [from,to] of netPeriods(j,a,Math.min(b,limit))){
   rows.push({index:i+1,from,to,checked:j.dayVerified,approximate:!j.startDay||!j.current&&!j.endDay,current:!!j.current&&to===limit,ended:!j.current&&to===b&&b<=limit&&!!j.endDay})
  }
 }
 rows.sort((a,b)=>a.from-b.from||a.to-b.to||a.index-b.index)
 const checked=rows.filter(r=>r.checked)
 const latest=rows.reduce((a,b)=>!a||b.to>a.to||b.to===a.to&&b.current?b:a,null)
 const recent=!latest?'missing':checkWindow(format(latest.to),format(anchor),2)
 const exactEnd=latest?.ended&&!rows.some(r=>!r.ended&&r.to===latest.to)?format(latest.to):''
 const complete=!!rows.length&&rows.length===checked.length
 return {anchor:format(anchor),projected:anchor>closed+1,until:format(limit),from:format(from),complete,approximate:rows.some(r=>r.approximate),
  total:mergedService(rows,-Infinity),ten:mergedService(rows,from),checked:mergedService(checked,-Infinity),checkedTen:mergedService(checked,from),
  recent,exactEnd,active:!!latest?.current&&anchor<=closed+1,
  rows:rows.map(v=>({...v,from:format(v.from),to:format(v.to)}))}
}


export function skillService(service,offsets,path,completion){
 if(!service.complete||service.approximate||path==='general'&&dayIndex(completion)===null)return null
 const choices=[]
 for(const item of offsets){
  const {experience}=item
  if(!item.date||!experience)continue
  const date=path==='general'&&completion>experience?completion:experience
  if(date>service.until||date.slice(0,7)!==item.date)continue
  choices.push({label:item.label,experience,date})
 }
 if(!choices.length)return null
 choices.sort((a,b)=>a.date.localeCompare(b.date))
 const first=choices[0]
 const ranges=service.rows.map(row=>({...row,from:dayIndex(row.from),to:dayIndex(row.to)}))
 return {choices,first,after:mergedService(ranges,dayIndex(first.date)+1)}
}
