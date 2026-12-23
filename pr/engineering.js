import {eaEnglish,eaDate} from './ea-english.js'
import {dayIndex} from './acs-days.js'

export const sources=["https://www.engineersaustralia.org.au/sites/default/files/2026-02/Prepare-your-migration-skills-assessment-application-Jan-2026.pdf","https://www.engineersaustralia.org.au/sites/default/files/2025-09/engineering-manager-occupational-category-description-sept-25.pdf","https://www.engineersaustralia.org.au/sites/default/files/2025-06/engineering-manager-summary-statement-jun-25.pdf",...['professional-engineer','engineering-technologist','engineering-associate'].map(c=>'https://www.engineersaustralia.org.au/sites/default/files/2025-06/'+c+'-summary-statement-jun-25.pdf')]
export const categories='https://www.engineersaustralia.org.au/about-engineering/occupational-categories'
const exams={
 ielts:['IELTS Academic / General',[6,6,6,6],[6,6,6,6],9],
 toefl:['TOEFL iBT（30 分制）',[12,13,21,18],[16,16,19,19],30],
 pte:['Pearson Academic',[50,50,50,50],[47,48,51,54],90],
 cam:['Cambridge C1 Advanced',[169,169,169,169],[169,169,169,169],210],
 cert:['LANGUAGECERT Academic',null,[57,60,64,70],100],
 met:['Michigan English Test',null,[56,55,57,48],80],
 celpip:['CELPIP General',null,[7,7,7,7],12]
}
export const engineerExam=p=>eaEnglish(p,exams)
const bands=['听力','阅读','写作','口语']
const num=v=>v!=null&&String(v).trim()!==''&&Number.isFinite(+v)
const isDate=v=>dayIndex(v)!==null
const isYear=v=>num(v)&&Number.isInteger(+v)&&+v>=1900&&+v<=2099
const codeOf=x=>x.codes['2022']||x.codes['2013']
const captions={pe:'Professional Engineer',et:'Engineering Technologist',ea:'Engineering Associate',em:'Engineering Manager'}
export function engineeringFields(x,{field,yes,choose,min,is,notes,links}){
 const manager=codeOf(x)==='133211'
 const cdr=p=>manager||p.eaRoute==='cdr'
 const accredited=p=>!manager&&['aus','wash','syd','dub'].includes(p.eaRoute)
 const accord=p=>accredited(p)&&p.eaRoute!=='aus'
 const specific=p=>p.eaRoute==='wash'&&is('coverage','fr','esInd','esCivil')(p)
 const scores=p=>Object.hasOwn(exams,p.gate_Engineers_language)
 const date=(k,title,when)=>field(k,title,{date:true},when)
 const year=(k,title,when,optional=false)=>field(k,title,{min:null,unit:'年',max:2099,optional},when)
 links.push(sources[0],categories)
 if(manager){
  links.push(...sources.slice(1,3))
  notes.push('Engineering Manager 使用 CDR，必须同时申请相关工作评估。专业工程师至少五年，工程管理至少两年。项目经理或项目工程师的头衔不能证明工程管理层级。')
  yes('degree','工程或工程相关学士或认可的相当资格，已核对前置教育')
  yes('executive','负责组织层面的工程战略、计划及运营，已核实管理级下属与授权范围')
  yes('sequence','专业工程经历在先，管理经历在后，无重复计月')
 }else{
  links.push('https://www.engineersaustralia.org.au/publications/engineers-australia-accredited-programs',...sources.slice(3))
  choose('category','EA 申请系统显示的职业类别',{pe:captions.pe,et:captions.et,ea:captions.ea})
  choose('coverage','Washington · 认可依据',{ordinary:'正式签约方认证',fr:'法国 CTI 协议覆盖',esInd:'西班牙工业工程硕士及 CGCOII 注册',esCivil:'西班牙土木工程硕士及 CICCP 注册'},p=>p.eaRoute==='wash')
  yes('specific','已核实特殊协议范围及适用注册凭证',specific)
  choose('status','课程认证状态',{full:'正式认证',temporary:'临时或预认证',none:'未获认证'},p=>accredited(p)&&!specific(p))
  yes('match','认证专业及学位名称与提名职业一致',accredited)
  yes('accord','院校、校区、课程、授课地及认可类别与清单一致',accredited)
  choose('basis','认证名单的年度依据',{entry:'入学或开课年',finish:'毕业年'},p=>accord(p)&&!specific(p))
  year('sign','相应协议正式签约年份',p=>accord(p)&&!specific(p))
  year('first','认证有效起始年',p=>accredited(p)&&!specific(p))
  year('last','认证末年（名单未注明可留空）',p=>accredited(p)&&!specific(p),true)
  year('entry','课程入学年',p=>accredited(p)&&!specific(p))
  year('finish','毕业年',p=>accredited(p)&&!specific(p))
  min('aqf','CDR · 工程资格的澳洲等值 AQF 等级',6,'级',cdr,10)
  notes.push('澳洲课程按入学年核实正式认证。国际协议另核毕业时的签约资格与项目清单所列年度。临时认证、未认证或跨专业提名需另核 CDR。')
 }
 yes('transcript','CDR · 成绩单可证明提名方向的核心技术知识',cdr)
 yes('own','CDR · 三篇本人撰写的职业事例已逐段编号，展示个人贡献',cdr)
 choose('based','CDR · 事例来源',{study:'仅学业项目',work:'含工作经历'},cdr)
 yes('reference','CDR · 所有取自工作的事例都有雇主证明',p=>cdr(p)&&is('based','work')(p))
 yes('summary','CDR · Summary Statement 中的段落能逐条支持能力要素',cdr)
 field('matrix','CDR · 粘贴能力索引，每行一项（如 '+(manager?'EM':'PE')+'1.1 CE1.2，CE2.4）。仅填编号，不填姓名或项目原文',{multiline:true,branchOnly:true},cdr)
 notes.push(manager?'工程经理按专用表 EM1.1 至 EM1.8 核对。通用指引另提及 16 项，请以对应类别的表格为准。':'CDR 能力索引按 PE、ET 或 EA 对应类别核对 1.1–1.6、2.1–2.4、3.1–3.6。系统仅核对段落引用和覆盖情况。')
 const assessment=p=>manager||is('employment','yes')(p)
 if(!manager)choose('employment','另申请相关工作评估',{yes:'申请',no:'本次不申请'})
 choose('service','相关工作评估 · 所在国家是否有强制服兵役要求',{none:'不适用',required:'适用',pending:'待核实'},assessment)
 yes('serviceProof','已备妥完成兵役的证明或豁免证书',p=>assessment(p)&&is('service','required')(p))
 yes('primary','逐段具备任职证明与职责记录，自雇有客户证明和发票',assessment)
 yes('secondary','全期政府文件可核验本人及雇主，或已核实自雇税务与经营证明',assessment)
 yes('salary','正常市场薪资且每周固定至少 20 小时，已排除不合资格岗位与休假',assessment)
 notes.push('受雇须核对至少五项主要工程职责、主管签名及联系资料、任职日期、薪酬及工时，另有覆盖全期的政府证明。工资单和银行流水不能代替政府证明。自雇另核客户函、发票、组织图、工商注册、纳税及经营流水。')
 choose('language','英语能力证明',{...Object.fromEntries(Object.entries(exams).map(([k,e])=>[k,e[0]])),study:'澳洲学习豁免',passport:'国籍与有效护照豁免',combined:'多次同类考试合并，个案核实',pending:'其他或不同计分制'})
 date('submission','预计申请日')
 date('testDate','英语考试日',scores)
 for(const [i,b] of bands.entries())min('band'+i,'英语 · '+b,null,'分',scores,210,0.5)
 yes('valid','授权安全考点考试，成绩在评估时仍可验证',scores)
 const study=is('language','study')
 min('weeks','澳洲 CRICOS 学习周数',92,'周',study,1000)
 min('level','澳洲课程 AQF 等级',6,'级',study,10)
 yes('graduate','已从澳洲院校毕业，合计两个学年且课程符合 CRICOS 要求',study)
 choose('passport','国籍与有效护照签发国',{uk:'英国',us:'美国',ca:'加拿大',nz:'新西兰',ie:'爱尔兰共和国',pending:'其他或不确定'},is('language','passport'))
 yes('citizen','具有所选国籍且持该国有效护照',is('language','passport'))
 yes('combined','所有成绩同类且均可验证，已备妥原始成绩单',is('language','combined'))
}
export function matrix(value,category){
 const prefix=category.toUpperCase()
 const required=(category==='em'?[8]:[6,4,6]).flatMap((size,i)=>Array.from({length:size},(_,j)=>prefix+(i+1)+'.'+(j+1)))
 const assigned=new Map(),invalid=[]
 for(const [i,s] of String(value||'').toUpperCase().split(/\r?\n/).entries()){
  if(!s.trim())continue
  const m=s.match(/^\s*(PE|ET|EA|EM)\s*([123]\.\d+)\s*[:：\-]?\s+(.+)$/)
  const k=m&&m[1]+m[2]
  const refs=m?m[3].trim().split(/[,，、;；\s]+/):[]
  if(!required.includes(k)||!refs.length||refs.some(t=>!/^CE[1-3]\.[1-9]\d*$/.test(t))){invalid.push(i+1);continue}
  assigned.set(k,[...new Set([...(assigned.get(k)||[]),...refs])].sort())
 }
 const refs=[...assigned.values()].flat()
 return {required,invalid,missing:required.filter(k=>!assigned.has(k)),episodes:[1,2,3].filter(n=>refs.some(r=>+r[2]===n)),assigned:Object.fromEntries(assigned)}
}

export function engineeringChecks(x,p,get,issues,details){
 const manager=codeOf(x)==='133211',category=manager?'em':get('category')
 if(manager){
  if(p.degree&&p.degree!=='Bachelor')issues.push('工程经理一般要求工程学士或相当资格，请另核等值')
  if(p.eaRoute&&p.eaRoute!=='cdr')issues.push('工程经理须使用 CDR 并申请相关工作评估')
 }
 if(manager||p.eaRoute==='cdr'){
  if(+p.episodes>3)issues.push('请选定三篇职业事例')
  if(Object.hasOwn(captions,category)){
   const m=matrix(get('matrix'),category)
   details.push(captions[category]+' · 有段落索引的能力 '+(m.required.length-m.missing.length)+' / '+m.required.length+' · 覆盖事例 '+m.episodes.length+' / 3')
   if(m.invalid.length)issues.push('能力编号、类别或段落格式待核 · 第 '+m.invalid.join('、')+' 行')
   if(m.missing.length)issues.push('缺少段落引用 · '+m.missing.join('、'))
   if(m.episodes.length<3)issues.push('能力索引未覆盖三篇职业事例')
  }
 }else if(['aus','wash','syd','dub'].includes(p.eaRoute)){
  const special=p.eaRoute==='wash'&&['fr','esInd','esCivil'].includes(get('coverage'))
  const expected={wash:'pe',syd:'et',dub:'ea'}[p.eaRoute]
  if(expected&&category&&expected!==category)issues.push('协议类别与所选职业类别不符，核对 '+captions[expected]+' 或 CDR')
  if(get('match')==='no')issues.push('跨专业提名请核对 CDR')
  if(!special){
   if(get('status')&&get('status')!=='full')issues.push('未获正式认证，须另核 CDR')
   const aus=p.eaRoute==='aus'
   const year=k=>isYear(get(k))?Number(get(k)):null
   for(const k of ['entry','finish','first','last',...(!aus?['sign']:[])])if(num(get(k))&&!isYear(get(k)))issues.push('认证年份应为 1900–2099 的整数')
   const entry=year('entry'),finish=year('finish'),first=year('first'),last=year('last'),sign=year('sign')
   if(entry&&finish&&entry>finish)issues.push('入学年晚于毕业年')
   if(first&&last&&first>last)issues.push('认证年度范围倒置')
   if(!aus&&sign&&finish&&finish<sign)issues.push('毕业时尚未成为正式签约方')
   const ref=aus||get('basis')==='entry'?entry:get('basis')==='finish'?finish:null
   if(ref&&first){
    details.push('课程核对年份 '+ref+' · 认证范围 '+first+' 至 '+(last||'未注明末年'))
    if(ref<first||last&&ref>last)issues.push('课程年份不在申报认证期间，请另核 CDR')
   }
   if(finish&&isDate(get('submission'))&&finish>+get('submission').slice(0,4))issues.push('递交年份早于毕业年份')
  }
 }
 const material=engineerExam(p)
 if(material)issues.push(...material.issues.filter(t=>material.rows.length!==1||!material.rows[0].warning||!t.endsWith(material.rows[0].warning)))
 const exam=exams[get('language')],date=get('testDate'),submitted=get('submission')
 if(get('language')==='combined')issues.push('合并不同场次仅限同类考试，需机构个案确认')
 if(!exam||!isDate(date))return
 const warning=eaDate(date,submitted)
 if(warning)issues.push(warning)
 if(get('language')==='toefl'&&date>='2026-01-21'){issues.push('新版 TOEFL 计分须另核，不按旧制折算。');return}
 const cuts=exam[date<'2025-08-07'?1:2]
 if(!cuts){issues.push(exam[0]+' 不在 2025-08-07 前的认可考试表内');return}
 for(const [i,cut] of cuts.entries()){
  const value=get('band'+i)
  if(!num(value))continue
  details.push(exam[0]+' · '+bands[i]+' '+value+' / '+cut)
  if(+value>exam[3]||!Number.isInteger(+value*(get('language')==='ielts'?2:1)))issues.push(bands[i]+'不符合该考试计分制')
  else if(+value<cut)issues.push(bands[i]+'尚差 '+(cut-value)+' 分')
 }
}

// Work assessment is optional outside Engineering Manager. Keep initial cues separate from verified employment.
export function engineeringJob(j,change,award,start,manager){
 const issues=[]
 if(award===null)issues.push('待补适用工程资格完成月')
 const monthHold=start!==null&&award!==null&&start<=award
 if(change.eaPay==='no')issues.push('不符合常规工程薪酬或工时')
 if(change.proof==='no')issues.push('缺任职或薪资证据')
 const body=j.body||''
 if(change.eaPay!=='yes'&&/stipend|scholarship|cash payments?|living allowance|unpaid leave|parental leave|study leave|津贴|奖学金|现金支付|育儿假|留职停薪|无薪假/i.test(body))issues.push('需排除非正常薪资或不计入的假期')
 if(change.eaScope!=='yes'&&/\b(?:lecturer|tutor|demonstrator|ph\.?d|mphil)\b|博士在读|讲师|助教/i.test(body))issues.push('教学或在读研究经历需分段核实')
 const role=manager?change.eaRole:'engineer'
 if(manager&&role==='manager'&&/\bproject (?:manager|engineer)\b|项目经理|项目工程师/i.test(body)&&change.eaExecutive!=='yes')issues.push('项目岗位不直接视为工程管理职务')
 const evidence=[]
 if(!['employee','self'].includes(change.eaType))evidence.push('受雇或自雇类别')
 if(change.eaType==='employee'){
  if(!Number.isInteger(+change.eaDuties)||+change.eaDuties<5)evidence.push('至少五项工程职责')
  if(change.eaRef!=='yes')evidence.push('雇主证明及签发信息')
  if(change.eaGov!=='yes')evidence.push('全期政府证明')
 }
 if(change.eaType==='self'){
  if(change.eaClients!=='yes')evidence.push('客户函及全期发票')
  if(change.eaBusiness!=='yes')evidence.push('营业注册、组织架构、税务及经营流水')
 }
 if(manager&&!['engineer','manager'].includes(role))evidence.push('任职层级')
 if(manager&&role==='manager'&&change.eaExecutive!=='yes')evidence.push('组织层级及管理权限')
 if(change.eaPay!=='yes')evidence.push('常规工程薪酬及工时')
 if(change.eaScope!=='yes')evidence.push('工程职责与非教学研究证明')
 return {issues,evidence,role,monthHold,ready:!issues.length&&!evidence.length&&!monthHold}
}
export {engineeringTimeline} from './ea-service.js'

// Relevance cues only. Neither a course name nor a role title proves accreditation.
export const engineeringTopics={
 '233911':['aircraft aerodynamics','aircraft structures','航空器设计'],
 '233912':['agricultural machinery design','irrigation engineering','农业机械设计'],
 '233913':['biomedical instrumentation','medical device engineering','生物医学仪器'],
 '312999':['engineering laboratory technician','engineering testing technician','工程试验技术员'],
 '233111':['chemical reaction engineering','chemical process design','化工过程设计'],
 '233211':['civil infrastructure design','civil engineering construction','土木工程设计'],
 '312211':['civil drafting','civil cad drafting','土木工程制图'],
 '233311':['electric power systems','high voltage engineering','电力系统设计'],
 '312311':['electrical drafting','electrical schematic drafting','电气制图'],
 '312411':['electronics drafting','electronic schematic drafting','电子制图'],
 '233411':['electronic circuit design','microelectronics engineering','电子电路设计'],
 '133211':['engineering strategy and governance','director of engineering','工程管理战略'],
 '233999':['engineering professionals nec','engineering professional nec','其他未分类工程专业人员'],
 '233914':['engineering technology','engineering technologist','工程技术学'],
 '233915':['environmental engineering','wastewater treatment design','环境工程'],
 '233212':['soil mechanics','foundation engineering','岩土工程'],
 '233511':['industrial systems engineering','industrial engineering','工业工程'],
 '233112':['materials science and engineering','metallurgical engineering','材料工程'],
 '233512':['mechanical systems design','mechanical engineering design','机械系统设计'],
 '312511':['mechanical drafting','mechanical cad drafting','机械制图'],
 '233611':['mine planning and design','mining engineering','采矿工程'],
 '233916':['naval architecture','ship hydrodynamics','船舶设计'],
 '233612':['petroleum reservoir engineering','petroleum engineering','石油工程'],
 '233513':['manufacturing plant design','production engineering','生产工程'],
 '233214':['structural analysis','structural engineering','结构工程'],
 '263311':['telecommunications engineering','radio communications engineering','电信工程'],
 '313212':['telecommunications field testing','telecommunications commissioning','电信现场调试'],
 '263312':['telecommunications network engineering','telecommunications network design','电信网络设计'],
 '313213':['telecommunications network planning','telecom capacity planning','电信网络规划'],
 '313214':['telecommunications technical officer','telecommunications equipment maintenance','电信设备维护'],
 '233215':['transport engineering','traffic engineering','交通工程']
}

// Only accept explicitly mapped lines. A duty description or a grade is never a paragraph reference.
export function readIndex(text){
 const values=[],unread=[]
 for(const [i,s] of text.normalize('NFKC').split(/\r?\n/).entries()){
  const m=s.trim().match(/^(PE|ET|EA|EM)\s*([123]\.\d+)\b(.*)$/i)
  if(!m)continue
  const tail=m[3].trim().replace(/^[:：|–—-]\s*/,'').replace(/[、，;]/g,',')
  const refs=tail.split(/[\s,|]+/).filter(Boolean)
  if(!refs.length||refs.some(r=>!/^CE[1-3]\.[1-9]\d*$/i.test(r))){unread.push(i+1);continue}
  values.push(m[1].toUpperCase()+m[2]+' '+refs.map(r=>r.toUpperCase()).join(', '))
 }
 return {values,unread}
}
export function indexFor(files,cat){
 const matches=files.map(readIndex).filter(x=>x.values.length)
 if(!matches.length)return {message:'未找到清晰的能力索引行。请在上方逐行填写能力编号和 CE 段落。'}
 if(matches.length!==1)return {message:'识别到多份索引，无法判断适用版本。请手动核对。'}
 const {values,unread}=matches[0]
 if(!cat||!Object.hasOwn(captions,cat))return {message:'请先选择 EA 职业类别。'}
 if(values.some(s=>!s.startsWith(cat.toUpperCase())))return {message:'文件中的能力类别与本次选择不符，或存在混合类别。'}
 const value=values.join('\n')
 const m=matrix(value,cat)
 if(m.invalid.length||value.length>8000)return {message:'存在无效能力编号或超出长度限制，请手动核对。'}
 return {value,message:'已带入 '+(m.required.length-m.missing.length)+' / '+m.required.length+' 项能力的段落索引。请核实对照内容。'+(unread.length?' 未识别的源文件行号为 '+unread.join('、'):'')}
}
