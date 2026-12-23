import {dayIndex} from './acs-days.js'
import {acsProofFields} from './acs-policy.js'
const modes={staff:'受雇',agency:'劳务派遣',self:'自雇',unavailable:'无法取得工作证明',freelance:'自由职业或独立承包'}
const requirements=[]
acsProofFields({
 work:()=>true,is:(_, ...options)=>mode=>options.includes(mode),
 yes:(key,label,when)=>requirements.push({key,label,when}),
 min:(key,label,min,unit,when)=>requirements.push({key,label,min,when})
})
const rowField=(mode,key)=>'acsMix_'+mode+'_'+key
export function mixedEvidence(j){
 const mode=Object.hasOwn(modes,j.acsType)?j.acsType:''
 const issues=[],details=[]
 if(!mode)issues.push('请选择本段工作证明类型')
 for(const {key,label,min,when} of requirements){
  if(!when(mode))continue
  const answer=j[rowField(mode,key)]
  if(min){
   if(!Number.isSafeInteger(+answer)||+answer<min)issues.push(label+'须为至少 '+min+' 种的整数')
   else details.push(label+' '+answer+' 种')
  }else if(answer==='yes')details.push(label+' · 符合（本人已核實）')
  else issues.push((answer==='no'?'缺件或不符合 · ':'待核 · ')+label)
 }
 return {mode,label:modes[mode]||'未选类型',issues,details}
}
const alternate=['self','freelance','unavailable']
const coverage={unavailable:'同一机构主管连续共事',self:'客户证明连续覆盖',freelance:'客户证明连续覆盖'}
export function alternateDates(j,mode,asOf,submission){
 if(!alternate.includes(mode))return null
 const get=k=>j['acs_'+mode+'_'+k]||''
 const issues=[],details=[]
 const from=get('from'),to=get('to')
 const submit=dayIndex(submission)
 if(from||to){
  const start=dayIndex(j.startDay),end=dayIndex(j.endDay)
  const a=dayIndex(from),b=dayIndex(to)
  const [y,m]=asOf.split('-').map(Number)
  const until=Math.min(Date.UTC(y,m,0)/86400000,submit===null?Infinity:submit-1)
  const last=j.current?until:end===null?null:Math.min(end,until)
  const label=coverage[mode]
  if(a===null||b===null||a>b)issues.push(label+'日期不完整或倒置')
  else if(start===null||last===null||j.ambiguousDay||last<start)issues.push('请核对本段实际任职起止日和截止日')
  else{
   const days=last-start+1,covered=Math.max(0,Math.min(last,b)-Math.max(start,a)+1)
   details.push(label+' '+from+' 至 '+to+' · '+covered+' / '+days+' 天')
   if(covered<days)issues.push(label+'不足 · 缺 '+(days-covered)+' 天，请拆分申报期间或补充证明')
  }
 }
 if(mode!=='freelance'&&(get('signed')||get('witnessed'))){
  const signed=dayIndex(get('signed')),witnessed=dayIndex(get('witnessed'))
  if(signed===null||witnessed===null)issues.push('请补齐声明签署及见证日期')
  else if(signed!==witnessed)issues.push('声明签署与见证不同日')
  else if(submit!==null&&signed>submit)issues.push('声明签署晚于递交日')
  else details.push('声明同日签署及见证 · '+get('signed'))
 }
 return issues.length||details.length?{mode,issues,details}:null
}
// Evidence inventory only. Keep documents, names and payment details out of the form.
const types={
 slip:'工资单 · 雇主名、地址、标志、计薪起止、薪资、税、本人姓名和职称',
 bank:'银行对账单 · 银行抬头或印章、所在地和地址、本人姓名、对应日期与雇主名入账',
 tax:'政府税务记录 · 列明雇主和本人，不采用本人填报的税表',
 insurance:'与工作关联的保险记录 · 列明雇主和本人',
 fund:'退休金或公积金记录 · 列明雇主和本人'
}
const reference={
 company:'公司抬头、雇主名称及地址',website:'公司网址',name:'本人全名',issued:'出信日期',
 dates:'逐职位列出日/月/年起止日，仍在职注明 current 或 till date',
 status:'雇佣性质（全职、兼职或合约等）',hours:'最低每周工时',
 pay:'税前年薪及适用福利',location:'各职位澳洲境内或海外地点',title:'各岗位职称',
 duties:'逐职位分条说明实际职责，多岗位附任职表及各段日期',
 signature:'公司授权人签署，电子签名附身份验证证书',
 contact:'签署人全名、职位、电话及工作邮箱（非个人邮箱）'
}
export function employmentMode(p){
 return (['general','rpl'].includes(p.acsPath)||p.acsPath==='post'&&p.post==='days')&&['mixed',...Object.keys(modes)].includes(p.gate_ACS_mode)?p.gate_ACS_mode:''
}
const rowKey=(side,key)=>'acsPay_'+side+'_'+key
export function employmentProof(j,mode){
 const items={...reference}
 if(mode==='agency')items.host='由实际接收工作的单位出信'
 const missing=Object.keys(items).filter(k=>j['acsRef_'+k]!=='yes').map(k=>items[k])
 const issues=[]
 if(missing.length)issues.push('证明信缺 '+missing.length+' 项核对')
 const payments=['start','end'].map(side=>{
  const ongoing=side==='end'&&j.current
  const label=side==='start'?'入职':ongoing?'在职近期':'离职'
  // For a partial month the ledger rounds to the first/last full month.
  // Compare payment evidence to the actual dates, never the rounded dates.
  const month=ongoing?'':j[side+'Day']?.slice(0,7)||j[side]||''
  const selected=Object.keys(types).filter(k=>['employer','external'].includes(j[rowKey(side,k)]))
  const external=selected.some(k=>j[rowKey(side,k)]==='external')
  const matched=j[rowKey(side,'match')]==='yes'&&(ongoing||!!month)
  if(selected.length<2)issues.push(label+'需至少两种不同薪资凭证')
  if(!external)issues.push(label+'缺雇主以外来源')
  if(!matched)issues.push(label+'凭证期间及雇主待核')
  return {side,label,month,count:selected.length,selected,external,matched}
 })
 return {mode,missing,items:Object.keys(items).length,payments,issues,ready:!issues.length}
}
export function employmentInputs(entries,p){
 const mode=employmentMode(p)
 const used=entries.filter(e=>e.reference==='yes')
 if(mode==='mixed'||alternate.includes(mode)||!mode||!used.length||used.some(e=>!e.verified||!e.acsProof?.ready||e.acsProof.mode!==mode))return {}
 const n=i=>Math.min(...used.map(e=>e.acsProof.payments[i].count))
 return {gate_ACS_start:n(0),gate_ACS_end:n(1),gate_ACS_reference:'yes',gate_ACS_external:'yes',...(mode==='agency'?{gate_ACS_agency:'yes'}:{})}
}
export function employmentIssues(entries,p,issues,details){
 const selected=employmentMode(p)
 if(!selected)return
 const mixed=selected==='mixed'
 if(mixed&&!entries.some(e=>e.reference!=='no'))issues.push('ACS 混合经历 · 请在工作记录中添加并核对申报岗位')
 for(const [i,e] of entries.entries()){
  const mode=mixed?e.acsMixed?.mode:selected
  if(mixed&&e.reference!=='no'){
   const label='ACS 工作第 '+(i+1)+' 段 · '+(e.acsMixed?.label||'未选类型')
   if(!e.acsMixed)issues.push(label+' · 请逐段核对证明')
   else{
    details.push(label+' · 已核 '+e.acsMixed.details.length+' 项，待处理 '+e.acsMixed.issues.length+' 项')
    issues.push(...e.acsMixed.issues.map(v=>label+' · '+v))
    details.push(...e.acsMixed.details.map(v=>label+' · '+v))
   }
   if(e.proof!=='yes'||e.reference!=='yes'||e.eligibility!=='yes')issues.push(label+' · 请核对工作证据、职责相关性和专业层级')
  }
  if(e.reference!=='no'&&e.acsDates?.mode===mode){
   const prefix='ACS 工作第 '+(i+1)+' 段 · '
   issues.push(...e.acsDates.issues.map(v=>prefix+v))
   details.push(...e.acsDates.details.map(v=>prefix+v))
  }
  if(e.reference==='no'||!e.acsProof||e.reference!=='yes'&&!e.qualified&&e.proof!=='yes')continue
  const proof=e.acsProof
  const label='ACS 工作第 '+(i+1)+' 段'
  if(e.proof==='yes')details.push(label+' · 工作证据符合（本人已核實）')
  if(!proof.ready||proof.mode!==mode)continue
  for(const v of proof.payments){
   details.push(label+' · '+v.label+' '+v.month+' · '+v.count+' 类 · '+(v.external?'含外部来源':'外部来源待核'))
   const n=mixed?e[rowField(mode,v.side)]:p['gate_ACS_'+v.side]
   if(n!==''&&n!=null&&+n>v.count)issues.push(label+' · '+v.label+'凭证类型少于所报最低种数')
  }
 }
}
export function employmentView(box,data,make){
 if(!data.payments.some(v=>v.count||v.matched)&&data.missing.length===data.items)return
 make(box,'small','以下为自选材料明细，不影响本人确认的状态。')
 make(box,'p','ACS 证明信已核 '+(data.items-data.missing.length)+' / '+data.items+' 项'+(data.missing.length?' · 待核 '+data.missing.join('、'):''),data.missing.length?'warn':'')
 for(const v of data.payments)make(box,'p',v.label+' '+v.month+' · '+v.count+' 类 · '+(v.external?'含外部来源':'缺外部来源')+' · '+(v.matched?'期间已核':'期间待核')+(v.count?' · '+v.selected.map(k=>types[k].split(' · ')[0]).join('、'):''),v.count<2||!v.external||!v.matched?'warn':'')
}

export function employmentControls(d,o,periods,ongoing,{make,control,section,change,resetProof}){
 const mixed=make(d,'div')
 mixed.dataset.acsMixed=''
 mixed.hidden=true
 const select=control(mixed,'ACS · 本段工作证明类型',{'':'请选择',...modes},o.acsType,v=>{
  reset()
  change(o,'acsType',v)
 })
 const fields=make(mixed,'div')
 const datePanels=[]
 const panel=section(d,'ACS · 证明信及薪资凭证明细（选填）')
 panel.dataset.acsProof=''
 make(panel,'small','勾选工作证明符合后无需再填明细。需要逐项检查时只核对原件，不要上传银行流水或输入账号、薪资和真实姓名。按出具方选来源，同类多份只计一次。现金、本人填报的税表不计。十年以上缺件或无所得税地区的替代材料须另核。')
 const checks=[]
 function check(host,key,text){
  const label=make(host,'label',text)
  const el=make(label,'input')
  label.className='acs-attest'
  el.type='checkbox'
  el.checked=o[key]==='yes'
  el.addEventListener('change',()=>change(o,key,el.checked?'yes':''))
  checks.push([key,el])
  return label
 }
 const letter=section(panel,'工作证明信 · 逐项核对')
 for(const [key,text] of Object.entries(reference))check(letter,'acsRef_'+key,text)
 check(letter,'acsRef_host','派遣 · 由实际接收工作的单位出信').dataset.acsHost=''
 for(const side of ['start','end']){
  const group=section(panel,side==='start'?'入职凭证':'离职或仍在职近期凭证')
  for(const [key,label] of Object.entries(types)){
   const k=rowKey(side,key)
   const el=control(group,label,{'':'无或未核实',employer:'雇主出具',external:'非雇主出具'},o[k],v=>change(o,k,v))
   checks.push([k,el])
  }
  check(group,rowKey(side,'match'),side==='start'?'所选凭证对应本段雇主和入职期间':'所选凭证对应本段雇主和离职期间，仍在职则已核对近期凭证')
 }
 for(const mode of alternate){
  const group=section(d,'ACS · '+coverage[mode]+'日期核对（选填）')
  datePanels.push(group)
  group.dataset.acsDates=mode
  group.hidden=true
  make(group,'small','已自行核实可留空。填入时需完整覆盖本段，期间有空档请拆分。仍在职请填证明覆盖至哪一天。')
  const dates={from:coverage[mode]+'起日',to:coverage[mode]+'末日'}
  if(mode!=='freelance')Object.assign(dates,{signed:'声明签署日',witnessed:'授权见证人见证日'})
  for(const [key,label] of Object.entries(dates)){
   const k='acs_'+mode+'_'+key
   const input=control(group,label,'date',o[k],v=>change(o,k,v))
   checks.push([k,input])
  }
 }
 const reset=()=>{
  resetProof()
  for(const key of Object.keys(o))if(key.startsWith('acsMix_'))delete o[key]
  fields.replaceChildren()
  delete fields.dataset.mode
  for(const [k,el] of checks){
   if(el.type==='checkbox')el.checked=false
   else el.value=''
   delete o[k]
  }
 }
 for(const el of [...['start','end','body','hours','paid','region','startDay','endDay'].map(k=>periods[k]),ongoing]){
  if(!el?.addEventListener)continue
  el.addEventListener(el.type==='number'?'input':'change',reset,true)
 }
 panel.updateMode=selected=>{
  if(panel.dataset.acsProof&&panel.dataset.acsProof!==selected){
   reset()
   delete o.acsType
   select.value=''
  }
  panel.dataset.acsProof=selected
  mixed.hidden=selected!=='mixed'
  const mode=mixed.hidden?selected:select.value
  if(!mixed.hidden&&mode&&fields.dataset.mode!==mode){
   fields.replaceChildren()
   fields.dataset.mode=mode
   for(const {key,label,min,when} of requirements){
    if(!when(mode))continue
    const k=rowField(mode,key)
    const input=control(fields,label+(min?'（至少 '+min+' 种）':''),min?'number':{'':'待核',yes:'已核实',no:'缺件'},o[k],v=>change(o,k,v))
    if(min)input.step='1'
    input.dataset.acsItem=key
   }
  }
  for(const group of datePanels)group.hidden=group.dataset.acsDates!==mode
  panel.hidden=!mode||alternate.includes(mode)
  panel.querySelector('[data-acs-host]').hidden=mode!=='agency'
 }
}
export function showEmploymentControls(root,p){
 const mode=employmentMode(p)
 for(const panel of root.querySelectorAll('[data-acs-proof]'))panel.updateMode(mode)
}
