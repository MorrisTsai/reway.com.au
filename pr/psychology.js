import {dayIndex} from './acs-days.js'
const urls={
 "migration": "https://psychology.org.au/study-careers/assessment-of-overseas-qualifications/skilled-migration",
 "terms": "https://psychology.org.au/website-policies/aps-assessments-terms-and-conditions",
 "jobs": "https://psychology.org.au/study-careers/assessment-of-overseas-qualifications/skilled-employment-statement",
 "standards": "https://apac.au/wp-content/uploads/2025/12/APAC-Accreditation-Standards-for-Psychology-Programs-effective-1-December-2025.pdf",
 "guide": "https://apac.au/wp-content/uploads/2026/09/APAC-Evidence-Guide-for-Psychology-Programs-2025.pdf",
 "faq": "https://apac.au/faqs/"
}
export const psychSources=Object.fromEntries(Object.values(urls).map((v,i)=>[v,['APS 技术移民与职业代码','APS 材料与英语规则','APS 工作年资声明','APAC 2025 认证标准','APAC 实习与督导参考','APAC 时数说明'][i]]))
const code=x=>x.codes['2013']
const scopes={'272311':'临床心理学','272312':'教育与发展心理学','272313':'组织心理学','272399':'其他心理师'}
const tests={ielts:{name:'IELTS Academic',overall:7,target:[7,7,6.5,7],floor:[6.5,6.5,6.5,6.5],max:9,step:0.5},pte:{name:'PTE Academic',overall:63,target:[58,59,60,76],floor:[53,54,60,66],max:90,step:1}}
const bands=['听力','阅读','写作','口语']
const routes={au:['澳洲一般注册心理师',12],off:['境外当地注册心理师',36],free:['无注册制度地区取得最高学历后的心理工作',36],academicAU:['澳洲认可院校或研究机构学术工作',12],academicOff:['海外认可院校或研究机构学术工作',36]}
const options=Object.fromEntries(Object.entries(routes).map(([k,[label]])=>[k,label]))
const programs={fifth:['第 5 年硕士 · 实习及技能训练',300,0],master:['第 5–6 年授课硕士（含合并 PhD）',1000,400],doctor:['第 5–7 年专业博士',1500,600],sixth:['第 6 年独立专科课程',750,300],other:['其他结构，须核对等值依据',0,0]}
const dateOk=v=>dayIndex(v)!==null
function shift(date,months){
 const d=new Date(Date.UTC(+date.slice(0,4),+date.slice(5,7)+months,0))
 d.setUTCDate(Math.min(d.getUTCDate(),+date.slice(-2)))
 return d.toISOString().slice(0,10)
}
const pg=p=>p.psych==='degree'&&p.gate_APS_sequence==='professional'
const ses=p=>!!routes[p.gate_APS_work]
export function psychFields(x,{choose,field,min,yes,is,notes,links}){
 links.push(...Object.values(urls).filter(u=>!links.includes(u)))
 notes.push('APS 只核对已完成的学历。工作不能补足心理学教育序列。年资声明须另申请，签证计分另核。')
 const date=(k,t,when)=>field(k,t,{date:true},when)
 date('submission','APS 学历评估申请日')
 const degree=p=>p.psych==='degree'
 choose('sequence','心理学教育序列',{professional:'基础、专业预备及专业研究生训练',phd:'至少三年基础序列后取得心理学 PhD',decision:'已有 APS 六年等值结论'},degree)
 const study=p=>degree(p)&&is('sequence','professional','phd')(p)
 min('foundation','第一阶段心理学全职等值学年',3,'年',p=>degree(p)&&is('sequence','phd')(p),50,0.5)
 yes('level1','有 Level 1 基础能力及课程考核证明',study)
 yes('phd','已完成心理学 PhD，有专业与研究成果证明',p=>degree(p)&&is('sequence','phd')(p))
 yes('decision','已取得并核对适用的 APS 六年等值结论',p=>degree(p)&&is('sequence','decision')(p))
 for(const [k,t] of Object.entries({level2:'Level 2 专业预备能力及研究项目',advanced:'Level 3 高阶专业课程与考核',research:'研究训练及成果',practice:'受督导的专业实践与多样化场景、服务对象及记录'}))yes(k,t,pg)
 choose('program','对照 APAC 实习结构',Object.fromEntries(Object.entries(programs).map(([k,v])=>[k,v[0]])),pg)
 field('placement','实习记录（选填，每行一段，优先于原文）例如 Placement 1: 180 hours, direct client 70 hours, supervision 24 hours, individual 12 hours',{multiline:true,branchOnly:true},pg)
 for(const [k,label] of Object.entries({total:'实习总时数（第 5 年单独课程含技能训练）',client:'其中直接服务时数',supervision:'督导时数',individual:'其中个别督导时数'}))min(k,label,0,'小时',pg,100000,0.01)
 yes('placementProof','实习顺序、分段时数、个别督导比例及偏离指引理由已备',pg)
 yes('general','现持 AHPRA 无条件一般注册，非临时或附条件注册',p=>p.psych==='reg')
 const c=code(x)
 choose('endorsement','AHPRA 专业认可 · '+scopes[c],c==='272399'?{none:'无对应三类专科认可',other:'其他专科认可',special:'持临床、教育与发展或组织心理认可，核对专属代码'}:{match:'有对应的 '+scopes[c]+' 认可',none:'没有专科认可',different:'只有其他方向认可'})
 if(c!=='272399')yes('verified','已核实对应认可在申请时有效',is('endorsement','match'))
 yes('certificates','每项已完成心理学学历的证书及官方成绩单，包含原文、学分或时数与成绩')
 yes('transfer','转学分或减免未详列的部分已附来源院校成绩单，或不适用')
 yes('single','非学位单科主修已附单科成绩及入读前学位证，或不适用')
 yes('docs','适用会员、注册、执照、代理授权及每次更名证明齐备，护照摘录不代替更名证明')
 choose('translation','资格材料翻译',{english:'全部英文',au:'原文及澳洲 NAATI 翻译',overseas:'原文及境外当地认可译员翻译'})
 choose('thesis','论文或主要研究项目',{english:'英文',foreign:'非英文',none:'没有'})
 yes('project','完整项目及导师、评审名单，列明职业与所属机构',is('thesis','english','foreign'))
 yes('abstract','标题页、目录和摘要附认证英文译本',is('thesis','foreign'))
 choose('language','APS 英语证明',{education:'全部心理学高等教育符合豁免条件',ielts:'IELTS Academic',pte:'PTE Academic',pending:'其他考试或尚未确认'})
 choose('country','全部心理学训练所在地区',{listed:'仅澳洲、新西兰、爱尔兰共和国、英国、加拿大、美国',sa:'有南非训练',other:'包含其他国家或地区'},is('language','education'))
 yes('medium','所有心理学高等教育课程均以英文授课',is('language','education'))
 choose('sittings','同类完整考试次数',{one:'一次',two:'两次合并'},is('language','ielts','pte'))
 for(const [k,t] of Object.entries(tests))for(const n of [1,2]){
  const when=p=>is('language',k)(p)&&(n===1||is('sittings','two')(p))
  const prefix=k+n,label=t.name+' 第 '+n+' 次 · '
  date(prefix+'date',label+'考试日',when)
  min(prefix+'overall',label+'总分',t.overall,'分',when,t.max,t.step)
  bands.forEach((b,i)=>min(prefix+i,label+b,t.floor[i],'分',when,t.max,t.step))
 }
 choose('work','另申请 Skilled Employment Statement',{skip:'本次仅评估资格',...options})
 date('request','工作年资声明拟申请日',ses)
 yes('positive','已取得 APS 技术移民正面评估',ses)
 yes('age','申请时低于相应签证年龄上限',ses)
 yes('positions','已逐一列出近十年全部岗位并标明心理师或心理工作性质，提供每周至少 20 小时的证明',ses)
 date('highest','最高学历取得日',is('work','free'))
 yes('researchOnly','持研究型（纯研究）心理学研究生学位',is('work','academicAU','academicOff'))
 for(const [k,[label,m]] of Object.entries(routes))min(k,label+' · 近十年合资格月数',m,'个月',is('work',k),120)
}
export function psychChecks(x,p,get,issues,details){
 const c=code(x),day=get('submission'),end=get('endorsement')
 if(c!=='272399'&&end!=='match')issues.push('提名 '+c+' 必须有对应的 '+scopes[c]+' 专业认可。'+(end==='none'?'请改核 272399，仍须满足基础评估条件。':'请按实际认可方向核对职业代码。'))
 if(c==='272399'&&end==='special')issues.push('请核对专属职业代码 272311、272312 或 272313')
 if(p.psych==='degree'&&get('sequence')!=='decision')issues.push('由 APS 判定六年教育序列等值，不能只累计学年')
 if(p.psych==='degree'&&get('sequence')==='phd'&&get('thesis')==='none')issues.push('PhD 须核对论文或主要研究项目')
 if(pg(p)){
  const prog=programs[get('program')]
  if(prog&&prog[1]){
   const [,total,client]=prog
   details.push('APAC 指引参考 '+total+' 小时'+(client?'，通常含直接服务 '+client+' 小时':'')+'。差异可以提交理由。')
   if(+get('total')<total||client&&+get('client')<client)details.push('低于参考时数，备妥课程安排与差异说明')
  }
  if(+get('individual')>+get('supervision')||+get('client')>+get('total')||+get('supervision')>+get('total'))issues.push('实习各项时数与总数矛盾')
  if(+get('individual')*2<+get('supervision'))details.push('个别督导合计低于一半，请逐段核实')
 }
 const language=get('language'),test=tests[language]
 if(language==='education'&&get('country')!=='listed'){
  if(get('country')==='sa'&&dateOk(day)&&day<'2026-08-01')issues.push('南非训练涉及历史申请，须核对当时豁免条件')
  else issues.push('不符合列明的英语学习地区范围，请核对考试。2026-08-01 起有南非训练也须提供英语证明')
 }
 if(test){
  const two=get('sittings')==='two',dates=[],best=[0,0,0,0]
  for(const n of two?[1,2]:[1]){
   const k=language+n,date=get(k+'date')
   dates.push(date)
   if(dateOk(date)&&dateOk(day)&&(date>day||shift(date,24)<day))issues.push('第 '+n+' 次考试不在申请前两年内')
   for(const id of ['overall',0,1,2,3]){
    const value=+get(k+id)
    if(Number.isFinite(value)&&!Number.isInteger(value/test.step))issues.push('第 '+n+' 次成绩增量有误 · '+(bands[id]||'总分'))
    if(id!=='overall'&&value<=test.max&&value>best[id])best[id]=value
   }
  }
  if(two&&dates.every(dateOk)&&(dates[1]<=dates[0]||dates[1]>shift(dates[0],6)))issues.push('两次须按日期顺序且相距不超过六个月')
  bands.forEach((b,i)=>{
   if(best[i]<test.target[i])issues.push(test.name+' · '+b+' 至少 '+test.target[i])
   else details.push(test.name+' · '+b+' 最高 '+best[i]+' / '+test.target[i])
  })
 }
 if(ses(p)){
  const request=get('request')
  if(dateOk(request)&&dateOk(day)&&request<day)issues.push('年资声明须在正面评估后申请')
  if(get('work')==='free'&&dateOk(get('highest'))&&dateOk(request)&&shift(get('highest'),36)>request)issues.push('取得最高学历后尚不足三年')
 }
}
const placementPattern=/^(?:placement|practicum|实习|實習)\s*#?(\d+)\s*[:：]\s*(?:total\s*)?([\d.]+)\s*(?:hours?|hrs?|小时|小時)[,，;； ]+\s*(?:direct client(?: contact)?|直接服务|直接服務)\s*[:：]?\s*([\d.]+)\s*(?:hours?|hrs?|小时|小時)[,，;； ]+\s*(?:supervision|督导|督導)\s*[:：]?\s*([\d.]+)\s*(?:hours?|hrs?|小时|小時)[,，;； ]+\s*(?:individual(?: supervision)?|个别督导|個別督導)\s*[:：]?\s*([\d.]+)\s*(?:hours?|hrs?|小时|小時)\.?$/i
export function psychPlacements(text){
 const rows=[],ids=new Set(),inputs={}
 for(const s of text.split(/\r?\n/)){
  if(!/^(?:placement|practicum|实习|實習)\s*#?\d+/i.test(s.trim()))continue
  const m=s.trim().match(placementPattern)
  if(!m){rows.push({ok:false,reasons:['缺少分项或格式待核']});continue}
  const [id,total,client,supervision,individual]=m.slice(1).map(Number)
  const reasons=[]
  const ok=id>0&&Number.isSafeInteger(id)&&m.slice(2).every(v=>/^\d+(?:\.\d{1,2})?$/.test(v))&&total>0&&total<=100000&&client<=total&&supervision<=total&&individual<=supervision&&!ids.has(id)
  if(!ok)reasons.push('编号重复或数值矛盾')
  ids.add(id)
  if(id===1&&total<180)reasons.push('首段不足参考 180 小时')
  if(supervision*(id===1?7.5:15)<total)reasons.push('督导不足参考比例 1:'+ (id===1?7.5:15))
  if(individual*2<supervision)reasons.push('个别督导少于一半')
  rows.push({id,total,client,supervision,individual,ok,reasons})
 }
 const complete=rows.length>0&&rows.every((r,i)=>r.ok&&ids.has(i+1))
 if(complete)for(const k of ['total','client','supervision','individual'])inputs['gate_APS_'+k]=Math.round(rows.reduce((s,v)=>s+v[k],0)*100)/100
 return {rows,complete,inputs}
}
const foundation=[
 ['心理学史与哲学',/history of psychology|philosophy of psychology|心理学史|心理學史/i],
 ['批判思维与偏差',/critical thinking|cognitive bias|批判思[维維]/i],
 ['心理健康',/mental health|well.?being|心理健康/i],
 ['心理障碍及干预',/psychopathology|abnormal psychology|psychological disorders|evidence.based intervention|变态心理|變態心理/i],
 ['学习与记忆',/learning and memory|psychology of learning|memory|记忆|記憶/i],
 ['认知、语言与知觉',/cogniti|psycholinguist|perception|认知心理|認知心理/i],
 ['动机与情绪',/motivation|emotion|情[绪緒]|动机|動機/i],
 ['行为生物基础',/neuroscience|biological psychology|biopsychology|behaviou?ral neuroscience|神经科学|神經科學/i],
 ['生命周期发展',/developmental psychology|lifespan development|发展心理|發展心理/i],
 ['社会心理',/social psychology|社会心理|社會心理/i],
 ['心理评估与测量',/psychometric|psychological (?:measurement|assessment|testing)|心理[测測][量验驗]/i],
 ['研究方法与统计',/research methods|statistics|quantitative methods|研究方法|统计学|統計學/i]
]
const common={
 culture:['文化安全与反思',/cultural (?:safety|responsiveness|competence)|cross.cultural|indigenous psychology|文化安全/i],
 evidence:['文献批判',/literature review|critical (?:review|appraisal)|systematic review|文献综述|文獻回顧/i],
 ethics:['伦理责任',/ethic|professional conduct|[伦倫]理/i],
 team:['团队协作',/interprofessional|teamwork|collaborative practice|团队合作|團隊合作/i],
 project:['独立研究',/thesis|dissertation|research project|capstone|研究项目|研究計畫|[论論]文/i],
 care:['自我照护',/self.care|psychosocial risk|burnout|自我照[护護]/i],
 digital:['数字技术',/digital (?:technolog|ethic|psychology)|telepsychology|e.mental health|数字心理/i],
 interview:['专业访谈',/interview|counselling skills|[访訪][谈談]/i],
 assessment:['心理评估',/psychological assessment|clinical assessment|psychometric|心理[评評][估量]/i],
 intervention:['心理干预',/intervention|psychotherapy|cognitive behavio[u]?ral therapy|心理治[疗療]|心理干[预預]/i]
}
const topics=foundation.map(([t,re],i)=>['1.1.'+(i+1),t,re])
function level(n,start,arr){
 arr.forEach((v,i)=>topics.push([n+'.'+(start+i),...(typeof v==='string'?common[v]:v)]))
}
level(1,2,['culture','evidence','ethics','team','project','care','digital'])
level(2,1,['interview','assessment','intervention','team','project','care','digital'])
level(3,1,['evidence',['实证实践',/evidence.based practice|scientist.practitioner|实证实践/i],'interview','assessment',
 ['诊断分类',/diagnosi|diagnostic(?! (?:radiography|imaging|radiology))|\bdsm.?(?:5|v)\b|\bicd.?(?:10|11)\b|[诊診][断斷]/i],
 ['个案概念化',/case (?:conceptuali[sz]ation|formulation)|[个個]案概念化/i],'intervention',
 ['疗效追踪',/outcome monitoring|client progress|treatment outcome|疗效追踪/i],'team',
 ['执业范围及咨询',/scope of practice|peer consultation|competence boundaries/i],
 ['专业报告',/report writing|psychological report|心理[报報]告/i],
 ['转介与记录',/record.keeping|referral management|practice management|转介|轉介/i],
 'ethics',['反思实践',/reflexiv|reflective practice|反思实[践踐]/i],
 ['实践改进',/practice evaluation|quality improvement|service evaluation|质量改进/i],'project','care','digital'])
const special=[
 ['272311',/\b(?:clinical|forensic|health) psycholog(?:ist|y)|neuropsycholog(?:ist|y)\b|[临臨]床心理/i],
 ['272312',/\b(?:educational(?: and developmental)?|school) psycholog(?:ist|y)\b|教育心理/i],
 ['272313',/\b(?:organi[sz]ational|industrial|occupational) psycholog(?:ist|y)\b|[组組][织織]心理/i],
 ['272399',/\b(?:counsell?ing|sport|community) psycholog(?:ist|y)\b|咨询心理|运动心理/i]
]
const areas=text=>special.filter(([,re])=>re.test(text)).map(([k])=>k)
const cues=text=>topics.filter(([,t,re])=>re.test(text)).map(([id,t])=>id+' '+t)
export function psychJob(j,change,config,end,award,first){
 const path=config.psychRoute,reasons=[],text=(j.title||'')+' '+j.body
 const hints=areas(text),duties=cues(j.body)
 if(!Object.hasOwn(routes,path))reasons.push('未选择另申请的年资途径')
 else{
  if(!dateOk(config.psychRequest))reasons.push('缺年资声明申请日')
  if(j.psyType!==path)reasons.push('岗位与本次年资途径不符或待核')
  const region=['au','academicAU'].includes(path)?'au':'off'
  if(j.region!==region)reasons.push('地区不符或待核')
  if(path==='free'){
   if(award===null)reasons.push('最高学历日期待核')
   else first=Math.max(first,award+1)
  }
  if(path.startsWith('academic')&&!config.psychResearch)reasons.push('纯研究学位待核')
  if(change.relevant!=='yes'||change.proof!=='yes'||j.current&&change.current!==true)reasons.push('须确认职责、证据及在职状态')
  if(j.psyProof!=='yes')reasons.push('须逐段确认注册或机构条件、心理工作性质和每周工时')
  if(end!==null&&end<first)reasons.push('不在可核算完整月内')
 }
 return {hints,duties,reasons,first}
}
export function psychTimeline(x,p,work,education,monthLabel,parsed){
 const route=p.gate_APS_work,request=p.gate_APS_request,inputs={}
 const placements=pg(p)?psychPlacements(p.gate_APS_placement||parsed.study.join('\n')):null
 if(placements)Object.assign(inputs,placements.inputs)
 const courses=education.rows.map(r=>{
  const text=r.title+' '+(r.usedOutline?r.outline.content:'')
  const matches=cues(text),hints=areas(text)
  return {program:r.program,code:r.code,title:r.title,credit:r.credit,status:r.status,grade:r.grade,outline:r.usedOutline,matches,hints,candidate:r.credit>0&&r.status==='passed'&&r.related!=='conflict'&&r.related!=='no'&&!!(matches.length||hints.length)}
 })
 const missing=topics.map(([id,t])=>id+' '+t).filter(t=>!courses.some(r=>r.candidate&&r.matches.includes(t)))
 const rows=work.entries.map((j,i)=>({source:i+1,start:j.startDay||j.start,end:j.current?monthLabel(work.last):j.endDay||j.end,role:j.psyType,scope:j.psyProof,hours:j.hours,region:j.region,used:j.used,verified:j.verified,reasons:j.reasons,hints:j.psych.hints,duties:j.psych.duties,first:monthLabel(j.psych.first)}))
 const timeline=[...work.series].map(([m,v])=>({month:monthLabel(m),source:v.job+1,sources:v.overlap||[v.job+1],region:v.region,hours:+rows[v.job].hours}))
 if(ses(p)&&timeline.length)inputs['gate_APS_'+route]=timeline.length
 return {code:code(x),route,request,highest:route==='free'?p.gate_APS_highest:null,inputs,courses,missing,placements,rows,timeline}
}
export function psychControls(d,o,periods,ongoing,{control,change,make}){
 make(d,'strong','APS · 年资声明（选填）')
 const type=control(d,'本段任职类别',{'':'待核',...options,other:'不属于上述类型'},o.psyType,v=>change(o,'psyType',v))
 const proof=control(d,'全段符合所选注册、无注册制度或认可学术机构条件，已核对心理工作性质及每周工时（职位说明、合同、税单或薪资记录）',{'':'待核',yes:'已核实',no:'缺证据'},o.psyProof,v=>change(o,'psyProof',v))
 for(const el of [...Object.values(periods),ongoing,type].filter(Boolean))el.addEventListener(['number','textarea'].includes(el.type)?'input':'change',()=>{proof.value='';change(o,'psyProof','')})
}
export function psychView(parent,r,{make,section}){
 const box=section(parent,'APS · '+scopes[r.code]+' '+r.code,true)
 make(box,'small','按课程及大纲查找 APAC 能力线索。同一主题可出现在不同阶段，不能证明层级、等值或专科认可。')
 for(const c of r.courses)make(box,'p',[c.code,c.title,c.hints.map(k=>scopes[k]).join('、'),c.matches.join('、'),c.candidate?'待核实层级':'未计入'].filter(Boolean).join(' · '))
 if(r.missing.length)make(section(box,'未找到明确课程证据的主题',false),'p',r.missing.join('、'))
 if(r.placements?.rows.length){
  for(const v of r.placements.rows)make(box,'p',(v.id?'实习 '+v.id+' · 总计 '+v.total+' 小时 · 直接服务 '+v.client+' · 督导 '+v.supervision+' · 个别 '+v.individual:'实习记录')+' '+v.reasons.join('、'))
  if(!r.placements.complete)make(box,'p','编号不连续、分项不足或冲突，暂停自动汇总。')
  make(box,'small','APAC 督导及实习时数只供参考，偏离时需核对理由。')
 }
 if(!routes[r.route]){make(box,'p','学历评估不累计工作年资。需要工作声明时请另选途径。');return}
 make(box,'p',options[r.route]+' · 完整月 '+r.timeline.length+' / '+routes[r.route][1]+'。近十年每周至少 20 小时，重叠只计一次。请另核正面评估、年龄及签证条件。')
 for(const j of r.rows)make(box,'p','经历 '+j.source+' · '+[...j.hints.map(k=>scopes[k]),...j.duties,...j.reasons,j.used+' 个月'].join(' · '))
 if(r.timeline.length){
  const d=section(box,'逐月核对',false)
  for(const v of r.timeline)make(d,'p',v.month+' · 经历 '+v.source+' · 每周 '+v.hours+' 小时'+(v.sources.length>1?' · 重叠 '+v.sources.join('、'):''))
 }
}
