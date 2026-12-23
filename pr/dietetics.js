import {programs,sources} from './dietetics-data.js'
import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
import {readExam} from './english-report.js'
const k='gate_DAA_',valid=d=>dayIndex(d)!==null
const iso=n=>new Date(n*86400000).toISOString().slice(0,10)
const au=p=>p.diet==='aus',nz=p=>p.diet==='nz',cdo=p=>p.diet==='ontario',dsr=p=>p.diet==='dsr',alt=p=>p.diet==='return'
const exams=p=>dsr(p)||cdo(p)||alt(p)
const mutual=p=>nz(p)||cdo(p)
const stage=p=>p[k+'stage']
const oral=p=>exams(p)&&['oral','done'].includes(stage(p))
const mcq=p=>exams(p)&&(oral(p)||stage(p)==='mcq')
const migration=p=>au(p)||p[k+'purpose']==='migration'&&(exams(p)||nz(p))
const needsDsr=p=>dsr(p)&&(!migration(p)||!mcq(p)||p[k+'review']==='yes')
const needExamHistory=p=>exams(p)&&(!migration(p)||!mcq(p)||p[k+'review']==='yes')
const route=p=>exams(p)||nz(p)||au(p)
const items=Object.fromEntries(programs.map(([region,school,name,code,conditions],i)=>['d'+i,[region,school,name,code,conditions?'附条件认证':'认证'].join(' · ')]))
const program=p=>Object.hasOwn(items,p[k+'program'])?programs[+p[k+'program'].slice(1)]:null
const title=['海外学历资格','签证评估','认可课程','2025 移民评估政策','DSR 流程及常见问题','英语要求','评估类别','考试日期','院校认证','DSR 细则','新西兰互认章程','院校标准','标准说明','互认申请','安大略互认','2026 证据指南','国家能力标准']
export const dietSources=Object.fromEntries(sources.map((s,i)=>[s,'Dietitians Australia · '+title[i]]))
const plusMonths=(d,n)=>{
 if(!valid(d))return ''
 const t=new Date(d+'T00:00:00Z'),day=t.getUTCDate()
 t.setUTCDate(1);t.setUTCMonth(t.getUTCMonth()+n)
 const m=t.getUTCMonth()
 t.setUTCDate(day)
 if(t.getUTCMonth()!==m)t.setUTCDate(0)
 return t.toISOString().slice(0,10)
}
const recent=(date,ref,years)=>valid(date)&&valid(ref)&&date<=ref&&shifted(date,years)>=ref
const exemption=p=>migration(p)&&recent(p[k+(au(p)?'award':'mcq')],p[k+'submission'],2)&&(au(p)?p[k+'course']==='yes':mcq(p)&&p[k+'pass']==='yes')
const English=p=>migration(p)&&!exemption(p)||needExamHistory(p)&&!alt(p)
const tests={ielts:['IELTS Academic',7,9,0.5],oet:['OET',350,500,10],pte:['PTE Academic',65,90,1]}

const yn={yes:'是',no:'否'}
export function dietFields({field,choose,min,yes,is,notes,links}){
 links.push(...sources)
 const date=(name,label,w,optional=false)=>field(name,label,{date:true,optional},w)
 choose('purpose','本次核对用途',{migration:'技术移民评估 SMA',practice:'海外资格认可或恢复 APD 执业资格'},p=>exams(p)||nz(p))
 date('submission','SMA 申请日或本次核对日',route)
 date('award','营养治疗专业毕业日',route)
 yes('qualified','已核实际具备 Dietitian 专业资格，非仅有一般营养学学历或 Nutritionist 职称',route)
 choose('program','澳洲认证课程 · 按校区和学位核对',{...items,pending:'历史课程、未列或待核'},p=>au(p)||alt(p))
 yes('course','已按毕业年份、校区、课程代码核实认证及最终成绩单',p=>au(p)||alt(p))
 yes('conditions','已确认附带条件适用于该届且已满足',p=>(au(p)||alt(p))&&program(p)?.[4])
 yes('resident','已核实海外永久居住身份或有机构确认适用证明',au)
 yes('alternate','已获准通过澳洲恢复执业替代途径直接参加考试',alt)
 choose('stage','DSR 当前进度',{start:'准备初审或互认申请',approved:'已获考试资格',mcq:'已考选择题',oral:'已考口试',done:'已通过口试'},exams)
 choose('review','另核 DSR 申请与各次考试时的证据',yn,p=>migration(p)&&mcq(p))
 date('applied','初审或互认申请日',p=>needsDsr(p)||mutual(p))
 date('complete','初审材料交齐日',needsDsr)
 yes('culture','已完成原住民与托雷斯海峡岛民文化意识学习及考核',p=>mutual(p)||needsDsr(p))
 yes('docs','已核认证成绩单、资格证明、护照照片页、适用的近照、更名和官方翻译',p=>mutual(p)||needsDsr(p))
 choose('credential','取得资格或当前执业所在国的资格依据',{current:'有效注册、认可或执照',eligible:'具备注册资格',exempt:'当地无注册要求'},needsDsr)
 yes('credentialProof','已核注册证明或院校与主管机构出具的资格依据',needsDsr)
 min('years','高等教育全日制等值年数',4,'年',needsDsr,20,0.01)
 yes('science','已按大纲核实人体生物科学（生理、生化等）及食物与营养科学',needsDsr)
 yes('placementProof','实习属于学位要求，受督导且由学校考核，已附实习机构或院校证明并核对实际出勤',needsDsr)
 field('lines','实习明细（选填）· 每行 2023-01-01 | 2023-03-31 | 临床 | 50 天',{multiline:true,branchOnly:true},needsDsr)
 min('days','已核实学位内督导实习总天数',100,'天',needsDsr,5000,0.5)
 choose('gap','有超过三年的执业中断后重返工作',yn,needsDsr)
 min('returnMonths','中断后重返营养治疗工作',3,'个月',p=>needsDsr(p)&&is('gap','yes')(p),960,0.01)
 const history=p=>needsDsr(p)||cdo(p)&&mcq(p)&&needExamHistory(p)
 field('priorDates','另附早期执业日期（选填）· 每行一个已核实的 YYYY-MM-DD，分阶段核对',{multiline:true,branchOnly:true},history)
 date('last','最后一次营养治疗执业日（可由已核履历带入）',history,true)
 const evidence=p=>history(p)&&(!recent(p[k+'award'],p[k+'applied'],3)||valid(p[k+'last'])||!!p[k+'priorDates'])
 yes('cv','已附履历及执业记录，包含机构、地点、职位、任期和项目职责',evidence)
 choose('practiceProof','近期工作证明类型',{hr:'主管或人事部门证明信',refs:'专业推荐信',self:'自雇材料',both:'受雇及自雇'},evidence)
 min('refs','专业推荐信',2,'封',p=>evidence(p)&&is('practiceProof','refs')(p),200,1)
 const self=p=>evidence(p)&&is('practiceProof','self','both')(p)
 min('peers','自雇 · 专业同行推荐信',2,'封',self,200,1)
 min('clients','自雇 · 客户推荐信',2,'封',self,200,1)
 yes('selfLetters','已核咨询内容、日期、联系方式及适用的受雇证明',self)
 yes('standing','注册机构同意核查，已确认资格、良好执业记录及无未决纪律事项',mutual)
 yes('cdo','安大略省 CDO 当前 General 或 Full 注册，CDO 已核送成绩单与 CDRE 通过证明',cdo)
 min('canada','加拿大营养治疗执业（可含临时注册期间）',12,'个月',cdo,960,0.01)
 yes('nzReg','NZDB 注册及当前执业证书有效，已核认证副本及行为准则、APD、持续教育和近期执业承诺',nz)
 min('registered','NZDB 已注册时长（按 FAQ 核对）',12,'个月',nz,960,0.01)
 choose('nzPath','新西兰注册依据',{local:'新西兰本地受训',exam:'海外受训并完成注册 MCQ 及 OSCE',practice:'海外受训且未完成上述两试'},nz)
 min('nzMonths','新西兰执业月数',12,'个月',p=>nz(p)&&is('nzPath','practice')(p),960,0.01)
 min('nzSupervised','其中新西兰受督导执业月数',12,'个月',p=>nz(p)&&is('nzPath','practice')(p),960,0.01)

 const approved=p=>exams(p)&&['approved','mcq','oral','done'].includes(stage(p))
 date('eligible','考试资格通知日',approved)
 yes('permission','已取得参加相应阶段考试的书面许可',approved)
 date('mcq','MCQ 考试日',mcq)
 min('attempts','MCQ 已参加次数',1,'次',mcq,3,1)
 yes('pass','MCQ 已在同一次考试通过并取得结果',mcq)
 date('oral','口试日',oral)
 min('oralAttempts','口试已参加次数',1,'次',oral,3,1)
 yes('oralPass','已获口试能力认定及通过证明（评估与诊断、咨询及跨专业合作）',oral)
 date('issuedDsr','DSR 最终确认函签发日',p=>oral(p)&&stage(p)==='done')
 date('join','加入或计划加入 APD 日期',p=>oral(p)&&stage(p)==='done')
 choose('language','英语证明依据',{test:'单份考试成绩',renewed:'多份考试成绩 · 分阶段核对',degree:'指定国家营养治疗专业学历',pending:'其他或待核'},English)
 const country=p=>English(p)&&is('language','degree')(p)
 choose('country','取得学历所在国家',{ca:'加拿大（魁北克除外）',qc:'魁北克',ie:'爱尔兰',nz:'新西兰',za:'南非',uk:'英国',us:'美国',other:'其他'},country)
 min('englishYears','指定国家专业学位或研究生文凭年限',2,'年',country,20,0.01)
 yes('englishDegree','已核实相应国家专业学历、文凭与授予年份',country)
 const multiple=p=>English(p)&&is('language','renewed')(p)
 field('reports','多份成绩 · 每行一场，例如 IELTS Academic | 2025-01-01 | Listening 8 | Reading 7 | Writing 7 | Speaking 7 | Overall 7.5',{multiline:true,branchOnly:true},multiple)
 yes('reportsVerified','逐份核对考试类型、日期、原件和四科成绩，未合并不同场次',multiple)
 const exam=p=>English(p)&&is('language','test')(p)
 choose('test','营养师英语考试',{ielts:'IELTS Academic',pte:'PTE Academic',oet:'OET 纸笔或机考',pending:'其他或待核'},exam)
 date('taken','成绩对应考试日期',exam)
 for(const [key,[label,score,max,step]] of Object.entries(tests)){
  const show=p=>exam(p)&&is('test',key)(p)
  for(const [i,name] of ['听力','阅读','写作','口语'].entries())min(key+i,label+' · '+name,score,'分',show,max,step)
  if(key==='ielts')min('overall','IELTS Academic 总分',7,'分',show,9,0.5)
 }
 yes('valid','可核验的正式成绩，IELTS 可用 One Skill Retake，OET 须纸笔或机考',exam)
 yes('identity','已核护照、出生证明或适用的政府证件及额外附照身份证明',migration)
 yes('certified','已核各原件的认证副本、认证声明、签名、姓名及地址或注册号',migration)
 yes('resume','已备当前履历及适用的英语和专业资格证据',migration)
 choose('worked','毕业后是否有营养治疗工作',yn,migration)
 yes('references','逐段附主管证明（单位、职位、职责及起止日）和适用合同',p=>migration(p)&&is('worked','yes')(p))
 notes.push('SMA 移民评估与 APD 执业资格分开。海外学历按 2025 政策核对第二阶段，申请页另列三阶段及口试证明，缺口试须向机构确认。','100 天按学位内有督导的实际实习核对。网页范例按临床 10 周、餐饮 4 周、社区 4 周及另 2 周安排，2026 证据指南未规定分科日数。','申诉期在政策中列 15 个工作日，申请页列 30 天，需尽早向机构核对。DSR 与互认不等同于签证评估结果。')
}
const areas=[
 ['人体生理',/\b(?:human |nutritional )?physiology\b|人体生理|人體生理/i],
 ['病理生理',/pathophysiology|病理生理/i],
 ['化学',/\bchemistry\b|(?<!生物)化[学學]/i],
 ['生物化学',/biochemistr|生物化[学學]|生化/i],
 ['食物与营养科学',/food (?:science|chemistry|and nutrition|technology)|human nutrition|nutrition(?:al)? (?:science|physiology|biochemistry)|metabolism|introduct(?:ory|ion to) nutrition|食[物品][科化]|人[体體][营營][养養]|代[谢謝]/i],
 ['营养照护',/nutrition (?:care|therapy|assessment|diagnosis|counselling)|dietary assessment|clinical dietetics|[营營][养養](?:治[疗療]|照[护護]|[评評]估|[诊診][断斷])/i],
 ['医疗协作与安全',/interprofessional|patient safety|collaborative health|跨[专專][业業]|病人安全/i],
 ['健康促进及社区',/health promotion|public health|community nutrition|population health|健康促[进進]|公共[卫衛]生|社[区區][营營][养養]/i],
 ['餐饮管理',/food ?service|catering management|餐[饮飲]管理|膳食管理/i],
 ['专业行为与沟通',/professional (?:behaviour|practice|ethics)|nutrition communication|counselling|[专專][业業][伦倫]理|[营營][养養][咨諮][询詢]/i],
 ['研究与证据',/research|evidence.based|biostatistic|epidemiology|研究|循[证證]|生物[统統][计計]/i]
]
const kinds=[['临床',/^(?:clinical|medical nutrition therapy|mnt|臨床|临床)$/i],['餐饮',/^(?:food ?service(?: management)?|餐饮|餐飲|膳食管理)$/i],['社区',/^(?:community|community nutrition|public health(?: nutrition)?|社[区區]|公共[卫衛]生)$/i],['其他',/^(?:other|其他)$/i]]
const marker=/^(?:(?:supervised )?dietetic(?:s)? (?:placement|practicum)|[营營][养養](?:治[疗療])?[实實][习習])\s*[:：|｜]?\s*/i
export const dietLine=s=>marker.test(s)&&/\d/.test(s)
function placements(text,award){
 const rows=[],issues=[]
 const input=String(text||'').split(/\r?\n|\s+·\s+/).map(s=>s.trim()).filter(Boolean)
 for(const [i,line] of input.entries()){
  const [from,to,kind,count,...rest]=line.replace(marker,'').split(/\s*[|｜]\s*/)
  const label=kinds.find(([,re])=>re.test(kind||''))?.[0]
  const days=+String(count||'').replace(/\s*(?:天|days?)$/i,'')
  const why=[]
  if(!valid(from)||!valid(to)||from>to)why.push('起止日无效')
  if(valid(award)&&valid(to)&&to>award)why.push('毕业后实习')
  if(!label||rest.length)why.push('类别或格式不明')
  if(!/^\d{1,4}(?:\.5|\.0)?\s*(?:天|days?)?$/i.test(count||'')||!(days>0&&days<=dayIndex(to)-dayIndex(from)+1))why.push('出勤日数无效或超过日历跨度')
  rows.push({id:i+1,from,to,label,days:Number.isFinite(days)?days:null,why})
 }
 const ordered=rows.filter(r=>!r.why.length).sort((a,b)=>a.from.localeCompare(b.from)||a.id-b.id)
 let latest
 for(const r of ordered){
  if(latest&&r.from<=latest.to){
   r.why.push('与第 '+latest.id+' 段重叠')
   latest.why.push('与第 '+r.id+' 段重叠')
  }
  if(!latest||latest.to<r.to)latest=r
 }
 for(const r of rows)if(r.why.length)issues.push('实习 '+r.id+' · '+r.why.join('、'))
 const groups=kinds.map(([label])=>({label,days:rows.reduce((s,r)=>s+(r.label===label&&!r.why.length?r.days:0),0)}))
 return {rows,groups,total:groups.reduce((s,g)=>s+g.days,0),issues}
}
function checkpoints(p){
 const result=[]
 if(needsDsr(p))result.push(['初审',p[k+'applied']])
 if(needExamHistory(p)&&!alt(p)){
  if(mcq(p))result.push(['MCQ',p[k+'mcq']])
  if(oral(p))result.push(['口试',p[k+'oral']])
 }
 return result.filter(([,d])=>valid(d))
}
export function dietChecks(p,get,issues,details){
 if(!route(p))return
 if(!migration(p))details.push('本次只核所选认可阶段。执业或互认资料不代表已完成签证评估。')
 const date=get('submission'),award=get('award'),applied=get('applied')
 const order=(a,b,msg)=>{if(valid(a)&&valid(b)&&a>b)issues.push(msg)}
 order(award,date,'毕业日晚于本次核对日')
 if(au(p)||alt(p)){
  const selected=program(p)
  if(selected)details.push('目录 · '+selected[1]+' · '+selected[3]+(selected[4]?' · 附条件':''))
 }
 if(needsDsr(p)){
  if(+get('days')>0&&!Number.isInteger(+get('days')*2))issues.push('实习日数按半天精度初筛，其他折算待核')
  order(award,applied,'初审申请早于毕业')
  order(applied,date,'初审申请晚于核对日')
  if(valid(applied)){
   const limit=plusMonths(applied,6)
   details.push('初审材料六个月节点 · '+limit)
   order(get('complete'),limit,'初审材料超过六个月期限')
  }
  order(get('complete'),date,'材料交齐日晚于核对日')
  const plan=placements(get('lines'),award)
  if(plan.rows.length){
   issues.push(...plan.issues)
   if(get('days')&&+get('days')!==plan.total)issues.push('实习申报与无重叠明细合计不同')
   details.push('实习按明细核对 · '+plan.total+' / 100 天')
  }
 }
 if(mutual(p)){
  order(applied,date,'互认申请日晚于核对日')
  order(award,applied,'互认申请早于毕业')
 }
 if(nz(p)&&get('nzPath')==='practice'&&+get('nzSupervised')>+get('nzMonths'))issues.push('新西兰督导月数超过执业月数')
 if(cdo(p))details.push('仅免初审，仍须取得参加 MCQ 与口试的资格并分别通过')
 if(migration(p)){
  if(nz(p)||alt(p))issues.push('互认或恢复 APD 不能直接代替移民评估，请核实独立 SMA 途径')
  if(exams(p)&&!mcq(p))issues.push('移民用途尚无 DSR 第二阶段结果')
  if(mcq(p)&&(!oral(p)||get('oralPass')!=='yes'))issues.push('政策列第二阶段，申请页另要求全部三阶段及口试证明，请向 Dietitians Australia 确认')
  if(exemption(p))details.push('2025 政策 · 澳洲认证学历或通过 MCQ 在申请前两年内，SMA 英语按近期资格核对')
 }
 if(exams(p)&&['approved','mcq','oral','done'].includes(stage(p))){
  const eligible=get('eligible')
  order(award,eligible,'考试许可早于毕业')
  if(needsDsr(p)||mutual(p))order(applied,eligible,'考试许可早于初审或互认申请')
  if(needsDsr(p))order(get('complete'),eligible,'考试许可早于交齐材料')
  order(eligible,date,'考试许可晚于核对日')
  if(valid(eligible)){
   const end=shifted(eligible,3)
   details.push('同一轮考试三周年 · '+end)
   order(oral(p)?get('oral'):mcq(p)?get('mcq'):date,end,'考试超过同一轮三年窗口')
   if(needExamHistory(p)&&(!oral(p)||get('oralPass')!=='yes'))order(date,end,'原考试资格已超三年，须核重新申请')
  }
  for(const [title,key,n,pass,active] of [['MCQ','mcq','attempts','pass',mcq(p)],['口试','oral','oralAttempts','oralPass',oral(p)]])if(active){
   const d=get(key)
   order(eligible,d,title+' 早于考试资格许可')
   order(d,date,title+' 晚于本次核对日')
   if(get(n)&&!Number.isInteger(+get(n)))issues.push(title+' 次数须为整数')
   if(+get(n)>=3&&get(pass)==='no')issues.push(title+' 已用完三次机会，须核下一步')
  }
  if(oral(p)){
   order(get('mcq'),get('oral'),'口试早于 MCQ')
   if(get('pass')!=='yes')issues.push('须先通过 MCQ 才可参加口试')
   if(stage(p)==='done'){
    order(get('oral'),get('issuedDsr'),'DSR 最终函早于口试')
    order(get('issuedDsr'),date,'DSR 最终函晚于核对日')
    order(get('issuedDsr'),get('join'),'APD 加入日早于 DSR 最终函')
    if(valid(get('issuedDsr'))){
     details.push('最终函三周年 · '+shifted(get('issuedDsr'),3))
     order(get('join'),shifted(get('issuedDsr'),3),'超过最终 DSR 结果后三年，须核重新申请')
    }
    if(valid(eligible)&&get('join')>shifted(eligible,3))issues.push('加入 APD 超过初审通知后三年，官网起算点不同，须核实个人期限')
   }
  }
 }
 const dates=checkpoints(p)
 if(needsDsr(p)||cdo(p)&&mcq(p)&&needExamHistory(p)){
  order(award,get('last'),'最后执业日早于取得资格')
  order(get('last'),date,'最后执业日晚于核对日')
  const early=String(get('priorDates')||'').split(/\s+/).filter(Boolean)
  if(early.some(t=>!valid(t)||t<award||t>date||valid(get('last'))&&t>get('last')))issues.push('早期执业日期格式或范围不符')
  for(const [name,d] of dates){
   const latest=[award,get('last'),...early.filter(t=>t>=award&&t<=date)].filter(t=>valid(t)&&t<=d).sort().at(-1)
   if(!latest||shifted(latest,3)<=d)issues.push(name+' · 须核该时点前三年的执业或毕业证据与到期边界')
   else details.push(name+' · 近期执业或毕业依据 '+latest+'，三周年 '+shifted(latest,3))
  }
 }
 if(English(p)){
  const language=get('language')
  if(language==='degree'){
   if(['qc','other'].includes(get('country')))issues.push('不在指定学历豁免地区，魁北克除外')
   if(migration(p)&&!exemption(p))issues.push('指定国家学历见英语专页，移民政策另列考试要求，须确认 SMA 豁免适用')
  }
  if(migration(p)&&!exemption(p)&&valid(date))dates.push(['SMA',date])
  if(language==='renewed'){
   const reports=readReports(get('reports'))
   if(!reports.length)issues.push('请按每行一场填写完整成绩')
   for(const [i,r] of reports.entries()){
    if(!r){issues.push('第 '+(i+1)+' 场考试无法唯一辨认或缺 IELTS 总分');continue}
    details.push('第 '+(i+1)+' 场 '+tests[r.method][0]+' · '+r.date+' · '+Object.values(r.scores).join(' / ')+(r.overall?' · 总分 '+r.overall:'')+' · '+(r.met?'达到分数要求':'未达分数要求'))
   }
   for(const [name,d] of dates){
    const coverage=reports.flatMap((r,i)=>r?.met&&recent(r.date,d,2)?[i+1]:[])
    if(!coverage.length)issues.push(name+' · 未找到当时有效且单场达标的成绩')
    else details.push(name+' · 单场成绩依据 '+coverage.join('、'))
   }
  }
  if(language==='test'){
   for(const [name,d] of dates)if(valid(get('taken'))&&!recent(get('taken'),d,2))issues.push(name+' · 该场成绩在此时点尚未取得或超过两年，须核当时有效的成绩')
   const t=get('test')
   if(Object.hasOwn(tests,t))for(const key of [0,1,2,3].map(i=>t+i).concat(t==='ielts'?['overall']:[]))if(get(key)&&!Number.isInteger(+get(key)/tests[t][3]))issues.push(t+' 成绩分值间隔不符')
  }
 }
}
const areasFor=text=>areas.flatMap(([label,re])=>re.test(text)?[label]:[])
const nutritionOnly=/\bnutritionist\b|[营營][养養][顾顧][问問]/i
const dietTitle=/\bdiet(?:it|ic)ian\b|[临臨]床[营營][养養][师師]|[营營][养養]治[疗療][师師]/i
const placementsOnly=/student dietitian|dietetic(?:s)? (?:intern(?:ship)?|placement|practicum)|[实實][习習][营營][养養][师師]/i
export function dietJob(j,c,reasons){
 const why=[...reasons],start=dayIndex(j.startDay),end=j.current?c.last:dayIndex(j.endDay)
 const degree=dayIndex(c.award),date=dayIndex(c.date)
 const from=Math.max(start,degree+1),to=Math.min(end,date-1,c.last)
 const body=j.body||'',title=dietTitle.test(body)
 if(start===null||end===null||degree===null||date===null||from>to)why.push('请确认资格后实际工作起止日及核对日')
 if(placementsOnly.test(body))why.push('学生实习须与取得资格后执业分开')
 if(!title&&nutritionOnly.test(body)&&j.daEquivalent!=='yes')why.push('Nutritionist 须核实际资格与营养治疗执业范围')
 if(j.relevant!=='yes'||j.daPractice!=='yes')why.push('须核实专业职责、任职起止、机构及主管或自雇证明')
 if(!['employee','self'].includes(j.daType))why.push('须核任职方式')
 if(j.daType==='self'&&j.daSelf!=='yes')why.push('须核自雇证明')
 const points=j.paid==='yes'&&j.proof==='yes'&&j.hours>=20&&j.hours<=168&&['au','off'].includes(j.region)
 return {why,from:why.length?null:from,to:why.length?null:to,start:j.startDay,end:j.current?iso(c.last):j.endDay,region:j.region,kind:j.daType,country:j.daCountry||'',supervised:j.daSupervised==='yes',credential:j.daRegistration||'',title,hits:areasFor(body),points:points&&!why.length,hours:+j.hours||0}
}
const monthNumber=d=>+d.slice(0,4)*12+ +d.slice(5,7)-1
function allocate(rows,monthLabel,award){
 const events=new Set()
 for(const r of rows)if(r.from!==null){
  events.add(r.from);events.add(r.to+1)
  for(let m=monthNumber(iso(r.from))+1;m<=monthNumber(iso(r.to));m++)events.add(dayIndex(monthLabel(m)+'-01'))
 }
 const boundaries=[...events].sort((a,b)=>a-b),timeline=[],months=new Map()
 let latest=valid(award)?dayIndex(award):null,breakEnd=null
 for(let i=1;i<boundaries.length;i++){
  const a=boundaries[i-1],b=boundaries[i]-1
  const matches=rows.filter(r=>r.from!==null&&r.from<=a&&r.to>=b)
  if(!matches.length)continue
  if(latest!==null&&shifted(iso(latest),3)<iso(a))breakEnd=a
  latest=b
  const evidence=matches.filter(v=>v.points),locations=new Set(evidence.map(v=>v.region))
  const region=locations.size>1?'conflict':evidence[0]?.region||'pending'
  const key=iso(a).slice(0,7)
  const record={start:iso(a),end:iso(b),sources:matches.map(v=>v.id),days:b-a+1,region,paid:evidence.map(v=>v.id)}
  timeline.push(record)
  if(!months.has(key))months.set(key,{month:key,days:0})
  months.get(key).days+=record.days
 }
 const complete=[...months.values()].filter(v=>v.days===dayIndex(plusMonths(v.month+'-01',1))-dayIndex(v.month+'-01'))
 return {timeline,days:timeline.reduce((s,v)=>s+v.days,0),full:complete.length,restart:breakEnd===null?'':iso(breakEnd),returned:breakEnd===null?null:complete.filter(v=>v.month+'-01'>=iso(breakEnd)).length}
}
function educationData(education){
 const courses=education.rows.map(r=>({
  program:r.program,code:r.code,title:r.title,credit:r.credit,grade:r.grade,status:r.status,outline:r.usedOutline,
  hits:areasFor(r.title+' '+(r.usedOutline?r.outline.content:'')),
  include:r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)&&!/\b(?:internship|practicum|placement)\b|[实實][习習]/i.test(r.title)
 }))
 const sums=list=>list.reduce((n,r)=>n+Number(r.credit),0)
 const subjects=education.summaries.flatMap(s=>{
  const included=courses.filter(r=>String(r.program)===String(s.program)&&r.include)
  const total=sums(included)
  return areas.map(([name])=>{
   const rows=included.filter(r=>r.hits.includes(name)),credits=sums(rows)
   return {program:s.program,name,codes:rows.map(r=>r.code),credits,total,percent:s.conflicts||!total?null:Math.floor(credits*10000/total)/100}
  })
 })
 return {courses,subjects}
}
function suggestEducation(p,parsed,education,inputs,issues){
 const study=(parsed.degreeLines??parsed.study).join('\n')
 if(education.summaries.length>1)return
 if(valid(parsed.exact)&&/\bdietetics?\b|[营營][养養]治[疗療]/i.test(study)){
  inputs[k+'award']=parsed.exact
  if(valid(p[k+'award'])&&p[k+'award']!==parsed.exact)issues.push('毕业日与成绩单不同，请核完成证明')
 }
 if(!au(p)&&!alt(p))return
 const found=programs.flatMap(([region,school,name,code],i)=>{
  if(!code.split('/').some(v=>new RegExp('(?:^|[^A-Z0-9-])'+v+'(?![A-Z0-9-])','i').test(study)))return []
  if(!study.toLowerCase().includes(name.toLowerCase())||!(parsed.degreeLines??parsed.study).some(line=>line.trim().replace(/^The /i,'').toLowerCase()===school.toLowerCase()))return []
  return ['d'+i]
 })
 if(found.length===1){
  inputs[k+'program']=found[0]
  if(program(p)&&p[k+'program']!==found[0])issues.push('目录与成绩单课程不符')
 }else if(found.length>1)issues.push('匹配多个校区或项目，请按毕业届别核对')
}
function readReports(text){
 return String(text||'').split(/\r?\n/).map(v=>v.trim()).filter(Boolean).map(line=>{
  const r=readExam([line])
  if(!r||!Object.hasOwn(tests,r.method)||r.method==='ielts'&&!r.overall)return null
  return {...r,met:Object.values(r.scores).every(v=>+v>=tests[r.method][1])&&(r.method!=='ielts'||+r.overall>=7)}
 })
}
function examInputs(p,inputs,issues){
 if(!English(p)||!p.english)return
 if(p[k+'language']==='renewed'){
  const lines=p.english.split(/\s+·\s+(?=IELTS Academic|Academic IELTS|PTE Academic|OET|TOEFL iBT Australia)/i).join('\n')
  if(readReports(lines).every(Boolean))inputs[k+'reports']=lines
  else issues.push('多场考试资料不完整，须逐份核实')
  return
 }
 if(p[k+'language']!=='test')return
 const report=readExam([p.english])
 if(!report||!Object.hasOwn(tests,report.method)){
  if(/IELTS|OET|PTE|TOEFL/i.test(p.english))issues.push('英语摘录含多场、非适用考试或资料不完整，须按阶段核原件')
  return
 }
 const {method,date,scores}=report
 const suggested={test:method,taken:date,...Object.fromEntries(Object.entries(scores).map(([i,v])=>[method+i,v]))}
 if(report.overall&&method==='ielts')suggested.overall=report.overall
 if(Object.entries(suggested).some(([field,v])=>p[k+field]&&String(p[k+field])!==v)){issues.push('英语资料与已填考试不符，未合并');return}
 for(const [field,v] of Object.entries(suggested))inputs[k+field]=v
}
export function dietTimeline(p,work,education,parsed,monthLabel){
 const inputs={},issues=[]
 suggestEducation(p,parsed,education,inputs,issues)
 examInputs(p,inputs,issues)
 const external=[...parsed.study,...parsed.duties,...String(p.other||'').split(/\r?\n|\s+·\s+/)].filter(dietLine).map(v=>v.replace(marker,'')).join('\n')
 const text=needsDsr(p)?p[k+'lines']||external:''
 const plan=placements(text,p[k+'award'])
 if(needsDsr(p)&&external&&external.length<=8000)inputs[k+'lines']=external
 if(plan.rows.length){
  issues.push(...plan.issues)
  if(!plan.issues.length&&plan.total>0)inputs[k+'days']=String(plan.total)
  if(p[k+'days']&&+p[k+'days']!==plan.total)issues.push('实习汇总与申报不一致')
 }
 const rows=work.entries.map((j,i)=>({id:i+1,...j.dietitian}))
 const summary=allocate(rows,monthLabel,p[k+'award'])
 // Only evidence available at the DSR application can support return to practice.
 const cutoff=dayIndex(p[k+'applied'])
 if(needsDsr(p)&&cutoff!==null){
  const atApplication=allocate(rows.filter(v=>v.from!==null&&v.from<cutoff).map(v=>({...v,to:Math.min(v.to,cutoff-1)})),monthLabel,p[k+'award'])
  summary.restart=atApplication.restart
  summary.returned=atApplication.returned
 }
 const mr=mutual(p)?mutualMonths(p,rows,monthLabel,inputs,issues):null
 const latest=summary.timeline.at(-1)?.end
 if((needsDsr(p)||cdo(p)&&mcq(p)&&needExamHistory(p))&&latest){
  inputs[k+'last']=latest
  const prior=new Set()
  for(const [,date] of checkpoints(p)){
   const until=dayIndex(date)-1
   const match=summary.timeline.filter(t=>dayIndex(t.start)<=until).at(-1)
   if(match){
    const d=iso(Math.min(until,dayIndex(match.end)))
    if(d<latest)prior.add(d)
   }
  }
  if(prior.size)inputs[k+'priorDates']=[...prior].sort().join('\n')
  if(valid(p[k+'last'])&&p[k+'last']!==latest)issues.push('最近执业日与工作记录不同')
  if(summary.restart&&needsDsr(p)){
   if(p[k+'gap']==='no')issues.push('履历有超过三年空档，须核是否中断')
   if(p[k+'gap']==='yes'){
    inputs[k+'returnMonths']=String(summary.returned)
    if(p[k+'returnMonths']&&+p[k+'returnMonths']!==summary.returned)issues.push('复业月数与完整月汇总不同')
   }
  }
 }
 if(latest&&migration(p)&&p[k+'worked']==='no')issues.push('已核实毕业后工作与无工作声明冲突')
 if(summary.timeline.some(v=>v.region==='conflict'))issues.push('带薪工作地区冲突，须另核签证计分')
 return {inputs,issues,rows,plan,mr,...summary,...educationData(education)}
}
export function dietControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','Dietitians Australia · 近期执业与带薪年资分开')
 const add=(key,label,type={'':'待核',yes:'已核实',no:'否'})=>control(d,label,type,o[key],v=>change(o,key,v))
 const kind=add('daType','营养治疗任职方式',{'':'待核',employee:'受雇',self:'自雇'})
 const country=add('daCountry','互认 · 实际工作所在地',{'':'未核','ca':'加拿大','nz':'新西兰',other:'其他'})
 const registration=add('daRegistration','互认 · 本段注册依据',{'':'未核',full:'已核有效正式注册',temp:'已核加拿大临时注册',no:'无对应注册'})
 const supervised=add('daSupervised','新西兰 · 全段督导及证明已核（时间不同请拆分）')
 for(const f of [country,registration])f.parentElement.dataset.daField='both'
 supervised.parentElement.dataset.daField='nz'
 const self=add('daSelf','已核自雇证据及所需同行和客户证明')
 const equivalent=add('daEquivalent','已核 Nutritionist 在当地具有相应专业资格及营养治疗职责')
 const proof=add('daPractice','已核实本段营养治疗执业范围、职责、起止日及证明')
 function show(){
  self.parentElement.style.display=kind.value==='self'?'':'none'
  equivalent.parentElement.style.display=nutritionOnly.test(periods.body.value)&&!dietTitle.test(periods.body.value)?'':'none'
 }
 show()
 for(const field of [kind,country,registration,supervised,self,equivalent,...Object.values(periods),ongoing].filter(Boolean)){
  field.addEventListener(['number','textarea'].includes(field.type)?'input':'change',()=>{
   show();proof.value='';change(o,'daPractice','')
  })
 }
}
export function dietView(parent,r,{make,section}){
 const box=section(parent,'营养治疗 · 课程、实习与任职',true)
 const study=section(box,'课程与大纲线索',true)
 for(const v of r.subjects)make(study,'p','第 '+v.program+' 组 · '+v.name+' · '+(v.codes.join('、')||'待核')+' · '+v.credits+' / '+v.total+' 学分 · '+(v.percent===null?'待核':v.percent+'%'))
 make(study,'small','按已通过且学分可核的非实习课统计，跨类课程不相加，比例不是机构门槛。')
 if(r.plan.rows.length){
  make(box,'p','实习 · 无重叠合计 '+r.plan.total+' / 100 天')
  for(const g of r.plan.groups)make(box,'p',g.label+' · '+g.days+' 天')
  for(const v of r.plan.rows)make(box,'p','实习 '+v.id+' · '+(v.why.join('、')||v.from+' 至 '+v.to+' · '+v.label+' '+v.days+' 天'))
 }
 for(const v of r.rows)make(box,'p','经历 '+v.id+' · '+(v.hits.join('、')||'职责待核')+' · '+(v.why.join('、')||'已核执业'))
 make(box,'p','资格后执业任期 · '+r.days+' 个日历日 · '+r.full+' 个完整月')
 if(r.restart)make(box,'p','截至初审 · 最近一次超过三年的空档后 · '+r.restart+' 起 '+r.returned+' 个完整月')
 make(box,'small','按资格完成次日至申请前一天及最后完整月末的较早者，重叠任期只计一次。下方通用签证月数另核带薪、每周至少 20 小时和地区。')
 if(r.mr){
  const mr=section(box,'互认申请前 · '+r.mr.country+'完整月',true)
  make(mr,'p','执业 '+r.mr.total+' 个月'+(r.mr.country==='新西兰'?' · 督导 '+r.mr.supervised+' 个月':''))
  for(const t of r.mr.months)make(mr,'p',t.month+' · 经历 '+t.ids.join('、')+' · '+(t.conflict?'地区冲突':t.days+' / '+t.length+' 天'+(r.mr.country==='新西兰'?' · 督导 '+t.supervised+' 天':'')))
  make(mr,'small','按互认申请日前完整月保守汇总，零散日期另核。加拿大含已核实的临时注册期间。')
 }
 const log=section(box,'逐段核对执业日')
 for(const v of r.timeline)make(log,'p',v.start+' 至 '+v.end+' · 经历 '+v.sources.join('、')+' · '+v.days+' 天 · '+({au:'澳洲',off:'海外',pending:'带薪或工时待核',conflict:'地区冲突'})[v.region])
}
function mutualMonths(p,rows,monthLabel,inputs,issues){
 const code=nz(p)?'nz':'ca',country=nz(p)?'新西兰':'加拿大'
 const applied=dayIndex(p[k+'applied'])
 if(applied===null)return null
 const candidates=rows.filter(r=>r.from!==null&&r.from<applied)
 const validRows=candidates.filter(r=>r.country===code&&r.region==='off'&&(r.credential==='full'||code==='ca'&&r.credential==='temp'))
 const intervals=new Map()
 for(const row of validRows){
  const end=Math.min(applied-1,row.to)
  for(let m=monthNumber(iso(row.from));m<=monthNumber(iso(end));m++){
   const month=monthLabel(m),first=dayIndex(month+'-01'),last=dayIndex(monthLabel(m+1)+'-01')-1
   const entry=intervals.get(m)||{month,length:last-first+1,covered:new Set(),oversight:new Set(),ids:[],conflict:false}
   entry.ids.push(row.id)
   const a=Math.max(first,row.from),b=Math.min(end,last)
   if(candidates.some(v=>v.id!==row.id&&(v.region==='au'||v.country&&v.country!==code)&&v.from<=b&&v.to>=a))entry.conflict=true
   for(let n=a;n<=b;n++){
    entry.covered.add(n)
    if(row.supervised&&code==='nz')entry.oversight.add(n)
   }
   intervals.set(m,entry)
  }
 }
 const months=[...intervals].sort(([a],[b])=>a-b).map(([,v])=>({month:v.month,ids:v.ids,length:v.length,conflict:v.conflict,days:v.covered.size,supervised:v.oversight.size}))
 const total=months.filter(v=>!v.conflict&&v.days===v.length).length
 const supervised=months.filter(v=>!v.conflict&&v.supervised===v.length).length
 if(months.some(v=>v.conflict))issues.push('互认期间存在跨国任职冲突，相关月份暂不计入')
 if(candidates.some(r=>r.country===code&&!validRows.includes(r)))issues.push(country+'工作须核海外地区及适用注册证明')
 if(months.length){
  const values=code==='ca'?{canada:total}:p[k+'nzPath']==='practice'?{nzMonths:total,nzSupervised:supervised}:{}
  for(const [key,value] of Object.entries(values)){
   inputs[k+key]=String(value)
   if(p[k+key]!==undefined&&p[k+key]!==''&&+p[k+key]!==value)issues.push(country+'申报与完整月明细不同 · '+key)
  }
 }
 return {country,months,total,supervised}
}
