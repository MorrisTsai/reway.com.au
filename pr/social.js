import {dayIndex} from './acs-days.js'
import {socialPrograms} from './social-programs.js'
export const socialLinks={
 "84": "https://www.aasw.asn.au/education-employment/international-qualification-recognition/",
 "85": "https://www.aasw.asn.au/education-employment/new-zealand-mutual-recognition/",
 "86": "https://www.aasw.asn.au/education-employment/international-students-studying-in-australia/",
 "87": "https://www.aasw.asn.au/education-employment/temporary-visa-485/",
 "88": "https://www.aasw.asn.au/education-employment/renewal-and-reissue-of-skills-assessment/",
 "89": "https://www.aasw.asn.au/education-employment/optional-migration-assessment/",
 "93": "https://www.aasw.asn.au/education-employment/higher-education-providers/accredited-courses/",
 "105": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2026/05/Amended-AASW-English-Language-Policy-20-May-2026_final.pdf",
 "107": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2026/05/AASW-MIGMEM-Guide-2026_v1.pdf",
 "108": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2026/05/AASW-MRA-Guide-2026_v1.pdf",
 "109": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2026/05/AASW-MIG-Guide-2026_v1.pdf",
 "110": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2024/03/AASWTGVGuide.pdf",
 "111": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2026/05/AASW-Renewal-and-Reissue-Guide-2026_v1.pdf",
 "112": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2026/05/AASW-PhD-Guide-2026_v1.pdf",
 "113": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2024/03/AASWSEGuide.pdf",
 "x85": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2023/04/Mutual-Recognition-Agreement-Information-Sheet.pdf",
 "x100": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2023/05/Country-Assessment-Guidelines-Jan-2014.pdf",
 "std": "https://aasw-media.s3.ap-southeast-4.amazonaws.com/wp-content/uploads/2026/10/ASWEAS-2024-Version-2-4.pdf",
 "nz37": "https://swrb.govt.nz/download/recognised-new-zealand-social-work-qualifications_2026/",
 "nz38": "https://swrb.govt.nz/download/historic-swrb-recognised-social-work-qualifications/"
}
export const socialRoutes={aus:'澳洲 AASW 认证毕业生',overseas:'海外专业社工资格 IQA',nz:'新西兰互认 MRA',renew:'原正面评估续期',reissue:'补发原评估',work:'另申请工作经验评估 SE',phd:'另申请社工博士评估',graduate:'仅 485 专项材料核对'}
const valid=d=>dayIndex(d)!==null
const route=(...keys)=>p=>keys.includes(p.socialRoute)
const overseas=route('overseas'),aus=route('aus','graduate'),nz=route('nz'),work=route('work')
const english=route('aus','overseas','nz','renew','reissue','phd')
const bands=['听力','阅读','写作','口语']
const options=n=>Object.fromEntries(socialPrograms.flatMap(([state,school,title],i)=>state.startsWith('NZ')===n?[['p'+i,({NZ:'新西兰现行',NZ1:'历史一',NZ2:'历史二'}[state]||state)+' · '+school+' · '+title]]:[]))
const auList=options(false),nzList=options(true)
const combined=p=>aus(p)&&program(p.gate_AASW_auProgram)?.[2].includes('M6012')
const teachout=p=>aus(p)&&program(p.gate_AASW_auProgram)?.[2].includes('June 2026')
const program=key=>/^p\d+$/.test(key)?socialPrograms[key.slice(1)]:undefined
const gap=p=>overseas(p)&&+p.placements>=2&&+p.placementHours>500&&+p.placementHours<1000
const extra=p=>overseas(p)&&(p.gate_AASW_standard==='gap'||p.gate_AASW_level==='below'||p.degree==='Diploma')
const statement=p=>overseas(p)&&(p.gate_AASW_iqa==='missing'||extra(p)&&['statement','both'].includes(p.gate_AASW_supplement)||gap(p)&&p.gate_AASW_deficit==='statement')
export function socialFields({choose,field,min,yes,is,notes,links}){
 links.push(...Object.values(socialLinks))
 notes.push('工作年资和博士为附加评估。初次学历评估不强制工作一年。仅核对材料状态，请勿填写证件号码、原案号或个案身份。')
 notes.push('海外实习另核两学年、不同实务重点及直接实践。澳洲清单年份为开办年，附条件及暂定认证本身不排除毕业生。')
 const date=(k,label,when)=>field(k,label,{date:true},when)
 date('submission','AASW 拟递交日')
 min('ids','身份证明件数（只填数量）',3,'份')
 min('photo','其中附照证件数',2,'份')
 yes('translations','原件、认证副本及适用翻译已备妥，非英文文件核对 NAATI 要求')
 const prior=route('work','phd','renew','reissue')
 yes('reference','已获适用正面评估并可提供原档号',prior)
 date('prior','原正面评估签发日',prior)
 field('expires','原评估到期日（留空按签发后三年）',{date:true,optional:true},route('renew','reissue'))
 date('award','社工资格全部要求完成日',route('aus','graduate','nz','overseas','work'))
 yes('transcript','专业社工资格及完整成绩单，硕士以上附本科材料，适用时附抵免及转学分记录',route('aus','graduate','nz','overseas','work','phd'))
 choose('auProgram','澳洲课程及州',{...auList,pending:'清单未定位，另查历史课程'},aus)
 choose('monash','清单同列的课程版本',{original:'Master of Social Work (Qualifying) · 2009',m6012:'Master of Social Work M6012 · 2017'},combined)
 date('intake','入学日（2026 年 6 月起停止招生）',teachout)
 yes('accredited','校区、课程和就读年份均已对照 AASW 认证',aus)
 choose('graduation','毕业资格证明',{award:'本科或硕士证书',letter:'院校证明已通过全部要求、可毕业并列明授予日期'},aus)
 date('conferral','预计学位授予日',p=>aus(p)&&is('graduation','letter')(p))
 yes('temporary','已向机构核实 485 专项适用性及英文材料要求',route('graduate'))
 choose('nzProgram','在新西兰完成的 SWRB 认可课程',{...nzList,pending:'未列明，改核海外学历'},nz)
 date('commenced','历史二 · 开始就读日',p=>nz(p)&&program(p.gate_AASW_nzProgram)?.[0]==='NZ2')
 yes('local','专业资格在新西兰取得，含历史名称及授予院校核对',nz)
 yes('reg','当前 NZSWRB 完整注册，排除第 13 条，执业无限制或附加条件',nz)
 yes('pc','符合 Practising Certificate 条件并备执业证明',nz)
 yes('specific','专业社工资格，单独的社会照护、社会学或心理学不适用',overseas)
 yes('recognition','培训国承认为专业社工资格，符合适用认证及会员资格',overseas)
 choose('licence','培训国及曾执业地区的注册依据',{registered:'注册或可验证执照',eligible:'未注册但有资格证明',body:'无注册制度，提供适用的专业认证证明',none:'已核无对应注册及认证制度'},overseas)
 choose('iqa','IQA 课程资料及实习部分',{provided:'院校填写完整，附课程大纲及实习资料',missing:'院校无法提供，附请求往来及专业陈述'},overseas)
 choose('level','社工资格澳洲等值层级',{degree:'本科或以上',below:'低于本科'},overseas)
 choose('standard','专业学习成果对照',{met:'有证据支持实质相当',gap:'有缺口，另附补证'},overseas)
 choose('supplement','学历层级或学习成果补证',{statement:'毕业后社工实务陈述',formal:'毕业后相关正规学习',both:'实务与学习并用'},extra)
 yes('studyDocs','后续学习成绩单、IQA 表格与学习成果对应说明',p=>extra(p)&&is('supplement','formal','both')(p))
 field('lines','实习记录（选填，覆盖学历摘录）。每行一段，例如 Placement 1: Year 2, direct practice, 500 hours。勿填个案身份。',{multiline:true,branchOnly:true},overseas)
 min('years','专业课程内实习覆盖的学年数',2,'学年',overseas)
 min('foci','不同实务重点数',2,'种',overseas)
 min('direct','其中直接实践段数',1,'段',overseas)
 yes('settings','实习与就读同期，具评核及督导，涵盖多种干预方法，成绩单或手册可证明',overseas)
 choose('deficit','实习时数缺口的补证方式',{statement:'毕业后实务陈述',asye:'受评核及支持的就业年 ASYE',other:'其他相关正规课程的实习'},gap)
 yes('asye','院校或注册机构 IQA 表及 ASYE 档案、考核或结业证明',p=>gap(p)&&is('deficit','asye')(p))
 yes('other','实习明细、成绩单和 IQA 表，对照实践方法及学习成果',p=>gap(p)&&is('deficit','other')(p))
 date('caseDate','毕业后近期实践案例日期',statement)
 min('words','专业陈述总词数（只填数量）',1,'词',statement,4800)
 min('cases','近期案例数',1,'例',statement)
 yes('verified','案例说明本人角色、实务与学习成果关联，附定期专业督导证据及核实人确认',statement)
 yes('doctorate','博士学位专属社会工作，已备认证学位证书、成绩单、摘要及博士导师研究方向证明',route('phd'))
 choose('region','SE 评估范围',{au:'澳洲',off:'海外',both:'分别核对两地'},work)
 min('au','近十年澳洲合资格工作',12,'个月',p=>work(p)&&is('region','au','both')(p),120)
 min('off','近十年海外合资格工作',36,'个月',p=>work(p)&&is('region','off','both')(p),120)
 yes('continuity','任职持续性及所有服务中断已有材料和解释',work)
 yes('docs','各岗均有雇主信、含必需资格的独立职责说明、合同、季度工资单和年度税务记录',work)
 choose('english','英语证明方式',{one:'一次 IELTS Academic',two:'两次 IELTS Academic',osr:'IELTS Academic 单项重考',education:'英语教育豁免申请'},english)
 const exam=p=>english(p)&&is('english','one','two','osr')(p)
 const two=p=>english(p)&&is('english','two')(p)
 const osr=p=>english(p)&&is('english','osr')(p)
 yes('centre','正式考点现场考试，成绩可验证，已备认证成绩单',exam)
 for(const [n,when] of [[1,exam],[2,two]]){
  date('exam'+n,'第 '+n+' 次考试日',when)
  date('result'+n,'第 '+n+' 次取得成绩日',when)
  bands.forEach((b,i)=>min('band'+n+i,'第 '+n+' 次 · '+b,6.5,'分',when,9,0.5))
 }
 yes('computer','合资格考点完整机考，已获成绩且仅重考一次',osr)
 date('retake','单项重考日',osr)
 date('retakeResult','取得重考成绩日',osr)
 choose('component','重考单项',Object.fromEntries(bands.map((b,i)=>['b'+i,b])),osr)
 min('score','单项重考成绩',7,'分',osr,9,0.5)
 const edu=p=>english(p)&&is('english','education')(p)
 const countries={au:'澳洲',ca:'加拿大',nz:'新西兰',ie:'爱尔兰共和国',za:'南非',uk:'英国',us:'美国',mix:'仅涉及以上多国，逐段已确认'}
 choose('school','中学 7 至 12 年级全部就读地区',countries,edu)
 choose('higher','本科或以上学习地区',countries,edu)
 min('study','本科或以上及格学习量（全职等值）',36,'个月',edu)
 yes('taught','两阶段均英语授课及考核，完整中学教育已完成',edu)
 choose('educationDocs','英语教育证据',{records:'认证中学成绩或学校 / 教育部门信函及认证高等教育成绩',declaration:'成绩无法提供，声明列明院校、年份、国家及授课考核情况'},edu)
}

function shift(date,months){
 const last=new Date(Date.UTC(+date.slice(0,4),+date.slice(5,7)+months,0))
 last.setUTCDate(Math.min(last.getUTCDate(),+date.slice(8)))
 return last.toISOString().slice(0,10)
}
const filled=v=>v!=null&&v!==''
export function socialChecks(p,g,issues,details){
 const date=g('submission'),award=g('award'),prior=g('prior')
 for(const k of ['ids','photo',...(overseas(p)?['years','direct','foci']:[]),...(statement(p)?['cases','words']:[])])if(filled(g(k))&&!Number.isInteger(+g(k)))issues.push('件数、段数、学年和词数须为整数')
 if(+g('photo')>+g('ids'))issues.push('照片证件不能多于证明总数')
 if(valid(date)){
  if(route('aus','graduate','nz','overseas','work')(p)&&valid(award)&&award>date)issues.push('社工资格尚未完成')
  if(route('work','phd','renew','reissue')(p)&&valid(prior)){
   if(prior>=date)issues.push('需在本次申请前取得正面评估')
   if(work(p)&&valid(award)&&prior<award)issues.push('前次评估早于社工资格完成日')
   if(route('renew','reissue')(p)){
    const expiry=g('expires')||shift(prior,36)
    if(valid(expiry)){
     details.push('原评估到期日 · '+expiry)
     if(expiry<=prior)issues.push('评估到期日须晚于签发日')
     if(p.socialRoute==='renew'&&(date<shift(expiry,-3)||date>shift(expiry,3)))issues.push('续期申请超出到期前后三个月')
    }
   }
  }
 }
 if(route('graduate','reissue')(p))issues.push(p.socialRoute==='graduate'?'仅核对 485 专项，不可代替一般移民评估。专页与材料表对英语列项有差异，请向 AASW 确认':'补发不推算新的有效期，请核实原评估适用性')
 if(aus(p)||nz(p)){
  const row=program(g(nz(p)?'nzProgram':'auProgram'))
  if(row&&valid(award)){
   const [state,school,title]=row
   const year=+award.slice(0,4)
   const start=title.match(/\b(19\d\d|20\d\d)\b/)
   if(teachout(p)&&valid(g('intake'))&&(g('intake')>='2026-06-01'||g('intake')>award))issues.push('入学日不符合停招时间或晚于完成日')
   if(!nz(p)&&start&&year<(combined(p)&&g('monash')==='m6012'?2017:+start[1]))issues.push('完成年份早于清单所列开办年')
   if(state==='NZ2'){
    const commenced=g('commenced')
    if(valid(commenced)&&(commenced>='2005-12-31'||commenced>=award))issues.push('历史二须在 2005-12-31 之前且早于完成日开课')
    if(award>'2009-12-31')issues.push('历史二须在 2009-12-31 前或当日完成')
   }
   if(state==='NZ1'){
    const range=title.match(/\((\d{4})\s*[-–]\s*(\d{2,4})\)/)
    if(range&&(year<+range[1]||year>+(range[2].length===2?'19'+range[2]:range[2])))issues.push('完成年份超出历史课程标示区间，须核实适用年份')
    if(school==='Auckland College of Education'&&award>='2004-09-01')issues.push('合并时尚未完成者请核对 University of Auckland 授予记录')
   }
   if(aus(p)&&g('graduation')==='letter'&&valid(g('conferral'))&&g('conferral')<award)issues.push('预计授予日早于完成日')
  }
 }
 if(overseas(p)){
  if(p.degree==='Diploma'&&g('level')==='degree')issues.push('学历层级与等值申报不同，请复核')
  if(+g('direct')>+p.placements)issues.push('核对实习段数及直接实践段数')
  if(filled(p.placements)&&+p.placements<2||filled(p.placementHours)&&+p.placementHours<500)issues.push('实习不足两段或低于 500 小时，需补充认可实习并与 MEA 确认')
  else if(+p.placementHours===500)issues.push('恰好 500 小时未在指南两侧区间中明确，须由 MEA 核实')
  if(gap(p))issues.push('实习缺口可提出补证，不能自动折抵，须由 AASW 审核')
  if(extra(p)||g('iqa')==='missing')issues.push('需由 AASW 复核学习成果及替代证据')
  if(statement(p)&&valid(g('caseDate'))){
   const d=g('caseDate')
   if(valid(date)&&(d>date||shift(d,84)<date)||valid(award)&&d<=award)issues.push('实务案例须在取得资格后且位于近七年内')
  }
 }
 if(work(p)&&valid(award)&&valid(date)){
  const months=(+date.slice(0,4)- +award.slice(0,4))*12+Number(date.slice(5,7))-Number(award.slice(5,7))
  const claimed=['au','off'].reduce((sum,k)=>sum+([k,'both'].includes(g('region'))?Number(g(k)||0):0),0)
  if(claimed>months)issues.push('申报工作超过资格完成至递交的月份范围')
 }
 if(work(p)&&g('region')==='both'&&+g('au') + +g('off')>120)issues.push('澳洲和海外去重后合计不得超过十年')
 if(!english(p))return
 const kind=g('english')
 if(kind==='education'){
  details.push('教育豁免由 AASW 决定，仍可要求应试')
  if(g('educationDocs')==='declaration')issues.push('替代声明须由机构确认')
  return
 }
 if(!['one','two','osr'].includes(kind))return
 const second=kind==='two',retake=kind==='osr'
 const checkDate=(d,r,window,label)=>{
  if(valid(d)&&valid(r)&&d>r)issues.push(label+'成绩早于考试')
  if(valid(date)&&valid(r)&&(r>date||shift(r,window)<date))issues.push(label+'成绩不在递交前 '+window+' 个月内')
 }
 const first=g('exam1')
 checkDate(first,g('result1'),36,'首次')
 if(second){
  checkDate(g('exam2'),g('result2'),36,'第二次')
  if(valid(first)&&valid(g('exam2'))&&(g('exam2')<=first||g('exam2')>shift(first,6)))issues.push('两次考试须依次进行且相隔不超过六个月')
 }
 if(retake){
  checkDate(g('retake'),g('retakeResult'),12,'单项重考')
  if(valid(first)&&valid(g('retake'))){
   const days=dayIndex(g('retake'))-dayIndex(first)
   if(days<=0||days>60||valid(g('result1'))&&g('result1')>g('retake'))issues.push('重考须在首考取得成绩后且距首考不超过 60 天')
  }
 }
 const score=k=>{
  if(!filled(g(k)))return null
  if(!Number.isInteger(+g(k)*2)||+g(k)>9||+g(k)<0){issues.push('IELTS 成绩须按 0.5 分递增，最高 9 分');return null}
  return +g(k)
 }
 bands.forEach((label,i)=>{
  const a=score('band1'+i),b=second?score('band2'+i):retake&&g('component')==='b'+i?score('score'):a
  if(a===null||b===null)return
  const best=second?Math.max(a,b):b
  if(best<7)issues.push(label+'未达到 7 分')
  else details.push('英语核算 · '+label+' '+best)
 })
}

const areas=[
 ['价值与专业身份',/social work ethics|professional identity|anti.?oppressive|human rights|social justice|discrimination|critical reflection|社会正义|社會正義|社工倫理|社工伦理|人权|人權/i],
 ['社工理论、研究及实务',/social work|social policy|case management|human development|social research|group work|community development|advocacy|社工|社会工作|社會工作|社会政策|社會政策|个案管理|個案管理/i],
 ['澳洲原住民与托雷斯海峡岛民',/aboriginal|torres strait|first nations|indigenous australian|澳洲原住民|托雷斯海峡|托雷斯海峽/i]
]
export function socialPlacements(text){
 const rows=[],ids=new Map()
 for(const [i,line] of text.normalize('NFKC').split(/\r?\n/).entries()){
  if(!/field ?(?:work|education)|placement|practicum|实习|實習/i.test(line))continue
  const id=line.match(/(?:placement|practicum|field ?(?:work|education)|实习|實習)\s*(?:(?:no\.?|#|id)\s*)?([a-z]?\d{1,3}|[a-z])(?=\s*[:：,|·–-]|\s+(?!hours?|hrs?|h\b|小时|小時)|$)/i)
  const year=line.match(/(?:academic year|year|学年|學年)\s*[:：]?\s*(\d{4}|[1-9])\b|第\s*([1-9])\s*[学學]年/i)
  const hours=[...line.matchAll(/(\d+(?:\.\d+)?)\s*(?:hours?\b|hrs?\b|h\b|小时|小時)/gi)]
  const negative=/pending|failed|not completed|incomplete|not passed|unsatisfactory|cancelled|canceled|rejected|不足|不合格|未通过|未通過|withdrawn|proposed|planned|expected|total|estimate|per week|weekly|[\/每]周|\/wk|未完成|预计|預計|合計|合计|总计|總計|不及格|[~<>±约約]|\d\s*(?:-|–|—|to|至)\s*\d|\d,\d{3}\s*(?:h|小)/i.test(line)
  const direct=/direct practice|direct client|直接实务|直接實務|直接服务|直接服務/i.test(line)&&!/indirect|non.direct|not direct|no direct|without direct|间接|間接|非直接/i.test(line)
  const key=id?.[1].toUpperCase().replace(/^0+(?=\d)/,'')
  const row={line:i+1,id:key||'',hours:hours.length===1?Number(hours[0][1]):null,year:year?.[1]||year?.[2]||'',direct,reason:''}
  if(!key||key==='0'||!Number.isInteger(row.hours)||row.hours<=0||negative)row.reason='编号、时数或完成状态待核'
  if(key&&ids.has(key)){
   const prev=ids.get(key)
   if(prev.reason||row.reason||row.year!==prev.year||row.hours!==prev.hours||row.direct!==prev.direct)row.reason=prev.reason='同编号资料冲突'
   else row.reason='重复记录'
  }else if(key)ids.set(key,row)
  rows.push(row)
 }
 const accepted=rows.filter(r=>!r.reason)
 const years=new Set(accepted.map(r=>r.year).filter(Boolean))
 const comparable=new Set([...years].map(v=>v.length)).size===1
 return {rows,count:accepted.length,hours:accepted.reduce((n,r)=>n+r.hours,0),direct:accepted.filter(r=>r.direct).length,years:comparable?years.size:0}
}
export function socialJob(j,start,end,award,anchor,config){
 const reasons=[]
 const first=award===null||start===null?null:Math.max(award+1,anchor-120,start)
 if(j.current!==true&&j.endDay&&valid(j.endDay)&&j.startDay&&valid(j.startDay)&&j.endDay<j.startDay)reasons.push('工作日期顺序待核')
 if(!config.socialWork)reasons.push('额外工作评估请选 SE 分支')
 if(!valid(config.socialDate)||award===null)reasons.push('待核资格完成日及递交日')
 if(first!==null&&end-first+1<3)reasons.push('资格后近十年窗口内不足三个完整月，跨界另核')
 if(!['au','off'].includes(j.region))reasons.push('工作地区待核')
 if(!['title','required','both'].includes(j.swRole))reasons.push('核实专业社工职位或岗位强制社工学历要求')
 if(j.swActive!=='yes')reasons.push('待核每周持续带薪，须拆除产假、无薪或志愿服务期')
 if(/maternity leave|pro.bono|volunteer|产假|產假|志愿服务|志願服務/i.test(j.body))reasons.push('原文有产假或无偿工作，须修正并拆分该段')
 if(+j.hours===20&&j.swBoundary!=='yes')reasons.push('整 20 小时须另核机构口径')
 if(j.swDocs!=='yes')reasons.push('待核雇主签名证明、独立岗位说明及合同')
 if(j.proof!=='yes'||j.relevant!=='yes')reasons.push('未确认提名职责及工时薪酬证明')
 const quarters=new Set(),years=new Set()
 if(first!==null)for(let m=first;m<=end;m++){
  const year=Math.floor(m/12)
  quarters.add(year+'Q'+(Math.floor(m%12/3)+1));years.add(year)
 }
 if(quarters.size&&j.swPayroll!=='yes')reasons.push('逐季工资单及逐年税务凭证待核')
 return {reasons,first,quarters:[...quarters],years:[...years]}
}
export function socialTimeline(p,workData,education,monthLabel,parsed){
 const placement=overseas(p)?socialPlacements(p.gate_AASW_lines||parsed.study.join('\n')):null
 const inputs={},courses=[],timeline=[]
 const date=p.gate_AASW_submission,award=p.gate_AASW_award
 if(route('work','aus','graduate','nz','overseas')(p)&&valid(parsed.exact)&&(!award||award===parsed.exact))inputs.gate_AASW_award=parsed.exact
 if(placement?.count){
  inputs.placements=placement.count;inputs.placementHours=placement.hours
  if(placement.direct)inputs.gate_AASW_direct=placement.direct
  if(placement.years)inputs.gate_AASW_years=placement.years
 }
 for(const r of education.rows){
  const text=r.title+' '+(r.usedOutline?r.outline.content:'')
  const topics=areas.filter(([,re])=>re.test(text)).map(([label])=>label)
  if(topics.length)courses.push({program:r.program,code:r.code,title:r.title,topics,status:r.status,grade:r.grade,credit:r.credit,outline:r.usedOutline,candidate:r.credit>0&&r.status==='passed'&&!['conflict','no'].includes(r.related)})
 }
 const rows=workData.entries.map((j,i)=>({index:i+1,role:j.swRole,active:j.swActive,payroll:j.swPayroll,docs:j.swDocs,boundary:j.swBoundary,region:j.region,source:j.source,start:j.start,end:j.current?monthLabel(workData.last):j.end,hours:j.hours,used:j.used,verified:j.verified,reasons:j.reasons,quarters:j.social.quarters,years:j.social.years}))
 const totals={au:0,off:0}
 for(const [m,item] of workData.series){
  const sources=item.overlap||[item.job+1]
  totals[item.region]++
  timeline.push({month:monthLabel(m),source:item.job+1,sources,region:item.region,hours:+workData.entries[item.job].hours})
 }
 const conflicts=workData.socialConflicts.map(monthLabel)
 if(work(p)&&timeline.length)for(const k of ['au','off'])if([k,'both'].includes(p.gate_AASW_region))inputs['gate_AASW_'+k]=totals[k]
 const missing=areas.map(([label])=>label).filter(label=>!courses.some(c=>c.candidate&&c.topics.includes(label)))
 return {date,award,exact:parsed.exact,employment:work(p),inputs,placement,courses,missing,rows,timeline,conflicts,totals}
}
export function socialControls(d,o,periods,ongoing,{control,make,change}){
 make(d,'strong','AASW · 仅供另申请 SE 的工作核算')
 const checks={'':'待核',yes:'是',no:'否'}
 const sw={}
 for(const [k,t,choices] of [
  ['swRole','任职依据',{'':'待核',title:'专业社会工作者职位',required:'该岗位强制要求高等社工学历',both:'两者均有',no:'相近工作或非专业职务'}],
  ['swActive','全段每周持续符合工时，已拆除产假和无偿工作'],
  ['swBoundary','如恰为每周 20 小时，已向机构核实该段适用'],
  ['swDocs','各职位有抬头纸签署证明、载明资格和职责的独立岗位说明及合同'],
  ['swPayroll','该段逐季工资单及逐年税务记录均已核实，适用副本已认证']
 ])sw[k]=control(d,t,choices||checks,o[k],v=>change(o,k,v))
 const update=()=>{sw.swBoundary.parentElement.hidden=+periods.hours.value!==20}
 update()
 for(const el of [...Object.values(periods),ongoing].filter(Boolean))el.addEventListener(el.type==='number'?'input':'change',()=>{
  for(const [k,f] of Object.entries(sw))o[k]=f.value=''
  update();change(o,'swDocs','')
 })
}
export function socialView(parent,r,{make,section}){
 const box=section(parent,'AASW · 社会工作',true)
 if(r.exact&&r.exact!==r.award)make(box,'p','原文完成日 '+r.exact+'，请核实对应专业社工资格。')
 if(r.courses.length){
  make(box,'small','按 ASWEAS 2024 v2 的三个内容领域查找课程线索，不能据此认定海外学习成果等值。')
  for(const row of r.courses)make(box,'p',row.code+' · '+row.title+' · '+row.topics.join('、')+' · '+(row.candidate?'有课程线索':'成绩或学分待核'))
  if(r.missing.length)make(box,'p','未找到已通过且有学分的课程线索 · '+r.missing.join('、'))
 }
 if(r.placement){
  const {rows,count,hours,years,direct}=r.placement
  make(box,'p','实习初读 · '+count+' 段 · '+hours+' / 1000 小时 · '+years+' 个学年 · 直接实践线索 '+direct+' 段')
  for(const j of rows)make(box,'p','原文第 '+j.line+' 行 · '+(j.id||'缺编号')+' · '+(j.reason||j.hours+' 小时'+(j.year?' · 学年 '+j.year:'')+(j.direct?' · 直接实践线索':'')))
  make(box,'small','只带入编号、时数明确的记录。须核实不同实务重点、直接实践、学年及督导，不同编号仍需排除重复。')
 }
 if(!r.employment){make(box,'p','工作年资单独评估。取得正面资格评估后可选择 SE。');return}
 make(box,'small','提交前近十年，仅计算资格取得月后的完整月。同月只计一岗，跨地区重叠暂扣。指南写每周至少 20 小时，网页另有超过 20 小时的表述，正好 20 须确认。')
 for(const [k,label,n] of [['au','澳洲',12],['off','海外',36]])make(box,'p',label+' · '+r.totals[k]+' / '+n+' 个月 · 尚差 '+Math.max(0,n-r.totals[k])+' 个月')
 for(const j of r.rows){
  make(box,'p','第 '+j.index+' 段 · '+j.used+' 个月 · '+(j.reasons.join('、')||'证据已核实'))
  if(j.quarters.length)make(box,'small','按完整月提示工资单季度 '+j.quarters.join('、')+' · 税务年份 '+j.years.join('、')+'，财年与部分月另核。')
 }
 if(r.conflicts.length)make(box,'p','跨地区重叠待核 · '+r.conflicts.join('、'),'warn')
 if(r.timeline.length){
  const sub=section(box,'SE 逐月证据')
  for(const t of r.timeline)make(sub,'p',t.month+' · 第 '+t.source+' 段 · '+(t.region==='au'?'澳洲':'海外')+' · 每周 '+t.hours+' 小时'+(t.sources.length>1?' · 重叠 '+t.sources.join('/'):''))
 }
}

const socialLabels={
 84:'海外资格评估标准',85:'新西兰互认',86:'澳洲毕业生',87:'485 专项',88:'续期和补发',89:'工作经验与博士附加评估',93:'澳洲课程名录',
 105:'2026 英语政策',107:'海外资格及实习补证指南',108:'新西兰互认申请指南',109:'澳洲毕业生申请指南',110:'485 材料指南',111:'续期与补发指南',112:'社工博士指南',113:'工作年资与证明指南',
 x85:'互认资格与除外情形',x100:'2014 国家参考（仅历史）',std:'ASWEAS 2024 v2',nz37:'新西兰现行资格',nz38:'新西兰历史资格'
}
export const socialSources=Object.fromEntries(Object.entries(socialLinks).map(([k,url])=>[url,socialLabels[k]]))
