import {dayIndex} from './acs-days.js'
import {shifted,practiceAnalysis,practiceHours} from './practice.js'
import {programs} from './imaging.js'
import {radiation} from './imaging-programs.js'
export const sources=["https://www.anzsnm.org.au/resources/overseas-qualifications/","https://www.anzsnm.org.au/public/28/files/OQA%20Application%20Form_01072022_Final.pdf","https://www.anzsnm.org.au/public/28/files/Guide%20to%20Meeting%20Requirements%20for%20Working%20in%20Australia_Approved%20final.pdf","https://www.medicalradiationpracticeboard.gov.au/documents/default.aspx?chksum=kT3l1IhTN%2FzZoLujy%2BtfTA%3D%3D&dbid=AP&record=WD16%2F19431","https://portal.ahpra.gov.au/s/approved-programs-of-study","https://www.medicalradiationpracticeboard.gov.au/registration-standards.aspx"]
const valid=d=>dayIndex(d)!==null
const iso=n=>new Date(n*86400000).toISOString().slice(0,10)
const groups={N:'核医学技术',D:'诊断放射',T:'放射治疗'}
const combos=Object.fromEntries(['N','N+D','N+T','N+D+T'].map(k=>[k,k.split('+').map(i=>groups[i]).join('、')]))
const choices={yes:'是',no:'否'}
const programList=programs('N',false)

const skills=[
 ['1a','放射性药物制备及给药',/radiopharmaceutical|放射性[药藥]/i],
 ['1b','体外标记',/in[ -]vitro labell?ing|[体體]外[标標][记記]/i],
 ['1c','PET 核素操作及给药',/(?:PET|positron).{0,16}(?:isotope|tracer|radionuclide|核素|示[踪蹤])|(?:18F|F-18|FDG|Ga-68)\b/i],
 ['2a','热实验室质控',/(?:hot lab|[热熱]([实實][验驗]室|室)).{0,30}(?:QC|quality control|[质質]控)|(?:QC|quality control).{0,25}hot lab/i],
 ['2b','PET、SPECT/CT 相机质控',/(?:camera|PET|SPECT|相机|相機).{0,26}(?:QC|quality control|[质質]控)|(?:QC|quality control).{0,26}(?:camera|PET|SPECT)/i],
 ['3a','扫描仪类型与各机使用时间',/(?:PET|SPECT|gamma camera).{0,28}\d+(?:\.\d+)?\s*(?:hours?|hrs?|years?|months?|个月|年|小[时時])/i],
 ['3b','实际完成的 PET 或 SPECT/CT 检查',/(?:PET|SPECT).{0,28}(?:scans?\b|studies|imaging|[检檢]查|[扫掃]描|成像)/i],
 ['4','治疗经历',/radionuclide therapy|radioiodine|(?:iodine|I)[ -]?131|theranostics|核素治[疗療]|碘[ -]?131/i]
]
const subjects=[...skills,['P','辐射防护',/radiation (?:protection|safety)|[辐輻]射防[护護]/i],['I','核医学成像',/nuclear medicine|molecular imaging|核[医醫][学學]|分子成像/i],['F','辐射物理与剂量',/dosimetry|radiation physics|[剂劑]量[学學]/i]]
export function nuclearFields({field,choose,yes,min,is,notes,links}){
 links.push(...sources)
 const date=(k,t,w)=>field(k,t,{date:true},w)
 choose('route','ANZSNM 学历所在地',{local:'澳洲学历，向秘书处核实本地程序',overseas:'境外学历，OQA 申请'})
 const local=is('route','local'),os=is('route','overseas')
 date('submission','技能评估申请日或模拟日')
 date('award','核医学资格取得日')
 choose('program','Ahpra 核医学方向课程',{...programList,pending:'历史、未列或待核'},local)
 yes('major','已核对核医学分科、毕业届别及当期批准状态',local)
 yes('local','已向秘书处确认本地学历申请表及所需证据',local)
 choose('basis','MRPBA 资格审核依据',{equiv:'等值或相似能力的认可决定',exam:'相关资格加指定考试或评估',nz:'NZMRTB 跨塔斯曼注册申请',other:'其他正式决定',pending:'尚待审查'},os)
 yes('decision','有相应分科的 Board 决定及完成所附条件的证明',os)
 yes('exam','已通过指定考试或评估',p=>os(p)&&is('basis','exam')(p))
 yes('mutual','已核对新西兰注册与互认申请结果',p=>os(p)&&is('basis','nz')(p))
 yes('division','已核实 MRPBA 核医学技术分科、执业限制及适用州辐射许可')
 yes('standards','另核 Board 英语、保险、犯罪记录、持续教育及适用监督实践')
 choose('routeRef','推荐信适用身份',{employee:'受雇',self:'自雇',recent:'近期毕业'},os)
 yes('personal','A · 已在官方表格核对个人情况及联系方式，请勿在本站输入身份号码',os)
 yes('lodge','H · 已核对最新费用、说明页、签署声明、附件和投递地址',os)
 for(const i of [1,2])yes('ref'+i,'第 '+i+' 封 · 已核对独立出具人、认证原件及专业能力陈述',os)
 min('degrees','全部高等教育及专业资格',1,'项',os)
 yes('extra','超过两项，已附全部额外资格明细',p=>os(p)&&+p.gate_ANZSNM_degrees>2)
 for(const [k,t] of Object.entries({education:'B · 原文与英文资格名称、院校、入学条件、学期及标准与实际学制、起止、必修实习',history:'C · 首次及现行注册机关、国家、日期、拒绝或撤销史及会员记录，缺项已解释',employment:'D · 已列近三年毕业后任职单位、职位、起止、时长与每周工时，附毕业至今 CV',copies:'单面认证副本，原件核验、逐份认证字样、签名和可联系的认证人资料完整',declaration:'已核对声明、签署日期、更新义务、授权及递交方式'}))yes(k,t,os)
 for(const [k,t,doc] of [['intern','有实习','实习证明'],['rename','文件姓名不一致','改名证明'],['translate','有非英文文件','认证英文译本'],['resident','适用澳洲居留证明','居留身份证明'],['agent','委托代理','签名并指名代理人的授权函'],['missing','有文件无法取得','缺件清单与原因说明信']]){
  choose(k,t,choices,os)
  yes(k+'Doc','已备'+doc,p=>os(p)&&is(k,'yes')(p))
 }
 choose('certifier','副本认证人',{jp:'澳洲 JP',law:'澳洲法律执业者',uni:'澳洲大学招生官',unit:'州或领地海外资格部门人员',foreign:'境外当地获授权人员',pending:'其他或待核'},os)
 for(const [k,t] of skills)choose('skill'+k,'E '+k+' · '+t,{yes:'已核对具体经历及佐证',none:'如实列明无此经历',pending:'待补充'},os)
 field('recency','另核 MRPBA 近期执业',{branchOnly:true,values:{skip:'只核对移民评估',hours:'按分科核对三年实际小时',graduate:'首次注册且近期毕业'}})
 const opt=(k,t,props,w)=>field(k,t,{branchOnly:true,...props},w)
 opt('reference','注册或续期申请日',{date:true},is('recency','hours','graduate'))
 opt('approved','首次注册且课程已获认可',{},is('recency','graduate'))
 opt('divisions','全部注册分科',{values:combos},is('recency','hours'))
 opt('last','恢复执业前最后执业日（无中断可留空）',{date:true,optional:true},is('recency','hours'))
 notes.push('GSM 须先取得澳洲 MRPBA 注册，澳洲学历也须申请技能评估。境外表格 E 项逐条说明经验，未公开每项最低时数或权重。缺件说明并不保证获接受。','近期执业独立核算，各注册分科三年各 450 小时。学生及非执业注册不适用。首次注册的认可课程毕业生另核两年范围。保留五年证据。不要上传身份证号、支付资料或病人资料。')
}
export function nuclearChecks(p,get,issues,details){
 const d=get('submission'),award=get('award')
 if(valid(d)&&valid(award)&&award>d)issues.push('资格日期晚于申请日')
 if(get('register')!=='au'&&get('migration')==='yes')issues.push('澳洲注册证明与所选注册状态冲突')
 if(get('register')==='au'){
  if(get('window')!=='yes'||!valid(get('until')))issues.push('须按技能评估申请日核对澳洲现行注册起止')
  else if(valid(d)&&(get('from')>d||get('until')<d))issues.push('澳洲注册未覆盖技能评估申请日')
 }
 if(get('route')==='local'){
  const key=get('program'),r=Object.hasOwn(programList,key)?radiation[+key.slice(1)]:null
  if(r){
   details.push(r[0]+' · '+r[1]+' · '+r[3]+' · 目录起始 '+r[4]+' · 认证 '+r[5])
   if(valid(award)&&[r[4],r[5]].some(v=>v&&award<v))issues.push('毕业早于现行目录日期，须核历史批准与过渡安排')
   if(r[2]!=='N')details.push('多分科课程，须核成绩单实际分流')
  }
 }else if(get('route')==='overseas'){
  const allowed={employee:['employer'],recent:['placement','employer'],self:['peer']}[get('routeRef')]
  if(allowed&&!allowed.includes(get('referee')))issues.push('推荐人类型与申请人身份不符')
  if(get('referee')==='placement')issues.push('网站列出近期毕业生督导，表 F 未列，须向 ANZSNM 核实')
  if(get('missing')==='yes')issues.push('缺件能否接受仍待机构确认')
  if(valid(d))details.push('D · 核对 '+shifted(d,-3)+' 起的毕业后履历，不要求满三年')
 }
}

export const nuclearConfig=p=>({date:p.gate_ANZSNM_submission,award:p.gate_ANZSNM_award})
export function nuclearJob(j,c){
 const why=[]
 if(trainee(j.body))why.push('学生实习或培训经历须单独列示')
 if(!valid(c.date)||!valid(c.award))why.push('缺技能评估申请日或资格取得日')
 if(j.nmDivision!=='N')why.push('非核医学技术或分科待核')
 if(j.nmEvidence!=='yes'||j.relevant!=='yes'||j.proof!=='yes')why.push('须核实职业职责、工作资格及工时薪资证明')
 const d=valid(c.award)?new Date(c.award):null
 return {why,first:d?d.getUTCFullYear()*12+d.getUTCMonth()+(d.getUTCDate()===1?0:1):null}
}
const find=(items,text)=>items.flatMap(([k,label,re])=>re.test(text)?[k]:[])
const trainee=body=>/\b(?:student placement|clinical placement|student nuclear medicine technologist|university practicum)\b|学生实习|學生實習/i.test(body||'')
const negative=/\b(?:never|not|no|without|training only|student placement)\b|未曾|未[参參]与|未操作|[无無]此|[实實][习習]/i
const windowRows=(c,entries)=>entries.map((j,i)=>{
 const from=shifted(c.date,-3),d=dayIndex(c.date),qual=c.award
 const start=j.startDay,end=j.current&&j.nmEvidence==='yes'&&d!==null?iso(d-1):j.endDay
 const validPeriod=valid(start)&&valid(end)&&start<=end&&valid(qual)&&d!==null
 const lo=validPeriod?[qual,from,start].sort().at(-1):'',hi=validPeriod?[iso(d-1),end].sort()[0]:''
 const days=validPeriod&&lo<=hi?dayIndex(hi)-dayIndex(lo)+1:0
 const text=j.body||'',lines=text.split(/[\n;；。·]+/).filter(l=>!negative.test(l))
 const hits=lines.flatMap(line=>find(skills,line).map(key=>({key,line:line.trim()})))
 const reasons=[]
 if(trainee(text))reasons.push('学生实习或培训经历须单独列示')
 if(!validPeriod)reasons.push('缺完整日期')
 else if(!days)reasons.push('不在近三年毕业后范围')
 if(j.nmDivision!=='N'||j.nmEvidence!=='yes'||j.reference!=='yes'||j.detached&&!j.correctedBody)reasons.push('核医学职责、权限或任职证据待核')
 if(!(+j.hours>0&&+j.hours<=168))reasons.push('须核每周工时')
 return {source:i+1,start,end,lo,hi,days,scope:j.nmDivision,weekly:j.hours,hits,reasons,paid:j.used}
})
export function nuclearTimeline(p,work,education,parsed,monthLabel){
 const c=nuclearConfig(p),inputs={},issues=[]
 const named=parsed.study.some(line=>/nuclear medicine|核[医醫][学學]/i.test(line))
 const qualification=named&&valid(parsed.exact)&&education.summaries.length<=1
 if(qualification)inputs.gate_ANZSNM_award=parsed.exact
 if(valid(c.award)&&qualification&&parsed.exact!==c.award)issues.push('核医学资格日与文档完成日不同，须核对授予日期')
 const courses=education.rows.map(r=>{
  const text=r.title+' '+(r.usedOutline?r.outline.content:'')
  const hits=find(subjects,text)
  return {program:r.program,code:r.code,title:r.title,status:r.status,grade:r.grade,credit:r.credit,hits,outline:r.usedOutline,candidate:!!hits.length&&r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)&&!negative.test(text)}
 })
 const placements=[]
 for(const [i,line] of parsed.study.entries()){
  if(!/clinical (?:training|placement|practice)|[临臨]床[实實][习習]/i.test(line))continue
  const nums=[...line.matchAll(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|小[时時])/gi)]
  const hours=nums.length===1&&!/\b(?:planned|expected|failed?|weekly|per week|estimated|target|not completed|incomplete)\b|预计|預計|每周|每週/i.test(line)?+nums[0][1]:null
  placements.push({source:i+1,line,hours})
 }
 const rows=windowRows(c,work.entries)
 if(p.gate_ANZSNM_route==='overseas'&&p.gate_ANZSNM_intern==='no'&&placements.length)issues.push('实习申报与成绩单临床训练线索不同，请核对是否属于实习')
 const topics=skills.map(([key,label])=>({key,label,courses:courses.filter(v=>v.candidate&&v.hits.includes(key)).map(v=>v.code),work:rows.flatMap(v=>v.hits.filter(h=>h.key===key).map(h=>({source:v.source,line:h.line}))) }))
 const timeline=[...work.series].map(([m,v])=>({month:monthLabel(m),job:v.job+1,sources:v.overlap||[v.job+1],region:v.region}))
 if(p.gate_ANZSNM_route==='overseas'&&p.gate_ANZSNM_employment==='yes'&&rows.some(v=>v.reasons.some(w=>!w.includes('不在近三年'))&&(!v.lo||v.days)))issues.push('表 D 已声明完整，仍有近期任职日期、职责或工时待核')
 return {...c,rows,topics,courses,placements,inputs,timeline,issues}
}
export function nuclearPractice(p,entries){
 const key='gate_ANZSNM_',read=k=>p[key+k],mode=read('recency'),date=read('reference')
 if(!['graduate','hours'].includes(mode))return {mode:'skip',suggestions:entries.map((j,i)=>({i:i+1,hours:j.actualPractice??practiceHours(j.body)}))}
 const issues=[],checks=[],rows=[]
 if(!valid(date))issues.push('请核注册或续期日期')
 if(mode==='graduate'){
  const award=read('award'),until=shifted(award,2)
  if(!valid(award)||date<award||date>until||read('approved')!=='yes')issues.push('仅适用于首次申请且获批课程授予不超过两年')
  return {mode,date,until,issues,checks,rows,met:!issues.length}
 }
 const list=read('divisions'),multi=Object.hasOwn(combos,list)?list.split('+'):[]
 if(!multi.length)issues.push('请选择全部注册分科')
 if(valid(date)){
  if(!valid(read('award')))issues.push('须核实核医学资格取得日')
  const last=read('last')
  if(last){
   if(!valid(last)||last>=date)issues.push('须核对恢复执业前最后执业日')
   else if(date>=shifted(last,10))issues.push('离岗至少十年，须按 Board 决定完成资格评估、考试、课程或监督实践等要求')
   else if(date>shifted(last,3))issues.push('离岗超过三年，须向 Board 核对恢复执业要求')
  }
  const duplicate=new Set()
  for(const [i,j] of entries.entries())for(const [n,h] of entries.entries()){
   if(n<=i||j.nmDivision===h.nmDivision||!multi.includes(j.nmDivision)||!multi.includes(h.nmDivision))continue
   if(j.practiceProof!=='yes'||h.practiceProof!=='yes'||![j.startDay,j.endDay,h.startDay,h.endDay].every(valid))continue
   if(j.startDay<=h.endDay&&h.startDay<=j.endDay&&j.endDay>=shifted(date,-3)&&j.startDay<date&&h.endDay>=shifted(date,-3)&&h.startDay<date&&!(j.nmSplit==='yes'&&h.nmSplit==='yes')){
    duplicate.add(i+1);duplicate.add(n+1)
    issues.push('经历 '+(i+1)+' 与 '+(n+1)+' 跨分科日期重叠，须分别确认实际小时已拆分')
   }
  }
  for(const k of multi){
   const relevant=entries.flatMap((j,i)=>j.nmDivision===k?[{...j,id:i+1}]:[])
   const base=practiceAnalysis('ANZSNM',p,relevant.map(j=>{
    const held=duplicate.has(j.id)||trainee(j.body)||k==='N'&&(!valid(read('award'))||j.startDay<read('award'))
    // Other divisions can be valid registration evidence even if unrelated to the nominated job.
    return {...j,reference:k==='N'?j.reference:'auto',practiceProof:held?'no':j.practiceProof}
   }))
   for(const row of base.rows){
    const source=relevant[row.i-1]
    if(trainee(source.body))row.why.push('须排除学生实习')
    if(k==='N'&&valid(read('award'))&&row.start<read('award'))row.why.push('请拆分取得资格前的记录')
    rows.push({...row,i:source.id,division:k,overlap:row.overlap.map(n=>relevant[n-1].id)})
   }
   for(const v of base.checks)checks.push({...v,label:groups[k]})
  }
  for(const [i,j] of entries.entries())if(!multi.includes(j.nmDivision))rows.push({i:i+1,start:j.startDay,end:j.endDay,hours:0,why:['未在所选分科范围'],overlap:[]})
 }
 return {mode,date,issues,checks,rows,all:true,met:!!checks.length&&!issues.length&&checks.every(c=>!c.gap)}
}

export function nuclearControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','ANZSNM · 各分科独立记录，请按非重叠工时拆分')
 const scope=control(d,'本段实际执业分科',{'':'待核',...groups,other:'学生实习或其他'},o.nmDivision,v=>change(o,'nmDivision',v))
 const split=control(d,'若跨分科同期任职，本段实际小时已分开且未重复申报',{'':'待核或不适用',yes:'已核实',no:'否'},o.nmSplit,v=>change(o,'nmSplit',v))
 const proof=control(d,'已核实本段任职期间、专业资格、执业权限和每周工时',{'':'待核',yes:'已核实',no:'排除'},o.nmEvidence,v=>change(o,'nmEvidence',v))
 for(const el of [...Object.values(periods),ongoing,scope].filter(Boolean))el.addEventListener(el.type==='number'||el.type==='textarea'?'input':'change',()=>{
  split.value=o.nmSplit='';proof.value='';change(o,'nmEvidence','')
 })
 periods.nmDivision=scope
 periods.nmSplit=split
}
export function nuclearView(parent,r,{make,section}){
 const box=section(parent,'ANZSNM · 履历与临床证据',true)
 const study=section(box,'B · 课程及实习',true)
 for(const v of r.courses)make(study,'p',v.code+' '+v.title+' · '+(v.candidate?subjects.filter(([k])=>v.hits.includes(k)).map(([,s])=>s).join('、'):'待核或排除'))
 for(const v of r.placements)make(study,'p','实习线索 '+v.source+' · '+v.line+' · '+(v.hours?v.hours+' 小时':'时数待核'))
 make(study,'small','实习及课程不折算执业时数。只列原文线索，须另核是否必修、完成情况及各段重复。')
 make(box,'p','D · 近三年毕业后工作明细 · 带薪初筛另计全部已核 '+r.timeline.length+' 个完整月')
 for(const v of r.rows)make(box,'p','经历 '+v.source+' · '+(v.days?v.lo+' 至 '+v.hi+' · '+v.days+' 天':'期间待核或在范围外')+' · '+(v.weekly||'?')+' 小时/周 · '+(v.reasons.join('、')||'履历已核'))
 const detail=section(box,'逐月核对',false)
 for(const v of r.timeline)make(detail,'p',v.month+' · 经历 '+v.job+(v.sources.length>1?' · 重叠 '+v.sources.join('、'):''))
 const topics=section(box,'E · 专项经验原文',true)
 for(const t of r.topics){
  make(topics,'p',t.key+' '+t.label+' · 课程 '+(t.courses.join('、')||'待核')+' · 经历 '+([...new Set(t.work.map(v=>v.source))].join('、')||'待核'))
  for(const v of t.work)make(topics,'small','经历 '+v.source+' · '+v.line)
 }
 make(box,'small','课程与工作关键词不证明独立胜任。核实设备、时长、实际操作与权限。带薪初筛另按每周 20 小时核对，不能替代机构结论。')
}
