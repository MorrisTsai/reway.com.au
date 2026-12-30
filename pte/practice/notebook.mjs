// Rules behind the member's own notebook (plan, week, words, goals). No page or storage access, so they can be tested.
export const dayKey=time=>new Date(time).toLocaleDateString('sv-SE')
const noon=key=>new Date(key+'T12:00:00')
export const addDays=(key,n)=>{const d=noon(key);d.setDate(d.getDate()+n);return dayKey(d)}
export const daysBetween=(from,to)=>Math.round((noon(to)-noon(from))/86400000)
export const weekday=key=>'日一二三四五六'[noon(key).getDay()]
// A plan item: {type,n,from,start,end}. end '' repeats every day.
export const planOn=(items,date)=>(items||[]).filter(p=>p.start<=date&&(!p.end||date<=p.end))
// Different questions answered that day count, and each fills only one item of its type.
export function planProgress(items,date,history){
 const left={}
 for(const h of history)if(!h.skipped&&dayKey(h.time)===date)(left[h.type]??=new Set()).add(h.id)
 const pool=Object.fromEntries(Object.entries(left).map(([k,v])=>[k,v.size]))
 return planOn(items,date).map(p=>{const done=Math.min(p.n,pool[p.type]||0);pool[p.type]=(pool[p.type]||0)-done;return {...p,done}})
}
export const monday=key=>addDays(key,-((noon(key).getDay()+6)%7))
// Answers per skill for the seven days from start.
export function weekTable(history,start,sectionOf){
 const days=Array.from({length:7},(_,i)=>addDays(start,i)),rows=[0,1,2,3].map(()=>Array(7).fill(0)),ids=new Set()
 let seconds=0
 for(const h of history){
  const i=days.indexOf(dayKey(h.time)),s=sectionOf(h.type)
  if(i<0||s==null)continue
  rows[s][i]++;ids.add(h.id);seconds+=h.elapsed||0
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
export const validScore=v=>v===''||Number.isInteger(+v)&&+v>=10&&+v<=90
export const latestScore=scores=>[...(scores||[])].filter(s=>s.marks.some(m=>m!=='')).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)
