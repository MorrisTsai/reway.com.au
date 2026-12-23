import {dayIndex,evidenceDate} from './acs-days.js'
import {documentBreak} from './course-ledger.js'

const states={ACT:'australian capital territory',NSW:'new south wales',NT:'northern territory',QLD:'queensland',SA:'south australia',TAS:'tasmania',VIC:'victoria',WA:'western australia'}
const names={certificate:'法院准入证书',practice:'律师执业证书'}
const clean=s=>s.normalize('NFKC').toLowerCase().trim().replace(/[.。]$/,'').replace(/\s+/g,' ')
const jurisdiction=s=>Object.keys(states).find(k=>k.toLowerCase()===s||states[k]===s)
const title=/^(?:(act|nsw|nt|qld|sa|tas|vic|wa)[: ]+)?(?:australian )?(?:(?:legal|lawyer['’]?s?|legal practitioner['’]?s?|barrister['’]?s?|solicitor['’]?s?) )?(admission certificate|certificate of admission(?: (?:as (?:an? )?(?:australian )?(?:lawyer|legal practitioner)|to (?:legal )?practi[cs]e))?|practising certificate|[律][师師](?:准入[证證][书書]|[執执][業业][证證][书書]))$/
const legalIssuers=new Map([['law society of new south wales','NSW'],['the law society of new south wales','NSW'],['victorian legal services board','VIC'],['victorian legal services board + commissioner','VIC'],['queensland law society','QLD'],['law society nt','NT'],['act law society','ACT'],['law society of the act','ACT']])
const issuer=/^(?:the )?(?:(?:in the )?supreme court of (?:the )?|(?:the )?law society of (?:the )?|(?:state|jurisdiction|state or territory|签发州|簽發州)[: ]+)(.+)$/
const labels=[
 ['admitted',/^(?:admission date|date of admission(?: to (?:legal )?practi[cs]e)?|admitted on|准入日(?:期)?)[: ]+(.+)$/],
 ['start',/^(?:effective from|valid from|commencement date|date of commencement|practising certificate start date|生效日(?:期)?)[: ]+(.+)$/],
 ['end',/^(?:expiry date|date of expiry|valid (?:to|until)|expires on|到期日(?:期)?)[: ]+(.+)$/]
]
const recognised=s=>legalIssuers.has(s)||title.test(s)||issuer.test(s)||labels.some(([,pattern])=>pattern.test(s))
export const lawTitle=s=>title.test(clean(s))
export const lawRecord=s=>recognised(clean(s))

function parse(rows,document){
 const headers=rows.filter(r=>title.test(r.s))
 if(!headers.length)return
 const issues=[],sources=[],values={state:new Set(),type:new Set(),admitted:new Set(),start:new Set(),end:new Set()}
 function add(key,value,line){
  if(value)values[key].add(value)
  sources.push({key,value:value||'',line})
 }
 let legal=false
 for(const {s,line} of rows){
  const m=s.match(title)
  if(m){
   const type=/practising|[執执][業业]/.test(m[2])?'practice':'certificate'
   add('type',type,line)
   if(m[1])add('state',jurisdiction(m[1]),line)
   if(/lawyer|legal|barrister|solicitor|律[师師]/.test(s))legal=true
   continue
  }
  if(legalIssuers.has(s)){
   legal=true
   add('state',legalIssuers.get(s),line)
   continue
  }
  const org=s.match(issuer)
  if(org){
   const state=jurisdiction(org[1])
   if(!state)issues.push('第 '+line+' 行签发州或领地不明')
   if(state&&/supreme court|law society/.test(s))legal=true
   add('state',state,line)
   continue
  }
  for(const [key,pattern] of labels){
   const value=s.match(pattern)
   if(!value)continue
   const date=evidenceDate(value[1])
   if(!date)issues.push('第 '+line+' 行日期无效或日月不明确')
   add(key,date,line)
  }
 }
 const first=k=>values[k].size===1?[...values[k]][0]:''
 const state=first('state'),type=first('type'),admitted=first('admitted'),end=first('end')
 if(Object.values(values).some(v=>v.size>1))issues.push('同档的类别、州别或日期有冲突，请按证书拆分')
 if(!legal)issues.push('缺法院或律师执业类别依据')
 if(!state)issues.push('缺明确的澳洲州或领地')
 const start=type==='certificate'?admitted:first('start')
 if(!start)issues.push(type==='certificate'?'缺法院准入日，不能使用发证日代替':'缺执业证书生效日')
 if(type==='practice'&&!end)issues.push('缺执业证书到期日')
 if(type==='certificate'&&first('start')&&first('start')!==admitted)issues.push('准入日与证明生效日不同')
 if(start&&end&&end<start)issues.push('到期日早于生效日')
 if(type==='practice'&&admitted&&start&&admitted>start)issues.push('准入日晚于执业证书生效日')
 return {document,state,type,admitted,start,end,issues,sources}
}
export function legalEvidence(p){
 const docs=[[]],rows=[],choices=[],issues=[],inputs={}
 const k='gate_Legal_',get=id=>p[k+id]
 for(const [i,line] of String(p.other||'').split(/\r?\n| · /).entries()){
  if(line.trim()===documentBreak){docs.push([]);continue}
  docs.at(-1).push({s:clean(line),line:i+1})
 }
 for(const [i,doc] of docs.entries()){
  const row=parse(doc,i+1)
  if(row)rows.push(row)
 }
 if(!rows.length)return null
 const result={rows,choices,issues,inputs}
 let pool=rows
 for(const [field,key,label] of [['proof','type','证明类别'],['jurisdiction','state','州或领地']]){
  const selected=get(field)
  if(!selected)continue
  pool=pool.filter(r=>!r[key]||r[key]===selected)
  if(!pool.length){issues.push('所填'+label+'与证书不符，请核实选用文件');return result}
 }
 for(const r of pool)for(const issue of r.issues)issues.push('证明 '+r.document+' · '+issue)
 if(issues.length)return result
 const one=key=>new Set(pool.map(r=>r[key])).size===1
 if(!one('type')||!one('state')){
  issues.push('有多种法律证明或签发地区，请先选择证明类别和州别')
  return result
 }
 const unique=[...new Map(pool.map(r=>[JSON.stringify([r.start,r.end,r.admitted]),r])).values()]
 inputs[k+'proof']=unique[0].type
 inputs[k+'jurisdiction']=unique[0].state
 for(const [mode,anchor,start,end,label] of [['timing','inviteDate','issued','expiry','邀请日'],['window','asAt','from','until','目标日']]){
  if(get(mode)!=='yes')continue
  const at=get(anchor)
  if(unique.length>1&&dayIndex(at)===null){issues.push('请先填写'+label+'以定位证明');continue}
  const hits=unique.length===1?unique:unique.filter(v=>v.start<=at&&(!v.end||v.end>=at))
  if(hits.length!==1){
   issues.push(label+' '+at+(hits.length?' 有多份有效期重叠的证明':' 缺覆盖该日的证明'))
   continue
  }
  const r=hits[0]
  choices.push({document:r.document,label,at:at||''})
  if(get(start)&&get(start)!==r.start||get(end)&&get(end)!==r.end)issues.push(label+'核对栏与证明 '+r.document+' 的日期不同，请核实原件')
  inputs[k+start]=r.start
  if(r.end)inputs[k+end]=r.end
  if(r.admitted&&at&&at<r.admitted)issues.push(label+'早于准入日')
 }
 return result
}

export function legalView(parent,record,{make,section}){
 if(!record)return
 const box=section(parent,'澳洲律师准入与执业证明',true)
 for(const r of record.rows){
  make(box,'p','证明 '+r.document+' · '+(names[r.type]||'类别待核')+' · '+(r.state||'地区待核')+' · '+(r.type==='practice'?'执业期起 ':'准入日 ')+(r.start||'待核')+(r.end?' 至 '+r.end:''))
  if(r.type==='practice'&&r.admitted)make(box,'small','另列法院准入日 '+r.admitted)
  for(const msg of r.issues)make(box,'small',msg,'warn')
 }
 for(const c of record.choices)make(box,'p',c.label+' '+c.at+' · 对照证明 '+c.document)
 for(const msg of record.issues)if(!msg.startsWith('证明 '))make(box,'p',msg,'warn')
 make(box,'small','执业证书生效日仅用于核对该份证明。请本人确认获邀当日已获准入、签发机构及实际效力。每份证明请独立上传。')
}

