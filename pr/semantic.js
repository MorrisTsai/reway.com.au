export const prEndpoint=path=>['www.reway.com.au','reway.com.au'].includes(globalThis.location?.hostname)?'https://migration-law-reading-room.fluffybrowndiscord.chatgpt.site'+path:path
import {documentBreak} from './course-ledger.js'
import {submittedRank,submittedEvidence} from './submitted.js'
import {prepare,analyse} from './assessment-record.js'
import {courses} from './course-ledger.js'
import {ruleVersion,evaluate} from './rules.js'
export const pack=(normal,categories)=>normal.map((t,i)=>'['+categories[i]+' #'+(i+1)+']\n'+t).join('\n').trim()
export const linesOf=text=>text.split(/\r?\n/).map(t=>t.trim()).filter(Boolean)
export function reconcile(text,data){
 const lines=linesOf(text)
 const range=/\b(\d{4}-\d\d-\d\d)\s*(?:–|—|to|至|-)\s*(\d{4}-\d\d-\d\d)\b/i
 const blocks=[],jobs=new Map(),review=new Set(data.review)
 let part='',block
 for(const [idx,t] of lines.entries()){
  const id=idx+1,tag=t.match(/^\[(\w+) #\d+\]$/)
  if(tag){part=tag[1];block=null;continue}
  if(part!=='duties')continue
  const period=t.match(range)
  if(period&&!/leave|absence|休假|停薪/i.test(t)){
   const title=/^period of employment/i.test(t)?lines[idx-1]?.replace(/^position\s+/i,''):t.slice(0,period.index).trim()
   if(!title||title.length>100){block=null;continue}
   const key=period[1]+' '+period[2]+' '+title.toLowerCase()
   if(!jobs.has(key))jobs.set(key,{title:[],period:[],hours:[],duties:[],adjustments:[]})
   block=jobs.get(key)
   block.period.push(id);block.title.push(/^period of employment/i.test(t)?id-1:id)
  }
  blocks[id]=block
 }
 const linked=data.jobs.flatMap(j=>j.period).some(id=>blocks[id])
 if(!jobs.size||!linked)return data
 const backup=[]
 for(const j of data.jobs){
  if(!j.period.some(id=>blocks[id])){backup.push(j);continue}
  for(const k of ['hours','duties','adjustments'])for(const id of j[k]){
   if(blocks[id])blocks[id][k].push(id)
   else if(k==='adjustments')review.add(id)
  }
 }
 for(const [i,t] of lines.entries()){
  const j=blocks[i+1]
  if(/corrected paid hours|correction of paid hours|payroll amendment/i.test(t))review.add(i+1)
  if(!j)continue
  if(/\d+\s*(?:hours?|hrs?)\s*(?:per|a|\/)\s*week/i.test(t))j.hours.push(i+1)
  if(/unpaid leave/i.test(t))j.adjustments.push(i+1)
 }
 for(const j of jobs.values()){
  for(const k of Object.keys(j))j[k]=[...new Set(j[k])].sort((a,b)=>a-b)
  const hours=j.hours.map(id=>lines[id-1].match(/(\d+)\s*(?:hours?|hrs?)\s*(?:per|a|\/)\s*week/i)?.[1]).filter(Boolean)
  if(new Set(hours).size>1)for(const id of j.hours)review.add(id)
 }
 return {...data,jobs:[...jobs.values(),...backup],review:[...review].sort((a,b)=>a-b)}
}
export function collect(text,data,none=false){
 const lines=linesOf(text)
 const select=ids=>[...new Set(ids)].sort((a,b)=>a-b).map(i=>lines[i-1]).filter(Boolean).join('\n')
 const docs=[],scope=new Map()
 for(const [i,t] of lines.entries()){
  const tag=t.match(/^\[(study|background|duties|proof) #\d+\]$/)
  if(tag)docs.push({part:tag[1],ids:[]})
  else if(docs.length){docs.at(-1).ids.push(i+1);scope.set(i+1,docs.at(-1).part)}
 }
 const studies=docs.filter(d=>d.part==='study').map(d=>select(d.ids)).filter(Boolean)
 const study=studies.length?studies.join('\n'+documentBreak+'\n'):select([...data.degrees,...data.courses])
 const work=none?[]:data.jobs.map(j=>{
  const field=k=>select(j[k].filter(i=>!scope.size||scope.get(i)==='duties')).replace(/\n/g,' ')
  const period=field('period').match(/\b\d{4}-\d\d-\d\d\s*(?:–|—|to|至|-)\s*\d{4}-\d\d-\d\d\b/i)
  const hours=field('hours')
  const weekly=[...new Set(hours.match(/\d+(?:\.\d+)?\s*(?:hours?|hrs?)\s*(?:per|a|\/)\s*week/ig)||[])]
  const heading=period?[period[0],field('title').split(period[0])[0].replace(/^position\s+/i,''),weekly.length?weekly.join(' / '):hours,/\bunpaid\b/i.test(hours)?'unpaid':/\bpaid\b/i.test(hours)?'paid':''].join(' '):[...new Set(['period','title','hours'].map(field))].join(' ')
  const line=[heading,field('duties'),field('adjustments')].filter(Boolean).join('\n')
  return line
 }).filter(Boolean)
 return {study,work,fields:{study,duties:work.join('\n'+documentBreak+'\n'),visa:select(data.background),english:select(data.english),other:select(data.registration)}}
}
export function original(text,outlines,asOf,none=false){
 const docs=text.split(/^\[(study|duties|background|proof) #\d+\]$/m)
 const get=part=>docs.flatMap((t,i)=>i%2&&t===part?[docs[i+1].trim()]:[])
 return {study:get('study').join('\n'+documentBreak+'\n'),work:none?[]:get('duties'),outlines,asOf}
}
export function shortlist(ctx,snapshot,target,record){
 const {rows,search,evidence}=ctx
 const rank=sample=>submittedRank(rows,search,evidence,{...sample,targets:target?[target]:[]},snapshot.asOf)
 const raw=rank(snapshot)
 const grouped=rank({...snapshot,study:record.study,work:record.work})
 const unique=new Map()
 const add=x=>{if(x&&!unique.has(x.i)&&unique.size<30)unique.set(x.i,x)}
 add(target)
 for(let i=0;i<Math.max(raw.length,grouped.length);i++){add(grouped[i]?.row);add(raw[i]?.row)}
 const byId=new Map([...grouped,...raw].map(m=>[m.row.i,m]))
 return {ids:[...unique.keys()],results:[...unique.values()].map(row=>byId.get(row.i)||{row,hits:[]})}
}
export function creditWarnings(study){
 const warnings=[]
 for(const [i,part] of study.split(documentBreak).entries()){
  const declared=[...part.matchAll(/(?:cumulative (?:credit|credits) earned|total credits earned|总学分|總學分)\s*[:：]?\s*(\d+(?:\.\d+)?)/ig)].at(-1)
  if(!declared)continue
  const read=courses(part).rows.filter(r=>['passed','check'].includes(r.status)).reduce((sum,r)=>sum+(r.credit||0),0)
  if(Math.abs(read-Number(declared[1]))>0.001)warnings.push('成绩单 '+(i+1)+' 标明 '+declared[1]+' 学分，当前识别到 '+read+' 学分。请核对小数点、科目及成绩栏，暂不采用学分比例。')
 }
 return warnings
}
export function finalise(ctx,snapshot,short,target,analysis,fields={}){
 const map=new Map(analysis.matches.map(m=>[m.id,m]))
 const order={related:0,partial:1,unknown:2,mismatch:3}
 const sorted=short.results.map(m=>({...m,ai:map.get(m.row.i)})).filter(m=>m.row===target||!m.requestedOnly&&(!m.support?.gap||m.career)&&['related','partial'].includes(m.ai?.fit)).sort((a,b)=>order[a.ai.fit]-order[b.ai.fit])
 const results=[...sorted.filter(m=>m.row===target),...sorted.filter(m=>m.row!==target).slice(0,9)]
 const previews=submittedEvidence(results.map(m=>m.row),snapshot,snapshot.asOf,new Map(results.map(m=>[m.row.i,m.support])))
 const warnings=creditWarnings(snapshot.study)
 const parsed=prepare(snapshot.study,snapshot.work.join('\n'+documentBreak+'\n'),snapshot.outlines)
 const assessments=results.map(({row})=>({id:row.i,code:row.code,branches:row.authorities.map(authority=>{
  const p={...fields,authority,study:snapshot.study,duties:snapshot.work.join('\n'+documentBreak+'\n')}
  const ledger=analyse(row,p,parsed,{asOf:snapshot.asOf,traceMonths:true})
  const checks=evaluate(row,p,ctx.evidence,ledger).find(g=>g.name===authority)
  return {authority,issues:checks?.issues||[],details:checks?.details||[],courses:ledger.education.rows.map(({program,code,title,grade,credit,status,related,ict})=>({program,code,title,grade,credit,status,related,ict})),jobs:ledger.entries.map(({start,end,hours,related,count,used,reasons})=>({start,end,hours,related,count,used,reasons}))}
 })}))
 return {results,previews,ruleVersion,assessments,warnings}
}
export function verdict(m){
 const [state,label]={related:['related','职责或课程相关'],partial:['pending','部分匹配'],unknown:['pending','待确认'],mismatch:['mismatch','不匹配']}[m.fit]
 return {state,label,reason:m.reason,holdWork:!m.work.length||m.fit==='unknown'||m.fit==='mismatch'}
}
export async function requestAI(payload,signal){
 const r=await fetch(prEndpoint('/api/pr/analyse'),{method:'POST',credentials:'omit',redirect:'error',signal,headers:{'Content-Type':'application/json','X-PR-Consent':'analyse-v1'},body:JSON.stringify(payload)})
 if(!r.ok)throw Error(r.status===429?'请求较多，请稍后重试。':'AI 未完成分析，请重试或选择本机初筛。')
 return r.json()
}
