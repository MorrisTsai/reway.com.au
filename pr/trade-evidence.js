import {priorEngineering,upgradeTrial,weights,allocateWeight,completeWeight,weightView,weightReference} from './trade-weight.js'
import {notes,placement} from './trade-plans.js'
import {groupTitle,selection,selectElectives,textileExample,groupView} from './trade-groups.js'
import {packages} from './tra-units.js'
import {qualifications} from './tra-reference.js'
import {documentBreak} from './course-ledger.js'

const occupations=new Map()
for(const [code,rows] of Object.entries(qualifications)){
 for(const [id] of rows){
  if(!occupations.has(id))occupations.set(id,new Set())
  occupations.get(id).add(code)
 }
}
export const sharedTrades=id=>[...(occupations.get(id)||[])].sort()
export const unitSource=(code,release=1)=>'https://training.gov.au/assets/'+code.slice(0,3)+'/'+code+(['UETDRDU023','MEAMEC0077','MEM24040','MEM24041'].includes(code)?'_Complete':'')+'_R'+release+'.pdf'
function airDifference(code,units,primary){
 return code+' · 资格主表先修为 '+primary.join('、')+'，试算按主表。独立单元文件另列 '+(code==='MEA317'?'MEA369 OR MEA398 AND MEA303（组合范围待核）':units.join('、'))+'，须核实适用版本。'
}
const names={
 MEM31925:{A:'通用金属加工',B:'锅炉制造',C:'焊接',D:'锅炉制造与焊接',E:'钣金',F:'锻造',G:'表面处理'},
 MEM30219:{generic:'机械通用',A:'机械加工',B:'装配',C:'装配与机械加工'}
}
const focus={'322211':'E','322313':'C','323211':'B','323212':'C','323214':'A','323299':'C'}
const known=new Set(Object.values(packages).flatMap(p=>Object.entries(p.units).flatMap(([id,u])=>[id,...u.requires||[],...u.oneOf||[],...u.alternatives?.flat(2)||[]])))
const label=/^(?:qualification(?: code)?|course code|program code|课程代码|課程代碼|资格代码|資格代碼)\s*[:：-]?\s*/i
const unitPattern=/^(?:UNIT(?: CODE)?\s*:?\s*)?([A-Z]{2,10}\d{2,6}[A-Z]?)(?=$|[\s:|,;*–—-])/i
const negative=/\b(?:NYC|NOT YET COMPETENT|NOT COMPETENT|UNSUCCESSFUL|FAIL(?:ED)?|NOT (?:ACHIEVED|PASSED|COMPLETED)|WITHDRAWN|EXCLUDED|INCOMPLETE|UNSATISFACTORY|NOT SATISFACTORY|CANCELLED|NOT AWARDED)\b|未合格|不合格|未通过|未通過|不及格|未完成/i
const pending=/\b(?:RPL|CREDIT TRANSFER|CT|EXEMPT|IN PROGRESS|PLANNED|PENDING|EXPECTED|RECOGNITION OF PRIOR LEARNING)\b|待核|免修|预期|預期|在读|在讀/i
const positive=/(?:^|[\s:|,;–—-])(?:C|COMPETENT|COMPETENCY ACHIEVED|ACHIEVED|PASS(?:ED)?|SATISFACTORY|COMPLETED|SUCCESSFUL|合格|通过|通過|已完成)\s*$/i
const sum=list=>list.reduce((a,v)=>a+v.points,0)
const has=(v,key)=>Object.hasOwn(v.groups,key)
export const knownUnit=id=>known.has(id)&&!occupations.has(id)
function unitRows(lines){
 const grouped=new Map()
 for(const [i,line] of lines.entries()){
  const m=unitPattern.exec(line)
  if(!m)continue
  const id=m[1].toUpperCase()
  if(occupations.has(id)||!known.has(id)&&!(/^(?:MEM|MSM|SIT|SIR|TLILIC|BSB|MSS|MST|CPCC|FBP|SHB|AUR|AUM)/.test(id)))continue
  const tail=line.slice(m[0].length).trim()
  const multiple=[...tail.matchAll(/\b[A-Z]{2,10}\d{2,6}[A-Z]?\b/gi)].some(v=>known.has(v[0].toUpperCase()))
  const status=multiple||/\b(?:NOT|NO|UNCONFIRMED|POSSIBLY|EXAMPLE|SAMPLE|REQUIRED|TEMPLATE)\b/i.test(tail)&&!negative.test(tail)?'unclear':negative.test(tail)?'excluded':pending.test(tail)?'pending':positive.test(tail)?'passed':'unclear'
  if(!grouped.has(id))grouped.set(id,[])
  grouped.get(id).push({source:i+1,status})
 }
 return new Map([...grouped].map(([id,hits])=>{
  const states=new Set(hits.map(v=>v.status))
  const status=states.size===1?hits[0].status:'conflict'
  return [id,{id,hits,status}]
 }))
}
function placementEvidence(id,lines){
 const rule=placement[id]
 if(!rule)return null
 const [minimum,name,label]=rule
 const tags=[label.toUpperCase(),name.split('（')[0]+'时数',name.split('（')[0]+'時數']
 const values=new Set()
 for(const line of lines){
  const pair=line.split(/\s*[:：]\s*/)
  if(!tags.includes(pair[0]))continue
  const m=pair.length===2&&/^(\d{1,5}(?:\.\d{1,2})?)\s*(?:HOURS?|HRS?|小时|小時)?$/.exec(pair[1])
  values.add(m?Number(m[1]):null)
 }
 const hours=values.size===1?[...values][0]:null
 return {name,label,minimum,hours,conflict:values.size>1,short:hours==null?null:Math.max(0,Math.round((minimum-hours)*100)/100)}
}
function showPlacement(box,item,make){
 const {name,minimum,label,hours,short,conflict}=item
 const result=conflict?'时数记录不一致，暂不计算':hours==null?'未见明确总时数':'文件列出 '+hours+' 小时'+(short?'，尚差 '+short+' 小时':'，已达到时数门槛，仍须核实证明')
 make(box,'p',name+'至少 '+minimum+' 小时 · '+result)
 make(box,'small','在相应学历文件内单列实际完成的总时数，例如 “'+label+': '+minimum+'”。不累计重复记录，不从一般工作年资推算。')
}
function countPack(id,items,seen,trade,lines){
 const weighted=weights[id],mem=!!names[id],all=Object.entries(items),core=all.filter(([,u])=>has(u,'core')).map(([k])=>k)
 const rows=[],missing=new Set(),unlisted=[]
 for(const [code,r] of seen){
  const u=items[code]
  if(!u){unlisted.push(code);continue}
  const needs=(u.requires||[]).filter(k=>seen.get(k)?.status!=='passed')
  if(u.oneOf&&!u.oneOf.some(k=>seen.get(k)?.status==='passed'))needs.push(u.oneOf.join(' 或 '))
  for(const options of u.alternatives||[]){
   const gaps=options.map(path=>path.filter(k=>seen.get(k)?.status!=='passed'))
   if(gaps.every(v=>v.length))needs.push(gaps.map(v=>v.join(' + ')).join(' 或 '))
  }
  if(r.status==='passed')for(const k of needs)missing.add(k)
  const extra=u.unitPrereqs?{primary:u.requires,unitPrereqs:u.unitPrereqs,unitPending:u.unitPrereqs.filter(k=>seen.get(k)?.status!=='passed')}:null
  rows.push({...r,...extra,...(u.excludes?{excludes:u.excludes}:{}),application:u.application,points:u.points,groups:u.groups,needs,disputed:!!u.disputed,unitFile:!!u.source,sourceRelease:u.sourceRelease||1})
 }
 const passed=rows.filter(r=>r.status==='passed')
 const electives=passed.filter(v=>!has(v,'core')&&!(id==='AHC30824'&&has(v,'G')))
 const coreMissing=core.filter(k=>seen.get(k)?.status!=='passed')
 const credited=sum(passed.filter(v=>has(v,'core'))),total=credited+sum(electives)
 const streams=[]
 if(mem){
  const general=id==='MEM31925'?'H':'D'
  for(const [key,title] of Object.entries(names[id])){
   const primary=r=>key==='generic'?['A','B','C'].some(g=>has(r,g)):has(r,key)
   const main=sum(electives.filter(primary))
   const other=sum(electives.filter(v=>!primary(v)&&has(v,general)))
   const available=main+Math.min(23,other)
   streams.push({key,title,focus:key===focus[trade],main,other,need:Math.max(0,40-main),short:Math.max(0,63-available),excess:Math.max(0,other-23),outside:electives.filter(v=>!primary(v)&&!has(v,general)).map(v=>v.id)})
  }
 }else if(!weighted){
  streams.push(...selectElectives(id,electives))
 }
 const target=weighted?weighted.core+weighted.total:mem?96:selection[id].total==null?null:core.length+selection[id].total
 const weight=weighted?allocateWeight(id,electives):null
 if(weight?.short)weight.example=completeWeight(id,items,new Set(electives.map(v=>v.id)))
 const examples=id.startsWith("MST")?textileExample(id,items,electives,core.filter(k=>!coreMissing.includes(k))):null
 return {id,mem,weight,...(examples?{examples}:{}),rows,placement:placementEvidence(id,lines),coreMissing,core:credited,required:weighted?weighted.core:mem?33:core.length,total,target,short:target==null?null:Math.max(0,target-total),streams,missing:[...missing],unlisted}
}
// A qualification release is separate from the releases of its component units.
function declaredReleases(lines,id){
 const releases=new Set()
 for(const line of lines){
  const standalone=/^(?:(?:QUALIFICATION|COURSE|PROGRAM)\s+)?(?:RELEASE|VERSION|資格版本|资格版本)\s*:?\s*R?(\d{1,2})\s*$/.exec(line)
  const inline=line.includes(id)&&/(?:\b(?:RELEASE|VERSION)\s*:?\s*R?|\bR)(\d{1,2})\b/.exec(line)
  if(standalone||inline)releases.add('R'+Number((standalone||inline)[1]))
 }
 return [...releases].sort()
}
export function trainingEvidence(ref,study,selected=''){
 const ids=(ref.options||[]).map(([id])=>id)
 const expected=ids[+selected-1]||''
 const documents=[],prior=[]
 const normalized=String(study||'').normalize('NFKC').toUpperCase()
 for(const [index,source] of normalized.split(documentBreak).entries()){
  const lines=source.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
  const codes=[...new Set(lines.flatMap(line=>{
   const named=label.test(line)||/\b(?:CERTIFICATE|DIPLOMA|ADVANCED DIPLOMA)\b/.test(line)
   return (line.replace(label,'').match(/\b(?:[A-Z]{3}\d{5}|\d{5}VIC)\b/g)||[])
    .filter(k=>occupations.has(k)||priorEngineering.has(k)||/^\d{5}VIC$/.test(k)||named&&!known.has(k))
  }))]
  const relevant=codes.filter(k=>ids.includes(k))
  const seen=ids.some(id=>packages[id])?unitRows(lines):new Map()
  if(ids.includes('MEM40119')&&codes.length===1&&priorEngineering.has(codes[0])){
   const id=codes[0],edition=packages[id]?.release
   const releases=declaredReleases(lines,id)
   const title=lines.some(line=>line.includes(id)&&/CERTIFICATE (?:III|3)\b/.test(line))
   const unitIds=lines.flatMap(l=>l.match(/\b[A-Z]{2,10}\d{2,6}[A-Z]?\b/g)||[]).filter(k=>k!==id)
   if(title&&unitIds.length&&!negative.test(source)&&!releases.some(v=>v!==edition)&&
      !/\b(?:REVOKED|PLANNED|CURRENTLY STUDYING|EXPECTED|NOT AWARDED|IN PROGRESS)\b/.test(source)&&
      [...seen].some(([k,v])=>v.status==='passed'&&(edition?Object.hasOwn(packages[id].units,k):known.has(k)))){
    prior.push({index:index+1,id,units:new Set(unitIds)})
   }
  }
  const packs=[],versions=[]
  for(const id of relevant.filter(id=>packages[id])){
   const inputs=declaredReleases(lines,id)
   versions.push({id,inputs,reference:packages[id].release,conflict:inputs.some(v=>v!==packages[id].release)})
  }
  if((seen.size||relevant.length)&&codes.length<=1){
   for(const id of ids){
    if(!packages[id]||codes.length&&!relevant.includes(id)||!codes.length&&expected&&expected!==id)continue
    if(!codes.length&&![...seen.keys()].some(v=>Object.hasOwn(packages[id].units,v)))continue
    if(versions.some(v=>v.id===id&&v.conflict))continue
    packs.push(countPack(id,packages[id].units,seen,ref.code,lines))
   }
  }
  const awardProblem=lines.some(line=>{
   const unit=unitPattern.exec(line)?.[1]
   if(unit&&!codes.includes(unit))return false
   return /\b(?:not (?:yet )?awarded|not issued|not completed|revoked|cancelled|withdrawn|in progress|currently studying|incomplete|(?:planned|expected) (?:qualification|graduation|completion|award))\b|未完成|未取得|已撤[銷销]|在[讀读]|(?:預計|预计)(?:取得|完成|畢業|毕业)/i.test(line)
  })
  if(codes.length||packs.length)documents.push({index:index+1,awardProblem,codes,relevant,versions,shared:relevant.map(id=>({id,trades:sharedTrades(id)})),packs,ambiguous:codes.length>1})
 }
 if(prior.length)for(const doc of documents)for(const pack of doc.packs){
  if(pack.id==='MEM40119'&&doc.codes.includes(pack.id)){
   const previous=new Set(prior.flatMap(v=>[...v.units]))
   pack.upgrades=prior.map(v=>upgradeTrial(pack,{...v,units:previous}))
  }
 }
 const evidence=[...new Set(documents.flatMap(v=>v.codes))]
 const mismatch=!!expected&&!!evidence.length&&!evidence.includes(expected)
 return {expected,mismatch,documents}
}

// Keep training evidence separate from academic credit and visa points.
export function trainingSummary(check){
 if(!check)return []
 return check.documents.flatMap(doc=>{
  const named=doc.relevant.length>0
  const ids=named?doc.relevant:doc.packs.map(p=>p.id)
  return ids.map(id=>{
   const version=doc.versions.find(v=>v.id===id),pack=doc.packs.find(p=>p.id===id)
   const name='文件 '+doc.index+' · '+id
   const brief={id,index:doc.index,named,shared:sharedTrades(id),name,notes:[],conflicts:[],passed:[]}
   if(doc.ambiguous)brief.conflicts.push('多个资格代号混在同一文件，请分开核对')
   if(version?.conflict)brief.conflicts.push('文件版本 '+version.inputs.join('、')+' 与收录版本 '+version.reference+' 不同')
   if(doc.awardProblem&&named)brief.conflicts.push('文件含未获证、撤销或尚未完成资格的说明')
   if(!pack)return brief
   if(!named)brief.notes.push('未见资格代号，仅按单元试算')
   if(!version?.inputs.length)brief.notes.push('未列资格版本，暂按 '+packages[id].release+' 核对')
   if(!pack.rows.length){brief.notes.push('未读到对应单元成绩，请核对原件');return brief}
   const unit=pack.weight||pack.mem?' 点':' 门'
   brief.total=pack.total
   brief.core=pack.core
   brief.required=pack.required
   brief.target=pack.target
   brief.unit=unit
   brief.passed=pack.rows.filter(v=>v.status==='passed').map(v=>v.id)
   brief.tally='通过标记 '+pack.total+(pack.target==null?'':' / '+pack.target)+unit+' · 核心 '+pack.core+' / '+pack.required+unit
   const fail=pack.rows.filter(r=>has(r,'core')&&['excluded','conflict'].includes(r.status)).map(r=>r.id)
   if(fail.length)brief.conflicts.push('核心单元未通过、撤回或记录冲突 · '+fail.join('、'))
   const unknown=pack.coreMissing.filter(k=>!fail.includes(k))
   if(unknown.length)brief.notes.push('核心单元待核 · '+unknown.join('、'))
   if(pack.missing.length)brief.notes.push('先修证据待核 · '+pack.missing.join('、'))
   if(pack.weight?.short)brief.notes.push('按当前选修组合尚差 '+pack.weight.short+' 点')
   const streams=pack.streams.some(v=>v.focus)?pack.streams.filter(v=>v.focus):pack.streams
   if(streams.length&&streams.every(v=>v.short>0||v.need>0)){
    for(const v of streams)brief.notes.push(v.title+' · 选修缺口 '+v.short+unit+(v.need?' · 指定组待核 '+v.need+unit:''))
   }
   if(pack.unlisted.length)brief.notes.push('未计入当前目录的单元 · '+pack.unlisted.join('、'))
   if(pack.placement?.conflict)brief.conflicts.push('实习时数记录冲突')
   else if(pack.placement?.short)brief.notes.push('已列实习时数距参考值还差 '+pack.placement.short+' 小时')
   if(brief.shared.length>1)brief.notes.push('多工种共用此代码，请核对专业方向及实际工作')
   brief.notes.push('合计仅供对照，另核选修组合、抵免及发证要求。不能换算为移民积分。')
   return brief
  })
 })
}
export function trainingLinks(options,links){
 for(const [id] of options||[])if(packages[id])links.push(packages[id].url)
}
const statusName={passed:'有通过标记',pending:'抵免或待核',excluded:'未通过或撤回',unclear:'未能确认',conflict:'记录冲突'}
export function trainingView(parent,r,{make,section,link}){
 if(!r?.documents.length)return
 const box=section(parent,'TRA · 澳洲资格及学习单元',true)
 make(box,'small','按单份学历文件核对。只计明确通过的单元，同代码去重。分数和门数用于核对培训记录，不能换算成移民积分，也不能替代证书或评估。')
 if(r.mismatch)make(box,'p','所选资格 '+r.expected+' 与文件中的参考代码不一致，请核对证书版本。','warn')
 for(const doc of r.documents){
  make(box,'h3','学历材料 '+doc.index+' · '+(doc.codes.join('、')||'未找到资格代码，按单元试算'))
  if(doc.awardProblem)make(box,'p','文件含未获证、撤销或尚未完成资格的说明，请核对原件。','warn')
  for(const v of doc.versions){
   if(v.conflict)make(box,'p',v.id+' 文件版本 '+v.inputs.join('、')+' 与收录版本 '+v.reference+' 不一致，暂停单元试算。请核实发证时适用的培训标准。','warn')
   else if(!v.inputs.length)make(box,'small',v.id+' 未注明资格版本，暂按 '+v.reference+' 对照，请核对证书。')
  }
  if(doc.ambiguous)make(box,'p','同份文件有多个资格代号。请将各份证书与对应单元分开再试算。','warn')
  if(doc.codes.length&&!doc.relevant.length&&!r.documents.some(d=>d.packs.some(p=>p.upgrades?.some(u=>u.index===doc.index))))make(box,'p','代码未列在本工种的参考清单。旧版或其他资格需由 TRA 核实。')
  for(const item of doc.shared)if(item.trades.length>1)make(box,'p',item.id+' 对应多个工种 · '+item.trades.join('、')+'。请核专业方向及本人实际职责。')
  for(const pack of doc.packs){
   const u=pack.mem||pack.weight?' 点':' 门'
   link(box,pack.id+' · '+packages[pack.id].release+' 培训标准',packages[pack.id].url)
   make(box,'p','已列单元合计 '+pack.total+(pack.target==null?'':(weights[pack.id]?.minimum?' 点 · 最低 ':' / ')+pack.target)+u+' · 核心 '+pack.core+' / '+pack.required+u)
   if(pack.target!=null&&!weights[pack.id]?.minimum&&pack.total>pack.target)make(box,'p','多于标准组合，需核实实际用于发证的选修单元。','warn')
   if(pack.placement)showPlacement(box,pack.placement,make)
   if(pack.id==='AHC30824'&&pack.rows.some(v=>v.groups.G))make(box,'small','G 组仅用于核对先修，未计入选修总数。')
   if(pack.coreMissing.length)make(box,'p','核心未核实 · '+pack.coreMissing.join('、'),'warn')
   if(pack.rows.some(v=>v.application&&v.status==='passed'))make(box,'small',entryNotice)
   if(pack.rows.some(v=>v.disputed))make(box,'p','先修资料有差异，请核实 · '+pack.rows.filter(v=>v.disputed).map(v=>v.id).join('、'),'warn')
   for(const v of pack.rows.filter(v=>v.unitPrereqs)){
    make(box,'small',airDifference(v.id,v.unitPrereqs,v.primary))
    if(v.unitPending.length)make(box,'small','单元文件中未见通过记录的代码（含备选） · '+v.unitPending.join('、'))
   }
   if(pack.missing.length)make(box,'p','已列通过单元的先修证据待补 · '+pack.missing.join('、'),'warn')
   if(pack.unlisted.length)make(box,'p','本版本目录外，未计入总数 · '+pack.unlisted.join('、'))
   if(pack.mem){
    make(box,'small','各方向独立试算，组别间不相加。按主要选修至少 40 点、一般选修最多 23 点核对，重合单元先分至主要组。其他课程最多 8 点，须另核来源及点值。')
    if(pack.id==='MEM31925')make(box,'small','通用方向按选修表的 A 组试算，资格概述另提 A 至 G 组，请向培训机构核对组合。')
    if(pack.id==='MEM30219')make(box,'small','装配方向在培训标准中称 Fitting，另核 TRA 指南与证书的名称。')
   }else if(pack.weight)weightView(box,pack,{make,section})
   else groupView(box,pack,{make,section})
   if(pack.mem)for(const v of pack.streams){
    const main=v.title+' · '+v.main+' / '+(pack.mem?40:3)+u
    make(box,'p',(v.focus?'提名方向 · ':'')+main+' · 主要组选修差 '+v.need+u+' · 选修总数差 '+v.short+u+(v.excess?' · 一般组选修超出 '+v.excess+' 点':'')+(v.outside.length?' · 本组合未列 '+v.outside.join('、'):''))
   }
   const lines=section(box,'查看单元成绩、分组及先修证据 · '+pack.rows.length)
   for(const v of pack.rows){
    make(lines,'p',v.id+' · '+statusName[v.status]+' · '+Object.keys(v.groups).map(g=>(g==='core'?'核心':g==='general'?'通用':g)+' p.'+v.groups[g]).join(' / ')+(pack.mem||pack.weight?' · '+v.points+' 点':'')+' · 文件内第 '+v.hits.map(t=>t.source).join('、')+' 行')
    if(v.needs.length)make(lines,'small','未核实先修 · '+v.needs.join('、'))
    if(v.application)make(lines,'small',entryNotice)
    if(v.disputed)make(lines,'small','先修标记与先修表或单元文件不一致，请核实。')
    if(v.excludes)make(lines,'small','不可同时选入 · '+v.excludes.join('、'))
    if(v.unitFile)link(lines,'单元文件 '+v.id,unitSource(v.id,v.sourceRelease))
   }
  }
 }
}

// Reference view for people browsing an occupation without uploading files.
const entryNotice='另核 UETDREL005 或同等能力，以及澳洲电工执照、资格或同等证件。同期学习须在发放单元前完成三级资格要求。'
export function unitReference(parent,options,{make,link}){
 for(const [id,title] of options||[]){
  const pkg=packages[id]
  if(!pkg)continue
  const host=make(parent,'details')
  make(host,'summary','培训单元 · '+id+' '+pkg.release+' · '+title)
  const groups=new Map()
  for(const [code,u] of Object.entries(pkg.units))for(const [key,page] of Object.entries(u.groups)){
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push({code,page,...u})
  }
  const core=groups.get('core')
  if(weights[id])weightReference(host,id,make)
  else if(names[id]){
   make(host,'p','共 96 点 · 核心 33 点 · 主要选修至少 40 点 · 一般选修至多 23 点。先修单元也只计一次。')
   if(id==='MEM30219')make(host,'p','通用方向可合并 A、B、C 组，专项方向按单组核对。')
   else make(host,'p','通用方向参考 A 组，专项方向选 B 至 G 中的一组。通用组合请核对原文。')
  }else{
   const {paths,total,external}=selection[id]
   if(placement[id])make(host,'small',placement[id][1]+'至少 '+placement[id][0]+' 小时，单独核实实践证明。')
   if(notes[id])make(host,'small',notes[id])
   if(id.startsWith('MEA'))make(host,'small','选修按专业方向分配，互斥单元不可同时计入。')
   else if(id==='UEP30322')make(host,'small','三种组合分别核对。')
   else if(total==null)make(host,'p','核心 '+core.length+' 门。四个方向择一，最多 4 门选修可由其他组或相关外部课程替代，须核对职业相关性。')
   else make(host,'p','共 '+(core.length+total)+' 门 · 核心 '+core.length+' 门 · 选修 '+total+' 门。'+(external?'外部选修最多 '+external+' 门，需核对适用性与层级。':'')+(paths.length>1?'各方向独立核对。':''))
   for(const [name,...requirements] of paths){
    if(total===0)continue
    const fixed=requirements.reduce((n,[,m])=>n+m,0)
    const rest=(total??fixed)-fixed
    const rules=requirements.map(([keys,n,code,free])=>groupTitle(keys,code,free)+' '+n+' 门')
    if(rest)rules.push('其他可用选修 '+rest+' 门')
    make(host,'p',name+(total?'':' · 至少 '+(core.length+fixed)+' 门，其中选修 '+fixed+' 门')+' · '+rules.join('、'))
   }
  }
  make(host,'small','同一单元可能列在多组，只能计一次。培训单元要求与 TRA 职业评估分别核实。')
  link(host,'核对资格标准 '+id+' '+pkg.release,pkg.url)
  for(const [key,items] of groups){
   const d=make(host,'details')
   const name=key==='core'?'核心':key==='general'?'一般选修':key+' 组 · '+(names[id]?.[key]||'选修')
   make(d,'summary',name+' · '+items.length+' 门')
   for(const v of items){
    const row=make(d,'p')
    link(row,v.code,'https://training.gov.au/training/details/'+v.code+'/unitdetails')
    if(v.application)make(row,'small',entryNotice)
    for(const group of v.alternatives||[])make(row,'small','先修组合择一 · '+group.map(v=>v.join(' + ')).join(' 或 '))
    if(v.excludes)make(row,'small','不可同时选入 · '+v.excludes.join('、'))
    if(v.unitPrereqs)make(row,'small',airDifference(v.code,v.unitPrereqs,v.requires))
    if(v.source)link(row,' 单元文件 R'+(v.sourceRelease||1),unitSource(v.code,v.sourceRelease))
    make(row,'small',' 第 '+v.page+' 页'+(names[id]||weights[id]?' · '+v.points+' 点':'')+(v.disputed?' · 先修标记与先修表或单元文件不一致，待核':'')+(v.requires?.length?' · 先修 '+v.requires.join('、'):'')+(v.oneOf?' · 先修任选一门 '+v.oneOf.join(' 或 '):''))
   }
  }
 }
}
