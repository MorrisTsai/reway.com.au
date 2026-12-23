import {acsCourseCheck} from './acs-credits.js'
import {osteoFields} from './osteopathy.js'
import {chiroFields} from './chiro.js'
import {surveyFields,surveyChecks} from './survey.js'
import {quantityFields,quantityChecks} from './quantity.js'
import {physioFields,physioChecks} from './physio.js'
import {physicsFields,physicsChecks} from './physics.js'
import {aopaFields,aopaChecks} from './aopa.js'
import {otFields,otChecks} from './occupational.js'
import {speechFields,speechChecks} from './speech.js'
import {dietFields,dietChecks} from './dietetics.js'
import {veterinaryFields,veterinaryChecks} from './veterinary.js'
import {architectureFields,architectureChecks} from './architecture.js'
import {nuclearFields,nuclearChecks} from './nuclear.js'
import {aviationFields,aviationChecks} from './aviation.js'
import {dentalFields,dentalChecks} from './dental.js'
import {pharmacyFields,pharmacyChecks} from './pharmacy.js'
import {naatiFields,naatiChecks} from './naati.js'
import {imagingFields,imagingChecks} from './imaging.js'
import {labFields,labChecks} from './laboratory.js'
import {psychFields,psychChecks} from './psychology.js'
import {careFields,careChecks} from './childcare.js'
import {socialFields,socialChecks} from './social.js'
import {communityFields,communityChecks} from './community.js'
import {managementFields,managementChecks} from './management.js'
import {accountingFields} from './accounting.js'
import {offshoreFields,offshoreChecks} from './offshore.js'
import {medicalFields,medicalChecks} from './medical.js'
import {teacherFields,teacherChecks} from './teacher.js'
import {engineeringFields,engineeringChecks} from './engineering.js'
import {nurseFields,nurseChecks} from './anmac.js'
import {acsFields,acsDetails} from './acs-policy.js'
import {credentialFields,credentialChecks} from './credentials.js'
import {tradeFields,tradeChecks,tradeRef,matchTraining} from './trade.js'
export const validitySources={
 "APC": "physiocouncil.com.au/international-physiotherapists/assessment-for-skilled-migration",
 "TRA": "www.tradesrecognitionaustralia.gov.au/help/trades-recognition-australia-tra-faqs",
 "AACA": "aaca.org.au/changes-to-the-validity-period-of-the-skills-migration-assessment/",
 "ACPSEM": "www.acpsem.org.au/ccms.r?TenID=ACPSEM&pageid=10133",
 "ADC": "www.adc.org.au/internationally-qualified-dental-practitioners/dentists/skills-assessment/",
 "AMSA": "www.amsa.gov.au/qualifications-training/stcw-international-certificates/use-overseas-certificate-australia/migration-skills-assessment",
 "AOAC": "osteopathiccouncil.org.au/wp-content/uploads/2021/12/QSAC_Assessment_Policy_Edits_UPDATED_20211206.pdf#page=7",
 "APS": "psychology.org.au/website-policies/aps-assessments-terms-and-conditions?aliaspath=%2FSpecial-pages%2FAPS-Assessments-Terms-and-Conditions",
 "CCEA": "www.ccea.com.au/s/CCEA-Candidate-Guide-Web_vFinal.pdf#page=11",
 "IPA": "www.publicaccountants.org.au/migration-assessments/skilled-employment-assessments/",
 "OCANZ": "ocanz.org/wp-content/uploads/2026/11/ASSESS2.pdf#page=3",
 "ACS": "www.acs.org.au/msa/infohub/assessment-process.html",
 "VETASSESS": "www.vetassess.com.au/skills-assessment-for-migration/professional-occupations/renewal-of-full-skills-assessment",
 "ANMAC": "anmac.org.au/skilled-migrants/full-skills-assessment",
 "Engineers Australia": "www.engineersaustralia.org.au/migrants/migration-skills-assessment",
 "AIMS": "aims.org.au/Web/Services/Qualification-Assessment.aspx",
 "AIQS": "www.aiqs.com.au/migration-skills-assessments",
 "ISNSW": "www.surveyors.org.au/index.cfm/resources/migration-assessments/frequently-asked-questions-faqs/",
 "AASW": "my.aasw.asn.au/file-asset/069RG000006OqYNYA0#page=8",
 "CAANZ": "www.charteredaccountantsanz.com/migration-skills-assessment/faqs-and-resources",
 "CPAA": "www.cpaaustralia.com.au/migration-services/migration-to-australia/australia-migration-assessment-outcome-and-advice",
 "AITSL": "www.aitsl.edu.au/teacher-migration-services/skills-assessments/after-the-assessment",
 "NAATI": "www.naati.com.au/migration-assessments/",
 "IML": "managersandleaders.com.au/migration-skills-assessment/skills-assessment-guide/",
 "Community Work Australia": "www.communitywork.org.au/skills-assessment/skills-assessment-faqs",
 "ACECQA": "www.acecqa.gov.au/help/faq",
 "APharmC": "www.pharmacycouncil.org.au/pharmacist/skills-assessment/sao-validity-change-faqs/",
 "AVBC": "avbc.asn.au/for-veterinarians/skills-assessment-for-migration/skills-assessment-renewal/",
 "DAA": "dietitiansaustralia.org.au/working-dietetics/skills-recognition-australia/process-overseas-educated-dietitians",
 "OTC": "otcouncil.com.au/practitioner-assessment/assessment-for-migration/",
 "SPA": "www.speechpathologyaustralia.org.au/Common/Uploaded%20files/Smart%20Suite/Smart%20Library/33d8a007-7753-43b0-8f21-a78886cec0b4/Employing%20or%20engaging%20a%20speech%20pathologist-%20Information%20Sheet%20%20April%202024.pdf#page=4"
}
// Some published periods cover only one pathway. All other pathways
// need an explicit expiry or a personal check of the outcome letter.
const letterReview=(a,get=()=>undefined)=>['ANZSNM','AOPA','CASA'].includes(a)
 ||a==='ASMIRT'&&get('route')!=='nz'
 ||a==='AOAC'&&!(get('basis')==='pending'&&['cap','spa'].includes(get('route')))
const twoYear=new Set(['ACS','AIQS','ISNSW','ANMAC'])
// Each branch has a local namespace. Predicates are shared by the form and evaluator.
// A claim about an external decision is evidence to review, never a computed approval.
export function extendCriteria(x,a,fields,notes,links){
 const prefix='gate_'+a.split(' ')[0]+'_'
 const field=(key,label,props={},when)=>fields.push({key:prefix+key,label,...props,when})
 const choose=(key,label,values,when)=>field(key,label,{values},when)
 const yes=(key,label,when)=>field(key,label,{},when)
 const min=(key,label,n,unit,when,max,step)=>field(key,label,{min:n,unit,max,step},when)
 const is=(key,...v)=>p=>v.includes(p[prefix+key])
 const link=url=>links.push('https://'+url)
 const exam=(scores,validity,overall=null,when,version='Academic IELTS')=>{
  choose('language','英语证明途径',{test:version,other:'其他考试、教育或适用豁免，另核原文'},when)
  const active=p=>(!when||when(p))&&is('language','test')(p)
  for(const [i,label] of ['听力','阅读','写作','口语'].entries())min('band'+i,version+' · '+label,scores[i],'分',active,9,0.5)
  if(overall)min('overall',version+' · 总分',overall,'分',active,9,0.5)
  yes('valid',validity,active)
  yes('alternate','已有机构接受的其他语言成绩或适用豁免依据',p=>(!when||when(p))&&is('language','other')(p))
 }
 const seven=[7,7,7,7]
 if(['IPA','CPAA','CAANZ'].includes(a)){
  accountingFields(a,{choose,yes,is,min,field,links,notes})
  if(a==='CAANZ')link('www.charteredaccountantsanz.com/migration-skills-assessment/skills-assessment-requirements/english-language-requirement')
  if(a==='CPAA')link('www.cpaaustralia.com.au/migration-services/migration-to-australia/english-language-proficiency')
  exam(seven,a==='IPA'?'已核对 IPA 考试有效期及适用的重考报告':'申请前三年内、可核验的正式成绩，已核实重考规则',a==='CAANZ'?7:null)
 }
 if(x.visas.some(k=>['189','190','491S','491F'].includes(k))){
  for(const [k,path] of [['189','skilled-independent-189/points-tested'],['190','skilled-nominated-190'],['491S','skilled-work-regional-provisional-491/application']]){
   if(x.visas.includes(k)||k==='491S'&&x.visas.includes('491F'))link('immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/'+path)
  }
  const proof=a==='MedBA'||a.startsWith('Legal')||['CMBA','PodBA'].includes(a)
  const inviteScope=p=>a!=='TRA'||p.traPath!=='psa'
  const atInvite=p=>inviteScope(p)&&is('timing','yes')(p)
  const scope=x.visas.filter(v=>['189','190','491S','491F'].includes(v)).map(v=>v.slice(0,3))
  const title=[...new Set(scope)].join(' / ')+' · 是否已有邀请日期可核对'
  field('timing',title,{values:{yes:'已知或模拟日期',no:'暂不核对时间'},optional:a==='VETASSESS'},inviteScope)
  if(validitySources[a])link(validitySources[a])
  field('inviteDate','邀请日或模拟日期',{date:true},atInvite)
  field('invitationEnd','邀请信所列递交截止日（选填，以信上时间为准）',{date:true,optional:true},atInvite)
  if(a!=='AOAC')field('visaDay','本次邀请的实际或预计签证递交日（选填）',{date:true,optional:true},atInvite)
  if(a==='TRA'){
   choose('outcomeType','用于积分邀请的评估结果',{msa:'MSA 正式合适结果',os:'TRA 核准 RTO 的 OSAP 移民评估结果',jrp:'完成 JRP 后的合适结果函',other:'仅持临时函、阶段通知或尚无正式结果'},atInvite)
   notes.push('TRA 或核准 RTO 的移民评估从正式结果签发日核对三年上限。PSA、JRE 登记和 JRWA 现场评估不能代替最终函。')
  }
  if(a==='APC')notes.push('APC 技能评估证书本身不设截止日。积分邀请仍核对内政部三年上限。请勿填写临时注册证书的期限。')
  if(a==='APS')notes.push('APS 学历声明本身的有效期与积分邀请不同。请使用移民评估结果日期，并核对内政部期限。')
  if(a==='AMSA')notes.push('积分邀请核对最终移民评估函。临时函仅用于口试环节。')
  if(a==='ASMIRT'&&x.name!=='Sonographer')link('asmirt.org/wp-content/uploads/2025/07/OQAP-SOQ-App-recognised-programs-2025.pdf')
  const hasOutcome=p=>atInvite(p)&&!(a==='TRA'&&is('outcomeType','other')(p))
  field('issued',a.startsWith('Legal')?'邀请日所用准入或执业证明生效日':proof?'注册或准入生效日':a==='AIMS'?'原始第一阶段结果信签发日（后续考试不重置期限）':a==='AIQS'?'最新有效评估信签发日':a==='TRA'||a==='AMSA'?'最终移民评估函签发日':a==='CCEA'?'Stage 1 移民结果函签发日':'评估签发日',{date:true},hasOutcome)
  field('expiry',a==='APC'?'如评估信另列截止日才填写（请勿填临时证书期限）':'证明截止日（无明确截止日可留空）',{date:true,optional:true},hasOutcome)
  if(letterReview(a))yes('letterLimit','已核对本次评估信和机构规定，未列短于三年的期限（如有更短期限请填写截止日）',p=>hasOutcome(p)&&!p[prefix+'expiry']&&letterReview(a,k=>p[prefix+k]))
  if(!proof)notes.push('2026 年 12 月 16 日起递交的申请，合适的评估须在发出邀请当天结束前签发，之后才取得的不符合要求。更早递交的申请另核 60 天邀请期。','评估一般以签发后三年为上限。部长可以为指定职业另定期限或不设期限，请按提名职业查核。')
  if(twoYear.has(a))notes.push(a+' 评估信按签发日起两年核对，原信另列更短期限时以较早日期为准。')
  else if(!proof&&!['AITSL','SPA','TRA'].includes(a))notes.push('积分邀请核对以三年为上限。评估信或机构规定的期限如更短，须按较早日期核对。')
 }
 if(a==='MedBA')medicalFields(x,{field,choose,yes,min,is,notes,link})
 credentialFields(x,a,{field,choose,yes,min,is,notes,link})
 if(a.startsWith('Legal')){
  yes('invited','积分制邀请时已获澳洲州或领地律师准入',is('timing','yes'))
  choose('proof','准入文件',{certificate:'Admission Certificate',practice:'主管机构执业证书',pending:'尚未取得'})
 }
 if(a==='CMBA'||a==='PodBA'){
  yes('general','可提供现行一般注册证书，专业类别与 '+x.name+' 一致')
  yes('board','已核对签发机构、注册生效日和限制条件')
 }
 if(a==='AOAC')osteoFields({field,choose,min,yes,is,link,notes})

 if(a==='CCEA')chiroFields({field,choose,min,yes,is,link,notes})
 if(a==='ADC')dentalFields(x,{choose,field,min,yes,is,notes,links})
 if(a==='ANZSNM'){
  nuclearFields({field,choose,yes,min,is,notes,links})
  choose('register','现行注册',{au:'澳洲 MRPBA',nz:'新西兰 NZMRTB，另核澳洲移民证明',pending:'尚未取得'})
  yes('migration','GSM · 可提交澳洲 MRPBA 注册证明')
  yes('transcript','成绩单列明科目、时数、考试和临床训练')
 }
 if(a==='ISNSW')surveyFields({field,choose,min,yes,notes,links})
 if(a==='OCANZ'){
  choose('route','澳洲注册状态',{au:'已在澳洲验光委员会注册',other:'未在澳洲注册'})
  yes('cert','可提交澳洲注册记录',is('route','au'))
  yes('other','已按未注册申请流程核实认可学历或所需能力考试',is('route','other'))
 }
 if(a==='ACS'){
  for(const k of ['qualifications-evidence','experience-evidence','employment-references','payment-evidence','professional-currency-evidence'])link('www.acs.org.au/msa/infohub/'+k+'.html')
  acsFields(x,{field,choose,yes,min,is,notes,links})
  const ordinary=!fields.some(f=>f.key==='ds')
  if(ordinary){
   const degree=p=>['post','general'].includes(p.acsPath)
   choose('study','按课程时长核对 ICT 占比',{b3:'标准三年学士',bLong:'超过三年学士 · 核实三年等值范围',d1:'一年文凭',d2:'两年文凭',dLoad:'文凭、高级文凭或副学士 · 按全年学分',pg:'标准两年研究生课程',au12:'澳洲 12 科研究生课程',auPg:'澳洲其他非标准研究生课程',short:'不足一年的文凭',accredited:'认证课程，另核相关性',other:'其他或由 ACS 认定的例外'},degree)
   const standard=p=>degree(p)&&!is('research','thesis')(p)&&is('study','b3','bLong','d1','d2','dLoad','pg','au12','auPg')(p)
   const longer=p=>standard(p)&&is('study','bLong')(p)
   min('equivalentTotal','三年等值总学分（按换算依据填写）',0.01,'学分',longer,100000,0.01)
   yes('equivalentProof','已核实成绩单、AQF 7 三年等值课程范围及逐科学分换算，两项比例均按该范围填写',longer)
   notes.push('超过三年的学士按三年等值范围核算。请依据可核实的换算资料逐科填写等值学分，不可自行选择最有利的三年。无换算依据时请向 ACS 核实。')
   const load=p=>standard(p)&&is('study','dLoad')(p)
   min('awardCredits','所选资格全部学分（含非 ICT 科目）',0.01,'学分',load,100000,0.01)
   min('yearCredits','校方规定的一个全日制学年学分（同一单位）',0.01,'学分',load,100000,0.01)
   yes('loadProof','已核对校方全年学分、完整成绩单及学分单位一致',load)
   min('ratio','全部课程中的 ICT 占比',null,'%',standard,100,0.01)
   min('related','ICT 内容中与职业密切相关的比例',null,'%',p=>standard(p)||degree(p)&&is('study','accredited')(p)&&!is('research','thesis')(p),100,0.01)
   notes.push('ICT 主修参考值 · 标准三年学士 33%，一年文凭 100%，其他文凭学制按一个完整学年的 ICT 学分核对。两年文凭和标准两年研究生 50%，澳洲 12 科研究生 67%。本科以上辅修至少为相应主修要求的三分之二。密切相关性核对 ICT 内容中的 65%。课程层级和内容仍须 ACS 认定。')
  }
  const work=p=>['general','rpl'].includes(p.acsPath)||p.acsPath==='post'&&p.post==='days'
  min('hours','申报工作期间最低带薪周工时',20,'小时',work,168,0.5)
  choose('mode','工作证明类型',{staff:'受雇',agency:'劳务派遣',self:'自雇',unavailable:'无法取得工作证明',freelance:'自由职业或独立承包',mixed:'混合经历 · 在工作记录逐段选择',pending:'其他特殊情形，须另核'},work)
  min('rpl','RPL · 近两年专业时效性证明',2,'种',p=>p.acsPath==='rpl')
 }
 if(a==='TRA'){
  link('www.tradesrecognitionaustralia.gov.au/osap-nominated-occupations-countries-and-sars')
  link('www.tradesrecognitionaustralia.gov.au/programs-job-ready-program/job-ready-workplace-assessment')
  link('www.tradesrecognitionaustralia.gov.au/b-submitting-evidence-employment')
  offshoreFields(x,{choose,yes,field,is,links,notes})
  tradeFields(x,{choose,yes,min,field,is,notes,links})
  const entry=osap[x.codes['2013']||x.codes['2022']]
  choose('visa','申请类别',{ordinary:'一般技术移民，另核澳洲毕业生适用项目',v482:'482',v485:'485',other:'其他或特殊豁免'},p=>!!entry&&!['psa','jrp'].includes(p.traPath)||p.traPath==='msa')
  if(entry){
   if(entry!=='*')choose('passport','护照签发国家或地区（按本职业列出）',{...Object.fromEntries(entry.map(v=>[v,v])),other:'不在上述名单'},p=>!['psa','jrp'].includes(p.traPath)&&is('visa','ordinary')(p))
   notes.push(entry==='*'?'TRA 将本职业列为持牌工种，所有护照均须核查 OSAP，482 和 485 另查。':'按所持护照和提名代码核对 TRA 的 OSAP 指定表。未匹配不等于豁免。')
  }else notes.push('本快照的 OSAP 指定表未匹配此代码。应先核对 TRA 的具体项目。')
  yes('template','MSA · 每段受雇已取得 Employer Template 或适用自雇材料',p=>p.traPath==='msa')
  yes('pay','MSA · 各段均有符合工作所在地要求的可核实薪酬证明',p=>p.traPath==='msa')
  if(entry)yes('training','OSAP 1 · 正式培训可提供课程和结业证明',p=>p.traPath==='os1'&&['lf','nf'].includes(p.osType))
  yes('rto','OSAP · 已取得获批 RTO 对应工种和申请路径的确认',p=>['os1','os2'].includes(p.traPath))
  if(!tradeRef(x).excluded){
   const jrp=p=>p.traPath==='jrp'
   min('host','JRWA · 线上登记该雇主后在其处工作月数',1,'个月',jrp)
   yes('invite','JRWA · 已获 TRA 邀请并提交合资格工作证据',jrp)
   yes('onsite','JRP · 已通过工作场所评估',jrp)
   yes('duration','JRP · 已核实 JRE 起算日及三年计划期限',jrp)
  }
 }
 if(a==='Engineers Australia')engineeringFields(x,{field,yes,choose,min,is,notes,links})
 if(a==='IML'){
  managementFields(x.codes['2013'],{field,choose,yes,min,is,link,notes})
  if(['111111','111211','132311'].includes(x.codes['2013']))min('staff','组织员工总数（仅用于提示规模风险）',null,'人',null,10000000)
  yes('chart','组织架构图能确认当前职位、上下级及管理权限')
  yes('overlap','重叠工作时段已去重，申报经历在近十年内')
  yes('evidence','管理职责、薪酬证据及推荐人资料可逐段核验')
 }
 if(a==='Community Work Australia')communityFields(x.codes['2013'],{choose,field,min,yes,is,notes,link})
 if(a==='AITSL')teacherFields(x.codes['2022']||x.codes['2013'],{field,choose,yes,min,is,notes,links})
 if(a==='ANMAC')nurseFields(x.codes['2022']||x.codes['2013'],{choose,yes,field,min,link,notes})
 if(a==='AASW')socialFields({choose,field,min,yes,is,notes,links})
 if(a==='AIQS')quantityFields({field,choose,min,yes,notes,links})
 if(a==='AIMS')labFields(x,{choose,field,min,yes,is,notes,links})

 if(a==='AACA')architectureFields({field,choose,yes,min,is,notes,links})
 if(a==='APS')psychFields(x,{choose,field,min,yes,is,notes,links})
 if(a==='AVBC')veterinaryFields({field,choose,yes,min,is,notes,links})
 if(a==='AOPA')aopaFields({field,choose,min,yes,notes,links})
 if(a==='APharmC')pharmacyFields(x,{choose,field,min,yes,is,notes,links})
 if(a==='NAATI')naatiFields(x,{choose,field,min,yes,is,notes,links})
 if(a==='ASMIRT')imagingFields(x,{choose,field,min,yes,is,notes,links})
 if(a==='SPA')speechFields({field,choose,min,yes,notes,links})
 if(a==='OTC')otFields({field,choose,min,yes,notes,links})

 if(a==='TRA'){
  link('www.tradesrecognitionaustralia.gov.au/download/169/migration-skills-assessment-program-guidelines/519/migration-skills-assessment-applicant-guidelines/pdf#page=10')
  const msa=p=>p.traPath==='msa'
  if(!x.lists?.some(k=>['MLTSSL','STSOL'].includes(k))){
   const rol=x.lists?.includes('ROL')
   notes.push(rol?'ROL 在通用评估标准内，但 MSA 专项指南只列 MLTSSL 与 STSOL，须向 TRA 核实适用性。':'仅见 CSOL，请核对 2022 职业版本、具体签证和指定评估项目。')
   yes('listReview',(rol?'ROL':'CSOL')+' · 已另获 TRA 本项目适用性确认',msa)
  }
  choose('qualificationProof','MSA · 资格原件',{award:'已取得完整学历或学徒资格',pending:'仅有执照、未完成的课程、短训、无薪经历或无正式培训佐证的测试'},msa)
  yes('transcript','已提供资格证书、含培训起止日期及学习内容的成绩单和适用学徒文件',msa)
  yes('direct','已核对培训和实际工作均直接对应提名工种',msa)
  field('submission','MSA · 申请日或模拟日期（未填时采用最后完整月）',{date:true,optional:true},msa)
  notes.push('MSA 累计月数按当地全职标准折算。申请前 3 年的近期经验按每周 38 小时另算。海外自雇每年分别核实，其余按工作段核实。')
  link('www.tradesrecognitionaustralia.gov.au/help/migration-skills-assessment-msa-faqs')
  for(const [key,label,n] of [['employee','受雇 · 每段',2],['auSelf','澳洲自雇 · 每段',3],['offSelf','境外自雇 · 每年',3]]){
   choose(key,label+'是否有申报经历',{yes:'有',no:'无'},msa)
   min(key+'Docs',label+'可提交的最少合规薪酬证据类别（工资单须三张才计一类）',n,'种',p=>msa(p)&&is(key,'yes')(p))
  }
 }

 if(a==='ACPSEM')physicsFields({field,choose,min,yes,notes,links})
 if(a==='AMSA'){
  if(x.name==='Marine Surveyor')yes('award','可提供合资格海事测量相关学位及学位后专业履历')
  else{
   choose('issuer','适任证书来源',{au:'AMSA',other:'合资格的海外 STCW 签发机构',pending:'无有效适任证书'})
   yes('service','已按相应职级核实海龄时段及海上服务证明')
   yes('oral','已确认 AMSA 口试安排或同级续期条件')
  }
 }

 if(a==='OCANZ'){
  link('ocanz.org/wp-content/uploads/2026/11/ASSESS2.pdf')
  yes('coe','未注册途径 · 已通过 COE',is('route','other'))
 }
 if(a==='DAA')dietFields({field,choose,yes,min,is,notes,links})
 if(a==='APC')physioFields({field,choose,min,yes,notes,links})
 if(a==='ACECQA')careFields(x,{choose,field,min,yes,is,notes,links})
 if(a==='CASA')aviationFields(x,{choose,field,min,yes,is,notes,links})
}
import {osap} from './osap.js'
import {dayIndex} from './acs-days.js'

// Regulation 2.31 fixes the time of invitation at the end of the invitation day
// for applications made on or after this date (Schedule 13, item 17401(1)).
const endOfDayRule='2026-12-16'
// Keep the invitation window separate from the assessment's own expiry.
// Report a possible post-invitation assessment for review, never as a pass.
function invitationTiming(a,get,issues,details,p,invalid){
 if(['inviteDate','invitationEnd','visaDay'].some(invalid))return
 const start=get('issued'),end=get('expiry'),date=get('inviteDate'),deadline=get('invitationEnd')
 const lodged=get('visaDay'),at=dayIndex(date),issued=dayIndex(start)
 if(at===null||deadline&&dayIndex(deadline)===null||lodged&&dayIndex(lodged)===null)return
 const endOfDay=date>=endOfDayRule||!!lodged&&lodged>=endOfDayRule
 const reference=new Date((at+60)*86400000).toISOString().slice(0,10)
 details.push('邀请后第 60 天参考日 · '+reference+'。实际截止时间以邀请信为准。')
 if(deadline&&deadline<date){issues.push('递交截止日早于邀请日，请核对邀请信');return}
 if(deadline&&deadline!==reference)issues.push('邀请信截止日与第 60 天参考日不同，请核对原信及时区')
 if(lodged){
  const cutoff=deadline&&deadline<reference?deadline:reference
  if(lodged<date)issues.push('签证递交日早于本次邀请，请核对两者是否属于同一申请')
  else if(lodged>cutoff)issues.push('递交日晚于邀请信期限或 60 天参考日，请核对实际截止时间')
  else if(lodged===cutoff||lodged===date)issues.push('递交日处于邀请期边界，须核对实际时刻与时区')
  else details.push('邀请日核对 · 递交日距邀请 '+(dayIndex(lodged)-at)+' 天，距较早截止参考日 '+(dayIndex(cutoff)-dayIndex(lodged))+' 天。')
 }
 // Keep the invitation deadline visible even when the selected evidence
 // contradicts the dates. Do not issue a positive validity message for it.
 const linked={AOAC:['decision'],CCEA:['letter'],AMSA:['finalDate'],AIMS:['stageOne']}
 if(['issued','expiry',...(linked[a]||[]),...(a.startsWith('Legal')||['CMBA','PodBA'].includes(a)?['from','until']:[])].some(invalid)){
  issues.push('请先修正证明日期，暂停评估函效期试算')
  return
 }
 if(a==='AOAC'){
  if(get('basis')==='pending'||['prepare','submitted','pending'].includes(get('outcome'))){
   issues.push('尚无可核对的 Form 1A 合适结果函，暂停评估函效期试算');return
  }
  if(get('outcome')==='suitable'&&get('decision')&&get('decision')!==start){
   issues.push('Form 1A 与邀请栏签发日冲突，暂停评估函效期试算');return
  }
 }
 const legal=a.startsWith('Legal'),board=['CMBA','PodBA'].includes(a)
 if(legal||board){
  const missing=legal?get('proof')==='pending'||get('invited')==='no'||p.admitted==='no':get('division')==='pending'||get('general')==='no'||a==='CMBA'&&p.cmReg==='no'
  if(missing){issues.push('已申报缺少相应准入或一般注册证明，暂停邀请时点证明核对');return}
  if((legal&&get('proof')!=='practice'||get('renewalProof')!=='yes')&&get('window')==='yes'&&((get('from')&&get('from')!==start)||(get('until')&&get('until')!==end))){
   issues.push('注册或准入证明与邀请栏日期不一致，须分别核对原件及续期记录')
  }
  if(legal&&get('proof')==='practice'&&!end)issues.push('请核实执业证书有效期，勿沿用无固定期限的准入记录')
 }
 if(a==='TRA'&&get('outcomeType')==='other'){issues.push('缺正式移民评估结果，不能用临时或阶段通知计算最终函效期');return}
 if(issued===null||end&&dayIndex(end)===null)return
 if(end&&end<start){issues.push('证明截止日早于签发或生效日');return}
 const proof=a==='MedBA'||a.startsWith('Legal')||['CMBA','PodBA'].includes(a)
 if(a==='TRA'){
  const outcome=get('outcomeType'),expected={msa:'msa',os1:'os',os2:'os',jrp:'jrp'}[p.traPath]
  if(expected&&outcome&&expected!==outcome){issues.push('正式结果函与所选 TRA 项目不一致，请核对途径');return}
  if(p.traPath==='jrp'&&['entry','work'].includes(get('stage'))){issues.push('尚在 JRE 或 JRWA 阶段，请核对最终结果函');return}
 }
 if(a==='APC'&&end)issues.push('APC 技能评估证书通常不设截止日，请确认所填期限来自本次评估信')
 if(a==='AMSA'){
  if(['first','oral'].includes(get('stage'))){issues.push('AMSA 初审或临时函不能代替最终移民评估函');return}
  if(get('hasFinal')==='yes'&&get('finalDate')!==start){issues.push('AMSA 最终函签发日与邀请核对栏不一致');return}
 }
 if(a==='CCEA'&&get('route')==='board'){issues.push('仅按注册局指令考试不能替代移民评估函');return}
 if(a==='CCEA'&&get('letter')&&get('letter')!==start){issues.push('CCEA 第一阶段结果函日期与邀请核对栏不一致');return}
 if(a==='AIMS'&&['science','special','ivfExam','equivalent'].includes(get('route'))&&['invited','scores','passed'].includes(get('stage'))&&get('stageOne')!==start){
  issues.push('邀请核对须填写同一份原始第一阶段结果信日期，请核对考试记录')
  return
 }
 if(lodged){
  if(lodged<start){issues.push('签证递交早于评估签发或证明生效，请核实递交时的适用依据');return}
  if(lodged===start)issues.push('递交与签发或生效同日，须核对实际时刻')
  if(end&&lodged>=end)issues.push('递交日已达或超过原信截止日，另核递交时效力')
 }
 if(a==='TRA'&&!['os','jrp','msa'].includes(get('outcomeType'))){issues.push('请先确认正式移民评估结果类型，已暂停评估信效期试算');return}
 if(issued>at){
  if(proof){issues.push('邀请时证明尚未生效，请核对当时实际注册或准入资格');return}
  const offset=issued-at
  const timing='邀请后第 '+offset+' 天签发 · '
  if(endOfDay){issues.push(timing+'2026 年 12 月 16 日起递交的申请，评估须在邀请当天结束前签发，这份评估不符合要求');return}
  if(offset>60||deadline&&start>deadline)issues.push(timing+'超出 60 天参考期或所填邀请信期限，请核对实际截止时间')
  else if(offset===60||start===deadline)issues.push(timing+'处于截止边界，核对签发和递交的具体时间')
  else if(a==='AIMS'&&['science','special','ivfExam','equivalent'].includes(get('route')))issues.push(timing+'第一阶段日期只用于计算期限。请另核取得合适评估的日期和实际递交时间')
  else issues.push(timing+(lodged?'可能适用邀请期内取得合适评估的安排，请核实邀请时申报、评估结果和递交时间':'2026 年 12 月 16 日前已递交的申请，可能适用邀请期内取得合适评估的安排。当天或之后递交的，不符合邀请时须有评估的要求。请填写递交日'))
  return
 }
 const limit=twoYear.has(a)||a==='SPA'&&['mra','os'].includes(get('route'))?2:3
 const raw=String(+start.slice(0,4)+limit)+start.slice(4)
 const anniversary=new Date(raw).toISOString().startsWith(raw)?raw:raw.slice(0,8)+'28'
 const stated=end&&end<anniversary
 if(!proof&&lodged&&lodged>=anniversary&&date<anniversary)issues.push('递交日已达或超过评估期限参考边界，请另核递交时效力，邀请日单独计算')
 const unconfirmed=letterReview(a,get)&&!end&&get('letterLimit')!=='yes'
 if(unconfirmed)details.push('邀请日核对 · 暂按内政部上限试算。请填原信截止日或核对是否另有较短期限。')
 if(!proof&&(a!=='AITSL'||end)){
  const basis=stated?'原信截止日':limit===2?a+' 两年期限':a==='AIMS'?'原始第一阶段三年期限':a==='TRA'?'TRA 正式结果三年上限':a==='AMSA'?'AMSA 最终函三年期限':'积分邀请三年上限'
  details.push('邀请日核对 · 评估期限参考边界 '+(stated?end:anniversary)+'（'+basis+'），仍须核实原件。')
 }
 if(end&&date>end)issues.push('邀请时证明已过期')
 else if(!proof&&date>anniversary)issues.push('评估签发至邀请已超过'+(limit===2?'两年':'三年')+'。部长可为指定职业另定期限或不设期限，请查提名职业是否在列')
 else if(date===end||date===start&&!endOfDay||!proof&&date===anniversary)issues.push('边界日期须核对生效时间和截止时间')
 else if(!unconfirmed&&!issues.length&&(a!=='AITSL'||end)&&(!deadline||deadline===reference))details.push('邀请时点未发现日期冲突，仍需核对证明有效性')
}

export function evaluateCriteria(x,a,p,issues,details,ledger,errors){
 const key='gate_'+a.split(' ')[0]+'_'
 const get=k=>p[key+k]
 credentialChecks(x,a,get,issues,details)
 if(a==='AOAC'&&ledger?.osteo?.conflicts)issues.push(...ledger.osteo.conflicts)
 if(a==='MedBA')medicalChecks(x,p,get,issues,details)
 if(a==='Engineers Australia')engineeringChecks(x,p,get,issues,details)
 if(a==='ANMAC')nurseChecks(x.codes['2022']||x.codes['2013'],p,get,issues,details,ledger?.nursing)
 if((a!=='TRA'||p.traPath!=='psa')&&get('timing')==='yes'&&x.visas.some(k=>['189','190','491S','491F'].includes(k))){
  const timingIssues=[]
  if(a==='AOAC'&&ledger?.osteo?.conflicts?.length)timingIssues.push('移民或注册证明有冲突，暂停邀请时点试算')
  else invitationTiming(a,get,timingIssues,details,p,k=>errors?.has(key+k))
  issues.unshift(...timingIssues)
 }
 if(a==='TRA'){
  const matches=matchTraining(x,p.study)
  if(matches.length)details.push('学历摘录出现该工种的 TRA 参考代码 · '+matches.join('、')+'。仅为原文线索，请核实已获证书和课程名称。')
  tradeChecks(x,p,get,issues,details)
  const table=osap[x.codes['2013']||x.codes['2022']]
  const path=p.traPath
  const os=['os1','os2'].includes(path)
  if(!['psa','jrp'].includes(path)&&table&&get('visa')==='ordinary'&&(table==='*'||table.includes(get('passport')))){
   details.push('OSAP 指定表命中 · '+(table==='*'?'持牌工种，所有护照':get('passport')))
   if(!os)issues.push('职业与护照命中 OSAP 表，请先核实项目适用性，不可直接采用其他项目结论')
  }
  if(!['psa','jrp'].includes(path)&&table&&['v482','v485','other'].includes(get('visa')))issues.push(get('visa')==='v485'?'485 请另查 PSA':get('visa')==='v482'?'482 请按内政部要求另查':'另核签证及豁免')
  if(os)offshoreChecks(x,p,get,issues,details)
  if(path==='msa'&&['employee','auSelf','offSelf'].every(k=>get(k)==='no'))issues.push('MSA 尚无申报的工作类型')
  if(path==='jrp'&&!tradeRef(x).excluded&&get('stage')!=='entry'&&p.jrpMonths!==''&&+p.jrpMonths<6)issues.push('JRWA · 从 JRE 起算尚差 '+(6-p.jrpMonths)+' 个月全职等值经验')
 }
 if(a==='ACS')acsDetails(p,get,issues,details)
 if(a==='ACS'&&['post','general'].includes(p.acsPath)){
  const study=get('study')
  const course=acsCourseCheck(p,ledger)
  issues.push(...course.issues);details.push(...course.details)
  if(study==='other')issues.push('需另核 ACS 学制、专业认证或研究型学历')
 }
 if(a==='DAA')dietChecks(p,get,issues,details)
 if(a==='AVBC')veterinaryChecks(p,get,issues,details)
 if(a==='AACA')architectureChecks(p,get,issues,details)
 if(a==='ANZSNM')nuclearChecks(p,get,issues,details)
 if(a==='CASA')aviationChecks(x,p,get,issues,details)
 if(a==='ADC')dentalChecks(x,p,get,issues,details)
 if(a==='APharmC')pharmacyChecks(x,p,get,issues,details)
 if(a==='NAATI')naatiChecks(x,p,get,issues,details)
 if(a==='ASMIRT')imagingChecks(x,p,get,issues,details)
 if(a==='AIMS')labChecks(x,p,get,issues,details)
 if(a==='APS')psychChecks(x,p,get,issues,details)
 if(a==='ACECQA')careChecks(x,p,get,issues,details)
 if(a==='AASW')socialChecks(p,get,issues,details)
 if(a==='Community Work Australia')communityChecks(x.codes['2013'],p,get,issues,details)
 if(a==='IML')managementChecks(x.codes['2013'],p,get,issues,details)
 if(a==='AITSL')teacherChecks(x.codes['2022']||x.codes['2013'],p,get,issues,details)
 if(a==='AIQS')quantityChecks(p,get,issues,details)
 if(a==='APC')physioChecks(p,get,issues,details)
 if(a==='ACPSEM')physicsChecks(p,get,issues,details)
 if(a==='AOPA')aopaChecks(p,get,issues,details)
 if(a==='OTC')otChecks(p,get,issues,details)
 if(a==='SPA')speechChecks(p,get,issues,details)
 if(a==='ISNSW')surveyChecks(p,get,issues,details)
}
