import {boardSources,podCourses} from './board-data.js'
import {areas,combinations,topicScope,cues} from './board-topics.js'
import {documentBreak} from './course-ledger.js'
import {dayIndex,evidenceDate} from './acs-days.js'
import {shifted} from './practice.js'
export const regulated=a=>a==='CMBA'||a==='PodBA'
const iso=d=>d.toISOString().slice(0,10)
const valid=s=>dayIndex(s)!==null
const add=(s,days)=>iso(new Date((dayIndex(s)+days)*86400000))
const months=(s,n)=>{
 const d=new Date(s),day=d.getUTCDate()
 d.setUTCMonth(d.getUTCMonth()+n,1)
 const end=new Date(d)
 end.setUTCMonth(end.getUTCMonth()+1,0)
 d.setUTCDate(Math.min(day,end.getUTCDate()))
 return iso(d)
}
const split=v=>Object.hasOwn(combinations,v)?v.split('+'):[]
const quality={full:'2.1 外部认可及公开质量标准',basic:'2.2 合法授予且具备基本专业内容',no:'未达门槛'}
const examAreas={acu:'针灸',herbal:'中药执业','acu+herbal':'针灸与中药执业'}
const review={no:'暂不核对',portfolio:'学历评估复核',mcq:'MCQ 程序复核',osce:'OSCE 程序复核'}
export function registrationFields(x,a,{field,is,link,notes}){
 const pod=a==='PodBA',k='gate_'+a+'_'
 for(const i of pod?[6,7,8,9,10,11]:[2,3,4,5,12,13,14,15,16,17,18])link(boardSources[i].slice(8))
 notes.push('以对应专业的一般注册证书核对移民评估。海外学历、注册考试和近期实践单独预核，不能替代澳洲一般注册。')
 const extra=(id,l,o,on)=>field(id,l,{...o,branchOnly:true},on)
 const select=(id,l,values,on)=>extra(id,l,{values},on)
 const yes=(id,l,on)=>extra(id,l,{},on)
 const date=(id,l,on)=>extra(id,l,{date:true},on)
 const number=(id,l,unit,max,on,step=1)=>extra(id,l,{unit,max,step},on)
 select('plan','另核注册准备情况',{skip:'仅核对移民证书',local:'澳洲认可课程',...(pod?{nz:'新西兰现行执业证互认',listed:'海外认可课程清单'}:{}),portfolio:'海外学历组合评估',exam:'已收到考试通知'},undefined)
 const local=is('plan','local'),nz=is('plan','nz'),listed=is('plan','listed'),portfolio=is('plan','portfolio'),exam=is('plan','exam')
 const any=is('plan','local','portfolio','listed','nz','exam')
 date('apply','注册预核参考日',any)
 date('award','学位授予日',is('plan','local','listed','portfolio'))
 yes('approvedProgram','已查 Ahpra 当届认可课程及完整毕业要求',local)
 if(pod){
  yes('nzBoard','目前在新西兰足病委员会注册',nz)
  date('nzFrom','新西兰执业证有效期起',nz)
  date('nzTo','新西兰执业证有效期止',nz)
  select('course','海外院校、学位及授予期，三项须完全相符',{...Object.fromEntries(podCourses.map(([region,name,title,year],i)=>['p'+i,[region,name,title,year].join(' · ')])),other:'未列或名称不符'},listed)
  yes('exact','已核对院校、学位全名及具体课程类型',listed)
  yes('residency','已完成 CPME 认可住院培训',p=>listed(p)&&is('course','p39','p40')(p))
  yes('started','已确认 AUT 课程设立时间和当届学位',p=>listed(p)&&is('course','p3')(p))
  yes('npe','已有官方 National Podiatry Examination 通过通知',exam)
 }else select('streams','资格组合覆盖的全部分区',combinations,portfolio)
 select('law','标准 1 · 学历取得地的职业准入',{stat:'1.1 有法定监管，由主管机构认可',practice:'1.2 无法定监管，学历可用于当地执业',no:'未满足任一路径'},portfolio)
 select('licence','当地准入证据',{licence:'注册证或考试结果',letter:'从未注册，由监管机构确认毕业时可注册'},p=>portfolio(p)&&is('law','stat')(p))
 yes('testProof','已满足当地适用的注册前考试或审查要求',p=>portfolio(p)&&is('law','stat')(p))
 select('membership','实际执业资格证明',{association:'专业协会会员证明',other:'非法定监管组织注册',practice:'培训地执业证明'},p=>portfolio(p)&&is('law','practice')(p))
 select('quality','标准 2 · 教学质量和认可',quality,portfolio)
 const full=p=>portfolio(p)&&is('quality','full')(p)
 for(const [i,title] of ['毕业时获外部机构按公开标准认可','现代教学方法及循证执业','师资与教学设施','公开评审程序及独立专业评审人员','定期报告或周期性重新认证'].entries())yes('qa'+i,title,full)
 yes('legalSchool','合法办学机构颁发，课程性质及实质内容符合专业',p=>portfolio(p)&&is('quality','basic')(p))
 yes('placement','已核对相关医疗环境内的实践、考核及实习记录',portfolio)
 if(pod)notes.push('实习证明可逐行填写，例如 PodBA 已考核临床实习：2024-01-01 至 2024-03-31 360 小时。仅合并同一学历的记录，请在提交前核对。')
 if(pod)number('clinical','已考核的专业实习时数（建议 1,000 小时）','小时',50000,portfolio,0.01)
 else number('duration','学历课程的全日制等值学制','个月',360,portfolio,0.01)
 select('level','标准 3 · 经评估的澳洲等同学历层级',{high:'3.1 · 至少 AQF 7 学士等同',low:pod?'3.2 · AQF 6 副学士或高级文凭等同':'3.2 · 有 CMBA 明确书面确认',no:'已明确低于门槛',unknown:'等同层级待确认'},portfolio)
 yes('academic','已备全部相关学历的认证成绩单或补充文件及证书，缺件有校方证明授予日、学制、科目和学分',portfolio)
 yes('curriculum','已核实教学大纲、学习成果、考核任务及实习资料',portfolio)
 select('topics','核心能力核对方式',{rows:'逐项核对课程及考核证据',letter:'已有机构对所选 2.1 或 2.2 的肯定结论'},portfolio)
 for(const t of topicScope(pod,Object.keys(areas))){
  yes('topic_'+t.id,'课程与考核 · '+t.label,p=>portfolio(p)&&is('topics','rows')(p)&&topicScope(pod,split(p[k+'streams'])).some(r=>r.id===t.id&&(r.threshold||full(p))))
 }
 if(!pod){
  select('examArea','本次报考分区',{...examAreas,dispense:'仅中药调剂'},exam)
  const active=p=>exam(p)&&is('examArea',...Object.keys(examAreas))(p)
  select('format','考试范围',{full:'完整考试',add:'已有另一分区注册，申请增项',part1:'另一分区已达到可参加实操的笔试要求',part2:'另一分区实操已达注册要求'},active)
  yes('reduced','已有 Ahpra 书面确认本次可减考及减考范围',p=>active(p)&&is('format','add','part1','part2')(p))
  yes('live','本次报考分区有有效注册申请及考试许可',active)
  select('stage','考试核对至',{mcq:'笔试 MCQ',osce:'实操 OSCE'},active)
  const osce=p=>active(p)&&is('stage','osce')(p)
  date('mcqDate','MCQ 考试日',active)
  yes('common','已通过 MCQ 公共部分',p=>active(p)&&is('format','full')(p))
  date('mcqResult','MCQ 通过通知日',osce)
  date('book','OSCE 报名日',osce)
  date('osceDate','OSCE 考试日',osce)
  yes('station1','OSCE 第 1 站已通过',p=>osce(p)&&is('format','full')(p))
  number('stations','其余四个公共站通过数','站',4,p=>osce(p)&&is('format','full')(p))
  for(const id of ['acu','herbal']){
   const within=p=>active(p)&&split(p[k+'examArea']).includes(id)
   for(const part of ['mcq','osce']){
    const on=p=>within(p)&&(part==='mcq'||osce(p))
    const title=areas[id]+' · '+part.toUpperCase()
    number(part+id,title+' 累计参加次数（含本次）','次',100,on)
    yes(part+id+'Extra',title+' 超过五次已有额外许可',p=>on(p)&&+p[k+part+id]>5)
    yes(part+id+'Pass',title+' 本次适用分区项目全部通过',on)
   }
  }
 }
 select('review','申请复核期限',pod?{no:review.no,portfolio:review.portfolio}:review)
 const reviewing=is('review','portfolio','mcq','osce')
 if(!pod)select('phase','复核阶段',{initial:'初次申请',internal:'内部复核',external:'外部复核'},is('review','mcq','osce'))
 date('notice','收到相应阶段结果的日期',reviewing)
 date('request','提交或拟提交复核日期',reviewing)
 yes('supplement','已附遗漏证据和认证彩扫件，按通知指定邮箱提交',is('review','portfolio'))
}


export function podDate(row,date){
 if(!row||!valid(date))return null
 const period=row[3],y=+date.slice(0,4)
 if(period==='Commencement of the program')return null
 if(period==='1 September 2013')return date>='2013-09-01'
 const [lo,hi]=period.match(/\d{4}/g).map(Number)
 if(period.includes('onwards'))return y>=lo
 if(period.includes(','))return y===lo||y===hi
 return y>=lo&&y<=(hi||lo)
}
export function registrationChecks(a,get,issues,details){
 if(!regulated(a))return
 if(get('window')==='yes'){
  if(!get('until'))issues.push('须核对一般注册证书有效期末日')
  if(get('timing')==='yes'){
   if(!get('expiry'))issues.push('邀请日须核对注册证明有效期')
   const different=[['issued','from'],['expiry','until']].some(([x,y])=>valid(get(x))&&valid(get(y))&&get(x)!==get(y))
   if(different&&get('renewalProof')!=='yes')issues.push('邀请与目标日所用注册证书日期不同，请分别核实续证和两日效力')
  }
 }else if(get('timing')==='yes'&&!get('expiry'))issues.push('邀请日须核对注册证明有效期')
 else if(get('timing')!=='yes')details.push('未试算证书有效期，使用前须核对原证及现行注册记录')
}
const matches=(x,id)=>x.name==='Acupuncturist'?id==='acu':['herbal','dispense'].includes(id)
export function boardReport(x,a,p,parsed){
 const pod=a==='PodBA',k='gate_'+a+'_',get=id=>p[k+id],plan=get('plan'),reviewType=get('review')
 const issues=[],notes=[],matrix=[],date=id=>valid(get(id))?get(id):''
 const need=(key,label)=>{if(get(key)!=='yes')issues.push(label+' · '+(get(key)==='no'?'未满足或证据不足':'请核实'))}
 const requireDate=(id,title)=>{if(!date(id))issues.push('缺有效日期 · '+title)}
 const number=(id,min,max,label,integer=true)=>{
  const v=String(get(id)??'').trim()
  if(!/^\d+(\.\d{1,2})?$/.test(v)||+v<min||+v>max||integer&&!Number.isInteger(+v)){issues.push(label+' · 请输入 '+min+' 至 '+max+(integer?' 的整数':''));return null}
  return Number(v)
 }
 const order=(x,y,label)=>{if(date(x)&&date(y)&&date(x)>date(y))issues.push(label)}
 const portfolio=plan==='portfolio',divs=portfolio?split(get('streams')):plan==='exam'?split(get('examArea')):x.name==='Acupuncturist'?['acu']:['herbal','dispense']
 const evidence=boardEvidence(a,p,parsed,plan)
 const topics=cues(topicScope(pod,divs),parsed.study)
 let pathway='',scope=true
 const record=(label,value)=>matrix.push({label,value})
 if(plan&&plan!=='skip'){
  requireDate('apply','注册预核参考日')
  if(['listed','local','portfolio'].includes(plan)){
   requireDate('award','学位授予日')
   order('award','apply','学历授予晚于注册预核参考日')
  }
  if(!pod&&(portfolio||plan==='exam')&&!divs.some(d=>matches(x,d))){
   issues.push('所选注册分区与提名职业不符或缺失')
   scope=false
  }
 }
 if(plan==='local'){
  need('approvedProgram','当届 Ahpra 认可及毕业证明')
  pathway='澳洲认可课程 · 核对一般注册申请'
 }
 if(pod&&plan==='nz'){
  need('nzBoard','新西兰现行注册')
  requireDate('nzFrom','执业证起始');requireDate('nzTo','执业证截止')
  order('nzFrom','nzTo','新西兰执业证期限倒置')
  order('nzFrom','apply','新西兰执业证尚未生效')
  order('apply','nzTo','新西兰执业证已过期')
  if(date('apply')&&date('apply')===date('nzTo'))issues.push('新西兰证书到期当日请核实时点')
  pathway=issues.length?'互认依据待核 · 可另查新西兰学历申请':'可进一步核对跨塔斯曼互认'
 }
 if(pod&&plan==='listed'){
  const id=get('course'),row=/^p\d+$/.test(id)?podCourses[+id.slice(1)]:null
  if(row&&evidence.candidates.length&&!evidence.candidates.some(t=>t.id===id))issues.push('所选院校与学位组合不在摘录候选内，请核实是否同一份学历')
  if(!row)issues.push('未匹配表列院校与学位，请核对学历组合')
  else{
   const [country,provider,award,range]=row
   need('exact','院校及学位准确匹配')
   record(provider,award+' · '+range)
   if(country==='US')need('residency','CPME 认可的住院培训')
   if(country==='NZ')need('started','AUT 课程开设时间')
   if(country==='CA')notes.push('官网表内作 Chiroprody，证书拼法不同请向委员会核对，不自动改写。')
   if(podDate(row,date('award'))===false)issues.push('学位授予日不在表列期间，请核对其他表列条目或学历组合')
  }
  pathway=issues.length?'认可清单依据不足':'课程与日期初筛相符 · 另核一般注册标准'
 }
 if(portfolio){
  const law=get('law'),quality=get('quality'),level=get('level'),full=quality==='full'
  const academic=['high','low'].includes(level)
  if(law==='stat'){
   if(!['licence','letter'].includes(get('licence')))issues.push('缺法定准入证明或监管机构确认函')
   need('testProof','当地注册前审查')
  }else if(law==='practice'){
   if(!['association','other','practice'].includes(get('membership')))issues.push('缺当地可执业证明')
  }else issues.push('标准 1 · 职业准入依据不足')
  record('1 · 职业准入',law==='stat'?'1.1 法定准入':law==='practice'?'1.2 当地执业':'待核')
  if(full)for(const [n,name] of ['外部认可','循证教学与执业','人员设施','独立评审','定期审查'].entries())need('qa'+n,name)
  else if(quality==='basic')need('legalSchool','合法授予及学科实质')
  else issues.push('标准 2 · 未核实教学质量')
  for(const [id,title] of [['placement','实习及实践考核'],['curriculum','教学大纲与考核任务'],['academic','完整学历证明或学校函']])need(id,title)
  if(pod){
   for(const msg of evidence.issues)if(msg.startsWith('足病实习')||msg.startsWith('实习时数'))issues.push(msg)
   const h=number('clinical',0,50000,'已考核实习时数',false)
   if(h!==null){
    record('临床实践',h+' 小时 · 建议 1,000 小时')
    if(h<1000)notes.push('低于建议值 '+Number((1000-h).toFixed(2))+' 小时，请补充实践能力材料。仅因时数不足不会否决。')
   }
  }else if(divs.length){
   const duration=number('duration',0,360,'全日制等值学制',false),limit=divs.length>1?48:36
   record('全日制学制',(duration??'待核')+' / '+limit+' 个月')
   if(duration!==null&&duration<limit)issues.push('学制低于最低要求，尚差 '+Number((limit-duration).toFixed(2))+' 个月')
  }
  if(get('topics')==='rows'){
   for(const t of topics)if(t.threshold||full)need('topic_'+t.id,'课程 · '+t.label)
  }else if(get('topics')!=='letter')issues.push('请逐项核对课程及考核证据或提供机构认可依据')
  record('2 · 质量',full?'2.1 外部认可':quality==='basic'?'2.2 基本内容':'待核')
  if(!academic)issues.push('标准 3 · 学历等同层级待核或低于要求')
  record('3 · 层级',level==='high'?'3.1 · AQF 7 或以上':level==='low'?pod?'3.2 · AQF 6 指定资格':'3.2 · 仅依据 CMBA 书面确认':'待核')
  if(!pod)notes.push('CMBA 网站提及 3.2，未列具体学位等值等级，不能由课程年限推定。')
  const below=law==='no'||quality==='no'||level==='no'||!pod&&divs.length&&get('duration')&&+get('duration')<(divs.length>1?48:36)
  const direct=law==='stat'&&full&&level==='high'
  pathway=below?'存在低于门槛的项目 · 请核实补修或升级学历':issues.length?'证据不足，暂不推断评估结果':direct?'路径 1 线索 · 可核对一般注册申请':!pod&&divs.includes('dispense')?'调剂分区无监管考试，请单独确认后续步骤':'路径 2 线索 · 须核实监管考试'
  if(pod&&!direct)notes.push('National Podiatry Examination 在来源快照中尚未开放，请以委员会后续通知为准。')
 }
 if(plan==='exam'&&pod){
  need('npe','National Podiatry Examination 官方结果')
  pathway='考试开放状态及结果须向 PodBA 核实，学历相关不等于可注册'
 }

 if(plan==='exam'&&!pod){
  if(!Object.hasOwn(examAreas,get('examArea'))){
   pathway='无适用考试或分区待核'
   issues.push('调剂分区无监管考试。仅可选择针灸、中药执业或这两项合考')
  }else{
   const full=get('format')==='full',clinical=get('stage')==='osce',dual=divs.length===2
   if(!['osce','mcq'].includes(get('stage')))issues.push('请选择核对至哪个阶段')
   if(!full){
    if(!['add','part1','part2'].includes(get('format')))issues.push('请核实减考范围')
    need('reduced','Ahpra 确认适用减考项目')
    if(dual)issues.push('减考请按机构指定的剩余分区分别核实')
   }else{
    need('common','笔试公共部分')
    record('完整 MCQ',dual?'126 题 · 180 分钟':'96 题 · 150 分钟')
   }
   need('live','有效申请和考试许可')
   requireDate('mcqDate','MCQ 考试日')
   const expiry=date('mcqDate')&&shifted(date('mcqDate'),5)
   if(expiry){
    record('MCQ 五周年',expiry)
    const target=clinical?date('osceDate'):date('apply')
    if(target>=expiry)issues.push('MCQ 达到或超过五年边界，请核对成绩有效性')
   }
   if(clinical){
    for(const [id,title] of [['mcqResult','MCQ 结果通知日'],['book','OSCE 报名日'],['osceDate','OSCE 考试日']])requireDate(id,title)
    order('mcqDate','mcqResult','成绩通知早于 MCQ')
    order('mcqResult','book','OSCE 报名早于 MCQ 通过通知')
    order('book','osceDate','OSCE 考试早于报名')
    order('osceDate','apply','实操在预核日之后，不能确认完成')
    if(full){
     record('完整 OSCE',dual?'同日 9 站':'同日 7 站')
     need('station1','第 1 站')
     const n=number('stations',0,4,'公共站通过数')
     if(n!==null&&n<3)issues.push('除第一站外，四个公共站至少通过三站，尚差 '+(3-n)+' 站')
    }
   }else order('mcqDate','apply','笔试在预核日之后，不能确认完成')
   for(const id of divs)for(const stage of clinical?['mcq','osce']:['mcq']){
    const key=stage+id,label=areas[id]+' '+stage.toUpperCase(),n=number(key,1,100,label+' 次数')
    if(n>5)need(key+'Extra',label+' 超五次须额外许可')
    need(key+'Pass',label+' 分区项目')
    if(n===5&&get(key+'Pass')==='no')issues.push(label+' 已用尽常规次数，再考须申请额外许可')
   }
   pathway=issues.length||!scope?'监管考试条件或证据待核':clinical?'核对项目达标，须核实机构最终通知及注册结果':'笔试项目通过线索，仍须完成实操'
  }
 }
 const reviewIssues=[]
 if(reviewType&&reviewType!=='no'){
  const when=date('notice'),file=date('request'),phase=get('phase'),portfolio=reviewType==='portfolio'
  if(!when||!file||file<when)reviewIssues.push('复核通知与递交日期缺失或倒置')
  else if(portfolio||['initial','internal','external'].includes(phase)){
   const n=portfolio?28:({mcq:{initial:28,internal:14,external:7},osce:{initial:20,internal:10,external:5}})[reviewType]?.[phase]
   if(reviewType==='osce'){
    let d=dayIndex(when),left=n
    while(left>0){const day=new Date(++d*86400000).getUTCDay();if(day!==0&&day!==6)left--}
    const approx=iso(new Date(d*86400000))
    record('OSCE 程序复核',n+' 工作日 · 仅排周末估算至 '+approx)
    reviewIssues.push('节假日和实际截止时间另核，不据此判定逾期')
   }else if(n){
    const end=add(when,n)
    record(portfolio?'学历复核':'MCQ 程序复核',n+' 日历日 · '+end)
    if(file>end)reviewIssues.push('超过日历复核期限')
    if(portfolio){
     if(get('supplement')!=='yes')reviewIssues.push('缺补充材料或递交通道确认')
     record('复核反馈参考日',months(file,2)+' · 假设机构当日收到并受理')
    }
   }
  }else reviewIssues.push('复核阶段待选')
 }
 return {plan,topics,pathway,matrix,issues,notes,reviewIssues,evidence}
}

const labels={division:'一般注册分区',from:'注册生效日',until:'注册截止日',award:'授予日',duration:'全日制学制',clinical:'实习时数',mcqDate:'MCQ 日期',osceDate:'OSCE 日期',stations:'公共站',mcqResult:'笔试通过通知日',book:'OSCE 报名日',course:'学历清单'}
const issuer=/^(?:CMBA|PodBA|Ahpra)\s*[:：\- ]\s*/i
const registrationTitle=/^(?:certificate of )?general registration(?: as (?:a |an )?|[:： ]+)(acupuncturist|chinese herbal medicine practitioner|chinese herbal dispenser|podiatrist)[.。]?$/i
const normalized=s=>s.trim().toLowerCase().replace(/\s+/g,' ')
export const registrationHeader=s=>registrationTitle.test(normalized(s).replace(issuer,''))
export const registrationDate=s=>/^registration (?:start(?: date)?|expiry(?: date)?|end date|expires on|valid (?:from|until))[:： ]/.test(normalized(s))
export const boardLine=s=>registrationHeader(s)||/^\s*(?:CMBA|PodBA|Ahpra)\s*[:：\- ]\s*(?:registration|(?:certificate of )?general registration|一般注册|一般註冊|award date|full.time duration|assessed (?:clinical |professional )?placement|已考核[临臨]床[实實][习習]|MCQ|OSCE|注册|註冊|学制|學制|授予日|临床实习|臨床實習)/i.test(s)
// Compare independently declared totals with dated records in hundredths of an hour.
const placementTitle=/^(?:assessed (?:clinical |professional )?placement(?: hours)?|(?:已考核)?[临臨]床[实實][习習])[:： |,，\t]*/i
function readPlacement(s,line){
 const body=s.replace(placementTitle,'').trim()
 const hours=body.match(/(?:^|[\s|,，;；:：])((?:\d{1,2}(?:,\d{3})|\d+)(?:\.\d{1,2})?)\s*(?:hours?|hrs?|h|小[时時])$/i)
 const fail=reason=>({line,reason})
 if(!hours)return fail('时数或单位不明')
 const amount=Math.round(Number(hours[1].replace(',',''))*100)
 if(amount>5000000)return fail('超出时数范围')
 const range=body.slice(0,hours.index).replace(/[\s|,，;；:：]+$/,'').trim()
 if(!range)return {line,amount,total:true}
 const pair=range.split(/\s*(?:\bto\b|\bthrough\b|至|到|[–—~～|,，;；]|\s-\s)\s*/i)
 const from=evidenceDate(pair[0]),to=evidenceDate(pair[1]||'')
 if(pair.length!==2||!from||!to||from>to)return fail('起止日无效或日月顺序不明')
 if(!amount||amount>2400*(dayIndex(to)-dayIndex(from)+1))return fail('时数与日期不符')
 return {line,amount,from,to}
}
function reconcilePlacements(items,award,issues,rows,found){
 const accepted=[],totals=new Set()
 let blocked=false,sum=0
 const warn=msg=>{issues.push('足病实习 · '+msg+'，未自动带入时数');blocked=true}
 for(const item of items){
  const {line,reason,amount,from,to,total}=item
  if(reason){warn('第 '+line+' 行'+reason);continue}
  if(total){
   totals.add(amount)
   rows.push({line,key:'clinical',value:String(amount/100)})
   continue
  }
  const duplicate=accepted.find(v=>v.from===from&&v.to===to&&v.amount===amount)
  const row={line,key:'clinicalPeriod',from,to,value:String(amount/100)}
  rows.push(row)
  if(duplicate){row.duplicate=duplicate.line;continue}
  const overlap=accepted.find(v=>v.from<=to&&v.to>=from)
  if(overlap)warn('第 '+overlap.line+'、'+line+' 行日期重叠或时数冲突')
  if(award&&to>award)warn('第 '+line+' 行晚于授予日')
  accepted.push(item)
  sum+=amount
 }
 if(accepted.length){
  if(award===null)warn('授予日冲突或无效')
  if(sum>5000000)warn('合计超出范围')
  if(totals.size&&(!totals.has(sum)||totals.size>1))warn('分段合计与申报总数不一致')
  totals.add(sum)
 }
 if(!blocked&&totals.size)found.set('clinical',new Set([...totals].map(n=>String(n/100))))
}
// Never splice a registration interval from different source documents.
function registrationPeriods(files,p,k,found,warnings){
 const periods=[],choices=[]
 const get=id=>p[k+id]
 const read=(field,key,value)=>{
  if(get(field)&&get(field)!==value)warnings.push(labels[key]+'与'+(field==='issued'||field==='expiry'?'邀请日':'目标日')+'所选证明不同')
 }
 const list=[...files.values()]
 let blocked=warnings.length>0
 for(const file of list){
  const {document,from,until,division}=file
  const row={document,from:[...from].join(' / '),until:[...until].join(' / '),division:[...division].join(' / ')}
  periods.push(row)
  for(const key of ['division','from','until'])if(file[key].size>1){
   blocked=true
   warnings.push('第 '+document+' 份记录的'+labels[key]+'存在多个不同值，请分开核对每份证明')
  }
  if(from.size===1&&until.size===1&&row.from>row.until){
   blocked=true
   warnings.push('第 '+document+' 份记录的注册截止日早于生效日，请核对同一份证明')
  }
 }
 const distinct=[...new Map(periods.map(r=>[JSON.stringify([r.division,r.from,r.until]),r])).values()]
 const multi=distinct.length>1
 if(multi){
  if(distinct.some(v=>!v.division||!v.from||!v.until)){
   blocked=true
   warnings.push('多份注册记录中有缺少分区、生效日或到期日的证明，不能跨文件补齐。请只保留一份完整记录。')
  }
  if(found.get('division')?.size>1){
   blocked=true
   warnings.push('一般注册分区存在多个不同值，请分开核对每份证明')
  }
 }
 if(blocked||multi){
  found.delete('from')
  found.delete('until')
 }
 if(blocked)found.delete('division')
 const proposed={}
 if(!blocked&&distinct.length){
  for(const [mode,anchor,start,end,label] of [['timing','inviteDate','issued','expiry','邀请日'],['window','asAt','from','until','目标日']]){
   if(get(mode)!=='yes')continue
   const at=get(anchor)
   if(multi&&!valid(at)){
    warnings.push('有多份证明，请填写'+label+'再选择注册期间')
    continue
   }
   const matches=multi?distinct.filter(r=>r.from<=at&&at<=r.until):distinct
   if(matches.length!==1){
    warnings.push(label+' '+at+(matches.length?' 有多份证明重叠':' 未找到覆盖该日的证明')+'，请核对原件')
    continue
   }
   const row=matches[0]
   if(row.from&&row.until&&valid(at))choices.push({label,at,document:row.document})
   if(start==='from'&&!multi)continue
   // Incomplete evidence can be reviewed separately, but cannot establish an invitation interval.
   if(!row.from||!row.until||!row.division){
    if(row.from)read(start,'from',row.from)
    if(row.until)read(end,'until',row.until)
    continue
   }
   read(start,'from',row.from)
   read(end,'until',row.until)
   proposed[k+start]=row.from
   proposed[k+end]=row.until
  }
 }
 return {proposed,periods,choices}
}
export function boardEvidence(a,p,parsed,plan){
 const k='gate_'+a+'_',pod=a==='PodBA',candidates=[],rows=[],inputs={},issues=[],found=new Map()
 const placements=[],certificateIssues=[],invalidDates=new Set()
 const files=new Map()
 let document=1
 const add=(key,v,i)=>{
  const value=String(v)
  const certificate=['division','from','until'].includes(key)
  rows.push({key,value,line:i+1,...(certificate?{document}:{})})
  if(certificate){
   if(!files.has(document))files.set(document,{document,from:new Set(),until:new Set(),division:new Set()})
   files.get(document)[key].add(value)
  }
  if(!found.has(key))found.set(key,new Set())
  found.get(key).add(value)
 }
 const certs={'acupuncturist':'acu','chinese herbal medicine practitioner':'herbal','chinese herbal dispenser':'dispense','podiatrist':'general'}
 const names={'registration start':'from','registration expiry':'until','registration expiry date':'until','registration start date':'from','registration expires on':'until','registration end date':'until','registration valid until':'until','registration valid from':'from','註冊到期日':'until','注册到期日':'until','註冊生效日':'from','注册生效日':'from','注册生效':'from','註冊生效':'from','注册到期':'until','註冊到期':'until','award date':'award','授予日':'award','mcq date':'mcqDate','mcq pass notice':'mcqResult','osce booking':'book','osce date':'osceDate'}
 const dateKeys=Object.keys(names).sort((a,b)=>b.length-a.length)
 const list=String(p.other||'').split(/\r?\n| · /)
 // Standalone dates need an explicit profession in the same reviewed document.
 const headers=new Map()
 let section=1
 for(const raw of list){
  if(raw.trim()===documentBreak){section++;continue}
  if(!registrationHeader(raw))continue
  const title=normalized(raw).replace(issuer,'').match(registrationTitle)[1]
  if(!headers.has(section))headers.set(section,new Set())
  headers.get(section).add(title==='podiatrist'?'PodBA':'CMBA')
 }
 for(const [i,v] of list.entries()){
  if(v.trim()===documentBreak){document++;continue}
  const line=normalized(v)
  if(!issuer.test(line)){
   if(!registrationHeader(line)&&!registrationDate(line))continue
   if(!headers.get(document)?.has(a))continue
   if(headers.get(document).size!==1){
    if(!certificateIssues.includes('同一份记录出现不同注册机构，须分开核对'))certificateIssues.push('同一份记录出现不同注册机构，须分开核对')
    continue
   }
  }else if(!boardLine(v)||!line.startsWith(a.toLowerCase())&&!line.startsWith('ahpra'))continue
  const s=line.replace(issuer,'')
  const cert=s.match(registrationTitle)
  const cn=s.match(/^(?:一般注册|一般註冊)[:： ]+(.+)$/)
  const division=cert?certs[cert[1]]:cn?({'针灸师':'acu','針灸師':'acu','中药执业师':'herbal','中藥執業師':'herbal','中药调剂师':'dispense','中藥調劑師':'dispense','足病医师':'general','足病醫師':'general'})[cn[1]]:null
  if(division){
   if((division==='general')===pod)add('division',division,i)
   else certificateIssues.push('注册类别与主管机构不一致，未带入')
   continue
  }
  const label=dateKeys.find(t=>s.startsWith(t)&&/^[:： ]/.test(s.slice(t.length)))
  if(label){
   const key=names[label],date=evidenceDate(s.slice(label.length).replace(/^[:： ]+/,''))
   if(date)add(key,date,i)
   else{
    invalidDates.add(key)
    const warnings=['from','until'].includes(key)?certificateIssues:issues
    warnings.push(a+' 第 '+(i+1)+' 行'+labels[key]+'无效或日月顺序不明，请按 YYYY-MM-DD 核对')
   }
   continue
  }
  if(/^(?:(?:certificate of )?general registration|registration|一般注册|一般註冊|注册|註冊)/.test(s)){
   certificateIssues.push('第 '+document+' 份记录的注册类别或日期格式待核，未带入')
   continue
  }
  let m=s.match(/^(?:full.time duration|学制|學制)[:： ]+(\d+(?:\.\d{1,2})?)\s*(years?|months?|年|个月|個月)$/)
  if(!pod&&m){add('duration',Math.round(+m[1]*(/^y|年/.test(m[2])?1200:100))/100,i);continue}
  if(pod&&placementTitle.test(s)){placements.push(readPlacement(s,i+1));continue}
  m=s.match(/^osce common(?: stations)?[:： ]+([0-4])\/4$/)
  if(!pod&&m){add('stations',m[1],i);continue}
  issues.push(a+' 第 '+(i+1)+' 行未能核对，未带入')
 }
 const {proposed,periods,choices}=registrationPeriods(files,p,k,found,certificateIssues)
 Object.assign(inputs,proposed)
 for(const key of invalidDates)found.delete(key)
 if(pod){
  const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/\s+/g,' ').trim()
  const study=parsed.study.map(normalize)
  const matches=[]
  const positions=new Map()
  for(const [i,line] of study.entries()){
   if(!positions.has(line))positions.set(line,[])
   positions.get(line).push(i)
  }
  const pairs=(name,title)=>(positions.get(name)||[]).filter(i=>
   (positions.get(title)||[]).some(j=>Math.abs(i-j)<=2&&!study.slice(Math.min(i,j),Math.max(i,j)).includes(documentBreak)))
  for(const [i,[,school,title]] of podCourses.entries()){
   const name=normalize(school),award=normalize(title)
   for(const pos of pairs(name,award))matches.push([i,pos])
  }
  const award=found.get('award'),d=award?.size===1?[...award][0]:!award?p[k+'award']:''
  const uncertain=invalidDates.has('award')||award?.size>1||Boolean(p[k+'award']&&d!==p[k+'award'])
  const useDate=uncertain?'':d
  if(placements.length){
   reconcilePlacements(placements,uncertain||d&&!valid(d)?null:d,issues,rows,found)
   rows.sort((a,b)=>a.line-b.line)
  }
  for(const [i,[region,school,title,period]] of podCourses.entries()){
   if(!valid(useDate)||podDate(podCourses[i],useDate)===false)continue
   if(!pairs('[学校]',normalize(title)).length)continue
   candidates.push({id:'p'+i,region,school,title,period,date:useDate})
  }
  const filtered=matches.filter(([id])=>podDate(podCourses[id],d)!==false)
  if(!uncertain&&filtered.length===1&&matches.every(([,pos])=>pos===filtered[0][1]))add('course','p'+filtered[0][0],filtered[0][1])
  else if(matches.length)issues.push('课程线索与授予日无法唯一匹配，请核实院校、学位及授予日')
 }
 for(const [key,set] of found){
  const cert=['division','from','until'].includes(key)
  const warnings=cert?certificateIssues:issues
  if(set.size!==1){warnings.push(labels[key]+' 存在多个不同值，未带入，请分开核对每份证明');continue}
  const value=[...set][0]
  if(['from','until'].includes(key)&&p[k+'window']!=='yes')continue
  if(['stations','book','osceDate','mcqResult'].includes(key)&&p[k+'stage']!=='osce')continue
  if(key==='stations'&&p[k+'format']!=='full')continue
  if(['stations','book','osceDate','mcqResult','mcqDate'].includes(key)&&!Object.hasOwn(examAreas,p[k+'examArea']))continue
  if(key==='award'&&!['local','listed','portfolio'].includes(plan))continue
  if(['stations','mcqDate','osceDate','mcqResult','book'].includes(key)&&(pod||plan!=='exam'))continue
  if(key==='course'&&plan!=='listed')continue
  if(['duration','clinical'].includes(key)&&plan!=='portfolio')continue
  inputs[k+key]=value
  if(p[k+key]&&String(p[k+key])!==value&&!(key==='clinical'&&Number(p[k+key])===Number(value)))warnings.push(labels[key]+'与摘录不同')
 }
 return {rows,inputs,issues:[...certificateIssues,...issues],candidates,certificateIssues,periods,choices}
}
export function boardView(parent,r,{make,section}){
 const box=section(parent,'执业注册准备 · 独立于移民证书核对',true)
 if(r.evidence.periods.length){
  const certs=section(box,'一般注册证明 · 按文件核对',true)
  const names={acu:'针灸',herbal:'中药执业',dispense:'中药调剂',general:'足病医师'}
  for(const row of r.evidence.periods)make(certs,'p','第 '+row.document+' 份记录 · '+(names[row.division]||'分区待核')+' · '+(row.from||'生效日待核')+' 至 '+(row.until||'到期日待核'))
  for(const c of r.evidence.choices)make(certs,'p',c.label+' '+c.at+' · 对照第 '+c.document+' 份记录')
  make(certs,'small','日期只用于定位证明。请核实原件、注册限制、续证和实际有效时刻。')
 }
 if(r.pathway)make(box,'p',r.pathway)
 for(const {label,value} of r.matrix)make(box,'p',label+' · '+value)
 for(const msg of [...r.issues,...r.reviewIssues,...r.evidence.issues.filter(msg=>!r.issues.includes(msg))])make(box,'p',msg,'warn')
 for(const msg of r.notes)make(box,'small',msg)
 if(r.plan==='portfolio'&&r.evidence.rows.some(v=>v.key==='clinicalPeriod')){
  const periods=section(box,'足病实习明细 · 请核对是否属于同一学历',true)
  for(const v of r.evidence.rows.filter(v=>v.key==='clinicalPeriod'))make(periods,'p','第 '+v.line+' 行 · '+v.from+' 至 '+v.to+' · '+v.value+' 小时'+(v.duplicate?' · 与第 '+v.duplicate+' 行重复，已去重':''))
  const hours=r.evidence.inputs.gate_PodBA_clinical
  if(hours)make(periods,'p','合计 '+hours+' 小时 · 请核实考核记录后再确认带入')
 }
 if(r.plan==='listed'&&r.evidence.candidates.length){
  const hint=section(box,'按学位及授予日查到 '+r.evidence.candidates.length+' 条可能记录',true)
  make(hint,'small','校名已遮蔽。候选来自公开清单，请按原件选择，不会自动认定院校。')
  for(const c of r.evidence.candidates)make(hint,'p',[c.region,c.school,c.title,c.period].join(' · '))
 }
 if(r.evidence.rows.length)make(box,'p','识别 '+r.evidence.rows.length+' 项记录，仅按选定路径带入。请核对原件。')
 if(r.plan==='portfolio'||r.topics.some(t=>t.lines.length)){
  const list=section(box,'逐项课程线索 · 需核实教学及考核内容')
  for(const t of r.topics)make(list,'p',t.areas.join(' / ')+' · '+t.label+' · '+(t.lines.length?'学习摘录第 '+t.lines.join('、')+' 行':'未找到明确线索'))
 }
}
