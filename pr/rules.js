import {checkedInputs} from './assessment-dates.js'
import {materialField,confirmed,materialRows} from './materials.js'
import {regionalFields,regionalReport,appendCQV} from './vet-region.js'
import {vetEvidenceFields,vetEvidenceReport} from './vet-evidence.js'
import {employmentIssues} from './acs-employment.js'
import {dataFields,dataRequirement,postMajor} from './acs-data.js'
import {acsCourseCheck} from './acs-credits.js'
import {programOptions,psaNote} from './provisional.js'
import {socialRoutes} from './social.js'
import {accountants as accountant,competencies} from './accounting.js'
import {tradeRef} from './trade.js'
import {offshoreRoute,trainingOptions} from './offshore.js'
import {msaRoute} from './msa.js'
import {vetFields,employmentGuide} from './vet-policy.js'
import {extendCriteria,evaluateCriteria} from './criteria.js'
import {source,list,vet} from './sources.js'
import {vetChecks,acsChecks,msaChecks} from './engine.js?v=1.4.2'

// Only numerical migration eligibility tests count here. AOAC attachment
// limits and registration exams do not decide a Form 1A assessment.
export const quantifiedMigration=g=>['ACS','TRA'].includes(g.a)||g.a!=='AOAC'&&g.fields.some(f=>f.unit&&!f.branchOnly)
export const ruleVersion='2026.12.23-205'
const audit={
 'Engineers Australia':['核对申请类别及工程能力层级','核对课程、校区、入学或毕业年份是否在 Australian / Washington / Sydney / Dublin Accord 认可范围内，或准备 CDR 非认证路径','补齐语言证明或适用豁免、成绩单与课程资料'],
 MedBA:['核对对应执业范围与 Ahpra 注册','积分邀请证明途径需核对完整、无条件或一般注册，或只限专科且无进一步培训或监督要求的专科注册'],
 ANMAC:['核对护士或助产士类别、注册状态及提名代码','按澳新现行注册核对 Modified，或按获认可海外注册地、学历与工作经历核对 Full','核对注册证明直送、临床推荐信及适用的语言要求'],
 ACECQA:['核对该职位认可的幼教或学龄照护学历及等值决定','核对英语证据或适用豁免及所选职位的工作证明'],
 AITSL:['核对初始教师教育资格、教学阶段与实习学校适用性','核对英语学习途径或 AITSL 接受的语言考试','提供院校签发的实习天数、学生年龄和受督导情况'],
 ACS:['核对课程大纲、专业占比及相应职业的核心内容','核对各段有偿经历的职责、工时、日期及薪资，剔除重叠月份'],
 TRA:['用职业、护照、培训地点和签证核实适用的 TRA 项目','核对对应技工资格、雇主证明、工时与薪酬凭证'],
 VETASSESS:['核对专业和课程与提名职业的相关性','核对岗位实质、排除职业、技能层级及适用注册要求','核对雇主证明、每周工时与薪资凭证'],
 IML:['核对组织规模、管理层级、汇报关系、下属及预算权限','准备组织架构、岗位证明、薪酬及管理能力事例'],
 'Community Work Australia':['对照提名职业核对获认证课程或可比学历与专业方向','核对实习安排、资格后工作、近期实践和英文标准'],
 CMBA:['核对 Ahpra 相应专业的一般注册证书'],
 CASA:['核对 CASA 签发且对应机型类别的 CPL 或 ATPL','核对执照权限、飞行记录和申请材料'],
 AACA:['核对澳洲认可建筑学历验证、海外学历评估或适用注册途径','按途径提供学位、课程或设计作品与注册证明'],
 CCEA:['核对脊医执业注册、学历认可及适用的能力评估阶段','核对执业状态及良好记录证明，另查签证英语要求'],
 APS:['核对澳洲六年心理学教育等值或无条件一般注册','核对英语及所提名专业方向的学习和执业材料'],
 ADC:['核对牙科资格、澳新注册及是否适用单独技能评估','如需考试，核对初评、笔试及实操考试结果'],
 DAA:['核对获认证澳洲课程、海外 DSR 或适用互认途径','核对营养师资格及执业证明'],
 APharmC:['按学历取得地与注册地核对 Knowledge、Competency 或澳新途径','核对适用考试结果和 Skills Assessment Outcome'],
 NAATI:['核对语言组合、方向与笔译或口译认证层级','核对认证状态及适用技能评估，区分 CCL 加分与职业认证'],
 AMSA:['核对所提名海事类别、证书签发地与适任证书等级','核对适用海龄、医疗证明和口试要求'],
 ASMIRT:['核对影像专业类别、课程内容和分科临床训练记录','核对英语、持续教育及近期工作证明'],
 AIMS:['按科学家、技术员或采样岗位核对课程、实验室经验与适用考试','核对现行英语证明，注意单项重考限制'],
 ANZSNM:['核对核医学学历和临床实践等值','核对近期执业、英语及专业注册要求'],
 OTC:['核对职能治疗入门学历等值、毕业时 WFOT 认可','核对英语、身份及学历原件，另办执业注册'],
 OCANZ:['核对澳洲验光注册状态与适用的技能评估途径','核对学历认可或能力考试结果'],
 AOPA:['核对双方向专业学历、执业许可及近期记录','核对专业能力、语言与海外资格评估资料'],
 AOAC:['核对整骨专业学历或澳洲注册及适用能力评估途径','核对注册状态及执业证明'],
 ACPSEM:['确认从事医学物理方向，其他物理职业须另核机构','核对适用的物理学历组合、临床职责和资历证明'],
 APC:['核对物理治疗学历、评估证书或适用澳新资格与执业记录','核对 Ahpra 物理治疗语言标准'],
 PodBA:['核对足病专业资格认可和注册类别','核对注册证据与移民用途的评估证明'],
 AIQS:['核对课程认证、学历获得地或认可会员资格','核对工料测量职责与所选路径经验的起算日期'],
 AASW:['已核对所选评估用途、申请途径及文件清单','已核对个人身份、姓名变动及适用的第三方授权'],
 SPA:['核对获认可资格、互认或 OSQCA 途径','核对临床实践、专业能力、语言和近期执业证据'],
 ISNSW:['核对测量学课程或水文测量资格与专业实务','核对成绩单、课程说明和测量经验'],
 AVBC:['已核实身份证明与资格、注册文件上的姓名一致或已提供更名依据','已核实各文件的印章、签名等防伪特征及纸质或电子验证方式'],
 'Legal admissions authority of a state or territory':['核对澳洲州或领地律师执业准入证明，积分制签证另核邀请时点和证明有效性']
}
const extraLinks={
 MedBA:'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-tested',
 AMSA:'https://www.amsa.gov.au/qualifications-training/stcw-international-certificates/use-overseas-certificate-australia/migration-skills-assessment',
 ANMAC:'https://anmac.org.au/skilled-migrants/modified-skills-assessment',
 APS:'https://psychology.org.au/study-careers/assessment-of-overseas-qualifications/skilled-migration',
 AASW:'https://www.aasw.asn.au/education-employment/migration-eligibility-assessment/',
 AOPA:'https://www.aopa.org.au/membership/how-to-apply/full-membership/2-the-non-accredited-qualification-pathway/'
}
const yes=(key,label)=>({key,label})
const num=(key,label,min,unit='个月')=>({key,label,min,unit})
const option=(key,label,values)=>({key,label,values})
const numberKey=x=>x.codes['2022']||x.codes['2013']
export function rules(x,evidence){
 if(!x.authorities.length||x.conflict)return []
 const code=numberKey(x)
 return x.authorities.map((name,i)=>{
  const a=name.split(' (')[0],links=[source(a)],fields=[],notes=[]
  if(extraLinks[a])links.push(extraLinks[a])
  if(a.startsWith('Legal'))links.push(extraLinks.MedBA)
  const checks=accountant.includes(a)?['核对相当于澳洲学士或以上的学历','核对所选机构的英语要求或适用豁免','准备成绩单及逐科教学大纲，核对所选机构的必修能力表']:audit[a]?.slice()
  if(a==='AMSA'&&x.name==='Marine Surveyor')checks[1]='核对适用学历、专业职责及工作证明，无须套用海上服务年限'
  if(!checks)throw Error('Unknown authority '+a)
  if(a==='VETASSESS'){
   regionalFields(fields,notes,links)
   vetEvidenceFields(x,fields,notes,links)
   if(x.pages.length)fields.push({key:'vet_submission',label:'预计递交日（选填，按此日回推五年及十年）',date:true,optional:true})
   for(const p of x.pages){
    links.push(vet+p.slug,employmentGuide,'https://www.vetassess.com.au/nominate-an-occupation')
    notes.push('近五年工作门槛和技能认定日分开核对。资格期通常按递交前十年计算，跨越十年起点的连续经历另核。续评、重新评估按新申请日，复核或上诉改判按原申请日。')
    vetFields(p,fields,notes)
    notes.push('按每周至少 20 小时的相应技能层级带薪工作核对。排除无薪、部分带薪假、志愿服务和为取得资格而进行的实习。工时不可跨期平均。')
    for(const r of p.paths)if(r.manual)fields.push(yes('specialAward','仅分支 '+r.id+' · 已核实特殊资格证明。'+r.manual))
    const e=evidence?.pages[p.slug]
    if(!e||e.hash!==p.hash){notes.push('专页证据版本待核对，请查原文。');continue}
    if(e.sheets)links.push(...e.sheets.map(s=>s.url))
    if(e.note)notes.push((e.conditional?'有条件的专业方向 · '+e.conditional.join('、')+'。':'')+e.note)
    for(const [k,label] of Object.entries({majors:'相关专业示例',included:'列举岗位',excluded:'排除岗位',materials:'材料章节提及'})){
     if(e[k].length)notes.push(label+' · '+e[k].join('、'))
    }
    notes.push('以上为专页摘录线索，未列项目不代表豁免，材料是否必交须查原文。')
    if(e.specialties){
     fields.push({key:'vet_specialty',label:'医疗技术员 · 实际专科（仅核对相应专业示例）',values:{...Object.fromEntries(Object.keys(e.specialties).map(k=>[k,k])),other:'其他或待核'},branchOnly:true})
     notes.push('一般医学及外科学位另核。专科示例按所选岗位展示，不跨专科推断。')
    }
    if(e.negative)notes.push('专页明确提示不能按高度相关认定的专业示例 · '+e.negative.join('、'))
    if(e.topics)notes.push('核对课程内容 · '+e.topics.join('、'))
    if(e.excluded.length)fields.push(yes('excluded','已确认实际职责不属于上述排除岗位'))
   }
  }
  if(a==='IML'){
   const separate=['111111','111211','133211'].includes(code)
   if(evidence?.iml[code])links.push(evidence.iml[code])
   notes.push('近十年内，高度相关且获认可的本科或硕士对应 36 个月，否则 60 个月。目标管理职位需 24 个月，'+(separate?'须另外计算。':'可计入上述年资。'))
   fields.push(option('imlDegree','获认可的高度相关本科或硕士',{yes:'有',no:'没有'}),num('imlWork',code==='111111'?'其他高管月数':code==='111211'?'其他管理岗位月数':'相关领域月数'+(separate?'（不含目标管理职位）':'（含目标管理职位）'),null),num('imlRole','目标管理职位月数',24),num('imlRecent','近五年相关带薪全职等值月数',12))
  }
  if(a==='AITSL'){
   const special=code.startsWith('2415')
   fields.push(num('higher','高等教育全日制等值月数',48),num('ite','其中初始教师教育月数',12),num('practice','符合对应学段的受督导实习天数',45,'天'))
   if(special)fields.push(num('special','相应特殊教育方向学士层级或以上月数',12))
   notes.push('请核对 '+x.name+' 对应的年龄段、学校类别与实习设置。特殊教育分支须另核专业方向。')
  }
  if(a==='AASW')fields.push(num('placements','海外资格实习段数',2,'段'),num('placementHours','海外资格实习总时数',1000,'小时'))
  if(a==='ACECQA'&&code==='134111')fields.push(num('centre','取得资格后受监管机构中心经理等值月数',36),num('centreRecent','其中近三年月数',6))
  if(a==='ACECQA'&&x.name.includes('group leaders'))fields.push(yes('leader','实际岗位属于组长，能提供管理职责证据'))
  if(a==='AIQS'){
   fields.push(option('qsPath','AIQS 途径',{qual:'澳洲认证学历专用评估（不评经验）',one:'1 · 澳洲 AIQS 认证学历',two:'2 · 澳洲其他适用学历',three:'3 · 获批海外学历',four:'4 · 认可会员'}),num('qsWork','该途径合资格经验月数',null))
   notes.push('途径 1、4 核对至少 12 个月，2、3 核对至少 24 个月。会员途径须核对取得资格后年资。')
  }
  if(accountant.includes(a)){
   competencies(a,code).forEach(([t],j)=>fields.push(yes(a+'topic'+j,'课程覆盖 · '+t)))
  }
  if(a==='ACS'){
   links.push('https://www.acs.org.au/msa/assessment-pathway/post-australian-study.html','https://www.acs.org.au/msa/assessment-pathway/rpl.html')
   const ds=/^Data (Analyst|Scientist)/.test(x.name)||name.includes('Data Scientist')
   fields.push(option('acsPath','ACS 途径',{general:'General Skills',post:'Post Australian Study',rpl:'RPL'}))
   if(ds){
    fields.push(option('ds','数据方向课程分类',dataFields))
    notes.push('General Skills 的相邻学科包括 ICT、计算机、数学、统计或工程。澳洲毕业生途径仅核对符合要求且与提名密切相关的 IT 或数据科学主修。')
   }
   fields.push(option('post','澳洲毕业生途径的经验依据',{days:'以毕业后相关带薪工作核对 365 天',py:'已完成适用 ACS Professional Year',none:'均未完成'}),yes('rplRecent','RPL · 当前在职或近两年有适用经验'),yes('rplProjects','RPL · 两份报告符合近两年与近四年要求，非项目岗位另附经历及挑战'))
   notes.push('General Skills · '+(ds?'数据科学或适用相邻学科':'ICT')+' 本科以上主修核对累计 4 年，其他已收录的辅修或文凭级主修分支核对累计 6 年。'+(ds?'数据科学主修或辅修':'专业密切相关者')+'可分别核对近十年内 2 年或 5 年的相关有偿经验。文凭级辅修另核。')
   notes.push('RPL 核对 72 个月相关工作、近期经验和两份报告。澳洲毕业生核对本地本科以上、相关主修，以及毕业后 365 天相关经验或适用的 ACS Professional Year。')
  }
  if(a==='TRA'){
   links.push('https://www.tradesrecognitionaustralia.gov.au/pathway-1-2','https://www.tradesrecognitionaustralia.gov.au/pathway-2-2','https://www.tradesrecognitionaustralia.gov.au/our-programs/job-ready-program')
   fields.push(option('traPath','拟核对的 TRA 项目',programOptions(x)),option('osType','Pathway 1 · 执照与培训',trainingOptions(x)),yes('osCert','Pathway 2 · 已核对适用澳洲资格或执照及取得地点'))
   if(!tradeRef(x).excluded)fields.push(yes('psa','JRP · 已完成 PSA，雇主与工作已获认可'),num('jrpMonths','JRP · 按核准工作期间估算的全职等值月数',12))
   notes.push('MSA 和 OSAP 2 核对 36 个月及近三年 12 个月。OSAP 1 持牌工种有／无正式培训为 4／6 年，非持牌为 3／5 年。JRP 核对三年期内 12 个月及现场评估。各途径另核国家、职业、执照及实操要求。')
  }
  if(a==='Engineers Australia')fields.push(yes('ea','已核实认证途径，或已备妥对应能力层级的 CDR 材料'))
  if(a==='ANMAC')fields.push(option('nurse','当前注册情况',{local:'澳洲或新西兰现行注册 · Modified',other:'其他海外注册或曾注册 · 核对 Full',none:'尚未注册'}))
  if(a==='MedBA')fields.push(option('reg','积分邀请 · Ahpra 注册证据',{general:'完整、无条件或一般注册',special:'仅限专科，无额外监督或培训要求',other:'其他、受监督或尚未注册'}))
  if(a==='CMBA')notes.push(x.name==='Acupuncturist'?'核对针灸注册类别。':'核对中药执业或调剂类别及提名范围。')
  if(a==='VETASSESS'&&x.name==='Hydrographer')notes.push('如属专业水文测量，请同时核对 232212 Surveyor 的 ISNSW 途径 C。')
  if(a==='VETASSESS'&&x.name==='Physicist')notes.push('医学物理方向请单独查 ACPSEM。')
  specialist(x,a,fields,notes,links)
  credentialPaths(x,a,fields,notes,links)
  extendCriteria(x,a,fields,notes,links)
  if(a==='TRA'){
   for(const f of fields){
    if(['gate_TRA_host','gate_TRA_invite','gate_TRA_jrwa','gate_TRA_six','gate_TRA_progress','gate_TRA_onsite','gate_TRA_final','gate_TRA_finalPay'].includes(f.key)){
     const test=f.when
     f.when=p=>test(p)&&p.gate_TRA_stage!=='entry'&&!(p.gate_TRA_stage==='work'&&['gate_TRA_onsite','gate_TRA_final','gate_TRA_finalPay'].includes(f.key))
    }
   }
  }
  checks.forEach((t,j)=>fields.push({...yes('confirm'+i+'_'+j,t),...(a==='TRA'&&j===1?{when:p=>p.traPath!=='psa'}:a==='ISNSW'?{when:p=>!['internal','external'].includes(p.gate_ISNSW_stage)}:a==='AIQS'&&j===1?{when:p=>p.qsPath!=='qual'}:{})}))
  return {name,a,fields,notes,links:[...new Set(links)]}
 })
}

export function activeField(key,p){
 if(!specialistActive(key,p))return false
 if(['rplRecent','rplProjects'].includes(key))return p.acsPath==='rpl'
 if(key==='post')return p.acsPath==='post'
 if(key==='ds')return p.acsPath==='general'||p.acsPath==='post'
 if(key==='osType')return p.traPath==='os1'
 if(key==='osCert')return p.traPath==='os2'
 if(key==='jrpMonths'||key==='psa')return p.traPath==='jrp'
 if(key==='qsWork')return p.qsPath&&p.qsPath!=='qual'
 return true
}
export function evaluate(x,submitted,evidence,ledger){
 const result=[]
 for(const {a,name,fields,notes,links} of rules(x,evidence)){
  let p=submitted
  if(p.authority&&x.authorities.includes(p.authority)&&p.authority!==name)continue
  if(a==='VETASSESS')appendCQV(fields,p)
  const invalidDates=new Set()
  const {errors,values}=checkedInputs(fields,p)
  p=values
  const issues=[],details=[],branches=[]
  const minimum=(key,label,min,unit='个月')=>{
   if(!p[key]&&p[key]!==0){issues.push('待填 · '+label);return}
   if(!Number.isFinite(+p[key])||+p[key]<0){issues.push('数值无效 · '+label);return}
   if(min==null)return
   details.push(label+' '+p[key]+' / '+min+unit)
   if(+p[key]<min)issues.push(label+' 尚差 '+Number((min-p[key]).toFixed(8))+unit)
  }
  for(const f of fields){
   if(f.when&&!f.when(p)||!activeField(f.key,p))continue
   if(errors.has(f.key)){
    if(f.date)invalidDates.add(f.key)
    issues.push(errors.get(f.key))
    if(!f.branchOnly&&!['preOrder','specialAward'].includes(f.key))continue
   }
   if(f.key==='preOrder')continue
   if(f.branchOnly||f.key==='specialAward'){
    // Branch evaluators decide eligibility. Record the declaration once for the report.
    if(materialField(f))details.push((p[f.key]==='yes'?confirmed:p[f.key]==='no'?'未满足或缺件':'待核')+' · '+f.label)
    continue
   }
   if(f.date){
    const v=p[f.key]
    if(!v){if(!f.optional)issues.push('待填 · '+f.label)}
    else details.push(f.label+' · '+v)
   }else if(f.unit){
    if(f.optional&&!p[f.key])continue
    if(f.key==='vetListSize'&&+p[f.key]>0){details.push(f.label+' · '+p[f.key]+' MB');continue}
    if(f.key==='vetListSize'&&+p[f.key]===0){issues.push(f.label+' · 文件大小须大于零');continue}
    let threshold=f.min
    if(f.key==='cwaWork')threshold=x.name==='Welfare Worker'||p.cwaType==='non'?24:12
    if(f.key==='qsWork')threshold=({one:12,two:24,three:24,four:12})[p.qsPath]
    if(f.key==='imlWork')threshold=({yes:36,no:60})[p.imlDegree]
    if(f.key==='jrpMonths'&&p.gate_TRA_stage==='entry')threshold=0
    if(f.key==='jrpMonths'&&p.gate_TRA_stage==='work')threshold=6
    minimum(f.key,f.label,threshold,f.unit)
   }else if(f.values){
    if(f.optional&&!p[f.key])continue
    if(!Object.hasOwn(f.values,p[f.key]))issues.push('待选择 · '+f.label)
    else if(p[f.key]==='pending')issues.push(f.label+' · '+f.values.pending)
    else details.push(f.label+' · '+f.values[p[f.key]])
   }else if(p[f.key]!=='yes')issues.push((p[f.key]==='no'?'未满足或缺件':'待核')+' · '+f.label)
   else details.push((materialField(f)?confirmed:'自报已核')+' · '+f.label)
  }
  if(a==='VETASSESS')for(const page of x.pages)branches.push(...vetChecks(page,p))
  if(a==='Community Work Australia'){
   const level=x.name.startsWith('Welfare')?['Bachelor']:['Bachelor','Diploma']
   if(!level.includes(p.degree))issues.push('请核对学历最低等级')
   if(x.name!=='Welfare Centre Manager'&&p.cwaNow==='none')issues.push('近期实践证据不足')
   const r=ledger?.cwa
   if(r?.ready&&ledger.entries.length){
    const claims=r.management?{welfareTotal:r.total,welfareRole:r.five,welfareTwo:r.two}:{
     ...(['related','non'].includes(p.cwaType)?{cwaWork:r.total}:{}),
     ...(p.cwaNow==='current'?{gate_Community_current:r.active}:p.cwaNow==='recent'?{gate_Community_recent:r.recent}:{})
    }
    for(const [key,n] of Object.entries(claims))if(p[key]!=null&&p[key]!==''&&+p[key]!==n)issues.push(({welfareTotal:'高级管理',welfareRole:'近五年负责人',welfareTwo:'近两年负责人',cwaWork:'行业经验',gate_Community_current:'当前岗位',gate_Community_recent:'近期工作'})[key]+'申报与核实记录不同，请核对 '+p[key]+' / '+n+' 个月')
   }
   if(r?.placement?.hours&&p.gate_Community_youth&&+p.gate_Community_youth!==r.placement.hours)issues.push('申报实习时数与课程记录不同，请核对')
  }
  if(a==='AITSL'&&ledger?.teacher){
   const {stp,service}=ledger.teacher
   if(p.gate_AITSL_placements?.trim()){
    if(stp.rows.some(r=>r.reason))issues.push('实习明细有重复、矛盾或无法核实的记录，请逐段核对')
    for(const [v,n,label] of [[p.practice,stp.practice,'ITE'],[p.gate_AITSL_additional,stp.additional,'独立特教']]){
     if(v!=null&&v!==''&&+v!==n)issues.push(label+' 实习申报与分段记录不一致，请核实 '+n+' 天的计算依据')
    }
   }
   if(p.gate_AITSL_ses==='yes'&&service){
    if(service.unknown.days)issues.push('SES · 跨地区冲突 '+service.unknown.days+' 天，未分配至任何地区')
    if(!ledger.teacher.intervals.length)issues.push('SES · 尚无核实后的任教经历，请核对学校雇主信、资格日期及每周工时')
    details.push('SES 任教参考 · 澳洲 '+service.au.days+' 天 · 海外 '+service.off.days+' 天，实际积分另核')
   }
  }
  if(a==='AITSL'&&p.teachEnglish==='other'||a==='DAA'&&p.diet==='other')issues.push('该途径需由机构确认')

  if(a==='TRA'){
   const service=p.traPath==='msa'?ledger?.msa:['os1','os2'].includes(p.traPath)?ledger?.offshore:null
   if(service&&ledger.entries.length){
    for(const [i,j] of ledger.entries.entries()){
     if(!j.tradeBreaks||j.reference==='no')continue
     const label=(p.traPath==='msa'?'MSA':'OSAP')+' 第 '+(i+1)+' 段 · '
     if(j.tradeBreaks.issues.length)issues.push(...j.tradeBreaks.issues.map(v=>label+v))
     else details.push(label+'所列不计薪期间合并后 '+j.tradeBreaks.days+' 天，按证据和递交窗口排除后再比较并行工作')
    }
    for(const [key,n,label,period] of [['fte',service.total,'累计',service.daily?.total],['currency',service.currency,'近期',service.daily?.recent]]){
     if(p[key]!==''&&p[key]!=null&&+p[key]!==n)issues.push(label+'申报与核实工作记录不同，请核对 '+p[key]+' / '+n+' 个月')
     if(period?.dependsOnPartial)issues.push(label+'年资须确认不足月折算，按完整月为 '+period.wholeOnly+' 个月，折算后为 '+n+' 个月')
    }
   }
   if(p.traPath==='msa'){
    const [branch]=msaChecks({...p,msa:'yes'})
    const route=msaRoute(x,p)
    branch.issues.unshift(...route.issues)
    if(route.blocked)branch.title='MSA 不适用 · 仅供复核工时'
    branches.push(branch)
   }
   if(['os1','os2'].includes(p.traPath)){
    const route=offshoreRoute(x,p)
    if(route.need)minimum('fte',p.traPath==='os1'?'提名工种带薪全职等值月数':'提名及直接相关工种带薪全职等值月数',route.need)
    if(route.need)minimum('currency','近三年提名岗位全职等值月数',12)
    issues.push('核对 RTO 技术评估结果、资格取得地点及适用执照要求')
   }
   if(p.traPath==='jrp'&&!tradeRef(x).excluded){
    details.push('阶段核算只反映所填条件，邀请及最终认定须以 TRA 通知为准')
    const jr=ledger?.jrp
    if(jr?.rows.length){
     issues.push(...jr.issues,...ledger.warnings.filter(w=>w.startsWith('JRP ·')))
     if(jr.finalPayroll&&p.gate_TRA_stage==='final'){
      const v=jr.finalPayroll
      ;(v.matched?details:issues).push(v.label)
      issues.push(...v.issues.map(s=>'JRFA · '+s))
     }
     for(const s of jr.spr||[])(s.confirmed?details:issues).push('单位 '+s.id+' · '+s.reasons.join('、')+' · SPR '+(s.confirmed?'符合（本人已核实）':'待本人核实'))
    }
   }
  }
  if(a==='ACS'){
   const ds=fields.some(f=>f.key==='ds')
   if(p.acsPath==='general'){
    if(ds){
     const need=dataRequirement(p.degree,p.ds)
     if(!need)issues.push('请查 ACS 数据方向学历及课程适用性')
     else{
      details.push('数据方向 · '+(need.ten?'近十年 '+need.ten+' 个月或':'')+'累计 '+need.total+' 个月')
      const valid=(n,limit,max)=>Number.isInteger(+n)&&+n>=limit&&+n<=max
      if(!(need.ten&&valid(p.ten,need.ten,120))&&!valid(p.total,need.total,960))issues.push('数据方向相关工作月数不足或未确认')
      if(p.ten!==''&&p.total!==''&&+p.ten>+p.total)issues.push('近十年经验超过累计年资，请核对期间')
     }
    }else branches.push(...acsChecks({...p,aus:'no'}))
   }
   if(p.acsPath==='post'){
    if(p.aus!=='yes'||p.degree!=='Bachelor'||(ds?!postMajor(p.ds):p.ict!=='major')||p.field!=='related')issues.push('核对澳洲本科以上学历、相关主修及密切相关性')
    if(!['days','py'].includes(p.post))issues.push('待完成毕业后相关经验或 ACS Professional Year')
   }
   if(ds&&['general','post'].includes(p.acsPath)&&p.ds&&ledger?.dataStudy?.ds&&p.ds!==ledger.dataStudy.ds)issues.push('所报学科与所选学历的主辅修声明不符，请核对原件及 ACS 认定')
   if(p.acsPath==='rpl')minimum('total','相关有偿工作月数',72)
  }
  if(a==='MedBA'&&p.reg==='other')issues.push('当前证据不匹配本工具收录的 积分邀请医师注册途径，须复核')
  if(a==='ANMAC'&&p.nurse==='other'&&numberKey(x)==='411411')issues.push('海外登记护士请另核注册类别及 Full 适用性')
  if(a==='ANMAC'&&p.nurse==='none')issues.push('需核实可接受的注册记录及适用途径')
  if(accountant.includes(a)&&p['gate_'+a+'_scope']==='work'&&ledger?.accounting&&ledger.authority===a){
   const ac=ledger.accounting,claim=p['gate_'+a+'_months']
   details.push('会计工作核对 · '+ac.days+' 天 · 去重后约 '+ac.estimate+' 个月'+(ac.reached?' · 满一年参考日 '+ac.reached:''))
   if(ledger.entries.length&&claim!==''&&claim!=null&&+claim!==ac.total)issues.push('申报工作月数与逐段核实结果不一致，请核实可计期间及证明')
  }
  if(accountant.includes(a)&&p.degree!=='Bachelor')issues.push('确认本科以上学历等值或适用例外')
  if(a==='IML'&&ledger?.iml?.ready&&ledger.entries.length){
   const {count,totals}=ledger.iml
   details.push('IML · 逐日去重后 '+totals.days+' 天，目标管理岗 '+count.imlRole+' 个月，近期相关 '+count.imlRecent+' 个月')
   for(const [key,title] of [['imlWork','相关领域'],['imlRole','目标管理岗'],['imlRecent','近期相关工作']]){
    if(p[key]!=null&&p[key]!==''&&+p[key]!==count[key])issues.push('IML · '+title+'申报与逐日核算不一致，已核实 '+count[key]+' 个月')
   }
  }
  if(a==='IML'&&p.imlWork&&p.imlRole&&!['111111','111211','133211'].includes(numberKey(x))&&+p.imlWork<+p.imlRole)issues.push('目标管理职位月数不能超过含该职位的总月数')
  credentialGaps(x,a,p,issues,details)
  const courseHold=a==='ACS'&&(!fields.some(f=>f.key==='ds')||!!ledger?.dataStudy?.creditIssues?.length||ledger?.education?.selected==='')&&acsCourseCheck(p,ledger).issues.length>0
  if(courseHold)for(const branch of branches)branch.issues.unshift('先解决课程资料冲突，再核对该分支年资')
  if(a==='ACS'&&ledger?.acsService){
   const s=ledger.acsService
   details.push('ACS · 截至 '+s.until+'，合并后累计 '+s.total.months+' 个月，近十年 '+s.ten.months+' 个月。')
   if(s.complete){
    for(const [k,label] of [['total','累计'],['ten','近十年']]){
     if(k==='ten'&&p.acsPath!=='general')continue
     if(p[k]!=null&&p[k]!==''&&+p[k]!==s[k].months)issues.push('ACS · '+label+'申报与本人确认的任职区间计算值 '+s[k].months+' 个月不同，请核对日期或补列经历')
    }
    if(p.acsPath==='rpl'){
     if(s.exactEnd&&p.gate_ACS_recent==='past'&&p.gate_ACS_recentEnd&&p.gate_ACS_recentEnd!==s.exactEnd)issues.push('最近工作结束日与已核实记录 '+s.exactEnd+' 不一致')
     if(s.active&&p.gate_ACS_recent==='past'||s.exactEnd&&p.gate_ACS_recent==='current')issues.push('最近工作状态与已核实记录不同')
    }
   }
  }
  if(a==='ACS'){
   employmentIssues(ledger?.entries||[],p,issues,details)
   if(['general','rpl'].includes(p.acsPath)||p.acsPath==='post'&&p.post==='days'){
    for(const [i,j] of (ledger?.entries||[]).entries()){
     if(!j.acsBreaks||j.reference==='no')continue
     const label='ACS 工作第 '+(i+1)+' 段 · '
     if(j.acsBreaks.issues.length)issues.push(...j.acsBreaks.issues.map(v=>label+v))
     else{
      details.push(label+'所列休假合并后 '+j.acsBreaks.days+' 天，按各核算窗口排除，再合并重叠工作')
      if(!j.dayVerified)issues.push(label+'请核实扣除休假后的工作条件和证据')
     }
    }
   }
   if(p.acsPath==='post'&&p.post==='days'&&ledger?.entries?.length&&ledger.days?.verified){
    const days=ledger.days.verified.total
    details.push('ACS · 毕业后逐段核实并去重 '+days+' 天')
    if(p.gate_ACS_postDays!=null&&p.gate_ACS_postDays!==''&&+p.gate_ACS_postDays!==days)issues.push('ACS · 所报毕业后工作天数与逐段核实结果 '+days+' 天不同，请核对证明、日期及重叠期间')
   }
  }
  evaluateCriteria(x,a,p,issues,details,ledger,invalidDates)
  if(a==='Engineers Australia'&&ledger?.engineering?.rows.length){
   const e=ledger.engineering
   if(e.manager||p.gate_Engineers_employment==='yes'){
    if(e.rows.some(j=>j.issues.length&&ledger.entries?.[j.index-1]?.reference!=='no'))issues.push('工程任职记录仍有待核项目，请检查逐段证据或排除不申请核算的期间')
    if(e.overlapDays)issues.push('两类工程职务重叠 '+e.overlapDays+' 天，暂不重复认列')
    if(e.manager)for(const [key,title,total] of [['eaEng','专业工程',e.engineer],['eaManager','工程管理',e.management]]){
     if(p[key]!==''&&p[key]!=null&&Number(p[key])!==total)issues.push(title+'申报 '+p[key]+' 个月，按已核实日期试算 '+total+' 个月。请核实差额')
    }
   }
  }
  if(a==='MedBA'&&ledger?.med&&p.reg==='other'){
   const service=ledger.med
   issues.push(...service.issues)
   for(const row of service.rows)if(row.breaks?.length&&!row.reasons.length)details.push('监督执业第 '+row.index+' 段 · 剔除本岗位及全局休假共 '+row.absence+' 天')
   for(const [key,v] of Object.entries(service.inputs)){
    if(p[key]==null||p[key]==='')continue
    if(typeof v==='number'?Number(p[key])!==v:p[key]!==v){
     const title=fields.find(f=>f.key===key)?.label||'监督执业记录'
     issues.push(title+'与逐日核算不符 · 表单 '+p[key]+'，记录 '+v+'。请核对督导证明。')
    }
   }
  }
  if(a.startsWith('Legal')&&ledger?.admission?.certificates)issues.push(...ledger.admission.certificates.issues)
  if(['CMBA','PodBA'].includes(a)&&ledger?.registration)issues.push(...ledger.registration.evidence.certificateIssues)
  if(a==='ISNSW'&&ledger?.survey)issues.push(...ledger.survey.issues)
  if(a==='AIQS'&&ledger?.quantity)issues.push(...ledger.quantity.issues)
  if(a==='APC'&&ledger?.physio)issues.push(...ledger.physio.issues)
  if(a==='ACPSEM'&&ledger?.physics)issues.push(...ledger.physics.issues)
  if(a==='VETASSESS')regionalReport(p,issues,details)
  if(a==='VETASSESS')vetEvidenceReport(p,ledger?.entries,issues,details)
  if(a==='VETASSESS'&&ledger?.vet?.issues){
   issues.push(...ledger.vet.issues)
   for(const [i,row] of (ledger.vet.rows||[]).entries())if(row.scenario&&!row.verified&&branches[i])branches[i].issues.push('一般相关工作仅供前段试算，按职业专页核对的高度相关工作尚未满足分段要求')
   for(const [i,row] of (ledger.vet.rows||[]).entries())if(row.supplement&&branches[i])branches[i].issues.push(...row.supplement.issues)
   if(ledger.vet.degreeIssue)for(const branch of branches)branch.issues.unshift(ledger.vet.degreeIssue)
   for(const [i,j] of (ledger.entries||[]).entries()){
    if(j.vetBreaks&&!j.vetBreaks.issues.length&&j.reference!=='no'&&j.vetEligible!=='no')details.push('VETASSESS 第 '+(i+1)+' 段 · 所列休假合并后 '+j.vetBreaks.days+' 天，排除后再核对并行岗位工时')
   }
  }
  if(a==='VETASSESS'&&x.name==='Physicist'&&ledger?.work?.entries.some(j=>j.reasons.includes('医学物理师须另核 ACPSEM')))issues.push('医学物理师经历已排除，请核实提名方向')
  if(a==='AOPA'&&ledger?.aopa)issues.push(...ledger.aopa.issues)
  if(a==='OTC'&&ledger?.ot)issues.push(...ledger.ot.issues)
  if(a==='SPA'&&ledger?.speech)issues.push(...ledger.speech.issues)
  if(a==='DAA'&&ledger?.dietitian)issues.push(...ledger.dietitian.issues)
  if(a==='AVBC'&&ledger?.veterinary)issues.push(...ledger.veterinary.issues)
  if(a==='AACA'&&ledger?.architecture)issues.push(...ledger.architecture.issues)
  if(a==='ANZSNM'&&ledger?.nuclear)issues.push(...ledger.nuclear.issues)
  if(a==='CASA')issues.push(...(ledger?.flying?.conflicts||['须按送件日逐段核实五年职业飞行经历']))
  if(a==='ADC'&&ledger?.dental)issues.push(...ledger.dental.conflicts)
  result.push({name,issues,details,materials:materialRows(fields,p,activeField),...(courseHold?{courseHold}:{}),notes:a==='TRA'&&p.traPath==='psa'?notes.filter(psaNote):notes,branches,links})
 }
 return result
}


function specialist(x,a,fields,notes,links){
 const code=numberKey(x)
 if(a==='ANMAC'){
  links.push('https://anmac.org.au/skilled-migrants/full-skills-assessment')
  if(['254499','254111','411411'].includes(code))fields.push(num('fullMonths','Full · 近五年提名方向带薪月数',3),num('fullHours','Full · 对应带薪工作小时数',260,'小时'))
  if(!['254499','254111','411411'].includes(code)){
   fields.push(num('rnMonths','近五年指定护理领域有专业推荐信证明的带薪月数',3))
   fields.push(num('rnHours','以上工作对应的带薪小时数',260,'小时'))
   notes.push('专业推荐信须对应提名代码。注册护士无相应专科经历时另核 254499。')
  }
  for(const f of fields)if(['rnHours','fullHours'].includes(f.key)){f.step=0.01;f.max=44640}
 }
 if(a==='Engineers Australia'){
  if(code==='133211'){
   fields.push(num('eaEng','专业工程师工作月数',60),num('eaManager','工程管理工作月数',24),yes('eaEvidence','已申请相关工作评估并备妥上级认可的组织架构'))
  }else fields.push(option('eaRoute','工程评估途径',{aus:'澳洲认可课程',wash:'Washington Accord',syd:'Sydney Accord',dub:'Dublin Accord',cdr:'CDR'}))
  const episode=num('episodes','CDR · 已完成的职业事例',3,'篇'),cpd=yes('cpd','CDR · 已提供持续发展记录及与能力单元对应的总结表')
  if(code!=='133211')episode.when=cpd.when=p=>p.eaRoute==='cdr'
  fields.push(episode,cpd)
 }
 if(a==='AITSL'){
  fields.push(option('teachEnglish','教师英语依据',{study:'指定国家合资格四年高等教育，含教师教育',ielts:'Academic IELTS',other:'其他情况需复核'}))
  notes.push('学习途径核对澳、新、英、美、加、爱尔兰共和国合资格院校与课程。考试途径核对申请前三年内同一成绩单，听说各 8，读写各 7。')
  for(const [k,t,n] of [['L','听力',8],['S','口语',8],['R','阅读',7],['W','写作',7]])fields.push(num('ielts'+k,'Academic IELTS · '+t,n,'分'))
  fields.push(yes('ieltsDate','四项来自同一份合资格成绩单，考试在申请前三年内'))
 }
 if(a==='Community Work Australia'){
  const path=x.name.toLowerCase().replace('disabilities','disability').replaceAll(' ','-')
  links.push('https://www.communitywork.org.au/occupation/'+path)
  if(path==='welfare-centre-manager'){
   notes.push('核对 AQF 7 相关资格。管理经验的回溯期在专页同时提及五年和两年，需向机构确认。')
   fields.push(num('welfareTotal','取得学历后行业经验月数',36),num('welfareRole','其中近五年福利中心管理经验月数',12),num('welfareTwo','其中近两年福利中心管理经验月数',12))
  }else{
   const general=path==='community-worker'||path==='welfare-worker'
   const types={approved:'专页认可可通过实习满足行业经验的课程',related:general?'其他符合要求的相关课程':'相关专业方向课程'}
   if(general||path==='youth-worker')types.recognised='获认可的同等专业认证课程及实习'
   if(!general)types.non='相关但非专门方向课程'
   notes.push('最低层级按 '+(path==='welfare-worker'?'AQF 7':'AQF 5')+' 核对，另查具体课程条件。行业经验按学历后近四年带薪、相应服务场景及技能层级核算。近期性单独判断。')
   fields.push(option('cwaType','按职业页确认的课程类型',types),num('cwaWork','学历后近四年适用经验月数',null),option('cwaNow','近期实践依据',{study:'取得适用学历未满四年',current:'目前相关岗位至少三个月全职等值',recent:'近十八个月至少六个月相关工作',none:'均不符合'}))
  }
 }
 if(a==='DAA')fields.push(option('diet','营养师评估依据',{aus:'澳洲认证课程',dsr:'海外学历 · DSR 各阶段',ontario:'加拿大安大略 CDO 互认',nz:'新西兰 NZDB 互认',return:'澳洲恢复 APD 考试途径',other:'其他情况需复核'}))
 if(a==='APC')fields.push(option('physio','物理治疗资格',{au:'获批澳洲课程',cert:'APC Final Certificate',equivalent:'旧制 Certificate of Substantial Equivalence of Qualification',interim:'仅持 Interim Certificate',nz:'新西兰获认证当地课程及现行无条件执业证',work:'新西兰现行无条件执业证与工作经历'}),num('nzMonths','新西兰无条件物理治疗工作月数',24))
 if(a==='AASW')fields.unshift(option('socialRoute','社工资格取得途径',socialRoutes))
 if(a==='VETASSESS'&&x.pages.some(pg=>pg.paths.some(r=>r.pre))){
  notes.push('如采用资历前工作分支，须核实前段资格经验与后段至少一年高度相关经验的先后顺序，不能重复计算。')
  fields.push(yes('preOrder','累计分支 · 已核实资格经验在先、近期高度相关工作在后且不重叠'))
 }
}
function specialistActive(key,p){
 if(key==='aceAward')return p.gate_ACECQA_path!=='dual'&&!(p.gate_ACECQA_path==='list'&&p.gate_ACECQA_parchment==='letter')
 if(key.startsWith('full'))return p.nurse==='other'
 if(key.startsWith('ielts'))return p.teachEnglish==='ielts'

 if(['placements','placementHours'].includes(key))return p.socialRoute==='overseas'
 if(key==='nzMonths')return p.physio==='work'
 if(key==='cwaWork')return ['related','non'].includes(p.cwaType)
 return true
}


function credentialPaths(x,a,fields,notes,links){
 const code=numberKey(x)
 if(a==='ACECQA'){
  links.push('https://www.acecqa.gov.au/media/28616')
  const leader=x.name.includes('group leaders')
  if(leader)fields.push(num('leaderWork','受监管机构取得资格后组长全职等值月数',12),num('leaderRecent','其中近三年月数',6))
  const degree=leader||code==='134111'?'认可的教育照护 Diploma 以上（组长须幼教方向）':code==='241111'?'认可的 ECT 资格或等值认定':code==='421114'?'CHC50221、CHC40221、CHC30221、10983NAT 或获等值认定的资格':'认可的幼教 Certificate III 或以上资格'
  fields.push(yes('aceAward',degree))
 }
 if(a==='CASA')fields.push(option('pilot','所持 CASA 执照（对应 '+x.name+'）',{commercial:'CPL',transport:'ATPL',foreign:'仅有境外资格或其他执照'}),{...num('aviation','有效航空英语 AELP 等级',4,'级'),max:6},yes('security','已通过 CASA 所需的航空安全背景审查'))
 if(a==='AMSA'&&x.name==='Marine Surveyor'){
  fields.push(num('marine','取得学位后相关专业经验月数',96))
  notes.push('船舶检验师按适用学位与学位后经验核对，海上服务期要求不适用于此类别。')
 }
 if(a==='AMSA'&&x.name!=='Marine Surveyor')fields.push(yes('seaService','可证明有效 STCW 适任证书及对应职级、时段的海上服务记录'))
 if(a==='APharmC')fields.push(option('pharm','药剂学位与注册情况',{comp:'Competency · 四国学历或审定及注册',intl:'International Student · 澳新认可课程',knowledge:'Knowledge · 其他国家学历或 CAOP 转入',nz:'Trans-Tasman · 新西兰注册药师路径',update:'重发或更新既有 SAO',other:'其他情形'}))
 if(a==='AACA')fields.push(option('arch','建筑学资格路径',{verify:'澳、新、港、新加坡在认证清单内的课程',overseas:'OQA · 海外建筑资格',stage2:'OQA · 旧制第二阶段',uk:'英国 ARB Part 1 和 2',epa:'EPA · 海外资格',localEPA:'EPA · 澳洲资格',renew:'移民评估续期',other:'其他或澳洲未认证课程'}))
 if(a==='APS')fields.push(option('psych','心理学资格证据',{degree:'按澳洲六年心理学教育序列核对等值',reg:'持有无条件一般注册',other:'其他或待评定'}))
 if(a==='CMBA')fields.push(yes('cmReg','持有对应专业的一般注册证明，已核对注册分区'))
 if(a.startsWith('Legal'))fields.push(yes('admitted','持有澳洲州或领地律师执业准入证明'))
}
function credentialGaps(x,a,p,issues,details){
 if(a==='ACECQA'){
  if((x.name.includes('group leaders')||x.name==='Child Care Centre Manager')&&!['Bachelor','Diploma'].includes(p.degree))issues.push('请核对认可的 Diploma 或以上资格')
 }
 if(a==='CASA'&&p.pilot==='foreign')issues.push('须先核实境外资格转换及 CASA 执照')
 if(a==='APS'&&p.psych==='other')issues.push('尚无已确认的等值教育或一般注册依据')
 if(a==='APharmC'){
  const route=({comp:'Competency Stream',intl:'International Student Stream',knowledge:'Knowledge Stream',nz:'NZ Registered Pharmacist Stream',update:'Updated SAO'})[p.pharm]
  if(route)details.push('核对 '+route+' 适用性与考试要求')
  else issues.push('须核实学历地和注册地组合所适用的途径')
 }
 if(a==='AACA'&&p.arch==='other')issues.push('不能直接套用认证课程验证，另核 OQA 或其他适用路径')
}

