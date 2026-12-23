import {nurseExam} from './anmac-exams.js'
import {nursingWindow,dayWindow,nursingSpan,summarizeNursing,recentPart} from './anmac-window.js'
import {dayIndex} from './acs-days.js'

// ANMAC Full / Modified pages and professional reference instructions are linked in the form.
const general=new Set(['254499','254111','411411'])
const direct={CA:'加拿大',HK:'香港',IE:'爱尔兰',UK:'英国',US:'美国'}
export const approved={...direct,SG:'新加坡',ES:'西班牙'}
const midwife={IE:'爱尔兰',UK:'英国',US:'美国'}
const exams={
 ielts:{label:'IELTS Academic',max:9,total:7,target:[7,7,6.5,7],floor:6.5},
 oetNumber:{label:'OET 护理（0–500 数值）',max:500,target:[350,350,300,350],floor:300},
 oet:{label:'OET 护理（等级）',target:[4,4,3,4],floor:3},
 pte:{label:'Pearson Academic',max:90,total:66,target:[66,66,56,66],floor:56},
 toefl:{label:'TOEFL iBT（120 分制）',max:30,total:94,target:[24,24,24,23]},
 cam:{label:'Cambridge C1 Advanced',max:210,total:185,target:[185,185,176,185],floor:176},
 cam2:{label:'Cambridge C2 Proficiency',max:230,total:185,target:[185,185,176,185],floor:176}
}
const skills=['听力','阅读','写作','口语']
const grades={0:'E',1:'D',2:'C',3:'C+',4:'B',5:'A'}
const present=v=>v!==undefined&&v!==null&&String(v).trim()!==''
const full=p=>p.nurse==='other'
const local=p=>p.nurse==='local'
const prefix='gate_ANMAC_'
export function nurseFields(code,{choose,yes,field,min,link,notes}){
 for(const path of ['apply/full-skills-assessment','apply/modified-skills-assessment','professional-reference-letter-information'])link('anmac.org.au/skilled-migrants/'+path)
 link('www.ets.org/toefl/test-takers/ibt/scores/understand-scores.html')
 link('support.oet.com/articles/Knowledge/What-information-is-included-in-my-OET-Statement-of-Results')
 link('www.nmc.org.uk/registration/joining-the-register/english-language-requirements/accepted-english-language-tests/oet/')
 const mw=code==='254111'
 const date=(key,label,when)=>field(key,label,{date:true},when)
 const is=(k,v)=>p=>p[prefix+k]===v
 const route=p=>full(p)||local(p)
 choose('board','Modified · 现行注册机构',{AU:'NMBA / Ahpra',NZ:mw?'新西兰助产委员会':'新西兰护理委员会',pending:'其他或已失效'},local)
 yes('modified','澳新现行注册可核验，专业类别与提名相符',local)
 choose('reg','Full · '+(mw?'现行助产注册地':'目前或曾经的护士注册地'),{...(mw?midwife:approved),pending:'不在列或未确认'},full)
 choose('country','Full · 取得资格的国家或地区',{...approved,other:'其他地区'},full)
 yes('training',mw?'Full · 助产学士或以上学历及同国现行助产注册':'Full · 相关护理学历、注册类别和提名相符',full)
 if(!mw){
  choose('degree','Full · 护理资格类别',{bn:'护理学士',other:'其他护理资格'},full)
  const additional=p=>full(p)&&!(p[prefix+'degree']==='bn'&&Object.hasOwn(direct,p[prefix+'country']))
  date('generalDate','Full · 该资格取得一般护理注册的日期',additional)
  choose('exam','Full · 注册监管考试',{pass:'有考试、衔接或获认可认证证明',exempt:'有监管机构确认不适用的依据',pending:'未完成或不确定'},additional)
  choose('worked','Full · 核算注册护士工时的国家或地区',approved,additional)
  min('registeredHours','Full · 自 2017-01-01 起在该地的带薪注册护士工时',1800,'小时',additional,500000,0.01)
 }
 yes('registration','Full · 由监管机构直接提供注册验证或良好执业证明',full)
 yes('clinical','Full · 已有课程理论及临床实践时数证明',full)
 choose('claim','是否要求在评估结果信列入工作经历',{none:'只评职业',au:'澳洲工作',off:'海外工作',both:'同时申报两地'},route)
 for(const [k,label] of [['au','澳洲'],['off','海外']]){
  const include=p=>route(p)&&[k,'both'].includes(p[prefix+'claim'])
  min(k+'Months','结果信 · '+label+'带薪月数',null,'个月',include,960)
  min(k+'Hours','结果信 · '+label+'实际带薪小时',null,'小时',include,500000,0.01)
 }
 const proof=p=>full(p)||local(p)&&(!general.has(code)||['au','off','both'].includes(p[prefix+'claim']))
 yes('overseas','Modified · 申报海外经历时已安排境外监管机构直接验证注册',p=>local(p)&&(['off','both'].includes(p[prefix+'claim'])||!general.has(code)&&p[prefix+'location']==='off'))
 if(!general.has(code))choose('location','Modified · 支持专科提名的经历是否涉及海外',{au:'仅澳洲',off:'含海外'},p=>local(p)&&!general.has(code))
 yes('letter','每段都有正式抬头、姓名、任职日期、职位、每周工时和具体临床能力记录',proof)
 yes('sign','每段均由获授权的直属主管撰写、列明职称并签署，具单位邮箱及机构固定电话',proof)
 notes.push('Full 及 Modified 结果信的有效期为签发起两年。实际使用前须核对信上日期。')
 notes.push('职业提名按近五年核对 3 个月及 260 小时。Modified 的 254499、254111、411411 免此项。结果信列入工作另核澳洲 12 个月及 1040 小时，或海外 36 个月及 3120 小时。不能用工资单、职位说明或人事部门证明替代专业推荐信。')
 choose('language','Full · 语言考试',Object.fromEntries([...Object.entries(exams).map(([k,v])=>[k,v.label]),['pending','其他计分制或需机构核实']]),full)
 yes('nursingTest','OET · 已核实护理专业考试及成绩查看授权',p=>full(p)&&['oet','oetNumber'].includes(p[prefix+'language']))
 date('submitted','Full · 预计递交日期',full)
 field('modifiedDate','Modified · 预计递交日期（用于回溯近五年）',{date:true,optional:true},local)
 yes('centre','Full · 同一考试提供方、授权考点、四项完整，重考成绩可核验',full)
 choose('sittings','Full · 采用的考试次数',{one:'一次',two:'合并两次'},full)
 for(const i of [1,2]){
  const active=p=>full(p)&&!!exams[p[prefix+'language']]&&(i===1||p[prefix+'sittings']==='two')
  const label='第 '+i+' 次 · '
  date('test'+i,label+'考试日期',active)
  for(const [k,skill] of skills.entries()){
   min('score'+i+k,label+skill,null,'分',p=>active(p)&&!is('language','oet')(p),500,0.5)
   choose('grade'+i+k,label+skill+'等级',grades,p=>active(p)&&is('language','oet')(p))
  }
  min('overall'+i,label+'总分',null,'分',p=>active(p)&&!['oet','oetNumber'].includes(p[prefix+'language']),230,0.5)
 }
}
function anniversary(d){
 const next=(+d.slice(0,4)+1)+d.slice(4)
 return dayIndex(next)===null?next.slice(0,-2)+'28':next
}
export function nurseChecks(code,p,get,issues,details,nursing){
 if(!full(p)&&!local(p))return
 const scope=general.has(code)?'full':'rn'
 if((full(p)||scope==='rn')&&present(p[scope+'Months'])&&present(p[scope+'Hours'])){
  if(+p[scope+'Months']>60)issues.push('近五年的工作月数不能超过 60 个月')
  if(+p[scope+'Hours']>60*31*24)issues.push('近五年的实际工时超出日历范围')
 }
 const claim=get('claim')
 if(nursing?.rows?.length){
  const compare=(key,title,unit,amount)=>{
   if(present(p[key])&&+p[key]!==amount)issues.push('ANMAC · '+title+'申报 '+p[key]+unit+'，已核实记录 '+amount+unit+'。请核对日期、时数或补列经历')
  }
  const pair=(key,title,value)=>{
   compare(key+'Months',title,' 个月',value.months)
   compare(key+'Hours',title,' 小时',value.hours)
  }
  if(full(p)||scope==='rn')pair(scope,'近五年提名经历',nursing.recent)
  if(['au','both'].includes(claim))pair(prefix+'au','澳洲工作',nursing.au)
  if(['off','both'].includes(claim))pair(prefix+'off','海外工作',nursing.off)
  if(full(p)&&code!=='254111'&&get('reg')===get('worked')&&Object.hasOwn(approved,get('reg'))&&!(get('degree')==='bn'&&Object.hasOwn(direct,get('country'))))compare(prefix+'registeredHours','注册地带薪工作',' 小时',nursing.registered[get('reg')]||0)
 }
 if(['au','off','both'].includes(claim)){
  let met=false
  for(const [key,label,m,h] of [['au','澳洲',12,1040],['off','海外',36,3120]]){
   if(![key,'both'].includes(claim))continue
   const months=get(key+'Months'),hours=get(key+'Hours')
   if(!present(months)||!present(hours))continue
   const ok=+months>=m&&+hours>=h
   met||=ok
   details.push('结果信 · '+label+' '+months+'/'+m+' 个月，'+hours+'/'+h+' 小时'+(ok?' · 达到数量门槛':' · 单独未达，尚差 '+Math.max(0,m-months)+' 个月、'+Math.max(0,h-hours).toFixed(2)+' 小时'))
  }
  if(!met)issues.push('结果信工作列示 · 暂无一地同时满足月数及小时门槛，不影响单独核对职业提名')
 }
 if(!full(p))return
 const country=get('country'),reg=get('reg')
 if(code==='254111'){
  if(country&&!Object.hasOwn(midwife,country)||reg&&country&&reg!==country)issues.push('助产学历和现行注册必须同属爱尔兰、英国或美国中的同一国家')
 }else if(get('degree')!=='bn'||!Object.hasOwn(direct,country)){
  if(get('generalDate')&&get('submitted')&&get('generalDate')>get('submitted'))issues.push('递交时尚未取得一般护理注册')
  if(get('generalDate')&&get('generalDate')<='2017-01-01')issues.push('一般护理注册须在 2017-01-01 之后')
  if(get('worked')&&reg&&get('worked')!==reg)issues.push('1800 小时须在对应注册地完成，不能跨地区合并')
  if(country==='other'&&get('exam')==='exempt')issues.push('资格来自七个指定地区以外，须提供监管考试或获认可的衔接证明')
 }
 const extracted=nurseExam(p)
 if(extracted)issues.push(...extracted.issues)
 const k=get('language'),e=exams[k],two=get('sittings')==='two'
 if(!e)return
 const start=get('test1'),end=get('test2'),submit=get('submitted')
 if(two&&dayIndex(start)!==null&&dayIndex(end)!==null&&(end<=start||end>anniversary(start)))issues.push('两次考试须按先后顺序且相隔不超过 12 个月')
 const results=[]
 for(const n of two?[1,2]:[1]){
  const date=get('test'+n),label='第 '+n+' 次 · '
  if(dayIndex(date)!==null&&dayIndex(submit)!==null&&(date>submit||submit>=anniversary(anniversary(date))))issues.push(label+'考试须在递交时未满两年，不能晚于递交日期')
  if(k==='toefl'&&date>='2026-01-21')issues.push(label+'TOEFL 新计分制须另核，不按旧制换算')
  const scores=skills.map((_,j)=>get((k==='oet'?'grade':'score')+n+j))
  const total=get('overall'+n)
  if(e.total&&present(total)&&(+total<e.total||+total>(k==='toefl'?120:e.max)||k!=='ielts'&&!Number.isInteger(+total)))issues.push(label+'总分须达到 '+e.total+' 且符合计分范围')
  if(!scores.every(present))continue
  const values=scores.map(Number)
  for(const [j,v] of values.entries()){
   if(v>(e.max??5)||v<0||k==='oetNumber'&&v%10!==0||!Number.isInteger(v*(k==='ielts'?2:1)))issues.push(label+skills[j]+'分值无效')
   if(two&&e.floor&&v<e.floor)issues.push(label+skills[j]+'低于合并底线 '+(k==='oet'?grades[e.floor]:e.floor))
  }
  if(['ielts','toefl'].includes(k)&&present(total)){
   const sum=values.reduce((a,b)=>a+b,0)
   if(+total!==(k==='ielts'?Math.round(sum/2)/2:sum))issues.push(label+'总分与四项不符，请核实原始成绩单')
  }
  results.push(values)
  details.push(e.label+' · '+label+values.map(v=>k==='oet'?grades[v]:v).join(' / ')+(e.total?' · 总分 '+(total||'待填'):''))
 }
 if(two&&k==='toefl')details.push('TOEFL 双次按两次总分各至少 94，听读写说跨次分别至少 20、19、24、20 核对。')
 if(results.length!==(two?2:1))return
 const targets=k==='toefl'&&two?[20,19,24,20]:e.target
 targets.forEach((cut,i)=>{
  if(Math.max(...results.map(r=>r[i]))<cut)issues.push(e.label+' · '+skills[i]+'未达到 '+(k==='oet'?grades[cut]:cut))
 })
}

// These cues indicate topics to review, not proof of registration or scope.
export const specialties={
 '411411':['enrolled nursing','enrolled nurse','登记护士'],
 '254111':['midwifery','intrapartum care','助产学','助產學'],
 '254211':['nursing education','clinical nurse educator','护理教育'],
 '254212':['nursing research','nurse researcher','护理研究'],
 '254311':['nurse unit manager','nursing unit management','护理单元管理'],
 '254411':['nurse practitioner','专科执业护士'],
 '134212':['director of nursing','clinical nursing director','护理总监'],
 '254412':['gerontological nursing','aged care nursing','geriatric nursing','老年护理'],
 '254413':['child and family health nursing','maternal and child health nurse','母婴保健护理'],
 '254414':['community health nursing','community nursing','社区护理'],
 '254415':['intensive care nursing','critical care nursing','emergency nursing','icu nurse','急诊护理','重症护理'],
 '254416':['developmental disability nursing','intellectual disability nursing','发育障碍护理'],
 '254417':['rehabilitation nursing','disability and rehabilitation nursing','康复护理'],
 '254418':['medical ward nursing','medical nursing','内科护理'],
 '254421':['general practice nursing','practice nurse','全科诊所护理'],
 '254422':['psychiatric nursing','mental health nursing','精神科护理'],
 '254423':['perioperative nursing','operating theatre nurse','围手术期护理'],
 '254424':['surgical ward nursing','surgical nursing','外科护理'],
 '254425':['pediatric nursing','paediatric nursing','儿科护理'],
 '254499':['registered nurses nec','registered nurse nec','其他未分类注册护士']
}
export function paidTotal(body){
 const matches=[...body.matchAll(/(?:\btotal paid (?:hours|hrs)\s*[:=]?\s*|(?:累计|累計|合计|合計)(?:带薪|有薪|帶薪)(?:工时|工時)?\s*[:：]?\s*)(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?(?![\d.,]|\s*(?:\/|per week|weekly))|\btotal\s+(\d+(?:\.\d{1,2})?)\s+paid hours\b(?!\s*(?:\/|per|weekly))/gi)]
 if(matches.length!==1||/\b(?:approx|estimated|expected|unpaid|not|target)\b|预计|預計|估算/i.test(body))return ''
 const m=matches[0]
 return m[3]||m[1].replaceAll(',','')+(m[2]||'')
}
export function nursingPeriods(entries,last,asMonth,p={}){
 const window=nursingWindow(p,last,asMonth)
 Object.assign(window,dayWindow(window,last))
 const bucket=()=>({months:0,hours:0})
 const recent=bucket(),au=bucket(),off=bucket(),registered={}
 const segments={recent:[],au:[],off:[]}
 const rows=entries.map((j,i)=>{
  const start=asMonth(j.start),end=j.current?last:asMonth(j.end)
  const total=j.paidTotal??paidTotal(j.body||'')
  const row={i:i+1,start,end,total,region:j.region,country:j.country,overlap:false}
  const error=nursingSpan(j,row,window)
  const common=error?[error]:[]
  if(!['au','off'].includes(j.region))common.push('工作地区待核')
  const rnReasons=[...common,...j.nursingBase]
  const reasons=[...common,...j.nursingBase]
  if(j.proof!=='yes'||j.reference!=='yes'||j.letter!=='yes')reasons.push('待核职责、工作证明及本段推荐信')
  if(j.proof!=='yes'||j.rnProof!=='yes'||!Object.hasOwn(approved,j.country)||j.region!=='off')rnReasons.push('待核境外执业地、注册护士身份及推荐信')
  if(window.regCountry===j.country&&j.country){
   if(window.registered===null)rnReasons.push('请补一般护理注册日期')
   else if(row.from<p.gate_ANMAC_generalDate)rnReasons.push('包含取得一般护理注册之前的经历，请从 '+p.gate_ANMAC_generalDate+' 起另列实际工时')
  }
  if(row.from<'2017-01-01')rnReasons.push('仅计 2017-01-01 起的期间，请按需拆段')
  return {...row,reasons,rnReasons}
 })
 const overlaps=(a,b)=>a!==b&&a.first<=b.last&&b.first<=a.last
 for(const r of rows){
  if(!r.rnReasons.length){
   r.rnOverlap=rows.some(s=>!s.rnReasons.length&&overlaps(r,s))
   if(!r.rnOverlap)registered[r.country]=Math.round(((registered[r.country]||0)+Number(r.total))*100)/100
  }
  if(!r.reasons.length)r.overlap=rows.some(s=>!s.reasons.length&&overlaps(r,s))
 }
 for(const r of rows){
  if(r.overlap)r.reasons.push('经历重叠，请拆分期间并剔除重复时数')
  if(r.reasons.length)continue
  segments[r.region].push({i:r.i,first:r.first,last:r.last,hours:+r.total})
  const portion=recentPart(r,entries[r.i-1],window)
  if(portion){
   r.recent=portion
   segments.recent.push(portion)
  }
 }
 const combined={}
 for(const [k,b] of Object.entries({recent,au,off}))combined[k]=summarizeNursing(segments[k],b)
 return {window,recent,au,off,registered,rows,combined}
}
export function nurseInputs(report,p){
 const output={}
 if(!report.nursing||!full(p)&&!local(p))return output
 if(full(p)&&report.nursing.exam)Object.assign(output,report.nursing.exam.inputs)
 const {recent,au,off,registered}=report.nursing
 const reg=p[prefix+'reg']
 if(full(p)&&report.code!=='254111'&&reg===p[prefix+'worked']&&registered[reg]&&
    !(p[prefix+'degree']==='bn'&&Object.hasOwn(direct,p[prefix+'country'])))output[prefix+'registeredHours']=registered[reg]
 const key=general.has(report.code)?'full':'rn'
 if(recent.months&&(key==='rn'||full(p))){
  output[key+'Months']=recent.months
  output[key+'Hours']=recent.hours
 }
 for(const [k,b] of [['au',au],['off',off]])if(b.months&&[k,'both'].includes(p[prefix+'claim'])){
  output[prefix+k+'Months']=b.months
  output[prefix+k+'Hours']=b.hours
 }
 return output
}
