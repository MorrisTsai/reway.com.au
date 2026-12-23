import {dayIndex} from './acs-days.js'
import {confirmed} from './materials.js'
export const pltSource='https://lpab.nsw.gov.au/documents/forms/assessment-of-skills-and-qualification-forms/form_4b_r2a_equivalency_table_practical_legal_training_prerequisite_competencies_26June26.pdf'
const list=[
 ['行政法实务','Administrative Law Practice','optional',/行政法[实實][务務]/],
 ['银行与金融','Banking and Finance','optional',/[银銀]行[与與及]金融/],
 ['民事诉讼实务','Civil Litigation Practice','core',/民事[诉訴][讼訟][实實][务務]/],
 ['商事与公司实务','Commercial and Corporate Practice','core',/商[业業事][与與及]公司[实實][务務]/],
 ['消费者法实务','Consumer Law Practice','optional',/消[费費]者法[实實][务務]/],
 ['刑法实务','Criminal Law Practice','optional',/刑[事法][实實][务務]/],
 ['雇佣与劳资关系实务','Employment and Industrial Relations Practice','optional',/雇[佣傭][与與及][劳勞][资資][关關][系係]/],
 ['伦理与专业责任','Ethics and Professional Responsibility','ethics',/[伦倫]理[与與及][专專][业業][责責]任/],
 ['家庭法实务','Family Law Practice','optional',/家庭法[实實][务務]/],
 ['律师技能','Lawyer’s Skills','skills',/律[师師]技能/],
 ['规划与环境法实务','Planning and Environmental Law Practice','optional',/[规規][划劃][与與及][环環]境法[实實][务務]/],
 ['问题解决','Problem Solving','skills',/[问問][题題]解[决決]/],
 ['财产法实务','Property Law Practice','core',/[财財][产產]法[实實][务務]/],
 ['信托与事务所会计','Trust and Office Accounting','skills',/信[托託][与與及]事[务務]所[会會][计計]/],
 ['遗嘱与遗产实务','Wills and Estates Practice','optional',/[遗遺][嘱囑][与與及][遗遺][产產][实實][务務]/],
 ['工作管理与商业技能','Work Management and Business Skills','skills',/工作管理[与與及]商[业業]技能/]
]
const normalize=s=>s.toLowerCase().replace(/[’']/g,'').replace(/&/g,' and ').replace(/[-\s]+/g,' ').trim()
export const competencies=list.map(([name,en,group,cn],i)=>({id:i+11,name,en,group,cn,re:new RegExp('\\b'+normalize(en)+'\\b')}))
const groups={skills:['实务技能',4],core:['必修实务',3],optional:['选修实务',2],ethics:['职业伦理',1]}
const types={gd:'Graduate Diploma',course:'其他培训课程',slt:'受督导法律训练 SLT',partial:'海外 · 已获部分补修指示'}
const measures={
 training:['计划内培训时数','小时',/^(?:programmed training(?: hours)?|[计計][划劃][内內]培[训訓][时時][数數])$/i],
 total:['课程总时数','小时',/^(?:total (?:course )?hours|[课課]程[总總][时時][数數])$/i],
 work:['实际法律工作场所时数','小时',/^(?:workplace (?:experience|hours)(?: hours)?|[实實][习習][时時][数數])$/i],
 months:['全职等值受督导月数','个月',/^(?:SLT FTE months|受督[导導]月[数數])$/i],
 days:['既有法律工作经验','天',/^(?:legal experience days|法律工作天[数數])$/i]
}
const explicit=/^(?:PLT|GDLP|practical legal training|法律[实實][务務]培[训訓])[\s:：·-]+/i
const negative=/\b(?:not|no|fail(?:ed)?|pending|planned|expected|estimated|incomplete|excluded|without|withdrawn|optional only)\b|未完成|不含|未通[过過]|[预預][计計]|不及格|待[审審]/i
const valid=n=>/^\d{1,6}(?:\.\d{1,2})?$/.test(String(n))
export function pltEvidence(parsed,p){
 const hits={},values={},blocked=new Set(),logs=[],dates=new Map()
 const add=(text,source)=>{
  if(negative.test(text))return
  for(const c of competencies)if(c.re.test(normalize(text))||c.cn.test(text))(hits[c.id]??=new Set()).add(source)
 }
 for(const r of parsed.edu.rows){
  if(r.status!=='passed'||!(r.credit>0))continue
  if(/^(?:PLT|GDLP)\d/i.test(r.code)||explicit.test(r.title))add(r.title,'学历 '+r.program+' · '+r.code)
 }
 const proof=String(p.other||'').split(/\r?\n| · /)
 for(const [label,lines] of [['学历',parsed.study],['经历',parsed.duties],['证明',proof]]){
  for(const [i,line] of lines.entries()){
   if(!explicit.test(line))continue
   const text=line.replace(explicit,'').trim(),source=label+' 第 '+(i+1)+' 行'
   const logged=text.match(/^(?:workplace(?: experience)?|[实實][习習]工[时時])\s+(\d{4}-\d\d-\d\d)\s*[:：=,]\s*(.*)$/i)
   if(logged){
    const [,date,amount]=logged
    const match=amount.match(/^(\d{1,2}(?:\.\d{1,2})?)\s*(?:hrs?|hours?|h|小[时時])?$/i)
    const hours=match?+match[1]:null
    let why=''
    if(dayIndex(date)===null||!hours||hours>24)why='日期或实际工时无效'
    else if(dayIndex(p.gate_Legal_application)!==null&&date>=p.gate_Legal_application)why='不早于申请日，待核'
    else if(dates.has(date)){
     why='同日重复，请合并或去重'
     dates.get(date).why=why
    }
    const row={source,date,hours,why}
    if(why)blocked.add('work')
    dates.set(date,row)
    logs.push(row)
    continue
   }
   if(/^(?:workplace(?: experience)?|[实實][习習]工[时時])\s+\d/i.test(text)){blocked.add('work');continue}
   const m=text.match(/^(.+?)\s*[:：=]\s*(.+)$/)
   const key=m&&Object.keys(measures).find(k=>measures[k][2].test(m[1]))
   if(!key){
    if(!/^\d|\b(?:F|FL|W|N|WD)\b/.test(text))add(text,source)
    continue
   }
   const match=m[2].match(/^(\d{1,6}(?:\.\d{1,2})?)\s*(\S*)$/)
   const unit=key==='days'?/^(?:days?|天)?$/i:key==='months'?/^(?:months?|[个個]月|月)?$/i:/^(?:hours?|hrs?|h|小[时時])?$/i
   if(!match||!unit.test(match[2])||values[key]&&values[key].value!==+match[1])blocked.add(key)
   else values[key]={value:+match[1],source}
  }
 }
 if(logs.length){
  const total=logs.reduce((sum,v)=>sum+Math.round(v.hours*100),0)/100
  if(values.work&&values.work.value!==total)blocked.add('work')
  if(!blocked.has('work'))values.work={value:total,source:logs.length+' 笔实习记录合计'}
 }
 for(const key of blocked)delete values[key]
 return {logs,hits:Object.fromEntries(Object.entries(hits).map(([k,v])=>[k,[...v]])),values,blocked:[...blocked]}
}
const applicable=(route,k)=>({gd:['work'],course:['training','work','total'],slt:['training','months'],partial:['days']})[route]?.includes(k)
function startChecks(opts,p,issues){
 if(p.gate_Legal_plt!=='au')return
 const {start,completed,permission,remaining,structure}=opts
 const valid=d=>dayIndex(d)!==null
 const date=p.gate_Legal_application
 const evidence={start,completed,structure,route:opts.route}
 if(!valid(start))issues.push('待补 PLT 实际开始日')
 else if(valid(date)&&start>date)issues.push('PLT 开始日晚于申请日')
 if(opts.route!=='slt'&&structure==='integrated'){
  if(opts.integrated!=='yes')issues.push('待核一体化课程的法律学习年限和两项认可')
  return {...evidence,integrated:opts.integrated}
 }
 if(opts.route!=='slt'&&structure!=='separate')issues.push('请确认 PLT 是否与法律学历一体化')
 if(!valid(completed))issues.push('缺法律学历实际完成日')
 else if(valid(date)&&completed>date)issues.push('法律学历晚于申请日')
 if(valid(start)&&valid(completed)&&completed>=start){
  if(completed===start)issues.push('同日完成学历及开始训练，请核对先后时点')
  else if(opts.route==='slt')issues.push('SLT 须在完成法律课程后开始')
  else{
   if(!/^[12]$/.test(String(remaining)))issues.push('提前开始时需核实仅余一至两门课程')
   if(opts.noncore!=='yes')issues.push('余下课程须在 Schedule 1 范围外')
   if(opts.enrolled!=='yes')issues.push('请核实 PLT 期间同时在读剩余课程')
   if(!valid(permission)||permission>=start)issues.push('待核开始 PLT 前已获许可的日期与时点')
   return {...evidence,early:true,permission,remaining,noncore:opts.noncore,enrolled:opts.enrolled}
  }
 }
 return evidence
}
export function pltReport(parsed,p,opts={}){
 if(!['au','foreign'].includes(p.gate_Legal_prep)||['exempt','nz'].includes(p.gate_Legal_plt))return
 const evidence=pltEvidence(parsed,p),route=opts.route
 if(!Object.hasOwn(types,route)||route==='partial'&&(p.gate_Legal_prep!=='foreign'||p.gate_Legal_plt==='au'))return {evidence}
 const partial=route==='partial'
 const rows=competencies.map(({id,name,en,group})=>{
  const status=opts['c'+id]
  const held=id===12&&status==='yes'&&opts.independent!=='yes'
  return {id,name,en,group,status:status==='yes'||status==='no'?status:'',held,matched:status==='yes'&&!held,sources:evidence.hits[id]||[]}
 })
 const counts=Object.entries(groups).map(([group,[name,need]])=>({name,need,count:rows.filter(r=>r.group===group&&r.matched).length}))
 const checks=[],issues=[]
 const add=(k,need)=>{
  const actual=opts[k]??evidence.values[k]?.value,n=valid(actual)?+actual:null
  const [name,unit]=measures[k]
  checks.push({k,name,unit,need,actual:n,gap:n===null?null:Math.max(0,Math.round((need-n)*100)/100),source:evidence.values[k]?.value===n?evidence.values[k].source:'手填'})
 }
 const start=startChecks(opts,p,issues)
 if(!partial&&opts.level!=='yes')issues.push('待核 AQF 8 级或以上的相应培训证明')
 if(!partial&&opts.supervision!=='yes')issues.push('待核指导人员资历、督导安排及各项能力考核证明')
 if(route==='course'){
  add('total',900)
  add('training',450)
  const value=k=>opts[k]??evidence.values[k]?.value
  if(['total','work','training'].every(k=>valid(value(k)))&&Math.round(value('total')*100)<Math.round(value('training')*100)+Math.round(value('work')*100))issues.push('培训与工作场所时数总和超过课程总时数，请核实是否重复')
 }
 if(route==='slt'){add('months',12);add('training',90)}
 if(partial){
  if(opts.order!=='yes')issues.push('请核对 LPAB 部分补修决定及具体项目')
  if(opts.direction==='required')add('work',105)
  else if(opts.direction==='standard')add('days',15)
  else if(opts.direction!=='exempt')issues.push('请确认工作场所经验是否有单独指示')
 }else if(route!=='slt')add('work',105)
 for(const c of checks){
  if(evidence.blocked.includes(c.k)&&c.actual!==null)issues.push(c.name+'原文冲突，请先修正原始记录')
  if(evidence.values[c.k]&&c.actual!==null&&evidence.values[c.k].value!==c.actual)issues.push(c.name+'与原文不一致，请核实适用记录')
 }
 if(checks.length&&opts.proof!=='yes')issues.push('培训或经验记录待本人核实')
 return {route,title:types[route],partial,start,proof:opts.proof,level:opts.level,supervision:opts.supervision,direction:opts.direction,order:opts.order,independent:opts.independent,rows,counts,checks,issues,evidence,
  ready:!partial&&!issues.length&&checks.every(c=>c.gap===0)&&counts.every(c=>c.count>=c.need)}
}
export function pltControls(parent,cfg,p,parsed,{make,control,section,refresh}){
 if(!pltReport(parsed,p))return
 cfg.plt={}
 const evidence=pltEvidence(parsed,p)
 const panel=section(parent,'NSW · PLT 实务训练逐项核对')
 make(panel,'small','可在证明中逐行填写 PLT programmed training hours: 450、PLT total hours: 900、PLT workplace 2025-03-01: 7h 等实际记录。每天一笔，统一按同一份训练方案核对。')
 const choices={'':'请选择核对途径',...types}
 if(p.gate_Legal_prep!=='foreign'||p.gate_Legal_plt==='au')delete choices.partial
 control(panel,'训练类型',choices,'',v=>{
  cfg.plt={route:v}
  draw(cfg.plt)
  refresh()
 })
 const form=make(panel,'div')
 function draw(state){
  form.replaceChildren()
  if(!state.route)return
  const partial=state.route==='partial'
  const inputs=make(form,'div','','pair')
  const bind=(where,key,title,kind,after)=>control(where,title,kind,state[key],v=>{
   state[key]=v
   after?.()
   refresh()
  })
  const confirm=(where,key,title,after)=>bind(where,key,title,{'':'待核',yes:'已核实',no:'缺件'},after)
  if(p.gate_Legal_plt==='au'){
   const dates=make(form,'div','','pair')
   const resetDates=()=>{
    for(const k of ['completed','remaining','permission','noncore','enrolled','integrated'])delete state[k]
    draw(state)
   }
   if(state.route!=='slt')bind(dates,'structure','PLT 与法律学历的关系',{'':'请选择',separate:'独立课程',integrated:'一体化课程'},resetDates)
   bind(dates,'start','PLT 实际开始日','date',()=>{
    for(const k of ['remaining','permission','noncore','enrolled'])delete state[k]
    draw(state)
   })
   if(state.structure==='integrated')confirm(form,'integrated','已核实一体化课程证明，法律学习本身达到三年全日制等值，法律课程和 PLT 提供方均获认可')
   else{
    bind(dates,'completed','法律学历实际完成日','date',()=>{
     for(const k of ['remaining','permission','noncore','enrolled'])delete state[k]
     draw(state)
    })
    if(state.route!=='slt'&&state.start&&state.completed>state.start){
     bind(dates,'remaining','PLT 开始时尚余科目数','number')
     bind(dates,'permission','获准提前开始的日期','date')
     confirm(form,'noncore','已核实剩余课程均不属于 Schedule 1 的证明')
     confirm(form,'enrolled','已核实 PLT 期间在读剩余课程的证明')
    }
   }
  }
  if(!partial){
   confirm(inputs,'level','已核实培训水平达到 AQF 8 级或以上的证明')
   confirm(inputs,'supervision','已核实指导人员资历、督导安排及各项能力考核证明')
  }
  if(partial){
   confirm(inputs,'order','已核实 LPAB 部分补修决定文件及适用项目')
   bind(inputs,'direction','工作场所经验指示',{'':'待确认',standard:'未另行指定，核对既有法律经验',required:'明确要求完成工作场所经验',exempt:'已有明确豁免决定'},()=>{
    delete state.proof
    draw(state)
   })
  }
  const keys=Object.keys(measures).filter(k=>partial?state.direction==='required'?k==='work':state.direction==='standard'&&k==='days':applicable(state.route,k))
  let proof
  for(const k of keys){
   const [label,unit]=measures[k],suggested=evidence.values[k]
   state[k]??=suggested?.value??''
   const el=bind(inputs,k,label+'（'+unit+'）','number',()=>{
    if(state.proof==='yes'){proof.value=state.proof='';proof.syncMaterial?.()}
   })
   el.step='0.01'
   if(suggested)make(form,'small',label+' · '+suggested.source+' · '+suggested.value+' '+unit)
   if(evidence.blocked.includes(k))make(form,'small',label+' · 原文数值冲突或格式不明，须手动核对','warn')
  }
  if(keys.length)proof=confirm(form,'proof','已核实本途径的训练和经验时数或期限证明')
  make(form,'small',partial?'按个人补修决定核对下面的能力项，未列明的项目请留空。':'按同一份训练方案逐项确认。课程名只提供线索，不能自动确认胜任。')
  for(const [g,[label,n]] of Object.entries(groups)){
   make(form,'strong',label+(partial?'':' · '+n+' 项'))
   for(const c of competencies.filter(c=>c.group===g)){
    const item=make(form,'div')
    let extra
    confirm(item,'c'+c.id,c.id+' · '+c.name+' · '+c.en+' 能力证明',()=>{
     if(c.id===12){
      state.independent=extra.value=''
      extra.syncMaterial?.()
      extra.parentElement.hidden=state.c12!=='yes'
     }
    })
    if(c.id===12){
     extra=confirm(item,'independent','已核实银行金融与商事公司实务使用不同且不相似的工作样本')
     extra.parentElement.hidden=state.c12!=='yes'
    }
    if(evidence.hits[c.id])make(item,'small','线索 · '+evidence.hits[c.id].join('、'))
   }
  }
 }
}
export function pltView(parent,r,{make,section}){
 if(!r)return
 const found=Object.keys(r.evidence.hits).length
 if(!r.route){
  make(parent,'p','PLT 实务能力 · 找到 '+found+' 项线索。可展开「NSW · PLT 实务训练逐项核对」选择训练类型。')
  return
 }
 const box=section(parent,'NSW · PLT 实务训练 · '+r.title,true)
 make(box,'small','按 LPAB R2A 表及 Rule 11 指引预核。境外培训、经验替代和个别豁免以主管机构决定为准。')
 if(r.start)make(box,'p','PLT 开始日 '+(r.start.start||'待核')+(r.start.structure==='integrated'?' · 一体化课程':' · 学历完成日 '+(r.start.completed||'待核'))+(r.start.early?' · 提前开始，剩余 '+(r.start.remaining||'待核')+' 门 · 许可日 '+(r.start.permission||'待核'):''))
 if(!r.partial)make(box,'p',r.counts.map(c=>c.name+' '+c.count+(c.name==='选修实务'?' 项（参考 2 项）':' / '+c.need)).join(' · '))
 for(const [k,l] of [['level','培训水平'],['supervision','指导与考核'],['proof','时数和期限'],['order','部分补修决定']]){
  if(r[k]==='yes'||r[k]==='no')make(box,'small',l+' · '+(r[k]==='yes'?confirmed:'缺件或不符合'))
 }
 if(r.partial&&r.direction==='exempt')make(box,'small','工作场所经验 · 本人申报已获明确豁免，请核决定范围。')
 for(const c of r.checks)make(box,'p',c.name+' · '+(c.actual===null?'待填':c.actual)+' / '+c.need+' '+c.unit+(c.gap?' · 差 '+c.gap+' '+c.unit:'')+(c.k==='work'?'（15 天 × 7 小时）':'')+(c.actual===null?'':' · '+c.source))
 if(r.checks.some(v=>v.k==='work')&&r.evidence.logs.length){
  const work=section(box,'工作场所逐日记录')
  for(const l of r.evidence.logs)make(work,'p',l.source+' · '+l.date+' · '+(l.hours??'待核')+' 小时'+(l.why?' · '+l.why:''))
 }
 if(r.partial)make(box,'small','仅核对获指示的部分补修项目。'+(r.direction==='standard'?'既有经验不足 15 天时请向 LPAB 核实后续安排。':''))
 for(const msg of r.issues)make(box,'p',msg,'warn')
 if(r.ready)make(box,'p','按本人核实资料达到所选训练途径的参考条件，准入及移民证明另核。')
 const list=section(box,'查看 16 项实务能力及依据')
 for(const v of r.rows)make(list,'p',v.id+' · '+v.name+' · '+(v.held?'银行金融须另核工作样本':v.matched?confirmed:v.status==='no'?'缺件或不符合':'待核')+(v.sources.length?' · '+v.sources.join('、'):''))
}

