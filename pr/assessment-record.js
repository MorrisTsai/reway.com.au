import {needsChart} from './vet-evidence.js'
import {employmentMode,employmentInputs} from './acs-employment.js'
import {publicationDates} from './vet-academic.js'
import {nurseExam} from './anmac-exams.js'
import {dataEvidence,dataRequirement,postMajor} from './acs-data.js'
import {equivalentBachelor,selectedSummary,displayPercent,acsCourseCheck} from './acs-credits.js'
import {medicalService} from './medical-service.js'
import {sidWork} from './sid-work.js'
import {psaEvidence} from './provisional.js'
import {trainingEvidence} from './trade-evidence.js'
import {regulated,boardReport} from './board-registration.js'
import {osteoEvidence} from './osteopathy.js'
import {chiroEvidence} from './chiro.js'
import {surveyTimeline} from './survey.js'
import {quantityTimeline} from './quantity.js'
import {physioTimeline} from './physio.js'
import {physicsTimeline} from './physics.js'
import {aopaTimeline} from './aopa.js'
import {otTimeline} from './occupational.js'
import {speechTimeline} from './speech.js'
import {dietTimeline} from './dietetics.js'
import {veterinaryConfig,veterinaryTimeline} from './veterinary.js'
import {architectureConfig,architectureTimeline} from './architecture.js'
import {nuclearConfig,nuclearTimeline,nuclearPractice} from './nuclear.js'
import {aviationConfig,aviationTimeline} from './aviation.js'
import {dentalConfig,dentalTimeline} from './dental.js'
import {pharmacyConfig,pharmacyTimeline} from './pharmacy.js'
import {naatiConfig,naatiTimeline} from './naati.js'
import {imagingConfig,imagingTimeline} from './imaging.js'
import {labConfig,labTimeline,labTopics} from './laboratory.js'
import {psychTimeline} from './psychology.js'
import {careRole,careTimeline} from './childcare.js'
import {socialTimeline} from './social.js'
import {communityTimeline} from './community.js'
import {managementTimeline,managementInputs} from './management.js'
import {optometryReport} from './optometry.js'
import {pltReport} from './law-plt.js'
import {lawAnalysis,lawCourse} from './admission.js'
import {practiceAnalysis,hasPractice} from './practice.js'
import {seaAnalysis,maritimeInputs,surveyorService} from './maritime.js'
import {accountants,accountingReport,accountingCourse} from './accounting.js'
import {jobReady,jrpInputs} from './job-ready.js'
import {offshoreTotals,offshoreInputs,offshoreRoute} from './offshore.js'
import {datedTrade} from './trade-days.js'
import {msaTotals,msaInputs,msaRoute} from './msa.js'
import {teacherAnalysis,teacherInputs} from './teacher.js'
import {eaSubjects} from './ea-subjects.js'
import {engineerExam} from './engineering.js'
import {nursingPeriods,nurseInputs} from './anmac.js'
import {attachOutlines} from './outlines.js'
import {sensitivity} from './acs-policy.js'
import {acsService,skillService,evidenceDate,postStudyDays,dayIndex} from './acs-days.js'
import {tradeRef,tradeAward} from './trade.js'
import {specialChecks} from './special-routes.js'
import {evaluate} from './rules.js'
import {profiles,relevance} from './relevance.js'
import {courses,analyseCourses,alignSubjects,splitLines,documentBreak} from './course-ledger.js'
import {indexJobTitles,parseJobs,ledger,monthLabel,asMonth} from './work-ledger.js'
import {vetReferences,studyEvidence,dutyAlignment,supplementEvidence} from './vet-study.js'
import {vetDegreeIssue,vetTimeline,vetSupplement} from './vet-policy.js'
let pool,catalog,sources
export function initialise(rows,index,evidence,prepared){indexJobTitles(rows);sources=evidence;catalog=rows;pool=prepared??profiles(rows,index,evidence)}
export function lastClosed(now=new Date()){
 return monthLabel(now.getFullYear()*12+now.getMonth()-1)
}
import {programHold} from './evidence-status.js'
function awardDates(study,completionOnly=false){
 if(programHold(splitLines(study)))return {exact:'',completion:'',conflict:true,awardHold:true}
 const done=new Set(),months=new Set(),awards=new Set()
 let uncertain=false
 const lines=splitLines(study)
 const label=/(?:\b(completion date|date of completion|completed on|course completed|qualified on|award(?:ed)?)\b|(毕业日期|畢業日期|完成日期))\s*[:：]?\s*/ig
 for(const [i,line] of lines.entries()){
  const markers=[...line.matchAll(label)]
  for(const [j,m] of markers.entries()){
   const prefix=line.slice(0,m.index)
   const raw=line.slice(m.index+m[0].length,markers[j+1]?.index).trim()||lines[i+1]||''
   if(/(?:expected|anticipated|estimated|planned|projected|proposed|not yet|pending|provisional|预计|預計|拟定|擬定|尚未)/i.test(prefix+' '+raw))continue
   const award=/^(?:award|qualified)/i.test(m[0])
   const date=raw.match(/^(?:\d{4}[-./年]\d{1,2}[-./月]\d{1,2}日?|\d{1,2}[./-]\d{1,2}[./-]\d{4}|\d{1,2}[ -][a-z]{3,9}[ -]\d{4}|[a-z]{3,9} \d{1,2},? \d{4})(?!\d)/i)
   if(date){
    const iso=evidenceDate(date[0])
    if(iso){
     if(!award)done.add(iso)
     const set=award?awards:months
     set.add(iso.slice(0,7))
    }else if(!award)uncertain=true
    continue
   }
   const part=raw.match(/^((?:19|20)\d\d)[-./年](\d{1,2})(?!\d|[-./月]\d)|^([a-z]{3,9})[- ]+((?:19|20)\d\d)\b/i)
   if(part){
    const month=part[3]?evidenceDate('1 '+part[3]+' '+part[4]).slice(0,7):+part[2]>=1&&+part[2]<=12?part[1]+'-'+part[2].padStart(2,'0'):''
    if(month)(award?awards:months).add(month)
    else if(!award)uncertain=true
   }else if(!award&&/\d/.test(raw))uncertain=true
  }
 }
 const candidates=months.size||completionOnly?months:awards
 if(uncertain||done.size>1||candidates.size>1)return {exact:'',completion:'',conflict:true}
 return {exact:[...done][0]||'',completion:[...candidates][0]||''}
}
// Never borrow a date from another degree or turn a conferral into completion.
export function engineeringDates(parsed,key=parsed.selected??(Object.keys(parsed.programDates).length===1?Object.keys(parsed.programDates)[0]:'')){
 const empty={exact:'',completion:''}
 if(!key||!Object.hasOwn(parsed.programDates,key))return {...empty,issue:'请选择适用工程学历'}
 const title=parsed.edu.ranges[key]?.title||''
 if(parsed.programDates[key]?.awardHold)return {...empty,issue:'学历完成状态待核'}
 if(!/\b(?:engineering|naval architecture|beng|meng|b\.eng|m\.eng)\b|工程|工学|工學/i.test(title)||/\b(?:non[- ]engineering|pre[- ]engineering|not an? engineering)\b|非工程/i.test(title))return {...empty,issue:'请确认适用工程学历及完成日期'}
 const dates=awardDates(parsed.programLines[key].join('\n'),true)
 if(!dates.completion)return {...empty,issue:dates.conflict?'完成日期冲突或无效':parsed.programDates[key]?.completion?'仅有授予日期，需确认实际完成日':'缺实际完成日期'}
 return dates
}
export function surveyorDates(parsed,key=parsed.selected??(Object.keys(parsed.programDates).length===1?Object.keys(parsed.programDates)[0]:'')){
 const empty={exact:'',completion:''}
 if(!key||!Object.hasOwn(parsed.programDates,key))return {...empty,issue:'请选择适用学位'}
 const title=parsed.edu.ranges[key]?.title||''
 if(parsed.programDates[key].awardHold)return {...empty,issue:'学位授予状态待核'}
 if(!/\b(?:naval architecture|ocean engineering|marine surveying|marine engineering|maritime engineering)\b|船舶工程|造船工程|海洋工程|船舶[检檢][验驗]/i.test(title))return {...empty,issue:'请核对学位与船舶检验工作的关系'}
 const lines=parsed.programLines[key]
 const grants=[]
 for(const [i,line] of lines.entries()){
  const match=line.match(/\b(?:date of (?:award|conferral)|conferral date|award date|awarded|conferred)(?: on)?\b|(?:学位|學位)?授予日期|[頒颁][發发]日期/i)
  if(!match||/expected|proposed|planned|anticipated|not yet|pending|预计|預計|尚未/i.test(line))continue
  const raw=line.slice(match.index+match[0].length).replace(/^\s*[:：]?\s*/,'')||lines[i+1]||''
  grants.push('Completion date: '+raw)
 }
 const dates=awardDates(grants.join('\n'),true)
 return dates.completion?dates:{...empty,issue:dates.conflict?'授予日期冲突或无效':'请补充实际学位授予日期'}
}
export function prepare(study='',duties='',outlines=''){
 const edu=attachOutlines(courses(study),outlines),employment=parseJobs(duties)
 const lines=splitLines(study),programDates={},programLines={}
 const keys=Object.keys(edu.ranges)
 for(const key of keys){
  const {start,end}=edu.ranges[key]
  const scope=lines.slice(start,end)
  programLines[key]=scope
  programDates[key]=awardDates(scope.join('\n'))
 }
 const dates=keys.length===1?programDates[keys[0]]:keys.length>1||lines.includes(documentBreak)?{exact:'',completion:''}:awardDates(study)
 const degreeLines=keys.length===1?programLines[keys[0]]:keys.length>1||lines.includes(documentBreak)?[]:lines
 return {edu,employment,...dates,programDates,programLines,study:lines,degreeLines,duties:splitLines(duties)}
}
// A completion statement can supply a date only after the applicant
// links it to the chosen transcript. Subjects and declarations stay separate.
export function completionSources(parsed,choice){
 const key=String(choice||''),ranges=parsed.edu.ranges||{}
 const target=ranges[key],dates=parsed.programDates[key]
 if(!Object.hasOwn(ranges,key)||target.titleOnly||dates?.conflict||dates?.exact)return []
 const norm=t=>t.normalize('NFKC').toLowerCase().replace(/[\s.,()]+/g,' ').trim()
 return Object.entries(ranges).flatMap(([id,source])=>{
  const exact=parsed.programDates[id]?.exact
  if(!source.titleOnly||!exact||dates?.completion&&dates.completion!==exact.slice(0,7))return []
  if(target.title&&norm(target.title)!==norm(source.title))return []
  return [{id,title:source.title,exact,line:source.titleLine}]
 })
}
// Keep global line numbers and original correction indices. A school-specific
// decision must never draw subjects or a date from a different program.
export function selectProgram(parsed,choice,completionSource){
 const ranges=parsed.edu.ranges||{}
 if(Object.keys(ranges).length<2)return parsed
 const key=String(choice||'')
 const range=Object.hasOwn(ranges,key)?ranges[key]:null
 const study=parsed.study.map((s,i)=>range&&i>=range.start&&i<range.end?s:'')
 const selected=range?key:''
 const linked=completionSource?completionSources(parsed,selected).find(s=>s.id===String(completionSource)):null
 const rows=parsed.edu.rows.filter(r=>String(r.program)===selected)
 const partial=!!parsed.edu.records?.[selected]?.some(r=>r.kind==='partial')
 return {...parsed,selected,study,degreeLines:range?parsed.programLines[key]:[],
  edu:{...parsed.edu,rows,partial},...(range?parsed.programDates[key]:{exact:'',completion:''}),
  ...(linked?{linked,exact:linked.exact,completion:linked.exact.slice(0,7)}:{})}
}
function branchDates(x,p,a,work,days){
 const {award,last,periods,add,met}=work
 if(a==='ACS'){
  const data=['Data Analyst','Data Scientist','Information and Organisation Professionals nec'].includes(x.name)
  if(p.acsPath==='rpl'){
   const ready=work.acsService.recent==='within'
   add('ACS · RPL',ready?asMonth(work.acsService.total.milestones[72]?.slice(0,7)):null,72,work.acsService.total.months,ready?'另核项目证明及持续执业':work.acsService.recent==='boundary'?'最近工作处于两年边界，请复核':'缺近两年相关经历')
   if(ready&&!work.acsService.approximate&&work.acsService.complete&&work.acsService.total.milestones[72])work.offsets.at(-1).experience=work.acsService.total.milestones[72]
   return
  }
  if(p.acsPath==='post'){
   const py=p.post==='py',done=py?p.gate_ACS_pyDate:days.verified.met
   const degree=days.completion
   const date=dayIndex(done)!==null&&dayIndex(degree)!==null&&done<=days.until&&degree<=days.until?asMonth((degree>done?degree:done).slice(0,7)):null
   if(py||p.post==='days')add('ACS · Post Australian Study',date,null,null,py?'须核实澳洲学历与 Professional Year 完成日':'须核实澳洲学历、主修及相关性。毕业后工作按实际日期计算，月数不代替 365 天。')
   else work.warnings.push('请确认采用 365 天经验或 Professional Year 分支。')
   return
  }
  if(!p.acsPath||p.acsPath==='general'&&(!p.degree||!(data?p.ds:p.ict&&p.field))){
   for(const [need,window,desc] of [[24,true,'相关主修本科以上'],[48,false,'主修本科以上'],[60,true,'相关辅修本科以上或相关主修文凭'],[72,false,'辅修本科以上或主修文凭']]){
    const span=window?work.acsService?.ten:work.acsService?.total
    const when=span?asMonth(span.milestones[need]?.slice(0,7)):met(need,window?last-119:-Infinity)
    add('ACS · General Skills 假设 · '+desc+(window?' · 近十年':' · 累计'),when===null||award===null?null:Math.max(when,award),need,span?.months??(window?periods.ten:periods.total),'仅展示条件情境，须确认学历等值、课程及相关性'+(award===null?'，缺资格完成月':''))
   }
   return
  }
  if(p.acsPath!=='general'){
   work.warnings.push('选择 ACS 途径后才推算评估所需年资。未指定时不预扣。')
   return
  }
  if(data&&!dataRequirement(p.degree,p.ds)){work.warnings.push('数据方向学历和主辅修组合待核');return}
  const level=data?(p.ds?.endsWith('Major')?'major':p.ds?.endsWith('Minor')?'minor':''):p.ict
  const close=data?(p.ds?.startsWith('ds')?'related':p.ds?'other':''):p.field
  if(!['Bachelor','Diploma'].includes(p.degree)||!['major','minor'].includes(level)||!['related','other'].includes(close)||p.degree==='Diploma'&&level!=='major'){
   work.warnings.push('学历等级、课程分类或专业相关性未确认，暂不能确定 ACS 扣减年资')
   return
  }
  const standard=level==='major'&&p.degree==='Bachelor'
  const options=[[standard?48:72,null,'累计']]
  if(close==='related')options.push([standard?24:60,'ten','近十年'])
  for(const [need,cut,label] of options){
   const span=work.acsService[cut||'total']
   const when=asMonth(span.milestones[need]?.slice(0,7))
   add('ACS · General Skills · '+label,when===null||award===null?null:Math.max(when,award),need,span.months,award===null?'缺资格完成月':'以学历和所需经验两者较晚者为准')
   if(when!==null&&!work.acsService.approximate&&work.acsService.complete)work.offsets.at(-1).experience=span.milestones[need]
  }
  const earliest=work.offsets.filter(o=>o.date&&o.label.startsWith('ACS')).sort((m,n)=>m.date.localeCompare(n.date))[0]
  if(earliest)earliest.earliest=true
 }
 if(a==='VETASSESS')work.vet=vetTimeline(x,p,work,monthLabel)
 if(a==='TRA'){
  if(p.traPath==='jrp'&&!tradeRef(x).excluded){if(work.jrp?.blocked)return;for(const need of [6,12])add('JRP · '+(need===6?'现场评估':'最终评估'),null,need,work.jrp?.total??p.jrpMonths??null,'只看项目核准经验，平均每周 38 小时，不用普通履历替代');return}
  const n=p.traPath==='msa'?36:['os1','os2'].includes(p.traPath)&&!offshoreRoute(x,p).blocked?offshoreRoute(x,p).need:null
  if(n)add('TRA · '+p.traPath.toUpperCase(),null,n,periods.total,'近三年 '+periods.currency+' / 12 个月，须另核工种、培训与项目。不能将年资门槛用作扣减日期。')
 }
}
export function analyse(x,p,parsed,options={}){
 const original=parsed
 parsed=selectProgram(original,options.choice,options.completionSource)
 if(parsed.linked&&x.name!=='Marine Surveyor')options={...options,completed:parsed.exact,qualification:parsed.completion}
 const multiple=parsed!==original
 const profile=pool.get(x.name)
 const authority=p.authority|| (x.authorities.length===1?x.authorities[0]:'')
 const a=authority.split(' (')[0]
 const config={...options,asOf:options.asOf||lastClosed(),authority}
 if(multiple&&parsed.selected&&config.qualification===undefined)config.qualification=parsed.completion
 config.practice=hasPractice(a)
 config.law=a.startsWith('Legal')
 config.voyages=a==='AMSA'&&x.name!=='Marine Surveyor'
 config.surveyor=a==='AMSA'&&!config.voyages
 if(config.surveyor){
  const d=surveyorDates(parsed)
  const exact=options.completed??(options.qualification===undefined||options.qualification===d.completion?d.exact:'')
  config.qualification=exact?(dayIndex(exact)===null?'':exact.slice(0,7)):options.qualification??d.completion
  config.marineDates={exact,completion:config.qualification,issue:d.issue}
 }
 config.jrp=a==='TRA'&&p.traPath==='jrp'
 if(config.jrp)config.fullTime=38
 config.msa=a==='TRA'&&p.traPath==='msa'
 const closed=config.asOf
 config.offshore=a==='TRA'&&['os1','os2'].includes(p.traPath)?p.traPath:''
 const account=accountants.includes(a),prefix='gate_'+a+'_'
 if(a==='IML'){config.imlDate=p.gate_IML_submission;config.imlLast=asMonth(closed)}
 const community=a==='Community Work Australia'
 if(community){
  config.cwaDate=p.gate_Community_submission
  config.cwaAward=p.gate_Community_award
  config.cwaLast=asMonth(closed)
  config.qualification=dayIndex(p.gate_Community_award)!==null?p.gate_Community_award.slice(0,7):''
 }
 if(a==='AASW'){
  config.socialDate=p.gate_AASW_submission
  config.socialWork=p.socialRoute==='work'
  config.qualification=dayIndex(p.gate_AASW_award)!==null?p.gate_AASW_award.slice(0,7):''
 }
 if(a==='ACECQA'){
  config.aceDate=p.gate_ACECQA_submission
  config.aceRole=careRole(x)
  config.qualification=dayIndex(p.gate_ACECQA_award)!==null?p.gate_ACECQA_award.slice(0,7):''
 }
 if(a==='APS'){
  config.psychRequest=p.gate_APS_request
  config.psychRoute=p.gate_APS_work
  config.psychResearch=p.gate_APS_researchOnly==='yes'
  config.qualification=dayIndex(p.gate_APS_highest)!==null?p.gate_APS_highest.slice(0,7):''
 }
 if(a==='ISNSW')config.survey={date:p.gate_ISNSW_submission,award:p.gate_ISNSW_award,last:dayIndex(monthLabel(asMonth(closed)+1)+'-01')-1}
 if(a==='AIQS')config.quantity={date:p.gate_AIQS_submission,award:p.gate_AIQS_award,path:p.qsPath,joined:p.gate_AIQS_joined,last:dayIndex(monthLabel(asMonth(closed)+1)+'-01')-1}
 if(a==='APC')config.physio={date:p.gate_APC_submission,award:p.gate_APC_award,last:dayIndex(monthLabel(asMonth(closed)+1)+'-01')-1}
 if(a==='ACPSEM')config.physics={date:p.gate_ACPSEM_submission,award:p.gate_ACPSEM_award,last:dayIndex(monthLabel(asMonth(closed)+1)+'-01')-1}
 if(a==='AOPA')config.aopa={date:p.gate_AOPA_submission,award:p.gate_AOPA_award,last:dayIndex(monthLabel(asMonth(closed)+1)+'-01')-1}
 if(a==='OTC')config.ot={date:p.gate_OTC_submission,award:p.gate_OTC_award,last:dayIndex(monthLabel(asMonth(closed)+1)+'-01')-1}
 if(a==='SPA')config.speech={os:p.gate_SPA_route==='os',date:p.gate_SPA_submission,award:p.gate_SPA_award,last:dayIndex(monthLabel(asMonth(closed)+1)+'-01')-1}
 if(a==='DAA')config.dietitian={date:p.gate_DAA_submission,award:p.gate_DAA_award,last:dayIndex(monthLabel(asMonth(closed)+1)+'-01')-1}
 if(a==='AVBC')config.veterinary={...veterinaryConfig(p),last:dayIndex(monthLabel(asMonth(closed)+1)+'-01')-1}
 if(a==='AACA')config.architecture=architectureConfig(p)
 if(a==='ANZSNM')config.nuclear=nuclearConfig(p)
 if(a==='CASA')config.flying=aviationConfig(x,p)
 if(a==='ADC')config.dental=dentalConfig(x,p)
 if(a==='APharmC')config.pharmacy=pharmacyConfig(x,p)
 if(a==='NAATI')config.naati=naatiConfig(x,p)
 if(a==='ASMIRT'){
  config.imaging=imagingConfig(x,p)
  config.qualification=dayIndex(config.imaging.award)!==null?config.imaging.award.slice(0,7):''
 }
 if(a==='AIMS'){
  config.lab=labConfig(x,p)
  config.qualification=dayIndex(config.lab.award)!==null?config.lab.award.slice(0,7):''
 }
 const submission=a==='VETASSESS'?p.vet_submission:a==='ISNSW'?config.survey.date:a==='AIQS'?config.quantity.date:a==='APC'?config.physio.date:a==='ACPSEM'?config.physics.date:a==='AOPA'?config.aopa.date:a==='OTC'?config.ot.date:a==='SPA'?config.speech.date:a==='DAA'?config.dietitian.date:a==='AVBC'?config.veterinary.date:a==='AACA'?config.architecture.date:a==='ANZSNM'?config.nuclear.date:a==='CASA'?config.flying.date:a==='ADC'?config.dental.date:a==='APharmC'?config.pharmacy.date:a==='NAATI'?config.naati.date:a==='ASMIRT'?config.imaging.date:a==='AIMS'?config.lab.date:a==='APS'?config.psychRequest:a==='ACECQA'?config.aceDate:a==='AASW'?config.socialDate:community?config.cwaDate:a==='IML'?config.imlDate:account?p[prefix+'submission']:config.offshore?p.gate_TRA_osDate:config.msa?p.gate_TRA_submission:a==='ACS'?p.gate_ACS_submission:a==='Engineers Australia'?p.gate_Engineers_submission:a==='AITSL'&&p.gate_AITSL_ses==='yes'?p.gate_AITSL_request:''
 if(a==='AITSL'){
  config.sesRequest=submission
  config.sesLast=asMonth(closed)
  config.sesCompleted=options.completed??(options.qualification===undefined||options.qualification===parsed.exact?.slice(0,7)?parsed.exact:'')
  if(dayIndex(config.sesCompleted)!==null)config.qualification=config.sesCompleted.slice(0,7)
  else if(config.qualification===undefined)config.qualification=parsed.completion
 }
 if(account){
  config.accountLast=asMonth(closed)
  config.accountSubmit=submission
  config.accountCompleted=options.completed??(options.qualification===undefined||options.qualification===parsed.exact?.slice(0,7)?parsed.exact:'')
  if(dayIndex(config.accountCompleted)!==null)config.qualification=config.accountCompleted.slice(0,7)
  else if(config.qualification===undefined)config.qualification=parsed.completion
 }
 if(a==='VETASSESS'){
  config.vetSubmission=submission
  config.vetClosed=closed
  if(p.vetEvidence==='individual')config.vetDocs={chart:needsChart(x)}
  config.vetCompleted=options.completed??(options.qualification===undefined||options.qualification===parsed.exact?.slice(0,7)?parsed.exact:'')
  if(dayIndex(config.vetCompleted)!==null)config.qualification=config.vetCompleted.slice(0,7)
 }
 if(a==='Engineers Australia'){
  config.eaClosed=closed
  config.eaSubmit=submission
  const dates=engineeringDates(parsed)
  if(options.qualification===undefined)config.qualification=dates.completion
  config.eaCompleted=options.completed??(options.qualification===undefined||options.qualification===dates.exact?.slice(0,7)?dates.exact:'')
  if(dayIndex(config.eaCompleted)!==null)config.qualification=config.eaCompleted.slice(0,7)
  else if(config.eaCompleted)config.qualification=''
 }
 if(config.msa||config.offshore){config.tradeClosed=closed;config.tradeSubmit=submission}
 if(dayIndex(submission)!==null){
  if(a==='VETASSESS')config.vetAnchor=asMonth(submission.slice(0,7))+(submission.endsWith('-01')?0:1)
  if(account)config.accountCut=asMonth(submission.slice(0,7))-120+(submission.endsWith("-01")?0:1)
  const previous=monthLabel(asMonth(submission.slice(0,7))-1)
  if(previous<=closed&&previous>='1900-01'){config.asOf=previous;config.capEnd=true}
 }
 const ordinaryACS=a==='ACS'&&!authority.includes('Data Scientist')&&!['Data Analyst','Data Scientist'].includes(x.name)
 const overview=analyseCourses(original.edu,profile,options.courses,ordinaryACS,config.law?lawCourse:account?row=>accountingCourse(a,profile.code,row):null)
 if(!authority&&x.authorities.length>1&&x.authorities.every(v=>accountants.includes(v))){
  overview.byAuthority=x.authorities.map(name=>{
   const result=analyseCourses(original.edu,profile,options.courses,false,row=>accountingCourse(name,profile.code,row))
   return {name,summaries:result.summaries,rows:result.rows.map(({related,hits})=>({related,hits}))}
  })
 }
 if(a==='ACS'){
  if(dayIndex(options.completed)!==null)config.qualification=options.completed.slice(0,7)
  else if(options.completed===undefined&&options.qualification===undefined&&parsed.completion)config.qualification=parsed.completion
 }
 if(ordinaryACS)for(const s of overview.summaries)s.bounds=sensitivity(s)
 for(const s of overview.summaries)if(s.titleOnly)s.awardDates=original.programDates[s.program]
 for(const s of overview.summaries)if(original.programDates[s.program]?.awardHold)s.awardHold=true
 if(parsed.awardHold)overview.warnings=[...overview.warnings,'学历有未完成、未授予或撤销记录。保留逐科成绩，暂停带入资格及相关评估数据，请核对原件。']
 else if(parsed.conflict)overview.warnings=[...overview.warnings,'课程完成日期不明确或相互冲突，未自动带入，请核对原件并填写。']
 const matchesProgram=r=>String(r.program)===parsed.selected
 const education=multiple&&parsed.selected?{...overview,rows:overview.rows.filter(matchesProgram),summaries:overview.summaries.filter(matchesProgram),partial:parsed.edu.partial}:overview
 const edits=multiple&&parsed.selected?overview.rows.flatMap((r,i)=>matchesProgram(r)?[options.courses?.[i]||{}]:[]):options.courses
 if(multiple){
  overview.selected=parsed.selected
  if(parsed.linked)overview.linked=parsed.linked
  if(options.completionSource&&!parsed.linked)overview.warnings=[...overview.warnings,'完成日证明与当前学历不符，未采用该证明。']
  overview.warnings=[...overview.warnings,parsed.selected?'本次只按第 '+parsed.selected+' 组核对学历条件，其他组仅供查看。':'请选择一组学历，再核对专业、课程、实习及完成日期。']
 }
 const selectedCourse=ordinaryACS?selectedSummary(education,options.choice):null
 const acsSummary=selectedCourse?.titleOnly?null:selectedCourse
 if(acsSummary&&p.gate_ACS_study==='bLong'&&['general','post'].includes(p.acsPath))acsSummary.equivalent=equivalentBachelor(acsSummary,education.rows)
 const dataStudy=a==='ACS'&&!ordinaryACS?dataEvidence(x.codes[2022]||x.codes[2013],parsed,education,options.choice):null
 if(a==='VETASSESS')config.vetRef=vetReferences(x,sources,catalog,p.vet_specialty)
 if(a==='ACS')Object.assign(config,{acsMode:employmentMode(p),acsSubmission:submission,acsClosed:closed})
 const work=ledger(parsed.employment,profile,config)
 if(a==='ACS'&&['general','rpl'].includes(p.acsPath)){
  const service=work.acsService=acsService(work.entries,closed,submission)
  if(service.approximate)work.warnings.push('ACS · 仅有年月的任职先按整月试算，请对照证明信确认实际起止日。')
  if(service.projected)work.warnings.push('ACS · 以拟递交日回推，未计入截止日之后的未来经验。')
  if(p.acsPath==='rpl'&&service.recent==='boundary')work.warnings.push('最近工作处于两年边界，须核对结束日及递交日。')
 }
 const jrp=config.jrp?jobReady(p,work.entries,closed,tradeRef(x).excluded):null
 if(jrp){
  work.jrp=jrp
  work.periods.total=jrp.total
  work.periods.checked=jrp.blocked?0:jrp.total
  for(const [i,j] of work.entries.entries()){
   const row=jrp.rows[i]
   j.verified=j.qualified=!!row&&!row.reasons.length
   j.reasons=row?.reasons||jrp.issues
  }
  const claim=jrpInputs(jrp,p)
  for(const [k,v] of Object.entries(claim))if(p[k]!=null&&p[k]!==''&&String(p[k])!==String(v))work.warnings.push('JRP · '+({jrpMonths:'累计月数',gate_TRA_single:'单一雇主月数',gate_TRA_contract:'分包月数',gate_TRA_host:'现场单位月数',gate_TRA_employers:'雇主数量',gate_TRA_payWeeks:'薪酬证明周数'}[k]||'证明状态')+'申报与记录不同，核算值 '+v)
 }
 const offshore=config.offshore?offshoreTotals(x,p,work,dayIndex(submission)!==null?submission:'',monthLabel,asMonth):null
 if(offshore){
  datedTrade(offshore,work.entries,config,asMonth)
  work.periods.currency=offshore.currency
  if(offshore.daily?offshore.overlap:offshore.timeline.some(row=>row.overlap))work.warnings.push('OSAP 重叠期间只计一份，累计与近期分别选取合资格折算比例最高的工作。')
  if(offshore.daily?.total.days||offshore.timeline.length)for(const [key,n] of [['fte',offshore.total],['currency',offshore.currency]])if(p[key]!=null&&p[key]!==''&&+p[key]!==n)work.warnings.push('OSAP · '+(key==='fte'?'累计':'近期')+'申报与工作核算不同，已核实 '+n+' 个月')
 }
 const msa=config.msa?msaTotals(work.entries,work.last,dayIndex(submission)!==null?submission:'',monthLabel,asMonth):null
 if(msa){
  msa.route=msaRoute(x,p)
  datedTrade(msa,work.entries,config,asMonth)
  work.periods.currency=msa.currency
  if(msa.overlap)work.warnings.push('MSA 重叠期间分别选累计、近期折算比例最高的一份，未叠加并行兼职。')
  if(msa.daily?.total.days||msa.timeline.length)for(const [k,v] of Object.entries(msaInputs({msa,entries:work.entries})))if(p[k]!=null&&p[k]!==''&&String(p[k])!==String(v))work.warnings.push('MSA · '+({fte:'累计月数',currency:'近期月数'}[k]||'申报的证据类型或数量')+'与已核实工作记录不一致，核算值 '+v)
 }
 const byDate=msa?.daily||offshore?.daily
 if(byDate){
  Object.assign(work.periods,byDate.periods)
  work.periods.total=work.periods.checked=byDate.total.months
  work.periods.calendar=Math.max(work.periods.calendar,byDate.total.spans.reduce((n,b)=>n+b.whole,0))
  work.periods.related=Math.max(work.periods.related,byDate.total.spans.reduce((n,b)=>n+b.whole,0))
 }
 if(config.capEnd&&!community&&!account&&a!=='IML'&&a!=='AITSL'&&!byDate&&!work.acsService&&!work.vetService?.exact)work.warnings.push('月数截至递交前最后一个完整月。'+(a==='ACS'?'日级计算截至递交前一天或所选截止月底（取较早者）。':''))
 const completion=options.completed??(options.qualification===undefined||options.qualification===parsed.exact.slice(0,7)?parsed.exact:'')
 const days=a==='ACS'?postStudyDays(work.entries,completion,closed,p.gate_ACS_submission):null
 if(a==='VETASSESS'){
  work.supplement=vetSupplement(x,p,parsed,options.vetExtraGroup,closed)
  if(work.supplement){
   const extra=work.supplement
   extra.study=supplementEvidence(config.vetRef,parsed,overview,work.entries,extra.group)
   if(extra.study&&extra.inputs.vet_award==='gd'){
    const areas=new Set(extra.study.majors.map(v=>v.term==='Psychotherapy'?'therapy':v.term==='Counselling'?'counselling':'').filter(Boolean))
    if(extra.inputs.vet_grad)areas.add(extra.inputs.vet_grad)
    if(areas.size>1||areas.size===1&&p.vet_grad&&!areas.has(p.vet_grad)){
     extra.issues.push('额外学历的专业与所选方向有冲突，请核对咨询和心理治疗方向。')
     extra.inputs={}
    }else if(areas.size===1)extra.inputs.vet_grad=[...areas][0]
   }
  }
  work.degreeIssue=vetDegreeIssue(parsed,p)
  work.beeDate=options.beeDate||''
  work.study=studyEvidence(config.vetRef,parsed.study,education.rows)
  work.study.alignment=dutyAlignment(config.vetRef,parsed.study,education.rows,work.entries)
 }
 const titles=profile.tradeTitles||config.vetRef?new Map(parsed.employment.jobs.filter(j=>!j.detached).map(j=>[j.source,j.title])):null
 const dutyLines=parsed.duties.map((text,i)=>({i:i+1,text,...relevance(text,profile,'work',titles?.get(i+1))}))
 const studyLines=parsed.study.flatMap((text,i)=>text?[{i:i+1,text,...relevance(text,profile,'course')}]:[])
 if(!x.authorities.length||x.conflict){
  work.warnings.push('本记录未确定适用机构，不能计算可认列经验')
  work.offsets.length=0
 }else if(!authority){
  work.warnings.push('多机构职业请先选定评估机构，不能合并不同机构的门槛')
  work.offsets.length=0
 }else if(dataStudy&&['post','general'].includes(p.acsPath)&&(overview.selected===''||dataStudy.creditIssues?.length||p.ds&&dataStudy.ds&&p.ds!==dataStudy.ds||p.acsPath==='post'&&p.ds&&!postMajor(p.ds))){
  work.offsets.length=0
  work.warnings.push('ACS · 请核对数据方向的主辅修与所选途径，暂不推算认定日。')
 }else if(ordinaryACS&&acsCourseCheck(p,{acsSummary,education}).issues.length){
  work.offsets.length=0
  work.warnings.push('ACS · 课程条件有冲突，暂不推算技能认定日。请核对课程及所选分支。')
 }else branchDates(x,p,a,work,days)
 if(work.acsService){
  const s=work.acsService
  if(p.acsPath==='general'&&(work.award!==null&&work.award>asMonth(s.until.slice(0,7))||dayIndex(days.completion)!==null&&days.completion>s.until)){
   work.offsets=work.offsets.filter(item=>!item.label.startsWith('ACS'))
   work.warnings.push('学历完成日期晚于核算截止日，暂不推算技能认定日。')
  }
  s.skill=skillService(s,work.offsets,p.acsPath,days.completion)
  if(s.skill)for(const item of work.offsets){
   if(item.label.startsWith('ACS'))item.earliest=item.label===s.skill.first.label
  }
 }
 if(work.vet&&x.pages.some(pg=>pg.slug==='university-lecturer')){
  const dates=work.vet.publicationDates=publicationDates([...parsed.study,...parsed.duties,...String(p.other||'').split(/\r?\n| · /)])
  if(p.vet_published==='published'&&p.vet_pubDate&&dates.length&&!dates.includes(p.vet_pubDate))work.warnings.push('所填发表日与提取日期不同，请查原文。')
 }
 if(days&&days.verified.total>0&&p.acsPath==='post'&&p.post==='days'&&p.gate_ACS_postDays&&+p.gate_ACS_postDays!==days.verified.total)work.warnings.push('表单申报天数与已核实的逐段合计不同，请检查原始期间。')
 const {entries,warnings,periods,offsets}=work
 const registration=regulated(a)?boardReport(x,a,p,parsed):null
 const osteo=a==='AOAC'?osteoEvidence(p,parsed):null
 if(osteo)warnings.push(...osteo.issues)
 const chiro=a==='CCEA'?chiroEvidence(p.other,p):null
 if(chiro)warnings.push(...chiro.issues)
 const survey=a==='ISNSW'?surveyTimeline(p,work,education,parsed,monthLabel,edits):null
 if(survey)warnings.push(...survey.issues)
 const quantity=a==='AIQS'?quantityTimeline(p,work,education,parsed):null
 if(quantity)warnings.push(...quantity.issues)
 const physio=a==='APC'?physioTimeline(p,work,education,parsed,monthLabel):null
 if(physio)warnings.push(...physio.issues)
 const physics=a==='ACPSEM'?physicsTimeline(p,work,education,parsed,monthLabel):null
 if(physics)warnings.push(...physics.issues)
 const aopa=a==='AOPA'?aopaTimeline(p,work,education,parsed):null
 if(aopa)warnings.push(...aopa.issues)
 const ot=a==='OTC'?otTimeline(p,work,education,parsed):null
 if(ot)warnings.push(...ot.issues)
 const speech=a==='SPA'?speechTimeline(p,work,education,parsed,monthLabel):null
 if(speech)warnings.push(...speech.issues)
 const dietitian=a==='DAA'?dietTimeline(p,work,education,parsed,monthLabel):null
 if(dietitian)warnings.push(...dietitian.issues)
 const veterinary=a==='AVBC'?veterinaryTimeline(p,work,education,parsed):null
 if(veterinary)warnings.push(...veterinary.issues)
 const architecture=a==='AACA'?architectureTimeline(p,work,education,parsed,monthLabel):null
 if(architecture)warnings.push(...architecture.issues)
 const nuclear=a==='ANZSNM'?nuclearTimeline(p,work,education,parsed,monthLabel):null
 if(nuclear)warnings.push(...nuclear.issues)
 const flying=a==='CASA'?aviationTimeline(config.flying,p,work,education,parsed,closed):null
 if(flying)warnings.push(...flying.conflicts)
 const dental=a==='ADC'?dentalTimeline(x,p,work,education,monthLabel,asMonth,parsed):null
 if(dental)warnings.push(...dental.conflicts)
 const pharmacy=a==='APharmC'?pharmacyTimeline(x,p,work,education,monthLabel,parsed):null
 if(pharmacy?.claim&&p.gate_APharmC_months&&+p.gate_APharmC_months!==pharmacy.inputs.gate_APharmC_months)warnings.push('APC 申报月数与逐段注册证明不符或记录待核')
 const naati=a==='NAATI'?naatiTimeline(x,p,work,education,monthLabel):null
 if(naati?.claim&&p.gate_NAATI_hours&&+p.gate_NAATI_hours!==naati.inputs.gate_NAATI_hours)warnings.push('NAATI 申报最低工时与逐段核实记录不符或记录待核')
 const imaging=a==='ASMIRT'?imagingTimeline(x,p,work,education,monthLabel,parsed):null
 if(imaging)for(const [k,v] of Object.entries(imaging.inputs))if(p[k]!=null&&p[k]!==''&&String(p[k])!==String(v))warnings.push('ASMIRT '+k+' '+p[k]+' / '+v)
 const lab=a==='AIMS'?labTimeline(x,p,work,education,monthLabel,parsed):null
 if(lab)lab.topics=labTopics(lab,options.confirmedTopics)
 if(lab)for(const [k,v] of Object.entries(lab.inputs))if(p[k]!=null&&p[k]!==''&&String(p[k])!==String(v))warnings.push('AIMS '+k+' '+p[k]+' / '+v)
 const psych=a==='APS'?psychTimeline(x,p,work,education,monthLabel,parsed):null
 if(psych)for(const [k,v] of Object.entries(psych.inputs))if(p[k]!=null&&p[k]!==''&&+p[k]!==v)warnings.push('APS '+k+' '+p[k]+' / '+v)
 const care=a==='ACECQA'?careTimeline(x,p,work,education,monthLabel,parsed):null
 if(care)for(const [k,v] of Object.entries(care.inputs))if(p[k]!=null&&p[k]!==''&&String(p[k])!==String(v))warnings.push('ACECQA '+k+' : '+p[k]+' / '+v)
 const social=a==='AASW'?socialTimeline(p,work,education,monthLabel,parsed):null
 if(social){
  for(const [k,v] of Object.entries(social.inputs))if(k!=='gate_AASW_award'&&p[k]!=null&&p[k]!==''&&+p[k]!==v)warnings.push('AASW 申报与记录不同 · '+k+' · '+p[k]+' / '+v)
 }
 const cwa=community?communityTimeline(profile.code,p,work,education,monthLabel,asMonth,parsed.exact,config,parsed.study):null
 if(cwa){
  periods.total=periods.checked=periods.post=cwa.total
  periods.ten=Math.min(cwa.total,cwa.totals.ten.total)
  periods.work=periods.recent=Math.min(periods.ten,cwa.totals.last60.total)
  periods.currency=Math.min(periods.recent,cwa.totals.last36.total)
  const covered=new Set(cwa.timeline.map(t=>t.month)).size
  periods.calendar=Math.max(periods.calendar,covered)
  periods.related=Math.max(periods.related,covered)
  if(cwa.timeline.some(t=>t.sources.length>1))warnings.push('CWA 兼任期间已去重，管理岗位另核。')
  for(const [k,v] of Object.entries(cwa.inputs))if(!['cwaNow','gate_Community_award'].includes(k)&&p[k]!=null&&p[k]!==''&&+p[k]!==v)warnings.push('CWA 申报与核实记录不同 · '+k+' · '+p[k]+' / '+v)
 }
 const iml=a==='IML'?managementTimeline(profile.code,p,work,education,monthLabel,asMonth,config.imlLast):null
 if(iml){
  for(const [key,count] of Object.entries(iml.count))if(p[key]!=null&&p[key]!==''&&+p[key]!==count)warnings.push(({imlWork:'相关领域',imlRole:'目标岗位',imlRecent:'近期实践'})[key]+'申报与核实月数不符 · '+p[key]+' / '+count)
  periods.checked=periods.ten=periods.total=iml.totals.all.total
  periods.recent=iml.count.imlRecent
  periods.currency=iml.totals.three
  const covered=new Set(iml.timeline.map(t=>t.month)).size
  periods.calendar=Math.max(periods.calendar,covered)
  periods.related=Math.max(periods.related,covered)
  if(iml.totals.overlapDays)warnings.push('IML 兼任期间已按日去重，请核对来源和职级。')
 }
 const optometry=a==='OCANZ'?optometryReport(p):null
 const practice=nuclear?nuclearPractice(p,entries):config.practice?practiceAnalysis(a,p,entries):null
 const admission=config.law?lawAnalysis(p,education.rows,entries,closed,asMonth,monthLabel):null
 if(admission){
  const plt=pltReport(parsed,p,options.plt)
  if(plt)admission.plt=plt
 }
 const marineSurvey=config.surveyor?surveyorService(entries,config.marineDates,closed):null
 const sea=config.voyages?seaAnalysis(p,entries,closed):null
 if(sea)for(const item of sea.checks)if(sea.enabled&&p[item.key]&&+p[item.key]!==item.count)warnings.push(item.label+'申报与核实天数不符 · '+p[item.key]+' / '+item.count)
 const accounting=account?accountingReport(a,profile.code,education.rows,work,multiple&&!parsed.selected?{}:config.confirmedTopics,config):null
 if(accounting){
  periods.total=periods.checked=periods.ten=periods.post=accounting.total
  periods.recent=periods.work=accounting.recent
  periods.currency=accounting.currency
  periods.calendar=Math.max(periods.calendar,accounting.months.length)
  periods.related=Math.max(periods.related,accounting.months.length)
 }
 if(accounting&&p[prefix+'scope']==='work'&&p[prefix+'months']&&+p[prefix+'months']!==accounting.total)warnings.push('申报工作月份与已核实月份不同，请逐段核实 · '+p[prefix+'months']+' / '+accounting.total)
 const teacher=a==='AITSL'?teacherAnalysis(profile.code,p,parsed.study.join('\n'),work,config):null
 if(teacher){
  periods.total=periods.checked=periods.ten=periods.post=teacher.total
  periods.recent=periods.work=teacher.recent
  periods.currency=teacher.currency
  periods.calendar=Math.max(periods.calendar,teacher.months.length)
  periods.related=Math.max(periods.related,teacher.months.length)
 }
 if(teacher)for(const [k,v] of Object.entries(teacherInputs({teacher},p)))if(p[k]!=null&&p[k]!==''&&+p[k]!==v)warnings.push('申报实习天数与已核实的证明不一致 · '+p[k]+' / '+v+' 天')
 const engineering=work.engineering||null
 if(engineering)engineering.exam=engineerExam(p)
 if(engineering?.manager){
  for(const [k,total] of [['eaEng',engineering.engineer],['eaManager',engineering.management]])if(p[k]!=null&&p[k]!==''&&+p[k]!==total)warnings.push((k==='eaEng'?'专业工程':'工程管理')+'申报与已核实月数不同 · '+p[k]+' / '+total)
 }
 const nursing=a==='ANMAC'?nursingPeriods(entries,asMonth(config.asOf),asMonth,p):null
 if(nursing)nursing.exam=nurseExam(p)
 if(nursing)for(const [key,v] of Object.entries(nurseInputs({nursing,code:profile.code},p)))if(p[key]!==''&&p[key]!=null&&String(p[key])!==String(v)&&+p[key]!==+v)warnings.push('护理申报与核实记录不同 · '+key+' · 记录合计 '+v)
 const training=a==='TRA'&&!parsed.awardHold?trainingEvidence(tradeRef(x),parsed.study.join('\n'),p.gate_TRA_course):null
 const awardCue=a==='TRA'&&!parsed.awardHold?tradeAward(x,parsed.study.join('\n')):null
 const sid=a==='TRA'?sidWork(x,p,parsed.employment,options,closed):null
 const med=a==='MedBA'?medicalService(p,parsed.employment,options,closed):null
 if(engineering)alignSubjects(overview,{ea:eaSubjects(profile.code,overview.rows)},null,options.courses)
 alignSubjects(education,{survey,quantity,physio,physics,aopa,ot,speech,dietitian,veterinary,architecture,nuclear,flying,dental,pharmacy,naati,imaging,lab,psych,care,social,cwa,iml},dataStudy,edits)
 return {...(parsed.awardHold?{awardHold:true}:{}),...(work.acsService?{acsService:work.acsService}:{}),dataStudy,acsSummary,med,sid,registration,osteo,chiro,survey,quantity,physio,physics,aopa,ot,speech,dietitian,veterinary,architecture,nuclear,flying,dental,pharmacy,naati,imaging,lab,psych,care,social,cwa,iml,optometry,practice,admission,sea,marineSurvey,accounting,jrp,offshore,awardCue,training,msa,teacher,engineering,vet:work.vet,nursing,days,closed,asOf:config.asOf,code:profile.code,authority,url:profile.url,education:overview,dutyLines,studyLines,entries,warnings,periods,offsets}
}
export function recommendInputs(analysis,p,choice){
 if(analysis.awardHold)return {}
 if(analysis.med)return {...analysis.med.inputs}
 const proposed=generalInputs(analysis,p,choice)
 if(analysis.admission?.certificates)Object.assign(proposed,analysis.admission.certificates.inputs)
 if(analysis.dataStudy?.ds&&['post','general'].includes(p.acsPath)&&p.gate_ACS_research!=='thesis')proposed.ds=analysis.dataStudy.ds
 if(analysis.sid?.total&&!analysis.sid.issues.length&&p.sidReview==='yes'&&p.sidBasis==='none'&&p.sidClaim==='none')proposed.sidMonths=analysis.sid.total
 return proposed
}
function generalInputs(analysis,p,choice){
 const {authority,education,periods,entries}=analysis,a=authority.split(' (')[0]
 const fields={}
 if(a==='TRA'&&!analysis.msa?.route.blocked&&!(p.traPath==='os2'&&p.gate_TRA_osBasis==='licence')&&analysis.awardCue&&['msa','os2','jrp','psa'].includes(p.traPath))fields.gate_TRA_course=analysis.awardCue.choice
 if(a==='TRA'&&p.traPath==='psa'){
  const expected=analysis.training?.expected||analysis.awardCue?.code
  if(p.gate_TRA_course&&!analysis.training?.expected&&p.gate_TRA_course!==analysis.awardCue?.choice)return {}
  if(p.gate_TRA_course&&p.gate_TRA_course!==fields.gate_TRA_course)delete fields.gate_TRA_course
  return {...fields,...psaEvidence(analysis.studyLines.map(v=>v.text).join('\n'),expected).inputs}
 }
 if(analysis.jrp)return analysis.jrp.blocked?{}:{...fields,...jrpInputs(analysis.jrp,p)}
 if(analysis.offshore)return analysis.offshore.route.blocked?{}:{...fields,...offshoreInputs(analysis.offshore,entries)}
 if(analysis.msa)return {...fields,...msaInputs(analysis)}
 if(analysis.registration)return analysis.registration.evidence.inputs
 if(analysis.osteo)return analysis.osteo.inputs
 if(analysis.chiro)return analysis.chiro.inputs
 if(analysis.survey)return analysis.survey.inputs
 if(analysis.quantity)return analysis.quantity.inputs
 if(analysis.physio)return analysis.physio.inputs
 if(analysis.physics)return analysis.physics.inputs
 if(analysis.aopa)return analysis.aopa.inputs
 if(analysis.ot)return analysis.ot.inputs
 if(analysis.speech)return analysis.speech.inputs
 if(analysis.dietitian)return analysis.dietitian.inputs
 if(analysis.veterinary)return analysis.veterinary.inputs
 if(analysis.architecture)return analysis.architecture.inputs
 if(analysis.nuclear)return analysis.nuclear.inputs
 if(analysis.flying)return analysis.flying.inputs
 if(analysis.dental)return analysis.dental.inputs
 if(analysis.pharmacy)return analysis.pharmacy.inputs
 if(analysis.naati)return analysis.naati.inputs
 if(analysis.imaging)return analysis.imaging.inputs
 if(analysis.lab)return analysis.lab.inputs
 if(analysis.psych)return analysis.psych.inputs
 if(analysis.care)return analysis.care.inputs
 if(analysis.social)return analysis.social.inputs
 if(analysis.cwa)return analysis.cwa.inputs
 if(analysis.iml)return managementInputs(analysis.iml)
 if(analysis.sea)return maritimeInputs(analysis.sea)
 if(analysis.marineSurvey){
  const s=analysis.marineSurvey
  return s.checked.months?{marine:s.checked.months}:{}
 }
 if(a==='AMSA')return {}
 if(analysis.accounting){
  for(const t of analysis.accounting.topics)if(t.confirmed)fields[t.key]='yes'
  const prefix='gate_'+a+'_'
  if(p[prefix+'scope']==='work'&&p[prefix+'award']==='yes'&&analysis.accounting.total)fields[prefix+'months']=analysis.accounting.total
  return fields
 }
 if(analysis.teacher)return teacherInputs(analysis,p)
 if(analysis.engineering){
  const e=analysis.engineering
  return {...e.exam?.inputs,...(e.manager&&e.timeline.length?{eaEng:e.engineer,eaManager:e.management}:{})}
 }
 if(a==='VETASSESS'){
  Object.assign(fields,analysis.vet?.rows.find(b=>b.supplement)?.supplement.inputs)
  const card=analysis.vet?.rows.find(b=>b.card)?.card
  if(card?.from&&(!p.vet_card||p.vet_card===card.from)&&(!p.vet_expires||p.vet_expires===card.to)){
   if(!p.vet_card)fields.vet_card=card.from
   if(!p.vet_expires)fields.vet_expires=card.to
  }
  if(p.vet_published==='published'&&analysis.vet?.publicationDates?.length===1)fields.vet_pubDate=analysis.vet.publicationDates[0]
  if(analysis.vet?.verified&&!analysis.vet.degreeIssue){
   for(const [k,v] of Object.entries(analysis.vet.answers))if(v!=='')fields[k]=v
   if(analysis.vet.ordered)fields.preOrder='yes'
  }
  return fields
 }
 if(a==='ANMAC')return nurseInputs(analysis,p)
 if(!a)return fields
 if(a==='ACS')Object.assign(fields,employmentInputs(entries,p))
 if(analysis.days?.verified.total>0&&p.acsPath==='post'&&p.post==='days')fields.gate_ACS_postDays=analysis.days.verified.total
 const chosenSummary=selectedSummary(education,education.selected??choice)
 const s=p.gate_ACS_study==='bLong'?chosenSummary?.equivalent:chosenSummary
 if(s?.bounds&&!s.provisional&&a==='ACS'&&p.gate_ACS_study&&!['other','short'].includes(p.gate_ACS_study)&&p.gate_ACS_research!=='thesis'&&['general','post'].includes(p.acsPath)){
  if(p.gate_ACS_study==='dLoad'&&s.total>0&&Math.abs(s.total-Math.round(s.total*100)/100)<1e-9)fields.gate_ACS_awardCredits=Math.round(s.total*100)/100
  if(p.gate_ACS_study==='bLong'&&s.computing>0&&p.gate_ACS_equivalentProof==='yes'&&Math.abs(+p.gate_ACS_equivalentTotal-s.total)<1e-8){
   fields.gate_ACS_ratio=displayPercent(s.computing,s.total)
   fields.gate_ACS_related=displayPercent(s.specific,s.computing)
  }
  if(s.ratio!=null&&p.gate_ACS_study!=='accredited')fields.gate_ACS_ratio=displayPercent(s.computing,s.total)
  if(s.related!=null)fields.gate_ACS_related=displayPercent(s.specific,s.computing)
 }
 if(analysis.acsService){
  const s=analysis.acsService
  if(s.complete){
   fields.total=s.total.months
   if(p.acsPath==='general')fields.ten=s.ten.months
   fields.gate_ACS_hours=Math.min(...s.rows.map(v=>+entries[v.index-1].hours))
   if(p.acsPath==='rpl'&&s.active)fields.gate_ACS_recent='current'
   else if(p.acsPath==='rpl'&&s.exactEnd&&!s.approximate){
    fields.gate_ACS_recent='past'
    fields.gate_ACS_recentEnd=s.exactEnd
   }
  }
  return fields
 }
 if(entries.some(v=>v.qualified)&&!entries.some(v=>v.qualified&&!v.verified)){
  if(a==='ACS'){
   for(const k of ['total','ten','recent','work'])if(periods[k]!==null)fields[k]=periods[k]
   if(a==='ACS')fields.gate_ACS_hours=Math.min(...entries.filter(e=>e.verified).map(v=>+v.hours))
  }
 }
 return fields
}

// Re-evaluate the same source for each occupation. Never transfer a decision
// confirmed against the selected job to a different nomination.
export function* allResults(parsed,asOf,{other='',english='',visa=''}={}){
 const tag=r=>[r.related,r.ict,r.tags,r.hits,r.negative]
 for(const [i,x] of catalog.entries()){
  const branches=[]
  let common
  for(const authority of x.authorities.length?x.authorities:['']){
   const report=analyse(x,{authority,other,english,visa},parsed,{asOf,qualification:authority==='Engineers Australia'||x.name==='Marine Surveyor'?undefined:parsed.completion})
   if(!common)common=[x.name,report.education.summaries,report.education.rows.map(tag),report.studyLines.map(tag),report.dutyLines.map(tag),specialChecks(x,{})]
   branches.push({
    authority,dataStudy:report.dataStudy,registration:report.registration,osteo:report.osteo,chiro:report.chiro,survey:report.survey,quantity:report.quantity,physio:report.physio,physics:report.physics,aopa:report.aopa,ot:report.ot,speech:report.speech,dietitian:report.dietitian,veterinary:report.veterinary,architecture:report.architecture,nuclear:report.nuclear,flying:report.flying,dental:report.dental,pharmacy:report.pharmacy,naati:report.naati,imaging:report.imaging,lab:report.lab,psych:report.psych,care:report.care,social:report.social,cwa:report.cwa,iml:report.iml,optometry:report.optometry,practice:report.practice,admission:report.admission,sea:report.sea,accounting:report.accounting,awardCue:report.awardCue,teacher:report.teacher,engineering:report.engineering,vet:report.vet,nursing:report.nursing,periods:report.periods,offsets:report.offsets,days:report.days,warnings:report.warnings,
    ...(report.entries.some(j=>j.acsBreaks)?{excludedLeave:report.entries.map(j=>j.acsBreaks)}:{}),
    ...(report.entries.some(j=>j.acsMixed)?{employmentModes:report.entries.map(j=>j.acsMixed)}:{}),
    ...(report.entries.some(j=>j.acsDates)?{employmentDates:report.entries.map(j=>j.acsDates)}:{}),
    ...(report.entries.some(j=>j.acsProof)?{employmentProof:report.entries.map(j=>j.acsProof)}:{}),entries:report.entries.map(j=>[j.source,j.start,j.end,j.startDay,j.endDay,tag(j),j.reasons,j.count,j.used,j.qualified]),
    education:report.education.summaries,
    criteria:evaluate(x,{authority,other,english,visa,study:parsed.study.join('\n')},sources)
   })
  }
  yield [pool.get(x.name).code+'-'+(i+1),[common,branches]]
 }
}
