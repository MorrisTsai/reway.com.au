import {programs} from './aims-programs.js'
import {dayIndex} from './acs-days.js'
const urls=[
 "https://aims.org.au/common/Uploaded%20files/Overseas%20Skills%20Assessment/Guidelines%20for%20Assessment%20-%20MLS%20MLT%20v18.4.pdf",
 "https://aims.org.au/common/Uploaded%20files/Overseas%20Skills%20Assessment/Guidelines%20For%20Assessment_Pathology%20Collector_v12.4.pdf",
 "https://aims.org.au/Web/Services/Qualification-Assessment.aspx",
 "https://www.aims.org.au/Web/Services/university-program-accreditation-unauth.aspx?WebsiteKey=d4c31fa4-467a-4959-b48b-cae3ea93e516",
 "https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/english-language/proficient-english",
 "https://aims.org.au/common/Uploaded%20files/Overseas%20Skills%20Assessment/MLS_IVF_SkillsAssessGuide_GMLSIVF_v4.3.pdf"
]
export const labSources=Object.fromEntries(urls.map((url,i)=>[url,['AIMS 检验科学家及技术员指南','AIMS 病理采样指南','评估申请与英语更新','AIMS 认可院校与历史课程','Proficient English 分数表','AIMS IVF 专项指南'][i]]))
const schools={45817:'Adelaide University',30164:'CQUniversity',29989:'Charles Darwin University',30577:'Charles Sturt University',41012:'Curtin University',12487:'Fiji National University',41008:'Flinders University',27528:'Griffith University',30210:'James Cook University',32587:'Murdoch University',41009:'QUT',30557:'RMIT University',41010:'University of Western Australia',40261:'University of Otago',36993:'University of South Australia',37127:'University of Southern Queensland',30254:'University of Tasmania',41015:'AUT',41014:'Massey University',45819:'University of Canberra',41013:'UTS'}
const highlights={10:'2025 年起按 2020 报告核对，至 2031 年底',18:'须与课程负责人核对',28:'2011 年后仍可按 2009 报告核对',47:'含 2018 年毕业生。2019 年起按 2019 报告核对，最迟 2024 年底',48:'含生物医学、遗传及分子生物、法医生物及毒理方向',57:'仅 BP147P12A',71:'须在 2017 年前入学，按 2013 年 4 月报告核对至 2019 年底',74:'2026 年起核对转至 Adelaide University 的记录',80:'严格按 2022 报告，三学期制',85:'2024 年后无新生，按 2021 报告核对',86:'曾用代码 M7U',93:'2018 年后按 2014 年 10 月报告核对',99:'2017 年前入学，按 2015 年 11 月报告核对至 2019 年底'}
export const labPrograms=programs.map(([id,title,code,status,from,to],i)=>({
 key:'a'+i,id,i,title,code,status,from,to,school:schools[id],note:highlights[i],
 label:[schools[id],title,code,status||'状态待查',from+' – '+to].filter(Boolean).join(' · ')
}))
const byKey=new Map(labPrograms.map(v=>[v.key,v]))
const programOptions=Object.fromEntries(labPrograms.map(v=>[v.key,v.label]))
const valid=d=>dayIndex(d)!==null
const present=v=>v!=null&&v!==''&&Number.isFinite(+v)
function shift(d,n){
 const end=new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7)+n,0))
 end.setUTCDate(Math.min(end.getUTCDate(),+d.slice(-2)))
 return end.toISOString().slice(0,10)
}
const routes={
 '234611':{acc:'1 · AIMS 认可课程及指定选课路径',science:'2 · 科学学位及专业考试',special:'3 · 研究生学历及特别专业考试',ivfPG:'IVF 专项 · 专业研究生免笔试路径',ivfExam:'IVF 专项 · 本科及专业考试'},
 '311213':{diploma:'检验学历及诊断病理经验',nz:'新西兰 MSC 完整技术员注册'},
 '311216':{local:'澳洲获准机构 HLT37215',equivalent:'其他可比采样资格及考试'}
}
const fields=['听力','阅读','写作','口语']
const tests={
 ielts:['IELTS Academic 或 General',9,[7,7,7,7],[7,7,7,7]],
 pte:['PTE Academic',90,[65,65,65,65],[58,59,69,76]],
 toefl:['TOEFL iBT',30,[24,24,27,23],[22,22,26,24]],
 oet:['OET',500,[350,350,350,350],[350,360,380,360]],
 c1:['Cambridge C1 Advanced',210,[185,185,185,185],[175,179,193,194]]
}
const base=[
 ['化学',/\bchemistry\b|化学|化學/i],
 ['统计学',/statistic|統計|统计/i],
 ['细胞及组织生物学（含解剖、生理）',/cell (?:and tissue )?biology|tissue biology|anatomy|physiology|细胞生物|細胞生物|解剖学|生理学/i],
 ['生物化学',/biochemistr|生物化[学學]/i],
 ['微生物学',/microbiology|微生物[学學]/i],
 ['遗传学及分子生物学',/genetic|molecular biology|遗传学|遺傳學|分子生物/i]
]
const professional=[
 ['病理生理学',/pathophysiology|general pathology|systemic pathology|病理生理/i],
 ['解剖或组织病理学',/anatomic(?:al)? pathology|histopathology|cytopathology|[组組][织織]病理/i],
 ['化学病理学',/chemical pathology|clinical (?:bio)?chemistry|化[学學]病理|临床生化/i],
 ['基因组病理学',/genomic pathology|基因[组組]病理/i],
 ['血液学（含止血）',/ha?ematology|ha?emostasis|血液[学學]/i],
 ['免疫病理学',/immunopathology|免疫病理/i],
 ['医学微生物学',/(?:medical|clinical|diagnostic) microbiology|[医醫][学學]微生物/i],
 ['输血科学',/transfusion|blood bank|[输輸]血|血[库庫]/i]
]
const collection=[
 ['协助医疗照护',/support health professionals|patient care|患者照[护護]/i],
 ['职业健康安全',/workplace health|work health and safety|\bwhs\b|職業安全|职业安全/i],
 ['感染防控',/infection (?:prevention|control)|感染控制/i],
 ['认可急救课程',/first aid|hltaid0|急救/i],
 ['医学术语',/medical terminology|医[学學]术语/i],
 ['采样临床风险',/clinical risk|臨床風險|临床风险/i],
 ['健康或社区服务沟通',/communication|communicate|沟通|溝通/i],
 ['样本接收、准备与派送',/dispatch.*specimen|specimen handling|样本接收/i],
 ['静脉和毛细血管采血',/venous|capillary|blood collection|phlebotom|采血|採血/i],
 ['非血液样本采集',/non.blood|other than blood|非血液/i],
 ['客户服务',/customer service|service to customers|客[户戶]服[务務]/i],
 ['多元文化意识',/cultural awareness|diverse people|多元文化/i]
]
const firstAid='生存链、现场评估、基本生命支持、感染控制、心肺复苏、AED、昏迷照护、过敏反应、严重过敏、止血、气道梗阻、呼吸困难含哮喘、休克、中风'
const optional=r=>['acc','nz'].includes(r)
const exam=r=>['science','special','ivfExam','equivalent'].includes(r)
const ivf=r=>['ivfPG','ivfExam'].includes(r)
const id=x=>x.codes['2013']
const selected=p=>p.gate_AIMS_route==='acc'?byKey.get(p.gate_AIMS_program):null
const marks={science:[14,30,16,30,14,26,20],ivfExam:[16,20,20,24]}
const examLabels=['解剖病理','化学病理','基因组病理','血液学','免疫病理','医学微生物','输血科学']
export function labFields(x,{field,choose,yes,is,min,notes,links}){
 const scientist=id(x)==='234611',collector=id(x)==='311216'
 for(const k of [2,collector?1:0,...(scientist?[3,5]:[]),4])if(!links.includes(urls[k]))links.push(urls[k])
 notes.push('工作以相关资格完成后、市场薪资的专业经历初筛。每周不足 35 小时按比例折算。另列近十年供核对，不能直接换成签证积分。')
 const date=(k,t,when)=>field(k,t,{date:true},when)
 const route=(...keys)=>is('route',...keys)
 date('submission','AIMS 收到完整申请日期')
 choose('route','AIMS 评估路径',routes[id(x)])
 const degree=p=>!!p.gate_AIMS_route&&(p.gate_AIMS_route!=='nz'||p.gate_AIMS_claim==='yes')
 if(!collector)choose('claim','是否另核工作年资',{yes:'另核近十年',skip:'仅核资格'},route('acc','nz'))
 date('award','相关学历完成日（按所选路径，非发证日）',degree)
 if(scientist){
  choose('program','AIMS 院校、课程及认证期',programOptions,route('acc'))
  date('enrol','课程入学日',p=>[71,85,99].includes(selected(p)?.i))
  yes('rmit','证书及选课代码为 BP147P12A',p=>selected(p)?.i===57)
  yes('pathway','校方已对照对应认证报告逐科确认完成指定选课路径',route('acc'))
  yes('exception','有 AIMS 或校方确认的过渡或临时认可依据',p=>{const v=selected(p);return !!v&&(v.status!=='Full'||p.gate_AIMS_award>v.to)})
  choose('science','科学学历类别',{standard:'病理相关科学学历或衔接组合',medical:'医学毕业生',pharmacy:'药学或生物技术（通常不接受）'},route('science'))
  min('aqf','获认可的科学学历 AQF 层级',7,'级',route('science'),9)
  const medical=p=>route('science')(p)&&is('science','medical')(p)
  choose('medical','医学毕业生的附加资格',{master:'临床病理硕士或同等',fellow:'获认可病理学院 Fellowship'},medical)
  min('masterMonths','临床病理硕士学制',24,'个月',p=>medical(p)&&is('medical','master')(p))
  min('bench','硕士或 Fellowship 内全职医学病理实验室经历（含实际台面工作）',24,'个月',medical)
  for(const [i,[label]] of base.entries())yes('base'+i,'完整基础单元（至少一学期） · '+label,route('science'))
  for(const [i,[label]] of professional.entries())choose('discipline'+i,label,{basic:'完成基础课程及考核',...(i?{advanced:'基础及该专业最高阶课程均完成'}:{}),pending:'尚缺基础或待核'},route('science'))
  yes('level','已核对进阶课程层级、复杂病理、检验技术、结果解释及临床联系的考核',route('science'))
  yes('life','有生命、生物、医学、生物医学或兽医相关科学学历',route('special'))
  choose('post','研究生学历',{master:'AQF 9 专业授课硕士及病理实验室研究项目',doctor:'AQF 10 相应专业博士',phd:'AQF 10 研究博士，研究及技术应用于人类疾病医学检验'},route('special'))
  yes('application','工作证明列明研究成果与技术如何应用于人类疾病医学检验',route('special'))
  yes('clinical','临床胚胎学或生殖生物学专业研究生学历',route('ivfPG'))
  min('ivfLevel','IVF 专项研究生 AQF 层级',9,'级',route('ivfPG'),10)
  min('ivfBachelor','科学或健康相关本科对应 AQF 等级',7,'级',route('ivfExam'),8)
  choose('major','本科至少一个主修',{bio:'生物或生殖生物',chem:'生物化学',medical:'生物医学',biotech:'生物技术',genetics:'遗传学',medicine:'医学',lab:'医学检验或医学技术',vet:'兽医',zoo:'动物学'},route('ivfExam'))
  yes('courseInfo','适用的专业研究生课程资料表由院校完成并盖章（PhD 另附摘要）',route('ivfPG'))
  yes('training','已备完整培训记录和各机构的验证信，日期、授权签署人和机构认证可核',route('ivfPG','ivfExam'))
  min('all','毕业后符合路径的全职等值月数',24,'个月',route('science','special','ivfPG'))
  min('recent','其中近五年全职等值月数',12,'个月',route('science','special'),60)
  min('ivfRecent','近五年 IVF 全职等值月数',24,'个月',route('ivfExam'),60)
 }
 if(!collector&&!scientist){
  min('techLevel','医学检验学历对应 AQF 等级',5,'级',route('diploma'),10)
  yes('diagnostic','课程涵盖病理相关科目并有大纲及考核证据',route('diploma'))
  min('tech','近五年诊断医学病理实验室全职等值月数',24,'个月',route('diploma'),60)
  yes('msc','持新西兰 Medical Sciences Council 医学检验技术员完整注册（非临时）',route('nz'))
  date('mscExpiry','注册或现行执业证明有效至',route('nz'))
  notes.push('技术员两条路径均无 AIMS 专业考试要求。')
 }
 if(collector){
  yes('certificate','澳洲获准机构颁发 HLT37215 Certificate III in Pathology Collection',route('local'))
  yes('comparable','其他采样资格已按 CEP 对照 HLT37215 Certificate III 层级与内容',route('equivalent'))
  for(const [i,[label]] of collection.entries())yes('skill'+i,'采样能力 · '+label,route('equivalent'))
  yes('aid','当前急救证书达到 HLTAID010 同等要求，附原件及主题明细')
  date('aidDate','最近取得或更新急救证书日期')
  date('aidEnd','急救证明有效至')
  firstAid.split('\u3001').forEach((t,i)=>choose('aidTopic'+i,'急救证明 · '+t,{covered:'已覆盖',absent:'未覆盖'}))
  notes.push('急救证明须覆盖多数主题，包括 '+firstAid+'。指南建议每年复训、三年更新资格。')
  min('collection','近五年病理采样全职等值月数',24,'个月',null,60)
 }
 if(Object.keys(routes[id(x)]).some(exam)){
  const needs=p=>exam(p.gate_AIMS_route)
  choose('stage','专业考试进度',{documents:'准备第一阶段材料',invited:'有第一阶段准考信',scores:'有分项成绩，预核门槛',passed:'有正式通过结果',failed:'未通过或未获准考'},needs)
  const scores=p=>needs(p)&&is('stage','scores')(p)
  const issued=p=>needs(p)&&is('stage','invited','scores','passed')(p)
  date('stageOne','原始第一阶段结果信日期',issued)
  date('check','计划使用结果信日期',issued)
  yes('attempted','所有必答部分均已作答',scores)
  for(const [path,sections] of Object.entries(marks))if(Object.hasOwn(routes[id(x)],path))for(const [i,m] of sections.entries()){
   const label=path==='science'?examLabels[i]:'IVF 第 '+(i+1)+' 部分'
   min(path+i,label+'（共 '+m+' 题）',0,'题',p=>scores(p)&&route(path)(p),m)
  }
  min('percent','考试总成绩',50,'%',p=>scores(p)&&route('special','equivalent')(p),100,0.01)
 }
 yes('identity','护照资料页、出生证明、至少一种辅助身份证明的彩色扫描件齐全，适用更名证明已核')
 date('photo','浅色纯背景彩色近照拍摄日（非自拍）')
 yes('registration','已备任职地要求的注册或执照、适用会员证明彩色扫描件，或不适用')
 yes('testamur','各项正式学历证书或含完整姓名、出生日期、课程及起止日期的校方签署完成信')
 yes('transcript','完整官方成绩单列明所有修读尝试、科目全名、学分、成绩、评分标准和完成日期')
 choose('source','成绩单来源',{au:'澳洲大学',vet:'澳洲职业教育',off:'海外院校',mixed:'多种来源'})
 yes('myEquals','My eQuals 链接或带数字签名的 PDF，不支持时由 AIMS 向学校核实原件彩扫',is('source','au','mixed'))
 yes('usi','可验证的 USI 成绩 PDF，不支持时由 AIMS 向学校核实原件彩扫，或不适用',is('source','vet','mixed'))
 yes('sealed','海外成绩单按原封寄送，封口处有院校签字盖章，或不适用',is('source','off','mixed'))
 yes('units','各项学历的校方同期课程及单元说明已备（按指南单独扫描）',p=>p.gate_AIMS_route!=='acc')
 yes('abstract','PhD、MPhil、研究硕士已备含假设和方法的论文摘要，或不适用')
 yes('translate','外文原件及盖章认证译本，澳洲 NAATI 或境外附译员联系及资历，非本人翻译，或无需翻译')
 yes('scan','原件扫描清晰完整，按要求彩色 PDF 至少 600 dpi，每封附件合计小于 20 MB，课程说明可另发')
 choose('test','AIMS 英语考试（无豁免）',Object.fromEntries(Object.entries(tests).map(([k,v])=>[k,v[0]])))
 date('date','考试日期')
 yes('single','考点内同一次完成四项，非远程居家、拼分或单项重考')
 yes('online','按要求在线送分，OET 另附彩色成绩报告',is('test','pte','oet'))
 choose('profession','OET 专业',{medicine:'医学',nursing:'护理',dentistry:'牙科',pharmacy:'药学',vet:'兽医',pending:'其他，须另核'},is('test','oet'))
 yes('paper','该日期的 C1 Advanced 为纸笔考试',p=>is('test','c1')(p)&&p.gate_AIMS_date>='2024-02-12'&&p.gate_AIMS_date<'2025-08-07')
 yes('australia','确认 TOEFL for Australia 适用报名渠道',p=>is('test','toefl')(p)&&p.gate_AIMS_date>='2025-08-07')
 for(const [k,[t,m]] of Object.entries(tests))fields.forEach((label,i)=>{
  const grade=p=>p.gate_AIMS_date<'2025-08-07'&&k==='oet'
  min(k+i,t+' · '+label,0,'分',p=>is('test',k)(p)&&!grade(p),m,k==='ielts'?0.5:k==='oet'?10:1)
  if(k==='oet')choose('grade'+i,'OET · '+label,{A:'A',B:'B',pending:'低于 B'},p=>is('test',k)(p)&&grade(p))
 })
}
export function labChecks(x,p,get,issues,details){
 const route=get('route'),date=get('submission'),award=get('award')
 const require=(v,msg)=>{if(!v)issues.push(msg)}
 const window=(v,m,t)=>{if(valid(v)&&valid(date))require(v<=date&&shift(v,m)>=date,t)}
 if(valid(date)&&valid(award)&&(route!=='nz'||get('claim')==='yes'))require(award<=date,'资格完成日晚于申请日')
 if(route==='acc'){
  const v=selected(p)
  if(v){
   if(v.note)details.push(v.note)
   if(valid(award)){
    require(award>=(v.i===47?'2018-01-01':v.from),'完成日期早于认可范围')
    const expiry=({10:'2031-12-31',47:'2024-12-31',71:'2019-12-31',99:'2019-12-31'})[v.i]
    if(expiry)require(award<=expiry,'超过过渡认可截止日 '+expiry)
    if(award>v.to)details.push('已超过表列期间，须核对是否仍严格符合最近的认证报告')
    if(v.id===40261&&v.from<'2020'&&v.i!==71&&award>'2019-12-31')issues.push('Otago 旧课程的过渡认可已终止')
   }
   if([71,85,99].includes(v.i)&&valid(get('enrol')))require(get('enrol')<=v.to&&(!valid(award)||get('enrol')<=award),'入学日晚于适用课程截止日或完成日')
   if(v.status!=='Full')details.push('名录非明确完整认可，请核实该届毕业资格')
  }
  details.push('符合指定路径的认可毕业生免 AIMS 专业考试，无毕业后经验门槛')
 }
 if(route==='science'){
  const count=professional.slice(1).reduce((s,v,i)=>s+Number(get('discipline'+(i+1))==='advanced'),0)
  details.push('已核实进阶领域 '+count+' / 7，至少 2 个，建议 3 个。病理生理学仅计基础。')
  require(count>=2,'进阶领域尚差 '+Math.max(0,2-count)+' 个')
  if(get('science')==='pharmacy')issues.push('药学或生物技术通常不能直接采用，可请 AIMS 确认单科或补修')
 }
 if(route==='special'&&get('post')==='master')issues.push('指南允许专业硕士，但就业条文写明博士后经历，须向 AIMS 确认硕士毕业后的适用起点')
 if(['science','special'].includes(route)&&present(get('all'))&&present(get('recent')))require(+get('recent')<=+get('all'),'近五年月数不能超过总月数')
 if(route==='nz'&&valid(date)&&valid(get('mscExpiry')))require(get('mscExpiry')>=date,'新西兰完整注册证明已过期')
 if(id(x)==='311216'){
  const covered=Array.from({length:14},(_,i)=>get('aidTopic'+i)).filter(v=>v==='covered').length
  details.push('HLTAID010 '+covered+' / 14')
  require(covered>=8,'急救主题须覆盖多数，当前 '+covered+' / 14，至少 8 项')
  if(valid(get('aidDate'))&&valid(date)){
   require(get('aidDate')<=date,'急救证书取得日晚于申请日')
   if(shift(get('aidDate'),36)<date)details.push('距急救更新已超过三年，请核实续证')
  }
  if(valid(get('aidEnd'))&&valid(date))require(get('aidEnd')>=date,'急救证明已过期')
 }
 if(exam(route)){
  const stage=get('stage')
  if(stage!=='passed')issues.push(stage==='documents'?'第一阶段通过并获邀请后才能申请考试':stage==='failed'?'未取得通过结果'+(['science','special'].includes(route)?'，可另核 311213 技术员资格':''):'仍需正式考试通过结果')
  if(['invited','scores','passed'].includes(stage)&&valid(get('stageOne'))){
   const d=get('stageOne'),end=shift(d,36)
   if(valid(date))require(d>=date,'结果信早于申请日期')
   if(get('timing')==='yes'&&valid(get('inviteDate')))require(get('inviteDate')>=d&&get('inviteDate')<end,'请核对邀请时原第一阶段结果信是否有效，三周年日 '+end)
   if(valid(get('check')))require(get('check')>=d&&get('check')<end,'须核对结果信有效期，原第一阶段三周年日 '+end)
  }
  if(stage==='scores'&&marks[route]){
   const max=marks[route],v=max.map((_,i)=>get(route+i))
   if(v.every(present)){
    const nums=v.map(Number),total=nums.reduce((a,b)=>a+b,0)
    require(nums.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=max[i]),'正确题数须为范围内整数')
    details.push('答对 '+total+' / '+max.reduce((s,n)=>s+n,0)+'，仅供核对')
    if(route==='science'){
     require(total>=75,'总正确题数须达 75 题')
     for(const i of [0,1,3,5,6])require(nums[i]*2>=max[i],examLabels[i]+' 未达 50%')
     require(nums[2]>=8||nums[4]>=7,'基因组病理和免疫病理至少一项须达 50%')
    }else{
     require(total>=48,'IVF 总正确题数须达 48 题')
     require(nums[3]>=15,'IVF 第四部分须至少答对 15 题')
    }
   }
  }
 }
 window(get('photo'),6,'照片须为申请前六个月内拍摄')
 window(get('date'),36,'英语成绩须为收到申请前三年内')
 if(valid(date)&&date<'2026-03-12')issues.push('历史申请须核对 2026-03-12 前的英语规则')
 const k=get('test'),d=get('date'),t=tests[k]
 if(t&&valid(d)){
  const old=d<'2025-08-07'
  if(k==='toefl'&&d>='2023-07-26'&&d<='2024-05-04')issues.push('该时段 TOEFL iBT 不在内政部认可范围')
  if(k==='oet'&&old){details.push('旧 OET 逐项至少 B');return}
  const limits=t[old?2:3]
  details.push(t[0]+' · 听、读、写、说门槛 '+limits.join(' / '))
  limits.forEach((n,i)=>{
   const v=get(k+i)
   if(present(v)){
    require(+v>=n,t[0]+' '+fields[i]+' 至少 '+n)
    require(Number.isInteger(+v/(k==='ielts'?0.5:k==='oet'?10:1)),'分数增量有误 · '+fields[i])
   }
  })
 }
}
export function labConfig(x,p){
 const route=p.gate_AIMS_route
 return {route,date:p.gate_AIMS_submission,award:p.gate_AIMS_award,claim:p.gate_AIMS_claim,post:p.gate_AIMS_post,code:id(x)}
}
const kind=({code,route})=>code==='311216'?'collector':code==='311213'?'tech':ivf(route)?'ivf':'scientist'
const jobTypes={scientist:'受认可医学病理实验室 · 科学家层级',tech:'诊断医学病理实验室 · 技术员层级',collector:'病理采样或静脉采血专业岗位',ivf:'注册且认可的 IVF 机构实验室 · 专项岗位',other:'其他、纯研究、奖学金或在读研究'}
const titles={
 scientist:/medical (?:laboratory|lab) (?:scientist|technologist)|医学检验科学家|醫學檢驗科學家/i,
 tech:/medical (?:laboratory|lab) technician|医学检验技术员|醫學檢驗技術員/i,
 collector:/phlebotomist|pathology collector|采血员|採血員/i,
 ivf:/embryologist|胚胎[学學]家/i
}
const topics=(r,text)=> (r==='collector'?collection:ivf(r)||r==='ivf'?[['临床胚胎或生殖生物',/clinical embryology|reproductive biology|临床胚胎|生殖生物/i]]:professional).filter(([,re])=>re.test(text)).map(([t])=>t)
export function labJob(j,change,config,award,end){
 const {lab}=config,role=kind(lab),reasons=[]
 const text=(j.title||'')+' '+j.body
 const hints=Object.keys(titles).filter(k=>titles[k].test(text))
 if(!Object.hasOwn(routes[lab.code],lab.route))reasons.push('评估路径待选')
 if(optional(lab.route)&&lab.claim!=='yes')reasons.push('本路径无经验门槛，未选择另核工作')
 if(!valid(lab.date)||award===null)reasons.push('须有申请日及相关资格完成日')
 if(end!==null&&award!==null&&end<=award)reasons.push('无资格完成后的完整月份')
 if(j.labType!==role)reasons.push('岗位层级或机构类型不符或待核')
 if(lab.route==='special'&&lab.post==='master')reasons.push('硕士路径的工作起点须由机构确认')
 if(lab.route==='special'&&!['phd','doctor','master'].includes(lab.post))reasons.push('需确认研究生资格')
 if(change.relevant!=='yes'||change.proof!=='yes'||j.current&&change.current!==true)reasons.push('须确认相关职责、工时、证据与在职情况')
 if(j.labLetter!=='yes')reasons.push('正式任职或自雇证明待核')
 if(j.labIncome!=='yes')reasons.push('须排除奖学金、在读研究、无薪及非专业时段')
 if(j.labBasis!=='yes')reasons.push('须核对平均周工时及全职学习重叠说明')
 if(!['bank','tax','pay','insurance','self'].includes(j.labPay))reasons.push('须有付款证明')
 if(j.labPay==='bank'&&!(+j.labCount>=2&&Number.isInteger(+j.labCount)))reasons.push('银行证明至少两笔工资')
 if(j.labPay==='self'&&!(+j.labCount>=2&&Number.isInteger(+j.labCount)))reasons.push('自雇至少两份客户证明')
 return {reasons,hints,topics:topics(role,text)}
}
export function labOverlaps(record,entries,points){
 const conflicts=[]
 for(const [m,v] of record){
  if(!v.overlap)continue
  const full=v.overlap.filter(n=>+entries[n-1].hours>=35)
  if(full.length>1&&full.some(n=>entries[n-1].labOverlap!=='yes')){
   conflicts.push({m,sources:v.overlap});record.delete(m);points.delete(m)
  }
 }
 return conflicts.sort((a,b)=>a.m-b.m)
}
export function labControls(d,o,periods,ongoing,{change,control,make}){
 make(d,'strong','AIMS · 逐段核对工作资料')
 const yes={'':'待核',yes:'是',no:'否'}
 const type=control(d,'机构性质及实际层级',{'':'待核',...jobTypes},o.labType,v=>change(o,'labType',v))
 const pay=control(d,'付款或自雇依据',{'':'待核',pay:'工资单，建议首末两份',bank:'列明雇主与本人的银行工资记录',tax:'列明双方的税务记录',insurance:'列明双方的就业保险或养老金记录',self:'自雇可验证经营、收款和客户证明'},o.labPay,v=>change(o,'labPay',v))
 const count=control(d,'工资笔数或说明职责的客户证明份数','number',o.labCount,v=>change(o,'labCount',v))
 const toggle=()=>{count.parentElement.hidden=!['bank','self'].includes(pay.value)}
 toggle()
 pay.addEventListener('change',()=>{count.value='';change(o,'labCount','');toggle()})
 const checks=[]
 for(const [k,label] of Object.entries({
  labLetter:'原件彩扫有抬头、地址、完整起止日期、岗位、全兼职、周工时、职责清单、主管或 HR 签字日期、姓名职位及工作电话邮箱，或自雇等效证据',
  labIncome:'符合市场报酬和专业层级，非奖学金、学位研究或纯研究，适用注册及岗位证明已核实',
  labBasis:'工时变动已分段或有雇主平均数，已说明与全职学习的重叠或不适用',
  labOverlap:'如有全职工作重叠，已备双方说明并核实本段'
 }))checks.push([k,control(d,label,yes,o[k],v=>change(o,k,v))])
 for(const el of [...Object.values(periods),ongoing,type].filter(Boolean))el.addEventListener(['number','textarea'].includes(el.type)?'input':'change',()=>{
  for(const [k,f] of checks)o[k]=f.value=''
  change(o,'labLetter','')
 })
}
export function labTimeline(x,p,work,education,monthLabel,parsed){
 const cfg=labConfig(x,p),{route,date}=cfg,role=kind(cfg)
 const inputs={},timeline=[],conflicts=work.labConflicts.map(({m,sources})=>({month:monthLabel(m),sources}))
 const first=n=>valid(date)?shift(date,-n+(date.endsWith('-01')?0:1)).slice(0,7):''
 const five=first(60),ten=first(120)
 let total=0,recent=0,decade=0
 for(const [m,v] of work.series){
  const month=monthLabel(m)
  total+=v.fraction
  if(month>=five)recent+=v.fraction
  if(month>=ten)decade+=v.fraction
  timeline.push({month,source:v.job+1,sources:v.overlap||[v.job+1],hours:+work.entries[v.job].hours,fraction:v.fraction,recent:month>=five,decade:month>=ten})
 }
 const floor=n=>Math.floor(n+1e-8)
 if(timeline.length){
  if(['science','special','ivfPG'].includes(route))inputs.gate_AIMS_all=floor(total)
  const key=({science:'recent',special:'recent',diploma:'tech',ivfExam:'ivfRecent',local:'collection',equivalent:'collection'})[route]
  if(key)inputs['gate_AIMS_'+key]=floor(recent)
 }
 const rows=work.entries.map((j,i)=>({source:i+1,start:j.startDay||j.start,end:j.current?monthLabel(work.last):j.endDay||j.end,hours:j.hours,region:j.region,type:j.labType,letter:j.labLetter,income:j.labIncome,basis:j.labBasis,overlap:j.labOverlap,pay:j.labPay,count:['bank','self'].includes(j.labPay)?j.labCount:undefined,verified:j.verified,used:j.used,reasons:j.reasons,hints:j.lab.hints,topics:j.lab.topics}))
 const courses=education.rows.map(r=>{
  const text=r.title+' '+(r.usedOutline?r.outline.content:'')
  const foundation=role==='scientist'?base.filter(([,re])=>re.test(text)).map(([label])=>label):[]
  const matches=topics(role,text)
  const advanced=role==='scientist'&&/\badvanced\b|高[阶階]|進階|进阶/i.test(text)&&matches.some(t=>t!==professional[0][0])
  const candidate=!!(foundation.length||matches.length)&&r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)
  return {program:r.program,code:r.code,title:r.title,grade:r.grade,status:r.status,credit:r.credit,outline:r.usedOutline,foundation,matches,advanced,candidate}
 })
 const missing=(role==='collector'?collection:role==='ivf'?[]:role==='tech'?professional:[...base,...professional]).map(([label])=>label).filter(t=>!courses.some(r=>r.candidate&&(r.matches.includes(t)||r.foundation.includes(t))))
 const text=parsed.study.join('\n'),tokens=new Set(text.toUpperCase().match(/\b[A-Z0-9-]{3,16}\b/g)||[])
 const matches=role==='scientist'?labPrograms.filter(v=>v.code&&v.code.split(/,\s*/).some(c=>tokens.has((v.i===57?'BP147P12A':c).toUpperCase()))).map(v=>v.key):[]
 const codes=role==='collector'?['HLT37215','HLTAID010'].filter(v=>tokens.has(v)):[]
 return {...cfg,rows,courses,missing,timeline,conflicts,total,recent,decade,inputs,matches,codes}
}
export function labView(parent,r,{make,section}){
 const box=section(parent,'AIMS · '+(routes[r.code][r.route]||'请选择路径'),true)
 for(const key of r.matches){
  const v=byKey.get(key)
  make(box,'p','同代码线索 · '+v.label+(v.note?' · '+v.note:''))
 }
 if(r.codes.length)make(box,'p','原文代码 · '+r.codes.join('、')+'，另核证书、发证机构及有效期')
 if(r.courses.length){
  make(box,'small','课名和大纲只提示相关性，须核实整学期、基础及最高阶考核。相同领域不重复计数。')
  for(const c of r.courses)make(box,'p',[c.code,c.title,...c.foundation,...c.matches,c.advanced?'可能进阶':'',c.candidate?'核对大纲':'未纳入'].filter(Boolean).join(' · '))
  if(r.missing.length)make(section(box,'未识别到的主题（非自动否决）',false),'p',r.missing.join('、'))
 }
 if(optional(r.route)&&r.claim!=='yes'){make(box,'p','本路径无强制工作年限。');return}
 make(box,'p','毕业后全职等值 '+r.total.toFixed(2)+' 个月 · 近五年 '+r.recent.toFixed(2)+' · 近十年 '+r.decade.toFixed(2))
 make(box,'small','按完整月保守初估，资格完成当月和申请当月不计。重叠取最高一份，多个全职缺说明则暂扣重叠月。合计后向下取整。缺证据不表示没有工作经历。')
 for(const j of r.rows)make(box,'p','经历 '+j.source+' · '+[...j.hints.map(k=>jobTypes[k]),...j.topics,...j.reasons,j.used+' 个月'].join(' · '))
 if(r.conflicts.length)make(box,'p','全职重叠待说明 · '+r.conflicts.map(v=>v.month).join('、'))
 if(r.timeline.length){
  const d=section(box,'逐月核对',false)
  for(const v of r.timeline)make(d,'p',v.month+' · 经历 '+v.source+' · 每周 '+v.hours+' 小时 · '+v.fraction.toFixed(3)+(v.recent?' · 近五年':v.decade?' · 近十年':'')+(v.sources.length>1?' · 重叠 '+v.sources.join('、'):''))
 }
}
export function labTopics(r,confirmed){
 const options=[]
 const add=(key,label,kind,topic,value,advanced=false)=>{
  const candidates=r.courses.filter(c=>c.candidate&&c[kind].includes(topic)&&(!advanced||c.advanced))
  if(!candidates.length)return
  const signature=JSON.stringify([r.route,key,candidates])
  const active=confirmed?.[key]===signature
  options.push({key,label:label+' · '+[...new Set(candidates.map(c=>c.code))].join('、'),signature,active})
  if(active)r.inputs['gate_AIMS_'+key]=value
 }
 if(r.route==='science'){
  base.forEach(([t],i)=>add('base'+i,'已核实完整学期 · '+t,'foundation',t,'yes'))
  professional.forEach(([t],i)=>{
   const advanced=i&&r.courses.some(c=>c.candidate&&c.advanced&&c.matches.includes(t))
   add('discipline'+i,(advanced?'已核实基础及最高阶 · ':'已核实基础 · ')+t,'matches',t,advanced?'advanced':'basic',!!advanced)
  })
 }
 if(r.route==='equivalent')collection.forEach(([t],i)=>add('skill'+i,'已核实能力 · '+t,'matches',t,'yes'))
 return options
}
