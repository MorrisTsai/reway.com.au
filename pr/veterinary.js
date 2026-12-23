import {examName,readExam} from './english-report.js'
import {degreeCount,programs,sources} from './veterinary-data.js'
import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
const k='gate_AVBC_',valid=v=>dayIndex(v)!==null
export const veterinarySources=Object.fromEntries(sources.map((s,i)=>[s,'AVBC · '+['移民技能评估','证据与申请要求','申请清单','认可学历及考试','英语标准','考试方式及 TOEFL 公告'][i]]))
const items=Object.fromEntries(programs.map(([loc,school,code,start,end,nav],i)=>['v'+i,[loc,school,code,(start||'首届')+' – '+(end||'至今'),nav?'须 NAVLE':''].filter(Boolean).join(' · ')]))
const id=p=>Object.hasOwn(items,p[k+'program'])?+p[k+'program'].slice(1):-1
const tests={ielts:['IELTS Academic',[7,7,7,7],9,0.5],oet:['OET',[350,350,350,350],500,10],pte:['PTE Academic',[65,65,65,65],90,1],toefl:['TOEFL iBT 旧量表',[24,24,27,23],30,1]}
const countries='澳洲、加拿大、新西兰、爱尔兰共和国、南非、英国、美国'
const education=p=>['primary','combined','extended'].includes(p[k+'language'])
const expired=p=>p[k+'language']==='test'&&valid(p[k+'submission'])&&valid(p[k+'taken'])&&shifted(p[k+'taken'],3)<p[k+'submission']
export function veterinaryFields({field,choose,yes,min,is,notes,links}){
 links.push(...sources)
 const date=(key,title,w)=>field(key,title,{date:true},w)
 date('submission','AVBC 申请日或模拟日')
 choose('program','AVBC 2026 年 12 月 · 认可学位或非学位考试',{...items,pending:'未列或待核'})
 date('awardDate','认可资格完成日（考试途径填满足全部考试要求之日）')
 yes('award','已核授予院校、学位全称与完成年份，或已获正式认可决定')
 yes('diploma','已同时取得瑞士 Federal Diploma in Veterinary Medicine',p=>programs[id(p)]?.[0]==='Switzerland')
 yes('navle','已通过 NAVLE 并有可核验的正式证明',p=>programs[id(p)]?.[5])
 yes('examProof','全部列明考试凭证已核验，RCVS 会员须实际通过法定考试',p=>id(p)>=degreeCount)
 choose('registration','澳洲注册类别',{full:'完整无附加条件',special:'仅专科注册',limited:'临时、有限或附条件',none:'无有效澳洲注册'})
 date('regStart','当前澳洲注册生效日',is('registration','full','special'))
 date('regEnd','当前澳洲注册截止日',is('registration','full','special'))
 yes('verified','已核澳洲州或领地注册证明及适用的海外注册文件',is('registration','full','special'))
 min('ids','身份证明数量',3,'份',null,20,1)
 yes('identity','含有效护照资料页、第二份附照证明、可提供的签名文件及适用的更名证据')
 date('photo','彩色证件照拍摄日')
 min('resolution','照片与扫描件最低分辨率（整数）',301,'dpi / ppi',null,100000,1)
 yes('files','已核原始学位、完整成绩单、官方翻译、彩色全页、照片规格、按文件分开的 PDF 与必要的数字验证或认证副本')
 yes('agent','已核授权代表及签署的 956 表，或无代理人')
 choose('language','AVBC 英语证明路径',{primary:'英语为主要语言',combined:'中学与高等教育组合',extended:'连续教育',test:'认可考试'})
 yes('englishDegree','相关兽医资格全英文教学及考核，已核英语证明表、学习记录及所需院校直送信',education)
 min('studyYears','兽医院校课程年限（已核院校名录）',4,'年',education,30,0.5)
 yes('primary','主要语言为英语，全部小学及中学阶段均在认可国家仅以英语教学和考核',is('language','primary'))
 min('secondary','认可国家全英文教学及考核的中学年数',2,'年',is('language','combined'),12,0.5)
 min('continuous','认可国家连续全英文教育（全职等值）',5,'年',is('language','extended'),40,0.5)
 yes('sequence','连续日历年内只含学校规定假期，含相关兽医资格',is('language','extended'))
 const test=is('language','test')
 choose('test','英语考试',Object.fromEntries([...Object.entries(tests).map(([key,[t]])=>[key,t]),['pending','其他或新版量表，另核']]),test)
 date('taken','英语考试日',test)
 for(const [key,[t,scores,max,step]] of Object.entries(tests))for(const [i,title] of ['听力','阅读','写作','口语'].entries())min(key+i,t+' · '+title,scores[i],'分',p=>test(p)&&p[k+'test']===key,max,step)
 yes('inPerson','本人在考场参加考试，非线上或居家考试',test)
 yes('scale','TOEFL iBT Australia 或已确认可接受的每项 0–30 量表',p=>test(p)&&is('test','toefl')(p))
 yes('single','单次正式成绩可在线核验，IELTS 可用 One Skill Retake，PTE 与 OET 已授权查验',test)
 choose('extend','超过三年 · 申请个案豁免',{work:'持续执业',study:'连续学习',none:'无豁免证据'},expired)
 min('weeks','认可国家每年最低全职等值执业周数',26,'周',p=>expired(p)&&is('extend','work')(p),53,0.01)
 yes('letter','履历和雇主或兽医主管、同行证明，含连续注册执业、英语能力及工作用语',p=>expired(p)&&is('extend','work')(p))
 yes('extensionStudy','认可国家连续全英文授课及考核的认证成绩单，必要时附院校函',p=>expired(p)&&is('extend','study')(p))
 choose('phd','是否另评博士资格',{yes:'是',no:'否'})
 yes('research','博士学位证、完整成绩单、论文及同行评审发表清单齐备',is('phd','yes'))
 choose('claim','是否另行评估兽医工作经历',{yes:'是',no:'否'})
 const work=is('claim','yes')
 min('hours','申报期间最低带薪周工时',20,'小时',work,168,0.01)
 min('refs','不同专业推荐信',2,'封',work,100,1)
 yes('refProof','兽医雇主或应届生临床实习单位出具，抬头、签名日期、职位、注册号及联系方式齐全，评价兽医能力并附使用的技能矩阵',work)
 yes('summary','逐段核对日月年、合同、薪资、雇主与联系方式、机构性质、工时、职称、职责与证明清单',work)
 notes.push('认可英语国家包括'+countries+'。OET 各项 B 或 350。新版 TOEFL 量表及特殊院校英语路径请向 AVBC 核实。','仅在本机核对资料，勿填写证件号、密码或注册号。工作及博士评估分别选做。')
}
function qualification(p){
 const i=id(p),item=programs[i],award=p[k+'awardDate'],issues=[]
 if(!item||!valid(award))issues.push('须核实 AVBC 认可项目与资格完成日')
 if(item){
  const [loc,,,start,end,nav]=item,y=+award?.slice(0,4)
  if(y&&(start&&y<start||end&&y>end))issues.push('完成年份不在该条认可期间内')
  if(nav&&p[k+'navle']!=='yes')issues.push('NAVLE 证明待核')
  if(loc==='Switzerland'&&p[k+'diploma']!=='yes')issues.push('瑞士联邦文凭待核')
  if(i>=degreeCount&&p[k+'examProof']!=='yes')issues.push('考试组合与完成日期待核')
 }
 if(p[k+'award']!=='yes')issues.push('资格认可证据待核')
 return issues
}
export function veterinaryChecks(p,get,issues,details){
 const date=get('submission'),reg=get('registration'),photo=get('photo')
 issues.push(...qualification(p))
 if(valid(date)){
  for(const key of ['awardDate','photo',...(['full','special'].includes(reg)?['regStart']:[]),...(get('language')==='test'?['taken']:[])])
   if(valid(get(key))&&get(key)>date)issues.push(({awardDate:'资格取得',regStart:'注册生效',photo:'照片拍摄',taken:'英语考试'})[key]+'日晚于申请日')
  if(valid(photo)&&shifted(photo,1)<date)issues.push('照片超过十二个月')
  if(['full','special'].includes(reg)&&valid(get('regEnd'))&&get('regEnd')<date)issues.push('澳洲注册在申请时已过期')
 }
 if(reg==='special')issues.push('清单另列专科注册，申请网页要求无条件完整注册，须 AVBC 书面确认')
 if(['none','limited'].includes(reg))issues.push('未具澳洲完整无条件注册')
 for(const key of ['ids','resolution',...(get('claim')==='yes'?['refs']:[])])if(get(key)&&!Number.isInteger(+get(key)))issues.push('请输入整数 · '+key)
 if(get('language')==='test'){
  if(expired(p))issues.push(get('extend')==='none'?'考试已超过三年，须提供新成绩':'考试已超过三年，持续执业或学习豁免须 AVBC 个案确认')
  const t=tests[get('test')]
  if(t){
   for(let i=0;i<4;i++)if(get(get('test')+i)&&!Number.isInteger(+get(get('test')+i)/t[3]))issues.push('考试分值间隔不符 · '+t[0])
   if(valid(get('taken')))details.push('英语考试三周年 · '+shifted(get('taken'),3))
  }
 }
 if(get('language')==='extended'&&['St. Kitts & Nevis','Grenada'].includes(programs[id(p)]?.[0]))issues.push('加勒比院校须核对英语路径图及认可国家要求')
}
const iso=n=>new Date(n*86400000).toISOString().slice(0,10)
const roles=[
 ['诊断',/diagnos(?:is|ed|ing|tic)|clinical examination|[诊診][断斷]/i],
 ['治疗',/treat(?:ment|ed|ing)|prescrib|therap(?:y|eutics)|治[疗療]/i],
 ['手术',/surgery|surgical|anaesthe|手[术術]/i],
 ['预防与公共卫生',/vaccin|biosecurity|zoono|herd health|public health|疫苗|公共[卫衛]生/i],
 ['兽医研究与监管',/veterinary research|animal welfare|veterinary epidemiology|[兽獸][医醫]研究|[动動]物福利/i]
]
const subjects=[
 ['解剖与生理',/anatomy|physiology|解剖|生理[学學]/i],
 ['病理与微生物',/pathology|microbiology|parasitology|immunology|病理|微生物|寄生[虫蟲]|免疫/i],
 ['药理与毒理',/pharmacology|toxicology|[药藥]理|毒理/i],
 ['内科与诊断',/internal medicine|veterinary medicine|diagnostic(?! (?:radiography|imaging|radiology))|clinical medicine|内科|內科|[诊診][断斷]/i],
 ['外科与麻醉',/surgery|surgical|anaesthe|anesthe|外科|麻醉/i],
 ['群体健康与公共卫生',/epidemiology|public health|herd health|biosecurity|流行病|公共[卫衛]生/i],
 ['动物健康与福利',/animal (?:health|welfare|nutrition|husbandry)|[动動]物(?:健康|福利|[营營][养養])/i],
 ['临床实践',/clinical (?:practice|placement|rotation|skills)|[临臨]床[实實][习習]/i]
]
const hits=(list,text)=>list.flatMap(([label,re])=>re.test(text)?[label]:[])
export function veterinaryConfig(p){
 return {date:p[k+'submission'],award:p[k+'awardDate'],claim:p[k+'claim']==='yes',gaps:qualification(p)}
}
export function veterinaryJob(j,c,reasons,last){
 const why=[...reasons],body=j.body||'',kind=j.vKind
 const start=dayIndex(j.startDay),end=j.current?last:dayIndex(j.endDay),award=dayIndex(c.award),date=dayIndex(c.date)
 if(!c.claim)why.push('未申请工作评估')
 why.push(...c.gaps)
 if(date===null||award===null||start===null||end===null||end<start)why.push('须确认申请日、资格日和每段起止日')
 if(start!==null&&end!==null&&award!==null&&end<=award)why.push('任期截至资格完成日或之前')
 const a=Math.max(start,award+1),b=Math.min(end,date-1,last)
 if(a>b)why.push('资格完成后至截止日无可计期间')
 if(!(j.hours>=20&&j.hours<=168)||j.paid!=='yes')why.push('须带薪且每周至少 20 小时')
 if(j.relevant!=='yes'||j.proof!=='yes'||j.vProof!=='yes')why.push('须核兽医层级职责、日期及带薪工时证据')
 if(!['full','part','locum','self'].includes(kind))why.push('须核任职方式')
 if(!['clinical','other'].includes(j.vScope))why.push('须核临床或非临床范围')
 if(kind==='part'&&j.vContract!=='yes'&&!(+j.vSlips>=3&&Number.isInteger(+j.vSlips)))why.push('兼职须核工时合同或至少三个月薪单')
 if(kind==='part'&&j.vPart!=='yes')why.push('须按最新清单另核兼职合同及薪单要求')
 if(kind==='locum'&&j.vLocum!=='yes')why.push('代班须逐次核付薪证据，只有发票不足')
 if(kind==='self'&&j.vSelf!=='yes')why.push('自雇登记、独立证明及见证声明待核')
 if(j.vScope==='other'&&j.vOther!=='yes')why.push('非临床须另核注册及与兽医专业关系')
 if(!['au','off'].includes(j.region))why.push('地区待核')
 const adjacent=/\b(?:veterinary|vet) (?:nurse|assistant|technician|student)\b|[兽獸][医醫](?:助理|[护護]士)/i.test(body)
 if(adjacent&&j.vSeparate!=='yes')why.push('有助理、学生或护理岗位，须拆分并核实兽医任期')
 return {kind,scope:j.vScope,hours:+j.hours||0,region:j.region,start:j.startDay,end:j.current?iso(last):j.endDay,hits:hits(roles,body),adjacent,why,from:why.length?null:a,to:why.length?null:b}
}
function allocate(rows){
 const boundary=new Set(),timeline=[]
 for(const r of rows)if(r.from!==null){
  boundary.add(r.from);boundary.add(r.to+1)
  let d=new Date(r.from*86400000)
  d.setUTCDate(1)
  while(d.setUTCMonth(d.getUTCMonth()+1)/86400000<=r.to)boundary.add(d.getTime()/86400000)
 }
 const points=[...boundary].sort((a,b)=>a-b)
 for(let i=1;i<points.length;i++){
  const start=points[i-1],stop=points[i]
  const matching=rows.filter(r=>r.from!==null&&r.from<=start&&r.to>=stop-1)
  if(!matching.length)continue
  const conflict=new Set(matching.map(r=>r.region)).size>1
  timeline.push({start:iso(start),end:iso(stop-1),sources:matching.map(r=>r.id),region:conflict?'conflict':matching[0].region,days:conflict?0:stop-start})
 }
 return timeline
}
const dvm=/\b(?:DVM|doctor of veterinary medicine)\b/i
const bvsc=/\b(?:BVSc|bachelor of veterinary science)\b/i
function propose(p,parsed,education,inputs,issues){
 const study=(parsed.degreeLines??parsed.study).join('\n')
 if(education.summaries.length>1||!valid(parsed.exact))return
 if(dvm.test(study)===bvsc.test(study)||id(p)>=degreeCount)return
 const degree=dvm.test(study)?'DVM':/honours|\bhons\b/i.test(study)?'BVSc (Hons)':'BVSc'
 const year=+parsed.exact.slice(0,4)
 const candidates=programs.flatMap(([,school,code,start,end],i)=>{
  if(code!==degree||year<start||end&&year>end)return []
  const pattern=school.replace(/[.*+?^$()|[\]\\]/g,'\\$&')
  return new RegExp('(?:^|\\n)(?:institution\\s*[:：]\\s*)?(?:the )?'+pattern+'\\s*(?:\\n|$)','i').test(study)?['v'+i]:[]
 })
 if(candidates.length===1){
  if(id(p)>=0&&p[k+'program']!==candidates[0])issues.push('成绩单与所选院校或学位不一致')
  else inputs[k+'program']=candidates[0]
 }
 if(id(p)>=0&&programs[id(p)][2]!==degree)return
 inputs[k+'awardDate']=parsed.exact
 if(valid(p[k+'awardDate'])&&p[k+'awardDate']!==parsed.exact)issues.push('兽医资格完成日与成绩单不同')
}
export function veterinaryTimeline(p,work,education,parsed){
 const c=veterinaryConfig(p),inputs={},issues=[]
 propose(p,parsed,education,inputs,issues)
 examInputs(p,inputs,issues)
 const courses=education.rows.map(r=>({
  program:r.program,code:r.code,title:r.title,status:r.status,credit:r.credit,grade:r.grade,outline:r.usedOutline,
  hits:hits(subjects,r.title+' '+(r.usedOutline?r.outline.content:'')),
  eligible:r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)
 }))
 const areas=education.summaries.flatMap(s=>{
  const all=courses.filter(r=>String(r.program)===String(s.program)&&r.eligible)
  const sum=arr=>arr.reduce((a,r)=>a+Number(r.credit),0),total=sum(all)
  return subjects.map(([label])=>{
   const found=all.filter(r=>r.hits.includes(label)),credits=sum(found)
   return {program:s.program,label,codes:found.map(r=>r.code),credits,total,percent:s.conflicts||!total?null:Math.floor(10000*credits/total)/100}
  })
 })
 const rows=work.entries.map((j,i)=>({id:i+1,...j.veterinary})),timeline=allocate(rows)
 const days=region=>timeline.reduce((s,r)=>s+(r.region===region?r.days:0),0)
 if(c.claim){
  if(!timeline.some(t=>t.days))issues.push('尚无逐段核实的兽医工作日')
  if(timeline.some(t=>!t.days))issues.push('同日澳洲与海外工作冲突，重叠日不计')
  const accepted=rows.filter(r=>r.from!==null)
  if(accepted.length){
   const hours=Math.min(...accepted.map(r=>r.hours))
   inputs[k+'hours']=String(hours)
   if(p[k+'hours']&&+p[k+'hours']!==hours)issues.push('申报周工时与已核实兽医经历不符')
  }
 }
 return {...c,inputs,issues,rows,timeline,courses,areas,au:days('au'),off:days('off')}
}
export function veterinaryControls(d,o,j,periods,ongoing,{make,control,change}){
 const host=make(d,'div')
 host.dataset.veterinary='work'
 make(host,'strong','AVBC · 每段独立核实，代班请按实际任务拆分')
 const yn={'':'待核',yes:'已核实',no:'否'}
 const add=(key,label,type=yn)=>control(host,label,type,o[key],v=>change(o,key,v))
 const kind=add('vKind','兽医任职方式',{'':'待核',full:'全职',part:'兼职',locum:'临时或代班',self:'自雇'})
 const scope=add('vScope','工作范围',{'':'待核',clinical:'临床',other:'非临床'})
 const contract=add('vContract','兼职 · 合同载明周工时')
 const slips=add('vSlips','兼职 · 工资单证明月数','number')
 const part=add('vPart','兼职 · 已另核清单中的合同与薪单要求')
 const locum=add('vLocum','代班 · 已按每次任务核雇主、起止日、每周带薪工时、合同、薪单、收款及银行记录')
 const self=add('vSelf','自雇 · 企业登记、会计或法律代表证明及见证法定声明')
 const other=add('vOther','非临床 · 已核相关注册及兽医专业关系说明')
 const separate=add('vSeparate','兼有护理、学生或助理描述时已拆出独立兽医任期')
 const proof=add('vProof','已按原件核实本段兽医层级、职责、工时、日期及薪资')
 function visibility(){
  separate.parentElement.style.display=/\b(?:veterinary|vet) (?:nurse|assistant|technician|student)\b|[兽獸][医醫](?:助理|[护護]士)/i.test(periods.body.value)?'':'none'
  for(const f of [contract,slips,part])f.parentElement.style.display=kind.value==='part'?'':'none'
  locum.parentElement.style.display=kind.value==='locum'?'':'none'
  self.parentElement.style.display=kind.value==='self'?'':'none'
  other.parentElement.style.display=scope.value==='other'?'':'none'
 }
 visibility()
 for(const f of [kind,scope,contract,slips,part,locum,self,other,separate,...Object.values(periods),ongoing].filter(Boolean)){
  f.addEventListener(['number','textarea'].includes(f.type)?'input':'change',()=>{
   visibility()
   proof.value=''
   change(o,'vProof','')
  })
 }
}
export function veterinaryView(parent,r,{make,section}){
 const box=section(parent,'AVBC · 兽医资格与工作',true)
 const study=section(box,'兽医课程线索',true)
 for(const v of r.areas)make(study,'p','第 '+v.program+' 组 · '+v.label+' · '+(v.codes.join('、')||'待核')+' · '+v.credits+' / '+v.total+' 学分 · '+(v.percent===null?'待核':v.percent+'%'))
 make(study,'small','按已通过且学分可核课程分类，同一课程可跨类。比例仅供查找证据，资格按认可学位或考试核对。')
 if(!r.claim)return
 for(const v of r.rows)make(box,'p','经历 '+v.id+' · '+(v.hits.join('、')||'职责待核')+' · '+(v.why.join('、')||'进入逐日核对'))
 make(box,'p','兽医工作 · 澳洲 '+r.au+' 天 · 海外 '+r.off+' 天 · 合计 '+(r.au+r.off)+' 天')
 make(box,'small','从资格完成次日起，截至申请前一天及最后完整月末的较早者。同日只计一次，地区冲突暂扣。下方通用月份不含零散日期。')
 const list=section(box,'逐段核对工作日')
 for(const t of r.timeline)make(list,'p',t.start+' 至 '+t.end+' · 经历 '+t.sources.join('、')+' · '+({au:'澳洲',off:'海外',conflict:'地区冲突'})[t.region]+' · '+t.days+' 天')
}
export function veterinarySearch(l,field,make,authority='AVBC',catalog=items){
 field.id=authority.toLowerCase()+'-program';l.htmlFor=field.id
 const text=make(l,'input'),status=make(l,'small','按院校、地区、学位或考试检索')
 text.type='search';text.setAttribute('aria-label','筛选 '+authority+' 项目')
 l.insertBefore(text,field);l.insertBefore(status,field)
 text.addEventListener('input',e=>{
  e.stopPropagation()
  const words=text.value.trim().toLowerCase().split(/\s+/)
  let count=0
  for(const opt of field.options)if(opt.value!=='pending'&&Object.hasOwn(catalog,opt.value)){
   const match=words.every(w=>opt.text.toLowerCase().includes(w))
   opt.hidden=!match&&opt.value!==field.value
   if(match)count++
  }
  status.textContent=count+' 条匹配，筛选不会替换当前选择。'
 })
}

function examInputs(p,inputs,issues){
 if(p[k+'language']!=='test'||!p.english)return
 if(/(?:^|·\s*)IELTS General\b/i.test(p.english)){issues.push('AVBC 仅采用 IELTS Academic，不从 General 成绩带入分数');return}
 const attempts=String(p.english).split(/\s+·\s+(?=IELTS Academic|Academic IELTS|PTE Academic|OET|TOEFL iBT Australia)/i)
 if(attempts.length>1){issues.push('有多份英语成绩，须选择同一场考试或已核准的 IELTS 重考成绩');return}
 const exam=readExam(attempts)
 if(!exam){if(examName.test(attempts[0]))issues.push('英语成绩的日期或分项无法唯一辨认，请对照原件');return}
 const {method,date,scores}=exam
 if(p[k+'test']&&p[k+'test']!==method){issues.push('英语考试种类与摘录不同');return}
 if(p[k+'taken']&&p[k+'taken']!==date){issues.push('英语考试日与摘录不同');return}
 for(const [i,v] of Object.entries(scores))if(p[k+method+i]&&+p[k+method+i]!==+v){issues.push('英语单项分数与摘录不同，须核原件');return}
 inputs[k+'test']=method
 inputs[k+'taken']=date
 for(const [i,v] of Object.entries(scores))inputs[k+method+i]=v
}
