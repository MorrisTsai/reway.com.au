import {iso,boundary,shiftMonth,calendarCredit} from './calendar-credit.js'
import {dayIndex} from './acs-days.js'

export const teaching={
 '241213':['primary-teacher','小学',5,12,'primary education','primary pedagogy','小学教育','小學教育'],
 '241311':['middle-teacher','中间学段',10,15,'middle school education','middle years pedagogy','中间学段教育'],
 '241411':['secondary-teacher','中学',13,18,'secondary education','secondary pedagogy','中学教育','中學教育'],
 '241511':['special-needs-teacher','特殊需要教育',null,null,'special needs education','learning difficulties','特殊需要教育'],
 '241512':['teacher-hearing-impaired','听障教育',null,null,'deaf education','education of the deaf','hearing impairment education','听障教育','聽障教育'],
 '241513':['teacher-sight-impaired','视障教育',null,null,'vision impairment education','education of the blind','braille instruction','视障教育','視障教育'],
 '241599':['special-education-teachers','其他未分类特殊教育',null,null,'special education pedagogy','特殊教育教学法']
}
export const teacherRoot='https://www.aitsl.edu.au/teacher-migration-services/skills-assessments/'
const media='https://library.aitsl.edu.au/media-library/docs/default-source/teacher-migration-services/'
export const teacherGuide=media+'skills-assessments/tmss-application-guide.pdf'
export const checklist=code=>media+'occupation-checklists/tmss-'+teaching[code][0]+'-checklist.pdf'
const sensory=c=>c==='241512'||c==='241513'
const country={au:'澳洲',nz:'新西兰',ca:'加拿大',us:'美国',uk:'英国',ie:'爱尔兰共和国'}
const valid=d=>dayIndex(d)!==null
const present=v=>v!=null&&String(v).trim()!==''
export function teacherFields(code,{field,choose,yes,min,is,notes,links}){
 const [,subject,lo,hi]=teaching[code]
 const spec=code.startsWith('2415')
 links.push(checklist(code),teacherGuide,...['supervised-teaching-practice','english-language-proficiency','australian-teacher-registration'].map(s=>teacherRoot+'application-process/'+s),teacherRoot+'after-the-assessment/skilled-employment-statement')
 notes.push('只核对已获授的正规高教学历。单项不足一年全日制等值、未完成课程或专业发展培训不能计入。实习须属初始教师教育（ITE）必修、在学校向学生授课，有合资格教师及院校督导和正式考核。任职、同学试教及教师注册证明不能抵实习。')
 yes('degree','初始教师教育达到 AQF 7 或以上，其他计入年限的高教课程达到 AQF 6 或以上')
 yes('complete','各项资格已授予且各自至少一年全日制等值，转学分已核对')
 yes('statement','授予学位的大学正式抬头、签署及日期，列明实习时长、学生年龄与学校类别')
 yes('supervised','逐段确认必修、督导与考核，不重叠且没有混入工作或模拟教学')
 yes('age',spec?'已核实学校场所、实际学生与适用特殊教育方向':'实习符合'+subject+'学校及 '+lo+'–'+hi+' 岁范围，无须涵盖每个年龄')
 field('placements','实习证明原文（选填，逐段一行）。例如 STP 1: Primary School, ages 6–10, 25 days。填写后优先于学历摘录。可在每行附起止日 YYYY-MM-DD 至 YYYY-MM-DD。',{multiline:true,branchOnly:true})
 if(code==='241311'){
  choose('setting','10–15 岁教学实践场所',{school:'独立中间学段学校',split:'分开在小学高年级及初中实习'})
  min('primary','10–12 岁小学高年级实习',10,'天',is('setting','split'))
  min('lower','13–15 岁初中实习',10,'天',is('setting','split'))
 }
 if(spec){
  choose('format',subject+'资格安排',{inside:'属于初始教师教育的一部分',separate:'独立特殊教育资格'})
  min('level',subject+'正式授予的资格 AQF 等级',7,'级',null,10)
  yes('subject','已逐科确认至少一年全日制等值的'+subject+'专门学习')
  yes('inside','ITE 实习在'+subject+'相应环境和学生中完成',is('format','inside'))
  if(sensory(code)){
   min('additional','独立特殊教育资格内针对'+subject+'学生的受督导实习',30,'天',is('format','separate'))
   yes('additionalProof','额外实习有独立课程证明，未重复使用 ITE 实习',is('format','separate'))
  }
  if(code==='241599')yes('nec','专门方向无法归入特殊需要、听障或视障教师类别，已有依据')
 }
 choose('registration','澳洲教师注册（非必需）',{none:'无',full:'正式',provisional:'临时'})
 yes('regProof','已准备注册编号、状态及附带条件的官方证明，无需在此输入编号',is('registration','full','provisional'))
 const academic=p=>p.teachEnglish==='ielts',study=p=>p.teachEnglish==='study'
 choose('mode','Academic IELTS 考试形式',{centre:'考点纸笔或机考',osr:'考点考试含 One Skill Retake',pending:'线上、Indicator、非学术类或其他考试不适用'},academic)
 field('exam','Academic IELTS 考试日',{date:true},academic)
 field('submission','技能评估申请日',{date:true},academic)
 choose('awards','用于英语学习途径的学历数量',{1:'一项',2:'两项',3:'三项',4:'四项',5:'五项',6:'六项'},study)
 for(let i=1;i<=6;i++){
  const when=p=>study(p)&&+p.gate_AITSL_awards>=i
  const prefix='英语学习 · 第 '+i+' 项 · '
  choose('country'+i,prefix+'实际完成地',{...country,other:'其他地区或待确认'},when)
  choose('type'+i,prefix+'已获授资格',{ite:'含认可 ITE 和学校实习',doctor:'博士',award:'其他高等教育'},when)
  min('level'+i,prefix+'AQF 等级',7,'级',when,10)
  min('duration'+i,prefix+'去重并扣除不适用转学分后的等值月数',12,'个月',when,180,0.5)
 }
 yes('credit','各段学习及 ITE 实习均在所选国家完成，官方成绩单及学分抵免记录可核实',study)
 notes.push('英语学习路径需四整年、各项 AQF 7 或以上，含认可 ITE 和实习；博士最多按 24 个月试算。澳洲教师注册可供审查，不自动免除条件。')
 choose('ses','另申请 Skilled Employment Statement（SES）',{no:'本次不申请',yes:'申请，另核有效评估结果及工作证明'})
 const ses=is('ses','yes')
 yes('suitable','已有 AITSL 适合提名职业的正面评估结果，已备妥结果信副本、护照及案件编号',ses)
 for(const [k,l] of [['from','结果签发日'],['until','结果信列明的到期日'],['request','拟申请工作说明日期']])field(k,'SES · '+l,{date:true},ses)
 notes.push('工作核对从满足全部学历条件之后开始，限近十年注册学校的同组相关带薪教学，每周至少 20 小时。在职经历截至雇主信日期。澳洲一年和海外三年为工作积分参考，不是取得教师评估的前置条件。')
}
export function teacherChecks(code,p,get,issues,details){
 if(+p.ite>+p.higher&&present(p.higher))issues.push('初始教师教育时长不能超过高等教育总时长')
 if(code.startsWith('2415')&&present(p.special)){
  if(get('format')==='inside'&&present(p.ite)&&+p.special>+p.ite)issues.push('内含特殊教育月数不能超过 ITE 月数')
  if(get('format')==='separate'&&present(p.higher)&&+p.special + +p.ite>+p.higher)issues.push('独立特殊教育及 ITE 月数之和超过高教总月数，请核实重叠')
 }
 if(code==='241311'&&get('setting')==='split'&&[p.practice,get('primary'),get('lower')].every(present)&&+get('primary')+ +get('lower')!==+p.practice)issues.push('分学段实习天数之和应与申报的合资格总天数一致')
 if(p.teachEnglish==='ielts'){
  const exam=get('exam'),date=get('submission')
  if(valid(exam)&&valid(date)){
   let third=(+exam.slice(0,4)+3)+exam.slice(4)
   if(!valid(third))third=third.slice(0,8)+'28'
   if(date<exam)issues.push('申请早于考试')
   else if(date>third)issues.push('IELTS 已超过三年')
   else if(date===third)issues.push('正好三年，需核对申请及成绩的实际时间')
  }
 }
 if(p.teachEnglish==='study'){
  let total=0,doctor=0,ite=false
  for(let i=1;i<=Math.min(+get('awards'),6);i++){
   const months=+get('duration'+i),type=get('type'+i)
   const validAward=Object.hasOwn(country,get('country'+i))&&+get('level'+i)>=7&&+get('level'+i)<=10&&months>=12&&months<=180&&['ite','doctor','award'].includes(type)
   const used=!validAward?0:type==='doctor'?Math.min(months,24-doctor):months
   if(type==='doctor')doctor+=used
   if(type==='ite'&&used)ite=true
   total+=used
   details.push('英语学习第 '+i+' 项 · '+(country[get('country'+i)]||'非指定或未核')+' · 计入 '+used+' 个月')
   if(!validAward)issues.push('英语学习第 '+i+' 项的地区、层级、时长或资格待核，暂不计入')
  }
  if(!ite)issues.push('英语学习途径缺指定国家内的认可 ITE 及实习')
  if(total<48)issues.push('英语合资格学习尚差 '+(48-total)+' 个月')
  if(present(p.higher)&&total>+p.higher)issues.push('英语学习月数超过所报高教总时长')
  details.push('英语学习合计 '+total+' / 48 个月 · 其中博士 '+doctor+' 个月')
 }
 if(get('ses')==='yes'){
  if(get('timing')==='yes'&&[['issued','from'],['expiry','until']].some(([x,y])=>valid(get(x))&&valid(get(y))&&get(x)!==get(y)))issues.push('SES 与邀请栏的评估结果日期不一致，请分别核对原信与续期')
  const [a,b,d]=['from','until','request'].map(get)
  if(d&&valid(d))details.push('SES · 试算以申请日前一天为上限，同日任教须另核雇主信及递交时点')
  if([a,b,d].every(valid)){
   if(a>b||d<a||d>b)issues.push('SES 申请日不在所填评估结果有效期内')
   else if(d===b)issues.push('到期当天请核对 SES 递交时间')
  }
 }
 if(get('timing')==='yes'&&!get('expiry'))issues.push('请按 AITSL 结果信填写截止日，不默认固定有效期')
}

const stpTerm=/\bSTP\b|supervised (?:teaching practice|practicum|school placement)|受督导教学实习|受督導教學實習|受督导实习|受督導實習/i
const specialSettings={
 '241511':/special needs|learning difficulties|特殊需要|特殊需求/i,
 '241512':/\bdeaf\b|hearing impair|hard of hearing|听障|聽障/i,
 '241513':/\bblind\b|vision impair|visual(?:ly)? impair|sight impair|视障|視障/i,
 '241599':/special education|特殊教育/i
}
export function hasTeachingPractice(s){return stpTerm.test(s)&&/\d+\s*(?:days?\b|天)/i.test(s)}
export function placements(text,code,format,setting){
 const spec=code.startsWith('2415')
 const rows=[],seen=new Map()
 const lines=text.normalize('NFKC').split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
 for(const [i,line] of lines.entries()){
  if(!stpTerm.test(line))continue
  const row={line:i+1,days:0,reason:'',kind:'',ages:'',text:line}
  rows.push(row)
  const reject=reason=>row.reason=reason
  const id=line.match(/\b(?:STP|placement)\s*(?:#|no\.?|id)?\s*([a-z]?\d{1,6})\s*[:：|,-]/i)
  const key=id?'id'+id[1].toLowerCase():line.toLowerCase().replace(/[^\p{L}\d]/gu,'')
  const prior=seen.get(key)
  if(prior){
   if(prior.text===line){reject('重复的实习记录');continue}
   prior.reason=reject('同编号实习记录不一致，需核对');continue
  }else seen.set(key,row)
  const days=[...line.matchAll(/(?<![\d.\-])(\d{1,3})\s*(?:school |teaching )?(?:days?\b|天)/gi)]
  if(/\d\s*(?:-|–|—|to|至|~|or|或|\/|\.)\s*\d+\s*(?:school |teaching )?(?:days?\b|天)/i.test(line)||days.length!==1||+days[0][1]===0){reject('缺少明确天数或存在多个天数');continue}
  row.days=+days[0][1]
  if(/\b(?:not|no|planned|expected|pending|estimated|minimum|required|incomplete|total|peer|simulated|employment)\b|at least|计划|計畫|最少|至少|合计|合計|总计|總計|未完成|模拟|模擬|工作经验/i.test(line)){reject('非明确已完成的独立实习段');continue}
  // Never infer completed teaching days from the span on a statement.
  const stamps=[...line.matchAll(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/g)]
  if(stamps.length>=2){
   const [a,b]=stamps.map(m=>dayIndex([m[1],m[2].padStart(2,'0'),m[3].padStart(2,'0')].join('-')))
   if(stamps.length>2||a===null||b===null||a>b){reject('实习起止日无效或日期过多，须拆分核对');continue}
   if(row.days>b-a+1){reject('申报天数超过实习日期跨度');continue}
   row.from=iso(a);row.to=iso(b)
  }
  const ageList=[...line.matchAll(/(?:ages?d?\s*[:：]?\s*|年龄\s*[:：]?\s*|年齡\s*[:：]?\s*)(\d{1,2})(?:\s*(?:-|–|—|to|至)\s*(\d{1,2}))?(?!\d)/gi)]
  const age=ageList[0]||line.match(/(\d{1,2})\s*(?:-|–|—|至)\s*(\d{1,2})\s*(?:岁|歲|years? old)/i)
  if(!age||ageList.length>1||/^\s*(?:years?\s*|岁\s*|歲\s*)?(?:[+~–—-]|\.\d|to\b|至|and\b|or\b|[,、/]\s*\d+\s*(?:years?|岁|歲|[-–—]))/i.test(line.slice(age.index+age[0].length))){reject('年龄范围待核');continue}
  const low=+age[1],high=+(age[2]||age[1])
  row.ages=low+'–'+high
  if(low<1||high<low||high>99){reject('年龄范围无效');continue}
  const primary=/primary school|小学|小學/i.test(line),secondary=/secondary school|high school|中学|中學|初中/i.test(line)
  const middle=/middle school|中间学段学校|中間學段學校/i.test(line)
  const count=[primary,secondary,middle].filter(Boolean).length
  const extra=/separate (?:special|qualification)|additional (?:special|qualification)|独立特教|獨立特教/i.test(line)
  const within=(a,b)=>low>=a&&high<=b
  if(count>1){reject('同一段有多个学段，请拆开核实');continue}
  if(extra){
   if(spec&&sensory(code)&&format==='separate'&&specialSettings[code].test(line)&&/school|学校|學校|小学|小學|中学|中學/i.test(line))row.kind='additional'
   else reject('独立资格实习与本分支不符或待核')
  }else if(spec){
   if(!/school|学校|學校|小学|小學|中学|中學/i.test(line))reject('学校场所待核')
   else if(!format)reject('请先选择特殊教育资格安排')
   else if(format==='inside'&&!specialSettings[code].test(line))reject('未确认对应特殊教育场所或学生')
   else row.kind='practice'
  }else if(code==='241311'){
   if(setting==='school'&&middle&&within(10,15))row.kind='practice'
   else if(setting==='split'&&primary&&within(10,12))row.kind='primary'
   else if(setting==='split'&&secondary&&within(13,15))row.kind='lower'
   else reject('核实中间学段模式、学校及对应年龄')
  }else if(code==='241213'&&primary&&within(5,12)||code==='241411'&&secondary&&within(13,18))row.kind='practice'
  else reject('学校或年龄与本提名不符，混合年龄须拆段')

 }
 const dated=rows.filter(r=>r.from&&!r.reason).sort((a,b)=>a.from.localeCompare(b.from))
 let longest
 for(const row of dated){
  if(longest&&row.from<=longest.to){
   row.reason=longest.reason='实习日期范围重叠，请按实际授课日拆分核实'
  }
  if(!longest||row.to>longest.to)longest=row
 }
 const sum=kind=>rows.reduce((n,r)=>n+(!r.reason&&r.kind===kind?r.days:0),0)
 const primary=sum('primary'),lower=sum('lower'),additional=sum('additional')
 return {rows,primary,lower,additional,practice:sum('practice')+primary+lower}
}
function teachingRange(j,award,config,asMonth,reasons){
 const {sesRequest:request,sesCompleted:completed,sesLast:last}=config
 if(award===null||last==null)return null
 if(completed&&!valid(completed)){reasons.push('资格完成日无效');return null}
 if(request&&!valid(request)){reasons.push('SES 申请日期无效');return null}
 const exact=!!(j.startDay||!j.current&&j.endDay)
 const start=asMonth(j.start),end=asMonth(j.end)
 const a=exact?dayIndex(j.startDay):start===null?null:boundary(start)
 const b=j.current?dayIndex(j.letterDate):exact?dayIndex(j.endDay):end===null?null:boundary(end+1)-1
 if(a===null||b===null||b<a){reasons.push('须核实完整起止日及雇主信日期');return null}
 const anchor=valid(request)?dayIndex(request):boundary(last+1)
 const eligible=valid(completed)?dayIndex(completed)+1:boundary(award+1)
 let from=Math.max(a,eligible,shiftMonth(anchor,-120))
 let to=Math.min(b,anchor-1,boundary(last+1)-1)
 if(!exact){
  const left=new Date(from*86400000),right=new Date((to+1)*86400000)
  if(left.getUTCDate()!==1)from=Date.UTC(left.getUTCFullYear(),left.getUTCMonth()+1,1)/86400000
  to-=right.getUTCDate()-1
 }
 if(from>to){reasons.push('资格完成后、近十年与雇主信范围内没有可计期间');return null}
 return {from,to,exact}
}
export function teachingJob(j,code,award,last,asMonth,config){
 const request=config.sesRequest
 const reasons=[]
 const match=String(j.teachingCode||'')
 if(award===null||j.qualifiedDate!=='yes')reasons.push('需确认满足全部学历条件的完成日期')
 if(!Object.hasOwn(teaching,match)||match.slice(0,4)!==code.slice(0,4))reasons.push('任教岗位未确认或不属同一 ANZSCO 单元组')
 if(j.registeredSchool!=='yes')reasons.push('待核注册学校及任教年龄')
 if(j.employerLetter!=='yes')reasons.push('待核正式雇主证明及签署日期')
 if(!['au','off'].includes(j.region))reasons.push('待核地区')
 if(j.proof==='no')reasons.push('工作证明不足')
 let until=last
 if(j.current){
  if(!valid(j.letterDate))reasons.push('在职须填写雇主信签发日')
  else{
   if(valid(request)&&j.letterDate>request)reasons.push('雇主信晚于 SES 申请日')
   const day=dayIndex(j.letterDate)
   const complete=new Date((day+1)*86400000).getUTCDate()===1
   until=Math.min(last,asMonth(j.letterDate.slice(0,7))-(complete?0:1))
  }
 }
 const range=teachingRange(j,award,config,asMonth,reasons)
 return {reasons,range,from:Math.max(last-119,award===null?0:award+1),until,code:match}
}
export function teacherAnalysis(code,p,study,work,config){
 const get=k=>p['gate_AITSL_'+k]
 const stp=placements(get('placements')?.trim()||study,code,get('format'),get('setting'))
 const counts={au:0,off:0,unknown:0},regions=new Map(),intervals=[]
 for(const [i,j] of work.entries.entries()){
  if(!j.verified||!j.teaching?.range)continue
  const {from,to,exact}=j.teaching.range
  intervals.push({index:i+1,code:j.teaching.code,region:j.region,from:iso(from),to:iso(to),days:to-from+1,exact})
  for(let day=from;day<=to;day++){
   const v=regions.get(day)||{region:j.region,jobs:[]}
   if(v.region!==j.region)v.region='unknown'
   v.jobs.push(i+1)
   regions.set(day,v)
  }
 }
 const days=[...regions.keys()].sort((a,b)=>a-b)
 const monthly=new Map(),buckets={au:[],off:[],unknown:[]}
 for(const d of days){
  const {region,jobs}=regions.get(d),month=iso(d).slice(0,7)
  buckets[region].push(d)
  const v=monthly.get(month)||{month,au:0,off:0,unknown:0,overlap:0,sources:[]}
  v[region]++
  if(jobs.length>1)v.overlap++
  for(const i of jobs)if(!v.sources.includes(i))v.sources.push(i)
  monthly.set(month,v)
 }
 const service={}
 for(const [key,list] of Object.entries(buckets)){
  service[key]={days:list.length,...calendarCredit(list,-Infinity,120,key==='off'?36:12)}
  counts[key]=service[key].total
 }
 const anchor=valid(config.sesRequest)?dayIndex(config.sesRequest):boundary(config.sesLast+1)
 const usable=days.filter(d=>regions.get(d).region!=='unknown')
 const credit=n=>calendarCredit(usable,shiftMonth(anchor,-n),n).total
 const total=credit(120),recent=Math.min(total,credit(60)),currency=Math.min(recent,credit(36))
 const months=[...monthly.values()]
 return {stp,counts,months,intervals,service,total,recent,currency,cutoff:iso(Math.min(anchor,boundary(config.sesLast+1))-1)}
}
export function teacherInputs(r,p){
 const fields={},stp=r.teacher.stp
 const get=k=>p['gate_AITSL_'+k]
 if(get('supervised')==='yes'&&get('statement')==='yes'&&get('age')==='yes'){
  if(stp.practice)fields.practice=stp.practice
  if(get('setting')==='split'){
   if(stp.primary)fields.gate_AITSL_primary=stp.primary
   if(stp.lower)fields.gate_AITSL_lower=stp.lower
  }
  if(stp.additional&&get('additionalProof')==='yes')fields.gate_AITSL_additional=stp.additional
 }
 return fields
}
