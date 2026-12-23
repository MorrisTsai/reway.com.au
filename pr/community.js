import {iso,boundary,shiftMonth,calendarCredit} from './calendar-credit.js'
import {dayIndex} from './acs-days.js'
export const community={
 '411711':['社区服务','向个人、团体、家庭或社区直接提供专业服务','社区服务与人类服务',/community development|community services|社区发展|社區發展|社区服务|社區服務/i],
 '272613':['福利服务','向个人、团体、家庭或社区直接提供专业服务','社区服务与人类服务',/human services|welfare services|social welfare|社会福利|社會福利/i],
 '411712':['残障服务','在残障服务机构直接服务残障人士','残障服务',/disabilit(?:y|ies)|残障|身心障礙|殘障/i],
 '411713':['家庭支持','在家庭支持服务中直接服务儿童与家庭','家庭服务或儿童与家庭',/family support|family services|children and families|child protection|家庭支持|家庭服务|家庭服務|兒童保護|儿童保护/i],
 '411715':['住宿照护','在住宿照护环境中直接服务住户','住宿照护、健康福祉、残障服务或青年工作',/residential care|health and well.?being|disability services|youth work|住宿照护|住宿照護|青年工作|残障服务/i],
 '411716':['青年工作','在青年服务环境中直接服务年轻人','青年工作',/youth work|youth services|young people|青年工作|青少年服务|青少年服務/i],
 '134214':['福利中心管理','高级管理层监督福利服务或项目','福利、社会工作、社会政策、社区或人类服务及服务管理',/social work|welfare|community services|human services|social policy|社会工作|社會工作|福利|社会政策|社會政策/i]
}
const manager='134214',youth='411716',welfare='272613'
const general=c=>[welfare,'411711'].includes(c)
const valid=d=>dayIndex(d)!==null
function shift(d,m){
 const end=new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7)+m,0))
 end.setUTCDate(Math.min(end.getUTCDate(),+d.slice(8)))
 return end.toISOString().slice(0,10)
}
const tests={
 ielts:['IELTS Academic / General',9,[7,7,7,7],[7,7,7,7]],
 pte:['PTE Academic',90,[58,76,59,69],[65,65,65,65]],
 c1:['C1 Advanced',210,[175,194,179,193],[185,185,185,185]],
 toefl:['TOEFL iBT',30,[22,24,22,26],[24,23,24,27]],
 celpip:['CELPIP General',12,[9,8,8,10]],
 lc:['LANGUAGECERT Academic',100,[67,82,71,78]],
 met:['MET',80,[61,59,63,74]]
}
const bands=['听力','口语','阅读','写作']
const combined=k=>k==='ielts'||k==='met'
export function communityFields(c,{choose,field,min,yes,is,notes,link}){
 const [,service,topic]=community[c]
 link('www.communitywork.org.au/skills-assessment/skills-assessment-faqs')
 field('submission','CWA 拟申请日',{date:true})
 field('award','适用学历正式取得日',{date:true})
 notes.push('每周 30 小时计全职。仅计取得学历后、有薪、技能层级适当的经历。'+service+'。有实际起止日时按日折算，只有年月时取完整月，同日重叠取一份。')
 if(c!==manager){
  yes('scope','课程长度充分，社区及人类服务核心内容已核对，适用专业方向为'+topic+'（非专门方向另计）')
  choose('grad','课程层级及衔接',{other:'普通文凭或完整学位',grad:'Graduate Certificate 或 Graduate Diploma'})
  yes('prior','有相关的前置本科或其他相关资格',is('grad','grad'))
  min('rpl','以既往学习认可 RPL 获得的学分比例（无填 0）',0,'%',null,100,0.01)
  yes('approval','有院校核准依据，获认可的工作或学习适用，VET 另备 USI 记录',p=>+p.gate_Community_rpl>0)
  yes('campus','课程和就读校区在整个就读期间均获 CWA 正式或临时认证',p=>p.cwaType==='approved')
  if(general(c)||c===youth)yes('equivalent','原属国专业机构认证且获 CWA 认可为同等课程'+(c===youth?'，含符合条件的 YWA 课程':''),p=>p.cwaType==='recognised')
  yes('placement','可证明已完成适用课程的实习要求',p=>['approved','recognised'].includes(p.cwaType))
  if(c===youth)min('youth','青年工作场域有证明的实习',400,'小时',p=>p.cwaType==='recognised')
  min('current','目前同一相关岗位的全职等值月数',3,'个月',p=>p.cwaNow==='current')
  min('recent','近十八个月的相关工作月数（保守按全职等值）',6,'个月',p=>p.cwaNow==='recent',18)
  if(c===welfare)notes.push('专页最低等级标为 AQF 7，认证课程示例中另列 Diploma。认证文凭须由机构确认。')
  if(c==='411712')notes.push('按就业条款核对残障服务，词汇表出现青年工作字样，场域有疑义时向机构确认。')
 }else{
  choose('focus','本科或以上的专业方向',{related:topic,pending:'专业关联较弱，须凭行业经验证明并由机构个案判断'})
  yes('role','独立福利服务的高级负责人，向治理机构负责，核实项目、标准、预算资源、人事与对外协调权限')
 }
 choose('language','英语证明',{test:'语言考试',study:'英语授课及考核',outcome:'此前 CWA 普通技术移民合格评估'})
 const exam=is('language','test'),study=is('language','study')
 choose('country','英语授课及考核所在国',{au:'澳洲',ca:'加拿大',ie:'爱尔兰共和国',nz:'新西兰',uk:'英国',us:'美国'},study)
 choose('study','英语学习经历',{degree:'本科、硕士或博士毕业',school:'完整中学教育及中学后文凭或以上'},study)
 yes('proof','已有授课、考核及毕业证明',study)
 field('expiryGsm','原 CWA 评估到期日',{date:true},is('language','outcome'))
 yes('gsm','可提供 CWA 普通技术移民合格评估原件',is('language','outcome'))
 choose('exam','语言考试类型',Object.fromEntries(Object.entries(tests).map(([k,[v]])=>[k,v])),exam)
 yes('centre','成绩可核验，已排除不接受的在线或居家考试',exam)
 const can=p=>exam(p)&&combined(p.gate_Community_exam)
 choose('combine','成绩来源',{single:'单次',multi:'同一考试多次或单项重考，按各单项实际日期'},can)
 const multi=p=>can(p)&&p.gate_Community_combine==='multi'
 field('testDate','考试日期',{date:true},p=>exam(p)&&!multi(p))
 bands.forEach((b,i)=>{
  field('date'+i,b+'成绩日期',{date:true},multi)
  min('score'+i,b+'成绩',0,'分',exam,210,0.5)
 })
 notes.push('英语成绩按 2025 年 8 月 7 日分界，单项按实际考试日核对。仅 IELTS 与 MET 可合并。工作经历不能作为现行英语证明。')
}
export function communityChecks(c,p,g,issues,details){
 const date=g('submission'),award=g('award')
 if(valid(date)&&valid(award)){
  if(award>date)issues.push('学历取得日晚于申请日')
  if(c!==manager&&p.cwaNow==='study'&&shift(award,48)<=date)issues.push('学历已满四年，须改核近期工作')
 }
 if(c!==manager&&+g('rpl')>40)issues.push('RPL 超过 40%')
 if(c===manager){
  if(+p.welfareRole>+p.welfareTotal||+p.welfareTwo>+p.welfareRole)issues.push('管理年资不得超过所属期间的总月数')
  if(+p.welfareRole>60||+p.welfareTwo>24)issues.push('管理月数超出回溯期')
 }else{
  if(p.cwaType==='recognised'&&general(c)&&p.degree!=='Bachelor')issues.push('同等认证课程须达到 AQF 7')
  if(+p.cwaWork>48)issues.push('近四年不能超过 48 个月')
 }
 if(g('language')==='outcome'&&valid(date)&&valid(g('expiryGsm'))&&shift(g('expiryGsm'),6)<date)issues.push('原评估已过期超过六个月')
 const k=g('exam')
 if(g('language')!=='test'||!Object.hasOwn(tests,k))return
 const [label,max,now,old]=tests[k],dates=[]
 bands.forEach((b,i)=>{
  const d=combined(k)&&g('combine')==='multi'?g('date'+i):g('testDate')
  if(!valid(d))return
  dates.push(d)
  if(valid(date)&&(d>date||shift(d,36)<date))issues.push(b+'成绩不在申请前三年内')
  const threshold=d<'2025-08-07'?old:now
  if(!threshold){issues.push(label+' 在该日期不适用');return}
  const v=g('score'+i)
  details.push(label+' · '+b+'最低 '+threshold[i])
  if(v==null||v==='')return
  if(+v>max||!Number.isInteger(+v*(k==='ielts'?2:1)))issues.push(b+'成绩范围或步长错误')
  else if(+v<threshold[i])issues.push(b+'低于 '+threshold[i]+' 分')
 })
 dates.sort()
 if(dates.length&&shift(dates[0],12)<dates.at(-1))issues.push('合并成绩跨度超过十二个月')
}

function cwaWindow(config){
 const end=boundary(config.cwaLast+1)
 const anchor=dayIndex(config.cwaDate)??end
 return {anchor,until:Math.min(anchor,end),first:shiftMonth(anchor,-48),lastFive:shiftMonth(anchor,-60),lastTwo:shiftMonth(anchor,-24),recent:shiftMonth(anchor,-18)}
}
export function communityRange(c,j,config,asMonth,reasons){
 const award=dayIndex(config.cwaAward)
 if(award===null){reasons.push('缺适用学历取得日');return null}
 const {first,until}=cwaWindow(config)
 const exact=!!(j.startDay||!j.current&&j.endDay)
 const m=asMonth(j.start),n=asMonth(j.end)
 const a=exact?dayIndex(j.startDay):m===null?null:boundary(m)
 const b=j.current?until-1:exact?dayIndex(j.endDay):n===null?null:boundary(n+1)-1
 if(a===null||b===null||b<a){reasons.push('须核实工作起止日');return null}
 let from=Math.max(a,award+1,c===manager?a:first),to=Math.min(b,until-1)
 if(!exact){
  const left=new Date(from*86400000)
  if(left.getUTCDate()!==1)from=Date.UTC(left.getUTCFullYear(),left.getUTCMonth()+1,1)/86400000
  to-=new Date((to+1)*86400000).getUTCDate()-1
 }
 if(from>to){reasons.push('取得学历后及适用回溯期内没有可计工作');return null}
 return {from,to,exact}
}
export function communityJob(c,j){
 const reasons=[]
 if(youthPlacementLine(j.body||'')||/\b(?:unpaid|student placement|fieldwork placement|volunteer work|course practicum)\b|无薪|無薪|课程实习|課程實習/i.test(j.body||''))reasons.push('实习、无薪或志愿服务须与有薪工作分开')
 if(!['letter','stat'].includes(j.cwaDoc))reasons.push('缺可核实的服务及岗位证明')
 if(j.cwaLevel!=='yes')reasons.push('待核工作层级，证书级支持岗不适用')
 if(c===manager?!['senior','manager'].includes(j.cwaRole):j.cwaRole!=='direct')reasons.push('待核实服务对象与工作场景')
 return reasons
}
const core=[
 ['社会学及社会结构',/sociolog|social structures|社会学|社會學/i],
 ['政策及发展',/social policy|human development|社会政策|社會政策|人类发展|人類發展/i],
 ['福利体系',/welfare (?:systems|services)|福利体系|福利服务|福利服務/i],
 ['个人、家庭、团体或社区实务',/group work|community work|case management|family practice|个案管理|個案管理|社区工作|社區工作/i],
 ['沟通及辅导',/counsell?ing|interpersonal skills|communication skills|沟通技巧|溝通技巧|心理辅导|心理輔導/i]
]
export const youthPlacementLine=text=>/(?:youth (?:work|services?)|青年工作|青少年服务|青少年服務)/i.test(text)&&/(?:placement|practicum|fieldwork|实习|實習)/i.test(text)
export function youthPlacements(lines,award){
 const rows=[]
 let file=0
 for(const text of lines){
  if(/文件分隔/.test(text)){file++;continue}
  if(!youthPlacementLine(text))continue
  const matches=[...text.matchAll(/(?<![\d.,~–—-])\b([1-9]\d{0,3})\s*(?:hours?\b|hrs?\b|小时|小時)/gi)]
  const dates=text.match(/\d{4}-\d\d-\d\d/g)||[]
  const id=text.match(/(?:placement|practicum|fieldwork|实习|實習)\s*#?(\d+)(?!\d)\s*[:：]/i)?.[1]||''
  const hours=matches.length===1&&!/\d\s*(?:-|~|至|–|—|to)\s*$/i.test(text.slice(0,matches[0].index))?+matches[0][1]:0
  const reason= !hours||/(?:\bno\b|never|less than|at most|up to|approximately|in progress|insufficient|didn.t|hasn.t|wasn.t|不足|没有|沒有|尚未|约|約|不超过|不超過|不满|不滿|预计|預計|每月|每年|annually|per month|per day|每[日天])/i.test(text)||!/(?:\bcompleted\b|已完成)/i.test(text)||/not\b|incomplete|plan|require|minimum|weekly|per week|\/week|target|pending|unpaid work experience|paid employment|\d\s*(?:[-~–—至]|to)\s*\d+\s*(?:hours?|hrs?|小时|小時)|未|计划|計劃|每周|每週|要求|至少/i.test(text)?'请核对已完成的实习总时数':
   dates.length&& (dates.length!==2||!dates.every(valid)||dates[1]<dates[0]||dates[1]>award)?'请核对实习起止日及所属学历':''
  rows.push({text,id,hours,dates,reason,file})
 }
 if(rows.length>1)for(const row of rows){
  if(!row.id||!row.dates.length||rows.some(other=>other!==row&&(other.file!==row.file||other.id===row.id||other.dates[0]<=row.dates[1]&&other.dates[1]>=row.dates[0])))row.reason='多段实习须核对所属课程、编号及重叠日期'
 }
 return {rows,hours:rows.some(r=>r.reason)?null:rows.reduce((n,r)=>n+r.hours,0)}
}
export function communityTimeline(c,p,work,education,monthLabel,asMonth,exact,config,study){
 const date=p.gate_Community_submission,award=p.gate_Community_award
 const ready=valid(date)&&valid(award)&&award<=date
 const management=c===manager
 const timeline=[]
 const window=cwaWindow(config)
 const courses=[]
 for(const r of education.rows){
  const text=r.title+' '+(r.usedOutline?r.outline.content:'')
  const topics=[...core,[community[c][0],community[c][3]]].filter(([,re])=>re.test(text)).map(([label])=>label)
  if(topics.length)courses.push({program:r.program,code:r.code,title:r.title,topics,status:r.status,credit:r.credit,grade:r.grade,outline:r.usedOutline,candidate:r.credit>0&&r.status==='passed'&&!['conflict','no'].includes(r.related)})
 }
 const dates=new Map()
 const rows=work.entries.map((j,i)=>{
  const range=j.serviceRange,index=i+1,fraction=Math.min(1,+j.hours/30)
  const row={index,start:j.startDay||j.start,end:j.current?iso(window.until-1):j.endDay||j.end,verified:j.verified,role:j.cwaRole,doc:j.cwaDoc,level:j.cwaLevel,hours:j.hours,used:0,reasons:[...j.reasons],days:0,exact:!!range?.exact,active:0}
  if(!j.verified||!range)return row
  row.start=iso(range.from);row.end=iso(range.to)
  const current=j.current&&work.last===asMonth(date?.slice(0,7))-1&&(!range.exact||window.until===window.anchor)
  const own=[]
  for(let day=range.from;day<=range.to;day++){
   const v=dates.get(day)||{sources:[],fraction:0,manager:null,managerFraction:0,ongoing:[]}
   v.sources.push(index)
   const lead=management&&j.cwaRole==='manager'
   if(fraction>v.fraction||fraction===v.fraction&&lead&&!v.manager){
    v.source=index;v.fraction=fraction
   }
   if(lead&&fraction>v.managerFraction){v.manager=index;v.managerFraction=fraction}
   if(current){own.push(day);v.ongoing.push({source:index,fraction})}
   dates.set(day,v)
  }
  if(current)row.active=calendarCredit(own,-Infinity,2400,3,()=>fraction).total
  return row
 })
 const days=[...dates.keys()].sort((a,b)=>a-b)
 const allocated=rows.map(()=>[])
 let overlap=0
 for(const day of days){
  const v=dates.get(day),from=iso(day),month=from.slice(0,7)
  allocated[v.source-1].push(day)
  if(v.sources.length>1)overlap++
  const lastFive=day>=window.lastFive,lastTwo=day>=window.lastTwo,recent=day>=window.recent
  const prev=timeline.at(-1)
  if(prev&&prev.month===month&&prev.sources.join()===v.sources.join()&&prev.lastFive===lastFive&&prev.lastTwo===lastTwo&&prev.recent===recent&&dayIndex(prev.to)===day-1){
   prev.to=from;prev.days++
  }else timeline.push({month,from,to:from,days:1,...v,lastFive,lastTwo,recent})
 }
 const credit=(list,first,cap,target,managerOnly=false)=>calendarCredit(list,first,cap,target,d=>dates.get(d)[managerOnly?'managerFraction':'fraction'])
 const managers=days.filter(d=>dates.get(d).manager)
 const need=management?36:['recognised','approved'].includes(p.cwaType)?0:p.cwaType==='non'||c===welfare?24:p.cwaType==='related'?12:null
 const totals={
  all:credit(days,-Infinity,management?2400:48,need||Infinity),
  recent:credit(days,window.recent,18,6),
  five:credit(managers,window.lastFive,60,12,true),
  two:credit(managers,window.lastTwo,24,12,true),
  ten:credit(days,shiftMonth(window.anchor,-120),120,Infinity),
  last60:credit(days,window.lastFive,60,Infinity),
  last36:credit(days,shiftMonth(window.anchor,-36),36,Infinity),
  days:days.length,overlap
 }
 for(const [i,list] of allocated.entries()){
  rows[i].days=list.length
  rows[i].used=credit(list,-Infinity,2400,12).estimate
 }
 const {total}=totals.all,recent=totals.recent.total,five=totals.five.total,two=totals.two.total
 const active=Math.max(0,...rows.map(row=>row.active))
 const currency=ready&&shift(award,48)>date?'study':active>=3?'current':recent>=6?'recent':''
 const inputs={}
 if(valid(exact)&&(!award||award===exact))inputs.gate_Community_award=exact
 if(ready&&management&&timeline.length)Object.assign(inputs,{welfareTotal:total,welfareRole:five,welfareTwo:two})
 const placement=c===youth&&p.cwaType==='recognised'?youthPlacements(study||[],award):null
 if(ready&&!management){
  if(placement?.hours&&p.gate_Community_placement==='yes'&&p.gate_Community_equivalent==='yes')inputs.gate_Community_youth=placement.hours
  if(need&&timeline.length)inputs.cwaWork=total
  if(currency)inputs.cwaNow=currency
  if((p.cwaNow||currency)==='current'&&active)inputs.gate_Community_current=active
  if((p.cwaNow||currency)==='recent'&&recent)inputs.gate_Community_recent=recent
 }
 return {ready,management,placement,award,date,exact,need,inputs,rows,courses,timeline,active,currency,total,five,two,recent,totals,first:management?valid(award)?iso(dayIndex(award)+1):'':iso(window.first),last:iso(window.until-1)}
}
export function communityControls(c,d,o,periods,ongoing,{make,control,change}){
 make(d,'strong','CWA · '+community[c][1])
 const role=control(d,'工作场景与职责',c===manager?{'':'待核',senior:'其他福利高级管理岗',manager:'独立福利中心负责人',no:'不适用'}:{'':'待核',direct:community[c][1],no:'不适用'},o.cwaRole,v=>change(o,'cwaRole',v))
 const level=control(d,'技能层级符合 '+(c===manager?'AQF 7':c===welfare?'职业及适用学历要求（另核 AQF 5 / 7）':'AQF 5')+'，排除证书级辅助岗',{'':'待核',yes:'是',no:'否'},o.cwaLevel,v=>change(o,'cwaLevel',v))
 const doc=control(d,'岗位证据',{'':'待核',letter:'雇主服务证明及正式岗位说明',stat:'雇主无法提供，已有信息完整且可验证的法定声明',no:'缺件或无法验证'},o.cwaDoc,v=>change(o,'cwaDoc',v))
 for(const el of [...Object.values(periods),ongoing,role,level].filter(Boolean))el.addEventListener(el.type==='number'?'input':'change',()=>{
  if(el!==role&&el!==level){o.cwaRole=role.value='';o.cwaLevel=level.value=''}
  doc.value='';change(o,'cwaDoc','')
 })
}
export function communityView(parent,r,{section,make}){
 const box=section(parent,'CWA · 服务场景与工作年资',true)
 if(!r.ready)make(box,'p','先核实学历取得日和申请日，日期不完整时不带入年资。','warn')
 if(r.exact&&r.exact!==r.award)make(box,'p','原文完成日 '+r.exact+'，请确认是否对应适用学历。')
 for(const row of r.courses)make(box,'p',row.code+' · '+row.title+' · '+row.topics.join('、')+' · '+(row.candidate?'有课程线索，须核对大纲及专业认证':'成绩、学分或大纲待核'))
 make(box,'small','取得学历次日起计有薪工作，每周 30 小时封顶。同一天按最高比例估算，各岗位在职时间分开核算。仅有年月时按完整月计算。')
 if(r.ready)make(box,'p',r.first+' 至 '+r.last+' · 计入 '+r.totals.days+' 天 · 重叠 '+r.totals.overlap+' 天已去重 · 估算 '+r.totals.all.estimate+' 个全职等值月')
 if(r.placement){
  make(box,'p','青年工作实习 · '+(r.placement.hours||'待核')+' / 400 小时 · 请确认实习属于本次申报的同一课程')
  for(const row of r.placement.rows)make(box,'p',row.text+' · '+(row.reason||row.hours+' 小时'),row.reason?'warn':'')
  make(box,'small','成绩单示例「青年工作实习 1：已完成 200 小时，2019-01-01 至 2019-02-28」。多段请逐行注明编号及日期。')
 }
 const line=(label,v,n,credit=r.totals.all)=>make(box,'p',label+' · '+v+' / '+n+' 个月 · 尚差 '+Math.max(0,n-v)+' 个月'+(credit.reached?' · 参考达到日 '+credit.reached:''),v<n?'warn':'')
 if(r.management){
  line('福利高级管理',r.total,36);line('近五年中心负责人',r.five,12,r.totals.five);line('近两年中心负责人',r.two,12,r.totals.two)
 }else{
  if(r.need)line('近四年行业经验',r.total,r.need)
  else make(box,'p',r.need===0?'核实认证及实习后可满足行业经验，仍须核对近期性。':'请先选择课程类型。')
  make(box,'p','近期性 · '+({study:'学历未满四年',current:'当前同一岗位满三个月',recent:'近十八个月满六个月'}[r.currency]||'证据待补')+' · 在职 '+r.active+' 个月 · 近十八个月 '+r.recent+' 个月')
 }
 for(const j of r.rows)make(box,'p','第 '+j.index+' 段 · '+j.start+' 至 '+j.end+' · '+j.days+' 天 · '+j.used+' 个月 · '+(j.reasons.join('、')||'符合（本人已核實）'))
 if(!r.timeline.length)return
 const detail=section(box,'CWA 逐月分配及证据来源')
 for(const t of r.timeline)make(detail,'p',t.from+' 至 '+t.to+' · '+t.days+' 天'+' · 第 '+t.source+' 段 · '+Number(t.fraction.toFixed(4))+(t.sources.length>1?' · 重叠段 '+t.sources.join('/'):'')+(r.management?(t.manager?' · 负责人第 '+t.manager+' 段 '+Number(t.managerFraction.toFixed(4))+(t.lastTwo?' · 近两年':t.lastFive?' · 近五年':''):''):t.recent?' · 近期':''))
}

// Specific service settings only. Generic titles such as manager or case worker
// do not identify the client group or the required level of responsibility.
export const communityTitles={
 '411711':['community development officer','community corrections worker','multicultural support worker','社区发展专员','社區發展專員'],
 '272613':['child protection practitioner','crisis intervention worker','危机干预专员','危機介入專員'],
 '411712':['disability services officer','disability care coordinator','disability support coordinator','disability case worker','disability case manager','disability liaison officer','残障服务协调员','身心障礙服務協調員'],
 '411713':['family wellbeing officer','child and family support worker','family services case manager','家庭服务个案经理','家庭服務個案經理'],
 '411715':['residential care case worker','residential care intake and assessment officer','住宿照护专员','住宿照護專員'],
 '411716':['youth case worker','youth case manager','youth outreach worker','youth project officer','youth justice officer','青少年外展工作员','青少年外展工作員'],
 '134214':['welfare center manager','福利中心主管']
}
