import {clean} from './search.js'
import {asMonth,monthLabel,parseJobs} from './work-ledger.js'

// Only attached titles on dated job lines affect the order. Do not give
// education, supervisors or desired positions the weight of actual roles.
const notJob=/\b(?:never|not (?:a|an|employed)|no experience|looking for|seeking|aspiring|desired|job wanted|degree|bachelor|master of|diploma|internship|coursework|trainee|student(?! counsellor)|volunteer)\b|未从事|未從事|目标职位|目標職位|求職|求职|希望成为|并非|实习生|课程名称/i
const relation=/\b(?:report(?:s|ed|ing)? to|liais(?:e|es|ed|ing) with|work(?:ed|ing)? with|support(?:s|ed|ing) |support (?:the |a |an )|assist(?:ed|ing)? (?:the |a |an )?|assistant to|managed a team of|under the supervision of)\b|向.{1,20}汇报|协助|協助|配合|向.{1,20}彙報/i
function terms(job){
 if(job.invalid||job.detached||job.ambiguousDay||job.paid==='no'||!job.title)return ''
 const title=clean(job.title)
 if(notJob.test(title))return ''
 return title.split(relation)[0].trim().replace(/([a-z0-9])(?=[\u3400-\u9fff])|([\u3400-\u9fff])(?=[a-z0-9])/g,'$1$2 ')
}
const compare=(a,b)=>Number(b.career?.ongoing||false)-Number(a.career?.ongoing||false)
 ||(b.career?.last||0)-(a.career?.last||0)
 ||(b.career?.months||0)-(a.career?.months||0)
 ||b.score-a.score||a.row.i-b.row.i
export function careerRank(matches,documents,asOf){
 const last=asMonth(asOf)
 if(last===null)throw Error('Missing reference month')
 const jobs=documents.flatMap((text,doc)=>parseJobs(text).jobs.map(j=>({
  doc:doc+1,line:j.source,text:terms(j),start:asMonth(j.start),end:j.current?last:asMonth(j.end),ongoing:j.current
 }))).filter(j=>j.text&&j.start!==null&&j.end!==null&&j.start<=j.end&&j.end<=last)
 const titles=[...new Set(matches.flatMap(m=>m.titles||[]))]
 const contains=(s,t)=>/^[a-z0-9 ]+$/.test(t)?(' '+s+' ').includes(' '+t+' '):s.includes(t)
 for(const j of jobs){
  const all=titles.filter(t=>contains(j.text,t))
  j.terms=new Set(all.filter(t=>!all.some(v=>v.length>t.length&&contains(v,t)&&!contains(j.text.replaceAll(v,' '),t))))
 }
 return matches.map(match=>{
  if(!match.titles?.length||!jobs.length)return match
  const sources=[],months=new Set()
  for(const j of jobs){
   const hit=match.titles.find(t=>j.terms.has(t))
   if(!hit)continue
   sources.push({doc:j.doc,line:j.line,hit,from:monthLabel(j.start),until:monthLabel(j.end),ongoing:j.ongoing})
   for(let m=j.start;m<=j.end;m++)months.add(m)
  }
  if(!months.size)return match
  return {...match,career:{months:months.size,last:Math.max(...months),ongoing:sources.some(j=>j.ongoing),sources}}
 }).sort(compare)
}
export function careerLabel(c){
 if(!c)return ''
 const latest=c.sources.filter(j=>c.ongoing?j.ongoing:j.until===monthLabel(c.last))[0]
 return '任职线索 · '+latest.hit+' · '+latest.from+' 至 '+(latest.ongoing?'在职（待确认）':latest.until)+' · 同职称线索合计 '+c.months+' 个完整日历月'
}
