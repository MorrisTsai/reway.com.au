import {weakTerm} from './recommendation-signals.js'
import {eaSubjects} from './ea-subjects.js'
import {engineeringPreview} from './ea-service.js'
import {analyse,prepare,engineeringDates,surveyorDates} from './assessment-record.js'
// Only invoked by an explicit submission. Finder queries and AI extraction
// neither trigger this function nor provide any scoring weights.
import {tradeAward,tradeRef} from './trade.js'
import {trainingSummary} from './trade-evidence.js'
import {accountants,accountingTopics} from './accounting.js'
import {dutySuggestions} from './duty-cues.js'
import {roleSuggestions} from './role-cues.js'
import {careerRank} from './career.js'
import {hasPractice,practicePreview} from './practice.js'
import {rotationPreview} from './medical-service.js'
import {voyagePreview} from './maritime.js'
import {msaRoute} from './msa.js'
import {msaScenario} from './trade-days.js'
import {asMonth,parseJobs} from './work-ledger.js'
import {documentBreak,splitLines} from './course-ledger.js'
import {majorIndex,fieldKey,vetReferences,studyEvidence,dutyAlignment,excludedTitle} from './vet-study.js'

import {neverHeld,unpaid,withheldAward} from './evidence-status.js'
const disclaimed=/\b(?:no experience|not responsible|never|not employed|not an?|did not|aspiring|job wanted|applying for|looking for|seeking|desired (?:role|position|occupation)|career objective)\b|未从事|未從事|未負責|未负责|未參與|未参与|沒有經驗|没有经验|目标职|目標職|求職|求职|希望成为|希望成為|并非|並非|無薪|无薪/i
const thirdParty=/\b(?:report(?:s|ed|ing)? to|under the supervision of|(?:assistant to|assist(?:ed|ing) (?:the|a|an))|work(?:ed|ing)? with|liais(?:e|es|ed|ing) with)\b|協助|协助|配合|向.{1,20}[彙汇]報|向.{1,20}汇报/i
const positive=s=>s.split(/[;；。！？\n·]/).filter(line=>!disclaimed.test(line)&&!neverHeld(line)&&!unpaid(line)&&!withheldAward(line)).map(line=>line.split(thirdParty)[0].trim()).filter(Boolean)
function evidenceStudy(lines,parsed){
 const excluded=new Set()
 for(const c of parsed.rows)if(['excluded','conflict'].includes(c.status)){
  for(const [first,last] of [c.source,...(c.duplicates||[])])for(let i=first;i<=last;i++)excluded.add(i)
 }
 return lines.filter((s,i)=>!excluded.has(i+1)&&s!==documentBreak&&!disclaimed.test(s)&&!/\b(?:fail(?:ed)?|withdrawn|not completed|incomplete)\b|不及格|未通[过過]/i.test(s))
}
const generic=/^(?:assistant|manager|officer|specialist|technician|professional|worker|associate|coordinator|consultant|supervisor|director|team leader|staff|employee|senior|junior|助理|员工|人員|人员|经理|經理|主管|專員|专员|專家|专家|顾问|顧問|技术员|技術員)$/i
const genericOnly=m=>m.hits.length&&m.hits.every(h=>generic.test(h)&&h!==m.row.name.toLowerCase()&&h!==m.row.cn)
// Shortlist heuristic only. A background subject cannot nominate a role by
// itself. Require two distinct passed courses and topics in the same program,
// including a field-specific subject. Never assign management seniority here.
const financial=/financial accounting|management accounting|financial reporting|accounting information systems|[财財][务務][会會][计計]|管理[会會][计計]/i
const anchors={
 Legal:/criminal law|administrative law|civil procedure|constitutional law|contract law|equity and trusts|刑法|行政法|民事[诉訴][讼訟]|[宪憲]法|合同法|契約法/i,
 CAANZ:financial,CPAA:financial,IPA:financial,
 AIMS:/phlebotom|blood collection|haematolog|histopatholog|transfusion|medical microbiology|采血|採血|血液学|血液學|输血|輸血/i,
 AACA:/architectural design|architectural practice|design studio|建筑设计|建築設計/i,
 AOPA:/prostheti|orthoti|假肢|義肢|矫形|矯形/i,
 APC:/physiotherap|musculoskeletal|cardiorespiratory|物理治[疗療]|肌肉骨骼/i,
 AIQS:/quantity surveying|construction cost|bills? of quantities|tendering|工程造[价價]|工料[测測]量/i,
 ISNSW:/geodesy|cadastral|hydrographic surveying|photogrammetr|地籍|大地[测測]量/i,
 AASW:/social work|社[会會]工作/i,
 DAA:/dietetic|nutritional biochemistry|medical nutrition|[营營][养養]生物化[学學]|膳食/i,
 AVBC:/veterinary|[兽獸][医醫]/i,
 SPA:/speech pathology|dysphagia|phonetics|speech sound|吞[咽嚥]|[语語]音[学學]/i,
 OTC:/occupational therapy|occupational performance|[职職]能治[疗療]|作[业業]治[疗療]/i,
 ASMIRT:/radiography|radiation therapy|sonography|ultrasonography|超[声音]波|放射治[疗療]/i,
 ACPSEM:/medical physics|radiation dosimetry|imaging physics|医学物理|醫學物理/i,
 ANZSNM:/nuclear medicine|radiopharmac|核[医醫][学學]|放射性[药藥]/i,
 NAATI:/interpreting|translation practice|sight translation|auslan|口[译譯]|[笔筆][译譯]/i,
 ADC:/dentistry|dental|periodontics|endodontic|orthodontic|牙科|牙周|口腔/i,
 APharmC:/pharmaceutic|pharmacy|pharmacotherapy|[药藥][剂劑]|[药藥][学學]/i,
 ACS:/machine learning|statistical model|data visuali[sz]ation|data science|data cleaning|[机機]器[学學]|[统統][计計]建模|[数數]据清洗|資料清理/i,
 CASA:/flight planning|aviation law|air law|aerodynamics|[飞飛]行[计計][划畫]|航空法/i,
 ACECQA:/early childhood|preschool|child development|幼[儿兒]|儿童发展|兒童發展/i,
 APS:/psychological|psychology|心理[学學]|心理[评評]估/i,
 'Community Work Australia':/community development|case management|community welfare|社区发展|社區發展|个案管理|個案管理/i
}
function subjectMatches(rows,parsed,asOf,matches){
 const passed=parsed.edu.rows.filter(r=>!parsed.programDates[r.program]?.awardHold&&r.credit>0&&r.status==='passed')
 if(passed.length<2)return
 const text=r=>r.title+' '+(r.outline?.content||'')
 const additions=new Map()
 const pool=passed.map(text).join('\n')
 for(const row of rows){
  if(row.conflict)continue
  for(const authority of row.authorities){
   const name=authority.startsWith('Legal')?'Legal':authority.split(' (')[0]
   const accounting=['CAANZ','CPAA','IPA'].includes(name)
   const anchor=accounting&&row.name==='External Auditor'?/\bauditing\b|[审審][计計]/i:
    accounting&&row.name==='Taxation Accountant'?/australian (?:income )?tax|澳洲[税稅]法/i:anchors[name]
   if(accounting&&!['Accountant (General)','External Auditor','Taxation Accountant','Management Accountant'].includes(row.name)&&!matches.has(row.i))continue
   if(accounting&&row.name==='Management Accountant'&&!/(?:management|cost) accounting|管理[会會][计計]|成本[会會][计計]/i.test(pool))continue
   const ea=name==='Engineers Australia'
   if(ea){
    if(['Engineering Manager','Engineering Professionals nec','Building and Engineering Technicians nec'].includes(row.name))continue
    const code=row.codes['2022']||row.codes['2013']
    const entries=eaSubjects(code,passed.map(r=>({...r,usedOutline:!!r.outline}))).courses
    if(entries.filter(c=>c.hits?.length).length<2)continue
   }else if(!anchor||!anchor.test(pool))continue
   if(name==='ACS'&&authority==='ACS'&&!['Data Analyst','Data Scientist'].includes(row.name))continue
   const {education}=analyse(row,{authority},parsed,{asOf})
   const active=education.rows.filter(r=>!parsed.programDates[r.program]?.awardHold&&r.subjects?.length&&!disclaimed.test(text(r))&&!r.outline?.truncated)
   for(const list of Object.values(Object.groupBy(active,r=>r.program))){
    if(list.length<2||!ea&&!list.some(r=>anchor.test(text(r))))continue
    const labels=list.flatMap(r=>r.subjects).map(t=>ea?t.split('（')[0]:t)
    if(new Set(labels).size<2)continue
    if(new Set(list.map(r=>text(r).toLowerCase().trim())).size<2)continue
    if(accounting&&row.name==='Management Accountant'&&!list.some(r=>/(?:management|cost) accounting|管理[会會][计計]|成本[会會][计計]/i.test(text(r))))continue
    const match=matches.get(row.i)||additions.get(row.i)||{row,hits:[],titles:[],score:0}
    if(!match.subjectSupport||match.subjectSupport.courses.length<list.length){
     match.subjectSupport={authority,program:list[0].program,courses:list.map(r=>({code:r.code,topics:r.subjects}))}
    }
    if(!matches.has(row.i))additions.set(row.i,match)
   }
  }
 }
 // Do not fill the shortlist with indistinguishable specialisations.
 const groups=Object.groupBy([...additions.values()],m=>JSON.stringify(m.subjectSupport))
 for(const group of Object.values(groups))if(group.length<=2)for(const m of group)matches.set(m.row.i,m)
}
const order=(a,b)=>Number(!!b.career)-Number(!!a.career)
 ||Number(!!b.career?.ongoing)-Number(!!a.career?.ongoing)
 ||(b.career?.last||0)-(a.career?.last||0)
 ||Number(!!b.support?.pairs.length&&!b.support.gap)-Number(!!a.support?.pairs.length&&!a.support.gap)
 ||(b.career?.months||0)-(a.career?.months||0)
 ||Number(!!b.roleCue)-Number(!!a.roleCue)
 ||Number(!!b.dutyCue)-Number(!!a.dutyCue)
 ||Number(!!b.tradeSupport)-Number(!!a.tradeSupport)
 ||Number(!!b.support?.exploratory)-Number(!!a.support?.exploratory)
 ||Number(!!b.support?.degrees.length)-Number(!!a.support?.degrees.length)
 ||(b.subjectSupport?.courses.length||0)-(a.subjectSupport?.courses.length||0)
 ||b.score-a.score||a.row.i-b.row.i
export function submittedRank(rows,search,evidence,{study='',outlines='',work=[],targets=[]},asOf){
 const last=asMonth(asOf)
 if(last===null)throw Error('Missing assessment month')
 const lines=splitLines(study)
 const prepared=prepare(study,'',outlines)
 const parsed=prepared.edu
 // A major-only record may have no course range. Keep award holds within
 // its own document and out of unrelated, independently parsed programs.
 const covered=new Set()
 for(const r of Object.values(parsed.ranges))for(let i=r.start;i<r.end;i++)covered.add(i)
 const held=new Set()
 let doc=0
 const docs=lines.map((v,i)=>{
  if(v===documentBreak)doc++
  if(!covered.has(i)&&withheldAward(v))held.add(doc)
  return doc
 })
 const safeStudy=lines.map((line,i)=>{
  if(!covered.has(i)&&held.has(docs[i])||withheldAward(line))return ''
  if(/^(?:minor|辅修|輔修|planned major|intended major)\s*[:=-]/i.test(line))return ''
  if(/^(?:major|field of study|speciali[sz]ation|主修|专业|專業)/i.test(line)&&/\b(?:not|never|without|excluding|planned|proposed|pending|incomplete)\b|非主修|未完成/i.test(line))return ''
  return line
 })
 for(const [id,scope] of Object.entries(parsed.ranges))if(prepared.programDates[id]?.awardHold){
  for(let i=scope.start;i<scope.end;i++)safeStudy[i]=''
 }
 const validStudy=evidenceStudy(safeStudy,parsed).filter(Boolean)
 const documents=work.map(s=>s.trim()).filter(Boolean)
 const employment=parseJobs(documents.join('\n'+documentBreak+'\n'))
 const {jobs}=employment
 const skip=new Set(employment.excludedLines)
 const eligibleDocs=skip.size?employment.lines.map((line,i)=>skip.has(i)?'':line).join('\n').split(documentBreak):documents
 const entries=jobs.map(j=>{
  const start=asMonth(j.start),end=j.current?last:asMonth(j.end)
  const invalid=j.invalid||j.paid==='no'||start===null||end===null||end<start||end>last||j.ambiguousDay||j.conflict||disclaimed.test(j.title)
  return {...j,invalid,body:positive(j.body).join(' · '),reasons:[]}
 })
 const query=[...validStudy.flatMap(positive),...eligibleDocs.flatMap(positive)].join(' zzrecordboundaryzz ')
 const allowed=row=>row.authorities.length&&!row.conflict
 const matches=new Map(search(query,true,true).filter(m=>allowed(m.row)&&!genericOnly(m)).map(m=>[m.row.i,m]))
 const linked=parsed.rows.filter(c=>!prepared.programDates[c.program]?.awardHold).map(c=>({...c,usedOutline:!!c.outline}))
 const header=validStudy.filter(s=>/^(?:major|field of study|speciali[sz]ation|主修|专业|專業|degree|program|qualification|bachelor|master|doctor|graduate|advanced|diploma|certificate)/i.test(s))
 const majors=majorIndex(rows,evidence),academic=new Set(),directions=new Map()
 for(const line of header){
  const word=fieldKey(line)
  const explicit=/^(?:major|field of study|speciali[sz]ation|主修|专业|專業)/i.test(line)
  for(const [row,{term,exploratory}] of majors.get(word)||[]){
   if(exploratory){
    if(!directions.has(row))directions.set(row,new Set())
    directions.get(row).add(term)
    continue
   }
   if(explicit||!weakTerm({word,weight:1},row)&&!word.split(' ').every(w=>weakTerm({word:w,weight:1},row)))academic.add(row)
  }
 }
 for(const row of rows){
  if(!row.pages.length||!allowed(row))continue
  const page=row.pages[0],data=evidence.pages[page.slug]
  if(!data||data.hash!==page.hash)continue
  let m=matches.get(row.i)
  const requested=targets.includes(row)
  if(!m&&!requested&&!academic.has(row)&&(!entries.length||!data.alignment))continue
  const ref=vetReferences(row,evidence,rows)
  const {matches:degrees,conflicts}=header.length?studyEvidence(ref,header,[]):{matches:[],conflicts:[]}
  const pairs=[]
  let gap=''
  if(ref.alignment&&entries.length){
   const scoped=entries.map(j=>excludedTitle(ref,j,{})?{...j,invalid:true}:j)
   const alignment=dutyAlignment(ref,header,linked,scoped)
   gap=alignment.gap||''
   for(const item of alignment.rows)if(item.paired){
    const c=item.education[0],w=item.work[0]
    pairs.push({label:item.label,type:c.type,code:c.code||'',program:c.program||'',study:c.term,job:w.job,duty:w.term})
   }
  }
  const fromMajor=academic.has(row)&&degrees.length>0&&!conflicts.length
  if(!m&&(fromMajor||pairs.length&&!gap||requested&&(pairs.length||degrees.length||conflicts.length||gap))){
   m={row,titles:[],hits:[...new Set([...pairs.flatMap(t=>[t.study,t.duty]),...degrees.map(d=>d.term)])],score:0,requestedOnly:!!gap||!pairs.length&&!fromMajor}
   matches.set(row.i,m)
  }
  if(m&&(gap||pairs.length||degrees.length||conflicts.length)){
   m.support={pairs,gap,degrees:degrees.map(v=>v.term),conflicts:conflicts.map(v=>v.term)}
  }
 }
 for(const [row,fields] of directions){
  const m=matches.get(row.i)||{row,titles:[],hits:[...fields],score:0}
  if(m.support?.conflicts.length||m.support?.gap)continue
  m.support??={pairs:[],degrees:[],conflicts:[],gap:''}
  m.support.exploratory=[...fields]
  m.support.degrees.push(...fields)
  matches.set(row.i,m)
 }
 // Exact code and title are a search cue, never a finding of equivalence.
 const eligibleStudy=safeStudy.join('\n')
 const identifiers=new Set(eligibleStudy.normalize('NFKC').toUpperCase().match(/\b(?:[A-Z]{3}\d{5}|\d{5}VIC)\b/g)||[])
 if(identifiers.size)for(const row of rows){
  if(!allowed(row)||!row.authorities.some(a=>a.startsWith('TRA')))continue
  if(!tradeRef(row).options?.some(([id])=>identifiers.has(id)))continue
  const cue=tradeAward(row,eligibleStudy)
  if(!cue)continue
  const m=matches.get(row.i)||{row,titles:[],hits:[],score:0}
  m.tradeSupport=cue
  matches.set(row.i,m)
 }
 roleSuggestions(entries,rows,matches)
 // Undated work notes are discovery-only. Never join two lines, jobs or documents.
 const notes=entries.length?[]:eligibleDocs.flatMap(s=>s.split(/\r?\n/)).filter(s=>!disclaimed.test(s)&&!neverHeld(s)&&!unpaid(s)&&!thirdParty.test(s)).map(body=>({body,undated:true}))
 dutySuggestions(entries.length?entries:notes,rows,matches)
 subjectMatches(rows,prepared,asOf,matches)
 return careerRank([...matches.values()],eligibleDocs.map(s=>s.split('\n').map(line=>disclaimed.test(line)?'':line).join('\n')),asOf).sort(order)
}
// Group by the same normalised key used by the directory, including
// case, punctuation and ampersands. The link always reflects the full list.
export function majorChoices(results,visible,search){
 const seen=new Set(),links=[]
 for(const match of results)for(const term of match.support?.degrees||[]){
  const key=fieldKey(term,true)
  if(seen.has(key))continue
  seen.add(key)
  const query='主修：'+term
  const options=search(query)
  if(options.some(v=>!visible.includes(v.row)))links.push({term,query,count:options.length})
 }
 return links
}
// Compare the submitted evidence only. This is not an eligibility decision.
export function targetFit(target,results,previews,unread=false){
 const m=results.find(v=>v.row===target)
 const branches=previews.find(v=>v.id===target.i)?.branches||[]
 const pending=reason=>({state:'pending',label:'待确认',reason})
 const work=branches.some(b=>b.jobs.some(j=>j.related))||m?.roleCue||m?.dutyCue||m?.support?.pairs?.length
 const study=branches.some(b=>b.trainingRows.length||b.programs.some(s=>s.direct||s.subjects.length||s.accountMatches?.length))||m?.subjectSupport||m?.tradeSupport||m?.support?.degrees?.length
 if(unread)return pending('有文件未读入，请先补充缺失的内容。')
 if(!branches.length)return pending('此职业需要另核适用的评估途径。')
 if(m?.support?.gap||m?.support?.conflicts?.length)return pending(m.support.gap||'学历方向存在冲突，请核对专业名称与实际课程。')
 if(target.code==='135112'&&!m?.roleCue&&!m?.dutyCue&&!m?.career?.months&&!m?.support?.pairs?.length)return {...pending('请用一个 ICT 项目说明你具体负责哪些决定，例如谁安排进度、分配人手或批准预算。'),holdWork:true}
 if(work||study)return {state:'related',label:'有相关线索',reason:(work&&study?'课程或资格及工作职责均有相关线索。':work?'工作职责有相关线索，学历要求仍需核对。':'课程或资格有相关线索，尚未确认相关工作职责。')}
 if(m?.hits?.length||m?.career||branches.some(b=>b.programs.some(s=>s.uncertain&&!s.titleOnly)))return pending('请补充与该职业相关的具体工作任务或课程内容，单凭职称和关键词无法判断。')
 const other=results.find(v=>v.row!==target&&v.row.code.slice(0,3)!==target.code.slice(0,3)&&
  (v.roleCue||v.dutyCue||v.support?.pairs?.length||v.career?.months&&v.hits?.length>1)&&
  previews.some(p=>p.id===v.row.i&&(p.branches?.some(b=>b.jobs.some(j=>j.related))||v.roleCue||v.dutyCue||v.support?.pairs?.length)))
 if(other)return {state:'mismatch',label:'不匹配',reason:'本次资料中的工作内容更接近「'+other.row.cn+'」，未找到与「'+target.cn+'」直接相关的课程或职责。仅针对本次资料初筛。'}
 return pending('尚未读到足够的课程或工作职责，请补充具体科目和实际负责的任务。')
}
export function supportLines(m){
 const subject=m?.subjectSupport
 const lines=subject?['学历 '+subject.program+' · '+subject.authority+' 课程主题 · '+subject.courses.map(c=>c.code).join('、')+'。仅供探索，须另核资格、职级与工作职责。']:[]
 if(m?.dutyCue)lines.push((m.dutyCue.job?'工作第 '+m.dutyCue.job+' 段':'工作说明（日期待核）')+' · 两项职责线索「'+m.dutyCue.terms.join('」「')+'」。仅供选择职业，请补充实际职称、工作范围及证明。')
 if(m?.roleCue)lines.push('工作第 '+m.roleCue.job+' 段 · 职位用词「'+m.roleCue.title+'」与职责「'+m.roleCue.activity+'」可供对照。请另核职业范围与年资。')
 if(m?.tradeSupport)lines.push('TRA 参考资格代码与名称一致 · '+m.tradeSupport.code+' · '+m.tradeSupport.title+'。须另核工种方向及发证情况。')
 if(!m?.support)return lines
 const {degrees,pairs,conflicts,gap}=m.support
 for(const p of pairs)lines.push(p.label+' · '+p.type+(p.code?' '+p.code:'')+'「'+p.study+'」与工作第 '+p.job+' 段「'+p.duty+'」方向相符')
 if(gap)lines.push(gap)
 const local=m.support.exploratory||[]
 if(local.length)lines.push('专业方向探索 · '+local.join('、')+'。仅供找职业，未判定资格或工作经历。')
 const examples=degrees.filter(v=>!local.includes(v))
 if(examples.length)lines.push('专业或学位名称与专页示例相符 · '+examples.join('、')+'。用于探索职业，仍需核对学历层级及本人工作职责。')
 if(conflicts.length)lines.push('请核对专页列明的专业排除项 · '+conflicts.join('、'))
 return lines
}

// Calculate only after submission, for the visible shortlist. No answers from
// another nomination, no AI-inferred approvals and no assumed route selection.
export function shortlistCheck(b,support){
 const {programs,trainingRows,jobs,awardCue,months}=b
 const gaps=[]
 if(support?.gap)gaps.push(support.gap)
 if(support?.conflicts?.length)gaps.push('核对专业排除项 · '+support.conflicts.join('、'))
 if(trainingRows.some(t=>t.conflicts.length))gaps.push('核对资格代码、名称和课程记录的冲突')
 const direct=programs.filter(s=>s.direct&&!s.awardHold)
 for(const s of programs)if(s.awardHold)gaps.push('学历 '+s.number+' · 未完成或授予状态有冲突，暂停采用该学历')
 const conflict=gaps.length>0
 if(b.marineSurvey){
  if(b.marineSurvey.cases.length!==1)gaps.push('请确认所用学位，各学历试算不可相加')
  for(const c of b.marineSurvey.cases)if(c.issue)gaps.push('学历 '+c.number+' · '+c.issue)
  gaps.push('确认学位、专业经验及港口国监督检查员或 IACS 验船师胜任证明')
  return {signal:conflict?'先核对冲突或排除项':'核对学位后船舶检验经验',gaps}
 }
 if(b.ea){
  const e=b.ea
  if(e.cases.length>1)gaps.push('请选择适用工程学历，各组试算不可相加')
  if(!e.cases.length)gaps.push('补充适用工程学历与实际完成日')
  for(const c of e.cases)if(c.issue)gaps.push('学历 '+c.number+' · '+c.issue)
  if(e.manager)gaps.push('逐段区分专业工程与工程管理岗位，核对先后次序')
  gaps.push('核对适用资格、工程职责、常规薪酬、工时与全期证明')
  return {signal:conflict?'先核对冲突或排除项':e.cases.some(c=>c.days)?'工程经历已试算，待核证明':'核对工程资格与工作期间',gaps}
 }
 if(b.legal||b.voyages){
  if(b.legal)gaps.push('核对准入州、法律课程认可、实务训练（PLT）或豁免，以及执业资格')
  else{
   gaps.push('选择证书等级与海龄途径，核对申请日、船舶和逐日服务证明')
   if(b.voyages.overlap)gaps.push('重叠日期待核，已从日历统计中剔除')
   for(const r of b.voyages.rows)if(r.issues.length)gaps.push('工作第 '+r.job+' 段 · '+r.issues.join('、'))
  }
  return {signal:conflict?'先核对冲突或排除项':b.legal?'核对法律课程及准入途径':'核对船上服务及证书途径',gaps}
 }
 const training=trainingRows.some(t=>t.named&&!t.conflicts.length&&t.passed.length)
 const course=training||direct.length>0
 if(!course)gaps.push(awardCue?'按资格代码补核逐科结果与工种方向':programs.some(s=>s.subjects.length)?'专业主题可能含基础课，请核对课程大纲':'补充与职业相关的已通过课程、成绩及学分')
 for(const s of direct){
  if(s.uncertain)gaps.push('学历 '+s.number+' · 核对不完整或冲突的课程记录')
  if(s.ict?.possible||s.ict?.undecided)gaps.push('学历 '+s.number+' · 用大纲确认 ICT 归类与相关学分')
 }
 const roles=jobs.filter(j=>j.related)
 const work=!b.practice&&!b.nursing&&roles.some(j=>j.months>0&&j.paid==='yes'&&j.hours>0&&j.hours<=168&&j.used>0)&&months>0
 if(b.practice)gaps.push('核对注册路径、执业范围、实际时数及证明')
 if(b.trade)gaps.push(...b.trade.issues)
 if(!roles.length)gaps.push('补充本人实际担任的职位与具体职责')
 const earlierGaps=gaps.length
 if(roles.length){
  for(const j of roles){
   if(work&&(j.used>0||j.spans?.length&&j.spans.every(s=>s.kind==='overlap')))continue
   if(b.practice){
    const reasons=new Set(b.practice.rows.filter(r=>r.job===j.number).flatMap(r=>r.issues))
    if(reasons.size)gaps.push('工作第 '+j.number+' 段 · '+[...reasons].join('、'))
    continue
   }
   if(b.trade){
    const note=b.trade.pending.find(r=>r.job===j.number)
    if(note)gaps.push('工作第 '+j.number+' 段 · '+note.issue)
    continue
   }
   if(b.nursing){
    const record=b.nursing[j.number-1]
    const issues=[...new Set([...record.reasons,...j.issues])]
    gaps.push('工作第 '+j.number+' 段 · '+(issues.join('、')||'核对护理评估路径与实际带薪总工时'))
    continue
   }
   const missing=[]
   if(!(j.months>0))missing.push('起止日期与完整月份')
   if(j.paid!=='yes')missing.push(j.paid==='no'?'无薪记录，另核带薪经历':'带薪情况')
   if(!(j.hours>0&&j.hours<=168))missing.push('每周工时')
   const leave=j.spans?.some(s=>s.kind==='leave'||s.kind==='leaveCheck')
   gaps.push('工作第 '+j.number+' 段 · '+(missing.join('、')||j.issues.join('、')||(leave?'核对休假期间与剩余完整月份':'核对机构路径、工时门槛与证明')))
  }
 }
 const signal=conflict?'先核对冲突或排除项':b.trade?.recent?'已试算工时，待核 TRA 路径':!course&&!work?'课程与工作均待核':!course?'先核对课程':!work?'先核对工作':earlierGaps?'先核对学分':gaps.length?'部分工作待核':'课程和工作均有线索'
 if(!gaps.length)gaps.push('逐项核实职责、薪酬证明和适用评估路径')
 return {signal,gaps}
}
export function submittedEvidence(visible,{study='',work=[],outlines=''},asOf,supports=new Map()){
 if(asMonth(asOf)===null)throw Error('Missing assessment month')
 const parsed=prepare(study,work.join('\n'+documentBreak+'\n'),outlines)
 return visible.map(x=>{
  if(x.conflict||!x.authorities.length)return {id:x.i,asOf,special:true}
  const branches=x.authorities.map(authority=>{
   const {education,entries,periods,training,awardCue,nursing,admission,sea,marineSurvey,closed,engineering}=analyse(x,{authority},parsed,{asOf,traceMonths:true})
   const programs=education.summaries.map((s,i)=>{
    const rows=education.rows.filter(c=>String(c.program)===String(s.program))
    const direct=rows.filter(c=>c.related==='direct'&&!c.subjectExcluded&&c.status==='passed'&&c.credit>0)
    const subjects=rows.filter(c=>c.subjects?.length).map(c=>({code:c.code,labels:c.subjects,credit:c.credit}))
    const uncertain=!!(s.titleOnly||s.unresolved||s.conflicts||s.review?.issues.length)
    const ict=s.bounds?{share:s.ratio,credits:s.computing,related:s.related,matching:s.specific,possible:s.possible,undecided:s.undecided}:null
    const topics=accountants.includes(authority)?accountingTopics(authority,x.code,rows):null
    const accountMatches=topics?.filter(t=>t.complete).map(t=>t.label)
    const accountPending=topics?.filter(t=>!t.complete&&t.matches.length).map(t=>t.label)
    return {...(accountMatches?{accountMatches,accountPending}:{}),number:+s.program,...(s.awardHold?{awardHold:true}:{}),...(s.titleOnly?{titleOnly:true,title:s.title,awardDates:s.awardDates}:{}),total:s.total,units:s.units,relevant:s.relevant,share:s.occupation,uncertain,ict,...(s.review?.issues.length?{creditIssues:s.review.issues}:{}),
     subjects,subjectCredits:s.subjectCredits??subjects.reduce((n,c)=>n+c.credit,0),directCredits:s.directCredits,codes:direct.map(c=>c.code).filter(Boolean),direct:direct.length}
   })
   const jobs=entries.map((j,i)=>({
    number:i+1,months:j.count,used:j.used,spans:j.monthSpans,related:!j.detached&&!j.negative&&j.related==='direct',
    paid:j.paid,hours:j.hours,issues:[...new Set(j.reasons)]
   }))
   const trainingRows=trainingSummary(training)
   const b={authority,programs,trainingRows,awardCue,jobs,calendar:periods.calendar,relatedMonths:periods.related,months:periods.total,checked:periods.checked}
   // The generic ledger describes calendar coverage, not ANMAC service.
   // A submission has no attested references. Don't derive total paid
   // hours from weekly hours or select a nursing route on the user's behalf.
   if(nursing)b.nursing=nursing.rows.map((r,i)=>({
    paidHours:r.total||'',
    reasons:[...new Set([...r.reasons,...(entries[i].leaveRows?.length?['核对扣除休假后的实际带薪工时']:[])])]
   }))
   if(authority.split(' (')[0]==='TRA'){
    const route=msaRoute(x,{})
    const listed=x.lists.some(k=>['MLTSSL','STSOL'].includes(k))
    const available=listed&&!route.blocked
    b.trade={available,issues:route.issues,blocked:route.blocked,
     ...(available?msaScenario(entries,asOf,asMonth):{pending:[],included:[]})}
   }
   if(hasPractice(authority)){
    b.practice=practicePreview(entries,asOf)
    if(authority==='MedBA')b.rotation=rotationPreview(parsed.employment,asOf)
   }
   if(engineering){
    const keys=Object.keys(parsed.programDates)
    const cases=keys.map(key=>{
     const dates=engineeringDates(parsed,key)
     const detail={number:+key,...dates}
     if(dates.issue)return detail
     const result=keys.length===1?{entries,engineering}:analyse(x,{authority},parsed,{asOf,choice:key})
     return {...detail,...engineeringPreview(result.entries,result.engineering)}
    })
    b.ea={manager:engineering.manager,cases}
   }
   if(marineSurvey){
    const keys=Object.keys(parsed.programDates)
    b.marineSurvey={cases:keys.map(key=>{
     const dates=surveyorDates(parsed,key)
     const s=keys.length===1?marineSurvey:analyse(x,{authority},parsed,{asOf,choice:key}).marineSurvey
     return {number:+key,...dates,...s}
    })}
   }
   if(sea)b.voyages=voyagePreview(x.name,entries,jobs,closed)
   if(admission){
    const topics=admission.topics.map(t=>({
     name:t.name,combinedOnly:t.combinedOnly,programs:t.programs,
     codes:[...new Set(t.hits.filter(h=>h.valid&&h.found.length).map(h=>h.code).filter(Boolean))]
    }))
    b.legal={topics,programs:programs.map(s=>({
     number:s.number,hold:!!s.awardHold,
     matched:topics.filter(t=>t.programs.some(p=>+p.program===s.number&&p.complete)).map(t=>t.name)
    })),plt:education.rows.filter(r=>/\bpractical legal training\b|\bPLT\b|法律实务培训|法律實務培訓/i.test(r.title)).map(r=>({program:r.program,code:r.code,status:r.status}))}
   }
   b.previewMonths=b.marineSurvey||b.ea||b.legal||b.voyages||nursing||b.trade||b.practice?null:b.months
   return {...b,...shortlistCheck(b,supports.get(x.i))}
  })
  return {id:x.i,asOf,branches}
 })
}
