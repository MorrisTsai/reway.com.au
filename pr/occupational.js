import {programs,sources} from './ot-programs.js'
import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
import {ahpraExam,countries,tables} from './ahpra-exam.js'
export {countries,tables}
const examPolicy=ahpraExam('OTC')
const wfot='https://wfot.org/education/education-programmes'
export const otSources={...Object.fromEntries(sources.map((url,i)=>[url,'OTC · '+['移民评估申请说明','英语证明 · 2026 年 10 月 26 日','政策及表格','常见问题','澳洲课程目录','移民申请流程'][i]])),[wfot]:'WFOT · 国际课程及历史认可'}
const k='gate_OTC_',valid=d=>dayIndex(d)!==null
const iso=n=>new Date(n*86400000).toISOString().slice(0,10)
const choices={...countries,other:'不在认可名单'}
const listed=Object.fromEntries(programs.map(([school,campus,title,status,review],i)=>['ot'+(i+1),[school,campus,title,status==='Accredited'?'获认可':'附条件认可','复审节点 '+review].join(' · ')]))
const au=p=>p[k+'country']==='Australia'
const selected=p=>au(p)&&Object.hasOwn(listed,p[k+'program'])
const path=(p,v)=>p[k+'path']===v
const school=p=>path(p,'school'),combined=p=>path(p,'combined'),advanced=p=>path(p,'advanced')
const education=p=>school(p)||combined(p)||advanced(p),schooling=p=>school(p)||combined(p)
const test=p=>path(p,'test'),pair=p=>test(p)&&p[k+'sittings']==='pair'
const exam=p=>p[k+'method']
const yesNo={yes:'是',no:'否'}
const proofs=['学校记录','学校证明信，注明所需年数和全英语教学与考核','学校成绩','课程大纲']
export function otFields({field,choose,yes,min,notes,links}){
 links.push(sources[0],sources[1],sources[3],sources[4],sources[5],wfot)
 const date=(key,title,when,optional=false)=>field(key,title,{date:true,optional},when)
 date('submission','OTC 移民评估递交日或模拟日')
 date('award','职能治疗入门专业资格完成日')
 choose('country','职能治疗学历取得地',choices)
 choose('program','OTC 澳洲目录 · 院校、校区、课程与复审节点',{...listed,other:'未列出或历史课程'},au)
 yes('cohort','已向院校核对所在届、校区、授课及附加条件或历史更名',au)
 choose('level','按澳洲教育部 Country Education Profiles 核实的入门资格',{bachelor:'澳洲本科等值',master:'研究生入门型硕士等值',pending:'其他资格或等值尚未确认'})
 choose('wfot','毕业时的 WFOT 认可记录',{dates:'有适用起止日期',verified:'已逐届确认覆盖，但无精确日期',later:'毕业后才获批',exception:'拟申请特殊考虑',pending:'尚未核实'})
 date('first','本届 WFOT 认可期起日',p=>p[k+'wfot']==='dates')
 date('last','本届 WFOT 认可期末日（仍有效可留空）',p=>p[k+'wfot']==='dates',true)
 yes('history','已核对应院校、课程、校区及当届认可连续性，未将最近复审日当成失效日',p=>['dates','verified'].includes(p[k+'wfot']))
 choose('qualification','学位证或完成函及完整成绩单',{jpeg:'每页原件高清彩色 JPEG 照片',pdf:'澳洲大学直接签发的电子 PDF',pending:'缺件或仅有扫描件'})
 yes('provider','已备教育机构完整联系方式及申请费收据')
 yes('identity','出生证明、护照封面和资料页、另一附照证件、适用的更名证明均为高清彩色原件 JPEG 照片')
 date('photo','正面全脸近照拍摄日')
 choose('translation','非英语文件译文',{none:'全为英语',au:'澳洲翻译 · NAATI 认证译员',foreign:'海外翻译 · 当地主管机关认可译员',pending:'译文不全或不准确，须由 NAATI 认证译员补译'})
 yes('paired','完整译文按 JPEG 提交，原件与译文文件名可配对',p=>['au','foreign'].includes(p[k+'translation']))
 choose('missing','无法取得的必交文件',{none:'均可提供',au:'在澳洲 · 已作联邦法定声明',foreign:'在海外 · 已由公证人见证声明',pending:'未备声明'})
 choose('progress','移民职业评估进度',{new:'准备递交',open:'已递交，尚未结案',done:'已出具结果'})
 date('check','未结案申请的核对日',p=>p[k+'progress']==='open')
 yes('video','已完成 OTC 视频身份核验',p=>p[k+'progress']==='done')
 choose('path','OTC 专业英语证明途径',{combined:'A · 中学及专业学历',school:'B · 中小学及专业学历',advanced:'C · 高等教育',test:'英语考试'})
 yes('medium','职能治疗专业学历全程仅以英语教学及考核，且已完成',education)
 choose('schoolCountry','所计中小学教育所在地',choices,schooling)
 min('secondary','已完成的全英语教学与考核中学年数',2,'年',combined,30,0.01)
 min('school','已完成的全英语教学与考核中小学年数',10,'年',school,30,0.01)
 yes('main','主要语言为英语',school)
 proofs.forEach((v,i)=>choose('record'+i,'已备高清原件彩照 · '+v,yesNo,schooling))
 min('years','含专业学历的认可国家全英语高等教育全职等值年数',6,'年',advanced,80,0.01)
 min('aqf','另计高等教育的 AQF 等值等级',7,'级',advanced,10,1)
 min('gap','取得学历期间累计中断',0,'个月',advanced,24,0.01)
 date('end','最后一段高等教育完成日',advanced)
 date('registration','注册申请日或模拟日（按 C 途径原文独立核对）',advanced)
 yes('further','上述学习均在认可国家，以英语教授及考核，含听说读写，已核学位或完成函与完整成绩单',advanced)


 examPolicy.fields({choose,date,min,yes})
 notes.push('OTC 移民评估核学历与英语。工作只用于过期英语成绩的适用例外，签证带薪月份另列。移民结果不等于 Ahpra 执业注册，注册也不能替代此项评估。','澳洲目录复审日期不是 WFOT 认可起止日期，毕业后获批不能追溯。原件只向 OTC 提供，请勿在此上传证件。递交后须配合视频核身，逾期评估不能续签。','英语按 2026 年 10 月 26 日版表 1–4 核对。旧制 OET 的 B 和 C+ 分别按 350 和 300 分核对。考试场次、专业英语和签证英语分别核实。')
}
function monthAfter(value){
 const d=new Date(value+'T00:00:00Z'),day=d.getUTCDate()
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+1)
 const month=d.getUTCMonth()
 d.setUTCDate(day)
 if(d.getUTCMonth()!==month)d.setUTCDate(0)
 return d.toISOString().slice(0,10)
}
export const examRows=examPolicy.examRows
export function otChecks(p,get,issues,details){
 const date=get('submission'),award=get('award'),photo=get('photo')
 const order=(a,b,msg)=>{if(valid(a)&&valid(b)&&a>b)issues.push(msg)}
 order(award,date,'专业资格尚未完成')
 order(photo,date,'拍照日晚于递交日')
 if(valid(photo))order(date,monthAfter(photo),'全脸近照已超过一个月')
 if(get('progress')==='open'){
  order(date,get('check'),'核对日早于递交')
  if(valid(date)&&valid(get('check'))&&get('check')>=shifted(date,2))issues.push('申请已达两年结案节点，须向 OTC 核实关闭及重新申请')
 }
 if(get('wfot')==='dates'){
  order(get('first'),award,'WFOT 认可晚于毕业日，不能追溯')
  order(award,get('last'),'毕业日在该 WFOT 认可期之后')
  order(get('first'),get('last'),'WFOT 认可起止日倒置')
 }
 if(['later','exception'].includes(get('wfot')))issues.push('毕业时认可尚未成立，特殊考虑须由 OTC 个案决定')
 if(['au','foreign'].includes(get('missing')))issues.push('须列明缺件及原因，声明不能自动代替所缺文件')
 if(!au(p)&&get('qualification')==='pdf')issues.push('电子 PDF 例外只适用于澳洲大学直接签发的文件')
 if(selected(p)){
  const [schoolName,,title,,review]=programs[+get('program').slice(2)-1]
  if(valid(date)&&date>='20'+review.slice(-2)+'-12-31')details.push('已到目录复审节点，应查最新状态，不能据此判定不认可')
  if(schoolName.includes('***')||schoolName==='Adelaide University')details.push('阿德莱德院校 2026 年合并，须核原授予方、入学年份、承接安排及 WFOT 届别')
  if(schoolName==='Adelaide University'&&valid(award)&&award<'2026-01-01')issues.push('新院校成立前毕业，须核合并前的原授予方')
  if((get('level')==='master'&&!title.includes('Master'))||(get('level')==='bachelor'&&!title.includes('Bachelor')))issues.push('选择的学位级别与目录项目不符')
 }
 if(education(p)&&get('country')==='other')issues.push(school(p)?'B 途径条文允许任一国家的全英语专业学历，但指南总则限制取得地，须由 OTC 书面确认':'专业资格不在认可国家或地区，须核考试途径')
 if(schooling(p)){
  if(get('schoolCountry')==='other')issues.push('学校教育所在地不在认可名单，国际课程不能替代所在地要求')
  const count=proofs.filter((_,i)=>get('record'+i)==='yes').length
  if(count<2)issues.push('学校教育证明还缺 '+(2-count)+' 类')
 }
 if(advanced(p)){
  order(award,get('end'),'最后教育完成日早于所计专业资格')
  order(get('end'),get('registration'),'最后教育尚未完成')
  order(get('end'),date,'递交时最后教育尚未完成')
  order(get('registration'),shifted(get('end'),2),'最后教育至注册申请超过两年')
  if(get('aqf')&&!Number.isInteger(+get('aqf')))issues.push('AQF 应为整数')
 }
 if(!test(p))return
 examPolicy.checks(p,get,issues,details)
}

const areas=[
 ['职能科学与活动分析',/occupational (?:science|performance|analysis|participation)|activity analysis|[职職]能科[学學]|活[动動]分析/i],
 ['职能治疗理论与实务',/occupational therapy|[职職]能治[疗療]|作[业業]治[疗療]/i],
 ['生活自理与社区参与',/daily living|\bI?ADLs?\b|community participation|生活自理|日常生活/i],
 ['辅助技术与环境调整',/assistive (?:technology|devices?)|home modification|splinting|[辅輔]具|居家改造/i],
 ['身体功能与康复',/anatomy|physiology|hand therapy|rehabilitation|neuro(?:log|science)|biomechanics|解剖|康[复復]|[复復]健/i],
 ['心理健康与认知',/mental health|psychosocial|cognitive|心理健康|[认認]知/i],
 ['儿童与发展',/pa?ediatric|child development|sensory integration|[儿兒]童|感[觉覺][统統]合/i],
 ['评估、干预与复工',/assessment|intervention|return to work|vocational rehabilitation|[评評]估|干[预預]|重返工作/i],
 ['循证与研究',/evidence.based|research methods|循[证證]|研究方法/i],
 ['临床及社区实习',/fieldwork|clinical placement|practice education|[实實][习習]/i]
]
const hits=s=>areas.filter(([,re])=>re.test(s)).map(([name])=>name)
const title=/occupational therapist\b|[职職]能治[疗療][师師]|作[业業]治[疗療][师師]/i
const qualification=/\b(?:bachelor|master|bsc|msc|bappsc)\b[^\n]{0,90}\boccupational therapy\b|(?:[职職]能治[疗療]|作[业業]治[疗療]).{0,12}(?:本科|[学學]士|[硕碩]士)/i
const support=/student (?:ot|occupational)|(?:health|therapy|therapist|ot) assistant|occupational therapy (?:student|aide)|clinical placement|[实實][习習]|助理/i
const problem=/never worked|not an? occupational|aspiring|desired position|no experience|未[从從]事|[并並]非/i
export function otJob(j,c,reasons){
 const body=j.body||'',why=[...reasons],a=dayIndex(j.startDay),b=j.current?c.last:dayIndex(j.endDay)
 const award=dayIndex(c.award),date=dayIndex(c.date),to=Math.min(c.last,b,date-1),from=Math.max(a,award+1)
 const period=![a,b,date].includes(null)&&a<=to
 if(!period)why.push('须核实际起止日及递交日')
 if(problem.test(body))why.push('否定或求职意向须与实际任职拆分')
 if(j.otEvidence!=='yes')why.push('须核任职证明、角色和期间')
 if(j.otCountry&&j.otCountry!=='other'&&(j.region==='au'&&j.otCountry!=='Australia'||j.region==='off'&&j.otCountry==='Australia'))why.push('任职地区与英语延用地点冲突')
 const ot=j.otRole==='ot'
 const eligible=ot&&['yes','lawful'].includes(j.otReg)&&j.relevant==='yes'&&award!==null&&from<=to&&!support.test(body)
 const language=period&&!why.length&&j.otEnglish==='yes'&&Object.hasOwn(countries,j.otCountry)&&(eligible&&j.otReg==='yes'||j.otRole==='health'&&j.otSkills==='yes')
 const points=period&&!why.length&&eligible&&j.proof==='yes'&&j.paid==='yes'&&+j.hours>=20&&+j.hours<=168&&['au','off'].includes(j.region)
 return {title:title.test(body),hits:hits(body),why,role:j.otRole,country:j.otCountry,language,points,region:j.region,from:points?from:null,to:period?to:null,start:period?(ot&&award!==null?from:a):null}
}
function programCandidates(text){
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/^the /,'')
 const source=' '+norm(text)+' '
 return programs.flatMap(([school,campus,program],i)=>{
  const name=norm(school),sites=(/campuses$/i.test(campus)?campus.split(','):[campus.split(',')[0]]).map(v=>norm(v.replace(/campus(es)?/i,'')))
  const variants=program.includes('[pass')?[program.split('[')[0],program.split('[')[0]+' honours']: [program]
  if(!source.includes(' '+name+' ')||!sites.some(site=>source.replace(' '+name+' ',' ').includes(' '+site+' ')))return []
  return variants.some(v=>source.includes(' '+norm(v)+' '))?['ot'+(i+1)]:[]
 })
}
export function otTimeline(p,work,education,parsed){
 const inputs={},issues=[],study=parsed.study.join('\n')
 const courses=education.rows.map(r=>({
  program:r.program,code:r.code,title:r.title,status:r.status,grade:r.grade,credit:r.credit,outline:r.usedOutline,
  hits:hits(r.title+' '+(r.usedOutline?r.outline.content:'')),include:r.status==='passed'&&+r.credit>0&&!['conflict','no'].includes(r.related)
 }))
 const subjects=education.summaries.flatMap(s=>{
  const list=courses.filter(r=>r.include&&String(r.program)===String(s.program))
  const sum=rows=>rows.reduce((v,r)=>v+Number(r.credit),0)
  return areas.map(([name])=>{
   const rows=list.filter(r=>r.hits.includes(name))
   return {name,program:s.program,credits:sum(rows),total:sum(list),codes:rows.map(r=>r.code||r.title)}
  })
 })
 const candidates=programCandidates(study)
 if(candidates.length===1&&education.summaries.length===1){
  if(!p[k+'country']||au(p))inputs[k+'country']='Australia'
  if(au(p))inputs[k+'program']=candidates[0]
  if(selected(p)&&p[k+'program']!==candidates[0])issues.push('成绩单院校、校区或课程与所选目录不一致')
 }
 if(valid(parsed.exact)&&qualification.test(study)&&education.summaries.length===1){
  inputs[k+'award']=parsed.exact
  if(valid(p[k+'award'])&&p[k+'award']!==parsed.exact)issues.push('所填专业完成日与成绩单不同，请核实')
 }
 const rows=work.entries.map((e,i)=>({id:i+1,...e.ot}))
 const {timeline,gap}=examPolicy.analyse(p,inputs,issues,rows)
 return {rows,timeline,courses,subjects,candidates,inputs,issues,gap,exams:examRows(p)}
}
export function otControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','OTC · 英语延用与签证经验分开')
 const add=(key,label,type={'':'待核',yes:'已核实',no:'否'})=>control(d,label,type,o[key],v=>change(o,key,v))
 const kind=add('otRole','本段实际岗位',{'':'待核',ot:'职能治疗师',health:'其他相关健康、残障或老年服务',other:'其他、实习或未核'})
 const reg=add('otReg','本段职能治疗执业依据',{'':'待核',yes:'有效注册',lawful:'当地无需注册且已核合法执业（不能作注册延用）',no:'无'})
 const country=add('otCountry','英语延用 · 实际工作地点',{'':'未申报',...choices})
 const english=add('otEnglish','英语延用 · 主要执业语言为英语')
 const skills=add('otSkills','相关岗位要求英语听说读写')
 const proof=add('otEvidence','已核本段任职证明、实际岗位、连续期间及适用注册')
 function show(){
  reg.parentElement.style.display=kind.value==='ot'?'':'none'
  skills.parentElement.style.display=kind.value==='health'?'':'none'
 }
 show()
 for(const field of [kind,reg,country,english,skills,...Object.values(periods),ongoing].filter(Boolean)){
  field.addEventListener(['number','textarea'].includes(field.type)?'input':'change',()=>{show();proof.value='';change(o,'otEvidence','')})
 }
}
export function otView(parent,r,{make,section}){
 const box=section(parent,'职能治疗 · 学历与英语核对',true)
 make(box,'small','OTC 不按任职年数或临床能力评估移民学历。下方学分只用于定位课程，重叠领域不相加。')
 for(const id of r.candidates)make(box,'p','校区线索 · '+listed[id])
 for(const s of r.subjects)make(box,'p','第 '+s.program+' 组 · '+s.name+' · '+(s.codes.join('、')||'待核')+' · '+s.credits+' / '+s.total+' 学分')
 for(const v of r.exams)if(v.table)make(box,'p',v.name+' · '+v.date+' · 表 '+v.table+' · 听读写说 '+v.scores.map(n=>n??'—').join('/')+' · 目标 '+v.target.join('/')+' · 底线 '+v.floor.join('/')+(v.total?' · 总分要求 '+v.total:''))
 for(const v of r.rows)make(box,'p','经历 '+v.id+' · '+(v.hits.join('、')||'职责待核')+' · '+(v.points?'纳入带薪月份复核':'暂不计带薪月份')+' · '+(v.why.join('、')||'岗位已核'))
 if(r.timeline.length){
  const periods=section(box,'英语延用 · 连续任职与空档',true)
  for(const v of r.timeline)make(periods,'p',v.from+' – '+v.to+' · '+(v.ids.length?'经历 '+v.ids.join('、'):'空档')+' · '+v.days+' 天')
 }
}
