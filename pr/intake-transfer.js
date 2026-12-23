import {osteoTitle} from './osteo-records.js'
import {lawTitle} from './law-certificates.js'
import {registrationHeader} from './board-registration.js'
import {stabilise,segments} from './structure.js'
import {documentBreak,courses,splitLines} from './course-ledger.js'
import {parseJobs} from './work-ledger.js'
import {withheldAward,workWarning,programHold} from './evidence-status.js'
import {reviewFlags} from './record-check.js'

export const fieldLabels={study:'学历与课程',duties:'工作记录',english:'英语成绩',visa:'签证与背景',other:'职业注册',outlines:'课程大纲'}

// Re-use source boundaries only if the reviewed text still has the original
// segmentation. Never send document labels or file names to the extractor.
export function sourceMap(text,normal){
 const lines=normal.flatMap((s,i)=>segments(s).map(value=>({value,i})))
 const actual=segments(text)
 if(actual.length!==lines.length||lines.some(({value},i)=>value!==actual[i]))return null
 return lines.map(v=>v.i)
}
// A selection may omit a whole record, but must not turn an explicitly
// negative record into a positive one. Never add unchecked text to a field.
export function checkedSelection(text,source,accepted){
 const lines=segments(text)
 const groups=[]
 for(const [i,value] of lines.entries()){
  const id=source[i]
  if(!groups.length||groups.at(-1).id!==id)groups.push({id,rows:[]})
  for(const line of splitLines(value))groups.at(-1).rows.push({text:line,id:i+1})
 }
 const notes=[],skip=new Set()
 const targets={study:new Set(),duties:new Set()}
 for(const v of accepted)targets[v.key]?.add(v.line)
 for(const {rows} of groups){
  const body=rows.map(r=>r.text)
  const doc=body.join('\n')
  function check(key,start,end,flags){
   const picked=targets[key]
   if(!picked.size||!flags.length)return
   const omitted=[...new Set(flags.map(i=>rows[i].id).filter(id=>!picked.has(id)))]
   if(!omitted.length)return
   const active=rows.slice(start,end).filter(r=>picked.has(r.id))
   if(!active.length)return
   for(const r of active)skip.add(key+'-'+r.id)
   notes.push(fieldLabels[key]+'第 '+active[0].id+' 段所在记录未填入。请同时勾选第 '+omitted.join('、')+' 段的状态说明，或取消整条记录。')
  }
  if(rows.some(r=>targets.duties.has(r.id))){
   let ranges=0
   parseJobs(doc,0,(start,end,flags)=>{ranges++;check('duties',start,end,flags)})
   if(!ranges)check('duties',0,body.length,body.flatMap((s,i)=>workWarning(s)?[i]:[]))
  }
  if(rows.some(r=>targets.study.has(r.id))){
   const ranges=Object.values(courses(doc).ranges)
   if(!ranges.length)ranges.push({start:0,end:body.length})
   for(const {start,end} of ranges){
    const flags=[]
    for(let i=start;i<end;i++){
     if(withheldAward(body[i]))flags.push(i)
     else if(i>start&&!withheldAward(body[i-1])&&programHold([body[i-1],body[i]]))flags.push(i-1,i)
    }
    check('study',start,end,flags)
   }
  }
 }
 return {values:accepted.filter(v=>!skip.has(v.key+'-'+v.line)),notes}
}
export function combineEvidence(values,source){
 const out={}
 for(const key of ['study','duties','english','visa','other']){
  const entries=values.filter(v=>v.key===key)
  if(!entries.length)continue
  if(key!=='study'&&key!=='duties'){
   const separate=key==='other'&&entries.some(v=>osteoTitle(v.text)||lawTitle(v.text)||registrationHeader(v.text)||/^\s*(?:CMBA|PodBA|Ahpra)[\s:：-]+(?:general registration|registration|一般注[册冊]|一般註冊|注册|註冊)/i.test(v.text))
   out[key]=entries.map(({line,text},i)=>separate&&i&&source?.[line-1]!==source?.[entries[i-1].line-1]?documentBreak+' · '+text:text).join(' · ')
   continue
  }
  const lines=[]
  let prev
  for(const {line,text} of entries){
   const doc=source?.[line-1]
   if(lines.length&&doc!==prev)lines.push(documentBreak)
   lines.push(text);prev=doc
  }
  out[key]=lines.join('\n')
 }
 return out
}
// Classification is a property of the reviewed document and the upload
// section. Model output is advisory, never a second source of form values.
export function reviewPlan(text,normal,categories,none=false){
 const lines=segments(text)
 const original=sourceMap(text,normal)
 const map=new Map()
 if(!original)for(const [i,doc] of normal.entries())for(const s of segments(doc)){
  if(!map.has(s))map.set(s,i)
  else if(map.get(s)!==i)map.set(s,null)
 }
 // Never reuse the unedited line position to attribute a redaction or a
 // newly inserted sentence to a different degree or employment record.
 const source=original||lines.map((s,i)=>normal.length===1?0:map.get(s)??(-i-1))
 const groups=[]
 for(const [i,value] of lines.entries()){
  if(!groups.length||groups.at(-1).id!==source[i])groups.push({id:source[i],rows:[]})
  groups.at(-1).rows.push(value)
 }
 const values=[]
 let offset=0,local=0
 for(const {id,rows} of groups){
  const section=categories[id]
  if(!section){
   rows.forEach((text,i)=>values.push({key:'manual',line:offset+i+1,text,local:true}))
   offset+=rows.length
   continue
  }
  const doc=rows.join('\n')
  const parsed=stabilise(doc,[doc],[],[section])
  const indexed=new Map(parsed.values.map(v=>[v.line,v.key]))
  let used=false
  for(const [i,text] of rows.entries()){
   const fixed=indexed.get(i+1)
   const key=['english','other'].includes(fixed)?fixed:
    section==='background'?'visa':section==='proof'?'other':fixed
   if(!key||key==='duties'&&(none||section!=='duties')||key==='study'&&section!=='study')continue
   values.push({key,line:offset+i+1,text,local:true})
   used=true
  }
  if(used)local++
  offset+=rows.length
 }
 return {source,values,local,edited:!original}
}
export function localDraft({normal,categories,local},none){
 const text=normal.join('\n').trim()
 const {source,values}=reviewPlan(text,normal,categories,none)
 const {values:records,notes:omitted}=checkedSelection(text,source,values)
 const fields=combineEvidence(records,source)
 if(local.length)fields.outlines=local.join('\n===\n')
 const notes=reviewFlags(text,records).filter(s=>!none||!s.startsWith('没有提取到工作记录'))
 notes.push(...omitted)
 if(!fields.study)notes.push('未带入课程，需另核学历内容。')
 if(!none&&categories.includes('duties')&&!fields.duties)notes.push('工作区未提取到可用记录，请核对文件分区。')
 return {fields,notes,records,text}
}
export function workConflict(form){
 return !!form.elements.duties.value.trim()||['total','ten','recent','work','fte','currency','domestic','overseas','qld9','qld12'].some(key=>+form.elements[key]?.value>0)
}
export function planTransfer(fields,current,limits,protectedKeys=[]){
 const write={},notes=[]
 for(const [key,value] of Object.entries(fields)){
  const label=fieldLabels[key]
  if(!label||!value.trim()||current[key]===value)continue
  if(protectedKeys.includes(key)||current[key]?.trim())notes.push(label+'已有手动修改或确认，未覆盖。')
  else if(value.length>limits[key])notes.push(label+'超过 '+limits[key]+' 字，整栏未带入，请精简后重试。')
  else write[key]=value
 }
 return {write,notes}
}
export function matchSources(records,none,confirmed=''){
 const work=none?[]:confirmed.trim()?confirmed.split(documentBreak).filter(v=>v.trim()):records.filter(v=>v.part==='duties').map(v=>v.text)
 const references=records.filter(v=>v.part==='study'||v.part==='background').map(v=>v.text)
 return {text:[...references,...work].join(' ').trim(),work}
}
