import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
import {readExam} from './english-report.js'
import {programs,units,urls} from './quantity-data.js'
export const quantitySources=Object.fromEntries(urls.map((url,i)=>[url,['AIQS 移民政策','AIQS 评估与常见问题','AIQS 认证课程','能力领域','工料测量能力标准','基础设施补充标准','内政部 Competent English'][i]]))
const k='gate_AIQS_',valid=v=>dayIndex(v)!==null,iso=n=>new Date(n*86400000).toISOString().slice(0,10)
const paths=(...ids)=>p=>ids.includes(p.qsPath)
const is=(id,...values)=>p=>values.includes(p[k+id])
const needs=paths('one','two','three','four'),member=paths('four'),accredited=paths('qual','one'),language=paths('three','four')
const test=p=>language(p)&&is('language','test')(p)
const modern='2025-08-07',old=p=>p[k+'taken']<modern
const names=['听力','阅读','写作','口语']
const same=v=>[v,v,v,v]
const exams={
 ielts:['IELTS Academic',9,same(6),same(6),0.5],general:['IELTS General Training',9,same(6),same(6),0.5],
 pte:['PTE Academic',90,same(50),[47,48,51,54]],toefl:['TOEFL iBT',30,[12,13,21,21],[16,16,19,19]],
 c1:['Cambridge C1 Advanced',210,same(169),[163,163,170,179]],oet:['OET',500,same(350),[290,310,290,330],10],
 celpip:['CELPIP General',12,null,same(7)],met:['Michigan English Test',80,null,[56,55,57,48]],lc:['LANGUAGECERT Academic',100,null,[57,60,64,70]]
}
export const associations={AIQS:['MAIQS','FAIQS'],CIQS:['PQS','CEC','PQS(F)'],HKIS:['MHKIS','FHKIS'],IQSSL:['Associate','Fellow'],RISM:['MRISM','FRISM'],NZIQS:['MNZIQS','FNZIQS'],SISV:['Member','Fellow'],NIQS:['Member','Fellow'],PICQS:['MPICQS'],ASAQS:['PMAQS','MAQS'],RICS:['Quantity Surveying and Construction']}
const grades=Object.fromEntries(Object.entries(associations).flatMap(([a,items])=>items.map((g,i)=>[a+i,a+' · '+g])))
const australian=([state])=>['NSW','ACT','VIC','WA','SA','QLD'].includes(state)
const directory=region=>Object.fromEntries(programs.flatMap((v,i)=>australian(v)===region?[['q'+(i+1),v.join(' · ')]]:[]))
const areas={design:'设计成本咨询与造价规划',procure:'合同文件与采购',contract:'合同管理',support:'支持能力',specialist:'专项能力',other:'项目价值管理（独立类别）'}
const primary=['design','procure','contract']
const stage=id=>is('stage',id)
export function quantityFields({field,choose,min,yes,notes,links}){
 links.push(...urls)
 const date=(id,label,when,optional=false)=>field(id,label,{date:true,optional},when)
 date('submission','AIQS 递交日或模拟日')
 date('award','作为依据的学位取得日')
 min('aqf','可比学位 AQF 等级',7,'级',undefined,10,1)
 yes('degree','已核授予学位、学习负荷和本科或以上等值性')
 choose('course','澳洲认证课程 · 核对校区与毕业届次',{...directory(true),historic:'更名或历史课程，有 AIQS 认可依据',pending:'未能确认'},accredited)
 yes('australia','该学位在澳洲取得，已核授予机构及适用的认证期',accredited)
 yes('cricos','在澳洲取得非 AIQS 认证的工料测量相关学位，已核 CRICOS 课程登记',paths('two'))
 choose('overseas','海外学历依据',{ug:'工料测量或建设管理与经济学学位',pg:'上述方向研究生学位，本科可为其他专业',allied:'相邻专业，须个案审核',pending:'其他或待确认'},paths('three'))
 choose('offshore','海外目录线索（海外授课仍按途径 3）',{other:'其他海外课程',...directory(false)},paths('three'))
 yes('cep','已核 Country Education Profile 可比性、成绩单与专业相关证明',paths('three'))
 choose('association','当前具投票权的会员等级或 RICS 路线',{...grades,pending:'学生、其他或未确认'},member)
 date('joined','取得适用投票会员资格日',member)
 date('until','当前会籍截止日',member)
 yes('status','会员证及近期机构抬头信，已缴费、具投票权、无未决投诉',member)
 yes('cpd','已有持续专业发展合规证明',member)
 yes('bachelor','具备学士学位，已核原件',member)
 yes('cv','已附最新履历',paths('two','three','four'))
 yes('rpl','已核转学分与先前学习，附原授予院校成绩单或无抵免',needs)
 yes('duties','已核各职位的主管推荐信，能逐项证明两个核心领域及一项专项能力',needs)
 choose('language','AIQS 英语证明',{test:'单次考试',passport:'公民及有效护照',bachelor:'已完成澳洲学士学位',post:'澳洲大学工料测量或建设管理与经济学研究生资格',pending:'其他或待核'},language)
 const exemption=p=>language(p)&&is('language','passport','bachelor','post')(p)
 choose('citizen','护照及公民身份所属国',{au:'澳大利亚',ca:'加拿大',nz:'新西兰',ie:'爱尔兰共和国',uk:'英国',us:'美国',pending:'其他或未确认'},p=>exemption(p)&&is('language','passport')(p))
 date('passportEnd','护照有效截止日',p=>exemption(p)&&is('language','passport')(p))
 yes('exemption','已核实豁免所依据的公民身份或学历原件，AIQS 仍可要求考试',exemption)
 choose('exam','同一次考试类别',Object.fromEntries(Object.entries(exams).map(([key,v])=>[key,v[0]])),test)
 date('taken','单场英语考试日期',test)
 yes('centre','已核实考点现场考试、四项同场及成绩报告彩色核证件',test)
 yes('paper','已核 Cambridge C1 纸笔考试',p=>test(p)&&is('exam','c1')(p)&&old(p)&&p[k+'taken']>='2024-02-12')
 yes('australiaTest','已核报考时选择 Taking TOEFL for Australia',p=>test(p)&&is('exam','toefl')(p)&&!old(p))
 for(const [id,[label,max,,,step=1]] of Object.entries(exams)){
  const active=p=>test(p)&&is('exam',id)(p)
  names.forEach((n,i)=>min(id+i,label+' · '+n+(id==='oet'?'（旧制 B 按 350）':''),0,'分',active,max,step))
 }
 yes('documents','申请表、澳元费用及按清单提交的核证彩色原件副本齐全，非英文文件附获授权译文')
 yes('transcript','学校抬头成绩单列明学位课程、各科目、学期、成绩及抵免，线上核证用 My eQuals Australia')
 date('certified','最早的适用文件核证日')
 date('photo','近期护照尺寸照片拍摄日')
 yes('passport','当前护照资料页及附日期的照片本人声明均已核证。请勿在此上传证件')
 for(const [i,t] of ['出生证','澳洲签证及对应外国护照或 ImmiCard','另一份官方照片证件'].entries())choose('id'+i,'其他核证身份证明 · '+t,{yes:'具备',no:'没有'})
 choose('stage','办理阶段',{initial:'首次',review:'初审要求补件',reassess:'曾获适合结论，申请重评',appeal:'对不适合结论提出申诉'})
 date('review','首次文件审查日',stage('review'))
 date('response','补齐日或拟补齐日',stage('review'))
 date('letter','原评估结果信日期',is('stage','reassess','appeal'))
 date('compliant','新申请完整符合文件要求日',stage('reassess'))
 yes('updated','按原途径重交完整申请、结果信、更新核证文件并缴费',stage('reassess'))
 yes('last','最新的不适合结果，首次提出申诉，已附完整书面申诉表及费用',stage('appeal'))
 yes('alternative','若改用其他主管证明，已解释原因并附组织图或资格等依据',is('stage','appeal','reassess'))
 yes('latest','所用为最新有效评估信，已排除被后续信件取代的旧信',is('timing','yes'))
 notes.push('AIQS 先审学历再审工作。仅评学历不能替代 PR 所需的职业评估。海外授课即使列入认证目录也不能直接走澳洲途径。','评估信有效两年，后发信件取代旧信。完成文件初审可能需三个月，送评后通常另计两个月，复杂申请可能更久。','按 AIQS 移民政策核对三个核心领域中至少两个及一个专项能力。会员面试另有要求。')
}
function after(value,months){
 if(!valid(value))return ''
 const d=new Date(value+'T00:00:00Z'),day=d.getUTCDate()
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+months)
 const next=new Date(d);next.setUTCMonth(next.getUTCMonth()+1);next.setUTCDate(0)
 d.setUTCDate(Math.min(day,next.getUTCDate()))
 return d.toISOString().slice(0,10)
}
function examRow(p){
 const id=p[k+'exam'],date=p[k+'taken']
 if(!test(p)||!Object.hasOwn(exams,id))return null
 const [name,,before,current,step=1]=exams[id]
 const target=valid(date)?(date<modern?before:current):null
 return {id,name,date,target,step,scores:names.map((_,i)=>p[k+id+i])}
}
export function quantityChecks(p,get,issues,details){
 const date=get('submission'),award=get('award')
 if(get('aqf')&&!Number.isInteger(+get('aqf')))issues.push('AQF 等级应为整数')
 if(needs(p)&&+p.qsWork>120)issues.push('AIQS 最多核对申请前十年的经验')
 const order=(a,b,msg)=>{if(valid(a)&&valid(b)&&a>b)issues.push(msg)}
 order(award,date,'学位取得日晚于递交日')
 if(p.qsPath==='qual')issues.push('仅评学历不能用于 PR 职业评估，请另核途径 1–4')
 if(member(p)){
  order(award,get('joined'),'投票会籍早于所填学位，须核适用本科及起算日')
  order(after(get('joined'),12),date,'已持有合资格投票会籍不足十二个月')
  order(date,get('until'),'递交时会籍已到期')
  if(get('association')==='RICS0')details.push('RICS 仅列 Quantity Surveying and Construction 路线，须核适用会籍')
 }
 if(p.qsPath==='three'&&get('overseas')==='allied')issues.push('相邻学位不保证获认可，须核专业内容与 AIQS 个案结论')
 if(language(p)&&get('language')==='passport')order(date,get('passportEnd'),'豁免所据护照已到期')
 const exam=examRow(p)
 if(exam){
  const {id,name,target,scores,step,date:t}=exam
  order(t,date,'英语考试晚于递交日')
  order(date,shifted(t,2),'英语考试距 AIQS 申请已超过两年')
  if(id==='toefl'&&t>='2023-07-26'&&t<='2024-05-04')issues.push('该日期 TOEFL 不在内政部接受期内')
  if(valid(t)&&!target)issues.push(name+' 未列入该考试日适用的认可表')
  if(target){
   details.push(name+' 单场听读写说门槛 '+target.join('/'))
   target.forEach((n,i)=>{
    const v=scores[i]
    if(v===''||v==null)return
    if(!Number.isInteger(+v/step))issues.push(name+names[i]+'分数间隔无效')
    if(+v<n)issues.push(name+names[i]+'尚差 '+(n-v)+' 分')
   })
  }
 }
 if(valid(date)&&valid(get('photo'))){
  const gap=dayIndex(date)-dayIndex(get('photo'))
  if(gap<0||gap>28)issues.push('照片不在递交前四周内')
 }
 order(get('certified'),date,'文件核证日晚于递交日')
 order(date,after(get('certified'),12),'文件核证已超过十二个月')
 const other=[0,1,2].filter(i=>get('id'+i)==='yes').length
 if(other<2)issues.push('护照以外还缺 '+(2-other)+' 类核证身份证明')
 const deadline=(start,finish,n,label,problem)=>{
  if(!valid(start))return
  const due=after(start,n)
  details.push(label+'期限 '+due)
  order(start,finish,label+'日期倒置')
  order(finish,due,problem)
 }
 if(stage('review')(p)){
  order(date,get('review'),'初审早于递交日')
  deadline(get('review'),get('response'),2,'补件','两个月补件期已过，须核申请是否暂停')
 }
 if(stage('appeal')(p))deadline(get('letter'),date,3,'申诉','超过三个月申诉期')
 if(stage('reassess')(p)){
  order(get('letter'),date,'重评早于原结果')
  order(date,get('compliant'),'完整材料日早于重评递交日')
  deadline(get('letter'),get('compliant'),24,'重评费用适用','完整材料超过两年，须按新申请核费')
 }
}
const patterns=[
 /strategic (?:cost )?planning|战略规划|策略規劃/i,
 /budget(?:ary|ing| control| preparation| management)|[预預]算(?:管理|控制|[编編]制)/i,
 /cost estimat|construction estimat|工程估[价價]|造[价價]估算/i,
 /cost plan|cost engineering|造[价價][规規][划劃]|成本[规規][划劃]/i,
 /procurement (?:advice|strategy|planning)|contract procurement|[采採][购購](?:策略|[规規][划劃])/i,
 /bill[s]? of quantities|quantity take.?off|construction measurement|quantity measurement|\bboq\b|工程量清[单單]|工程[计計]量/i,
 /tender(?:ing| evaluation| process| analysis| documentation)|bid evaluation|招[标標]|[评評][标標]/i,
 /progress (?:payment|claim|valuation)|final accounts?|payment certificates?|工程[结結]算|[进進]度款/i,
 /construction change management|contract variations?|variation orders?|change orders?|工程[变變]更|合同[变變]更/i,
 /dispute resolution|construction claims?|claims management|争议解决|爭議解決|工程索[赔賠]/i,
 /financial audit|[财財][务務][审審][计計]/i,
 /resource analysis|productivity (?:estimat|forecast)|[资資]源分析/i,
 /computer services|quantity surveying software|造[价價][软軟][件體]/i,
 /construction technology|施工技[术術]/i,
 /construction law|building regulations?|建筑法规|建築法規/i,
 /arbitration|仲裁/i,
 /expert witness|[专專]家[证證]人/i,
 /business management|企[业業]管理/i,
 /research and development|研究[开開][发發]/i,
 /cost (?:information )?database|造[价價][数數][据據][库庫]|成本資料庫/i,
 /feasibility (?:stud(?:y|ies)|analysis)|可行性(?:研究|分析)/i,
 /life.?cycle cost|生命周期成本|生命週期成本/i,
 /tax depreciation|[税稅][务務]折[旧舊]/i,
 /special assessments?|insurance replacement (?:cost|valuation)|特殊[评評]估/i,
 /construction audits?|cost audits?|工程[审審][计計]|造[价價][审審][计計]/i,
 /technical due diligence|技[术術][尽盡][调調]/i,
 /compliance (?:issues|assessments?|audit)|合[规規][审審]查/i,
 /project value management|[项項]目[价價]值管理/i,
 /project management|[项項]目管理|專案管理/i,
 /project risk management|construction risk management|[项項]目[风風][险險]管理/i,
 /quality assurance|[质質]量保[证證]|品[质質]保[证證]/i
]
const normalize=v=>v.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const titles=units.map(([name])=>normalize(name))
function hits(s){
 const text=' '+normalize(s)+' '
 return patterns.flatMap((re,i)=>re.test(s)||text.includes(' '+titles[i]+' ')?[i+1]:[])
}
const title=/\bquantity surveyors?\b|工料[测測]量[师師]|工程造[价價][师師]/i
const no=/\b(?:no experience|never|did not|not responsible|not a|not involved|student|internship|seeking|unpaid|part[- ]time)\b|实习|實習|兼[职職]|不[负負][责責]|未[参參][与與]/i
export function quantityJob(j,c,reasons){
 const why=[...reasons],body=j.body||'',start=dayIndex(j.startDay),end=j.current?c.last:dayIndex(j.endDay)
 const anchor=c.path==='four'?c.joined:c.award,cut=dayIndex(shifted(c.date,-10)),date=dayIndex(c.date),basis=dayIndex(anchor)
 const from=Math.max(start,cut,basis+1),to=Math.min(end,c.last,date-1)
 if(!['one','two','three','four'].includes(c.path))why.push('仅评学历或尚未选择经验途径')
 if([start,end,basis,cut,date,dayIndex(c.award)].includes(null)||start>end)why.push('须核学位、适用会籍、递交及工作起止日')
 else if(from>to)why.push('不在起算日之后及申请前十年窗口内')
 if(no.test(body))why.push('否定、实习或非全职线索须拆分核实')
 if(j.relevant!=='yes'||j.qsCost!=='yes')why.push('待核建设成本与工料测量实际职责')
 if(j.qsFull!=='yes')why.push('缺全职任职证明')
 if(!['degree','member'].includes(j.qsSupervisor))why.push('待核直属工料测量主管的专业学历或具投票权会籍')
 if(j.qsLetter!=='yes'||j.qsCopy!=='yes'||j.qsProof!=='yes')why.push('缺独立签署的推荐信、主管资格彩色副本或期间核实')
 const found=hits(body),declared=String(j.qsUnits||'').trim().split(/[,，、\s]+/).filter(Boolean)
 const bad=declared.filter(v=>!/^(?:[1-9]|[12]\d|3[01])$/.test(v))
 const verified=j.qsVerified==='yes'&&!bad.length?[...new Set(declared.length?declared.map(Number):found)].sort((a,b)=>a-b):[]
 const eligible=!why.length,points=eligible&&j.proof==='yes'&&j.paid==='yes'&&+j.hours>=20&&+j.hours<=168&&['au','off'].includes(j.region)
 return {why,title:title.test(body),found,bad,verified,anchor,cut,eligible,points,region:j.region,from:eligible?from:null,to:eligible?to:null,start,end}
}
function coursesFor(s){
 const normal=v=>v.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/^the /,'')
 const lines=s.split(/\n|·/).map(normal)
 return programs.flatMap(([state,school,name],i)=>{
  if(!lines.includes(normal(name)))return []
  const org=school.replace(/\s+\([^()]+\)$/,'')
  if(![org,school].some(v=>lines.includes(normal(v))))return []
  return ['q'+(i+1)]
 })
}
function coverage(rows){
 const spans=rows.filter(r=>r.eligible)
 const edges=[...new Set(spans.flatMap(r=>[r.from,r.to+1]))].sort((a,b)=>a-b)
 const timeline=[],combined=[]
 for(let i=1;i<edges.length;i++){
  const from=edges[i-1],to=edges[i]-1
  const active=spans.filter(r=>r.from<=from&&r.to>=to)
  const conflict=new Set(active.map(v=>v.region).filter(v=>['au','off'].includes(v))).size>1
  const ids=active.map(r=>r.id)
  timeline.push({from:iso(from),to:iso(to),days:to-from+1,ids,conflict})
  if(!ids.length||conflict)continue
  const prev=combined.at(-1)
  if(prev&&prev.to+1===from)prev.to=to
  else combined.push({from,to})
 }
 const blocks=combined.map(({from,to})=>{
  const first=iso(from),limit=iso(to+1)
  let months=0
  while(months<120&&after(first,months+1)<=limit)months++
  return {from:first,to:iso(to),months,days:to+1-dayIndex(after(first,months))}
 })
 return {timeline,blocks,months:blocks.reduce((s,b)=>s+b.months,0)}
}
function englishInputs(p,inputs,issues){
 if(!language(p)||!p.english||p[k+'language']&&p[k+'language']!=='test')return
 const v=readExam([p.english],'quantity')
 if(!v||!Object.hasOwn(exams,v.method)){
  issues.push('请核实单场完整英语成绩，AIQS 不接受跨场拼分')
  return
 }
 if(p[k+'exam']&&p[k+'exam']!==v.method){issues.push('所选考试与成绩原文不一致');return}
 inputs[k+'language']='test';inputs[k+'exam']=v.method;inputs[k+'taken']=v.date
 for(const [i,n] of Object.entries(v.scores))inputs[k+v.method+i]=n
 for(const id of ['taken',...[0,1,2,3].map(i=>v.method+i)])if(p[k+id]&&p[k+id]!==inputs[k+id])issues.push('英语原文与填报不同 · '+(id==='taken'?'日期':names[+id.at(-1)]))
}
export function quantityTimeline(p,work,education,parsed){
 const inputs={},issues=[],study=(parsed.degreeLines??parsed.study).join('\n'),found=coursesFor(study)
 const courses=education.rows.map(r=>({program:r.program,code:r.code,title:r.title,grade:r.grade,status:r.status,credit:r.credit,related:r.related,outline:r.usedOutline,units:hits(r.title+' '+(r.usedOutline?r.outline.content:'')),include:r.status==='passed'&&+r.credit>0&&!['conflict','no'].includes(r.related)}))
 const subjects=education.summaries.flatMap(s=>{
  const list=courses.filter(r=>r.include&&String(r.program)===String(s.program))
  const sum=rs=>rs.reduce((a,r)=>a+Number(r.credit),0)
  return Object.keys(areas).map(area=>{
   const group=list.filter(r=>r.units.some(n=>units[n-1][1]===area))
   return {area,program:s.program,credits:sum(group),total:sum(list),codes:group.map(r=>r.code||r.title)}
  })
 })
 if(education.summaries.length===1){
  if(found.length===1){
   const key=australian(programs[+found[0].slice(1)-1])?'course':'offshore'
   if(key==='offshore'&&accredited(p))issues.push('所识别的是境外授课目录，不能仅凭认证走澳洲路径')
   if(key==='course'&&accredited(p)||key==='offshore'&&p.qsPath==='three'){
    inputs[k+key]=found[0]
    if(p[k+key]&&p[k+key]!==found[0])issues.push('所填课程与目录匹配结果不一致')
   }
  }
  if(valid(parsed.exact)&&(found.length===1||/(?:bachelor|master|doctor).*(?:quantity surveying|construction management)/i.test(study))){
   inputs[k+'award']=parsed.exact
   if(valid(p[k+'award'])&&p[k+'award']!==parsed.exact)issues.push('所填学位取得日与完成日不同，请核授予日期')
  }
 }
 englishInputs(p,inputs,issues)
 const rows=work.entries.map((e,i)=>({id:i+1,...e.quantity}))
 const {timeline,blocks,months}=coverage(rows)
 const ids=new Set(timeline.filter(v=>!v.conflict).flatMap(v=>v.ids))
 const matrix=units.map(([name,area,page],i)=>({
  unit:i+1,name,area,page,
  courses:courses.filter(v=>v.include&&v.units.includes(i+1)).map(v=>[v.program,v.code||v.title]),
  matches:rows.filter(v=>v.found.includes(i+1)).map(v=>v.id),
  verified:rows.filter(v=>ids.has(v.id)&&v.verified.includes(i+1)).map(v=>v.id)
 }))
 const core=primary.filter(area=>matrix.some(m=>m.area===area&&m.verified.length))
 const specialist=matrix.filter(m=>m.area==='specialist'&&m.verified.length).map(m=>m.unit)
 if(needs(p)){
  if(months>0&&valid(p[k+'submission'])&&valid(p[k+'award'])&&(!member(p)||valid(p[k+'joined'])))inputs.qsWork=String(months)
  if(!rows.length)issues.push('尚无逐段核对的工料测量工作记录')
  if(+p.qsWork>months)issues.push('手填经验超过逐段核实结果，请核零散天数及重叠期间')
  if(timeline.some(t=>t.conflict))issues.push('境内外任职日期冲突，重叠日已暂扣')
  if(timeline.some(t=>!t.conflict&&t.ids.length>1))issues.push('同时申报多个全职职位，重叠只计一次，须核实际期间')
  if(rows.some(t=>t.bad.length))issues.push('能力编号须为 1–31，请检查推荐信索引')
  if(core.length<2)issues.push('工作证据还缺 '+(2-core.length)+' 个不同核心领域')
  if(!specialist.length)issues.push('工作证据还缺一项专项能力')
 }
 const merged={...inputs,...Object.fromEntries(Object.entries(p).filter(([,v])=>v!==''))}
 return {rows,courses,subjects,found,inputs,issues,timeline,blocks,months,core,specialist,matrix,exam:examRow(merged),path:p.qsPath,paid:work.series.size}
}
export function quantityControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','AIQS · 每个岗位分别核对')
 const add=(id,label,type={'':'待核',yes:'已核实',no:'否'})=>control(d,label,type,o[id],v=>change(o,id,v))
 const controls=[
  add('qsCost','实际负责建设成本或造价规划'),
  add('qsFull','雇主确认全职，已拆分非全职与中断期间'),
  add('qsSupervisor','直接督导并执业的工料测量师依据',{'':'待核',degree:'工料测量本科或以上，至少 AQF 7 等值',member:'AIQS 或认可协会有效投票会员',other:'人事、一般经理、相邻学科或待确认'}),
  add('qsLetter','独立撰写的公司抬头信，列明岗位职责、起止日、主管签署日期、联系方式及资格头衔'),
  add('qsCopy','已核主管所有资历彩色副本，若已转职须写明共同任职单位')
 ]
 const proof=add('qsProof','已核任职期间及推荐信原件')
 const list=make(d,'small')
 const show=()=>{list.textContent='本段能力线索 · '+(hits(periods.body?.value??o.body??j.body??'').map(i=>i+' '+units[i-1][0]).join('、')||'无明确编号')+'。核对原件后可修正。'}
 show()
 const custom=add('qsUnits','只采用以下能力编号（逗号分隔，留空采用上述线索）','text')
 const verified=add('qsVerified','推荐信确实覆盖本段采用的全部能力')
 const reset=()=>{show();verified.value='';change(o,'qsVerified','')}
 custom.addEventListener('input',()=>{o.qsUnits=custom.value;reset()})
 proof.addEventListener('change',reset)
 for(const el of [...controls,...Object.values(periods),ongoing].filter(el=>el?.addEventListener)){
  el.addEventListener(['number','textarea'].includes(el.type)?'input':'change',()=>{proof.value='';change(o,'qsProof','');reset()})
 }
}
export function quantityView(parent,r,{make,section}){
 const box=section(parent,'AIQS · 工料测量职责与年资',true)
 if(r.path==='qual')make(box,'p','仅评学历，不产生 PR 职业评估或工作年资。','warn')
 make(box,'p',r.found.length?r.found.map(id=>programs[+id.slice(1)-1].join(' · ')).join(' / '):'请按原件核对课程、校区及毕业时的认可状态，校名遮蔽后可手选。')
 for(const a of r.subjects.filter(v=>v.codes.length))make(box,'p',areas[a.area]+' · '+a.credits+'/'+a.total+' 学分 · '+a.codes.join('、'))
 make(box,'p','课程可跨领域，仅列相关内容。工作能力逐段按主管证明核对。')
 if(r.path!=='qual'){
  for(const j of r.rows)make(box,'p','经历 '+j.id+' · '+[j.title?'工料测量职称':'按职责核实',...j.why,j.eligible?iso(j.from)+' – '+iso(j.to):'',j.points?'符合带薪工时初筛':'未计签证工时'].filter(Boolean).join(' · '))
  make(box,'p','核实全职 '+r.months+' 个月 · 签证工时初筛 '+r.paid+' 个月 · 核心领域 '+r.core.length+'/3（至少 2） · 专项能力 '+r.specialist.length+'（至少 1）')
  for(const b of r.blocks)make(box,'p',b.from+' – '+b.to+' · '+b.months+' 个月，另 '+b.days+' 天待核')
  if(r.timeline.length){
   const t=section(box,'查看逐段合并与空档',false)
   for(const v of r.timeline)make(t,'p',v.from+' – '+v.to+' · '+v.days+' 天 · '+(v.ids.length?'经历 '+v.ids.join('/'):'空档')+(v.conflict?' · 地点冲突暂扣':''))
  }
  const table=section(box,'查看 31 项能力、证据和标准页码',false)
  for(const m of r.matrix)make(table,'p',m.unit+' '+m.name+' · '+areas[m.area]+' · 第 '+m.page+' 页 · 课程 '+(m.courses.map(v=>v[1]).join('/')||'—')+' · 工作线索 '+(m.matches.join('/')||'—')+' · 已核经历 '+(m.verified.join('/')||'—'))
 }
 const t=r.exam
 if(t)make(box,'p',t.name+' '+(t.date||'待核日期')+' · 听读写说 '+t.scores.join('/')+' · 单场目标 '+(t.target?.join('/')||'待核'))
}
