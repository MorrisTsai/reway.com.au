import {evidenceDate,dayIndex} from './acs-days.js'
import {documentBreak} from './course-ledger.js'

const clean=v=>v.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ').replace(/[.。]$/,'')
const prefix='gate_AOAC_'
const authority=/^(?:aoac|australasian osteopathic accreditation council|australian osteopathic accreditation council)(?:[: -]+|$)/
const board=/^(?:osteoba|ahpra|osteopathy board of australia)(?:[: -]+|$)/
const migration=/^(?:form 1a(?: (?:result|outcome|decision)(?: letter)?)?|(?:general skilled migration|migration skills assessment|assessment for general skilled migration)(?: (?:result|outcome|decision)(?: letter)?)?|移民[评評]估[结結]果[函信]?)$/
const registration=/^(?:certificate of )?(general|full(?: unconditional)?|limited|provisional|non-practising) registration as (?:an )?osteopath$/
const dates=[
 ['issued',/^(?:issue date|date of issue|issued on|decision date|date of decision|[签簽][发發]日(?:期)?)[: ]+(.+)$/],
 ['expiry',/^(?:expiry date|date of expiry|valid until|expires on|有效期至|到期日(?:期)?)[: ]+(.+)$/],
 ['from',/^registration (?:start(?: date)?|valid from)[: ]+(.+)$/],
 ['until',/^registration (?:expiry(?: date)?|valid until|expires on|end date)[: ]+(.+)$/]
]
const status=/^(?:(?:migration (?:outcome|result)|assessment (?:outcome|result)|outcome|result|[评評]估[结結]果)[: ]+|(?:your skills (?:have been assessed as|are) ))(.*)$/
const decision=/^(suitable|not suitable|unsuitable|适合|適合|不适合|不適合)(?: for (?:skilled )?migration(?: purposes)?|移民)?$/
const isHeader=s=>migration.test(s.replace(authority,''))||registration.test(s.replace(board,''))
export const osteoTitle=v=>isHeader(clean(v))||/^aoac[: -]+(?:migration|form 1a|移民)/.test(clean(v))
export const osteoDetail=v=>{
 const s=clean(v)
 return osteoTitle(v)||/^(?:australian osteopathic accreditation council|australasian osteopathic accreditation council|aoac)$/.test(s)||dates.some(([,re])=>re.test(s.replace(authority,'').replace(board,'')))||status.test(s.replace(authority,''))||/^(?:suitable|not suitable|unsuitable) for migration purposes$/.test(s)
}
function parse(lines,doc){
 const tags=lines.map(v=>v.s)
 const header=tags.find(v=>registration.test(v.replace(board,'')))
 const named=tags.some(s=>authority.test(s))
 const letter=named&&tags.some(s=>migration.test(s.replace(authority,''))||authority.test(s)&&/^migration (?:outcome|result)[: ]/.test(s.replace(authority,'')))
 if(!header&&!letter)return
 const kind=header?'registration':'letter'
 const row={doc,kind,issues:[],sources:[]}
 const warn=t=>row.issues.push('第 '+doc+' 份证明 · '+t)
 const add=(key,value,line)=>{
  row.sources.push({key,line,value})
  if(!value)warn('第 '+line+' 行日期无效或日月顺序不明确，请按 YYYY-MM-DD 核对')
  else if(row[key]&&row[key]!==value)warn('第 '+line+' 行与本份证明的其他记录冲突')
  else row[key]=value
 }
 if(header&&letter)warn('注册证明与移民评估结果须分档')
 if(tags.some(v=>/^(?:aoac[: -]+)?form 1[bc]\b/.test(v)))warn('混有其他注册申请路径，请拆分文件')
 for(const {s,line} of lines){
  const body=s.replace(authority,'').replace(board,'')
  const reg=body.match(registration)
  if(reg){
   add('category',reg[1],line)
   if(!['general','full','full unconditional'].includes(reg[1]))warn('该注册类别不能证明已有完整无条件注册')
   continue
  }
  if(header&&authority.test(s)||letter&&board.test(s))continue
  for(const [key,re] of dates){
   const d=body.match(re)
   if(!d)continue
   if(header&&key==='expiry')add('until',evidenceDate(d[1]),line)
   else if(header?key==='from'||key==='until':key==='issued'||key==='expiry')add(key,evidenceDate(d[1]),line)
  }
  if(!letter)continue
  const m=body.match(status)
  const result=m?.[1]||body
  const verdict=result.match(decision)
  if(verdict&&(m||/for migration purposes/.test(body))){
   add('outcome',['suitable','适合','適合'].includes(verdict[1])?'suitable':'pending',line)
  }else if(m&&/^migration outcome/.test(body)&&/\d/.test(result)){
   add('issued',evidenceDate(result),line)
  }else if(m)warn('第 '+line+' 行结论不明确，请核对原函')
 }
 if(header){
  if(!row.from||!row.until)warn('缺注册起止日期，不能跨文件补齐')
  else if(row.until<row.from)warn('注册到期日早于生效日')
 }else{
  // A blank application form has no decision or invitation evidence.
  if(!row.sources.length&&!row.issues.length)return
  if(!row.issued&&!row.issues.length)warn('缺结果函签发日期')
  if(row.expiry&&row.issued>row.expiry)warn('结果函到期日早于签发日')
 }
 return row
}
export function osteoRecords(p){
 const docs=[[]],rows=[],inputs={},issues=[],choices=[]
 const get=id=>p[prefix+id]
 const lines=String(p.other||'').split(/\r?\n| · /)
 for(const [i,line] of lines.entries()){
  if(line.trim()===documentBreak)docs.push([])
  else docs.at(-1).push({s:clean(line),line:i+1})
 }
 for(const [i,lines] of docs.entries()){
  const r=parse(lines,i+1)
  if(r)rows.push(r)
 }
 if(!rows.length)return null
 const result={rows,inputs,issues,choices}
 if(get('basis')==='pending')return result
 const direct=['reg','degree','unitec'].includes(get('basis'))
 function offer(key,v){
  if(!v)return
  if(get(key)&&get(key)!==v)issues.push((key==='outcome'?'评估结论':'证明日期')+'与所选记录不同，请核实原件')
  inputs[prefix+key]=v
 }
 for(const kind of ['registration','letter']){
  const reg=kind==='registration'
  if(reg&&get('basis')!=='reg')continue
  const group=rows.filter(r=>r.kind===kind)
  if(!group.length)continue
  const errors=group.flatMap(r=>r.issues)
  if(errors.length){issues.push(...errors);continue}
  const list=[...new Map(group.map(r=>[JSON.stringify([r.category,r.from,r.until,r.outcome,r.issued,r.expiry]),r])).values()]
  const at=get('submission')
  const hits=reg&&list.length>1&&dayIndex(at)!==null?list.filter(r=>r.from<=at&&at<=r.until):list
  if(hits.length!==1){
   issues.push(reg?'无法按申请日唯一定位注册证明，请核实原件':'存在多份不同的移民结果函，请只保留所用的一份')
   continue
  }
  const r=hits[0]
  choices.push({kind,doc:r.doc})
  if(reg){
   if(dayIndex(at)!==null&&(at<r.from||at>r.until))issues.push('Form 1A 申请日不在注册证明期间')
   if(get('window')==='yes'){offer('from',r.from);offer('until',r.until)}
   continue
  }
  if(!direct){
   if(!r.outcome)offer('decision',r.issued)
   continue
  }
  if(r.outcome)offer('outcome',r.outcome)
  if(r.outcome==='pending'){
   issues.push('所选移民评估结果为不适合，不能用作合适结果函')
   continue
  }
  if(!r.outcome&&get('outcome')!=='suitable'){
   if(!get('outcome'))offer('decision',r.issued)
   continue
  }
  if(get('outcome')&&get('outcome')!=='suitable')continue
  offer('decision',r.issued)
  if(get('timing')==='yes'){
   offer('issued',r.issued)
   offer('expiry',r.expiry)
  }
  if(r.expiry&&dayIndex(get('visaDay'))!==null&&get('visaDay')>=r.expiry)issues.push('签证递交日已达或超过结果函所列期限，请核实效力')
 }
 return result
}
export function osteoRecordView(parent,r,{make,section}){
 if(!r)return
 const box=section(parent,'整骨注册及移民评估证明',true)
 for(const row of r.rows){
  const selected=r.choices.some(c=>c.doc===row.doc)
  const text=row.kind==='registration'?'注册 · '+row.category+' · '+(row.from||'生效日待核')+' 至 '+(row.until||'到期日待核'):'移民结果函 · '+({suitable:'适合',pending:'不适合'}[row.outcome]||'结论待核')+' · '+(row.issued||'签发日待核')+(row.expiry?' 至 '+row.expiry:'')
  make(box,'p','证明 '+row.doc+' · '+text+(selected?' · 本次对照':''))
  for(const issue of row.issues)make(box,'small',issue,'warn')
 }
 make(box,'small','注册与移民评估分开核对。请按原件确认注册限制及正式评估结论。')
}

