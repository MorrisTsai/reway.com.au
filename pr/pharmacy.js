import {au,nz,exam,urls} from './pharmacy-programs.js'
import {dayIndex} from './acs-days.js'
export const pharmacySources=Object.fromEntries(urls.map((v,i)=>[v,(i===9?'PharmBA':'APC')+' · '+['评估总览','Competency','国际学生','Knowledge','新西兰注册药师','更新或重发','澳洲课程名录','OPRA 大纲','CAOP 大纲','新西兰等效资格','雇主证明表','材料政策','评估标准','SAO 时间说明'][i]]))
const valid=d=>dayIndex(d)!==null
const countries={au:'澳洲',nz:'新西兰',ca:'加拿大',ie:'爱尔兰',uk:'英国',us:'美国',other:'其他国家或地区'}
const four=['ca','ie','uk','us']
const keys=(obj,ks)=>Object.fromEntries(ks.map(k=>[k,obj[k]]))
const programs=Object.fromEntries(au.map(([school,campus,title,code],i)=>['au'+i,[school,campus,title,code].join(' · ')]))
const equivalent=Object.fromEntries(nz.map((t,i)=>['nz'+i,t]))
const era=d=>d==='2006-01-01'?'pending':d<'2006-01-01'?'before':'after'
const initial=p=>['comp','knowledge','nz','intl'].includes(p.pharm)
const work=p=>['intl','nz'].includes(p.pharm)&&p.gate_APharmC_claim==='yes'||p.pharm==='update'&&p.gate_APharmC_change==='work'
const overseas=p=>['knowledge','comp'].includes(p.pharm)
export function pharmacyFields(x,{choose,field,min,yes,is,links,notes}){
 for(const url of urls)if(!links.includes(url))links.push(url)
 const route=(...r)=>p=>r.includes(p.pharm)
 const intl=route('intl'),trans=route('nz'),comp=route('comp'),know=route('knowledge'),update=route('update')
 const date=(k,t,w,optional=false)=>field(k,t,{date:true,optional},w)
 const change=k=>p=>update(p)&&is('change',k)(p)
 notes.push('医院与零售药师共用 APC 框架，工业药师另查 VETASSESS。考试合格后还须申请 SAO，签证与执业注册另行核对。Knowledge 和 Competency 首次申请目前暂停工作验证。')
 date('submission','APC 递交或模拟日期')
 choose('country','药学学位取得地',countries,initial)
 date('completed','药学学位完成日',initial)
 yes('degree','已完成完整药学学位，原证或正式完成信有签发日期，非临时学位证明',initial)
 yes('record','学校出具全学期所有科目及考试结果，成绩单全页合为一份',initial)
 choose('identity','有效身份证明',{passport:'有效护照上下页完整',licence:'澳新驾照',card:'澳洲政府身份证或 ImmiCard'})
 yes('secondary','另有政府签发照片证件及出生证明或第二份照片证件')
 yes('scans','原件清晰彩扫，文字与防伪标识完整，非复印件或 Word，姓名一致或具更名证明')
 choose('translation','非英语文件',{none:'全英文',naati:'原件与 NAATI 全文译本',gov:'澳政府部门摘译，另核可接受性'})
 yes('agent','本人申请或已有双方签字的代理授权')
 choose('requested','是否收到补件通知',{no:'没有',yes:'已收到'})
 date('request','补件通知日',is('requested','yes'))
 date('response','补交日或预计补交日',is('requested','yes'))
 choose('awardDate','药学学位完成年代（未填具体日期时预核）',{before:'2006 年 1 月 1 日前',after:'2006 年 1 月 1 日后',pending:'分界日须确认'},p=>overseas(p)&&!valid(p.gate_APharmC_completed))
 for(const [k,n] of [['before',36],['after',48]])min(k,'全日制等值学术学习（'+(n===36?'分界日前':'分界日后')+'）',n,'个月',p=>overseas(p)&&(valid(p.gate_APharmC_completed)?era(p.gate_APharmC_completed):p.gate_APharmC_awardDate)===k,240,0.5)
 yes('science','核实药学与制药科学内容达到澳洲注册基础或相当课程要求',overseas)
 yes('syllabus','已核完整原文大纲、课程计划与评分依据，尽可能附科目及摘要的 NAATI 翻译',know)
 choose('entry','Knowledge 依据',{degree:'六国以外学历',transfer:'两次 CAOP 未通过后转入'},know)
 yes('transfer','已核实两次 CAOP 结果及 APC 转入指示',p=>know(p)&&is('entry','transfer')(p))
 choose('compBasis','Competency 依据',{degree:'四国认可资格',review:'四国获准的等效评审或转注册'},comp)
 yes('regulated','学历获当地主管机关认可或已获 APC 接受的等效审定',comp)
 choose('compReg','当前药师注册地',keys(countries,four),comp)
 yes('registration','当前药师注册证、注册卡或主管机关在线登记截图，含适用起止日期',comp)
 yes('check','已完成资格审查并收到准考邮件',overseas)
 choose('caop','CAOP 结果',{pass:'首次通过',second:'第二次通过',retry:'首次未通过',failed:'两次均未通过',pending:'未取得合格结果'},comp)
 choose('opra','Knowledge 考试结果',{pass:'OPRA 已通过',legacy:'既有考试结果，APC 已书面确认接受',pending:'待考或未通过，可重考'},know)
 yes('award','已核实毕业当时课程认可、PharmBA 批准或等效性，以及注册或可注册依据',intl)
 yes('student','在澳洲以国际学生身份修读',p=>intl(p)&&is('country','au')(p))
 choose('nzBasis','Trans-Tasman 依据',{degree:'新西兰认可学位',review:'PCNZ 认可等效评审',aus:'澳洲课程，须向 APC 确认适用路径'},trans)
 yes('pcnz','已核实 PCNZ 课程认证或等效审定材料',trans)
 choose('nzReg','现有完整注册地',keys(countries,['au','nz']),trans)
 date('regStart','首次完整注册日期',p=>trans(p)||comp(p))
 date('regEnd','现行注册到期日（如有）',p=>trans(p)||comp(p),true)
 yes('nzFull','已有主管机构出具的初次及当前完整注册证明，附适用日期，且计划移民',trans)
 choose('ausCourse','澳洲 APC 课程与校区',{...programs,other:'历史或未列课程，已另核对应年份证明'},p=>intl(p)&&is('country','au')(p))
 choose('nzCourse','新西兰等效课程',{...equivalent,other:'其他或历史课程，已另核对应年份证明'},p=>is('country','nz')(p)&&(intl(p)||trans(p)&&is('nzBasis','degree')(p)))
 date('previous','原 SAO 签发日',update)
 choose('change','重发或更新理由',{expired:'原 SAO 到期且外部机构不再接受',reg:'新取得澳洲一般注册',work:'新增未评过的澳洲工作',phd:'澳洲大学药学博士',pending:'硕士、海外研究生学历或其他理由不适用'},update)
 yes('old','已有相应 SAO，已通过门户确认重发或更新类别及原结果有效期要求',update)
 date('changed','新取得一般注册或博士完成日期',p=>change('reg')(p)||change('phd')(p))
 yes('newReg','已备澳洲普通注册现行证书',change('reg'))
 yes('phd','澳洲大学药学相关 PhD，原件或完成信、完整成绩单、学校正式论文题名与摘要均齐全',change('phd'))
 choose('claim','是否另审药师工作',{yes:'另核工作经历',no:'仅评学历或注册'},route('intl','nz'))
 min('months','近十年完整注册后可核实的工作月数',12,'个月',work,120)
 yes('cv','CV 覆盖每段完整注册工作及起止日期、机构名、地址、联系方式',work)
 yes('workProof','每段均为完整注册医院或零售药师，非实习，每周严格超过 20 小时；逐雇主原表和辅助证据合并彩色 PDF',work)
 yes('fresh','仅含未评过的新经历，不含曾被 APC 拒绝的材料',change('work'))
 yes('sao','已取得适用的 Skills Assessment Outcome，并核实信件职业及有效期')
}
export function pharmacyChecks(x,p,get,issues,details){
 const d=get('submission'),a=get('completed'),country=get('country')
 if(initial(p)&&valid(a)&&valid(d)&&a>d)issues.push('学位尚未完成')
 if(get('requested')==='yes'){
  const start=get('request'),end=get('response')
  if(valid(start)&&valid(d)&&start<d)issues.push('补件通知早于递交日期')
  if(valid(start)){
   details.push('补件 180 天参考日 · '+new Date((dayIndex(start)+180)*86400000).toISOString().slice(0,10)+'，以通知为准')
   if(valid(end)&&(end<start||dayIndex(end)-dayIndex(start)>180))issues.push('补件不在通知后 180 天内')
  }
 }
 if(overseas(p)&&a==='2006-01-01')issues.push('2006-01-01 当天未列明等值学制，须 APC 确认')
 if(p.pharm==='knowledge'){
  if(country&&country!=='other'&&get('entry')!=='transfer')issues.push('通常 Knowledge 路径排除澳、新、加、爱、英、美学历')
  details.push('当前 Knowledge 清单将注册证明列为可选。OPRA 未通过可重考。执业另需临时注册与督导实践。')
 }
 if(p.pharm==='comp'){
  if(get('compBasis')==='degree'&&country&&!four.includes(country))issues.push('直接学历须来自加、爱、英、美之一')
  if(get('compBasis')==='review')details.push('境外学历转注册须核实审定依据，仍附原始学位材料')
  if(get('caop')==='failed')issues.push('CAOP 两次未通过，转 Knowledge 重新核对')
  if(get('caop')==='retry')issues.push('CAOP 尚有一次机会')
  details.push('CAOP 后另核临时注册、指定督导实践及口试。')
 }
 if(['nz','comp'].includes(p.pharm)){
  const s=get('regStart'),e=get('regEnd')
  if(valid(s)&&valid(d)&&s>d||valid(e)&&valid(d)&&e<d||valid(s)&&valid(e)&&s>e)issues.push('注册日期未覆盖递交日或顺序不符')
 }
 if(p.pharm==='intl'){
  if(country&&!['au','nz'].includes(country))issues.push('国际学生路径仅适用澳新认可药学学历')
  if(country==='au'&&Object.hasOwn(programs,get('ausCourse'))){
   const [,,,code,level,status,until,length,reg]=au[+get('ausCourse').slice(2)]
   details.push([code,'AQF '+level,status,until,length,reg].join(' · ')+'。当前名录不证明毕业当时获批。')
   if(valid(a)&&a>until)issues.push('完成日晚于本期认证届满日，另查续期名录')
  }
 }
 if(p.pharm==='nz'){
  if(get('nzBasis')==='degree'&&country&&country!=='nz'||get('nzBasis')==='aus')issues.push('须向 APC 确认 Trans-Tasman 学历路径')
  details.push('新西兰工作地点规则未明确限定澳洲，境外经历须向 APC 核实。')
 }
 if(p.pharm==='update'){
  const prev=get('previous'),c=get('changed')
  if(valid(prev)&&valid(d)){
   const year=String(+prev.slice(0,4)+3),anniv=year+prev.slice(4),edge=valid(anniv)?anniv:year+'-02-28'
   details.push('原 SAO 三周年参考日 · '+edge+'，签证效期以 Home Affairs 为准')
   if(get('change')==='expired'&&d<=edge)issues.push('未过三周年或处于边界，须提供外部机构不再接受的依据')
   if(['work','phd'].includes(get('change'))&&d>=edge)issues.push('原 SAO 已达三周年，须向 APC 核实是否先重发')
  }
  if(valid(prev)&&valid(d)&&prev>d)issues.push('原 SAO 签发日晚于申请日')
  if(['reg','phd'].includes(get('change'))&&valid(c)&&(valid(prev)&&c<=prev||valid(d)&&c>d))issues.push('变更日期须在原 SAO 后且不晚于递交日')
 }
}

const areas=[
 [['生物医学',/anatomy|physiology|biochem|immunolog|microbiolog|patholog|biomedical|解剖|生理|生化|免疫|微生物|病理/i],['药物化学及生物药剂',/medicinal chemistry|pharmaceutical chemistry|pharmaceutics|drug delivery|[药藥]物化[学學]|[药藥][剂劑][学學]/i],['药代与药效动力学',/pharmacokinetic|pharmacodynamic|[药藥]代|[药藥]效[动動]力/i],['药理与毒理',/pharmacolog|toxicolog|[药藥]理|毒理/i],['治疗与患者照护',/therapeutic|patient care|clinical pharmacy|pharmaceutical care|[临臨]床[药藥]|[药藥]物治[疗療]/i]],
 [['3.1 患者中心与文化回应',/patient.centred|patient.centered|cultural safety|culturally responsive|患者中心|文化安全/i],['3.2 实施用药计划',/dispens(?:ing|ed)|medication management|medicines management|medication plan|配[药藥]|用[药藥]管理/i],['3.3 监测评估用药',/medication review|drug monitoring|pharmacovigilance|adverse drug|[药藥]物[监監][测測]|用[药藥][评評]估/i],['3.4 药物调制',/compound(?:ing|ed)|extemporaneous|[药藥]物[调調]制/i],['3.6 健康促进',/health promotion|public health|preventive health|健康促[进進]|公共[衛卫]生/i]]
]
const hit=text=>areas.map(a=>a.filter(([,re])=>re.test(text)).map(([label])=>label))
const roleNames={hospital:'医院药师',retail:'零售或社区药师',intern:'实习或临时注册',industry:'工业药师',other:'其他或助理'}
const titles={hospital:/hospital pharmacist|[医醫]院[药藥][师師]/i,retail:/(?:retail|community) pharmacist|(?:零售|社区|社區)[药藥][师師]/i,intern:/intern pharmacist|pharmacist intern|provisionally registered|[实實][习習][药藥]/i,industry:/industrial pharmacist|工[业業][药藥][师師]/i,other:/pharmacy (technician|assistant)|[药藥]房助理/i}
const docs={apSigned:'逐雇主完整原表，含申请人与推荐人资料、实体地址、电话电邮、关系、准确日期、注册时段、工时、职位、职责、签名、日期与印章',apService:'核实实际岗位和周工时，所有变动和中断已拆段，排除实习与临时注册',apVerified:'主管机构证明覆盖本段申报的完整注册期间，核实初次和现行注册'}
const month=d=>+d.slice(0,4)*12+Number(d.slice(5,7))-1
const first=d=>month(d)+Number(!d.endsWith('-01'))
const last=d=>month(d)-Number(new Date((dayIndex(d)+1)*86400000).getUTCDate()!==1)
export function pharmacyConfig(x,p){
 const date=p.gate_APharmC_submission
 return {route:p.pharm,date,claim:work(p),target:x.codes['2013']==='251511'?'hospital':'retail',from:valid(date)?first(date)-120:null,until:valid(date)?month(date)-1:null,degree:initial(p)?p.gate_APharmC_completed:''}
}
export function pharmacyDates(body){
 const fields={apFrom:[],apTo:[],apFirst:[],apLast:[]}
 for(const line of String(body||'').normalize('NFKC').split(/[\n\u00b7;]+/)){
  const match=line.trim().match(/^(full registration (?:from|until)|(?:first|last) payslip|\u5b8c\u6574[\u6ce8\u8a3b][\u518c\u518a](?:\u8d77\u59cb\u65e5|\u8986\u76d6\u81f3|\u8986\u84cb\u81f3)|[\u9996\u672b]\u6708\u5de5[\u8d44\u8cc7][\u5355\u55ae]\u65e5\u671f)\s*:\s*(\d{4}-\d\d-\d\d)$/i)
  if(!match||!valid(match[2]))continue
  const k=/from|\u8d77\u59cb/i.test(match[1])?'apFrom':/until|\u81f3/i.test(match[1])?'apTo':/first|\u9996/i.test(match[1])?'apFirst':'apLast'
  fields[k].push(match[2])
 }
 return Object.fromEntries(Object.entries(fields).filter(([,v])=>new Set(v).size===1).map(([k,v])=>[k,v[0]]))
}
export function pharmacyJob(j,cfg,m,end,originalEnd){
 for(const [k,v] of Object.entries(pharmacyDates(j.body)))j[k]??=v
 const reasons=[],text=j.body||'',hints=Object.keys(titles).filter(k=>titles[k].test(text))
 let from=cfg.from,until=cfg.until
 if(!cfg.claim)reasons.push('当前未申请或暂不受理工作验证')
 if(!valid(cfg.date))reasons.push('缺递交日期')
 if(!['hospital','retail'].includes(j.apRole))reasons.push('仅核医院或零售药师，不含实习、工业岗位或助理')
 if(j.region!=='au'&&!(cfg.route==='nz'&&j.region==='off'&&j.apOff==='yes'))reasons.push('须核实澳洲工作，NZ 路径境外工作另需确认')
 if(!(j.hours>20))reasons.push('每周须严格超过 20 小时')
 if(j.relevant!=='yes'||j.proof!=='yes')reasons.push('须核实职责及证明')
 if(!valid(j.apFrom)||!valid(j.apTo)||j.apFrom>j.apTo)reasons.push('须填本段完整注册的起止日，长期注册填证明覆盖日')
 else if(from!==null){
  from=Math.max(from,first(j.apFrom))
  until=Math.min(until,last(j.apTo))
  if(valid(cfg.degree))from=Math.max(from,first(cfg.degree))
  if(from>until||m!==null&&end!==null&&(end<from||m>until))reasons.push('无同时覆盖完整注册与近十年窗口的完整月')
 }
 for(const [k,t] of Object.entries(docs))if(j[k]!=='yes')reasons.push('待核 · '+t)
 if(cfg.route==='update'&&j.apNew!=='yes')reasons.push('须排除已评或曾遭退件的工作')
 if(j.apProof==='pay'){
  const start=j.startDay||j.start+'-01',finish=j.current?cfg.date:j.endDay||j.end+'-31'
  if(!valid(j.apFirst)||!valid(j.apLast)||!start||!finish||j.apFirst<start||j.apLast>finish||j.apFirst>j.apLast||j.apFirst.slice(0,7)!==start.slice(0,7)||j.apLast.slice(0,7)!==finish.slice(0,7))reasons.push('工资单须在雇用期内且覆盖证明起止两月，在职请按证明截止日分段')
 }else if(!['tax','gov'].includes(j.apProof))reasons.push('缺首末月工资单、覆盖全期税单或政府信')
 if(!j.current&&originalEnd!==null&&cfg.until!==null&&originalEnd>cfg.until+1)reasons.push('工作结束日晚于申请月，请拆分已证明的时间')
 return {from,until,hints,topics:hit(text),reasons}
}
export function pharmacyControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','APC · 核对注册与雇主证明')
 const yes={'':'待核',yes:'是',no:'否'}
 const read=()=>pharmacyDates(o.body??j.body)
 const found=read()
 const add=(k,t,kind=yes)=>control(d,t,kind,o[k]??found[k],v=>change(o,k,v))
 const role=add('apRole','实际药师岗位',{'':'待核',...roleNames})
 const from=add('apFrom','完整注册起始日','date'),to=add('apTo','完整注册覆盖至','date')
 const proof=add('apProof','辅助证明（含本人及雇主、对应期间）',{'':'待核',pay:'首末月工资单',tax:'覆盖全期的所得税单',gov:'覆盖全期的政府信'})
 const pay=[add('apFirst','首月工资单日期','date'),add('apLast','末月工资单日期','date')]
 const display=()=>pay.forEach(el=>el.parentElement.hidden=proof.value!=='pay')
 display()
 proof.addEventListener('change',display)
 const checks=Object.entries({...docs,apNew:'更新时 · 本段从未评过且未遭拒',apOff:'NZ 路径境外经历 · APC 已确认接受此地区'}).map(([k,t])=>[k,add(k,t)])
 for(const el of [...Object.values(periods),ongoing,role,from,to,proof,...pay].filter(Boolean))el.addEventListener(['number','textarea'].includes(el.type)?'input':'change',()=>{
  if(el===periods.body){
   const next=read()
   for(const [k,f] of Object.entries({apFrom:from,apTo:to,apFirst:pay[0],apLast:pay[1]})){delete o[k];f.value=next[k]||''}
  }
  for(const [k,f] of checks)o[k]=f.value=''
  change(o,'apSigned','')
 })
}
export function pharmacyTimeline(x,p,work,education,monthLabel,parsed){
 const cfg=pharmacyConfig(x,p),inputs={},timeline=[]
 const courses=education.rows.map(r=>{
  const topics=hit(r.title+' '+(r.usedOutline?r.outline.content:''))
  return {program:r.program,code:r.code,title:r.title,grade:r.grade,status:r.status,credit:r.credit,outline:r.usedOutline,topics,candidate:topics.some(t=>t.length)&&r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)}
 })
 const tokens=new Set(parsed.study.join(' ').toUpperCase().match(/\b[A-Z0-9-]{3,24}\b/g)||[])
 const matches=au.flatMap((a,i)=>a[3].split(/ & | and /).some(k=>tokens.has(k.toUpperCase()))?['au'+i]:[])
 if(initial(p)&&valid(parsed.exact))inputs.gate_APharmC_completed=parsed.exact
 for(const [m,v] of work.series){
  const j=work.entries[v.job]
  timeline.push({month:monthLabel(m),source:v.job+1,sources:v.overlap||[v.job+1],hours:+j.hours,role:j.apRole,region:j.region})
 }
 const rows=work.entries.map((j,i)=>({source:i+1,hints:j.pharmacy.hints,topics:j.pharmacy.topics,role:j.apRole,from:j.apFrom,to:j.apTo,reasons:j.reasons,used:j.used}))
 if(timeline.length)inputs.gate_APharmC_months=timeline.length
 const topics=areas.map((group,i)=>group.map(([label],n)=>({label,weight:exam[i][n],courses:courses.filter(c=>c.candidate&&c.topics[i].includes(label)).map(c=>c.code),jobs:rows.filter(r=>r.topics[i].includes(label)).map(r=>r.source)})))
 return {...cfg,courses,matches,rows,timeline,topics,inputs,conflicts:work.socialConflicts.map(monthLabel)}
}
export function pharmacyView(parent,r,{make,section}){
 const box=section(parent,'APC · '+roleNames[r.target]+'评估依据',true)
 for(const k of r.matches)make(box,'p','课程代码线索，须核实校区与毕业批次 · '+programs[k])
 for(const c of r.courses)make(box,'p',c.code+' '+c.title+' · '+(c.candidate?'课程线索':'待核或排除')+' · '+(c.topics.flat().join('、')||'未识别主题'))
 for(const [i,group] of r.topics.entries()){
  const b=section(box,(i?'CAOP':'OPRA')+' · 考题分布与材料线索',r.route===(i?'comp':'knowledge'))
  make(b,'small','比例是考题分布，不是学历门槛、课程学分或通过率。工作关键词不代表已验证年资。')
  for(const t of group)make(b,'p',t.label+' · '+t.weight+'% · '+[...t.courses,...t.jobs.map(n=>'经历 '+n)].join('、').concat(!t.jobs.length&&!t.courses.length?'待核':''))
 }
 for(const j of r.rows)make(box,'p','经历 '+j.source+' · '+[...j.hints.map(k=>roleNames[k]),...j.reasons,j.used+' 个月'].join(' · '))
 if(!r.claim)return
 make(box,'p','近十年可核实 '+r.timeline.length+' 个完整月 · 至少 12 个月。只取工作、完整注册与申请窗口的交集，重叠不重复计入。医院和零售可列入 APC 核对，签证积分与提名职责另核。')
 if(r.conflicts.length)make(box,'p','跨地区重叠暂扣 · '+r.conflicts.join('、'))
 if(r.timeline.length){
  const d=section(box,'逐月核对',false)
  for(const v of r.timeline)make(d,'p',v.month+' · 经历 '+v.source+' · '+roleNames[v.role]+' · 每周 '+v.hours+' 小时'+(v.sources.length>1?' · 重叠 '+v.sources.join('、'):''))
 }
}
