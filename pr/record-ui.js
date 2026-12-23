import {vetExtraPath} from './vet-policy.js'
import {needsChart,vetProofControls} from './vet-evidence.js'
import {bulkAnswers,bindJobConfirmations,materialCheck,isMaterial,materialHint,assumed,confirmed} from './materials.js'
import {employmentControls,employmentView,showEmploymentControls} from './acs-employment.js'
import {eaView} from './ea-english.js'
import {nurseExamView} from './anmac-exams.js'
import {nurseSplit,showNurseSplits} from './anmac-window.js'
import {dataView} from './acs-data.js'
import {splitControl,displayPercent} from './acs-credits.js'
import {medControls,medView} from './medical-service.js'
import {trainingView} from './trade-evidence.js'
import {osteoRecordView} from './osteo-records.js'
import {boardView,regulated} from './board-registration.js'
import {surveyControls,surveyCourse,surveyView} from './survey.js'
import {quantityControls,quantityView} from './quantity.js'
import {physioControls,physioView} from './physio.js'
import {physicsControls,physicsView} from './physics.js'
import {aopaControls,aopaView} from './aopa.js'
import {otControls,otView} from './occupational.js'
import {speechControls,speechView} from './speech.js'
import {dietControls,dietView} from './dietetics.js'
import {concurrentGuide} from './vet-service.js'
import {veterinaryControls,veterinaryView} from './veterinary.js'
import {showArchitectureControls,architectureControls,architectureView} from './architecture.js'
import {nuclearControls,nuclearView} from './nuclear.js'
import {aviationControls,aviationView} from './aviation.js'
import {dentalControls,dentalView} from './dental.js'
import {pharmacyControls,pharmacyView} from './pharmacy.js'
import {naatiControls,naatiView} from './naati.js'
import {imagingControls,imagingView} from './imaging.js'
import {labControls,labView} from './laboratory.js'
import {psychControls,psychView} from './psychology.js'
import {careControls,careView} from './childcare.js'
import {socialControls,socialView} from './social.js'
import {communityControls,communityView} from './community.js'
import {managementView,managementControls} from './management.js'
import {optometryView} from './optometry.js'
import {tradeDaysView} from './trade-days.js'
import {pltControls} from './law-plt.js'
import {lawView,lawControls} from './admission.js'
import {hasPractice,practiceControls,practiceView} from './practice.js'
import {seaControls,seaReport,surveyorSummary} from './maritime.js'
import {accountants} from './accounting.js'
import {tradeLeaveDraft,roleLeaveDraft,roleLeaveSources} from './employment-leave.js'
import {readyReport,readyControls} from './job-ready-ui.js'
import {msaType,msaSources,msaKeys,msaCues} from './msa.js'
import {asMonth} from './work-ledger.js'
import {monthLabel} from './work-ledger.js'
import {teaching} from './teacher.js'
import {paidTotal,approved} from './anmac.js'
import {surveyorDates,engineeringDates,prepare,analyse,recommendInputs,lastClosed,selectProgram,completionSources} from './assessment-record.js'
import {addAudit} from './report-audit.js'
const make=(p,tag,text='',cs='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cs;p.append(e);return e}
const related={direct:'有直接线索',adjacent:'同领域线索',unknown:'未能判断',conflict:'有排除或否定词',no:'不相关'}
const ict={likely:'ICT 线索',unlikely:'非 ICT 线索',unknown:'待核'}
const grade={passed:'有通过标记',excluded:'排除',check:'通过状态待核',missing:'学分待补',conflict:'记录冲突'}
const pct=n=>n==null?'未算':n+'%'
const label=o=>related[o.related]+(o.hits.length?' · '+o.hits.join('、'):'')
const section=(host,title,open=false)=>{const d=make(host,'details');make(d,'summary',title);d.open=open;return d}
const link=(p,text,url)=>{const a=make(p,'a',text+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
function render(parent,r){
 make(parent,'h3','课程与工作逐项核算')
 const until=r.cwa?.last||r.iml?.last||r.teacher?.cutoff||r.accounting?.cutoff||r.vet?.coverage?.until||r.acsService?.until||r.asOf+' 月底'
 make(parent,'small',r.code+' · 截至 '+until+' · '+(r.authority||'评估机构待选'))
 make(parent,'p','按职业名称、别名、职责、学科及可用的专业清单查找线索。课程名称只能初筛，需另核大纲和实际职责。')
 if(r.education.linked){
  const source=r.education.linked
  make(parent,'p','第 '+r.education.selected+' 组采用第 '+source.id+' 组完成日 '+source.exact+' · '+source.title+' · 符合（本人已核實）。仅采用日期。')
 }
 if(r.dataStudy)dataView(parent,r.dataStudy,{section,make})
 if(r.url)link(parent,'ABS 职业说明',r.url)
 for(const s of r.education.summaries){
  const box=make(parent,'section','','box')
  if(s.titleOnly){
   const dates=s.awardDates
   make(box,'strong',(r.education.selected===String(s.program)?'已选 · ':'')+'第 '+s.program+' 组 · '+s.title)
   make(box,'p','原文第 '+s.titleLine+' 行 · '+(dates?.conflict?'完成日期冲突，待核':dates?.exact?'完成日 '+dates.exact:dates?.completion?'资格月份 '+dates.completion+'，实际完成日待核':'完成日待核'))
   make(box,'p','缺少逐科明细，请补充成绩单。暂不计算课程学分或 ICT 占比。','warn')
   continue
  }
  make(box,'strong',(r.education.selected===String(s.program)?'已选 · ':'')+'第 '+s.program+' 组 · '+s.units+' 门有学分记录 · '+s.total+' 学分')
  for(const record of s.review?.records||[])if(record.value!=null)make(box,'small','原文第 '+record.line+' 行 · '+(record.kind==='total'?'总学分':'转学分')+' '+record.value)
  if(s.review?.issues.length){
   for(const issue of s.review.issues)make(box,'p',issue,'warn')
   make(box,'small','比例仅涵盖已列科目。请补全科目名称、成绩、学分和转入明细，或在下方逐科更正。')
  }
  if(s.conflicts){make(box,'p','同一课程重复，先排除重修记录。','warn');continue}
  if(r.education.byAuthority){
   for(const branch of r.education.byAuthority){
    const stats=branch.summaries.find(v=>v.program===s.program)
    make(box,'p',branch.name+' · 相关课程线索 · '+stats.relevant+' / '+stats.total+' 学分 · '+pct(stats.occupation))
   }
   make(box,'small','选择评估机构后可核对该机构的课程要求与大纲。')
  }else if(s.subjectCredits!=null){
   make(box,'p','相关课程线索 · '+s.relevant+' / '+s.total+' 学分 · '+pct(s.occupation))
   make(box,'small','直接线索 '+s.directCredits+' 学分 · 专业主题 '+s.subjectCredits+' 学分。含基础课，重叠学分只计一次。须另核课程大纲与认定范围。')
  }else make(box,'p','与职业直接相关的线索 · '+s.relevant+' / '+s.total+' 学分 · '+pct(s.occupation))
  if(s.equivalent){
   const q=s.equivalent
   make(box,'p','三年等值范围 · 逐科合计 '+Number(q.total.toFixed(8))+' 学分')
   if(q.provisional)make(box,'p','请核实通过状态、分类及逐科换算学分。'+q.missing.join('、'),'warn')
   else make(box,'p','三年等值 ICT '+Number(q.computing.toFixed(8))+' 学分（'+pct(displayPercent(q.computing,q.total))+'），其中职业直接相关 '+Number(q.specific.toFixed(8))+' 学分（'+pct(displayPercent(q.specific,q.computing))+'）。主修参考 33%，辅修 22%，密切相关 65%。')
   make(box,'small','完整成绩单保留原学分。下方逐科核对后，请在个人条件确认三年等值依据。')
   continue
  }
  if(s.bounds){
   make(box,'p','ICT 线索 · '+Number(s.computing.toFixed(8))+' / '+s.total+' 学分 · '+pct(s.bounds?displayPercent(s.computing,s.total):s.ratio))
   make(box,'p','ICT 中直接相关 · '+Number(s.specific.toFixed(8))+' / '+Number(s.computing.toFixed(8))+' 学分 · '+pct(s.bounds?displayPercent(s.specific,s.computing):s.related))
   if(s.possible)make(box,'p','另有 '+s.possible+' 学分无法归类。若全部为 ICT，上限为 '+pct(s.upper)+'。')
   if(s.review?.issues.length)continue
   const b=s.bounds
   const info=section(box,'ACS 课程门槛 · 不同学制试算')
   make(info,'small','显示比例向下保留两位，门槛按原始学分试算。假设已归类的课程不变，分别计算待核课程的影响。不要把不同学制同时套用。')
   for(const row of b.scenarios){
    const name=({b3:'标准三年学士',pg:'标准两年研究生',au12:'澳洲 12 科研究生',d1:'一年文凭',d2:'两年文凭'})[row.key]
    make(info,'p',name+' · 主修 '+row.cut+'% · '+row.low+(row.low===row.high?'':' 至 '+row.high))
   }
   if(s.computing){
    const pctBound=n=>displayPercent(n,1)+'%'
    make(info,'p','密切相关参考线 65% · '+b.state+' · 按现有线索试算 '+pctBound(b.lower)+' 至 '+pctBound(b.upper))
    if(b.required>1e-8)make(info,'small','若 ICT 总学分维持 '+s.computing+'，还需在其中核实至少 '+(Math.ceil(b.required*100-1e-8)/100)+' 相关学分才达到 65%。')
   }
   if(s.undecided)make(box,'p','已归入 ICT 的课程里，另有 '+s.undecided+' 学分的职业相关性待核。')
  }
  if(s.bounds?s.provisional:s.unresolved||!s.total||s.review?.issues.length)make(box,'p','暂算 · '+s.unresolved+' 门成绩或学分待核。请确认成绩单完整、科目归属'+(s.bounds?'和实际 ICT 内容':'')+'。','warn')
 }
 for(const w of r.education.warnings)make(parent,'p',w,'warn')
 if(r.education.rows.length){
  const detail=section(parent,'逐门课程依据 · '+r.education.rows.length)
  for(const [index,row] of r.education.rows.entries()){
   const item=make(detail,'div','','ledger-item')
   make(item,'strong',(row.code?row.code+' · ':'')+row.title)
   if(row.outline)make(item,'p',(row.usedOutline?'采用':'忽略')+'大纲第 '+row.outline.line+' 行 · '+(row.outline.title?'代码及科目名称一致 · ':'')+row.outline.content)
   make(item,'p',(row.credit??'—')+' 学分 · '+(row.mark||'')+' '+row.grade+' · '+grade[row.status]+(row.edited?' · 已调整':''))
   if(row.subjectExcluded)make(item,'small','该课程不计入本路径的专业学分摘要。')
   else if(row.subjects?.length)make(item,'small','专业主题 · '+row.subjects.join('、'))
   if(r.education.byAuthority){
    for(const branch of r.education.byAuthority)make(item,'small',branch.name+' · '+label(branch.rows[index]))
   }else if(row.split)make(item,'small',row.split.error||'按大纲拆分 · ICT '+row.split.itPct+'% · 其中密切相关 ICT 占整门课 '+row.split.jobPct+'%')
   else if(!row.subjectExcluded&&(!row.subjects?.length||row.related==='direct'))make(item,'small',(r.education.summaries.some(s=>s.bounds)?ict[row.ict]+' · ':'')+label(row))
  }
 }
 for(const [type,lines] of [['学历与专业',r.studyLines],['工作职责',r.dutyLines]]){
  if(!lines.length)continue
  const group=section(parent,type+'逐段比对 · '+lines.length)
  for(const row of lines){
   const item=make(group,'div','','ledger-item')
   make(item,'small','第 '+row.i+' 段 · '+label(row))
   make(item,'p',row.text)
  }
 }
 if(r.accounting){
  make(parent,'h3',r.authority+' · 必修能力逐项对照')
  make(parent,'small','只用已通过且有学分的记录初筛。逐项核实大纲、课程认可及内容深度后再带入。')
  for(const t of r.accounting.topics){
   const box=make(parent,'div','','ledger-item')
   make(box,'strong',t.label+' · '+(t.confirmed?'已核对':t.complete?'有课程线索，待核大纲':t.combinedOnly?'线索分散在不同学历，请核实能否合并':t.matches.length?'证据不完整':'未找到课程线索'))
   for(const v of t.matches)make(box,'p',['学历 '+v.program,v.code,v.title,v.grade,v.outline?'含大纲':'课名',v.valid?'':'待查通过状态、内容或适用地区'].filter(Boolean).join(' · '))
  }
  const ac=r.accounting
  make(parent,'p','工作评估 · 合计 '+ac.days+' 天 · 重叠 '+ac.overlap+' 天已去重 · 约 '+ac.estimate+' / 12 个月'+(ac.reached?' · 满一年参考日 '+ac.reached:''))
  make(parent,'small','从申请日前回溯十年。按连续期间的起日逐月折算，零散日期按当段实际月长估计。仅有年月时只计完整月。'+(r.authority==='CAANZ'?'从认可学历完成或适用会员准入当日起算。':'从认可学历完成次日起算，每段至少三个月。')+'最终以机构认定为准。')
  if(ac.cutoff)make(parent,'small','核算截至 '+ac.cutoff+' · 申请前五年 '+ac.recent+' 个整月 · 前三年 '+ac.currency+' 个整月（工作评估参考，不代表签证加分）')
  for(const v of ac.intervals)make(parent,'small','第 '+v.job+' 段 · '+v.from+' 至 '+v.to+(v.exact?'':'（按整月）')+' · '+v.days+' 天 · 去重后新增 '+v.added+' 天')
 }
 const p=r.periods
 make(parent,'h3','工作期间与认列条件')
 if(r.med)medView(parent,r.med,{make,section})
 if(r.sid){
  const {last,rows,total,fte,gap,need,issues,timeline}=r.sid
  const box=section(parent,'482 · TRA 路径 1 · 提名工种工作试算',true)
  make(box,'strong','已核实 '+total+' 个全职等值整月'+(need==null?' · 正规培训待核':' / '+need+' 个月 · 尚差 '+gap+' 个月'))
  make(box,'small','保守试算 · 仅取完整月，截止至最后完整月、评估启动或签证申请前一月中最早者。每月取已核实岗位中最高比例，上限一份全职。并行兼职另请 RTO 确认。')
  make(box,'small','请在「修正课程与工作记录」中核对每段提名职责、薪酬证据和 482 全职工时基准。未工作或工时改变时请分段。')
  for(const t of issues)make(box,'p',t,'warn')
  for(const j of rows)make(box,'p','第 '+j.index+' 段 · '+(j.reasons.length?j.reasons.join('、'):last?j.start+' 至 '+j.end+' · 采用 '+j.used+' 月 · 重叠排除 '+j.overlap+' 月':'待核截止日期'))
  if(timeline.length){
   const log=section(box,'截至 '+last+' · 逐月明细 · '+fte.toFixed(3)+' 个全职等值月')
   for(const t of timeline)make(log,'small',t.month+' · 第 '+t.index+' 段 · '+(100*t.share).toFixed(2)+'%')
  }
 }
 if(r.optometry)optometryView(parent,r.optometry,{make,section})
 if(r.admission)lawView(parent,r.admission,{make,section})
 if(r.practice)practiceView(parent,r.practice,{make,section})
 if(!r.nuclear&&(r.practice?.mode==='hours'||r.admission?.need))make(parent,'small','以上为注册或准入核对。以下带薪工作按另填的全职标准单独初筛，不代表可计分年资。')
 if(r.cwa)communityView(parent,r.cwa,{make,section})
 if(r.registration)boardView(parent,r.registration,{make,section})
 if(r.osteo?.qualification){
  const q=r.osteo.qualification
  make(parent,'p','Form 1A 学位名称线索 · 第 '+q.group+' 组第 '+q.line+' 行 · '+q.label+(q.date?' · 完成日 '+q.date:' · 日期待核'))
  make(parent,'small','课程名称相同仍须核实原件上的院校及认可期间。系统不会自动确认院校。')
 }
 if(r.osteo?.records)osteoRecordView(parent,r.osteo.records,{make,section})
 if(r.osteo?.rows.length)make(parent,'p','AOAC · 识别 '+r.osteo.rows.length+' 项。请先选择申请依据及核对阶段，再确认带入。表格或成绩不能证明已获注册。')
 if(r.chiro?.rows.length)make(parent,'p','CCEA · 识别 '+r.chiro.rows.length+' 项。先选评估途径及成绩依据，再核对并带入。不会自动认定通过。')
 if(r.survey)surveyView(parent,r.survey,{make,section})
 if(r.quantity)quantityView(parent,r.quantity,{make,section})
 if(r.physio)physioView(parent,r.physio,{make,section})
 if(r.physics)physicsView(parent,r.physics,{make,section})
 if(r.aopa)aopaView(parent,r.aopa,{make,section})
 if(r.ot)otView(parent,r.ot,{make,section})
 if(r.speech)speechView(parent,r.speech,{make,section})
 if(r.dietitian)dietView(parent,r.dietitian,{make,section})
 if(r.veterinary)veterinaryView(parent,r.veterinary,{make,section})
 if(r.architecture)architectureView(parent,r.architecture,{make,section})
 if(r.nuclear)nuclearView(parent,r.nuclear,{make,section})
 if(r.flying)aviationView(parent,r.flying,{make,section})
 if(r.dental)dentalView(parent,r.dental,{make,section})
 else if(r.pharmacy)pharmacyView(parent,r.pharmacy,{make,section})
 else if(r.naati)naatiView(parent,r.naati,{make,section})
 else if(r.imaging)imagingView(parent,r.imaging,{make,section})
 else if(r.lab)labView(parent,r.lab,{make,section})
 else if(r.psych)psychView(parent,r.psych,{make,section})
 else if(r.care)careView(parent,r.care,{make,section})
 else if(r.social)socialView(parent,r.social,{make,section})
 else if(r.iml)managementView(parent,r.iml,{make,section})
 else if(r.marineSurvey){
  const s=r.marineSurvey,box=section(parent,'AMSA · 船舶检验专业经验',true)
  make(box,'p',surveyorSummary(s))
  make(box,'p','已确认工作记录合计 '+s.checked.months+' 个月。须另核学位适用性、专业胜任证明与兼职折算。')
  for(const j of s.rows)make(box,'p','第 '+j.job+' 段 · '+(j.issues.join('、')||j.from+' 至 '+j.to+(j.ready?' · 本人已确认':' · 职责及证明待确认')))
 }
 else if(r.sea)seaReport(parent,r.sea,{make})
 else if(r.jrp)readyReport(parent,r,{make,section,link})
 else{
 if(r.acsService){
  const s=r.acsService
  const box=section(parent,'ACS · 按任职日期核算',true)
  make(box,'p','累计 '+s.total.months+' 个月（本人已核实 '+s.checked.months+' 个月） · 近十年 '+s.ten.months+' 个月（本人已核实 '+s.checkedTen.months+' 个月）')
  make(box,'small','按 '+s.anchor+' 回推，十年窗口从 '+s.from+' 起，工作最多计至 '+s.until+'。连续或重叠的工作合并后，从起始日逐月计算。中断前后不足月的零散天数不相加。此为初筛估算。')
  for(const b of s.total.blocks)make(box,'p',b.from+' 至 '+b.to+' · 第 '+b.entries.join('、')+' 段 · '+b.months+' 个月')
  if(s.skill){
   for(const choice of s.skill.choices)make(box,'p',choice.label+' · 年资达到日 '+choice.experience+' · 技能认定日试算 '+choice.date)
   const {first,after}=s.skill
   make(box,'strong','最早试算日 '+first.date+' · 次日起另有 '+after.days+' 天已核实的相关经历')
   make(box,'small','所需年资不重复计入。上述天数不直接换算签证分数，正式日期以 ACS 结果信为准。')
  }
  if(s.rows.length&&!s.complete)make(box,'small','请展开「修正课程与工作记录」，逐段核实职责、工作证明及 ACS 工作条件后再带入。')
 }
 const tradeDays=r.msa?.daily||r.offshore?.daily
 const vetDays=r.vet?.coverage?.exact&&r.vet.verified
 if(vetDays){
  const v=r.vet.answers
  make(parent,'p','已核实任职合并后共 '+v.total+' 个月 · 近十年 '+v.ten+' 个月 · 近五年 '+v.recent+' 个月 · 近五年学历后 '+(v.work===''?'待核学历':v.work+' 个月'))
 }
 if(!r.cwa&&!r.iml&&!r.teacher&&!r.accounting&&!r.engineering&&!r.nursing&&!r.acsService&&!tradeDays&&!vetDays)make(parent,'p','日期覆盖 '+p.calendar+' 个月（已去重） · 有相关职责线索 '+p.related+' 个月（未核工时与报酬） · 达到所填条件的初筛 '+p.total+' 个月 · 其中本人确认符合且经系统计算 '+p.checked+' 个月')
 if(!r.engineering&&!r.nursing&&!r.acsService&&!tradeDays&&!vetDays&&!p.checked)make(parent,'p','暂无足够证据确认可认列月数，不能据此推断没有经验。','warn')
 if(!r.cwa&&!r.iml&&!r.teacher&&!r.accounting&&!r.engineering&&!r.nursing&&p.total&&!r.acsService&&!tradeDays&&!vetDays)make(parent,'p','近十年 '+p.ten+' · 近五年 '+p.recent+' · 近三年 '+p.currency+' · 学历后 '+(p.post??'待填资格月')+' · 近五年学历后 '+(p.work??'待填资格月')+'（个月）')
 for(const [i,j] of r.entries.entries()){
  const box=make(parent,'div','','ledger-item')
  const range=r.acsService?.rows.find(v=>v.index===i+1)
  const together=r.vet?.coverage?.combined.some(v=>v.jobs.includes(i+1))
  if(r.engineering){
   const row=r.engineering.rows[i]
   make(box,'strong','第 '+(i+1)+' 段 · '+(row.start||'起日待核')+' 至 '+(row.end||'截止日待核'))
   make(box,'p',(j.hours?j.hours+' 小时/周':'周工时未知')+' · '+label(j))
   make(box,'p',row.issues.join('、')||'已纳入下方工程任职核算',row.issues.length?'warn':'')
  }else if(r.nursing){
   const row=r.nursing.rows[i]
   make(box,'strong','第 '+(i+1)+' 段 · '+(row.from||'起日待核')+' 至 '+(row.through||'截止日待核'))
   make(box,'p',(j.hours?j.hours+' 小时/周':'周工时未知')+' · '+label(j))
   make(box,'p',row.reasons.join('、')||'已纳入下方 ANMAC 实际工时核算',row.reasons.length?'warn':'')
  }else if(r.cwa||r.iml||r.accounting||r.teacher){
   make(box,'strong','第 '+(i+1)+' 段 · '+(j.startDay||j.start||'起日待核')+' 至 '+(j.current?'在职':j.endDay||j.end||'截止日待核'))
   make(box,'p',(j.hours?j.hours+' 小时/周':'周工时未知')+' · '+label(j))
   make(box,'p',j.reasons.join('、')||(j.verified?'符合（本人已核實）':'待核实职责或工时证明'),j.verified?'':'warn')
  }else if(j.tradeRange){
   make(box,'strong','第 '+(i+1)+' 段 · '+j.startDay+' 至 '+(j.current?'在职':j.endDay))
   make(box,'p',(j.hours?j.hours+' 小时/周':'周工时未知')+' · '+label(j))
   make(box,'p',j.tradeReady?'已按日期核对，计入期间见下方明细':j.tradeIssues.join('、')||'待核日期及证据',j.tradeReady?'':'warn')
  }else if(r.vet&&(vetDays||together||+j.hours>0&&+j.hours<20)){
   make(box,'strong','第 '+(i+1)+' 段 · '+(j.startDay||j.start||'起日待填')+' 至 '+(j.current?'在职':j.endDay||j.end||'截止日待填'))
   make(box,'p',(j.hours?j.hours+' 小时/周':'周工时未知')+' · '+label(j))
   const note=together?'仅在周工时合计达标的期间计入，详见下方同时任职核算。':j.vetReady&&+j.hours>=20?'已核实，按有效工作日期合并':j.reasons.join('、')||'职责、技能层级及证据待核'
   make(box,'p',note,together||j.vetReady&&+j.hours>=20?'':'warn')
  }else if(r.acsService){
   make(box,'strong','第 '+(i+1)+' 段 · '+(j.startDay||j.start||'起日待填')+' 至 '+(j.current?'在职':j.endDay||j.end||'截止日待填'))
   make(box,'p',(j.hours?j.hours+' 小时/周':'周工时未知')+' · '+label(j))
   make(box,'p',range?(range.checked?'符合（本人已核實）':'待核实证据')+' · 已纳入合并试算':j.dayIssues?.join('、')||'日期待核或在核算范围外',range?'':'warn')
  }else{
  make(box,'strong','第 '+(i+1)+' 段 · '+(j.start||'起月待填')+' 至 '+(j.current?r.asOf:j.end||'截止月待填'))
  make(box,'p','覆盖 '+(j.count??'待查')+' 个月 · '+(j.hours?j.hours+' 小时/周':'周工时未知')+' · '+label(j))
  make(box,'p',j.reasons.length?j.reasons.join('、'):'去重后 '+j.used+' 个月 · '+(j.verified?'符合（本人已核實）':'待核实证据'),j.reasons.length?'warn':'')
  }
  if(j.msa){
   if(j.msa.basis)make(box,'small','累计全职基准 '+j.msa.basis+' 小时/周 · 近三年 38 小时/周')
   for(const v of j.msa.rows){
    const items=v.names.map(k=>msaSources(j.msa.type)[k])
    make(box,'p',(v.key==='period'?'本段':v.key+' 年')+' · 薪酬证明 '+v.count+' / '+v.need+' 类'+(v.eligible?'':' · 暂不计入')+(items.length?' · '+items.join('、'):''),v.eligible?'':'warn')
   }
  }
  make(box,'small','工作、工时及薪资证明 · '+(j.proof==='yes'?confirmed:j.proof==='no'?'缺件':assumed))
  if(j.vetDocs&&j.reference!=='no'&&j.vetEligible!=='no'){
   make(box,'small','VETASSESS · 已核 '+j.vetDocs.details.length+' 项，待处理 '+j.vetDocs.issues.length+' 项')
   for(const issue of j.vetDocs.issues)make(box,'small',issue,'warn')
  }
  if(j.acsBreaks||j.vetBreaks||j.tradeBreaks){
   const leave=j.acsBreaks||j.vetBreaks||j.tradeBreaks
   make(box,'small',leave.issues.length?leave.issues.join('、'):'本段所列休假合并后 '+leave.days+' 天 · '+leave.blocks.map(b=>b.from===b.to?b.from:b.from+' 至 '+b.to).join('、'),leave.issues.length?'warn':'')
  }
  if(j.acsMixed&&j.reference!=='no'){
   const m=j.acsMixed
   make(box,'small','ACS · '+m.label+' · 已核 '+m.details.length+' 项，待处理 '+m.issues.length+' 项')
   for(const issue of m.issues)make(box,'small',issue,'warn')
  }
  if(j.acsDates)for(const v of j.acsDates.details)make(box,'small',v)
  if(j.acsProof)employmentView(box,j.acsProof,make)
  if(j.partial&&!r.cwa&&!r.iml&&!r.teacher&&!r.accounting&&!r.engineering&&!r.nursing&&!r.acsService&&!vetDays)make(box,'small','已排除首尾不足整月的部分，按日审查可能有差异。')
 }
 }
 if(r.offshore){
  const {route,total,currency,gap,recentGap,first,last,timeline}=r.offshore
  const box=section(parent,'TRA OSAP · 提名工种与直接相关工作',true)
  make(box,'p',route.code+' · '+route.selection)
  for(const issue of route.issues)make(box,'p',issue,'warn')
  if(route.blocked)make(box,'p','以下仅作工时对照，暂不带入申请条件。','warn')
  else make(box,'p','通过评估后 · '+route.outcome)
  make(box,'p','已核实累计 '+total+' / '+(route.need??'待核')+' 个月 · 近期提名工种 '+currency+' / 12 个月')
  if(gap||recentGap)make(box,'p',[gap?'累计尚差 '+gap+' 个月':'',recentGap?'近期提名工种尚差 '+recentGap+' 个月':''].filter(Boolean).join(' · '),'warn')
  if(r.offshore.daily)tradeDaysView(box,r.offshore.daily,{make,section})
  else make(box,'small','只算已核实的完整月。近期窗口 '+(first<=last?first+' 至 '+last:'晚于所选截止月')+'。期间冲突或兼职合并由 RTO 另核。')
  if(!r.offshore.daily&&timeline.length){
   const history=section(box,'逐月查看 OSAP 年资')
   for(const v of timeline)make(history,'p',v.month+' · 第 '+v.job+' 段 '+(v.role==='nominated'?'提名':'直接相关')+' × '+v.fraction.toFixed(3)+(v.recentJob?' · 近期第 '+v.recentJob+' 段 × '+v.recent.toFixed(3):'')+(v.overlap?' · 重叠':''))
  }
 }
 if(r.training)trainingView(parent,r.training,{make,section,link})
 if(r.awardCue)make(parent,'p','TRA 资格原文与参考名称相符 · '+r.awardCue.code+' · '+r.awardCue.title+'。请核对已获证书及本工种学习单元。')
 if(r.msa){
  const box=section(parent,'TRA MSA · 薪酬证据与折算月数',true)
  const {first,last,total,currency,gaps,timeline,route}=r.msa
  for(const issue of route.issues)make(box,'p',issue,'warn')
  if(route.blocked)make(box,'p','以下仅作工时对照，不带入 MSA 条件。','warn')
  make(box,'p','已核实累计 '+total+' / 36 个月 · 近期 '+currency+' / 12 个月 · '+(r.msa.daily?'按任职日期核算':first<=last?first+' 至 '+last:'所选截止月早于近期窗口'))
  for(const gap of gaps)make(box,'p',gap,'warn')
  if(r.msa.daily)tradeDaysView(box,r.msa.daily,{make,section})
  else make(box,'small','只计入已确认的工作和证明。海外自雇按公历年逐年检查。按整月保守估算，零散天数和并行兼职需另核。')
  if(!r.msa.daily&&timeline.length){
   const history=section(box,'按月查看折算依据')
   for(const row of timeline)make(history,'p',row.month+' · 累计第 '+row.job+' 段 × '+row.total.toFixed(3)+(row.recentJob?' · 近期第 '+row.recentJob+' 段 × '+row.recent.toFixed(3):'')+(row.overlap?' · 有重叠':''))
  }
 }
 if(r.teacher){
  const {stp,counts}=r.teacher
  const box=section(parent,'AITSL · 实习证明与任教经历',true)
  make(box,'p','ITE 实习线索 '+stp.practice+' / 45 天'+(stp.primary||stp.lower?' · 小学高年级 '+stp.primary+' 天 · 初中 '+stp.lower+' 天':'')+(stp.additional?' · 独立特教资格另计 '+stp.additional+' / 30 天':''))
  make(box,'small','只识别含 STP 或受督导实习标记、天数、年龄及场所的记录。按原件核实分段、不重叠和签发机构后才可带入。不能按任教月数推算实习。')
  for(const row of stp.rows){
   make(box,'p','第 '+row.line+' 行 · '+row.days+' 天 · '+(row.ages?row.ages+' 岁 · ':'')+(row.reason||({practice:'ITE 实习',primary:'小学高年级',lower:'初中',additional:'独立特教实习'})[row.kind]),row.reason?'warn':'')
   make(box,'small',row.text)
  }
  if(!stp.rows.length)make(box,'p','未识别实习段。请核对大学证明，可在评估条件内粘贴分段原文。')
  if(r.entries.length){
   const {service,intervals,months,cutoff}=r.teacher
   make(box,'small','截至 '+cutoff+' · 按满足全部学历要求次日起、SES 申请前十年试算。在职最晚计至雇主信日。仅有年月时取整月。按连续期间起日折算，零散天数及最终认定以机构为准。')
   for(const [key,title,target] of [['au','澳洲',12],['off','海外',36]]){
    const item=service[key]
    make(box,'p',title+' · '+item.days+' 天 · 约 '+item.estimate+' / '+target+' 个月'+(item.reached?' · 参考达到日 '+item.reached:' · 还差约 '+Number((target-item.estimate).toFixed(3))+' 个月'))
   }
   if(service.unknown.days)make(box,'p','跨地区重叠 '+service.unknown.days+' 天，未分配至任何地区。请核对实际地点和任期。','warn')
   for(const v of intervals)make(box,'p','第 '+v.index+' 段 · '+v.code+' · '+(v.region==='au'?'澳洲':'海外')+' · '+v.from+' 至 '+v.to+(v.exact?'':'（按整月）')+' · 去重前 '+v.days+' 天')
   if(months.length){
    const list=section(box,'按月查看任教天数及重叠')
    for(const m of months)make(list,'p',m.month+' · 第 '+m.sources.join('、')+' 段 · 澳洲 '+m.au+' 天 · 海外 '+m.off+' 天 · 地区待核 '+m.unknown+' 天 · 重叠 '+m.overlap+' 天')
   }
  }
 }
 if(r.engineering){
  const e=r.engineering
  const box=section(parent,'Engineers Australia · 英语及相关工作评估',true)
  eaView(box,e.exam,make)
  make(box,'p','按适用资格完成次日起算，最多计至递交前一天及所选截止月底。每周至少 20 小时，先扣除休假，再合并连续任职。工程经理须核对先后顺序。')
  make(box,'small','核算区间 · '+(e.from||'资格日期待核')+' 至 '+e.until+'。'+(e.approximate?'部分日期只有年月，资格按月底完成、工作按整月试算。':'')+'零散余日不跨中断拼成整月。')
  for(const j of e.rows){
   make(box,'p','第 '+j.index+' 段 · '+(j.start||'待核')+' 至 '+(j.end||'待核')+' · '+(j.issues.length?'待核 · '+j.issues.join('、'):'符合（本人已核實）'),j.issues.length?'warn':'')
   if(j.proof){
    make(box,'small',j.proof.label+' · 核对 '+j.proof.from+' 至 '+j.proof.to+(j.proof.days?' 的缺口':'，日期覆盖完整'))
    for(const gap of j.proof.gaps)make(box,'p',gap.from+' 至 '+gap.to+' · 缺 '+gap.days+' 天','warn')
   }
   for(const t of j.leave)make(box,'small','排除 · '+t.from+' 至 '+t.to)
  }
  if(e.manager){
   make(box,'p','专业工程师 '+e.engineer+' / 60 个月'+(e.fifthDay?' · 满五年参考日 '+e.fifthDay:''))
   make(box,'p','其后工程经理 '+e.management+' / 24 个月'+(e.secondDay?' · 满两年参考日 '+e.secondDay:''))
   if(e.overlapDays||e.earlyDays)make(box,'p','两类职务重叠 '+e.overlapDays+' 天 · 五年专业经验前的管理经历 '+e.earlyDays+' 天。暂不计入，请核对任职证据。','warn')
  }else make(box,'p','已核实且去重的相关工程经历 '+e.engineer+' 个月。')
  if(e.timeline.length){
   const d=make(box,'details')
   make(d,'summary','按日核算 · 查看合并期间与重叠')
   for(const [title,s] of [['工程',e.professional],['管理',e.executive]])for(const b of s.blocks)make(d,'p',title+' · '+b.from+' 至 '+b.to+' · '+b.months+' 个月')
   for(const t of e.timeline)make(d,'small',t.from+' 至 '+t.to+' · 第 '+t.ids.join('、')+' 段 · '+(t.role==='overlap'?'职务冲突，暂扣':t.role==='manager'?'管理经历，另核先后顺序':'工程经历')+(t.ids.length>1&&t.role!=='overlap'?'，重叠只计一次':''))
  }
 }
 if(r.vet){
  const box=section(parent,'VETASSESS · 分支逐月分配',true)
  const c=r.vet.coverage
  make(box,'p',c?.exact?'近十年按本人核实的日期合并连续工作，重叠日不重复。学历完成日明确时从次日起算，只有月份则从次月起算。':'按完整日历月试算，重叠月份取一次。补齐实际起止日期及核实资料后再核算连续期间。')
  if(c?.combined.length||c?.short.length||c?.pending.length||r.entries.some(v=>+v.hours>0&&+v.hours<20)){
   make(box,'strong','同时任职 · 周工时')
   make(box,'p','同一期间内不同相关岗位的周工时可合并试算。请在工作记录中核实岗位编号。每周合计不足 20 小时的期间不计入，最终以机构审核为准。')
   for(const row of [...c.combined,...c.short])make(box,'p',row.from+' 至 '+row.to+' · 第 '+row.jobs.join('、')+' 段 · 每周 '+row.hours+' 小时 · '+(row.hours>=20?'合并计入':'未达 20 小时'))
   for(const row of c.conflicts)make(box,'p',row.from+' 至 '+row.to+' · 岗位 '+row.position+' 的工时记录冲突，请核实。','warn')
   make(box,'small','合并工时仅用于职业评估试算，不自动增加签证加分月份。')
   link(box,'VETASSESS · 同时任职说明',concurrentGuide)
  }
  make(box,'p',r.vet.window)
  if(c?.sources?.length){
   const trace=section(box,'扣除休假后 · 计入的工作期间与岗位')
   for(const s of c.sources)make(trace,'p',s.from+' 至 '+s.to+' · 第 '+s.jobs.join('、')+' 段')
   make(trace,'small','同一天仅计一次。此处列出参与核算的工作段，具体途径另按学历与时间窗口核算。')
  }
  if(r.vet.publicationDates?.length)make(box,'p','文件明列的发表日期 · '+r.vet.publicationDates.join('、')+'。请核实对应成果，多项时自行选择。')
  const study=r.vet.study
  make(box,'strong','学历与专页专业示例对照')
  for(const m of study.conditional||[])make(box,'p','学历第 '+m.line+' 行 · '+m.term+' · '+m.note,'warn')
  if(study.examples)make(box,'p',study.scope?study.scope+' · '+study.examples.join('、'):'请选定医疗技术员专科后再核对专业示例。一般医学及外科学位另核。')
  for(const m of study.conflicts)make(box,'p','学历第 '+m.line+' 行 · '+m.term+' 与专页不认可的专业示例相符，请核对所用资格。','warn')
  if(study.topics.length){
   make(box,'small','逐项查找课程与大纲中的原词。未找到时需核对教学内容；出现名称不保证覆盖要求。')
   for(const t of study.topics)make(box,'p',t.term+' · '+(t.records.map(v=>'学历 '+v.program+' · '+v.code+' 第 '+v.line+' 行 '+v.status).join('、')||'未找到原词'))
  }
  if(study.alignment){
   const {rows,code,edition,url}=study.alignment
   make(box,'strong','学历与实际工作对照')
   if(study.alignment.gap)make(box,'p',study.alignment.gap,'warn')
   link(box,'澳洲统计局 · ANZSCO '+edition+' · '+code,url)
   make(box,'small','以下中英文词用于查找线索。只比较明确专业、已通过且有学分的课程及关联大纲，与同一方向的工作描述。不能凭词语命中认定主修或增加年资。')
   for(const row of rows){
    make(box,'strong',row.label+' · '+(row.paired?'两边有线索':row.work.length?'待补课程依据':row.education.length?'待补工作依据':'未找到相应线索'))
    make(box,'small','职业描述摘词 · '+row.source)
    for(const c of row.education)make(box,'p',(c.program?'学历 '+c.program+' · '+c.code+' · ':'')+c.type+'第 '+c.line+' 行 · '+c.term)
    for(const w of row.work)make(box,'p','工作第 '+w.job+' 段 · '+w.term+(w.verified?' · 已自报核实':' · 工时或证据待核'))
   }
  }
  if(!study.terms&&!study.alignment)make(box,'p','没有已整理的专业示例，请核对职业原文及课程大纲。')
  if(study.terms){
   for(const m of study.matches)make(box,'p','学历第 '+m.line+' 行 · '+m.kind+'相符 · '+m.term)
   if(!study.matches.length)make(box,'p','未找到明确相符的主修或学位名称，需另核专业。')
   for(const c of study.subjects)make(box,'p','学历 '+c.program+' · 第 '+c.line+' 行 · '+c.code+' · '+c.terms.join('、')+' · '+c.result+(c.credit?' · '+c.credit+' 学分':''))
   make(box,'small','单科或大纲出现专业词只作为线索，不能据此判定主修或资格等值。未匹配也不表示不符合。')
  }
  for(const b of r.vet.rows){
   make(box,'strong',b.title)
   if(b.prior)make(box,'p',b.source+' · '+b.priorCount+' / '+b.prior+' 个月 · '+(b.first||'待补'))
   make(box,'p',(b.prior?'其后近五年':b.source)+' · '+b.count+' / '+b.target+' 个月 · '+(b.used||'待补'))
   if(b.supplement){
    const s=b.supplement
    make(box,'p','主学历第 '+(s.primary||'待选')+' 组 · 额外学历第 '+s.group+' 组 · '+(s.title||'名称待核')+' · '+(s.date||'日期待核'))
    make(box,'small','主学历完成后核算工作，额外学历用于核对本分支的年资门槛。请确认两份学历独立、相关性与澳洲等值等级。')
    if(s.study){
     const t=s.study
     make(box,'strong','额外学历 · '+t.observed+'对照')
     if(t.source)link(box,'查看 ANZSCO 职业说明',t.source)
     for(const m of t.majors)make(box,'p','第 '+m.line+' 行 · '+m.kind+' · '+m.term)
     for(const m of t.conditional||[])make(box,'p','第 '+m.line+' 行 · '+m.term+' · '+m.note,'warn')
     if(!t.majors.length)make(box,'small','未找到明确的专业名称或方向线索，请核对实际主修和课程大纲。')
     if(t.total)make(box,'p','已通过且可核对的 '+t.total+' 学分中，有 '+t.matched+' 学分的课程出现相关线索。')
     else make(box,'small','没有可统计的已通过课程学分。')
     for(const h of t.hits)make(box,'p',h.code+' · 成绩单第 '+h.line+' 行'+(h.outline?' · 已参考大纲第 '+h.outline+' 行':'')+' · '+h.credit+' 学分 · '+h.terms.join('、'))
     for(const w of t.work)make(box,'p',w.label+' · 工作第 '+w.jobs.join('、')+' 段也有线索')
     for(const note of t.issues)make(box,'p',note,'warn')
     make(box,'small','每门课只计一次。词语相符不能确定专业等值或获批概率，未匹配的课程可补充大纲。')
    }
    if(s.review)make(box,'small','专页未提供与本分支完全对应的起算示例，实际起算需另核。','warn')
    for(const item of s.issues)make(box,'p',item,'warn')
   }
   if(b.scenario){
    const s=b.scenario
    const preview=section(box,'若机构接受一般相关工作 · 仅试算')
    make(preview,'p','第 '+s.jobs.join('、')+' 段申请按一般相关工作核对。'+(s.exact?'按实际日期去重。':'按完整日历月去重。')+'不改变初筛、认定日或积分。')
    make(preview,'p','前段还差 '+(b.prior-s.priorCount)+' 个月 · '+s.priorCount+' / '+b.prior+' 个月 · '+(s.first||'无可用期间'))
    make(preview,'p',s.priorCount<b.prior?'前段尚未达到门槛，暂不分配后段。':'其后近五年高度相关工作还差 '+(12-s.count)+' 个月 · '+s.count+' / 12 个月 · '+(s.used||'无可用期间'))
   }
   if(b.basis)make(box,'p',b.basis+' · '+(b.anchor||'待补')+' · 工作达标日 '+(b.met||'待核'))
   if(b.card?.from)make(box,'small','材料中本期 ADAS 有效期 '+b.card.from+' 至 '+b.card.to+'，请本人确认。')
   if(b.qualifying&&b.verified)make(box,'p',(b.prior?'前段之后的资格工作期':'资格工作期')+' · '+b.qualifying)
   if(b.date)make(box,'p','技能认定日试算 '+b.date+' · 自该日起近十年内有 '+b.after+' 天提名工作，按连续期间计 '+b.afterMonths+' 个完整月。仅供职业评估核对，不直接换算签证加分。')
   if(b.verified)make(box,'small','所需工作期间已按自报证据分配，资格另核。')
  }
 }
 if(r.nursing){
  const {recent,au,off,rows}=r.nursing
  const box=section(parent,'ANMAC · 实际带薪工时与推荐信',true)
  nurseExamView(box,r.nursing.exam,make)
  const w=r.nursing.window
  make(box,'p',(w.submitted?'按递交日 '+w.submitted:'未填递交日，暂按所选截止月底')+' 回溯五年 · '+w.from+' 至 '+w.until+'。以实际带薪小时核对。连续记录合并后按起日算足月，中断两侧的余日不相加。只有月份时按完整月初筛。跨界须补实际时数。')
  for(const [title,b,m,h] of [['近五年提名经历（适用时）',recent,3,260],['结果信 · 澳洲',au,12,1040],['结果信 · 海外',off,36,3120]])make(box,'p',title+' · '+b.months+' / '+m+' 个月 · '+b.hours+' / '+h+' 小时')
  for(const [k,title] of [['recent','近五年'],['au','澳洲'],['off','海外']]){
   const spans=r.nursing.combined[k]
   if(!spans.length)continue
   const d=make(box,'details')
   make(d,'summary',title+' · 查看合并日期与余日')
   for(const s of spans)make(d,'p',s.from+' 至 '+s.through+' · 第 '+s.rows.join('、')+' 段 · '+s.months+' 个月，余 '+s.remaining+' 天 · '+s.hours+' 小时')
  }
  if(r.code!=='254111'){
   for(const [k,h] of Object.entries(r.nursing.registered))make(box,'p','Full · '+approved[k]+' · 自 2017 年起带薪注册护士 '+h+' / 1800 小时（仅适用分支）')
   for(const row of rows)if(row.country&&(row.rnOverlap||row.rnReasons.length))make(box,'p','第 '+row.i+' 段 · '+approved[row.country]+' · '+(row.rnOverlap?'注册护士经历重叠，请拆段':row.rnReasons.join('、')))
  }
  for(const row of rows)make(box,'p','第 '+row.i+' 段 · '+(row.total||'待补')+' 小时 · '+(row.reasons.join('、')||(row.recent?'近五年计入 '+row.recent.hours+' 小时':'已纳入')))
 }
 if(r.days&&!r.acsService){
  const day=r.days
  const box=section(parent,'ACS · 毕业后实际工作日历天数',true)
  make(box,'p','课程完成日 '+(day.completion||'待补')+' · 截至 '+day.until+' · 毕业次日起算，重叠日仅计一次。只用于澳洲毕业生工作分支。')
  if(day.completion)for(const [label,v] of [['有日期及职责线索',day.estimate],['本人核实证据与资格',day.verified]]){
   make(box,'p',label+' · '+v.total+' / 365 天'+(v.met?' · 第 365 天为 '+v.met:day.missing?' · '+day.missing+' 段待核':' · 距门槛 '+(365-v.total)+' 天'))
  }
  for(const row of day.rows)make(box,'p','第 '+row.i+' 段 · '+(row.reason||row.days+' 天（合并前）'))
  if(day.missing)make(box,'p','缺少精确日期、工时或证明时，仅列能核算的部分。可以在修正记录中补充。','warn')
 }
 for(const w of r.warnings)make(parent,'p',w,'warn')
 for(const d of r.offsets){
  const box=make(parent,'div','','box')
  make(box,'strong',d.label+(d.earliest?' · 较早达到的方案':''))
  if(d.need)make(box,'p','月数进度 '+(d.cut??'待核')+' / '+d.need+' 个月')
  if(d.fromDay)make(box,'p','自 '+d.fromDay+' 起单岗工时达标的已核实工作 '+d.days+' 天，共 '+d.eligible+' 个完整月（澳洲 '+d.domestic+'，海外 '+d.overseas+'，跨地区或待核 '+(d.eligible-d.domestic-d.overseas)+'）。含另核的同组工作，合并工时不计入此项。')
  else if(d.date)make(box,'p','参考月份 '+d.date+' · 其后近十年已核实且符合工时的月份 '+d.eligible+'（澳洲 '+d.domestic+'，海外 '+d.overseas+'，地区待核 '+(d.eligible-d.domestic-d.overseas)+'）')
  if(d.why)make(box,'p',d.why)
 }
 if(!r.teacher&&!r.accounting&&!r.vet&&!r.acsService&&!r.survey&&!r.quantity&&!r.physio&&!r.physics&&!r.aopa&&!r.ot&&!r.speech&&!r.dietitian&&!r.veterinary&&!r.architecture&&!r.jrp&&!r.sea&&!r.iml&&!r.cwa&&!r.social&&!r.care&&!r.psych&&!r.lab&&!r.nuclear&&!r.flying&&!r.dental&&!r.pharmacy&&!r.naati&&!r.imaging&&r.authority!=='AMSA')make(parent,'small','按完整日历月初筛，重叠月只取一份。起止只到月份时假设覆盖整月。CA ANZ、CPA、IPA、AITSL、ACS、VETASSESS 和 Engineers Australia 按每周 20 小时核对，TRA MSA 澳洲通常按 38 小时初估，海外须核实当地标准，其他机构需提供适用全职基准。正式核定日期、例外与可计分经验须凭机构和签证要求核对。')
 if(r.authority.startsWith('ACS')){
  link(parent,'ACS 工作证明信','https://www.acs.org.au/msa/infohub/employment-references.html')
  link(parent,'ACS 薪资凭证','https://www.acs.org.au/msa/infohub/payment-evidence.html')
  link(parent,'ACS 课程','https://www.acs.org.au/msa/infohub/qualifications-evidence.html')
  link(parent,'ACS 并行工作','https://www.acs.org.au/msa/infohub/experience-evidence.html')
  link(parent,'ACS 认定日','https://www.acs.org.au/msa/infohub/skill-level-requirement-met-date.html')
 }
 if(r.authority==='VETASSESS')link(parent,'VETASSESS 认定日','https://www.vetassess.com.au/skills-assessment-for-migration/skills-assessment-for-professional-occupations/application-process-for-a-professional-or-general-skills-application')
 if(!r.jrp&&r.authority.split(' (')[0]==='TRA')link(parent,'TRA MSA','https://www.tradesrecognitionaustralia.gov.au/download/169/migration-skills-assessment-program-guidelines/519/migration-skills-assessment-applicant-guidelines/pdf')
}
let cache
const profile=form=>Object.fromEntries(new FormData(form))
export function clearRecord(){if(cache)for(const [k,v] of cache.fills)if(cache.form.elements[k]?.value===v)cache.form.elements[k].value='';cache=null;document.getElementById('ledger').replaceChildren()}
function leaveSource(parent,job){
 if(!job.leaveRows)return
 for(const r of job.leaveRows)make(parent,'small','工作记录第 '+r.source+' 行 · '+(r.status==='full'?'全薪假，未自动扣除':r.status==='review'?'请核对日期及薪资性质，修正下方待核行或删除不适用项':'原文休假 · '+r.value),r.status==='review'?'warn':'')
}
function control(el,label,kind,value,change){
 const attestation=typeof kind==='object'&&kind.yes&&kind.no&&Object.keys(kind).length===3&&isMaterial(label)&&!/(?:是否.*(?:缺|无)|冲突)/.test(label)
 const l=make(el,attestation?'div':'label',label)
 const input=make(l,typeof kind==='object'?'select':kind==='textarea'?'textarea':'input')
 if(typeof kind==='object')for(const [k,v] of Object.entries(kind))input.add(new Option(v,k))
 else if(kind!=='textarea')input.type=kind
 if(kind==='number'){input.min='0';input.step='any'}
 if(kind==='month'){input.min='1900-01';input.max=lastClosed()}
 input.value=value??''
 input.addEventListener(kind==='number'?'input':'change',()=>change(input.value))
 if(attestation)materialCheck(l,input,label)
 return input
}
function button(el,text,fn){
 const b=make(el,'button',text,'quiet')
 b.type='button';b.onclick=fn
 return b
}
export function updateLedger(x,form){
 const parent=document.getElementById('ledger')
 if(!form.dataset.acsEquivalentReset){
  form.dataset.acsEquivalentReset='1'
  const reset=e=>{
   if(!['study','outlines','gate_ACS_equivalentTotal','gate_ACS_study','gate_ACS_research','acsPath','degree'].includes(e.target.name))return
   const proof=form.elements.gate_ACS_equivalentProof
   if(proof?.value){proof.value='';proof.syncMaterial?.()}
  }
  form.addEventListener('input',reset,true)
  form.addEventListener('change',reset,true)
 }
 const leave=form.querySelector('[name=gate_TRA_leave]')
 if(leave&&!leave.dataset.reviewReset){
  leave.dataset.reviewReset='1'
  leave.addEventListener('input',()=>{
   const review=form.querySelector('[name=gate_TRA_leaveReview]')
   if(review){review.value='';review.syncMaterial?.()}
  })
 }
 const p=profile(form)
 const practice=x?.authorities.find(a=>a==='ANZSNM'||hasPractice(a))
 const mode=practice&&p['gate_'+practice+'_recency']
 if(!x||(!(regulated(practice)&&(p.other||p['gate_'+practice+'_plan']||p['gate_'+practice+'_review']))&&!(practice==='AOAC'&&(p.other||p.english))&&!(practice==='CCEA'&&p.other)&&!p.gate_ISNSW_submission&&!p.gate_ISNSW_lines&&!(x?.authorities.includes('ISNSW')&&(p.english||p.other))&&!p.gate_AIQS_submission&&!(x?.authorities.includes('AIQS')&&p.english)&&!p.gate_APC_submission&&!(x?.authorities.includes('APC')&&p.english)&&!p.gate_ACPSEM_submission&&!(p.authority==='ACPSEM'&&p.english)&&!p.gate_AOPA_submission&&!(x?.authorities.includes('AOPA')&&(p.english||p.other||p.gate_AOPA_edition))&&!p.gate_OTC_submission&&!(x?.authorities.includes('OTC')&&p.english)&&!p.gate_SPA_submission&&!(x?.authorities.includes('SPA')&&(p.english||p.other))&&!p.gate_DAA_submission&&!p.gate_DAA_lines&&!(x?.authorities.includes('DAA')&&(p.english||p.other))&&!(x?.authorities.includes('AVBC')&&p.english)&&!p.gate_AVBC_submission&&!p.gate_AACA_submission&&!p.gate_ANZSNM_submission&&!p.gate_CASA_submission&&!p.gate_ADC_submission&&!p.gate_APharmC_submission&&!p.gate_NAATI_submission&&!p.gate_NAATI_renew&&!p.gate_ASMIRT_submission&&!p.gate_AIMS_submission&&!p.gate_APS_request&&!p.gate_APS_placement&&!p.gate_ACECQA_lines&&!p.gate_ACECQA_submission&&!p.socialRoute&&!p.gate_AASW_lines&&!p.gate_Community_submission&&p.gate_IML_examples!=='local'&&!p.gate_IML_submission&&p.gate_OCANZ_plan!=='yes'&&!(x.authorities.some(a=>a.startsWith('Legal'))&&p.other)&&!p.gate_Legal_prep&&(!mode||mode==='skip')&&!(x.authorities.includes('Engineers Australia')&&p.english)&&!(x.authorities.includes('ANMAC')&&p.nurse==='other'&&p.english)&&!p.gate_MedBA_entry&&p.gate_ACS_mode!=='mixed'&&p.vetEvidence!=='individual'&&!p.study&&!p.duties&&!p.gate_AITSL_placements)){parent.hidden=true;clearRecord();return}
 const voyages=x.authorities.includes('AMSA')&&x.name!=='Marine Surveyor'
 const key=JSON.stringify([p.gate_AMSA_method,p.gate_AMSA_rank,p['gate_AMSA_'+p.gate_AMSA_rank+'Route'],x.name,p.authority,p.study,p.duties,p.outlines,p.traPath])
 parent.hidden=false
 if(cache?.key===key){cache.refresh();return}
 clearRecord()
 const parsed=prepare(p.study,p.duties,p.outlines)
 const eaAccount=(p.authority||x.authorities[0])==='Engineers Australia'
 const marineAccount=x.name==='Marine Surveyor'
 const initial=marineAccount?surveyorDates(parsed):eaAccount?engineeringDates(parsed):parsed
 const cfg={asOf:lastClosed(),qualification:initial.completion,courses:{},decisions:[],extra:[]}

 parent.replaceChildren()
 const root=section(parent,'自动核算 · 逐门课程及工作期间',true)
 make(root,'small',materialHint)
 if(eaAccount)make(root,'small','请选择或填写适用工程学历的实际完成日期。仅有颁证日期或不明确的专业时，请手动核对。')
 make(root,'small','可修正课程、工时和日期。修改某段工作的期间、工时、薪资、地区或职责后，请重新确认该段证明。更换职业或修改原文会重新计算。')
 const mixedNav=make(root,'div')
 const inputs=make(root,'div','','pair')
 const pltHost=x.authorities.some(a=>a.startsWith('Legal'))?make(root,'div'):null
 let pltKey
 const display=make(root,'div'),actions=make(root,'div')
 const edit=section(root,'修正课程与工作记录')
 const change=(obj,k,v)=>{
  if(obj[k]!==v&&(k==='choice'||Object.values(cfg.courses).includes(obj))){
   const proof=form.elements.gate_ACS_equivalentProof
   if(proof?.value){proof.value='';proof.syncMaterial?.()}
  }
  obj[k]=v;refresh();document.getElementById('result').replaceChildren()}
 let monthControl,dayControl
 for(const [k,t] of [['asOf','最后完整月'],['qualification','资格完成月'],['skilled','机构已认定的技能月（如有）']]){
  if(voyages&&k!=='asOf'||(x.authorities.includes('ISNSW')||x.authorities.includes('AIQS')||x.authorities.includes('APC')||p.authority==='ACPSEM'||x.authorities.includes('AOPA')||x.authorities.includes('OTC')||x.authorities.includes('SPA')||x.authorities.includes('DAA')||x.authorities.includes('AVBC')||x.authorities.includes('AACA')||x.authorities.includes('ANZSNM')||x.authorities.includes('CASA')||x.authorities.includes('ADC')||x.authorities.includes('APharmC')||x.authorities.includes('NAATI')||x.authorities.includes('ASMIRT')||x.authorities.includes('AIMS')||x.authorities.includes('APS')||x.authorities.includes('ACECQA')||x.authorities.includes('AASW')||x.authorities.includes('Community Work Australia'))&&k==='qualification')continue
  const field=control(inputs,t,'month',cfg[k],v=>{if(!v&&k==='asOf')field.value=lastClosed();if(k==='asOf'&&accountants.includes(account)){
   for(const [i,j] of [...parsed.employment.jobs,...cfg.extra].entries()){
    const o=cfg.decisions[i]
    if(o&&(o.current??j.current))Object.assign(o,{proof:'',accountDocs:'',originalDuties:'',accountReason:'',accountAccepted:'',thirdParty:'',selfDeclaration:''})
   }
   cfg.asOf=field.value;draw()
  }if(k==='asOf'&&account==='Engineers Australia'){
   for(const [i,j] of [...parsed.employment.jobs,...cfg.extra].entries()){
    const o=cfg.decisions[i]
    if(o&&(o.current??j.current))Object.assign(o,{proof:'',eaPay:'',eaScope:'',eaRef:'',eaGov:'',eaBusiness:'',eaClients:''})
   }
   cfg.asOf=field.value;draw()
  }if(k==='asOf'&&account==='ANMAC'){for(const [i,j] of [...parsed.employment.jobs,...cfg.extra].entries())if((cfg.decisions[i]?.current??j.current)&&cfg.decisions[i])Object.assign(cfg.decisions[i],{proof:'',letter:'',rnProof:'',recentPaid:'',recentRange:'',paidTotal:''});cfg.asOf=field.value;draw()}if(k==='asOf'&&(msa||offshore)){
   for(const [i,j] of [...parsed.employment.jobs,...cfg.extra].entries()){
    const o=cfg.decisions[i]
    if(o&&(o.current??j.current))Object.assign(o,{proof:'',msaSource:'',msaPay:'',msaDocs:{},osWritten:''})
   }
   cfg.asOf=field.value;draw()
  }if(k==='qualification'&&x.authorities.includes('AITSL')){for(const o of cfg.decisions)if(o)o.qualifiedDate='';draw()}change(cfg,k,field.value)})
  if(k==='asOf')field.required=true
  if(k==='qualification')monthControl=field
 }
 const account=p.authority||x.authorities[0]||''
 cfg.confirmedTopics={}
 const jrp=(p.authority||x.authorities[0]||'').split(' (')[0]==='TRA'&&p.traPath==='jrp'
 const msa=(p.authority||x.authorities[0]||'').split(' (')[0]==='TRA'&&p.traPath==='msa'
 const offshore=(p.authority||x.authorities[0]||'').split(' (')[0]==='TRA'&&['os1','os2'].includes(p.traPath)
 if(!jrp&&!msa&&!offshore&&!['ISNSW','AIQS','APC','ACPSEM','AOPA','OTC','SPA','DAA','AVBC','ANZSNM','CASA','ADC','APharmC','NAATI','ASMIRT','AIMS','APS','ACECQA','AASW','Community Work Australia',...accountants,'AMSA','AITSL','VETASSESS','ACS','ANMAC','Engineers Australia'].includes((p.authority||x.authorities[0]||'').split(' (')[0]))control(inputs,'适用全职周工时（按当地或机构标准）','number',p.traPath==='msa'?'38':'',v=>change(cfg,'fullTime',v))
 const acs=(p.authority||(x.authorities.length===1?x.authorities[0]:'')).startsWith('ACS')
 const vetAccount=account.startsWith('VETASSESS')
 if(marineAccount||acs||vetAccount||account==='AITSL'||accountants.includes(account)||account==='Engineers Australia'){
  cfg.completed=initial.exact
  monthControl.disabled=!!cfg.completed
  dayControl=control(inputs,marineAccount?'适用学位实际授予日':account==='AITSL'?'满足全部 AITSL 学历要求的实际完成日':account==='CAANZ'?'认可学历完成日或适用的专业会员准入日':'实际课程完成日（非颁证日）','date',cfg.completed,v=>{
   cfg.completed=v;monthControl.disabled=!!v
   if(account==='AITSL'){for(const o of cfg.decisions)if(o)o.qualifiedDate='';draw()}
   cfg.qualification=v.slice(0,7);monthControl.value=cfg.qualification;document.getElementById('result').replaceChildren()
   refresh()
  })
  if(vetAccount&&x.pages.some(page=>page.slug==='apiaristbeekeeper'))control(inputs,'分支 3 · 高度相关 Certificate III 实际完成日','date','',v=>change(cfg,'beeDate',v))
  if(acs)control(inputs,'年满 18 岁日期（可选，仅本机核对）','date','',v=>change(cfg,'adultDate',v))
 }
 const programs=Object.keys(parsed.edu.ranges).map(Number)
 if(programs.length>1){
  make(root,'small','请选择本次评估使用的学历。切换时重新核对该组课程、完成日及实习。不同学历不自动合并。切换组别后请重新确认学历材料和手填条件。')
  const dateSource=make(inputs,'div')
  dateSource.hidden=true
  let supplement
  const applyDates=(choice,source='')=>{
   if(supplement){
    cfg.vetExtraGroup=supplement.value=''
    supplement.disabled=!choice
    for(const opt of supplement.options)opt.disabled=!!opt.value&&(opt.value===String(choice)||opt.value===String(source))
   }
   cfg.completionSource=source
   const selected=selectProgram(parsed,choice,source)
   const dates=marineAccount?surveyorDates(selected):eaAccount&&!selected.linked?engineeringDates(selected):selected
   if(monthControl){
    cfg.qualification=dates.completion
    monthControl.value=cfg.qualification
    if(dayControl){
     cfg.completed=dates.exact
     dayControl.value=cfg.completed
     dayControl.readOnly=!!dates.linked
     monthControl.disabled=!!cfg.completed
    }
   }
   if(x.authorities.includes('AITSL')){for(const o of cfg.decisions)if(o)o.qualifiedDate='';draw()}
   change(cfg,'choice',choice)
   form.dispatchEvent(new Event('input',{bubbles:true}))
  }
  const picker=control(inputs,'用于带入条件的学历组',Object.fromEntries([['','请选择'],...programs.map(n=>{
   const list=parsed.edu.rows.filter(row=>row.program===n)
   const date=marineAccount?surveyorDates(parsed,n):parsed.programDates[n]
   const label=list.length?list[0].code+' 等 '+list.length+' 条':parsed.edu.ranges[n].title+'（缺少逐科明细）'
   return [n,'第 '+n+' 组 · '+label+' · '+(date.exact||date.completion||'完成日待核')]
  })]),'',v=>{
   const sources=marineAccount?[]:completionSources(parsed,v)
   dateSource.replaceChildren()
   dateSource.hidden=!sources.length
   if(sources.length){
    const values={'':'不关联其他证明'}
    for(const s of sources)values['source'+s.id]='第 '+s.id+' 组 · '+s.title+' · '+s.exact
    control(dateSource,'本人已核实为同一学历，仅采用以下证明的完成日',values,'',value=>applyDates(v,value.slice(6)))
   }
   cfg.confirmedTopics={}
   if(cfg.choice){
    for(const field of form.elements)if(field.name&&field.programEvidence&&field.value==='yes'){
     field.value=''
     field.syncMaterial()
    }
   }
   applyDates(v)
  })
  picker.parentElement.after(dateSource)
  if(vetAccount&&x.pages.some(pg=>pg.paths.some(path=>vetExtraPath(pg,path)))){
   const options={'':'不关联其他组，按表单声明核对'}
   for(const n of programs){
    const d=parsed.programDates[n]
    options[n]='第 '+n+' 组 · '+(parsed.edu.ranges[n].title||parsed.edu.rows.find(row=>row.program===n)?.code||'课程记录')+' · '+(d.exact||d.completion||'日期待核')
   }
   supplement=control(inputs,'分支 2 · 本人确认高度相关的额外学历（选填）',options,'',v=>change(cfg,'vetExtraGroup',v))
   supplement.disabled=true
   make(inputs,'small','先选择主学历，再关联额外学历。主学历决定工作起算时间。核对额外学历的等值层级和专业后再带入，原有手填项请一并检查。')
  }
 }
 const edu=make(edit,'div'),jobs=make(edit,'div')
 const draw=()=>{
  edu.replaceChildren();jobs.replaceChildren()
  for(const [i,r] of parsed.edu.rows.entries()){
   const d=section(edu,(programs.length>1?'第 '+r.program+' 组 · ':'')+(r.code?r.code+' · ':'')+r.title)
   const o=cfg.courses[i]??={}
   make(d,'small',r.raw)
   if(r.transfer)make(d,'small','转入或豁免科目 · 请按原课程记录核实学分及内容，确认可计入后再选择「本人核实已获学分」。')
   if(r.outline)control(d,'同代码大纲',{use:'纳入大纲线索',ignore:'不使用此大纲'},o.outline||'use',v=>change(o,'outline',v))
   for(const [k,t,kind] of [['credit','学分','number'],['status','成绩状态',r.transfer?{...grade,passed:'本人核实已获学分'}:grade],['ict','ICT 分类',{'':'自动',...ict}],['related','职业相关性',{'':'自动',...related}]]){
    if(k==='ict'&&(account!=='ACS'||['Data Analyst','Data Scientist'].includes(x.name)))continue
    control(d,t,kind,o[k]??r[k],v=>change(o,k,v))
   }
   if(account==='ACS'&&!['Data Analyst','Data Scientist'].includes(x.name))splitControl(d,o,{make,control,change})
   if(acs&&!['224114','224115','224999'].includes(x.codes[2022]||x.codes[2013])){
    const eq=control(d,'三年等值学分 · 按换算依据逐科填写，明确不计入填 0','number',o.equivalent,v=>change(o,'equivalent',v))
    eq.step='0.01';eq.max='100000';eq.parentElement.dataset.acsEquivalent=''
   }
   if(account==='ISNSW')surveyCourse(d,o,r,{make,control,change})
  }
  for(const [i,j] of [...parsed.employment.jobs,...cfg.extra].entries()){
   const d=section(jobs,'经历 '+(i+1)+' · '+(j.period||'补充记录'))
   const o=cfg.decisions[i]??={}
   const periods={},answers={}
   let ongoing,bindEngineering,bindTeaching
   for(const [k,t,kind] of [['body','对应工作职责（分栏需补全）','textarea'],['start','开始月','month'],['end','结束月','month'],['paid','带薪',{'':'待核',yes:'是',no:'否'}],['hours','每周工时','number'],['relevant','已核实提名职责',{'':'按线索初筛',yes:'相关',no:'排除'}],['proof','工作、工时及薪资证明',{'':'待核',yes:'已核实',no:'缺件'}],['region','工作地区',{'':'待核',au:'澳洲',off:'海外'}]]){
    if(voyages&&!['body','start','end'].includes(k))continue
    const target=k==='proof'||k==='relevant'?answers:periods
    target[k]=control(d,t,kind,o[k]??j[k],v=>{
     if(k==='end'&&ongoing){o.current=false;ongoing.value='no'}
     change(o,k,v)
    })
   }
   if(accountants.includes(account)){
    const attested=new Map()
    const check=(k,t)=>{
     const field=control(d,t,{'':'待核',yes:'是',no:'否'},o[k],v=>change(o,k,v))
     attested.set(k,field)
     return field
    }
    check('continuous','全段连续且每周均至少 20 小时（不取平均）')
    if(account==='IPA')check('market','全段按市场水平付薪')
    if(account==='CPAA'||account==='CAANZ'){
     if(account==='CPAA')check('placement','是否属于课程实习')
     const type=control(d,(account==='CAANZ'?'CA ANZ':'CPA')+' · 任职方式',{'':'待确认',employee:'受雇',self:'自雇'},o.accountType,v=>{for(const k of ['accountDocs','registration','selfDeclaration','returns','clients','external','slips','originalDuties','accountRef','accountSigner','accountReason','thirdParty','accountAccepted'])o[k]='';o.accountType=v;draw();jobs.children[i].open=true;refresh()})
     if(type.value==='employee'){
      control(d,'任职证明来源',{'':'待确认',employer:'雇主证明信',declaration:'无法取得雇主信，提交法定声明或宣誓书',cv:'只有履历或没有材料'},o.accountRef,v=>{
       for(const k of ['accountDocs','originalDuties','accountSigner','accountReason','thirdParty','accountAccepted'])o[k]=''
       o.accountRef=v;draw();jobs.children[i].open=true;refresh()
      })
      if(o.accountRef==='employer'&&account==='CPAA')check('accountSigner','有公司抬头和完整联络信息，签署人获授权且非同级或下级，已核签名、职务、工作电话与电邮证明')
      if(o.accountRef==='declaration'){
       check('accountReason','声明书已说明无法取得雇主信的原因、任职起止及实际工作情况')
       if(account==='CAANZ')check('thirdParty','有独立第三方佐证材料，如税单、合同或工资单')
       check('accountAccepted','已有评估机构接受替代材料的证明')
      }
     }
     if(account==='CPAA'&&type.value==='employee')control(d,'本段工资单数量','number',o.slips,v=>change(o,'slips',v))
     if(type.value==='self'){
      check('selfDeclaration',account==='CAANZ'?'有法定声明或宣誓书证明企业性质、工作内容及每周工时':'有正式抬头证明及真实性法定声明，列出起止日、工时、职责与年薪')
      check('registration',account==='CAANZ'?'有企业注册及执业证书彩色原件扫描件':'有企业注册及执业证明或等效文件')
      check('returns','已核适用的首、中、末年度税表证明')
      if(account==='CPAA')check('external','为外部客户提供专业服务')
      control(d,'附抬头证明、服务内容与日期的客户数','number',o.clients,v=>change(o,'clients',v))
     }
    }
    if(account==='IPA'||o.accountType==='employee')check('originalDuties','工作证明按岗位分列实际日期和具体职责，未照抄 ABS 或通用职位说明')
    check('accountDocs',o.accountType==='employee'&&o.accountRef==='declaration'&&account!=='IPA'?'已核对替代证明、任职条件、每周工时及薪酬凭证':account==='IPA'?'已核初次提交的原始雇主证明、实际职责及报酬凭证':account==='CAANZ'?(o.accountType==='self'?'已核自雇原件彩色扫描件与客户证明':'已核雇主信与初中末期工资单或获认可的替代证明'):'已核每段雇主信和工资单（多份工作每段至少三张）或适用自雇证明')
    periods.resetAccount=()=>{
     for(const [k,el] of attested)if(el.syncMaterial){o[k]=el.value='';el.syncMaterial()}
     change(o,'accountDocs','')
    }
    for(const el of Object.values(periods))if(el!==periods.resetAccount)el.addEventListener(el.type==='number'?'input':'change',periods.resetAccount)
   }
   if(account==='TRA'){
    const panel=make(d,'div')
    panel.dataset.sidWork='1'
    const full=control(panel,'482 · 本段经 RTO 核实的全职周工时','number',o.sidFull,v=>change(o,'sidFull',v))
    full.max='168'
    const evidence=control(panel,'482 · 本段均为提名工种有薪工作、工时固定且已剔除未工作期间',{'':'待核实',yes:'已核实',no:'排除或需要分段'},o.sidVerified,v=>change(o,'sidVerified',v))
    const reset=()=>{evidence.value='';change(o,'sidVerified','')}
    for(const el of [full,...Object.values(periods)])el.addEventListener(el.type==='number'?'input':'change',reset)
    Object.defineProperty(periods,'resetSid',{value:reset})
   }
   if(msa||offshore||jrp){
    for(const row of j.leaveRows||[])make(d,'small','工作记录第 '+row.source+' 行 · '+({paid:'带薪',unpaid:'无薪',partial:'部分带薪，需核实处理方式',unknown:'薪资性质待核'}[row.pay]||'待核')+' · '+(row.value||'日期待核'))
   }
   if(msa||offshore){
    const leave=control(d,(msa?'MSA':'OSAP')+' · 本段不计薪期间（每行一天或一段，含首尾）','textarea',o.tradeLeave??tradeLeaveDraft(j),v=>{
     if(o.proof==='yes'){o.proof=answers.proof.value='';answers.proof.syncMaterial?.()}
     change(o,'tradeLeave',v)
    })
    leave.dataset.tradeLeave='1'
    leave.placeholder='2024-02-01 至 2024-02-29'
    make(d,'small','初筛按带薪工作试算。请核对无薪假和实际起止日。部分带薪或性质不明的休假请先向 TRA 或 RTO 核实，将待核行改为应排除的日期，已计薪且应保留的可删去该行。')
   }
   if(offshore){
    const own=(key,label,kind)=>control(d,label,kind,o[key],v=>change(o,key,v))
    const role=own('osRole','OSAP · 本段实际工种',{'':'待核',nominated:'提名工种本人工作',related:'经 RTO 确认的直接相关工种'})
    const base=own('base','OSAP · 本段适用的全职周工时（向 RTO 核实）','number')
    base.max='168'
    const written=own('osWritten','已核实合法雇佣或分包、适用薪资及雇主或承包方书面证明',{'':'待核',yes:'已核实',no:'缺件或排除'})
    const reset=()=>{written.value='';written.syncMaterial?.();change(o,'osWritten','')}
    for(const el of [role,base,periods.body,periods.start,periods.end,periods.hours,periods.paid,periods.region])el.addEventListener(el.type==='number'?'input':'change',reset)
    periods.resetOs=reset
   }
   if(msa){
    const option={'':'待核',yes:'已核实',no:'缺件'}
    const own=(key,title,kind)=>control(d,title,kind,o[key],v=>change(o,key,v))
    const type=own('msaType','MSA · 本段工作类型',{'':'请选择',employee:'受雇',self:'自雇'})
    const base=own('base','当地全职周工时（海外必填，澳洲默认 38，特殊行业另填）','number')
    const source=own('msaSource','已核实雇主表，或自雇业务证明及可验证的联系方式',option)
    const pay=own('msaPay','本段收入与证明原件可核实',{...option,cash:'仅现金支付，缺可核实记录'})
    const docs=make(d,'div')
    const renderDocs=()=>{
     docs.replaceChildren()
     const role=msaType({...j,...o})
     if(!role){make(docs,'small','选择工作地区及类型后逐项核查证据。');return}
     const until=(o.current??j.current)?cfg.asOf:((o.endDay??j.endDay)?.slice(0,7)||o.end||j.end)
     const keys=msaKeys(role,asMonth((o.startDay??j.startDay)?.slice(0,7)||o.start||j.start),asMonth(until))
     const hints=msaCues(o.body??j.body,role)
     if(hints.length)make(docs,'p','原文提及，需核实实际期间和凭证 · '+hints.join('、'))
     make(docs,'small','只勾选已核实、能对应此期间的材料。无需填写税号或银行账号。')
     for(const key of keys){
      const group=section(docs,(key==='period'?'本段':key+' 年')+' · 证明类型',keys.length===1)
      const store=((o.msaDocs??={})[role]??={})[key]??={}
      for(const [k,label] of Object.entries(msaSources(role))){
       if(k==='slips'){
        const n=control(group,label,'number',store[k],v=>change(store,k,v))
        n.step='1'
       }else{
        const l=make(group,'label',label)
        const field=make(l,'input');field.type='checkbox';field.checked=store[k]===true
        field.style.width='auto';l.prepend(field)
        field.addEventListener('change',()=>change(store,k,field.checked))
       }
      }
     }
    }
    const reset=()=>{
     o.msaPay=o.msaSource=source.value=pay.value=''
     source.syncMaterial?.()
     o.msaDocs={}
     renderDocs();refresh()
    }
    for(const el of [periods.body,periods.region,periods.start,periods.end,periods.paid,type]){
     el.addEventListener('change',()=>{if(el===periods.region)base.value=o.base='';reset()})
    }
    renderDocs()
    periods.resetMsa=reset
   }
   if((p.authority||x.authorities[0])==='AITSL'){
    const options={'':'待核',yes:'已核实',no:'未满足或缺件'}
    const own=(k,t,kind=options)=>control(d,t,kind,o[k],v=>change(o,k,v))
    const role=own('teachingCode','本段实际任教职业（按 ANZSCO 单元组核对）',{'':'待核',...Object.fromEntries(Object.entries(teaching).map(([k,v])=>[k,k+' · '+v[1]]))})
    const school=own('registeredSchool','已核实注册学校场所及学生年龄')
    const eligible=own('qualifiedDate','已核实四年高教、ITE 及适用特殊教育资格的全部完成日期')
    const letter=own('employerLetter','已核实签署及注明日期的学校或雇主正式抬头证明，含单位、地址、任期、职称、学段、年龄及周工时')
    const issued=j.current?own('letterDate','在职雇主信签发日','date'):null
    make(d,'small','请按任教证明填写实际日期。工资单、合同或录用信不能代替正式任教证明。')
    bindTeaching=()=>{for(const el of [...Object.values(periods),role,issued,ongoing].filter(Boolean))el.addEventListener(el.type==='number'?'input':'change',()=>{
     letter.value=eligible.value=school.value='';letter.syncMaterial?.();o.qualifiedDate=o.registeredSchool='';change(o,'employerLetter','')
    })}
   }
   if((p.authority||(x.authorities.length===1?x.authorities[0]:''))==='Engineers Australia'){
    const choice={'':'待核',yes:'已核实',no:'未满足或缺件'}
    const controls={}
    const own=(k,label,kind=choice)=>controls[k]=control(d,label,kind,o[k],v=>change(o,k,v))
    const emp=own('eaType','工程工作类型',{'':'待选',employee:'受雇',self:'自雇'})
    const employee=[
     own('eaDuties','证明信、录用函或年度考评中详细列明的主要工程职责项数','number'),
     own('eaRef','雇主证明信已核实公司抬头、职位、任职日期、薪酬、雇用方式、签发日、适用印章及授权人签名、工作邮箱和电话'),
     own('eaGovDates','政府文件覆盖区间（选填，每行一个起止期间）','textarea'),
     own('eaGov','政府文件列明本人及雇主并覆盖全期，不能只用工资单或银行流水')]
    const self=[
     own('eaInvoiceDates','发票对应的服务区间（选填，每行一个起止期间）','textarea'),
     own('eaClients','客户证明信含抬头、名称、服务、起止日、周工时、费率，发票列明服务并覆盖全期'),
     own('eaBusiness','注册、组织图及人数、全期税务、经营流水和适用附加凭证已核实')]
    for(const f of [controls.eaGovDates,controls.eaInvoiceDates])f.placeholder='2021-01-01 至 2022-12-31\n2023-01-01 至 2025-06-30'
    const showType=()=>{for(const input of [...employee,...self])input.parentElement.hidden=emp.value!==(employee.includes(input)?'employee':'self')}
    emp.addEventListener('change',showType);showType()
    if(x.codes['2013']==='133211'){
     const role=own('eaRole','本段实际职务层级',{'':'待选',engineer:'专业工程师',manager:'工程经理'})
     const level=own('eaExecutive','已核实组织架构图、工程管理权限及管理层下属，非仅项目管理')
     const visibility=()=>{level.parentElement.hidden=role.value!=='manager'}
     role.addEventListener('change',visibility);visibility()
    }
    roleLeaveSources(d,j,make)
    const leave=own('eaLeave','本段不计入的休假（选填，每行一天或连续起止日期，含首尾）','textarea')
    leave.value=o.eaLeave??roleLeaveDraft(j)
    leave.dataset.eaLeave='1'
    leave.placeholder='2022-03-10 至 2022-03-18\n2024-05-06'
    make(d,'small','学习假、育儿假和明确的长期无薪假已按原文预填。未明确时长性质的无薪假不设天数门槛，请核实后将待核行改为应扣日期，或删去可保留的记录。重叠日期只扣一次。')
    own('eaPay','已核实薪资证明，常规市场薪资，工时稳定，已列明须排除的休假及津贴期间')
    own('eaScope','依据岗位证明核实工程技术或工程管理职责，已排除教学及博士或研究型硕士在读研究活动')
    bindEngineering=()=>{
     const reset=(...keys)=>{
      for(const key of keys){
       const field=controls[key]||answers[key]
       if(!field||o[key]!=='yes')continue
       field.value=o[key]=''
       field.syncMaterial?.()
      }
     }
     for(const el of [...Object.values(periods),ongoing,emp,controls.eaRole,leave].filter(Boolean)){
      el.addEventListener(el.type==='number'?'input':'change',()=>{
       reset('proof','eaPay','eaScope','eaRef','eaGov','eaClients','eaBusiness','eaExecutive')
      },true)
     }
     controls.eaGovDates.addEventListener('change',()=>reset('eaGov'),true)
     controls.eaInvoiceDates.addEventListener('change',()=>reset('eaClients'),true)
     controls.eaDuties.addEventListener('input',()=>reset('eaRef'),true)
    }
   }
   if((p.authority||(x.authorities.length===1?x.authorities[0]:'')).startsWith('VETASSESS')){
    leaveSource(d,j)
    const leave=control(d,'VETASSESS · 本段无薪或部分带薪假（选填，每行一天或一段，含首尾）','textarea',o.vetLeave??j.leaveDraft,v=>{
     if(o.proof==='yes'){o.proof=answers.proof.value='';answers.proof.syncMaterial?.()}
     if(o.vetEligible==='yes')o.vetEligible=eligible.value=''
     change(o,'vetLeave',v)
    })
    leave.placeholder='2023-06-15 至 2023-06-30\n2024-02-29'
    make(d,'small','只填写本岗位尚未扣除的休假，请补齐实际任职日期。全薪假不用填。先扣除各岗位的休假，再逐日核对同时任职工时。')
    const priorOption=x.pages.some(page=>page.paths.some(path=>path.pre))
    const scope=control(d,'VETASSESS · 本段工作用途',{'':'提名职业的高度相关工作',...(priorOption||o.vetScope==='prior'?{prior:'一般相关 · 仅试算前段经验，待机构核对'}:{}),close:'仅核对认定日起同组的密切相关工作'},o.vetScope,v=>{code.disabled=v!=='close';change(o,'vetScope',v)})
    if(priorOption)make(d,'small','若只能确认工作相关，选择“一般相关”查看前段经验试算。近期独立的 12 个月仍须高度相关。')
    const code=control(d,'同组其他职业的六位 ANZSCO 代码','text',o.vetCode,v=>change(o,'vetCode',v))
    code.disabled=o.vetScope!=='close'
    const slots={'':'不合并或尚未确认'}
    for(let n=1;n<=parsed.employment.jobs.length+cfg.extra.length;n++)slots[n]='岗位 '+n
    const position=control(d,'同时任职 · 独立岗位编号（同一岗位的重复记录选相同编号）',slots,o.vetPosition,v=>change(o,'vetPosition',v))
    const hint=make(d,'small','仅合并同一期间的不同岗位。按每周实际最低工时填写，工时变化请分段。已核实编号才计入。')
    const showSlot=()=>{
     const hide=scope.value==='close'||!(+periods.hours.value>0&&+periods.hours.value<20)
     hint.hidden=position.parentElement.hidden=hide
     if(hide)o.vetPosition=position.value=''
    }
    showSlot()
    periods.hours.addEventListener('input',showSlot)
    scope.addEventListener('change',showSlot)
    const eligible=control(d,'VETASSESS · 已核实提名技能层级、每周实际工时及岗位归属，已剔除无薪或半薪假及为取得资格的实习',{'':'待核',yes:'已核实',no:'排除本段'},o.vetEligible,v=>change(o,'vetEligible',v))
    eligible.dataset.vetEligible=''
    for(const el of [...Object.values(periods),code,scope,position])el.addEventListener(el.type==='number'?'input':'change',()=>{eligible.value='';change(o,'vetEligible','')})
   }
   if((p.authority||x.authorities[0])==='ANMAC'){
    const total=control(d,'本段实际带薪总小时（按起止日期及证明核实）','number',o.paidTotal??paidTotal(o.body??j.body??''),v=>change(o,'paidTotal',v))
    total.step='0.01'
    const resetSplit=nurseSplit(d,o,i,{make,control,change})
    const letter=control(d,'已核实本段主管推荐信、实际带薪总时数及对应提名',{'':'待核',yes:'已核实',no:'缺件'},o.letter,v=>change(o,'letter',v))
    let rnProof
    if(x.codes['2013']!=='254111'){
     const workCountry=control(d,'Full · 1800 小时分支适用时填写境外执业地',{'':'不适用或待核',...approved},o.country,v=>change(o,'country',v))
     rnProof=control(d,'已核实本段为该地带薪注册护士，主管推荐信与总时数相符',{'':'待核',yes:'已核实',no:'排除'},o.rnProof,v=>change(o,'rnProof',v))
     workCountry.addEventListener('change',()=>{rnProof.value='';rnProof.syncMaterial?.();change(o,'rnProof','')})
    }
    periods.resetAnmac=()=>{resetSplit();letter.value='';letter.syncMaterial?.();if(rnProof){rnProof.value='';rnProof.syncMaterial?.();o.rnProof=''}change(o,'letter','')}
    total.addEventListener('input',()=>{
     if(o.proof==='yes'){o.proof=answers.proof.value='';answers.proof.syncMaterial?.()}
    },true)
    for(const [name,input] of Object.entries({...periods,total})){
     if(name==='resetAnmac')continue
     input.addEventListener(input.type==='number'?'input':'change',()=>{
      if(name==='body'){delete o.paidTotal;total.value=paidTotal(o.body||'')}
      periods.resetAnmac()
     })
    }
    make(d,'small','有完整起止日可按日核对。资料只有一个准确日期时，请补齐另一端。')
   }
   if(msa||offshore||acs||vetAccount||jrp||account==='AITSL'||accountants.includes(account)||account==='Engineers Australia'||account==='ANMAC'||account==='MedBA'||account==='AMSA'||account==='IML'||account==='Community Work Australia'||account==='ISNSW'||account==='AIQS'||account==='APC'||account==='ACPSEM'||account==='AOPA'||account==='OTC'||account==='SPA'||account==='DAA'||account==='AVBC'||account==='AACA'||account==='CASA'||account==='ADC'||account==='APharmC'||account==='NAATI'||account==='ASMIRT'||account==='AIMS'||account==='APS'||account==='ACECQA'||account==='AASW'||practice||account.startsWith('Legal')){
    for(const [k,t] of [['startDay','实际工作开始日'],['endDay','实际工作结束日']]){
     const dateField=control(d,t,'date',o[k]??j[k],v=>{
      const month=k==='endDay'?'end':'start'
      periods[month].disabled=!!v
      if(v){periods[month].value=v.slice(0,7);o[month]=v.slice(0,7)}
      if(k==='endDay'&&v&&ongoing){o.current=false;ongoing.value='no'}
      change(o,k,v)
     })
     dateField.min='1900-01-01'
     const month=periods[k==='endDay'?'end':'start']
     month.disabled=!!dateField.value
     if(dateField.value)month.value=dateField.value.slice(0,7)
     periods[k]=dateField
     if(periods.resetAccount)dateField.addEventListener('change',periods.resetAccount)
     if(account==='ANMAC')dateField.addEventListener('change',periods.resetAnmac)
     if(msa||offshore)dateField.addEventListener('change',()=>{periods.resetMsa?.();periods.resetOs?.()})
    }
    if(vetAccount)for(const el of [periods.startDay,periods.endDay,ongoing])el?.addEventListener('change',()=>{o.vetEligible='';d.querySelector('[data-vet-eligible]').value='';refresh()})
    if(acs)answers.eligibility=control(d,'ACS · 已核实入职时满 18 岁、专业层级和薪酬，排除无薪及部分带薪假',{'':'待确认',yes:'已核实',no:'排除本段'},o.eligibility,v=>change(o,'eligibility',v))
   }
   if(voyages)seaControls(d,o,j,p,periods,{control,make,change})
   if(j.current&&!voyages)ongoing=control(d,'仍在此岗位工作至截止月',{'':'待确认',yes:'确认在职',no:'已离职，请补结束月'},o.current===true?'yes':o.current===false?'no':'',v=>{if(v==='')delete o.current;else o.current=v==='yes';if(o.current){o.end='';periods.end.value='';if(periods.endDay){o.endDay='';periods.endDay.value='';periods.end.disabled=false}}refresh()})
   bindTeaching?.()
   bindEngineering?.()
   const resetProof=bindJobConfirmations(o,answers,periods,ongoing)
   if(acs){
    leaveSource(d,j)
    const leave=control(d,'ACS · 本段无薪或部分带薪假（选填，每行一天或一段，含首尾）','textarea',o.acsLeave??j.leaveDraft,v=>{
     resetProof()
     if(o.eligibility==='yes')o.eligibility=answers.eligibility.value=''
     change(o,'acsLeave',v)
    })
    leave.placeholder='2023-06-15 至 2023-06-30\n2024-02-29'
    make(d,'small','仅填写尚未扣除的休假。需有精确的任职日期。修改后请重新确认本段证据和工作条件。')
    employmentControls(d,o,periods,ongoing,{make,control,section,change,resetProof})
   }
   if(vetAccount)vetProofControls(d,o,periods,ongoing,needsChart(x),{make,control,change})
   if(account==='MedBA')medControls(d,o,periods,ongoing,{make,control,change},j)
   if(account==='ISNSW')surveyControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='AIQS')quantityControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='APC')physioControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='ACPSEM')physicsControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='AOPA')aopaControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='OTC')otControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='SPA')speechControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='DAA')dietControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='AVBC')veterinaryControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='AACA')architectureControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='ANZSNM')nuclearControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='CASA')aviationControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='ADC')dentalControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='APharmC')pharmacyControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='NAATI')naatiControls(x,d,o,j,periods,ongoing,{make,control,change})
   if(account==='ASMIRT')imagingControls(d,o,j,periods,ongoing,{make,control,change})
   if(account==='AIMS')labControls(d,o,periods,ongoing,{make,control,change})
   if(account==='APS')psychControls(d,o,periods,ongoing,{make,control,change})
   if(account==='ACECQA')careControls(x,d,o,periods,ongoing,{make,control,change})
   if(account==='AASW')socialControls(d,o,periods,ongoing,{make,control,change})
   if(account==='Community Work Australia')communityControls(x.codes['2013'],d,o,periods,ongoing,{make,control,change})
   if(account==='IML')managementControls(x.codes['2013'],d,o,j,periods,ongoing,{make,change,control})
   if(practice)practiceControls(practice,d,o,j,periods,ongoing,{make,change,control})
   if(account.startsWith('Legal'))lawControls(d,o,j,periods,ongoing,{change,control})
   if(ongoing&&periods.resetAccount)ongoing.addEventListener('change',periods.resetAccount)
   if(jrp)readyControls(d,o,periods,ongoing,{control,make,change},tradeLeaveDraft(j,true),j.payDraft,j.finalPayDraft)
   if(ongoing&&periods.resetAnmac)ongoing.addEventListener('change',periods.resetAnmac)
   if(ongoing&&periods.resetSid)ongoing.addEventListener('change',periods.resetSid)
   if(offshore&&ongoing)ongoing.addEventListener('change',periods.resetOs)
   if(msa&&ongoing)ongoing.addEventListener('change',periods.resetMsa)
  }
 }
 button(edit,'补充一段工作',()=>{cfg.extra.push({body:'',start:'',end:''});draw();refresh()})
 const fills=new Map()
 function refresh(){document.getElementById('result').replaceChildren()
  const now=profile(form)
  if(acs)for(const label of edu.querySelectorAll('[data-acs-equivalent]'))label.hidden=now.gate_ACS_study!=='bLong'||now.gate_ACS_research==='thesis'||!['general','post'].includes(now.acsPath)
  if(pltHost){
   const next=JSON.stringify([cfg.choice,now.gate_Legal_prep,now.gate_Legal_plt,now.gate_Legal_application,now.other])
   if(pltKey!==next){
    pltKey=next
    pltHost.replaceChildren()
    delete cfg.plt
    pltControls(pltHost,cfg,now,selectProgram(parsed,cfg.choice),{make,control,section,refresh})
   }
  }
  if(account==='DAA')for(const el of edit.querySelectorAll('[data-da-field]'))el.style.display=now.diet==='nz'||now.diet==='ontario'&&el.dataset.daField==='both'?'':'none'
  if(account==='AVBC')for(const el of edit.querySelectorAll('[data-veterinary]'))el.style.display=now.gate_AVBC_claim==='yes'?'':'none'
  if(account==='AACA')showArchitectureControls(edit,now)
  if(acs||vetAccount){
   if(acs)showEmploymentControls(edit,now)
   if(vetAccount)for(const panel of jobs.querySelectorAll('[data-vet-docs]'))panel.updateEvidence(now.vetEvidence==='individual')
   mixedNav.replaceChildren()
   if(acs?now.gate_ACS_mode==='mixed':now.vetEvidence==='individual'){
    make(mixedNav,'small','混合经历 · 每段分别核对证明。更换类型将清除该段的材料确认。')
    for(const [i,row] of [...jobs.children].entries()){
     const pick=row.querySelector(acs?'[data-acs-mixed] select':'[data-vet-docs] select')
     if(pick)button(mixedNav,'经历 '+(i+1)+' · '+pick.selectedOptions[0].textContent,()=>{
      edit.open=row.open=true
      pick.focus()
      pick.scrollIntoView({block:'center'})
     })
    }
    if(!jobs.children.length)button(mixedNav,'前往补充工作记录',()=>{edit.open=true;edit.scrollIntoView({block:'center'})})
   }
  }
  for(const el of edit.querySelectorAll('select[hidden]'))el.syncMaterial?.()
  const r=analyse(x,now,parsed,cfg)
  if(r.nursing)showNurseSplits(jobs,cfg,r.nursing)
  for(const panel of jobs.querySelectorAll('[data-med-work]'))panel.hidden=!r.med
  for(const panel of jobs.querySelectorAll('[data-sid-work]'))panel.hidden=!r.sid
  display.replaceChildren();actions.replaceChildren()
  render(display,r)
  if(now.gate_AOAC_basis==='degree'&&r.osteo?.qualification&&r.osteo.qualification.id!=='unitec'&&!now.gate_AOAC_award){
   const q=r.osteo.qualification
   button(actions,'按原件选择 · '+q.label,()=>{
    const input=form.elements.gate_AOAC_award
    if(!input||input.disabled||input.value)return
    input.value=q.id
    input.dispatchEvent(new Event('input',{bubbles:true}))
   })
  }
  if(r.registration?.plan==='listed'&&!now.gate_PodBA_course){
   for(const c of r.registration.evidence.candidates)button(actions,'选择院校 · '+c.school+' · '+c.period,()=>{
    const input=form.elements.gate_PodBA_course
    if(input.disabled||input.value)return
    input.value=c.id
    input.dispatchEvent(new Event('input',{bubbles:true}))
   })
  }
  if(r.lab)for(const t of r.lab.topics){
   button(actions,(t.active?'× ':'')+t.label,()=>change(cfg.confirmedTopics,t.key,t.active?'':t.signature))
  }
  if(r.accounting&&r.education.selected!=='')for(const t of r.accounting.topics){
   if(!t.complete){delete cfg.confirmedTopics[t.key];continue}
   button(actions,(t.confirmed?'取消确认 · ':'已核实大纲覆盖 · ')+t.label,()=>change(cfg.confirmedTopics,t.key,t.confirmed?'':t.signature))
  }
  const proposed=recommendInputs(r,now,cfg.choice)
  const pending=bulkAnswers(form,proposed)
  const targets=pending.filter(([k])=>!form.elements[k].disabled)
  const dependents=pending.filter(([k])=>targets.some(([parent,v])=>v==='yes'&&((/^gate_TRA_(employee|offSelf|auSelf)Docs$/.test(k)&&parent+'Docs'===k)||(parent==='gate_TRA_sub'&&['gate_TRA_sign','gate_TRA_contract'].includes(k)))))
  if(targets.some(([k,v])=>k==='gate_ACS_recent'&&v==='past')){
   for(const pair of pending)if(pair[0]==='gate_ACS_recentEnd'&&form.elements[pair[0]].disabled)dependents.push(pair)
  }
  const reportExam=r.nursing?.exam||r.engineering?.exam
  if(reportExam)for(const [key,value] of bulkAnswers(form,reportExam.inputs)){
   const el=form.elements[key]
   if(el?.disabled&&!el.value)dependents.push([key,value])
  }
  if(r.cwa||r.osteo||r.survey||r.quantity||r.physio)for(const [key,value] of pending){
   const el=form.elements[key]
   if(r.cwa&&el?.disabled&&!el.value&&key==='gate_Community_'+proposed.cwaNow)dependents.push([key,value])
   if(key==='gate_AOAC_decision'&&el?.disabled&&!el.value&&proposed.gate_AOAC_outcome==='suitable')dependents.push([key,value])
   if(el?.disabled&&!el.value&&/^gate_AOAC_(?:submission|awardDate|desktop|englishRoute|taken|(?:ielts|pte|toefl)(?:[0-3]|Total))$/.test(key)&&(now.gate_AOAC_basis==='pending'&&['cap','spa'].includes(now.gate_AOAC_route||proposed.gate_AOAC_route)))dependents.push([key,value])
   if(el?.disabled&&!el.value&&/^gate_ISNSW_(?:era|taken|(?:prior|current)(?:[A-Z0-9]+)?)$/.test(key))dependents.push([key,value])
   if(el?.disabled&&!el.value&&/^gate_(?:AIQS|APC)_(?:path|sittings|method|exam|takenB?|(?:ielts|general|oet|pte|toefl|c1|c2|celpip|met|lc)(?:[0-3]|Total)B?)$/.test(key))dependents.push([key,value])
  }
  if(targets.length)button(actions,'确认并带入空白条件 · '+(targets.length+dependents.length)+' 项',()=>{
   for(const [k,v] of targets){
    if(!form.elements[k]||form.elements[k].syncMaterial||form.elements[k].disabled||form.elements[k].value)continue
    if(k==='gate_AIQS_course'||k==='gate_APC_auCourse'||k==='gate_APC_nzCourse'||k==='gate_OTC_program'||k==='gate_ACECQA_item'||k==='gate_DAA_program'||k==='gate_AVBC_program'||k==='gate_AACA_program'){
     const search=form.elements[k].parentElement.querySelector('input[type=search]')
     search.value='';search.dispatchEvent(new Event('input'))
    }
    form.elements[k].value=String(v);fills.set(k,String(v))}
   form.dispatchEvent(new Event('input',{bubbles:true}))
   for(let round=0;round<(r.osteo||r.survey||r.quantity||r.physio?3:1)&&dependents.length;round++){
    let applied=false
    for(const [k,v] of dependents){
     const field=form.elements[k]
     if(field&&!field.syncMaterial&&!field.disabled&&!field.value){field.value=String(v);fills.set(k,String(v));applied=true}
    }
    if(!applied)break
    form.dispatchEvent(new Event('input',{bubbles:true}))
   }
  })
  const retained=reportExam?.retained?{...proposed,...reportExam.retained}:proposed
  if(fills.size&&[...fills].some(([k,v])=>form.elements[k]?.value===v&&String(retained[k])!==v)){
   for(const [k,v] of fills){
    if((r.engineering||r.nursing||r.registration||r.admission||r.osteo||r.chiro||r.survey||r.quantity||r.physio||r.physics||r.aopa||r.ot||r.speech||r.dietitian||r.veterinary||r.architecture||r.nuclear||r.flying||r.dental||r.pharmacy||r.naati||r.imaging||r.lab||r.psych||r.care||r.social)&&String(retained[k])===v)continue
    if(r.cwa&&k==='gate_Community_award'&&String(proposed[k])===v)continue
    if(form.elements[k]?.value===v)form.elements[k].value=''
    fills.delete(k)
   }
   if(r.engineering||r.nursing||r.registration||r.osteo||r.chiro||r.survey||r.quantity||r.physio||r.physics||r.aopa||r.ot||r.speech||r.dietitian||r.veterinary||r.architecture||r.nuclear||r.flying||r.dental||r.pharmacy||r.naati||r.imaging||r.lab||r.psych||r.care||r.cwa||r.social)form.dispatchEvent(new Event('input',{bubbles:true}))
   else refresh()
   make(actions,'p','原记录已更改，已清除受影响的自动带入数据，请重新确认。','warn')
  }
 }
 cache={form,key,parsed,cfg,refresh,fills}
 draw();refresh()
}
export function currentLedger(x,p){return cache?analyse(x,p,cache.parsed,cache.cfg):null}
export function appendLedger(parent,x,p,r){
 if(!r)return
 const host=make(parent,'section','','assessment-ledger')
 render(host,r)
 addAudit(parent,r,p,x,{'条件/核算设置':structuredClone(cache.cfg)},cache.parsed)
}

