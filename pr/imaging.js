import {radiation,sonography} from './imaging-programs.js'
import {dayIndex} from './acs-days.js'
const urls={
 "home": "https://asmirt.org/overseas-assessments/",
 "form": "https://asmirt.org/wp-content/uploads/2025/09/OQAP-App-form_Jul-25.pdf",
 "faq": "https://asmirt.org/wp-content/uploads/2024/07/Overseas-Assessment-FAQs-Jul-2024.pdf",
 "study": "https://asmirt.org/where-can-i-study/",
 "guide": "https://asmirt.org/wp-content/uploads/2024/07/ASMIRT-Guidelines-to-Completing-an-Overseas-Application-Form-Jul-2024-1.pdf",
 "au": "https://asmirt.org/wp-content/uploads/2025/07/ASMIRT-SOQ-App-Skills-Assessment-Students-Jul-2025.pdf",
 "nz": "https://asmirt.org/wp-content/uploads/2025/07/OQAP-SOQ-App-recognised-programs-2025.pdf",
 "ultra": "https://www.asar.com.au/sonographer-info/temporary-residents/",
 "courses": "https://www.asar.com.au/course-accreditation/asar-accredited-courses/",
 "prev": "https://www.asar.com.au/course-accreditation/previous-asar-accredited-courses/",
 "legacy": "https://www.asar.com.au/course-accreditation/legacy-asar-accredited-courses/",
 "registered": "https://www.asar.com.au/sonographer-info/accredited-medical-sonographer/",
 "approved": "https://www.ahpra.gov.au/Accreditation/Approved-Programs-of-Study.aspx?ref=Medical%20Radiation%20Practitioner",
 "directory": "https://portal.ahpra.gov.au/s/approved-programs-of-study"
}
const labels=['受理公告','海外申请表','海外常见问题','澳洲学制','申请指南','澳洲毕业生表','认可课程及换函表','临时居民','现行课程','历史课程','过渡课程','超声注册','获批课程说明','获批课程名录']
export const imagingSources=Object.fromEntries(Object.values(urls).map((v,i)=>[v,(i<7?'ASMIRT':i<12?'ASAR':'Ahpra')+' · '+labels[i]]))
const valid=d=>dayIndex(d)!==null
function shift(d,n){
 const end=new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7)+n,0))
 end.setUTCDate(Math.min(end.getUTCDate(),+d.slice(-2)))
 return end.toISOString().slice(0,10)
}
const division=x=>({'251211':'D','251212':'T','251214':'U'})[x.codes['2013']]
const roles={D:'诊断放射',T:'放射治疗',U:'超声扫描'}
const nzIndex=i=>[25,32].includes(i)
export const programs=(role,nz)=>Object.fromEntries(radiation.flatMap(([s,t,r,c],i)=>r.includes(role)&&nzIndex(i)===nz?[['r'+i,s+' · '+t+' · '+c]]:[]))
const asar=Object.fromEntries(sonography.map(([s,t,k,y],i)=>['s'+i,s+' · '+t+' · '+({courses:'现行',prev:'历史',legacy:'过渡'})[k]+(y||'')]))
const scores={ielts:[7,7,7,7,7,9],pte:[66,65,65,65,65,90],toefl:[94,24,24,27,23,120],cae:[null,185,185,185,185,210]}
export function imagingFields(x,{field,min,choose,yes,is,links,notes}){
 const role=division(x),u=role==='U'
 for(const k of ['home','form','faq','guide',...(u?['ultra','registered','courses','legacy','prev']:['au','nz','study','approved','directory'])])if(!links.includes(urls[k]))links.push(urls[k])
 notes.push('ASMIRT 公告显示流程正在复核。以下依据 2025 年申请表与 2024 年指南初筛，递交前向机构确认受理、表格和英语要求。专业等效与执业注册分别核对。')
 const route=(...v)=>is('route',...v),au=route('au'),fast=route('nz','renew'),over=route('over'),foreign=route('over','nz','renew')
 const date=(k,t,w)=>field(k,t,{date:true},w)
 choose('route',roles[role]+' · 评估路径',{over:u?'超声专业评估（含澳洲课程需出具评估者）':'海外一般评估（含未获预认可的新西兰课程）',...(!u?{au:'澳洲国际毕业生',nz:'新西兰预认可本科',renew:'已获海外评估，申请新技能函'}:{})})
 date('submission','ASMIRT 申请日期')
 date('award','相关专业资格完成日期')
 yes('notice','已向 ASMIRT 核实当前受理路径及适用表格版本')
 yes('identity','身份、改名及适用签证证明齐全，复印件认证及适用认可翻译已核实')
 if(!u){
  for(const [r,k] of [['au','澳洲'],['nz','新西兰']])choose(r+'Course',k+' · Ahpra 名录（须再核实际分科）',{...programs(role,r==='nz'),other:'未列出，另附对应年份认可证明'},route(r))
  yes('local','已核实国际毕业生及 MRPBA 批准的对应分科、临床训练与毕业年份',au)
  choose('confirm','毕业证据',{list:'同意学校提供名单并已列名',cert:'认证学位证或完成证明'},au)
  choose('spp','监督实践 SPP',{temp:'即将或正在进行，临时评估',done:'已完成，永久评估',none:'课程无需，永久评估'},au)
  choose('registration','Ahpra 注册类别',{general:'一般注册',provisional:'临时注册'},au)
  yes('recognised','已核对 ASMIRT 预认可新西兰本科及认证毕业证明，不能仅凭 Ahpra 名录',route('nz'))
  yes('previous','核实原海外评估及认证 SOQ 副本，并确认适用换函程序',route('renew'))
  yes('postal','签字原件邮寄、认证证件照及适用的现行注册执照齐备',fast)
  yes('society','已核实原执业地注册及专业协会会员或入会资格',over)
  yes('era','已核实毕业年代对应学制、在职或督导实践与专业标准的等效性',over)
  min('origin','毕业后原执业地临床完整月',12,'个月',route('nz'),1200)
  min('five','近五年毕业后专业临床完整月',24,'个月',over,60)
  if(role==='D')yes('ct','已核实基础 CT 临床经验',over)
  else for(const [k,t] of [['plan','治疗计划'],['delivery','治疗实施']])yes(k,'已核实'+t+'临床经验',over)
  notes.push('澳洲课程核对三年学士加 SPP、四年学士、研究生入学硕士加 SPP 或直接一般注册课程。海外执业另核州许可与 MRPBA 注册。')
 }else{
  yes('health','已核对前置健康专业、解剖学及超声研究生训练或等效路径，医师资格不能单独替代',over)
  yes('scan','已核实毕业后实际扫描病例、范围、数量及专科日志',over)
  choose('registry','另查 ASAR 执业登记（不影响移民初筛）',{skip:'暂不核对',local:'1A · 澳新公民或澳洲永居，认可课程',cert:'1B · 凭 ASMIRT 超声认可证书'})
  const opt=(key,label,props,w)=>field(key,label,{...props,branchOnly:true},w)
  const local=is('registry','local'),cert=is('registry','cert'),reg=is('registry','local','cert')
  opt('asar','ASAR 课程',{values:asar},local)
  opt('first','首次入学日',{date:true},local)
  opt('full','已核实首次入学时完整认证及实际授予资格',{},local)
  for(const [k,t] of [['clinical','临床总小时'],['outside','澳洲境外临床小时']])opt(k,t,{min:0,unit:'小时'},local)
  opt('recognition','ASMIRT 超声认可证书日期',{date:true},cert)
  opt('visa','澳新公民、澳洲永居或有工作权的有效临签（续期须验签）',{},cert)
  opt('practice','近三年临床相当于一年兼职或半年全职，或完成重返执业要求',{},reg)
  notes.push('海外学历或临时居民另核 1B，临时居民持澳洲认可学历仍需 ASMIRT。ASAR 登记以申请日期暂估。')
 }
 yes('cv','现行 CV、认证照片、逐雇主科主任或医院签字证明及临床分科比例齐全',foreign)
 yes('study','认证原始学历、成绩单、补充资格及逐年大纲（科目、学时、内容与结构，原文及适用译本）',over)
 yes('proof','已核对逐雇主 C 表、当前工资单、各年度报税记录、适用注册及专业会员资料',over)
 yes('recent','近三年实际执业的雇主证明已核对',over)
 for(let i=1;i<=3;i++)min('cpd'+i,'近三年 CPD · 第 '+i+' 年',20,'小时',foreign,8784,0.01)
 yes('cpd','三年分期及各年认证 CPD 证据已核实',foreign)
 choose('english','英语证明',{passport:'指定国家护照',...(!u?{birth:'澳洲出生证明',school:'澳洲高中英语（非 ESL）'}:{}),ielts:'IELTS Academic',oet:'OET',pte:'PTE Academic',toefl:'TOEFL iBT',cae:'Cambridge CAE'})
 const exam=is('english',...Object.keys(scores),'oet')
 date('testDate','同一次考试日期',exam)
 yes('certified','已核实认证英语证明及适用身份证明')
 yes('oet','相应专业 OET 四项均 B 或以上',is('english','oet'))
 for(const [k,v] of Object.entries(scores))['总分','听','读','写','说'].forEach((t,i)=>{
  if(v[i]!=null)min(k+i,k.toUpperCase()+' '+t,v[i],'分',is('english',k),k==='toefl'&&i?30:v[5],k==='ielts'?0.5:1)
 })
 notes.push('海外一般表护照限英、加、新、美、爱尔兰共和国。澳洲毕业生及新西兰表另含澳洲。考试限同一次，PTE、TOEFL、CAE 须复核当期清单。')
}

export function imagingChecks(x,p,get,issues,details){
 const route=get('route'),d=get('submission'),a=get('award'),e=get('english'),t=get('testDate'),role=division(x)
 if(valid(d)&&valid(a)){
  if(a>d)issues.push('资格完成日晚于申请日')
  const months=(+d.slice(0,4)-a.slice(0,4))*12+(+d.slice(5,7)-a.slice(5,7))-1
  if(route==='nz'&&+get('origin')>months||role!=='U'&&route==='over'&&+get('five')>months)issues.push('申报完整月超过毕业至申请的可用月份')
 }
 if(['au','nz'].includes(route)){
  const key=get(route+'Course')
  if(key==='other')issues.push('名录外须另核历史批准与分科')
  else if(Object.hasOwn(programs(role,route==='nz'),key)){
   const [,,r,,approval,accreditation]=radiation[+key.slice(1)]
   details.push('获批 '+approval+' · 认证 '+accreditation+(r.length>1?' · 共用学位，须看实际分科':''))
   if(valid(a)&&(a<approval||a<accreditation))issues.push('毕业早于所列批准或认证，核对历史批次')
   if(approval<accreditation)issues.push('认证晚于批准，请核对登记日期')
  }
 }
 if(route==='au'&&get('spp')&&get('registration')&&(get('spp')==='temp')!==(get('registration')==='provisional'))issues.push('SPP 进行或即将开始须临时注册，完成或免除须一般注册')
 if(route==='over'&&role!=='U'&&valid(a)){
  const y=+a.slice(0,4)
  details.push('毕业年代参照 · '+(y<=1972?'证书，非全日制三至四年并在职训练':y<=1985?'副文凭，三年全日制等值':y<=1994?'文凭，三年全日制':'学位，三年全日制及一年督导实践'))
 }
 if(route==='over'&&['birth','school'].includes(e)||route!=='au'&&e==='school'||route==='au'&&['pte','cae','toefl'].includes(e)||['nz','renew'].includes(route)&&['cae','toefl'].includes(e))issues.push('本路径未列该英语证明')
 if(['nz','renew'].includes(route)&&e==='pte'&&[1,2,3,4].some(i=>+get('pte'+i)<=66))issues.push('认可课程及换函表要求 PTE 各项严格高于 66')
 if((Object.hasOwn(scores,e)||e==='oet')&&valid(t)&&valid(d)){
  if(t>d)issues.push('考试晚于申请')
  if(shift(t,24)<d)issues.push(['nz','renew'].includes(route)&&e!=='pte'?'考试超过两年，需确认认可课程表有效期':'考试已超过两年')
 }
 if(route==='over')details.push('若被拒，按决定函复核书面申诉（三个月）或补证重评（三年），已申诉并维持原决定须重新申请。')
 if(role==='U'&&['local','cert'].includes(get('registry'))){
  const local=get('registry')==='local',at=local?a:get('recognition'),note=s=>details.push('ASAR 单独核对 · '+s)
  if(local){
   const k=get('asar'),first=get('first')
   if(!Object.hasOwn(asar,k)||!valid(first)||get('full')!=='yes')note('待核首次入学日、完整认证及实际授予资格')
   if(Object.hasOwn(asar,k)&&valid(first)){
    const i=+k.slice(1),[,,kind,y]=sonography[i],year=+first.slice(0,4)
    if(valid(a)&&first>a)note('入学日晚于完成日')
    if(kind==='courses'&&year<=y)note('核对首次认证起点 '+y+' 年及学校更名')
    if(kind==='legacy'&&year>=y)note('核对 '+y+' 年过渡前是否已在完整认证时入学')
    if(kind==='prev'){
     note('历史资格，须核实入学当日完整认证及分科')
     const limit=i===21?'2023-11-07':i===22?'2016-04-16':i>=26&&i<=29?'2018-07-24':i===30?'2000-01-01':i===31?'2016-02-01':i>=33&&i<=35?'2013-01-01':i===39?'2009-01-01':i>=40?'2011-01-01':''
     if(limit&&first>=limit)note('入学触及或超过历史名录界限 '+limit+'，核对停招或撤销日期')
     if([42,44].includes(i)&&first>='2006-03-31'&&first<='2009-03-08')note('入学处于悉尼该分科认证间断期')
    }
   }
   const h=get('clinical'),o=get('outside')
   if(!(h>0&&o!==''&&o!=null&&+o>=0&&+o<=+h))note('待补正确的境内外临床小时')
   else note('境外临床 '+(100*o/h).toFixed(2)+'%'+(5*o>=2*h?'，达到 40%，逐案评估':''))
  }else if(get('visa')!=='yes')note('待核身份或签证')
  if(!valid(at)||!valid(d)||at>d)note('待核资格或认可证书日期')
  else if(shift(at,36)<d&&get('practice')!=='yes')note('超过三年，待核近期临床实践或重返执业')
 }
}
export const imagingConfig=(x,p)=>({role:division(x),route:p.gate_ASMIRT_route,date:p.gate_ASMIRT_submission,award:p.gate_ASMIRT_award})
const terms={
 D:{CT:/\bCT\b|computed tomography|断层扫描|斷層掃描/i,MRI:/\bMRI\b|magnetic resonance|磁共振/i,放射摄影:/radiograph|x.ray|放射[攝摄]影/i,乳腺摄影:/mammogra|乳腺[攝摄]影/i},
 T:{治疗计划:/treatment planning|dosimetry|治[疗療][计計][划畫]/i,治疗实施:/treatment delivery|linear accelerator|linac|治[疗療][實实]施/i,放射治疗:/radiation therap|radiotherap|放射治[疗療]/i},
 U:{超声:/ultrasound|sonograph|超[声聲音]/i,心脏超声:/echocardi|心[臟脏]超/i,血管超声:/vascular (?:sono|ultra)|血管超/i,产科超声:/obstetric (?:sono|ultra)|[产產]科超/i}
}
const topics=(role,t)=>Object.entries({...terms[role],解剖学:/anatomy|解剖/i,临床实践:/clinical (practice|placement)|[臨临]床[實实][习習踐践]/i}).filter(([,re])=>re.test(t)).map(([k])=>k)
const modalities={CT:'CT',MRI:'MRI',radiography:'放射摄影',mammography:'乳腺摄影',planning:'治疗计划',delivery:'治疗实施',ultrasound:'超声',cardiac:'心脏超声',vascular:'血管超声',obstetric:'产科超声',other:'其他'}
export function percentages(text){
 const split={},parts=String(text||'').normalize('NFKC').split(/[,;\n、]+/).map(v=>v.trim()).filter(Boolean)
 for(const part of parts){
  const m=part.match(/^(.+?)\s*[:=]?\s*(\d+(?:\.\d{1,2})?)\s*%$/)
  if(!m)return null
  const key=Object.keys(modalities).find(k=>k.toLowerCase()===m[1].trim().toLowerCase()||modalities[k]===m[1].trim())
  if(!key||Object.hasOwn(split,key)||+m[2]>100)return null
  split[key]=+m[2]
 }
 return Math.abs(Object.values(split).reduce((a,b)=>a+b,0)-100)<1e-7?split:null
}
const extract=t=>String(t||'').split(/[\n·]/).map(v=>v.match(/(?:modalities|分科比例)\s*[:：]\s*(.+)/i)?.[1]).filter(Boolean).join('\n')
const flags={imLetter:'原件或认证科主任签署的机构证明（非仅 HR），含职位、起止、全兼职、周工时、职责、轮班及待命',imBasis:'已核实分科比例、全职基准、排除课程实习和非临床时段，重叠工作已说明',imPay:'本段 C 表、工资单和对应年度报税资料已核实',imOrigin:'已核实属于原执业地'}
export function imagingJob(j,change,config,award,end){
 const {role,route,date}=config.imaging,reasons=[],text=(j.title||'')+' '+j.body
 const split=percentages(j.imSplit??extract(j.body))
 const hints=Object.keys(roles).filter(k=>topics(k,text).some(t=>Object.hasOwn(terms[k],t)))
 if(!['over','nz','renew'].includes(route))reasons.push('路径未选或澳洲毕业生无需此经验门槛')
 if(!valid(date)||award===null||end!==null&&end<=award)reasons.push('须核实申请日与毕业后完整月份')
 if(j.imRole!==role)reasons.push('临床分科不符或待核')
 if(!split||!Object.entries(split).some(([k,v])=>v>0&&Object.hasOwn(terms[role],modalities[k])))reasons.push('需有提名专业分科，比例须合计 100%')
 if(split&&Object.entries(split).some(([k,v])=>v>0&&Object.keys(roles).some(r=>r!==role&&Object.hasOwn(terms[r],modalities[k]))))reasons.push('跨专业比例须按提名专业实际工时另行核实，不能整段计入')
 if(change.relevant!=='yes'||change.proof!=='yes'||j.current&&change.current!==true)reasons.push('须确认职责、证明及在职情况')
 for(const [k,t] of Object.entries(flags)){
  if(k==='imPay'&&route!=='over'||k==='imOrigin'&&route!=='nz')continue
  if(j[k]!=='yes')reasons.push('待核 · '+t)
 }
 return {reasons,hints,split,topics:topics(role,text)}
}

export function imagingTimeline(x,p,work,education,monthLabel,parsed){
 const cfg=imagingConfig(x,p),{role,route,date}=cfg,inputs={},timeline=[]
 const first=n=>valid(date)?shift(date,-n+(date.endsWith('-01')?0:1)).slice(0,7):''
 const five=first(60),three=first(36)
 for(const [m,v] of work.series){
  const month=monthLabel(m)
  if(!valid(date)||month>=date.slice(0,7))continue
  timeline.push({month,source:v.job+1,sources:v.overlap||[v.job+1],hours:+work.entries[v.job].hours,fraction:v.fraction,five:month>=five,three:month>=three})
 }
 const rows=work.entries.map((j,i)=>({...j.imaging,source:i+1,role:j.imRole,base:j.base,used:timeline.filter(v=>v.source===i+1).length,reasons:j.reasons}))
 const recent=timeline.filter(v=>v.five),count=recent.length,lastThree=recent.filter(v=>v.three).length
 const eligible=route==='nz'?timeline:recent
 const fte=eligible.reduce((n,v)=>n+v.fraction,0)
 if(eligible.length&&role!=='U'&&['nz','over'].includes(route))inputs['gate_ASMIRT_'+(route==='nz'?'origin':'five')]=eligible.length
 const courses=education.rows.map(r=>{
  const matches=topics(role,r.title+' '+(r.usedOutline?r.outline.content:''))
  const candidate=matches.length>0&&r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)
  return {program:r.program,code:r.code,title:r.title,grade:r.grade,status:r.status,credit:r.credit,outline:r.usedOutline,matches,candidate}
 })
 const text=parsed.study.join(' ').toUpperCase(),tokens=new Set(text.match(/\b[A-Z0-9-]{3,24}\b/g)||[])
 const matches=role==='U'?[]:radiation.flatMap(([s,t,r,c],i)=>c&&tokens.has(c.toUpperCase())&&r.includes(role)?[s+' · '+t+' · '+c]:[])
 const cpd=[1,2,3].map(year=>{
  const values=[...parsed.study,...parsed.duties].map(v=>v.trim().match(/^CPD\s+Year\s*([123])\s*[:：]\s*(\d{1,4}(?:\.\d{1,2})?)\s*(?:h|hours?)$/i)).filter(m=>+m?.[1]===year).map(m=>+m[2])
  if(['over','nz','renew'].includes(route)&&values.length===1&&values[0]<=8784)inputs['gate_ASMIRT_cpd'+year]=values[0]
  return {year,values}
 })
 return {...cfg,inputs,timeline,rows,courses,matches,cpd,count,lastThree,fte}
}
export function imagingControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','ASMIRT · 逐段核对临床工作')
 const add=(k,t,kind,v=o[k])=>control(d,t,kind,v,value=>change(o,k,value))
 const role=add('imRole','临床实际分科',{'':'待核',...roles,other:'其他或在读实习'})
 const base=add('base','本段全职周工时基准','number')
 const split=add('imSplit','分科比例（如 CT 30%, 放射摄影 70%）','textarea',o.imSplit??extract(o.body??j.body))
 make(d,'small','可用分科 · '+Object.values(modalities).join('、')+'。未列项目可填其他，单独核实。')
 const checks=Object.entries(flags).map(([k,t])=>[k,add(k,t,{'':'待核',yes:'是',no:'否'})])
 for(const el of [...Object.values(periods),ongoing,role,base,split].filter(Boolean))el.addEventListener(['number','textarea'].includes(el.type)?'input':'change',()=>{
  if(el===periods.body){delete o.imSplit;split.value=extract(el.value)}
  for(const [k,f] of checks)o[k]=f.value=''
  change(o,'imLetter','')
 })
}
export function imagingView(parent,r,{make,section}){
 const box=section(parent,'ASMIRT · '+roles[r.role]+'证据',true)
 for(const t of r.matches)make(box,'p','课程代码线索，须核学校及分科 · '+t)
 for(const c of r.courses)make(box,'p',c.code+' '+c.title+' · '+(c.candidate?'课程线索':'待核或排除')+' · '+(c.matches.join('、')||'未识别主题'))
 if(r.route==='au')return
 for(const c of r.cpd)make(box,'p','CPD 第 '+c.year+' 年 · '+(c.values.length===1?c.values[0]+' 小时':c.values.length?'多笔，须核对年度总数':'待核（可读取 CPD Year '+c.year+': 20 hours 格式）'))
 for(const j of r.rows)make(box,'p','经历 '+j.source+' · '+[...j.hints.map(k=>roles[k]),...j.topics,...Object.entries(j.split||{}).map(([k,v])=>modalities[k]+' '+v+'%'),...j.reasons,j.used+' 个月'].join(' · '))
 make(box,'p','毕业后 '+r.timeline.length+' 个完整月，近五年 '+r.count+' 个月，近三年 '+r.lastThree+' 个月。'+(r.route==='nz'?'原执业地':'近五年')+'全职等值约 '+r.fte.toFixed(2)+' 个月。重叠只取最高比例。机构未指定统一周工时，兼职及边界月份须另核，不能直接换算签证积分。')
 if(r.timeline.length){
  const d=section(box,'逐月核对',false)
  for(const v of r.timeline)make(d,'p',v.month+' · 经历 '+v.source+' · 每周 '+v.hours+' 小时 · '+v.fraction.toFixed(3)+(v.three?' · 近三年':v.five?' · 近五年':'')+(v.sources.length>1?' · 重叠 '+v.sources.join('、'):''))
 }
}
