import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
import {readExam,datedToefl} from './english-report.js'

export const sources=[
 "https://lpab.nsw.gov.au/admission-overseas-lawyers/english-language-requirements-ielts.html",
 "https://www.lpbwa.org.au/lawyers-from-overseas",
 "https://www.lpbwa.org.au/english-language-proficiency",
 "https://bulletin.lawsocietysa.asn.au/site/for-legal-practitioners/working-as-a-legal-practitioner/overseas-applicants.aspx",
 "https://www.lawsocietysa.asn.au/site/site/for-legal-practitioners/working-as-a-legal-practitioner/admission-to-practice.aspx",
 "https://lst.org.au/home/membership-and-legal-practice/foreign-trained-lawyers/",
 "https://supremecourt.nt.gov.au/_resources/documents/lawyers/forms/Guidelines-for-Applicants-for-admission-as-a-lawyer-in-the-Northern-Territory-04-12-2026.pdf",
 "https://www.courts.act.gov.au/supreme/forms/admission-as-a-legal-practitioner/important-information-for-admission-applicants",
 "https://www.qls.com.au/practising-law-in-qld/legal-practitioners-admissions-board/admission-sittings",
 "https://www.qls.com.au/practising-law-in-qld/legal-practitioners-admissions-board",
 "https://www.supremecourt.vic.gov.au/forms-fees-and-services/registry-services/admissions"
]
const routes={ACT:'ACT · 申请与宣誓书',NT:'NT · 学历、英语及送达',QLD:'QLD · 申请与品行报告',SA:'SA · 学历与海外评估',TAS:'TAS · 海外学历评估',VIC:'VIC · 准入证明',WA:'WA · 海外学历与英语'}
const nsw=['au','foreign','public']
const countries='澳洲、加拿大（魁北克除外）、新西兰、爱尔兰共和国、南非、英国或美国'
export function stateFields(optional,is,link){
 for(const url of sources)link(url.slice(8))
 link('www.ets.org/toefl/test-takers/ibt/scores/understand-scores.htm.html')
 optional('prep','取得准入前的学习与经历核对（选填）',{values:{subjects:'仅查看课程线索',au:'NSW · 澳洲认可法律课程',foreign:'NSW · 海外法律学历',public:'NSW · 政府服务 PLT 豁免参考',...routes}})
 const add=(k,l,when,props={})=>optional(k,l,props,when)
 const on=(...s)=>is('prep',...s)
 const date=(k,l,...s)=>add(k,l,on(...s),{date:true})
 date('filed','该地申请递交日（实际或拟定）','ACT','QLD','NT','WA','SA','VIC')
 date('hearing','法院准入仪式日期','ACT','QLD','NT')
 date('served','盖章申请副本送达 Law Society 日期','NT')
 date('conduct','所有大学和 PLT 机构的品行报告交齐日','QLD')
 date('degreeDate','学历日期（ACT 毕业日，NT 澳洲课程完成日，SA 学位完成日）','ACT','SA','NT')
 date('trainDate','澳洲 PLT 完成日（SA 填 GDLP）','SA','NT')
 add('overseas','是否使用澳新以外的法律学历或实务训练',on('NT','SA'))
 add('assessmentNSW','已有 NSW Board 对境外学历或实训的评估',p=>on('NT')(p)&&is('overseas','yes')(p))
 add('reviewVlab','已向 VLAB 提交对应州的海外评估并收到评估转交确认',p=>on('TAS')(p)||on('SA')(p)&&is('overseas','yes')(p))
 add('saDirection','已收到 Board of Examiners 指示并核实补修',p=>on('SA')(p)&&is('overseas','yes')(p))
 for(const [k,l] of Object.entries({directions:'已书面向 BLE 申请 Rule 21 指示',request:'宣誓书确认已请 VLAB 评估学历及 PLT',truth:'宣誓书确认提供的信息真实',states:'宣誓书说明其他澳洲辖区申请及其结果（含从未申请）'}))add('tas_'+k,l,on('TAS'))
 date('compliance','VLAB 合规证书签发日','VIC')
 add('receipt','已核实维州最高法院收到对应证书',on('VIC'))
 add('waAdmitted','已在海外取得准入（新西兰另核互认）',on('WA'))
 const degree=p=>on('WA')(p)&&is('waAdmitted','no')(p)
 add('waYears','海外法律学历全日制等值学习年数',degree,{unit:'年',step:0.01,max:80})
 add('waQual','在当地符合准入学历或可进入 PLT',degree)
 date('waDecision','LPBWA 评估决定日（如有补修）','WA')
 date('waStart','补修开始日','WA')
 date('waEnd','补修完成日','WA')
 add('waLaw','法律学位在以下地区完成 · '+countries,on('WA'))
 const qualified=p=>on('WA')(p)&&is('waLaw','yes')(p)
 add('waSchool','在上述地区完成的中小学教育',qualified,{values:{all:'全部小学及中学',last:'至少中学最后两年',other:'其他'}})
 add('waResidence','在上述地区累计居住年数',qualified,{unit:'年',step:0.01,max:120})
 add('test','准入英语材料（非签证英语）',on(...nsw,'WA','NT'),{values:{exam:'核对英语栏内完整考试记录',other:'豁免、教育经历或其他材料，另核'}})
}
const valid=d=>dayIndex(d)!==null
const limits={ielts:[7,7,8,7.5],legacy:[24,24,27,24],current:[5,5,5.5,4.5]}
const names=['听力','阅读','写作','口语']
function language(raw,state,at,issues){
 const tests=[],summaries=[]
 // Keep score scales separate. Never infer a TOEFL scale from small numbers.
 for(const line of String(raw||'').split(/\r?\n| · (?=(?:IELTS|Academic IELTS|TOEFL))/i)){
  const src=line.trim(),toefl=state==='WA'?datedToefl(src):null
  const parsed=toefl||readExam([src])
  if(!parsed||(!toefl&&parsed.method!=='ielts')){
   if(src)issues.push('有未采用的英语记录，请核考试类别、量表、日期与四项原始分数。单科重考另核。')
   continue
  }
  const type=toefl?.type||'ielts',scores=Object.values(parsed.scores)
  const reason=!valid(at)?'缺申请日':parsed.date>at?'晚于申请日':state!=='WA'&&shifted(parsed.date,2)<at?'超过两年':''
  tests.push({type,date:parsed.date,scores:scores.map(Number),reason})
 }
 for(const t of tests){
  if(tests.some(v=>v.type===t.type&&v.date===t.date&&v.scores.join()!==t.scores.join()))t.reason='同日成绩冲突'
  if(t.reason)issues.push(t.date+' · '+t.reason)
 }
 for(const [type,min] of Object.entries(limits)){
  const group=tests.filter(v=>v.type===type&&!v.reason)
  if(!group.length)continue
  const best=min.map((n,i)=>Math.max(...group.map(t=>t.scores[i])))
  const gaps=min.map((n,i)=>Math.max(0,n-best[i]))
  const single=group.some(t=>min.every((n,i)=>t.scores[i]>=n))
  const near=gaps.filter(Boolean).length===1&&Math.max(...gaps)<=(type==='legacy'?1:0.5)
  let status=single?'单场达到分数线':!gaps.some(Boolean)?'跨场达到各项分数线':'分数不足'
  if(state==='WA')status=(near?'单项接近分数线':status)+(!gaps.some(Boolean)||near?'，可提交审查，须由 LPBWA 决定':'')
  else if(!single&&!gaps.some(Boolean))status+=state==='NSW'?'，仅提示特殊豁免申请':'，请核单场成绩，未合并认定'
  summaries.push({type,best,min,gaps,single,status})
 }
 if(!summaries.length)issues.push('未找到可比较的完整成绩。英语栏示例 · IELTS Academic | 2025-06-01 | Listening 7 | Reading 7 | Writing 8 | Speaking 7.5')
 if(state==='WA')issues.push('TOEFL iBT 按 2026-01-21 区分新旧量表，分别核对。')
 if(state==='NT')issues.push('境外申请人非英语母语时，另核宣誓书及附件。过期成绩须另核持续持证和英语国家执业等豁免依据。')
 if(state==='NSW')issues.push('仅按 IELTS Academic 核对。单科重考仅另核多次考试特殊豁免申请。')
 return {tests,summaries}
}
export function stateReview(p,result){
 const {mode,issues}=result,read=k=>p['gate_Legal_'+k]
 const state=nsw.includes(mode)?'NSW':mode
 if(!Object.hasOwn(routes,state)&&state!=='NSW')return
 const at=read(state==='NSW'?'application':'filed')
 const review=result.local={state,dates:[],notes:[]}
 const note=s=>review.notes.push(s)
 const check=(key,msg)=>{if(read(key)!=='yes')issues.push(msg)}
 const hearing=read('hearing')
 if(['ACT','NT','QLD'].includes(state)){
  const due=(key,label,days)=>{
   if(!valid(hearing))return
   const end=dayIndex(hearing)-days
   const date=read(key)
   const delta=valid(date)?end-dayIndex(date):null
   review.dates.push({label,days,due:new Date(end*86400000).toISOString().slice(0,10),date:date||'',delta})
   if(delta===null||delta<0)issues.push(label+(delta===null?'日期待核':'比参考期限晚 '+(-delta)+' 天'))
  }
  if(!valid(hearing))issues.push('缺法院准入仪式日期')
  if(state==='QLD'&&valid(hearing)&&hearing<'2024-05-01')issues.push('历史场次须另核当时规则')
  else due('filed','递交申请',state==='NT'?20:state==='ACT'?28:42)
  if(state==='NT'){
   due('served','送达 Law Society',18)
   if(valid(at)&&valid(read('served'))&&at>read('served'))issues.push('送达早于递交申请')
  }
  if(state==='QLD'&&valid(hearing)&&hearing>='2025-09-01')due('conduct','所有大学及 PLT 品行报告',42)
  note('按日历日倒推。须核对当次法院公告、节假日及实际截止时间。')
 }
 if(state==='ACT')note('核对 Form 3.46 及宣誓书，附件含 Form 6.12。')
 if(state==='NT'||state==='SA'){
  if(read('overseas')==='yes'){
   if(state==='NT')check('assessmentNSW','须核 NSW Board 境外评估及 NT 采纳指示')
   else{
    check('reviewVlab','先核 VLAB 向南澳转交的评估')
    check('saDirection','另核 Board of Examiners 指示和补修')
    note('持境外学历向南澳申请签证技能评估信前需取得南澳准入。')
   }
  }else if(read('overseas')!=='no')issues.push('需核实是否涉及境外学历或训练')
 }
 if(['ACT','SA','NT'].includes(state)){
  const ref=state==='ACT'?hearing:at
  if(!valid(ref))issues.push('缺核对学历时效的参照日期')
  for(const key of state==='ACT'?['degreeDate']:['degreeDate','trainDate']){
   const d=read(key),label=key==='degreeDate'?'法律学历':state==='SA'?'GDLP':'澳洲 PLT'
   if(!valid(d)){issues.push(label+'完成日期或适用性待核');continue}
   if(!valid(ref))continue
   if(d>ref)issues.push(label+'晚于参照日')
   else if(shifted(d,5)<ref)issues.push(label+'超过五年，'+({NT:'澳洲资格须交 NSW Board 评估',SA:'须核 LPEAC 过期资格审查',ACT:'在宣誓书中说明持续实践或学习'})[state])
   else note(label+'按所填日期未超过五年')
  }
 }
 if(state==='TAS'){
  check('reviewVlab','缺 VLAB 初评转交 BLE 确认')
  for(const [key,msg] of Object.entries({directions:'申请 Rule 21 指示',request:'说明 VLAB 评估请求',truth:'确认资料真实性',states:'说明其他州申请和结果'}))check('tas_'+key,'BLE · 待核'+msg)
 }
 if(state==='VIC'){
  if(!valid(at)||!valid(read('compliance')))issues.push('缺申请或 VLAB 合规证书日期')
  else if(read('compliance')<at)issues.push('VLAB 合规证书早于申请，请核申请批次')
  check('receipt','请核法院收到合规证书的记录')
  note('VLAB 合规证书与法院准入证明须分开核对。')
 }
 if(state==='WA'){
  if(read('waAdmitted')==='no'){
   if(!(Number(read('waYears'))>=3&&+read('waYears')<=80))issues.push('未核足三年全日制等值海外法律学习')
   check('waQual','待核原属地准入或进入 PLT 的资格')
  }else if(read('waAdmitted')!=='yes')issues.push('请核境外准入状态')
  note('澳新以外资格另核 LPB Form A8 及评估指示。')
  const decision=read('waDecision'),start=read('waStart'),end=read('waEnd')
  if(decision||start||end){
   if(!valid(decision))issues.push('缺 LPBWA 评估决定日')
   else for(const [d,years,label] of [[start,1,'开始'],[end,5,'完成']]){
    const due=shifted(decision,years)
    note('按评估日起算，补修'+label+'参考期限 '+due)
    if(!valid(d))issues.push('缺补修'+label+'日')
    else if(d<decision||d>due)issues.push('补修'+label+'不在参考期限内')
    else if(valid(at)&&d>at)issues.push('补修'+label+'晚于申请日')
   }
   if(valid(start)&&valid(end)&&start>end)issues.push('补修完成早于开始')
  }
  if(read('waLaw')==='yes'&&read('waSchool')==='all')note('指定地区完成全部中小学和法律学位，核对教育英语证明')
  else if(read('waLaw')==='yes'&&(read('waSchool')==='last'||+read('waResidence')>=10&&+read('waResidence')<=120))note('指定地区学位及中学末两年或居住条件有线索，可请 LPBWA 审查')
  else note('未核实教育途径，另查考试或其他材料。')
 }
 if(['NSW','WA','NT'].includes(state)&&read('test')==='exam')review.language=language(p.english,state,at,issues)
}
export function stateView(box,review,make){
 if(!review)return
 make(box,'h3',review.state+' 准入准备 · 不替代准入或评估结果')
 for(const d of review.dates)make(box,'p',d.label+' · 提前 '+d.days+' 天 · 参考截止日 '+d.due+' · '+(d.date||'未填'))
 for(const note of review.notes)make(box,'p',note)
 const exam=review.language
 if(!exam)return
 const label=t=>({ielts:'IELTS Academic',legacy:'TOEFL iBT 旧量表',current:'TOEFL iBT 新量表'})[t]
 for(const t of exam.tests)make(box,'small',label(t.type)+' · '+t.date+' · '+names.map((n,i)=>n+t.scores[i]).join('、')+' · '+(t.reason||'列入比对'))
 for(const s of exam.summaries){
  make(box,'p',label(s.type)+' · '+s.status)
  make(box,'small','单项最高 / 参考线 · '+names.map((n,i)=>n+' '+s.best[i]+' / '+s.min[i]+(s.gaps[i]?' 差 '+s.gaps[i]:'')).join('、'))
 }
}
