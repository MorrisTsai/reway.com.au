import {osteoRecords,osteoDetail} from './osteo-records.js'
import {readExam} from './english-report.js'
import {dayIndex,evidenceDate} from './acs-days.js'
export const osteoSources=[
 "https://osteopathiccouncil.org.au/qualification-skills-assessment/assessment-for-general-skilled-migration-to-australia/",
 "https://osteopathiccouncil.org.au/wp-content/uploads/2025/08/Form_1A_2025.pdf",
 "https://osteopathiccouncil.org.au/qualification-skills-assessment/standard-pathway-assessment-for-registration-in-australia/",
 "https://osteopathiccouncil.org.au/qualification-skills-assessment/competent-authority-pathway-assessment-for-registration-in-australia/",
 "https://osteopathiccouncil.org.au/wp-content/uploads/2026/02/Candidate_Guide_SPA_16022026-1.pdf",
 "https://osteopathiccouncil.org.au/wp-content/uploads/2025/10/Candidate_Guide_CAP_03102025.pdf",
 "https://osteopathiccouncil.org.au/wp-content/uploads/2023/08/Form_1B_2025.pdf",
 "https://osteopathiccouncil.org.au/wp-content/uploads/2025/08/Form_1C_2025.pdf",
 "https://www.osteopathyboard.gov.au/Registration/Overseas-Practitioners",
 "https://www.osteopathy.org.uk/becoming-an-osteopath/becoming-an-osteopath-overview/accredited-training-courses/"
]
import {awards,osteoQualification} from './osteo-awards.js'
export {awards}
export const uk={
 bcno:['BCNO · BSc (Hons) Osteopathic Medicine · 三年全日制','2025-09-01','2031-01-01'],
 bcnoM:['BCNO · M.Ost','2026-09-01','2030-09-30','待审批'],
 bcnoB:['BCNO · BSc (Hons) Osteopathy','2026-09-01','2030-09-30','待审批'],
 bcnoO:['BCNO · BSc (Hons) Osteopathic Medicine · 过渡课程','2026-09-01','2030-09-30','待审批'],
 derby:['University of Derby / College of Osteopaths · BOst','2022-05-01','','过渡课程'],
 londonM:['London School of Osteopathy · MOst','2024-02'],
 londonB:['London School of Osteopathy · Bachelor of Osteopathy (Hons)','2024-02'],
 nescotM:['NESCOT · M.Ost','2023-11-01'],
 nescotB:['NESCOT · B.Ost','2023-11-01'],
 hsu:['Health Sciences University / UCO · MOst','2023-11-01'],
 marjon:['Plymouth Marjon · M.Ost','2026-02-01'],
 swansea:['Swansea · M.Ost','2019-12-01']
}
const exams={ielts:['IELTS Academic',7,9,0.5,7,7,7,7],pte:['PTE Academic',65,90,1,65,65,65,65],toefl:['TOEFL iBT（120 分制）',94,120,1,24,24,27,23]}
const countries={au:'澳洲',nz:'新西兰',ca:'加拿大',ie:'爱尔兰共和国',uk:'英国',us:'美国',za:'南非',pending:'其他或待确认'}
const labels=['听力','阅读','写作','口语']
const stations={2:'病例和拟议检查',3:'患者检查',5:'诊断及治疗计划',6:'手法讨论与应用',7:'颈椎 HVLA 技术'}
const prefix='gate_AOAC_'
export function osteoFields({choose,yes,field,is,min,link,notes}){
 for(const s of osteoSources.slice(1))link(s.slice(8))
 const date=(k,l,on)=>field(k,l,{date:true},on)
 const direct=is('basis','reg','degree','unitec'),degree=is('basis','degree'),reg=is('basis','reg'),nz=is('basis','unitec')
 const prep=is('basis','pending'),route=(...v)=>p=>prep(p)&&is('route',...v)(p)
 const cap=route('cap'),spa=route('spa'),tt=route('tt'),both=route('cap','spa')
 choose('basis','移民评估 · Form 1A 依据',{reg:'已有澳洲现行完整无条件整骨执业证',degree:'完成澳洲大学认可且可注册的入门整骨课程',unitec:'仅持 Form 1A 所列 Unitec 新西兰学历',pending:'未满足直接申请依据，先核注册路径'})
 choose('route','执业注册预核（独立于 Form 1A）',{cap:'英国 CAP · Form 1B',spa:'标准 SPA · Form 1C',tt:'新西兰跨塔斯曼互认 TTMR'},prep)
 const docs=p=>direct(p)||both(p)
 date('submission','本次所选申请递交日',p=>docs(p)||tt(p))
 choose('award','Form 1A 澳洲学历',{...Object.fromEntries(Object.entries(awards).slice(0,4)),other:'表外澳洲课程，须另核'},degree)
 yes('ausUni','已核实澳洲大学、毕业时课程认可及入门注册资格',degree)
 yes('extra','表外课程已获 AOAC 接受的书面确认',p=>degree(p)&&is('award','other')(p))
 yes('anzoc',awards.unitec,nz)
 yes('nzDecision','已取得 AOAC 针对此学历可直接办理移民评估的书面确认',nz)
 date('awardDate','完成整骨学历日期',docs)
 yes('application','已备完整签名表、适用声明及付款凭据（按姓名识别）',docs)
 yes('identity','有效护照照片资料页及适用的更名证明已核实，请勿上传身份证件',docs)
 yes('evidence','已备认证彩扫学历证书、完整成绩单和完成日期证明',docs)
 yes('initial','已核对适用的初次执业证及非英文翻译要求，缺证已向 AOAC 确认可否免交',direct)
 yes('current','已核对澳洲完整无条件注册证及效期',reg)
 yes('registrationProof','已提交澳洲注册证明或确认本次学历申请无需附注册证明',p=>degree(p)||nz(p))
 choose('certifier','认证人类别',{legal:'法律执业者',jp:'太平绅士',peace:'Peace Commissioner',oaths:'Commissioner of Oaths',declarations:'Commissioner of Declarations',notary:'公证人或法官',magistrate:'裁判官',diplomat:'有授权的使领馆签字人',pending:'其他或待核'},direct)
 yes('endorse','每份副本有真实副本声明、签字、职业、日期、地址、电话及可用的印章',direct)
 yes('pdf','电子文件为原件的认证彩扫 PDF，未打包压缩',docs)
 field('count','递交 AOAC 的附件总数（非本站上传数）',{unit:'份',min:1,max:20,step:1},docs)
 field('size','最大单份附件（不得超过 5 MB）',{unit:'MB',min:0,max:5,step:0.001},docs)
 choose('outcome','移民评估进度',{prepare:'申请前核对',submitted:'已递交，等候决定',suitable:'已获适合移民的结果函',pending:'未获适合移民的结果函'},direct)
 date('decision','Form 1A 结果函签发日',p=>direct(p)&&is('outcome','suitable')(p))
 field('visaDay','计划签证递交日（可留空）',{date:true,optional:true},direct)
 yes('gosc','英国完成学位，当前有效 GOsC 注册且信誉良好',cap)
 choose('school','GOsC 课程及认可时段',{...Object.fromEntries(Object.entries(uk).map(([k,[n,s,e,h]])=>[k,[n,s+' – '+(e||'未设固定截止日'),h].filter(Boolean).join(' · ')])),other:'历史或其他英国课程'},cap)
 yes('review','已核对授课机构、具体学位、毕业时认可及附加条件',cap)
 yes('level','初始学历经国家教育资料及 AQF 等同性审查，达到澳洲入门学历要求',spa)
 yes('standingOverseas','培训地或执业地目前注册、持照或获官方认可且信誉良好，包括应届毕业生',spa)
 yes('book','完整课程手册及每科教学大纲',spa)
 yes('hours','已附临床和实习时数记录',spa)
 yes('licences','已附当前及历次各地注册证明，包括适用的澳新记录',both)
 choose('englishRoute','AOAC 注册评估英语证据',{education:'中学和整骨学历均用英语授课及评估',ielts:'IELTS Academic',pte:'PTE Academic',toefl:'TOEFL iBT',oet:'OET',pending:'其他情况'},both)
 const language=(...v)=>p=>both(p)&&is('englishRoute',...v)(p)
 choose('schoolCountry','中学教育地点',countries,language('education'))
 choose('degreeCountry','整骨学历教育地点',countries,language('education'))
 yes('schoolProof','已附中学证书和大学授课及评估语言证明',language('education'))
 date('taken','考试日期',language('ielts','pte','toefl','oet'))
 for(const [k,[name,t,max,step,...scores]] of Object.entries(exams)){
  min(k+'Total',name+' 总分',t,'分',language(k),max,step)
  scores.forEach((n,i)=>min(k+i,name+' · '+labels[i],n,'分',language(k),k==='toefl'?30:max,step))
 }
 yes('oetAB','表格要求四科均为 A 或 B，考生指南未接受 OET',language('oet'))
 yes('englishProof','已核验英文证据原件，另核现行 Ahpra 注册标准',both)
 date('desktop','Stage 1 审核通过日',both)
 yes('desktopProof','已获 Stage 1 通过通知',both)

 choose('stage','SPA 核对至',{written:'Stage 2 · 笔试',online:'Stage 3 · 在线病例',clinic:'Stage 4 · 墨尔本面试及实操',obe:'Stage 5 · 开卷考试'},spa)
 const written=p=>spa(p)&&is('stage','written','online','clinic','obe')(p)
 const online=p=>spa(p)&&is('stage','online','clinic','obe')(p)
 const clinic=p=>spa(p)&&is('stage','clinic','obe')(p)
 const obe=p=>cap(p)||spa(p)&&is('stage','obe')(p)
 date('writtenDate','Stage 2 笔试日期',written)
 min('written','笔试（满分 100）',50,'分',written,100,1)
 yes('writtenPass','已获笔试通过结果，方可参加在线病例',online)
 date('paid','在线评估缴费并确认偏好日期',online)
 date('firstMonday','在线评估开放期首个星期一',online)
 date('onlineDate','Stage 3 在线评估日期',online)
 yes('onlinePass','两个模拟问诊均已完成，并收到通过通知',online)
 date('request','OsteoBA 有限注册申请日',clinic)
 date('limited','有限注册批准日',clinic)
 date('clinicDate','Stage 4 墨尔本现场考核日期',clinic)
 yes('limitedProof','已附 AOAC 考期函并取得覆盖实际考期的有限注册',clinic)
 yes('writing','已完成 OSCE 第 1、4 站准备记录',clinic)
 for(const [n,title] of Object.entries(stations)){
  min('min'+n,'OSCE '+n+' · '+title+'，所有评分项及全站评分中的最低值',3,'分',clinic,4,1)
  yes('yes'+n,'OSCE '+n+' · 所有适用能力项均为 Yes',clinic)
 }
 for(let i=1;i<=3;i++)yes('cex'+i,'CEX 问诊 '+i+' · 已核实临床考核及病历记录达标',clinic)
 yes('clinicPass','已取得 Stage 4 通过通知',clinic)
 choose('attempt','CAP 开卷考场次',{one:'首考',two:'第二次'},cap)
 date('obeDate','开卷考试日期',obe)
 min('obe','开卷考试官方百分比',80,'%',obe,100,0.01)
 yes('obeProof','已取得开卷考试通过证明及评估函',obe)
 choose('nzReg','新西兰执业证条件',{general:'有效注册及年度执业证',precept:'海外培训，NZ CAPP 进行中且 APC 有 Preceptorship 条件',pending:'没有有效新西兰注册或年度执业证'},tt)
 const supervised=p=>cap(p)||tt(p)&&is('nzReg','precept')(p)
 date('provisional','向 OsteoBA 申请临时注册日期',cap)
 yes('supervisors','督导计划与协议由两名澳洲境内整骨督导签署',cap)
 choose('monitor','另核督导期间',{plan:'尚未开始',active:'已开始，检查进度',done:'申报已完成'},supervised)
 const log=p=>supervised(p)&&is('monitor','active','done')(p)
 date('granted','OsteoBA 批准相应注册日',log)
 date('start','批准后实际开始督导执业日期',log)
 date('through','实际执业核对至（含当日）',log)
 yes('continuous','该段获批督导执业持续有效，无中断或变更',log)
 choose('month3','已交三个月签字报告',{yes:'已交',no:'尚未提交'},p=>cap(p)&&log(p))
 choose('month6','已交六个月签字报告及澳洲医疗系统入职清单',{yes:'已交',no:'尚未提交'},log)
 notes.push('请将注册证和结果函分开上传。结果函可按原文填写 AOAC Migration Skills Assessment、Outcome、Date of issue 及 Valid until。仅有日期不会认定评估合适。')
 notes.push('Form 1A 核对移民评估。1B、1C 及新西兰互认仅为注册准备，完成后仍须核实完整澳洲注册和移民结果函。','Form 1A 列出 Unitec，但移民网页仅列澳洲大学学历或完整澳洲执业证。个别情况须先向 AOAC 确认。注册路径的英语指南与表格存在差异，Ahpra 注册标准另查。','Form 1A 费用快照 AUD 566.50，齐件后网页列最多 15 个工作日，指南列一个月，实际以机构通知为准。')
}
const valid=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&dayIndex(s)!==null
const iso=d=>d.toISOString().slice(0,10)
function shift(s,months,days=0){
 const d=new Date(s),day=d.getUTCDate()
 d.setUTCMonth(d.getUTCMonth()+months,1)
 const last=new Date(d)
 last.setUTCMonth(last.getUTCMonth()+1,0)
 d.setUTCDate(Math.min(day,last.getUTCDate())+days)
 return iso(d)
}
export function osteoChecks(get,issues,details){
 const date=k=>valid(get(k))?get(k):''
 const check=(x,y,msg)=>{if(date(x)&&date(y)&&date(x)>date(y))issues.push(msg)}
 const whole=(k,l)=>{if(get(k)&&!Number.isInteger(+get(k)))issues.push(l+'须为整数')}
 const basis=get('basis'),route=get('route'),submit=date('submission')
 const cap=route==='cap',spa=route==='spa',tt=route==='tt'
 if(!['reg','degree','unitec','pending'].includes(basis))return
 if(basis!=='pending'||cap||spa){
  whole('count','附件数')
  if(get('size')!==undefined&&get('size')!==''&&+get('size')<=0)issues.push('最大附件大小须为正数')
  check('awardDate','submission','学历完成日晚于申请，请确认完成证明')
 }
 if(basis!=='pending'){
  if(basis==='reg'){
   if(get('window')!=='yes'||!date('until'))issues.push('请核对完整注册的实际有效期及申请日期')
   if(get('window')==='yes'){
    check('from','submission','Form 1A 申请时注册尚未生效')
    check('submission','until','Form 1A 申请时注册已到期')
   }
  }
  if(basis==='unitec')details.push('仅凭 Unitec 学历不可推断自动符合网页条件，保留书面确认。')
  if(get('outcome')==='suitable'){
   check('submission','decision','结果函早于申请日')
   check('decision','visaDay','签证递交前尚未完成移民评估')
   if(date('decision')&&date('decision')===date('visaDay'))issues.push('同日须确认已先取得结果函')
   if(get('timing')==='yes'&&date('issued')&&date('decision')&&date('issued')!==date('decision'))issues.push('邀请核对与 Form 1A 签发日期不一致')
  }else{
   details.push('当前只能核对申请材料，仍缺适合移民的正式结果函')
   if(date('visaDay'))issues.push('签证递交前请核实移民评估已完成')
  }
  return
 }
 if(!tt&&!cap&&!spa)return
 const desktop=date('desktop'),end=desktop&&shift(desktop,cap?6:24)
 if(!tt){
  check('submission','desktop','Stage 1 通过日早于申请')
  if(end)details.push((cap?'CAP 完成考试并申请临时注册，不含督导期':'SPA 完成全部阶段')+' · 期限参考日 '+end)
  const method=get('englishRoute'),taken=date('taken')
  if(method==='education'&&cap&&get('degreeCountry')&&get('degreeCountry')!=='uk')issues.push('CAP 要求在英国完成学位')
  if(['pte','toefl','oet'].includes(method))issues.push('指南列 PTE 和 TOEFL，表格列 OET，适用性须由 AOAC 确认')
  if(['ielts','pte','toefl','oet'].includes(method)&&taken&&submit){
   check('taken','submission','英语考试日晚于申请')
   if(method==='ielts'){
    details.push('IELTS · 指南两年参考日 '+shift(taken,24)+'，申请表三年参考日 '+shift(taken,36))
    if(submit>=shift(taken,36))issues.push('IELTS 已达或超过表格三年边界')
    else if(submit>=shift(taken,24))issues.push('IELTS 已达指南两年边界，表格另列三年，须确认')
   }
   if(method==='oet'&&submit>=shift(taken,36))issues.push('OET 已达表格三年边界')
   if(method==='toefl'&&[0,1,2,3].every(i=>get(method+i)&&Number.isFinite(+get(method+i)))&&get('toeflTotal')&&[0,1,2,3].reduce((n,i)=>n+Number(get(method+i)),0)!==+get('toeflTotal'))issues.push('TOEFL 总分与分项之和不一致')
  }
  if(Object.hasOwn(exams,method))for(const k of ['Total',0,1,2,3])if(get(method+k)&&!Number.isInteger(+get(method+k)/exams[method][3]))issues.push('英语分数档位不符 · '+(labels[k]||'总分'))
 }

 if(cap){
  const school=get('school'),award=date('awardDate')
  if(Object.hasOwn(uk,school)){
   const [name,start,until,flag]=uk[school]
   if(award&&(award.slice(0,start.length)<start||until&&award>until))issues.push(name+' · 完成日超出当前表列区间，另核历史资格')
   if(start.length===7&&award.startsWith(start))issues.push('GOsC 起始仅列月份，须确认当届日期')
   if(flag==='待审批')issues.push('该过渡项目仍标注待批准，须核对 Privy Council 决定')
  }else if(school==='other')issues.push('另查 GOsC 历史认可及完成日期')
  if(get('obe')!==''&&+get('obe')<80)details.push(get('attempt')==='two'?'CAP 第二次未通过，转入 SPA Stage 2 笔试':'首考未过，可询问免费补考')
  check('desktop','obeDate','开卷考试早于 Stage 1')
  check('obeDate','provisional','临时注册申请早于开卷考')
  if(end&&[date('obeDate'),date('provisional')].some(d=>d>=end))issues.push('CAP 已达或超过六个月期限，须确认时点')
 }
 const stage=get('stage'),step=['written','online','clinic','obe'].indexOf(stage)
 if(spa&&step>=0){
  const keys=['desktop','writtenDate','onlineDate','clinicDate','obeDate'].slice(0,step+2)
  for(let i=1;i<keys.length;i++)check(keys[i-1],keys[i],'评估阶段日期倒置 · Stage '+i+' 和 '+(i+1))
  if(end&&keys.some(k=>date(k)>=end))issues.push('SPA 已达或超过两年，逾期未完成须重做 Stage 1')
  whole('written','笔试得分')
  const written=date('writtenDate'),month=written.slice(5,7),year=+written.slice(0,4)
  if(written){
   if(month==='03'||month==='09'){
    const cutoff=month==='03'?(year-1)+'-12-05':year+'-06-05'
    details.push('常规场次 · Stage 1 须早于 '+cutoff)
    if(desktop>=cutoff)issues.push('未赶上网页所列常规笔试截止日，另核实际考期')
   }else details.push('非网页所列 3 月或 9 月常规考期，按指南预约安排核对')
  }
  if(step>=1){
   const monday=date('firstMonday'),online=date('onlineDate')
   if(monday){
    if(new Date(monday).getUTCDay()!==1)issues.push('开放期起点须为星期一')
    if(date('paid')>shift(monday,0,-14))issues.push('须提前至少两周缴费及确认时段')
    if(online&&(online<monday||online>=shift(monday,0,14)))issues.push('在线评估不在两周开放期内')
   }
   check('writtenDate','paid','预约在线评估早于笔试')
  }
  if(step>=2){
   const clinic=date('clinicDate')
   if(clinic&&date('request')>shift(clinic,-1))issues.push('有限注册申请距实操不足一个月')
   check('request','limited','有限注册批准早于申请')
   check('limited','clinicDate','实操前尚未取得有限注册')
   for(const n of Object.keys(stations))whole('min'+n,'OSCE '+n+' 评分')
   details.push('OSCE 七站，1、4 为准备站，其余五站逐项核对。另核三次患者问诊。')
  }
  if(step===3)details.push('通过 SPA 后按 OsteoBA 说明申请一般注册，先核实最新决定函，不沿用 CAP 督导要求')
 }
 if((cap||tt&&get('nzReg')==='precept')&&['active','done'].includes(get('monitor'))){
  const start=date('start'),through=date('through')
  check(cap?'provisional':'submission','granted','批准早于注册申请')
  check('granted','start','督导开始早于批准')
  check('start','through','督导起止倒置')
  if(start){
   const mid=shift(start,3,-1),end=shift(start,6,-1)
   details.push('按连续执业含首末日估算 · '+(cap?'三个月至 '+mid+' · ':'')+'六个月至 '+end+'，以监管机构认定为准')
   if(cap&&through>=mid&&get('month3')!=='yes')issues.push('缺三个月督导报告')
   if(through>=end&&get('month6')!=='yes')issues.push('缺六个月报告或入职清单')
   if(through&&through<end&&get('monitor')==='done')issues.push('现有期间不足六个月')
  }
 }
}


const dates={'application':'submission','award date':'awardDate','stage 1':'desktop','stage 2':'writtenDate','stage 3':'onlineDate','stage 4':'clinicDate','stage 5':'obeDate','obe date':'obeDate','limited application':'request','limited approval':'limited','online booking':'paid','first monday':'firstMonday','provisional application':'provisional','registration approved':'granted','supervision start':'start','supervision through':'through','migration outcome':'decision','申请日':'submission','申請日':'submission','畢業日':'awardDate','毕业日':'awardDate'}
export const osteoLine=v=>/^\s*(?:AOAC|OsteoBA)\s*[:：\- ]\s*(?:form|stage|written|OSCE|OBE|application|award date|limited|online booking|first monday|provisional|registration approved|supervision|migration outcome|申请日|申請日|畢業日|毕业日)/i.test(v)
export function osteoEvidence(p,parsed){
 const records=osteoRecords(p)
 const rows=[],issues=[],inputs={},seen=new Map(),forms=new Set(),invalidKeys=new Set()
 const add=(key,value,source,line)=>{
  const v=String(value),k=prefix+key
  rows.push({key,value:v,source,line})
  if(!seen.has(k))seen.set(k,new Set())
  seen.get(k).add(v)
 }
 const english=p.english?.trim()
 if(english){
  const exam=readExam(english.split(/\s*(?:·|\r?\n)\s*/).filter(Boolean),true)
  if(exam&&Object.hasOwn(exams,exam.method)){
   add('englishRoute',exam.method,'英语类别',1)
   add('taken',exam.date,'英语考试日期',1)
   if(exam.overall)add(exam.method+'Total',exam.overall,'总分',1)
   labels.forEach((label,i)=>add(exam.method+i,exam.scores[i],label,1))
  }else if(p[prefix+'basis']==='pending'&&['cap','spa'].includes(p[prefix+'route']))issues.push('AOAC 英语记录未能唯一核对，请检查格式、考试类别和场次')
 }
 for(const [i,line] of String(p.other||'').split(/\r?\n| · /).entries()){
  if(!osteoLine(line))continue
  if(/^\s*OsteoBA\s*[:：\- ]\s*migration outcome/i.test(line)){
   issues.push('注册机构记录不能替代 AOAC 移民结果函')
   continue
  }
  if(records&&osteoDetail(line)&&!/^\s*AOAC\s*[:：\- ]\s*Form 1A\s*$/i.test(line))continue
  const s=line.trim().replace(/^(?:AOAC|OsteoBA)\s*[:：\- ]\s*/i,'').toLowerCase().replace(/\s+/g,' ')
  let m=s.match(/^(written|stage 2|obe|stage 5)(?: score)?[:： ]+(\d{1,3}(?:\.\d{1,2})?)\s*(%|\/100)$/)
  if(m&&+m[2]<=100){add(['written','stage 2'].includes(m[1])?'written':'obe',+m[2],m[1]+' 成绩',i+1);continue}
  const invalidScore=s.match(/^(written|obe|stage 2|stage 5)(?: score\b|(?=[:： ].*(?:%|\/100)))/)
  if(invalidScore){
   invalidKeys.add(prefix+(['written','stage 2'].includes(invalidScore[1])?'written':'obe'))
   issues.push('AOAC 第 '+(i+1)+' 行成绩无法核对，须为 0 至 100 的百分数')
   continue
  }
  const label=Object.keys(dates).find(t=>s.startsWith(t)&&/^[:： ]/.test(s.slice(t.length)))
  if(label){
   const date=evidenceDate(s.slice(label.length).replace(/^[:： ]+/,''))
   if(date)add(dates[label],date,label,i+1)
   else{
    invalidKeys.add(prefix+dates[label])
    issues.push('AOAC 第 '+(i+1)+' 行 '+label+' 日期不明确，请按 YYYY-MM-DD 核对')
   }
   continue
  }
  m=s.match(/^osce (?:station )?([23567]) (?:min|minimum)[:： ]+([1-4])(?:\/4)?$/)
  if(m){add('min'+m[1],m[2],'OSCE '+m[1],i+1);continue}
  const station=s.match(/^osce (?:station )?([23567]) (?:min|minimum)\b/)
  if(station)invalidKeys.add(prefix+'min'+station[1])
  m=s.match(/^form 1([abc])$/)
  if(m){forms.add(m[1]);if(m[1]!=='a')add('route',m[1]==='b'?'cap':'spa','注册表格',i+1);continue}
  issues.push('AOAC 第 '+(i+1)+' 行标记或数值不明确，未带入')
 }
 for(const [k,set] of seen){
  if(invalidKeys.has(k))continue
  const v=[...set][0],matches=rows.filter(r=>prefix+r.key===k)
  const title='AOAC · '+matches[0].source+'（第 '+matches.map(r=>r.line).join('、')+' 行）'
  if(set.size>1)issues.push(title+' 有冲突，未带入')
  else{
   inputs[k]=v
   if(p[k]&&String(p[k])!==v)issues.push(title+' 与填写值不同')
  }
 }
 const basis=p[prefix+'basis'],route=p[prefix+'route'],method=p[prefix+'englishRoute']
 const found=[...forms][0]
 const mismatch=forms.size>1||forms.size===1&&basis&&(
  basis==='pending'?found==='a'||route&&route!==inputs[prefix+'route']:found!=='a')
 if(mismatch){
  issues.push('AOAC 表格与当前路径不符或混用多份表格，本次不带入，请拆分核实')
  return {inputs:{},rows,issues,records,conflicts:[...issues]}
 }
 if(method&&inputs[prefix+'englishRoute']&&method!==inputs[prefix+'englishRoute']){
  for(const k of Object.keys(inputs))if(/^gate_AOAC_(?:englishRoute|taken|ielts|pte|toefl)/.test(k))delete inputs[k]
 }
 const qualification=osteoQualification(parsed)
 const conflicts=[...(records?.issues||[])]
 if(qualification&&['degree','unitec'].includes(basis)){
  const {id,date,conflict}=qualification
  if((id==='unitec')!==(basis==='unitec')||basis==='degree'&&p[prefix+'award']&&p[prefix+'award']!==id){
   conflicts.push('所选学历与 Form 1A 学位名称线索不同，请核对原件')
  }else if(conflict||invalidKeys.has(prefix+'awardDate')||seen.get(prefix+'awardDate')?.size>1||date&&[inputs[prefix+'awardDate'],p[prefix+'awardDate']].some(v=>v&&v!==date)){
   delete inputs[prefix+'awardDate']
   conflicts.push('学历完成日期有冲突，请按所选学历核实')
  }else if(date)inputs[prefix+'awardDate']=date
 }
 if(records){
  Object.assign(inputs,records.inputs)
 }
 issues.push(...conflicts)
 return {inputs,rows,issues,...(records?{records}:{}),...(qualification?{qualification}:{}),...(conflicts.length?{conflicts}:{})}
}
