import {compare,dictationSource} from './model.mjs?v=30'
import {dictationCues} from './dictation-advice.mjs?v=4'

// Classify only the visible sentence on the question card. No learner
// text, answer requests or changes to the marks of any attempt. A feature
// qualifies only when a simulated variation produces that exact cue.
const endings=new Set(('students skills years assignments scientists books results ways projects materials forms problems programs levels plays experiments parts applications members subjects interests jobs tutorials needs allowed expected supported designed').split(' '))
const cache=new WeakMap()
export function dictationTarget(q,target){
 if(q.type!=='WFD'||typeof q.title!=='string'||!q.title.trim()||q.title.length>600||/\[|\]|\{\}/.test(q.title))return false
 let item=cache.get(q)
 if(!item||item.title!==q.title||item.id!==q.id){
  const text=dictationSource(q).title
  const empty=compare(text,'')
  item={title:q.title,id:q.id,text,empty,words:empty.marks.map(m=>m[1]),tested:new Map()}
  cache.set(q,item)
 }
 if(item.tested.has(target))return item.tested.get(target)
 const {text,words,empty}=item
 const lower=words.map(w=>w.toLowerCase())
 const probe=answer=>dictationCues({type:'WFD',...(answer===null?empty:compare(text,answer))}).some(c=>c.key===target)
 let found=false
 switch(target){
  case 'article':case 'preposition':found=probe(null);break
  case 'capital':found=probe(text.toLowerCase());break
  case 'repeat':{
   const unique=words.filter((w,i)=>lower.indexOf(lower[i])===i)
   found=unique.length<words.length&&probe(unique.join(' '))
   break
  }
  case 'apostrophe':
   found=words.some(w=>w.includes("'"))&&probe(words.join(' ').replaceAll("'",''))
   break
  case 'compound':{
   const joined=words.join(' ')
   const varied=joined.replaceAll('-',' ').replace(/\b(every) (day)\b/gi,'$1$2').replace(/\b(may) (be)\b/gi,'$1$2')
   found=varied!==joined&&probe(varied)
   break
  }
  case 'ending':
   found=lower.some(w=>endings.has(w))&&probe(words.map((w,i)=>endings.has(lower[i])?w.replace(/(?:ed|s)$/i,''):w).join(' '))
   break
 }
 item.tested.set(target,found)
 return found
}
