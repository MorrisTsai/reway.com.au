import {medDraft,medProgress,coreRotations} from './med-rotation.js'
import {dayIndex,absences} from './acs-days.js'
import {roleLeaveDraft,roleLeaveSources} from './employment-leave.js'
const kinds={medicine:'内科',surgery:'外科',emergency:'急诊医疗',other:'其他获批岗位',leave:'休假或未执业（扣除）',ignore:'无关记录（不参与）'}
const iso=n=>new Date(n*86400000).toISOString().slice(0,10)
const weeks=units=>Math.floor(units/700)/100 // 10000 units per FTE day
const todayCut=month=>dayIndex(month+'-01')===null?null:Date.UTC(+month.slice(0,4),+month.slice(5),1)/86400000-1
export function medicalService(p,employment,options,closed){
 if(p.reg!=='other'||!['standard','competent'].includes(p.gate_MedBA_entry))return null
 return rotationLedger(p,employment,options,closed,false)
}
// A conditional illustration only. It never creates form answers or marks
// a rotation approved. Reuse the exact same daily allocation and overlaps.
export function rotationPreview(employment,closed){
 const r=rotationLedger({},employment,{},closed,true)
 if(!r.rows.some(row=>row.cue?.matches.length&&row.type&&row.type!=='leave'&&rotationContext(employment.jobs[row.index-1].body)))return null
 return {total:r.total,parts:r.parts,absent:r.absent,overlap:r.overlap,issues:r.issues,
  rows:r.rows.map(({index,type,reasons,used,cue})=>({index,type,reasons,used,percent:cue?.percent||''}))}
}
function rotationContext(body){
 return /\b(?:medical practitioner|doctor|resident medical officer|junior medical officer|rmo|supervised practice|rotation)\b|[医醫][师師生]|[监監]督[执執][业業]|[轮輪][转轉]/i.test(body)&&
  !/\b(?:nurse|nursing|student|assistant|observer|technician|pharmacist|administrator|receptionist)\b|[护護]士|[護护]理|助理|[醫医][學学]生/i.test(body)
}
function rotationLedger(p,employment,options,closed,preview){
 const last=todayCut(closed),issues=[],days=new Map(),leave=new Set()
 const rows=[...employment.jobs,...options.extra||[]].map((item,i)=>{
  const d=options.decisions?.[i]||{},j={...item,...d}
  const cue=medDraft(j)
  const type=j.mbKind??cue.kind,reasons=[]
  j.mbPercent??=cue.percent
  const r={index:i+1,type,reasons,used:0,overlap:0,absence:0}
  if(type==='ignore')return r
  if(cue.matches)r.cue={...cue,kindSource:d.mbKind!=null?'manual':'text',rateSource:d.mbPercent!=null?'manual':'text'}
  if(!Object.hasOwn(kinds,type))reasons.push('请选择轮转、休假或排除')
  const start=dayIndex(j.startDay),end=j.current?last:dayIndex(j.endDay)
  if(start==null||end==null||end<start||last==null||start>last)reasons.push('核对完整起止日及截止月')
  if(j.current&&d.current!==true)reasons.push('须确认仍在岗')
  if(item.detached&&!d.body?.trim())reasons.push('请核对分栏内容与日期')
  const units=Math.round(Number(j.mbPercent)*100)
  if(type!=='leave'){
   if(j.region!=='au')reasons.push('须在澳洲监督执业')
   if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(j.mbPercent)||!(units>0&&units<=10000))reasons.push('请按证明输入大于 0 至 100 的全职比例')
  }
  const draft=j.mbLeave??roleLeaveDraft(item,true)
  if(type!=='leave'&&draft.trim()){
   if(draft.includes('待核 · 第 '))reasons.push('本段休假日期待核，请修正工作记录中的待核行')
   else if(start!==null&&end!==null)r.breaks=absences(draft,start,end,reasons)
  }
  if(preview){
   if(item.invalid||item.ambiguousDay||item.conflict||item.detached)reasons.push('原文日期、岗位或工时待核')
   if(type!=='leave'&&!rotationContext(j.body))reasons.push('请确认属于医疗监督执业')
  }else if(j.mbProof!=='yes')reasons.push('监督或休假证明待核')
  if(reasons.length){
   issues.push('第 '+r.index+' 段'+(type==='leave'?'休假未能扣除':'未核实，请补全或明确排除')+'，暂停带入')
   return r
  }
  r.start=iso(start);r.end=iso(Math.min(end,last))
  for(let n=start;n<=Math.min(end,last);n++){
   if(type==='leave'){leave.add(n);continue}
   const claims=days.get(n)||[]
   if(r.breaks?.some(b=>b.from<=iso(n)&&b.to>=iso(n)))r.absence++
   else claims.push({index:i+1,type,units})
   days.set(n,claims)
  }
  return r
 })
 const timeline=[],sums={medicine:0,surgery:0,emergency:0,other:0}
 let total=0,overlap=0,absent=0
 for(const [n,claims] of [...days].sort(([a],[b])=>a-b)){
  const date=iso(n)
  if(!claims.length||leave.has(n)){
   absent++
   for(const c of claims)rows[c.index-1].absence++
   timeline.push({date,type:'leave',units:0})
   continue
  }
  // Concurrent posts require confirmation. Do not allocate a day to a
  // core rotation based on the ordering of the submitted documents.
  if(claims.length!==1){
   overlap++
   for(const c of claims)rows[c.index-1].overlap++
   timeline.push({date,type:'overlap',units:0})
   continue
  }
  const c=claims[0]
  rows[c.index-1].used++
  sums[c.type]+=c.units
  total+=c.units
  timeline.push({date,...c})
 }
 if(overlap)issues.push('有 '+overlap+' 天岗位重叠，暂不计入。请按证明拆分并核实。')
 const counted=timeline.filter(v=>v.units)
 if(!counted.length&&absent)issues.push('扣除休假后无实际监督执业日期，请核对证明')
 const inputs={}
 const parts=Object.fromEntries(Object.entries(sums).map(([k,n])=>[k,weeks(n)]))
 if(!preview&&counted.length&&!issues.length){
  inputs.gate_MedBA_start=counted[0].date
  inputs.gate_MedBA_end=counted.at(-1).date
  inputs.gate_MedBA_supervision=weeks(total)
  if(p.gate_MedBA_entry==='standard'&&p.gate_MedBA_mix==='core'){
   for(const [k] of coreRotations)inputs['gate_MedBA_'+k]=parts[k]
  }
 }
 const progress=!preview&&counted.length&&!issues.length?medProgress(timeline,p.gate_MedBA_entry==='standard'&&p.gate_MedBA_mix==='core'):null
 return {rows,issues,inputs,timeline,parts,overlap,absent,total:weeks(total),progress}
}
export function medControls(d,o,periods,ongoing,{control,change,make},job={}){
 const panel=make(d,'div')
 panel.dataset.medWork='1'
 const read=()=>medDraft({...job,...o})
 const hint=make(panel,'small','')
 const cue=read()
 const pct=control(panel,'本段证明上的全职比例（%）','number',o.mbPercent??cue.percent,v=>change(o,'mbPercent',v))
 pct.max='100';pct.step='0.01'
 const kind=control(panel,'澳洲监督执业分段',{'':'待确认',...kinds},o.mbKind??cue.kind,v=>{pct.parentElement.hidden=['leave','ignore'].includes(v);change(o,'mbKind',v)})
 pct.parentElement.hidden=['leave','ignore'].includes(kind.value)
 const scoped=make(panel,'div')
 roleLeaveSources(scoped,job,make)
 const leave=control(scoped,'本轮转不计入的休假或未执业日期（选填，每行一天或一段，含首尾）','textarea',o.mbLeave??roleLeaveDraft(job,true),v=>change(o,'mbLeave',v))
 leave.dataset.medLeave='1'
 leave.placeholder='2025-09-01 至 2025-10-06'
 make(scoped,'small','按证明核实实际执业周数。这里只扣本岗位。跨全部岗位的休假请另列一段，重复日期不重复扣。可修正自动带入的日期。')
 const sync=()=>{scoped.hidden=leave.disabled=['leave','ignore'].includes(kind.value)}
 sync();kind.addEventListener('change',sync)
 const proof=control(panel,'已核实监督执业或休假证明，含获批岗位、督导、执业期间、休假与全职比例',{'':'待核',yes:'已核实',no:'缺件'},o.mbProof,v=>change(o,'mbProof',v))
 const update=()=>{
  const next=read()
  if(o.mbKind==null)kind.value=next.kind||''
  if(o.mbPercent==null)pct.value=next.percent||''
  pct.parentElement.hidden=['leave','ignore'].includes(kind.value)
  sync()
  hint.textContent=[next.kind?'原文科别 · '+kinds[next.kind]:next.kindConflict?'科别不明确，请逐段核对':'',next.percent?'原文全职比例 '+next.percent+'%':next.rateConflict?'全职比例不明确，请核对':'','仅在本人核实后计入，不从周工时推定全职比例。'].filter(Boolean).join(' · ')
 }
 update()
 const reset=()=>{
  proof.value='';proof.syncMaterial?.();change(o,'mbProof','')
 }
 for(const el of [kind,pct,leave,ongoing,...Object.values(periods)].filter(Boolean))el.addEventListener(el.type==='number'?'input':'change',reset,true)
 for(const [input,key] of [[periods.body,'body'],[leave,'mbLeave']]){
  input?.addEventListener('input',()=>{
   o[key]=input.value
   update()
   reset()
  })
  input?.addEventListener('change',update)
 }
}
export function medView(parent,r,{section,make}){
 const box=section(parent,'澳洲监督执业 · 逐日试算',true)
 if(r.issues.length)make(box,'strong','监督执业周数待核 · 请先处理下方记录')
 else make(box,'strong',r.total+' / 47 全职等值周 · 扣除休假 '+r.absent+' 天 · 重叠待核 '+r.overlap+' 天')
 if(!r.issues.length)make(box,'p',Object.entries(r.parts).map(([k,v])=>kinds[k]+' '+v+' 周').join(' · '))
 make(box,'small','在「修正课程与工作记录」逐段核对实际日期、工作地区和证明上的全职比例。轮转内休假仅扣本段，单列休假覆盖所有岗位。在职仅计至最后完整月。按日历日比例折算，汇总后向下保留两位，实际以督导证明为准。')
 for(const [key,step] of Object.entries(r.progress||{})){
  const label=(key==='total'?'监督执业':kinds[key])+' · '+step.minimum+' 周'
  make(box,'p',label+(step.date?' · 累计达到日 '+step.date:' · 尚差 '+step.remainingDays+' 个全职等值日'))
 }
 if(r.progress)make(box,'small','按已核实的分段累计，达到 47 周后仍须另核 12 个月监督期、报告和注册要求。')
 for(const t of r.issues)make(box,'p',t,'warn')
 for(const row of r.rows)for(const b of row.breaks||[])make(box,'small','第 '+row.index+' 段 · 仅本岗位排除 '+b.from+' 至 '+b.to)
 for(const row of r.rows)make(box,'p','第 '+row.index+' 段 · '+(kinds[row.type]||'待核')+' · '+(row.reasons.join('、')||(r.issues.length?'待整体验证':row.start?row.start+' 至 '+row.end+(row.type==='leave'?'':' · 采用 '+row.used+' 天 · 休假 '+row.absence+' 天 · 重叠 '+row.overlap+' 天'):'已排除')))
}
