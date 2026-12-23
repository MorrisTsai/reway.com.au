import {dayIndex,mergedService} from './acs-days.js'
export const recognised=["Bangladesh","Belgium","Canada","Denmark","Fiji","Finland","France","Georgia","Germany","Greece","Hong Kong","India","Iran","Ireland","Italy","Jordan","Kiribati","Malaysia","Netherlands","New Zealand","Norway","Pakistan","Papua New Guinea","Philippines","Romania","Singapore","South Africa","Sri Lanka","Sweden","Ukraine","United Kingdom","United States of America"]
const pages={
 "master": "www.amsa.gov.au/qualifications-training/stcw-international-certificates/get-new-stcw-certificate/master-unlimited",
 "chief": "www.amsa.gov.au/qualifications-training/stcw-international-certificates/get-new-stcw-certificate/chief-mate",
 "deck": "www.amsa.gov.au/qualifications-training/stcw-international-certificates/get-new-stcw-certificate/watchkeeper-deck",
 "engineer": "www.amsa.gov.au/qualifications-training/international-qualifications/engineer-class-1",
 "second": "www.amsa.gov.au/qualifications-training/international-qualifications/engineer-class-2",
 "watch": "www.amsa.gov.au/qualifications-training/international-qualifications/engineer-watchkeeper"
}
export const seaPaths={
 master:{standard:'常规航行值班',senior:'大副或船长缩短途径'},
 chief:{officer:'甲板高级船员'},
 deck:{cadet:'澳洲认可学员课程',overseas:'境外或非认可航前训练',rating:'综合或合资格甲板水手',work:'在职积累或无航前训练'},
 engineer:{standard:'轮机值班或二级证',first:'第一轮机员经历',third:'三级及二级证组合'},
 second:{watch:'轮机值班证',third:'合资格三级证'},
 watch:{cadet:'轮机学员',trainee:'受训轮机员',third:'合资格三级证'}
}
const labels={total:'合资格海龄',long:'其中航程至少 24 小时',large:'其中至少 1500 GT',advanced:'其中持规定澳发高级证书',command:'其中持规定澳发高级证书并任大副或船长',study:'长航程中受监督见习值班',oic:'长航程中负责或见习航行值班',power:'其中至少 3000 kW',class2:'其中持二级证',first:'其中至少 3000 kW、持二级证并任第一轮机员',high:'其中至少 3000 kW 且持二级证',class3:'其中持规定三级证',same:'其中推进类型一致',supervised:'其中受监督轮机值班'}
export function seaNeeds(rank,path){
 if(!Object.hasOwn(seaPaths,rank)||!Object.hasOwn(seaPaths[rank],path))return {}
 if(rank==='master')return path==='standard'?{total:1080,long:720,large:180,advanced:360}:{total:720,large:180,command:360}
 if(rank==='chief')return {total:360}
 if(rank==='deck')return {total:path==='cadet'?540:path==='work'?1080:720,long:360,[path==='work'?'oic':'study']:180}
 if(rank==='engineer')return path==='standard'?{total:1080,power:360,class2:360}:path==='first'?{total:720,first:360}:{total:1260,high:540,class3:720}
 if(rank==='second')return {total:path==='watch'?360:720,same:270}
 return path==='third'?{total:182}:{total:252,supervised:182}
}
const prefix='gate_AMSA_'
const route=(rank,path)=>prefix+rank+'_'+path+'_'
export function marineFields(name,{choose,yes,min,is,field,notes,link}){
 link('www.amsa.gov.au/qualifications-training/stcw-international-certificates/about-stcw/stcw-australia/recognised-countries')
 link('www.amsa.gov.au/qualifications-training/stcw-international-certificates/cost-sea-service-and-medical-fitness/calculate-sea-service-stcw')
 choose('flag','海外适任证签发地（非国籍或船旗）',{...Object.fromEntries(recognised.map(v=>[v,v])),pending:'未列入或待核'},is('issuer','other'))
 for(const [key,label] of [['cocFrom','现有适任证生效日'],['cocUntil','现有适任证到期日'],['request','拟提交移民评估日']])field(key,label,{date:true})
 choose('method','海龄核对依据',{reference:'按澳洲发证标准对照',letter:'已有 AMSA 对此等级海龄的书面核定',pending:'资格对应或特殊船型待核'})
 yes('decision','已核对书面核定的等级、时段及适用范围',is('method','letter'))
 const active=rank=>p=>is('rank',rank)(p)&&is('method','reference')(p)
 for(const [rank,paths] of Object.entries(seaPaths)){
  if(!ranksFor(name).includes(rank))continue
  link(pages[rank])
  choose(rank+'Route','澳洲发证标准 · 海龄途径',paths,active(rank))
  for(const path of Object.keys(paths)){
   const when=p=>active(rank)(p)&&is(rank+'Route',path)(p)
   for(const [k,n] of Object.entries(seaNeeds(rank,path)))min(rank+'_'+path+'_'+k,labels[k],n,'天',when,36525,1)
  }
 }
 if(ranksFor(name).includes('deck')){
  const deck=active('deck')
  for(const [k,label,n] of [['lookout','瞭望',100],['light','日间',100],['dark','夜间',100],['watchHours','监督下值班',180],['shift','最短相关班次',4]])min(k,label,n,'小时',deck,k==='shift'?24:50000,0.5)
  yes('course','已核对应航前训练、船上训练及适用 TAGS 记录',deck)
  field('pre','航前训练完成日',{date:true},p=>deck(p)&&is('deckRoute','cadet','overseas','rating')(p))
 }
 if(ranksFor(name).includes('watch'))min('cadetYears','轮机学员经历',3,'年',p=>active('watch')(p)&&is('watchRoute','cadet')(p),80,0.1)
 if(ranksFor(name).includes('second'))yes('extraTraining','已完成 A-III/1 轮机值班课程及 STCW 基础安全训练',p=>active('second')(p)&&is('secondRoute','third')(p))
 notes.push('移民评估由 AMSA 核定境外资格与海龄。澳洲发证标准仅作对照，不能据此认定境外证书等值或直接拒绝。每 24 小时至少工作 8 小时计一天，30 天折一月。特殊船型及非连续值勤另核。')
}
export const ranksFor=name=>name==="Ship's Engineer"?['engineer','second','watch']:name==="Ship's Master"?['master']:['chief','deck','master']
export function marineChecks(get,issues,details){
 const rank=get('rank'),path=get(rank+'Route'),date=get('request')
 if(get('issuer')==='other'&&!recognised.includes(get('flag')))issues.push('未确认 AMSA 承认的 STCW 签发地')
 if([date,get('cocFrom'),get('cocUntil')].every(v=>dayIndex(v)!==null)){
  if(date<get('cocFrom')||date>get('cocUntil'))issues.push('申请日不在适任证有效期内')
  if(date===get('cocUntil'))issues.push('适任证当日届满，须另核')
 }
 if(get('method')!=='reference')return
 const read=k=>+get(rank+'_'+path+'_'+k)
 for(const k of Object.keys(seaNeeds(rank,path))){
  if(Number.isFinite(read(k))&&!Number.isInteger(read(k)))issues.push(labels[k]+'请填完整服务日')
  if(k!=='total'&&read(k)>read('total'))issues.push(labels[k]+'超过总海龄')
  if(['study','oic'].includes(k)&&read(k)>read('long'))issues.push('值班天数超过长航程天数')
 }
 if(rank==='engineer'&&path==='third'&&read('high')+read('class3')>read('total'))issues.push('二级与三级证期间有重叠，请按实际持证时段核实')
 if(rank==='deck'&&path!=='work'&&dayIndex(get('pre'))!==null&&dayIndex(date)!==null){
  if(date<=get('pre'))issues.push('航前训练尚未在申请前完成')
  else if(read('total')>dayIndex(date)-dayIndex(get('pre'))-1)issues.push('海龄超过航前训练完成后可用日数')
 }
 if(read('total')>0)details.push('澳洲发证海龄对照 · '+Math.floor(read('total')/30)+' 个月 '+read('total')%30+' 天，非移民评估结论')
}

export function voyageHints(text){
 const result={}
 for(const [key,re] of [
  ['gt',/(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:GT\b|gross tons?\b|总吨|總噸)/ig],
  ['kw',/(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:kW\b|千瓦)/ig],
  ['daily',/(\d+(?:\.\d+)?)\s*(?:h|hours?|hrs?)\s*(?:\/\s*day|daily|per day)/ig],
  ['voyage',/(\d+(?:\.\d+)?)\s*[- ]?(?:h|hours?|hrs?)\s*(?:voyage|passage)/ig]
 ]){
  const values=[...new Set([...text.matchAll(re)].map(m=>+m[1].replaceAll(',','')))]
  if(values.length===1)result[key]=String(values[0])
 }
 return result
}
const iso=d=>new Date(d*86400000).toISOString().slice(0,10)
const values=(obj,fn)=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,fn(v,k)]))
export function seaAnalysis(p,entries,closed){
 const rank=p.gate_AMSA_rank,path=p[prefix+rank+'Route'],needs=seaNeeds(rank,path)
 const deck=['master','chief','deck'].includes(rank)
 const date=dayIndex(p.gate_AMSA_request),pre=dayIndex(p.gate_AMSA_pre)
 const until=Math.min(date===null?Infinity:date-1,Date.UTC(+closed.slice(0,4),+closed.slice(5),0)/86400000)
 const enabled=p.gate_AMSA_method==='reference'&&!!needs.total
 const rows=entries.map((entry,i)=>{
  const j={...voyageHints(entry.body||''),...entry}
  const issues=[],from=dayIndex(j.startDay),to=dayIndex(j.endDay)
  let start=from,end=Math.min(until,to)
  if(!enabled)issues.push('请先选择澳洲发证对照及海龄途径')
  if(date===null)issues.push('缺申请日')
  if(from===null||to===null||to<from)issues.push('请核对实际上下船日')
  if(entry.detached)issues.push('日期与职责未绑定，请单独补录此段')
  if(rank==='deck'&&path!=='work'){
   if(pre===null)issues.push('缺航前训练完成日')
   else start=Math.max(start,pre+1)
  }
  if(end<start)issues.push('在适用日期内无完整服务日')
  if(!(Number(j.daily)>=8&&Number(j.daily)<=24))issues.push('未核实每 24 小时至少工作 8 小时')
  if(j.seaVerified!=='yes')issues.push('缺逐日工作、职务、证书与船舶证明')
  const senior=j.advanced==='yes',command=j.command==='yes'
  const long=Number.isFinite(+j.voyage)&&+j.voyage>=24,large=+j.gt>=1500,power=+j.kw>=3000,same=j.propulsion==='yes'
  const class2=j.held==='class2',class3=j.held==='class3',watch=j.held==='watch'
  if(deck){
   if(!Number.isFinite(+j.gt)||!(+j.gt>=500))issues.push('未核足 500 GT')
   if((rank==='chief'||rank==='master'&&path==='senior')&&!long)issues.push('未核足 24 小时航程')
   if(rank==='master'&&j.nav!=='charge')issues.push('缺负责航行值班证明')
   if(rank==='chief'&&!['charge','officer'].includes(j.nav))issues.push('须以甲板高级船员任职')
   if(rank==='deck'&&!['charge','under','officer','deck'].includes(j.nav))issues.push('缺甲板职责')
  }else if(enabled){
   if(!Number.isFinite(+j.kw)||!(+j.kw>=750))issues.push('未核足 750 kW')
   if(rank==='engineer'){
    if(!same||!['charge','first'].includes(j.engineDuty))issues.push('须负责轮机值班且推进类型一致')
    if(path==='standard'&&!watch&&!class2)issues.push('须持轮机值班证或二级证')
   }
   if(rank==='second'&&!(path==='third'?class3:watch)||rank==='watch'&&path==='third'&&!class3)issues.push('持证类别不符')
  }
  const flags={total:true,long,large,advanced:senior,command:command&&senior,study:long&&j.nav==='under',oic:long&&['charge','under'].includes(j.nav),power,class2,first:power&&class2&&j.engineDuty==='first',high:power&&class2,class3,same,supervised:j.engineDuty==='under'}
  return {source:i+1,from:j.startDay,to:j.endDay,start,end,flags,issues,days:0,overlap:0}
 })
 // Split at every boundary. Do not combine attributes from overlapping vessels.
 const edges=[...new Set(rows.filter(r=>!r.issues.length).flatMap(r=>[r.start,r.end+1]))].sort((a,b)=>a-b)
 const periods=[],counts=values(needs,()=>0)
 for(let i=1;i<edges.length;i++){
  const start=edges[i-1],end=edges[i]-1,days=end-start+1
  const active=rows.filter(r=>!r.issues.length&&r.start<=start&&r.end>=end)
  if(!active.length)continue
  const sources=active.map(r=>r.source)
  const keys=active.length===1?Object.keys(needs).filter(k=>active[0].flags[k]):[]
  for(const row of active)row[active.length===1?'days':'overlap']+=days
  for(const key of keys)counts[key]+=days
  periods.push({from:iso(start),to:iso(end),sources,days,keys})
 }
 const checks=Object.entries(needs).map(([k,n])=>({key:route(rank,path)+k,label:labels[k],need:n,count:counts[k],gap:Math.max(0,n-counts[k])}))
 return {rank,path,enabled,rows,periods,checks,days:counts.total||0}
}
export function maritimeInputs(r){
 if(!r.enabled||!r.days||r.rows.some(row=>row.overlap))return {}
 return Object.fromEntries(r.checks.map(c=>[c.key,c.count]))
}


export function seaControls(d,o,j,p,periods,{control,make,change}){
 const rank=p.gate_AMSA_rank,path=p[prefix+rank+'Route']
 const hints=voyageHints(o.body??j.body??'')
 const options={'':'待核',yes:'是',no:'否'}
 const inputs={}
 const item=(key,label,kind='number')=>{
  inputs[key]=control(d,label,kind,o[key]??hints[key],v=>change(o,key,v))
 }
 make(d,'small','只填写实际连续值勤的完整日。休假、工时不足、换船、换证及职务变动请分段。数值来自原文时请核实。')
 item('daily','每 24 小时实际最低工时')
 if(['master','chief','deck'].includes(rank)){
  item('gt','船舶总吨 GT')
  item('voyage','本段最短航程（小时）')
  item('nav','甲板职务',{'':'待核',charge:'负责航行值班 OICNW',under:'受监督见习航行值班',officer:'其他甲板高级船员',deck:'其他甲板职务'})
  if(rank==='master'){
   item('advanced','本段持澳发 Chief Mate、Chief Mate <3000 GT 或 Master <3000 GT',options)
   if(path==='senior')item('command','任大副或船长',options)
  }
 }else if(['engineer','second','watch'].includes(rank)){
  item('kw','主推进功率 kW')
  item('held','服务当时证书',{'':'待核',watch:'Engineer Watchkeeper 或适用等值证',class2:'Engineer Class 2',class3:'合资格 Class 3（含适用签发日期限制）',other:'其他或受训中'})
  item('engineDuty','轮机职责',{'':'待核',charge:'负责轮机值班',first:'第一轮机员并负责值班',under:'轮机员监督下值班',other:'其他合资格训练或服务'})
  if(rank!=='watch')item('propulsion','推进类型与目标证书一致',options)
 }
 const proof=control(d,'已核实本段每个服务日、职责、船型、船公司函与路径要求的持证范围',options,o.seaVerified,v=>change(o,'seaVerified',v))
 for(const el of [...Object.values(inputs),...Object.values(periods)])el.addEventListener(el.type==='number'?'input':'change',()=>{
  if(el===periods.body)for(const k of ['gt','kw','daily','voyage'])if(inputs[k])inputs[k].value=o[k]=voyageHints(o.body)[k]||''
  proof.value='';change(o,'seaVerified','')
 })
}
export function seaReport(parent,s,{make}){
 make(parent,'h3','AMSA · 海上服务逐日对照')
 if(!s.enabled){make(parent,'p','选择澳洲发证对照、证书等级及对应海龄途径后可核算。已有核定函时请以核定函为准。');return}
 make(parent,'p','已核实 '+s.days+' 天 · '+Math.floor(s.days/30)+' 个月 '+s.days%30+' 天。计至申请前一天及最后完整月两者中较早者。')
 for(const c of s.checks)make(parent,'p',c.label+' · '+c.count+' / '+c.need+' 天'+(c.gap?'，尚差 '+c.gap+' 天':''),c.gap?'warn':'')
 for(const row of s.rows)make(parent,'p','第 '+row.source+' 段 · '+row.days+' 天'+(row.overlap?' · 暂扣重叠 '+row.overlap+' 天':'')+' '+row.issues.join('、'),row.overlap||row.issues.length?'warn':'')
 for(const v of s.periods)make(parent,'small',v.from+' 至 '+v.to+' · '+v.days+' 天 · 第 '+v.sources.join('、')+' 段 · '+(v.keys.map(k=>labels[k]).join('、')||'重叠待核'))
}


// Calendar evidence only. No certificate, route or service proof inferred.
export function voyagePreview(name,entries,jobs,closed){
 const engine=name==="Ship's Engineer"
 const limit=Date.UTC(+closed.slice(0,4),+closed.slice(5),0)/86400000
 const rows=entries.map((entry,i)=>{
  const hints=voyageHints(entry.body||''),issues=[]
  const start=dayIndex(entry.startDay),to=dayIndex(entry.endDay)
  const end=to===null?null:Math.min(limit,to)
  if(!jobs[i].related||entry.detached||entry.negative)issues.push('核对船上职责')
  if(start===null||end===null||entry.ambiguousDay||end<start)issues.push('核对实际上下船日期及截止日')
  if(entry.leaveRows?.length)issues.push('核对离船及休假期间')
  const dated=!issues.length
  if(!(+(engine?hints.kw:hints.gt)>0))issues.push(engine?'核对推进功率':'核对船舶总吨')
  if(!(hints.daily>0&&hints.daily<=24))issues.push('核对每日工时')
  if(!engine&&!(hints.voyage>0))issues.push('核对航程时长')
  return {job:i+1,hints,issues,start,end,dated,days:0,overlap:0}
 })
 const valid=rows.filter(r=>r.dated)
 const edges=[...new Set(valid.flatMap(r=>[r.start,r.end+1]))].sort((a,b)=>a-b)
 let days=0,overlap=0
 for(let i=1;i<edges.length;i++){
  const n=edges[i]-edges[i-1],active=valid.filter(r=>r.start<=edges[i-1]&&r.end>=edges[i-1])
  if(active.length===1){days+=n;active[0].days+=n}
  if(active.length>1){overlap+=n;for(const r of active)r.overlap+=n}
 }
 const paths=ranksFor(name).flatMap(rank=>Object.entries(seaPaths[rank]).map(([path,title])=>({
  rank,title,needs:Object.entries(seaNeeds(rank,path)).map(([key,need])=>({label:labels[key],need}))
 })))
 return {days,overlap,rows,paths}
}

// This is the post-degree professional experience check, not sea service
// or points. Only combine confirmed blocks with other confirmed blocks.
export function surveyorService(entries,dates,closed){
 const start=dayIndex(dates.exact)
 const boundary=m=>/^(?:19|20)\d\d-(?:0[1-9]|1[0-2])$/.test(m)?Date.UTC(+m.slice(0,4),+m.slice(5)-1,1)/86400000:null
 const next=m=>boundary(m)===null?null:Date.UTC(+m.slice(0,4),+m.slice(5),1)/86400000
 const after=start===null?next(dates.completion):start+1,until=next(closed)-1
 const candidates=[],confirmed=[]
 const rows=entries.map((j,i)=>{
  const issues=[]
  const a=j.startDay?dayIndex(j.startDay):boundary(j.start)
  const b=j.current?until:j.endDay?dayIndex(j.endDay):next(j.end)===null?null:next(j.end)-1
  if(after===null)issues.push(dates.issue||'请核对适用学位的授予日')
  if(a===null||b===null||a>b||j.ambiguousDay||j.invalid)issues.push('任职日期待核')
  if(j.detached||j.conflict||j.negative||j.reference==='no'||j.reference!=='yes'&&j.related!=='direct')issues.push('相关专业职责待核')
  if(j.paid!=='yes'||!(j.hours>0&&j.hours<=168)||j.proof==='no')issues.push('薪酬、工时及证明待核')
  if(j.leaveRows?.length)issues.push('请拆分并核对休假时段')
  if(j.current&&j.reasons?.some(v=>v.includes('仍在职')))issues.push('请确认仍在职')
  const from=Math.max(a,after),to=Math.min(b,until)
  if(!issues.length&&from>to)issues.push('不在学位后可核对期间内')
  const ready=!issues.length&&j.verified
  if(!issues.length){
   const span={from,to,index:i+1}
   candidates.push(span)
   if(ready)confirmed.push(span)
  }
  return {job:i+1,issues,ready,approximate:!j.startDay||!j.current&&!j.endDay,
   from:issues.length?'':iso(from),to:issues.length?'':iso(to)}
 })
 const sum=list=>mergedService(list.sort((a,b)=>a.from-b.from||a.to-b.to),after??Infinity,[96])
 const preview=sum(candidates),checked=sum(confirmed)
 return {rows,preview,checked,after:after===null?'':iso(after),until:iso(until),
  approximate:start===null||rows.some(r=>r.approximate&&r.from),gap:Math.max(0,96-preview.months)}
}
export function surveyorSummary(s){
 if(!s.after)return '请核对相关学位及授予日期，暂不计算学位后专业经验。'
 return '学位后经验 · 从 '+s.after+' 起，重叠日期只算一次。'+(s.approximate?'部分日期仅到月，按月估算。':'')+
  '累计 '+s.preview.days+' 天，按连续区间分别取整，共 '+s.preview.months+' / 96 个月。'+
  (s.gap?'试算尚差 '+s.gap+' 个月。':'试算达到八年的日期为 '+s.preview.milestones[96]+'。')
}

