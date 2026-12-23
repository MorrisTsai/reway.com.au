import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
import {ahpraExam,countries} from './ahpra-exam.js'
import {au,nz,urls} from './physio-data.js'
const k='gate_APC_',valid=d=>dayIndex(d)!==null
const locations={...countries,other:'其他'}
delete locations['Saint Helena']
delete locations['Ascension and Tristan da Cunha']
locations['Saint Helena, Ascension and Tristan da Cunha']='Saint Helena, Ascension and Tristan da Cunha'
const policy=ahpraExam('APC',locations)
export const physioSources=Object.fromEntries(urls.map((url,i)=>[url,['APC · 移民评估','APC · 申请与工作证明模板','澳洲物理治疗课程','新西兰认可院校','Ahpra · 考试日期与分项','Ahpra · 专业英语标准','AUT','奥克兰大学','Wintec','奥塔哥大学'][i]]))
const programs=(list,prefix)=>Object.fromEntries(list.map((v,i)=>[prefix+(i+1),v.join(' · ')]))
const approved={au:programs(au,'au'),nz:programs(nz,'nz')}
const path=(...keys)=>p=>keys.includes(p[k+'path'])
const viaNZ=p=>['nz','work'].includes(p.physio)
const declaration=path('combined','school','advanced')
const approvedAU=p=>p.physio==='au',approvedNZ=p=>p.physio==='nz'
export function physioFields({field,choose,min,yes,notes,links}){
 links.push(...urls)
 notes.push('首次用 Complete。已有评估后补充学历或工作另走 Additional。递交时须列齐拟申报的期间，审理期间工作变化应通知 APC。','Final Certificate 用于申请评估。Interim Certificate 不适用。未取得适用资格可先查 APEP、Express FLYR 或 FLYR。APC 未设 Skills Assessment Certificate 到期日，签证时效另核。','仅核对证件状态，请勿上传护照。以下材料要求针对递交 APC 的原件。')
 const date=(key,title,when)=>field(key,title,{date:true},when)
 date('submission','APC 递交日或模拟日')
 date('award','入门物理治疗专业学历完成日')
 choose('stage','申请类别',{complete:'首次 Complete',additional:'追加 Additional'})
 yes('previous','已核先前评估与新增学历或工作记录',p=>p[k+'stage']==='additional')
 for(const [region,when] of [['au',approvedAU],['nz',approvedNZ]]){
  choose(region+'Course',(region==='au'?'澳洲':'新西兰')+'认可课程 · 按授予院校及学位选择',{...approved[region],historic:'历史课程或更名，有官方确认',pending:'未确认'},when)
  yes(region+'Proof','已核当地完成、毕业时适用批准范围和课程版本',when)
 }
 date('certificate','APC 证书签发日',p=>['cert','equivalent'].includes(p.physio))
 yes('certificateProof','已核 APC 原件和证书类型',p=>['cert','equivalent'].includes(p.physio))
 date('nzStart','新西兰年度执业证生效日',viaNZ)
 date('nzEnd','新西兰年度执业证有效截止日',viaNZ)
 yes('nzCurrent','递交时持新西兰理事会签发的无条件 Annual Practising Certificate',viaNZ)
 yes('nzEvidence','已附所依赖的全部新西兰无条件物理治疗工作证据',p=>p.physio==='work')
 choose('claim','是否另申报 Skilled Employment',{yes:'申报并核对各岗位',no:'不申报'})
 min('claimMonths','预计申报的完整月份',1,'个月',p=>p[k+'claim']==='yes',960,1)
 yes('identity','有效护照照片页及适用的姓名变更证明齐全')
 yes('degreeProof','入门学历证书、完整成绩单含课程年份、成绩及完成声明，适用时附实习证书')
 yes('extra','附加学历只计正式文凭或学位，已附证书或完成信及成绩单，或无附加学历')
 min('dpi','原件彩色扫描最低分辨率',300,'dpi',undefined,9600,1)
 yes('scan','PDF 逐份合并全部正反页，四角、防伪和签章清晰，无复印件或核证副本')
 yes('translation','非英文材料已附原文与正式译本，或全为英文。可能另要求 NAATI 翻译')
 choose('path','物理治疗专业英语依据',{registration:'澳洲现行注册',combined:'中学及专业学历',school:'中小学及专业学历',advanced:'高等教育',test:'英语考试'})
 choose('registration','澳洲物理治疗注册证明',{general:'General',limited:'Limited',pending:'其他或待核'},path('registration'))
 date('regStart','澳洲注册生效日',path('registration'))
 date('regEnd','澳洲注册到期日',path('registration'))
 yes('regClear','已核现行注册原件，无英语豁免或语言限制',path('registration'))
 yes('medium','已完成物理治疗专业学历，全部仅以英语教学及考核',declaration)
 yes('declaration','已签附录三，逐段列出学校、起止月、全兼职与国家，附适用的成绩单及授课语言信',declaration)
 const eduCountries={...locations,'South Africa':'South Africa · 仅见 APC 表格'}
 choose('schoolCountry','所计学校教育所在地',eduCountries,path('combined','school'))
 choose('studyCountry','所计专业及高等教育所在地',eduCountries,path('combined','advanced'))
 min('secondary','全英语教学及考核中学教育',2,'年',path('combined'),30,0.01)
 min('school','全英语教学及考核中小学教育',10,'年',path('school'),30,0.01)
 yes('main','主要语言为英语，全部小学及中学阶段符合 APC 附录三',path('school'))
 min('years','含物理治疗资格的全英语高等教育全职等值年数',6,'年',path('advanced'),80,0.01)
 min('aqf','另计高等学历 AQF 等级',7,'级',path('advanced'),10,1)
 min('gap','高等教育中断时间',0,'个月',path('advanced'),24,0.01)
 yes('fourSkills','所计高等学历要求使用听说读写，已核每项学历成绩单',path('advanced'))
 date('end','最后一段高等教育完成日',path('advanced'))
 date('regDate','注册申请日或模拟日',path('advanced'))
 yes('fteEducation','已剔除先修抵免和加速折算，同期课程合计每年不超过一份全职负荷',path('advanced'))
 policy.fields({choose,date,min,yes})
 yes('fteWork','逐年已核至少 26 个全职等值周及实际休假，按工作证明核实',policy.working)
}
export function physioChecks(p,get,issues,details){
 const date=get('submission'),award=get('award')
 const order=(a,b,msg)=>{if(valid(a)&&valid(b)&&a>b)issues.push(msg)}
 order(award,date,'递交时尚未完成专业学历')
 if(['cert','equivalent'].includes(p.physio)){
  order(get('certificate'),date,'递交时尚未签发资格证书')
  order(award,get('certificate'),'资格证书早于学历完成')
 }
 if(p.physio==='interim')issues.push('Interim Certificate 不能用于移民职业评估')
 for(const [id,active] of [['nz',viaNZ(p)],['reg',path('registration')(p)]])if(active){
  const start=get(id+'Start'),end=get(id+'End'),label=id==='nz'?'新西兰年度执业证':'澳洲注册'
  order(start,end,label+'期间倒置')
  order(start,date,label+'尚未生效')
  order(date,end,label+'已过期')
 }
 if(approvedNZ(p)){
  const id=get('nzCourse'),entry=nz[Number(id?.slice(2))-1]
  if(entry){
   order(award,entry[2],'毕业日晚于所录新西兰认可期，请核续期')
   if(id==='nz3')details.push('AUT 硕士课程附认可条件，应核相应届次')
  }
 }
 if(declaration(p)){
  const list=[...(path('combined','school')(p)?[get('schoolCountry')]:[]),...(path('combined','advanced')(p)?[get('studyCountry')]:[])]
  for(const id of new Set(list.filter(Boolean))){
   if(id==='other'||id==='South Africa')issues.push(id+' 不在现行 Ahpra 认可名单，不能仅凭 APC 表格推定')
   else if(!Object.keys(countries).slice(0,6).includes(id))issues.push(id+' 未列在 APC 附录三，须确认声明方式')
  }
  if(path('advanced')(p)){
   if(+get('gap')>0)issues.push('APC 附录三要求连续六年，存在中断须另核')
   order(award,get('end'),'最后教育完成日早于专业学历')
   order(get('end'),date,'递交时高等教育尚未完成')
   order(get('end'),get('regDate'),'注册申请早于最后教育完成日')
   order(get('regDate'),shifted(get('end'),2),'最后教育至注册申请超过两年')
  }
 }
 if(path('test')(p)){
  if(['c1','c2'].includes(get('method')))issues.push('Cambridge 在 Ahpra 名单内，但 APC 文件清单未明列，请先确认')
  policy.checks(p,get,issues,details)
 }
}
const topics=[
 ['解剖与生理',/anatomy|physiology|解剖|生理/i],
 ['运动与生物力学',/biomechanic|kinesiology|exercise science|运动学|運動學|生物力[学學]/i],
 ['肌骨',/musculoskeletal|orthopaedic|orthopedic|肌骨|骨科/i],
 ['神经康复',/neuro(?:log|science|rehab)|神[经經]/i],
 ['心肺',/cardio(?:respiratory|pulmonary)|respiratory|心肺/i],
 ['儿童与老年',/pa?ediatric|geriatric|ageing|aging|老年|[儿兒]童/i],
 ['物理治疗与康复',/physiotherap|physical therapy|rehabilitation|物理治[疗療]|康[复復]|[复復]健/i],
 ['临床实习',/clinical (?:placement|practice|education)|实习|實習/i],
 ['循证与研究',/evidence.based|research methods|循[证證]|研究方法/i]
]
const hits=v=>topics.filter(([,pattern])=>pattern.test(v)).map(([name])=>name)
const roleTitle=/\b(?:physiotherapist|physical therapist)s?\b|物理治[疗療][师師]/i
const excluded=/assistant|student physiotherap|internship|clinical placement|not (?:a )?(?:physiotherapist|physical therapist)|physiotherapy student|助理|实习|實習/i
export function physioJob(j,c,reasons){
 const why=[...reasons],body=j.body||'',award=dayIndex(c.award),date=dayIndex(c.date),start=dayIndex(j.startDay),end=j.current?c.last:dayIndex(j.endDay)
 const to=Math.min(c.last,end,date-1),from=Math.max(start,award+1)
 const country=j.ptCountry,local=country==='New Zealand'
 if([start,end,date].includes(null)||start>to)why.push('核实递交日和工作起止日')
 if(!country||!['au','off'].includes(j.region)||country==='Australia'&&j.region==='off'||country!=='Australia'&&j.region==='au')why.push('工作所在地未核或与境内外记录冲突')
 if(j.ptProof!=='yes')why.push('本段证明尚未核实')
 const registered=['clear','restricted'].includes(j.ptReg),role=j.ptRole
 const language=!why.length&&j.ptEnglish==='yes'&&country!=='other'&&Object.hasOwn(locations,country)&&
  (role==='ot'&&registered&&j.relevant==='yes'&&award!==null&&!excluded.test(body)&&from<=to||role==='health'&&j.ptSkills==='yes')
 const languageStart=language?(role==='ot'?from:start):null
 if(role!=='ot'||j.relevant!=='yes'||excluded.test(body))why.push('须核物理治疗师实际职责，剔除助理、实习及否定记录')
 if(award===null||from>to)why.push('待核取得专业学历后的任职日期')
 if(j.ptReg==='restricted'||/\b(?:restricted|limited|conditional) registration\b/i.test(body))why.push('受限执业另列，可申报但不自动计入')
 else if(j.ptReg!=='clear'&&(j.ptReg!=='none'||local||country==='Australia'))why.push('需核全段无条件执业或当地无注册制度')
 if(j.paid!=='yes'||j.proof!=='yes'||j.ptCash!=='no'||/\b(?:cash in hand|paid (?:in )?cash|cash payments?)\b|现金支付|現金支付/i.test(body))why.push('只计已核带薪、非现金支付记录')
 const kind=j.ptKind
 if(kind==='self'){
  if(j.ptStat!=='yes')why.push('缺获认可见证的联邦自雇声明')
  if(j.ptTax!=='yes')why.push('须逐年提供税务收入证明')
  if(!['registered','letter'].includes(j.ptBusiness))why.push('缺全期商业注册或会计师、法律代表证明')
 }else if(['employee','casual','contract','locum'].includes(kind)){
  if(j.ptRef!=='yes')why.push('缺双方签署的单一岗位专业推荐表或在职主管机构邮箱')
  if(j.ptContract!=='yes')why.push('缺覆盖全期且与推荐表一致的合同或差异说明')
  if(!['slips','bank'].includes(j.ptPay)&&!(['contract','locum'].includes(kind)&&j.ptPay==='invoice'))why.push('首末工资证明或承包发票及入账证明未核')
  if(kind==='locum'&&j.ptAssignment!=='yes')why.push('须拆分每次派遣并核用工单位、地点、日期、工时')
  if(kind==='casual'&&!['range','weeks','slips'].includes(j.ptRecord))why.push('临时工需工时范围、逐周记录或全期工资单，另标无工作周')
 }else why.push('须选择任职方式')
 if(j.ptBreaks!=='yes')why.push('须先拆分休假、停工、职位及工时变化')
 const skilled=!why.length
 const points=skilled&&['au','off'].includes(j.region)&&+j.hours>=20&&+j.hours<=168&&j.ptWeekly==='yes'
 const fraction=+j.ptBase>=35&&+j.ptBase<=38&&+j.hours>0&&+j.hours<=168&&j.ptHours==='yes'?Math.min(1,+j.hours/+j.ptBase):null
 return {fraction,why,role,kind,country,title:roleTitle.test(body),hits:hits(body),region:j.region,from:skilled?from:null,to:skilled||language?to:null,points,nz:skilled&&local,skilled,language,start:languageStart}
}
function candidates(study){
 const norm=v=>v.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/^the /,'')
 const lines=study.split(/\n|·/).map(norm)
 return ['au','nz'].flatMap(region=>(region==='au'?au:nz).flatMap(([school,title],i)=>
  lines.includes(norm(school))&&lines.includes(norm(title))?[region+(i+1)]:[]))
}
function monthly(rows,monthLabel){
 const periods=new Map()
 for(const [i,r] of rows.entries()){
  if(!r.skilled)continue
  const dt=new Date(r.from*86400000)
  for(let n=dt.getUTCFullYear()*12+dt.getUTCMonth();;n++){
   const first=dayIndex(monthLabel(n)+'-01'),last=dayIndex(monthLabel(n+1)+'-01')-1
   if(first===null||last<first||first>r.to)break
   const m=periods.get(n)||{month:monthLabel(n),days:last-first+1,jobs:[],nz:new Set(),paid:new Set(),au:new Set(),off:new Set(),other:new Set(),overlap:new Set()}
   m.jobs.push(i+1)
   for(let d=Math.max(r.from,first);d<=Math.min(r.to,last);d++){
    if(r.nz){if(m.nz.has(d))m.overlap.add(d);m.nz.add(d)}
    else m.other.add(d)
    if(r.points){m.paid.add(d);m[r.region].add(d)}
   }
   periods.set(n,m)
  }
 }
 return [...periods].sort(([a],[b])=>a-b).map(([,v])=>{
  const conflict=[...v.nz].filter(d=>v.other.has(d)).length
  return {month:v.month,days:v.days,jobs:v.jobs,nz:v.nz.size-conflict,paid:v.paid.size,overlap:v.overlap.size,conflict,regions:!!(v.au.size&&v.off.size)}
 })
}
export function physioTimeline(p,work,education,parsed,monthLabel){
 const rows=work.entries.map((e,i)=>({id:i+1,...e.physio})),inputs={},issues=[],study=(parsed.degreeLines??parsed.study).join('\n')
 const courses=education.rows.map(r=>({program:r.program,code:r.code,title:r.title,status:r.status,grade:r.grade,credit:r.credit,related:r.related,outline:r.usedOutline,hits:hits(r.title+' '+(r.usedOutline?r.outline.content:'')),include:r.status==='passed'&&+r.credit>0&&!['conflict','no'].includes(r.related)}))
 const subjects=education.summaries.flatMap(s=>{
  const list=courses.filter(r=>r.include&&String(r.program)===String(s.program))
  const sum=rs=>rs.reduce((a,r)=>a+Number(r.credit),0)
  return topics.map(([name])=>{
   const group=list.filter(r=>r.hits.includes(name))
   return {name,program:s.program,credits:sum(group),total:sum(list),codes:group.map(r=>r.code||r.title)}
  })
 })
 const found=candidates(study)
 if(education.summaries.length===1){
  if(valid(parsed.exact)&&/(?:bachelor|master|doctor).*(?:physiotherapy|physical therapy)/i.test(study)){
   inputs[k+'award']=parsed.exact
   if(valid(p[k+'award'])&&p[k+'award']!==parsed.exact)issues.push('专业毕业日与成绩单不同，请核实')
  }
  if(found.length===1){
   const region=found[0].slice(0,2),key=k+region+'Course'
   if(!p.physio||p.physio===region){
    inputs.physio=region;inputs[key]=found[0]
    if(p[key]&&p[key]!==found[0])issues.push('所选课程与原文院校及学位不符')
   }else if(['au','nz'].includes(p.physio))issues.push('所选国家与课程目录线索不符')
  }
 }
 const periods=monthly(rows,monthLabel),intervals=continuousNZ(rows),calendar=periods.filter(m=>m.days===m.nz).length
 const anniversary=!periods.some(m=>m.conflict)&&intervals.some(v=>v.yearsMet)
 const months=Math.max(calendar,anniversary?24:0)
 const paid=work.series.size
 if(periods.some(m=>m.conflict))issues.push('新西兰与其他地区同日重叠，须核工作地点')
 if(p.physio==='work'&&!rows.length)issues.push('请补充新西兰任职起止日及无条件执业证明')
 if(p.physio==='work'&&rows.length){
  inputs.nzMonths=String(months)
  if(+p.nzMonths>months||months<24)issues.push('新西兰无条件任职核实 '+months+' 个完整日历月，须另核未覆盖期间')
 }
 if(p[k+'claim']==='yes'){
  if(paid)inputs[k+'claimMonths']=String(paid)
  if(!paid||+p[k+'claimMonths']>paid)issues.push('签证工作申报须逐段核实，目前核实 '+paid+' 个完整月')
 }
 const suggested=!p[k+'path']&&p.english?{...p,[k+'path']:'test'}:p
 const language=policy.analyse(suggested,inputs,issues,rows)
 if(!p[k+'path']&&inputs[k+'method'])inputs[k+'path']='test'
 const annual=annualWork(p,rows,language,issues)
 return {rows,inputs,issues,courses,subjects,found,periods,months,calendar,intervals,annual,paid,...language}
}
export function physioControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','物理治疗 · 按单一岗位和固定工时期间核对')
 const controls=[],add=(key,label,type={'':'待核',yes:'已核实',no:'否'},show=()=>true)=>{
  const el=control(d,label,type,o[key],v=>change(o,key,v));controls.push([el,show]);return el
 }
 const role=add('ptRole','实际工作类别',{'':'待核',ot:'物理治疗师',health:'相关健康、老年或残障服务（只核英语）',other:'其他'})
 add('ptCountry','本段实际工作地点',{'':'待核',...locations})
 add('ptReg','整段执业注册',{'':'待核',clear:'无条件注册',restricted:'受限注册',none:'当地无监管制度'})
 const english=add('ptEnglish','连续执业主要使用英语')
 add('ptBase','英语延用 · 每周全职基准小时（通常 35–38，其他另核）','number',()=>english.value==='yes')
 add('ptHours','英语延用 · 已核本段实际周工时，剔除休假和停工',undefined,()=>english.value==='yes')
 add('ptSkills','岗位要求英语听说读写',undefined,()=>role.value==='health')
 const job=()=>role.value==='ot'
 const kind=add('ptKind','任职方式',{'':'待核',employee:'一般受雇',casual:'临时变动工时',contract:'承包',locum:'派遣或代班',self:'自营诊所'},job)
 const self=()=>job()&&kind.value==='self',emp=()=>job()&&!!kind.value&&!self()
 add('ptCash','是否现金支薪',{'':'待核',yes:'现金',no:'非现金'},job)
 add('ptBreaks','已拆分职位、工时变动、休假和无工作周',undefined,job)
 add('ptWeekly','每个申报周均至少 20 小时（签证初筛）',undefined,job)
 add('ptRef','推荐表逐项完整且双方签字，仍在职的主管或经理可查记录并有单位邮箱',undefined,emp)
 add('ptContract','合同覆盖全期，日期、工时及职责与推荐表一致，差异附雇主签章说明',undefined,emp)
 add('ptPay','工资凭证',{'':'待核',slips:'首两张及末两张工资单',bank:'工资单缺失时有明确末笔入账的银行证明',invoice:'承包或派遣无工资单，有发票及相应入账记录'},emp)
 add('ptAssignment','每次派遣单或合同含用工单位、地点、工时、日期',undefined,()=>emp()&&kind.value==='locum')
 add('ptRecord','临时工证明，注明停工周及不足 20 小时周',{'':'待核',range:'雇主抬头证明列工时范围',weeks:'雇主逐周工时明细',slips:'全段工资单'},()=>emp()&&kind.value==='casual')
 add('ptStat','获认可见证的联邦法定声明，列角色、商号地址、起止、工时变动、假期及原因、薪资、职责和员工人数与职位',undefined,self)
 add('ptTax','各期间年度税务收入证明',undefined,self)
 add('ptBusiness','经营期间证明',{'':'待核',registered:'全期商业注册',letter:'会计师或法律代表抬头信含业务名称、性质与期间'},self)
 const proof=control(d,'已核本段岗位、日期与全部适用证明',{'':'待核',yes:'已核实',no:'否'},o.ptProof,v=>change(o,'ptProof',v))
 function show(){for(const [el,when] of controls)el.parentElement.style.display=when()?'':'none'}
 show()
 for(const el of [...controls.map(c=>c[0]),...Object.values(periods),ongoing].filter(el=>el?.addEventListener)){
  el.addEventListener(['number','textarea'].includes(el.type)?'input':'change',()=>{show();proof.value='';change(o,'ptProof','')})
 }
}
export function physioView(parent,r,{make,section}){
 const box=section(parent,'APC · 物理治疗课程与执业记录',true)
 make(box,'p',r.found.length?r.found.map(id=>approved[id.slice(0,2)][id]).join(' / '):'校名已遮蔽或无完整匹配时，请按原件选择课程。仅凭学分不能推定认可。')
 for(const a of r.subjects.filter(a=>a.codes.length))make(box,'p',a.name+' · '+a.credits+'/'+a.total+' 学分 · '+a.codes.join('、'))
 for(const j of r.rows)make(box,'p','经历 '+j.id+' · '+[j.title?'物理治疗职称':'待核职称',...j.hits,...j.why,j.nz?'新西兰无条件工作':'',j.points?'签证工时初筛符合':'未计签证工时'].filter(Boolean).join(' · '))
 make(box,'p','新西兰无条件工作 '+r.months+' 个月 · 签证工时初筛 '+r.paid+' 个月。按完整日历月保守核算，连续满两周年另核门槛。')
 if(r.periods.length){
  const panel=section(box,'逐月查看任职与重叠',false)
  for(const t of r.periods)make(panel,'p',t.month+' 经历 '+t.jobs.join('/')+' · 新西兰 '+t.nz+'/'+t.days+' 天 · 满足工时 '+t.paid+' 天 · 重叠 '+t.overlap+' 天 · 地点冲突 '+t.conflict+' 天'+(t.regions?' · 跨境月份另核':''))
 }
 for(const t of r.exams)make(box,'p',t.name+' '+(t.date||'待核日期')+' · 听读写说 '+t.scores.join('/')+' · 目标 '+t.target.join('/')+' · 单场底线 '+t.floor.join('/'))
 for(const t of r.intervals)make(box,'p','新西兰任职 '+t.from+' – '+t.to+(t.yearsMet?' · 日期跨度已满两年，另核冲突':''))
 for(const t of r.annual)make(box,'p','英语延用 '+t.from+' – '+t.to+' · 估计 '+t.weeks+'/26 全职等值周 · 空档 '+t.missing+' 天 · 重叠 '+t.overlap+' 天 · 工时待核 '+t.unverified+' 天')
 for(const t of r.timeline)make(box,'p','英语延用 '+t.from+' – '+t.to+' · '+t.days+' 天 · '+(t.ids.length?'经历 '+t.ids.join('/'):'缺证明'))
}
const iso=n=>new Date(n*86400000).toISOString().slice(0,10)
function annualWork(p,rows,language,issues){
 if(!policy.working(p))return []
 if(!language.timeline.length)issues.push('未核实与英语延用依据、所在国相符的工作')
 const first=p[k+'begin']||language.timeline[0]?.from
 const last=p[k+'finish']||language.timeline.at(-1)?.to
 if(!valid(first)||!valid(last)||last<first)return []
 const end=dayIndex(last)-(last===p[k+'submission']?1:0)
 const eligible=rows.filter(r=>r.language&&r.role===p[k+'extend']&&r.country===p[k+'workCountry'])
 const output=[]
 for(let i=0;i<200;i++){
  const a=dayIndex(shifted(first,i)),next=dayIndex(shifted(first,i+1))
  if(a===null||next===null||a>end)break
  const b=Math.min(end,next-1)
  let total=0,missing=0,overlap=0,unverified=0
  for(let n=a;n<=b;n++){
   const jobs=eligible.filter(r=>r.start<=n&&n<=r.to)
   if(!jobs.length){missing++;continue}
   if(jobs.length>1)overlap++
   if(jobs.some(r=>r.fraction===null))unverified++
   total+=Math.min(1,jobs.reduce((sum,r)=>sum+(r.fraction||0),0))
  }
  const weeks=total/7,partial=b<next-1
  output.push({from:iso(a),to:iso(b),weeks:Math.floor((weeks+1e-9)*100)/100,missing,overlap,unverified,partial})
  if(unverified)issues.push(iso(a)+' 起有 '+unverified+' 天缺全职基准或实际周工时')
  if(partial)issues.push(iso(a)+' 起未满整年，英语延用须核不足年度口径')
  else if(weeks<26-1e-9)issues.push(iso(a)+' 起未核足 26 个全职等值周')
  if(overlap)issues.push(iso(a)+' 起存在同期工作，已按每日最多一份全职估算，须排除重复工时')
 }
 return output
}
function continuousNZ(rows){
 const eligible=rows.filter(r=>r.nz).sort((a,b)=>a.from-b.from)
 const intervals=[]
 for(const row of eligible){
  const prev=intervals.at(-1)
  if(prev&&prev.to+1>=row.from)prev.to=Math.max(prev.to,row.to)
  else intervals.push({from:row.from,to:row.to})
 }
 return intervals.map(r=>({from:iso(r.from),to:iso(r.to),yearsMet:iso(r.to+1)>=shifted(iso(r.from),2)}))
}
