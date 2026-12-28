import {sources as aviationSources} from './aviation.js'
import {regions,visaNames,issueText} from './report-copy.js'
import {popular,guide} from './occupation-guide.js'
import {calendarLimits} from './assessment-dates.js'
import {numberLimits} from './number-limits.js'
import {mountCQV} from './cqv-ui.js'
import {reviewVisibility,materialCheck,materialField,materialHint,confirmed,materialCounts} from './materials.js'
import {psaNote} from './provisional.js'
import {unitReference} from './trade-evidence.js'
import {tradeRef} from './trade.js'
import {surveySources} from './survey.js'
import {quantitySources} from './quantity.js'
import {physioSources} from './physio.js'
import {physicsSources} from './physics.js'
import {aopaSources} from './aopa.js'
import {otSources} from './occupational.js'
import {speechSources} from './speech.js'
import {dietSources} from './dietetics.js'
import {veterinarySources,veterinarySearch} from './veterinary.js'
import {programSearch,architectureSources} from './architecture.js'
import {dentalSources} from './dental.js'
import {pharmacySources} from './pharmacy.js'
import {naatiSources} from './naati.js'
import {imagingSources} from './imaging.js'
import {labSources} from './laboratory.js'
import {psychSources} from './psychology.js'
import {aceSources,listSearch} from './childcare.js'
import {socialSources} from './social.js'
import {specialLabel,specialRoutes,specialChecks,training} from './special-routes.js'
import {initialise} from './assessment-record.js'
import {profiles} from './relevance.js'
import {offerFacts} from './confirmed.js'
import {nextActions} from './actions.js'
import {stateLookup,stateFields as stateInputs,stateChecks} from './nominations.js'
import {validitySources} from './criteria.js'
import {activeField,evaluate,rules,ruleVersion,quantifiedMigration} from './rules.js'
import {pointForm,points,scenario,schedule,table,reformPoints,reformScenario,reform,reformNews} from './points.js'
import {routes,verifyEvidence} from './engine.js?v=1.4.2'
import {list} from './sources.js'

const states={
 NSW:'www.nsw.gov.au/visas-and-migration/skilled-visas/skilled-nominated-visa-subclass-190',
 VIC:'liveinmelbourne.vic.gov.au/migrate/skilled-migration-visas/skilled-nominated-visa-subclass-190',
 QLD:'www.migration.qld.gov.au/visa-options/skilled-visas/skilled-workers-living-in-queensland',
 SA:'migration.sa.gov.au/how-to-apply/nomination-requirements',
 WA:'migration.wa.gov.au/our-services-support/state-nominated-migration-program',
 TAS:'www.migration.tas.gov.au/skilled_migration/skilled-workers-and-graduates-living-in-Tasmania/tasmanian-skilled-employment-pathways-tse/accordion/190-tse-minimum-requirements',
 ACT:'www.act.gov.au/migration/skilled-migrants/190-nomination-criteria',
 NT:'australiasnorthernterritory.com.au/move/migrate-to-work/nt-government-visa-nomination/eligibility'
}
const make=(parent,tag,text='',cls='')=>{
 const el=document.createElement(tag)
 el.textContent=text;el.className=cls;parent.append(el);return el
}
const link=(p,label,url)=>{if(surveySources[url])label=surveySources[url];if(quantitySources[url])label=quantitySources[url];if(physioSources[url])label=physioSources[url];if(physicsSources[url])label=physicsSources[url];if(aopaSources[url])label=aopaSources[url];if(otSources[url])label=otSources[url];if(speechSources[url])label=speechSources[url];if(dietSources[url])label=dietSources[url];if(veterinarySources[url])label=veterinarySources[url];if(architectureSources[url])label=architectureSources[url];if(dentalSources[url])label=dentalSources[url];if(pharmacySources[url])label=pharmacySources[url];if(naatiSources[url])label=naatiSources[url];if(imagingSources[url])label=imagingSources[url];if(labSources[url])label=labSources[url];if(psychSources[url])label=psychSources[url];if(aceSources[url])label=aceSources[url];if(socialSources[url])label=socialSources[url];if(url.startsWith('https://training.gov.au/training/details/'))label='培训登记册 · '+url.split('/').at(-2);const a=make(p,'a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
export let evidence
let history,regionData
async function load(){
 const get=async k=>{const r=await fetch(new URL(k+'.json',import.meta.url),{cache:'no-cache'});if(!r.ok)throw Error(k);return r.json()}
 const e=await get('evidence')
 if(!await verifyEvidence(e))throw Error('Evidence mismatch')
 evidence=e
 ;[history,regionData]=await Promise.all([get('invitations'),get('states')])
}
export const ready=load()
let profileSetup
export function initialiseProfiles(rows,index,run){
 // The planner and finder start together. Both wait for one complete map.
 return profileSetup??=Promise.resolve(profiles(rows,index,evidence,run))
  .then(map=>initialise(rows,index,evidence,map))
}
const query=s=>document.querySelector(s)
let last=null
function stateFields(form){
 const q=query('#qldReview')
 const region=form.elements.state.value
 q.hidden=region!=='QLD'
 for(const block of form.querySelectorAll('[data-region]'))block.disabled=block.hidden=block.dataset.region!==region
 q.disabled=q.hidden
}
export function setupReview(form){
 pointForm(query('#scoreFields'))
 for(const [region,fields] of Object.entries(stateInputs)){
  const b=document.createElement('fieldset');b.dataset.region=region;query('#qldReview').after(b)
  make(b,'legend',region+' · 州提名初筛（选填）')
  for(const [key,label,values] of fields){
   const f=make(make(b,'label',label),values?'select':'input');f.name=key
   if(values){f.add(new Option('未确认',''));for(const [v,t] of Object.entries(values))f.add(new Option(t,v))}
   else{f.type='number';f.min=0;f.max=key==='tasHours'?168:960;f.step=key==='tasHours'?'0.1':'1'}
  }
 }
 form.addEventListener('input',()=>stateFields(form))
 form.addEventListener('reset',()=>{last=null;setTimeout(()=>stateFields(form))})
 stateFields(form)
}
function ruleLinks(p,r,title){
 let box=p
 if(r.name==='ISNSW'||r.name==='AIQS'||r.name==='APC'||r.name==='ACPSEM'||r.name==='AOPA'||r.name==='OTC'||r.name==='SPA'||r.name==='DAA'||r.name==='AVBC'||r.name==='AACA'||r.name==='ADC'||r.name==='APharmC'||r.name==='NAATI'||r.name==='ASMIRT'||r.name==='AIMS'||r.name==='APS'||r.name==='AASW'||r.name==='ACECQA'){
  box=make(p,'details')
  make(box,'summary',r.name+' 申请指南、认证名单与政策原文')
 }
 for(const [i,url] of r.links.entries())link(box,i?title+' '+i:'机构原文',url)
}
function showRule(p,r){
 make(p,'h3',r.name)
 if(r.materials?.length){
  const panel=make(p,'details','','proof-summary')
  make(panel,'summary','本组材料 · '+materialCounts(r.materials))
  make(panel,'small','仅统计当前分支显示的材料栏。每项确认只适用于该栏，其他条件另核。')
  for(const [state,title] of [['no','缺件或不符合'],['pending','待本人核实'],['yes',confirmed]]){
   const items=r.materials.filter(m=>m.state===state)
   if(!items.length)continue
   make(panel,'h4',title)
   for(const item of items){
    const row=make(panel,'p',item.label+(item.scoped?'（按适用分支判断）':''))
    const jump=make(row,'button','返回核对','quiet')
    jump.type='button'
    jump.setAttribute('aria-label','返回核对 · '+item.label)
    jump.onclick=()=>{
     query('#assess')?.classList.remove('report-only')
     const field=query('#authorityReview').closest('form').elements.namedItem(item.key)
     const box=field?.parentElement?.querySelector('.material-check input')
     if(!box||box.disabled)return
     box.closest('details').open=true
     box.focus({preventScroll:true})
     box.scrollIntoView({block:'center'})
    }
   }
  }
 }
 if(r.notes.length||r.links.length){
  const refs=make(p,'details','','report-sources')
  make(refs,'summary','评估细则和官方文件')
  for(const text of r.notes)make(refs,'p',text)
  ruleLinks(refs,r,'参考文件')
 }
}
export function showRequirements(p,x,preview,onPick=()=>{}){
 if(x.authorities.length&&!x.conflict){
  const groups=rules(x,evidence)
  guide(p,x,groups,preview,make,(body,r,label)=>{
   onPick(body,r,label)
   if(r.a==='TRA')unitReference(body,tradeRef(x).options,{make,link})
   if(r.a==='CASA'){
    for(const [i,title] of ['CASA 申请条件','Form 079 申请表','航空英语等级','安全审查要求'].entries())link(body,title,aviationSources[i])
   }
   const fields=make(body,'details','','guide-sources')
   make(fields,'summary','按类别查看申请材料和表格项目')
   const select=make(fields,'select')
   select.setAttribute('aria-label','选择要查看的条件类别')
   const panel=make(fields,'div')
   const options=[['学历、课程与培训',/学历|课程|学分|培训|资格|学位|本科|文凭|专业|实习|毕业/],['工作与实践',/工作|雇主|薪|工时|经验|月数|执业|经历|年资|小时/],['语言',/英语|语言|雅思|IELTS|PTE|OET|TOEFL|AELP|听力|口语/],['注册与证照',/执照|注册|认证|证书|体检/],['申请和其他材料',/.*/]]
   const sorted=options.map(()=>[])
   for(const f of r.fields){
    if(/邀请日|模拟日|证明截止日|评估签发日/.test(f.label))continue
    sorted[options.findIndex(([,regex])=>regex.test(f.label))].push(f)
   }
   for(const [i,items] of sorted.entries())if(items.length)make(select,'option',options[i][0]).value=i
   select.onchange=()=>{
    panel.replaceChildren()
    for(const f of sorted[select.value]||[])make(panel,'p',f.label,'rule')
   }
   make(fields,'small','不同申请途径的条件分开计算。这里只列可能用到的资料，不要求全部提交。')
   select.onchange()
   if(!select.children.length)fields.remove()
   if(r.a==='CASA')return
   const d=make(body,'details','','guide-sources')
   make(d,'summary',label+' 官方资料与补充说明')
   for(const t of r.notes)if(!/邀请|签发日|递交截止/.test(t))make(d,'p',t)
   const titles={'competency-areas':'课程能力要求','skilled-employment-assessment':'工作经验评估','skilled-employment-assessments':'工作经验评估','english-language-requirement':'英语要求','english-language-proficiency':'英语要求','faqs-and-resources':'常见问题','australia-migration-assessment-outcome-and-advice':'评估结果与建议','qualifications-assessments':'学历评估'}
   let n=0
   for(const url of new Set(r.links)){
    if(/immi[.]homeaffairs[.]gov[.]au\/visas\//.test(url))continue
    const key=url.split('/').filter(Boolean).at(-1)
    link(d,titles[key]||(!n?'申请指南':'参考文件 '+n),url)
    n++
   }
  })
 }
 for(const r of specialRoutes(x)){
  const d=make(p,'details')
  make(d,'summary',r.name.startsWith('407')?'另看 407 培训签证（不属于职业评估）':r.name)
  for(const text of r.notes)make(d,'p',text)
  for(const f of r.fields)make(d,'p',f.label+(typeof f.min==='number'&&f.min?' · 至少 '+f.min+f.unit:''))
  for(const url of r.links)link(d,'核对专项原文',url)
 }
 if(!x.authorities.length||x.conflict){
  make(p,'p',specialLabel(x)+'。不能据此推断职业评估豁免。','warn')
  link(p,'内政部职业清单',list)
  return
 }
 if(x.sourceNote)make(p,'p','已按 VETASSESS 职业页区分 2013 · 139914 和 2022 · 139916，内政部清单的年份标签存在冲突，申请前须复核。','warn')
}
export function updateReview(x,form){
 const host=query('#authorityReview')
 if(last!==x){
  last=x;host.replaceChildren()
  // Occupation-specific answers must not carry over to a different nomination.
  for(const key of ['field','extra','ict','total','ten','recent','work','fte','currency','skillResult','domestic','overseas','py','sponsor','qld12','qld9','tasMonths','tasHours','waWork','waContract','vicROI','actMatrix','waBranch','tasBranch'])if(form.elements[key])form.elements[key].value=''
  if(x?.authorities.length>1){
   if(x.name==='Physicist')make(host,'p','234914 · 一般物理学家及天文学家请选 VETASSESS。直接从事患者照护的医学物理师 Medical Physicist 请选 ACPSEM。')
   const pick=make(make(host,'label','选择要核对的评估机构'),'select')
   pick.name='authority';pick.add(new Option('对照全部机构',''))
   for(const a of x.authorities)pick.add(new Option(a,a))
  }
  if(x)for(const r of [...rules(x,evidence),...specialRoutes(x).filter(g=>g.fields.length).map(g=>({...g,special:true}))]){
   const d=make(host,'details')
   d.dataset.org=r.special?'':r.name
   d.open=r.special?!!r.sid||!x.authorities.length:x.authorities.length===1
   make(d,'summary',r.name+' · 核对项目')
   if(r.fields.some(materialField))make(d,'p','','proof-count').setAttribute('aria-live','polite')
   if(!r.special&&x.authorities.length>1)make(d,'small','只填写适用机构的项目。各机构独立核对。')
   for(const t of r.notes){
    const n=make(d,'p',t)
    if(r.a==='TRA'&&!psaNote(t))n.dataset.skipPsa='1'
   }
   if(r.fields.some(materialField))make(d,'small',materialHint)
   for(const f of r.fields){
    const l=make(d,materialField(f)?'div':'label',f.label)
    l.dataset.key=f.key
    const field=make(l,f.multiline?'textarea':f.unit||f.date?'input':'select')
    l.applies=f.when
    field.name=f.key
    if(f.key==='vaEra')mountCQV(d,r.fields,make)
    if(/^va(Region|Area..|Award|Era|Status|Type|Supplement|Licence)$/.test(f.key))field.addEventListener('input',()=>{
     const targets={vaAward:['AwardCopy'],vaLicence:['Exam','LicenceCopy'],vaSupplement:['SupplementCopy','SupplementAll','AwardCopy','Transcript','Outline']}
     const cqv=['Number','Outcome','Previous','Bachelor','Doctor','Identity','Photo','Degree','Old','New','Graduation','Chinese','English','Templates','Exceptions']
     const common=['AwardCopy','Transcript','Outline']
     const areas={vaAreacn:['Era','Status','Transfer','Type',...cqv],vaAreaeu:['Supplement','SupplementCopy','SupplementAll'],vaAreaph:['Licence','Exam','LicenceCopy'],vaArealb:['Equiv','Approval']}
     const reset=targets[f.key]??(areas[f.key]?[...common,...areas[f.key]]:f.key==='vaEra'?['Status',...cqv]:/^va(Status|Type)$/.test(f.key)?cqv:null)
     for(const item of form.elements){
      if(!item.name?.startsWith('va')||item===field)continue
      if(reset&&!reset.includes(item.name.slice(2)))continue
      if(!reset&&['vaSpeed','vaRoute','vaIran','vaNotice','vaReady'].includes(item.name))continue
      item.value=''
      item.syncMaterial?.()
     }
    })
    if(/^gate_\w+_(issued|basis|route|expiry)$/.test(f.key))field.addEventListener('input',()=>{
     const prior=form.elements[f.key.slice(0,f.key.lastIndexOf('_')+1)+'letterLimit']
     if(prior?.value==='yes'){prior.value='';prior.syncMaterial?.()}
    })
    if(/^gate_MedBA_(reference|graduation|breakStart|returnDate|resuming)$/.test(f.key))field.addEventListener('input',()=>{
     const keys=['gate_MedBA_reference','gate_MedBA_graduation'].includes(f.key)?['approved']:['positionProof','planProof','cpdProof']
     for(const key of keys){
      const prior=form.elements['gate_MedBA_'+key]
      if(prior?.value==='yes'){prior.value='';prior.syncMaterial?.()}
     }
    })
    if(f.key==='gate_Legal_prep')field.addEventListener('input',()=>{
     for(const key of ['filed','hearing','served','conduct','degreeDate','trainDate','overseas','assessmentNSW','reviewVlab','saDirection','receipt','compliance','application']){
      const item=form.elements['gate_Legal_'+key]
      if(item)item.value=''
     }
    })
    if(f.key==='gate_PodBA_course'||f.key==='gate_PodBA_award')field.addEventListener('input',()=>{
     for(const key of ['exact','started','residency'])if(form.elements['gate_PodBA_'+key])form.elements['gate_PodBA_'+key].value=''
    })
    if(f.key==='gate_CMBA_streams')field.addEventListener('input',()=>{
     for(const item of form.elements)if(item.name?.startsWith('gate_CMBA_topic_')||item.name==='gate_CMBA_topics')item.value=''
    })
    if(['gate_TRA_milestone','gate_TRA_jrpStart','gate_TRA_jrpAt','jrpMonths'].includes(f.key))field.addEventListener('input',()=>{
     const proof=form.elements.gate_TRA_finalPay
     if(proof?.value==='yes'){proof.value='';proof.syncMaterial?.()}
    })
    if(f.key==='gate_TRA_psaDate'){
     const attach=make(d,'div')
     const read=make(attach,'button','从已读文件带入 JRP 日期（仅本机）','quiet')
     read.type='button';read.dataset.jrpRead='true'
     make(attach,'p').setAttribute('role','status')
     l.extraPanel=attach
    }
    if(f.multiline){
     field.rows=6;field.maxLength=8000
     if(f.key==='gate_Engineers_matrix'){
      const attach=make(d,'div')
      const button=make(attach,'button','从已读文件带入 CDR 索引（仅本机）','quiet')
      button.type='button';button.dataset.eaIndex=x.codes['2013']==='133211'?'em':'category'
      make(attach,'p').setAttribute('role','status')
      l.extraPanel=attach
     }
    }
    else if(f.date)Object.assign(field,{type:'date',...calendarLimits,title:'试算日期范围 1900–2099 年'})
    else if(f.unit){field.type='number';Object.assign(field,numberLimits(f))}
    else{
     field.add(new Option('待确认',''))
     for(const [key,value] of Object.entries(f.values||{yes:'已核对',no:'未满足或缺件'}))field.add(new Option(value,key))
     if(f.key==='gate_AIQS_course')veterinarySearch(l,field,make,'AIQS',f.values)
     if(['gate_APC_auCourse','gate_APC_nzCourse'].includes(f.key))veterinarySearch(l,field,make,f.key.includes('auCourse')?'APC-AU':'APC-NZ',f.values)
     if(f.key==='gate_OTC_program')veterinarySearch(l,field,make,'OTC',f.values)
     if(f.key==='gate_DAA_program')veterinarySearch(l,field,make,'DAA',f.values)
     if(materialField(f))materialCheck(l,field,f.label)
     if(f.key==='gate_AVBC_program')veterinarySearch(l,field,make)
     if(f.key==='gate_AACA_program')programSearch(l,field,make)
     if(f.key==='gate_ACECQA_item')listSearch(l,field,make)
    }
   }
   ruleLinks(d,r,'分支原文')
  }
 }
 const authority=form.elements.authority?.value
 const cqv=host.querySelector('[data-cqv]')
 if(cqv){
  const values={}
  for(const key of ['vaRegion','vaAreacn','vaEra'])values[key]=form.elements[key]?.value
  cqv.updateCQV(values)
 }
 for(const d of host.querySelectorAll('[data-org]')){
  d.hidden=!!authority&&!!d.dataset.org&&d.dataset.org!==authority
  if(authority&&d.dataset.org&&!d.hidden)d.open=true
  for(const f of d.querySelectorAll('select,input,textarea'))f.disabled=d.hidden
 }
 const rows=Array.from(host.querySelectorAll('[data-key]'),l=>({
  l,key:l.dataset.key,field:l.lastElementChild,when:l.applies,excluded:l.closest('details').hidden
 }))
 const nqfItem=form.elements.gate_ACECQA_item
 if(nqfItem){
  const scope=[form.elements.gate_ACECQA_path?.value,nqfItem.value].join('/')
  if(nqfItem.priorScope!==undefined&&nqfItem.priorScope!==scope){
   for(const suffix of ['combination','stream','issuedCode','actualTitle','issuer','conversion','length','historicIssuer','enrol','condition','focus','entryDegree','dipLength','school','registration','deta','bachelor']){
    const prior=form.elements['gate_ACECQA_'+suffix]
    if(prior){prior.value='';prior.syncMaterial?.()}
   }
  }
  nqfItem.priorScope=scope
  nqfItem.syncQualification()
 }
 // Keep each positive declaration tied to its source, scope and relevant dates.
 for(const a of ['CMBA','PodBA','Legal','AOAC']){
  const prefix='gate_'+a+'_'
  if(!form.elements[prefix+(a==='AOAC'?'basis':'renewalProof')])continue
  const scope=a==='Legal'?['proof','jurisdiction']:['division']
  const invite=['timing','inviteDate','issued','expiry'],target=['window','asAt','from','until']
  function bind(name,keys=[]){
   const field=form.elements[name]
   if(!field)return
   const signature=JSON.stringify([form.elements.other?.value,...scope.concat(keys).map(key=>form.elements[prefix+key]?.value)])
   if(field.reviewedBasis!==undefined&&field.reviewedBasis!==signature&&field.value==='yes'){
    field.value=''
    field.syncMaterial?.()
   }
   field.reviewedBasis=signature
  }
  if(a==='AOAC'){
   bind(prefix+'current',['basis','submission',...target])
   bind(prefix+'standing',['basis',...target])
   bind(prefix+'letterLimit',['basis','decision','outcome',...invite])
   continue
  }
  bind(prefix+'renewalProof',[...invite,...target])
  bind(prefix+'standing',target)
  if(a==='Legal'){
   bind('admitted')
   bind(prefix+'admissionScope')
   bind(prefix+'invited',invite)
  }else{
   bind(prefix+'general')
   bind(prefix+'board',[...invite,...target])
   if(a==='CMBA'){bind('cmReg');bind(prefix+'discipline')}
  }
 }
 const p=reviewVisibility(rows,Object.fromEntries(new FormData(form)),activeField)
 for(const line of host.querySelectorAll('.proof-count')){
  const items=rows.filter(r=>!r.hidden&&r.field.syncMaterial&&line.parentElement.contains(r.l))
  line.hidden=!items.length
  const label=items.length?materialCounts(items.map(({field})=>({state:field.value||'pending'}))):''
  if(line.textContent!==label)line.textContent=label
 }
 for(const n of host.querySelectorAll('[data-skip-psa]'))n.hidden=p.traPath==='psa'
 for(const {l,hidden} of rows){
  l.hidden=hidden
  if(l.extraPanel)l.extraPanel.hidden=hidden
 }
 query('#trade').hidden=!['msa','os1','os2'].includes(p.traPath)
 query('#workFields').hidden=!x||(!x.pages.length&&!['rpl','general'].includes(p.acsPath))
 query('#ict').hidden=!x?.authorities.includes('ACS')||/^Data (Analyst|Scientist)/.test(x.name)||!['post','general'].includes(p.acsPath)
 for(const k of ['#trade','#workFields','#ict'])for(const control of query(k).querySelectorAll('input,select'))control.disabled=query(k).hidden
 stateFields(form)
 offerFacts(form)
}
export function showReport(out,x,p,ledger){

 make(out,'small','规则 '+ruleVersion+' · '+materialHint+'不代表评估机构决定。')
 if(x.sourceNote)make(out,'p','职业页版本校正 · 139914（2013）／139916（2022），请核实签证适用版本。','warn')
 for(const r of specialChecks(x,p)){
  if(r.name.startsWith('482')&&ledger?.sid&&p.sidMonths!=null&&p.sidMonths!==''){
   if(ledger.sid.issues.length)r.issues.push('482 工作记录尚待核实，不能从现有记录确认所填月数。')
   else if(Number(p.sidMonths)!==ledger.sid.total)r.issues.push('482 提名工作与逐月试算不符 · 表单 '+p.sidMonths+' 个月，记录 '+ledger.sid.total+' 个月。请核对差异。')
  }
  if(r.name.startsWith('407')&&x.authorities.length&&p.trReview!=='yes')continue
  const section=make(out,'section','','box')
  showRule(section,r)
  for(const t of r.details)make(section,'p',t)
  for(const t of r.issues)make(section,'p',t,'warn')
 }
 if(!x.authorities.length||x.conflict)return
 if(p.sidReview==='yes'&&specialRoutes(x).some(g=>g.sid))make(out,'h3','一般职业评估与其他签证路径（与上方 482 专项分开核对）')
 const groups=evaluate(x,p,evidence,ledger)
 for(const r of groups){
  const box=make(out,'section','','box')
  showRule(box,r)
  if(r.issues.length)make(box,'strong','还需要确认的资料')
  else if(r.branches.length&&r.branches.every(b=>b.issues.length))make(box,'strong','各分支仍有待核项目，请查看下方差额或条件。')
  else make(box,'strong','当前一般项目未发现缺口，请核对适用分支及证据。')
  const timing=r.details.filter(t=>/^(邀请后第 60 天参考日|邀请日核对 · |邀请时点未发现日期冲突)/.test(t))
  if(timing.length){
   make(box,'h4','邀请时间与评估效期')
   for(const line of timing)make(box,'p',line)
   const url=r.name==='ASMIRT'&&p.gate_ASMIRT_route==='nz'?'asmirt.org/wp-content/uploads/2025/07/OQAP-SOQ-App-recognised-programs-2025.pdf':validitySources[r.name.split(' (')[0]]
   if(url)link(box,r.name==='AOAC'?'核对 CAP / SPA 的 LOD 期限':'核对评估有效期原文','https://'+url)
  }
  for(const gap of r.issues)make(box,'p',issueText(gap),'report-question')
  for(const b of r.branches){
   make(box,'h4',b.title)
   make(box,'p',b.requirement)
   make(box,'p',b.issues.join('；')||'已填数字与选项未显示此分支的基础缺口，仍需核对上方材料。',b.issues.length?'warn':'')
  }
  const rest=r.details.filter(t=>!timing.includes(t))
  if(rest.length){const d=make(box,'details');make(d,'summary','输入与计算依据');for(const t of rest)make(d,'p',t)}
 }
 const next=nextActions(x,p,groups).filter(t=>t.includes('个月合资格经验'))
 for(const t of next)make(out,'p',t)
 const eligible=x.visas.filter(k=>['189','190','491S','491F'].includes(k))
 if(!eligible.length)return groups
 const score=points(p)
 const scored=!!(p.age||p.language||p.education||p.overseas||p.domestic||p.partner||p.community||p.studyPoints||p.py)
 const scores=make(out.parentNode,'details','','report-fold')
 make(scores,'summary',scored?'移民积分　目前能算出 '+score.total+' 分'+(score.missing.length?'，还有资料未确认':''):'移民积分　暂时没有足够的资料')
 const earned=score.rows.filter(([,v])=>v>0)
 if(earned.length)make(scores,'p','已计入的分数来自'+earned.map(([k,v])=>k+' '+v+' 分').join('；')+'。')
 if(score.missing.length){
  make(scores,'p','还没确认的项目暂时不计分。补充后，总分可能会变化。')
  const d=make(scores,'details')
  make(d,'summary','哪些资料还没确认？')
  for(const field of score.missing)make(d,'p',field)
 }
 for(const gap of score.gaps){
  if(!p.age&&gap.startsWith('邀请年龄'))continue
  make(scores,'p',gap==='未确认 Competent 以上英语'?'尚不能确认你的英语成绩是否达到技术移民要求的水平（Competent English）。':gap==='尚未确认适用的有效技能评估'?'还需要确认你是否已取得这个职业的有效评估结果。':gap)
 }
 if(scored){
  make(scores,'h4','如果获得提名或担保，分数会怎样变化？')
  for(const key of eligible){
   const {total,bonus}=scenario(score,key)
   const row=make(scores,'div','','report-row')
   make(row,'strong',visaNames[key])
   make(row,'span',bonus?score.total+' + '+bonus+' = '+total+' 分（假设获邀时'+(key==='491F'?'亲属担保':'提名')+'有效）':total+' 分，不含提名或担保加分')
  }
  make(scores,'small','65 分是参考门槛。达到门槛也不保证收到邀请。')
 }
 link(scores,'计分法规',schedule);link(scores,'官方积分表',table)
 if(scored){
  const later=reformPoints(p),d=make(scores,'details')
  make(d,'summary','2027 年 7 月 1 日起的新计分表　目前能算出 '+later.total+' 分')
  make(d,'p','上面是现行计分。2027 年 7 月 1 日或之后递交的签证申请，改用新表。按现行规则获邀的人，要在 2027 年 6 月 30 日或之前递交。')
  const counted=later.rows.filter(([,v])=>v>0)
  if(counted.length)make(d,'p','已计入的分数来自'+counted.map(([k,v])=>k+' '+v+' 分').join('；')+'。')
  if(later.missing.length)make(d,'p','还没确认、暂不计分：'+later.missing.join('、')+'。')
  for(const key of eligible){
   const {base,min,max}=reformScenario(later,key)
   const row=make(d,'div','','report-row')
   make(row,'strong',visaNames[key])
   make(row,'span',key==='189'?base+' 分':base+' + 5 至 25 = '+min+' 至 '+max+' 分（'+(key==='491F'?'亲属担保':'州或领地提名')+'加分按州分组）')
  }
  make(d,'p','各州属于哪一组、哪些职业可拿 50 分的优先技能分，以及新的及格分数，截至 2026 年 12 月 24 日都还没有公布。优先技能分没有计入，也不能用 65 分判断新表是否达标。')
  make(d,'p','新表取消了职业年和指定研究学历的加分。指定地区学习只计入 190 和 491。2027 年 4 月 2 日起，可以在 SkillSelect 按新表提交或更新意向。')
  link(d,'新计分法规',reform);link(d,'内政部说明',reformNews)
 }
 if(!eligible.some(k=>['491S','190'].includes(k)))return groups
 const home=query('#homeCountry')?.value==='AU'?query('#homeState')?.value:''
 const first=p.state||home
 const area=make(out.parentNode,'details','','report-fold')
 make(area,'summary','州和领地提名'+(regions[first]?'　'+regions[first][0]+(p.state?'（意向地区）':'（现居地）'):'　按地区查看'))
 make(area,'p',p.state?'你选择了'+regions[first][0]+'。':home?'先显示你目前居住的地区。你也可以查看其他地区的要求。':'还没选择意向地区。点击州名查看当地要求。')
 make(area,'small','职业出现在清单里，只说明可以继续了解该类别。是否开放申请、能否获邀，还要看当期规定和个人条件。')
 for(const key of Object.keys(states).sort((a,b)=>Number(b===first)-Number(a===first))){
  const d=make(area,'details','','region-entry')
  d.open=key===first
  const [name,guide]=regions[key]
  make(d,'summary',name+'（'+key+'）')
  make(d,'p',guide)
  if(key===p.state){
   for(const info of stateChecks(p,x))make(d,'p',info.replace('ROI','州提名意向登记'))
   if(key==='QLD'&&p.qldStream==='yes'){
    for(const [v,k,min] of [['190','qld12',9],['491S','qld9',6]])if(eligible.includes(v))make(d,'p',visaNames[v]+'：'+(!p[k]?'还需填写在当地居住和工作的月数。':+p[k]<min?'按已填时间，还差 '+(min-p[k])+' 个月。':'已达到这项时间要求。'))
   }
  }
  const sources=new Set()
  for(const [href,info] of stateLookup(regionData,key,x)){
   for(const t of info.split(' / '))make(d,'p',t,'report-listing')
   sources.add(href)
  }
  link(d,'提名条件','https://'+states[key])
  for(const href of sources)link(d,key==='QLD'?(href.includes('onshore')?'境内职业清单':'境外职业清单'):'官方职业清单',href)
 }
 return groups
}
export function coverage(x){
 if(!x.authorities.length||x.conflict)return specialLabel(x)
 if(x.pages.length)return 'VETASSESS 分支初筛'
 return rules(x,evidence).some(quantifiedMigration)?'部分量化初筛':'资格与证据核对'
}
export function hasInvitation(x){return Object.values(history).some(t=>!!t[x.name])}
export function invitationTable(p,x){
 const d=make(p,'details')
 make(d,'summary','历史邀请分数 · 部分轮次')
 make(d,'small','2023 年 12 月至 2026 年 10 月 · 8 轮 189 及部分 491 亲属邀请，缺失不代表未获邀。邀请分与核签数分开统计。')
 if(x.name==='Registered Nurses nec')make(d,'small','2025 年 8 月的 491 亲属分数异常，暂不展示该项。')
 for(const [date,data] of Object.entries(history||{})){
  if(!data[x.name])continue
  make(d,'p',date+' · '+Object.entries(data[x.name]).map(([k,v])=>(k==='491F'?'491 亲属':k)+' · '+v+' 分').join('　'))
 }
 if(!d.querySelector('p'))make(d,'p','本地样本未收录此职业的邀请分。')
 for(const k of ['invitation-rounds','previous-rounds'])link(d,k==='invitation-rounds'?'本轮原文':'往期原文','https://immi.homeaffairs.gov.au/visas/working-in-australia/skillselect/rounds/'+k)
}
