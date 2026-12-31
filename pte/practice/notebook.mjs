import {practiceId} from './practice-identity.mjs?v=1'
// Rules behind the member's own notebook (plan, week, words, goals). No page or storage access, so they can be tested.
export const dayKey=time=>new Date(time).toLocaleDateString('sv-SE')
const noon=key=>new Date(key+'T12:00:00')
export const addDays=(key,n)=>{const d=noon(key);d.setDate(d.getDate()+n);return dayKey(d)}
export const daysBetween=(from,to)=>Math.round((noon(to)-noon(from))/86400000)
export const weekday=key=>'日一二三四五六'[noon(key).getDay()]
// A plan item: {type,n,from,start,end}. end '' repeats every day.
export const planOn=(items,date)=>(items||[]).filter(p=>p.start<=date&&(!p.end||date<=p.end))
// A complete submission is practice even when grading is still offline.
// This tracks work done, never a score or a skill credit.
export const submittedPractice=h=>!!h.id&&!h.skipped&&!h.error&&!h.rehearsal&&!h.textOnly&&!h.focused
// Each distinct question fills one slot. Reserve explicitly selected plan
// slots first, then allocate unassigned practice as in earlier versions.
export function planProgress(items,date,history){
 const rows=planOn(items,date).map(p=>({...p,done:0}))
 const byId=new Map(rows.map(p=>[p.id,p])),left=new Map(),used=new Set()
 for(const h of history){
  const id=practiceId(h.id)
  if(!submittedPractice(h)||used.has(id)||dayKey(h.time)!==date)continue
  const row=h.planId!=null&&byId.get(h.planId)
  if(row&&row.type===h.type&&row.done<row.n){
   row.done++;used.add(id);left.delete(id)
  }else left.set(id,h.type)
 }
 const remaining=new Map()
 for(const type of left.values())remaining.set(type,(remaining.get(type)||0)+1)
 for(const p of rows){
  const n=remaining.get(p.type)||0,take=Math.min(p.n-p.done,n)
  p.done+=take;remaining.set(p.type,n-take)
 }
 return rows
}
export const monday=key=>addDays(key,-((noon(key).getDay()+6)%7))
// Answers per skill for the seven days from start.
export function weekTable(history,start,sectionOf){
 const days=Array.from({length:7},(_,i)=>addDays(start,i)),rows=[0,1,2,3].map(()=>Array(7).fill(0)),ids=new Set()
 let seconds=0
 for(const h of history){
  const i=days.indexOf(dayKey(h.time)),s=sectionOf(h.type)
  if(i<0||s==null)continue
  rows[s][i]++;ids.add(practiceId(h.id));seconds+=h.elapsed||0
 }
 return {days,rows,total:rows.flat().reduce((a,b)=>a+b,0),different:ids.size,minutes:Math.round(seconds/60)}
}
const tokens=s=>s.toLowerCase().replace(/’/g,"'").match(/[a-z]+(?:['-][a-z]+)*/g)||[]
// Words of five letters or more that appear in at least two sentences, most frequent first.
export function commonWords(sentences,limit=500){
 const n=new Map()
 for(const s of sentences)for(const w of new Set(tokens(s)))if(w.length>4)n.set(w,(n.get(w)||0)+1)
 return [...n].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,limit).map(([word,count])=>({word,count}))
}
export const exampleFor=(word,sentences)=>{const w=word.toLowerCase();return sentences.find(s=>w.includes(' ')?s.toLowerCase().includes(w):tokens(s).includes(w))||''}
export const sameWord=(a,b)=>{const f=s=>s.trim().toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ');return f(a)===f(b)}
export const validScore=v=>v===''||(['number','string'].includes(typeof v)&&/^(?:[1-8]\d|90)$/.test(String(v)))
export const scoreDate=(date,today=dayKey(Date.now()))=>typeof date==='string'&&/^(19|20)\d\d-\d\d-\d\d$/.test(date)&&
 date<=today&&dayKey(noon(date))===date
const marksOf=values=>Array.from({length:5},(_,i)=>validScore(values?.[i])&&values[i]!==''?+values[i]:'')
// Never fill a missing component with a result from another sitting.
// Equal dates have no ordering after two browsers merge their records.
export function scoreOverview(scores,targets,choice='',today=dayKey(Date.now())){
 const target=marksOf(Array.isArray(targets)?targets:[])
 const rows=(Array.isArray(scores)?scores:[]).map((s,i)=>{
  const valid=scoreDate(s?.date,today)&&Array.isArray(s.marks)&&s.marks.length===5&&Array.from(s.marks).every(validScore)
  const marks=marksOf(Array.isArray(s?.marks)?s.marks:[])
  const date=typeof s?.date==='string'?s.date:''
  return {date,i,valid,marks,note:typeof s?.note==='string'?s.note:'',key:date+'/'+marks.join('/')}
 }).sort((a,b)=>b.date.localeCompare(a.date))
 const usable=rows.filter(s=>s.valid&&s.marks.some(m=>m!==''))
 const candidates=[...new Map(usable.filter(s=>s.date===usable[0].date).map(s=>[s.key,s])).values()]
 const last=candidates.length===1?candidates[0]:candidates.find(s=>s.key===choice)
 const gap=target.map((n,i)=>last&&n!==''&&last.marks[i]!==''?n-last.marks[i]:null)
 const skills=gap.slice(1),largest=Math.max(0,...skills)
 const priorities=skills.flatMap((n,i)=>largest&&n===largest?[i]:[])
 return {target,rows,candidates,last,gap,priorities}
}
export function latestScore(scores){
 const {last}=scoreOverview(scores)
 return last?scores[last.i]:undefined
}
