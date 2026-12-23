import {allResults} from './assessment-record.js'
import {ruleVersion} from './rules.js'
let raw={},ranking=[],baseline=null,iteration=0
export function setEvidence(preview='',values=[]){
 raw={}
 if(preview)raw['输入/预览']=preview
 for(const e of values)raw['摘录/'+e.key+'-'+e.line]=e.text
}
export function setRanking(target,results,previews=[]){
 ranking=results.map(({row,hits,score,career,support,subjectSupport,tradeSupport})=>[row.name,hits,score,career||null,support||null,subjectSupport||null,tradeSupport||null])
 if(target)ranking.unshift(['指定',target.name])
 for(const item of previews)ranking.push(['试算',item])
}
const node=(p,tag,text='')=>{const el=document.createElement(tag);el.textContent=text;p.append(el);return el}
async function hash(v){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(v)))
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
export function differences(a,b){
 return [...new Set([...Object.keys(a),...Object.keys(b)])].sort().map(key=>({key,state:!(key in a)?'新增':!(key in b)?'缺失':a[key]===b[key]?'相同':'变化'}))
}
export function serviceRecords(report){
 const items={}
 for(const [key,name,unit] of [['med','澳洲监督执业','日期'],['sid','482工作','月份']]){
  if(!report[key])continue
  const {rows,timeline,...summary}=report[key]
  items[name+'/汇总']=summary
  for(const row of rows)items[name+'/经历/'+row.index]=row
  for(const t of timeline)items[name+'/'+unit+'/'+(t.date||t.month)]=t
 }
 return items
}
export function addAudit(out,report,values,x,additional={},parsed){
 const records={...raw,...serviceRecords(report),'版本/规则':ruleVersion,'职业/本次':x.name,...additional}
 const put=(name,rows)=>rows.forEach((row,i)=>{records[name+'/'+(i+1)]=row})
 put('排名',ranking)
 for(const [key,v] of Object.entries(values))records['表单/'+key]=v
 put('课程',report.education.rows)
 put('学历汇总',report.education.summaries)
 put('学历原文',report.studyLines)
 put('工作原文',report.dutyLines)
 put('工作期间',report.entries)
 put('认定日期',report.offsets)
 if(report.dataStudy){
  const {tasks,hits,...summary}=report.dataStudy
  put('数据职业职责',tasks);put('数据学科声明',hits);records['数据方向/汇总']=summary
 }
 if(report.jrp){
  const {timeline,employers,rows,...summary}=report.jrp
  put('JRP月份',timeline);put('JRP雇主',employers);put('JRP工作',rows)
  records['JRP/汇总']=summary
 }
 const tradeRecords=(name,{daily,timeline,...summary})=>{
  if(!daily)put(name+'月份',timeline)
  else{
   const {total,recent,...dates}=daily
   records[name+'/核算日']=dates
   for(const [title,{rows,calendar,spans,...totals}] of [['累计',total],['近期',recent]]){
    const prefix=name+'/'+title
    records[prefix+'/折算']=totals
    put(prefix+'/分配',rows)
    put(prefix+'/连续期间',spans)
    put(prefix+'/逐月',calendar)
   }
  }
  return summary
 }
 if(report.offshore){
  const summary=tradeRecords('OSAP',report.offshore)
  records['OSAP/汇总']=summary
 }
 if(report.training){
  const {documents,...info}=report.training
  records['TRA资格/核对']=info
  for(const d of documents){
   const {packs,...doc}=d
   records['TRA资格/材料'+d.index]=doc
   for(const p of packs){
    const {rows,...pack}=p
    const key='TRA资格/材料'+d.index+'/'+p.id
    records[key]=pack;put(key+'/单元',rows)
   }
  }
 }
 if(report.entries?.some(j=>j.leaveRows))put('原文休假线索',report.entries.map(j=>j.leaveRows||null))
 if(report.entries?.some(j=>j.vetDocs))put('VETASSESS逐段材料',report.entries.map(j=>j.vetDocs||null))
 if(report.entries?.some(j=>j.vetBreaks))put('VETASSESS工作休假',report.entries.map(j=>j.vetBreaks||null))
 if(report.entries?.some(j=>j.tradeBreaks))put('TRA不计薪期间',report.entries.map(j=>j.tradeBreaks||null))
 if(report.jrp&&report.entries?.some(j=>j.jrLeave))put('JRP逐段休假',report.entries.map(j=>j.jrLeave||null))
 if(report.entries?.some(j=>j.acsBreaks))put('ACS工作休假',report.entries.map(j=>j.acsBreaks||null))
 if(report.entries?.some(j=>j.acsMixed))put('ACS逐段证明类型和核对结果',report.entries.map(j=>j.acsMixed||null))
 if(report.entries?.some(j=>j.acsDates))put('ACS逐段证明日期',report.entries.map(j=>j.acsDates||null))
 if(report.entries?.some(j=>j.acsProof))put('ACS逐段工作证据',report.entries.map(j=>j.acsProof||null))
 if(report.msa){
  const summary=tradeRecords('MSA',report.msa)
  put('MSA薪酬证据',report.entries.map(j=>j.msa))
  records['MSA/汇总']=summary
 }
 if(report.survey){const {rows,timeline,matrix,courses,subjects,cpd,...summary}=report.survey;for(const [name,list] of Object.entries({rows,timeline,matrix,courses,subjects,cpd:cpd.rows}))put('ISNSW/'+name,list);records['ISNSW/summary']={...summary,total:cpd.total,start:cpd.start}}
 if(report.quantity){const {rows,timeline,blocks,matrix,courses,subjects,...summary}=report.quantity;for(const [name,list] of Object.entries({rows,timeline,blocks,matrix,courses,subjects}))put('AIQS/'+name,list);records['AIQS/summary']=summary}
 if(report.physio){const {rows,timeline,periods,intervals,annual,courses,subjects,exams,...summary}=report.physio;for(const [name,list] of Object.entries({rows,timeline,periods,intervals,annual,courses,subjects,exams}))put('APC/'+name,list);records['APC/summary']=summary}
 if(report.physics){const {rows,timeline,courses,subjects,exams,...summary}=report.physics;for(const [name,list] of Object.entries({rows,timeline,courses,subjects,exams}))put('ACPSEM/'+name,list);records['ACPSEM/summary']=summary}
 if(report.aopa){const {rows,timeline,annual,courses,subjects,coverage,matrix,...summary}=report.aopa;put('AOPA/years',annual);put('AOPA/jobs',rows);put('AOPA/periods',timeline);put('AOPA/courses',courses);put('AOPA/areas',subjects);put('AOPA/extension',coverage);put('AOPA/evidence',matrix.rows);put('AOPA/criteria',matrix.map);records['AOPA/summary']={...summary,issuesIndex:matrix.issues}}
 if(report.ot){const {rows,timeline,courses,subjects,exams,...summary}=report.ot;put('OTC/jobs',rows);put('OTC/periods',timeline);put('OTC/courses',courses);put('OTC/areas',subjects);put('OTC/exams',exams);records['OTC/summary']=summary}
 if(report.speech){const {rows,timeline,courses,subjects,matrix,...summary}=report.speech;put('SPA/jobs',rows);put('SPA/periods',timeline);put('SPA/courses',courses);put('SPA/areas',subjects);put('SPA/cases',matrix.rows);put('SPA/criteria',matrix.map);records['SPA/summary']={...summary,caseIssues:matrix.issues}}
 if(report.dietitian){const {rows,timeline,courses,subjects,plan,mr,...summary}=report.dietitian;if(mr)put('DAA/mutual',mr.months);put('DAA/jobs',rows);put('DAA/periods',timeline);put('DAA/courses',courses);put('DAA/areas',subjects);put('DAA/placements',plan.rows);put('DAA/groups',plan.groups);records['DAA/summary']=summary}
 if(report.veterinary){const {rows,timeline,courses,areas,...summary}=report.veterinary;put('AVBC/jobs',rows);put('AVBC/periods',timeline);put('AVBC/courses',courses);put('AVBC/areas',areas);records['AVBC/summary']=summary}
 if(report.architecture){const {rows,timeline,courses,subjects,matrix,...summary}=report.architecture;put('AACA/jobs',rows);put('AACA/months',timeline);put('AACA/courses',courses);put('AACA/areas',subjects);put('AACA/matrix',matrix);records['AACA/summary']=summary}
 if(report.nuclear){const {rows,timeline,courses,topics,placements,...summary}=report.nuclear;put('ANZSNM/jobs',rows);put('ANZSNM/months',timeline);put('ANZSNM/courses',courses);put('ANZSNM/topics',topics);put('ANZSNM/placements',placements);records['ANZSNM/summary']=summary}
 if(report.flying){const {rows,timeline,courses,log,spans,...summary}=report.flying;put('CASA/jobs',rows);put('CASA/days',timeline);put('CASA/courses',courses);put('CASA/hours',log);put('CASA/spans',spans);records['CASA/summary']=summary}
 if(report.dental){const {rows,timeline,courses,topics,...summary}=report.dental;put('ADC/jobs',rows);put('ADC/months',timeline);put('ADC/courses',courses);put('ADC/topics',topics);records['ADC/summary']=summary}
 if(report.pharmacy){const {rows,timeline,courses,topics,...summary}=report.pharmacy;put('APC/jobs',rows);put('APC/months',timeline);put('APC/courses',courses);put('APC/OPRA',topics[0]);put('APC/CAOP',topics[1]);records['APC/summary']=summary}
 if(report.naati){const {rows,timeline,courses,pd,...summary}=report.naati;put('NAATI/jobs',rows);put('NAATI/months',timeline);put('NAATI/courses',courses);if(pd){const {rows,...totals}=pd;put('NAATI/PD',rows);records['NAATI/renewal']=totals}records['NAATI/summary']=summary}
 if(report.imaging){const {rows,timeline,courses,cpd,...summary}=report.imaging;put('ASMIRT/jobs',rows);put('ASMIRT/months',timeline);put('ASMIRT/courses',courses);put('ASMIRT/cpd',cpd);records['ASMIRT/summary']=summary}
 if(report.lab){const {rows,timeline,courses,conflicts,topics,...summary}=report.lab;put('AIMS/topics',topics);put('AIMS/jobs',rows);put('AIMS/months',timeline);put('AIMS/courses',courses);put('AIMS/conflicts',conflicts);records['AIMS/summary']=summary}
 if(report.psych){const {rows,timeline,courses,placements,...summary}=report.psych;put('APS/jobs',rows);put('APS/months',timeline);put('APS/courses',courses);if(placements)put('APS/placements',placements.rows);records['APS/summary']={...summary,complete:placements?.complete}}
 if(report.care){const {rows,timeline,courses,placements,...summary}=report.care;put('ACECQA/jobs',rows);put('ACECQA/months',timeline);put('ACECQA/courses',courses);put('ACECQA/placements',placements);records['ACECQA/summary']=summary}
 if(report.social){const {rows,timeline,courses,placement,...summary}=report.social;put('社工经历',rows);put('社工月份',timeline);put('社工课程',courses);if(placement)put('社工实习',placement.rows);records['社工/汇总']=summary}
 if(report.cwa){const {rows,timeline,courses,placement,...summary}=report.cwa;if(placement){put('青年实习',placement.rows);summary.placementHours=placement.hours}put('社区经历',rows);put('社区月份',timeline);put('社区课程',courses);records['社区/汇总']=summary}
 if(report.iml){const {rows,timeline,courses,examples,draft,...summary}=report.iml;put('管理初读',draft);put('管理经历',rows);put('管理月份',timeline);put('管理课程',courses);put('管理实例',examples);records['管理/汇总']=summary}
 if(report.optometry)records['验光/报考']=report.optometry
 if(report.registration){
  const {topics,matrix,evidence,...rest}=report.registration
  put('注册课程',topics);put('注册路径',matrix);put('注册依据',evidence.rows);put('注册学历候选',evidence.candidates)
  records['注册核对/汇总']={...rest,conflicts:evidence.issues}
 }
 if(report.osteo){
  put('AOAC/考核',report.osteo.rows)
  if(report.osteo.qualification)records['AOAC/学位线索']=report.osteo.qualification
  if(report.osteo.records){
   const {rows,...info}=report.osteo.records
   put('AOAC/证明',rows)
   records['AOAC/核对']=info
  }
 }
 if(report.chiro)put('CCEA/考核',report.chiro.rows)
 if(report.practice){const {rows,...info}=report.practice;put('注册实践',rows);records['注册实践/汇总']=info}
 if(report.admission){
  const {topics,months,history,plt,certificates,...info}=report.admission
  if(certificates){
   put('律师准入证明',certificates.rows)
   put('律师证明日期',certificates.choices)
   records['律师证明/核对']={inputs:certificates.inputs,issues:certificates.issues}
  }
  if(plt){
   const {rows=[],checks=[],...summary}=plt
   put('PLT实务能力',rows)
   put('PLT训练条件',checks)
   records['PLT训练/汇总']=summary
  }
  put('法律科目',topics);put('法律经历',history);put('法律月份',months);records['法律准入/汇总']=info}
 if(report.sea){put('海龄记录',report.sea.rows);put('海龄区间',report.sea.periods);put('海龄门槛',report.sea.checks)}
 if(report.accounting){
  const {topics,months,intervals,...summary}=report.accounting
  put('会计能力',topics);put('会计月份',months);put('会计期间',intervals);records['会计年资/汇总']=summary
 }
 if(report.teacher){
  const {stp,months,intervals,...summary}=report.teacher
  put('实习期间',stp.rows);put('任教月份',months);put('任教期间',intervals);records['任教/汇总']=summary
 }
 if(report.engineering){const {rows,timeline,exam,...summary}=report.engineering;if(exam){put('工程英语场次',exam.rows);put('工程英语单项',exam.coverage);records['工程英语/核对']=exam.issues}put('工程任职',rows);put('工程区间',timeline);records['工程/汇总']=summary}
 if(report.vet){records['VETASSESS 职责提示']=report.vet.study.alignment?.gap||'';put('VETASSESS 职责对照',report.vet.study.alignment?.rows||[]);put('VETASSESS 发表日期',report.vet.publicationDates||[]);records['VETASSESS 专科']=report.vet.study.scope;put('VETASSESS 内容',report.vet.study.topics);put('VETASSESS 专业冲突',report.vet.study.conflicts);put('VETASSESS 主修',report.vet.study.matches);put('VETASSESS 单科',report.vet.study.subjects)}
 if(report.vet?.coverage){
  if(report.vet.coverage.sources)put('休假后工作来源',report.vet.coverage.sources)
  put('并行岗位合并',report.vet.coverage.combined)
  put('并行岗位不足',report.vet.coverage.short)
  put('并行岗位冲突',report.vet.coverage.conflicts)
  put('连续任职核算',report.vet.coverage.blocks)
  records['VETASSESS/核算年月']=report.vet.answers
 }
 if(report.vet)put('工作年限核对区间',[report.vet.window])
 if(report.vet)put('分支逐月分配',report.vet.rows)
 if(report.nursing){const {rows,...summary}=report.nursing;put('护理时数',rows);records['护理/汇总']=summary}
 if(report.acsService){
  const {rows,...summary}=report.acsService
  put('ACS任职区间',rows)
  records['ACS任职区间/汇总']=summary
 }
 if(report.days){const {rows,...summary}=report.days;put('毕业后逐日区间',rows);records['毕业后天数/汇总']=summary}
 for(const [key,v] of Object.entries(report.periods))records['月数/'+key]=v
 records['日期/截止']=report.vet?.coverage?.until||report.acsService?.until||report.asOf
 put('核对提示',[...report.warnings,...report.education.warnings])
 put('报告',Array.from(out.querySelectorAll('h2,h3,h4,p,strong,li,tr,a,summary'),e=>[e.textContent,e.getAttribute('href')]))
 const panel=node(out,'details')
 node(panel,'summary','逐条一致性检查 · 仅本页保留')
 node(panel,'p','保存本次指纹后可清空输入并重新上传。按来源段号、类别、课程、工作、排名及报告逐项比较。换页刷新会清除基准，原文不写入本地存储。')
 const button=node(panel,'button',baseline?'逐条对比基准':'保存本次为基准')
 button.type='button'
 const result=node(panel,'div')
 result.setAttribute('role','status')
 button.onclick=async()=>{
  button.disabled=true
  const current=Object.fromEntries(await Promise.all(Object.entries(records).map(async([k,v])=>[k,await hash(v)])))
  const table=[]
  try{
   let count=0
   for(const [key,data] of allResults(parsed,report.closed||report.asOf,values)){
    current['全职业/'+key]=await hash(data)
    const [[name,groups,,study,duties,special],branches]=data
    const direct=lines=>lines.filter(r=>r[0]==='direct').length
    for(const {authority,periods,offsets,days,criteria} of branches){
     for(const g of groups.length?groups:[{}]){
      table.push([key,name,authority||special.map(g=>g.name).join(' / ')||'待查',g.program,g.total,g.computing,g.possible,g.relevant,g.specific,direct(study),direct(duties),periods.calendar,periods.related,authority?periods.total:'',days?.completion?days.estimate.total:'',days?.missing,offsets.map(o=>o.label).join(' / '),[...criteria,...special].flatMap(c=>c.issues).join(' / '),current['全职业/'+key]])
     }
    }
    if(++count%40===0){result.textContent='逐职业计算中 · '+count;await new Promise(resolve=>setTimeout(resolve,0))}
   }
   result.replaceChildren()
  }catch{result.textContent='核算未完成，请重新检查资料。';button.disabled=false;return}
  const digest=await hash(Object.entries(current).sort(([a],[b])=>a<b?-1:a>b?1:0))
  node(result,'p','整轮指纹 '+digest)
  const core=await hash(Object.entries(current).filter(([k])=>!k.startsWith('摘录/')).sort(([a],[b])=>a<b?-1:a>b?1:0))
  if(!baseline){baseline=current;iteration=1}
  else iteration++
  const rows=differences(baseline,current),bad=rows.filter(v=>v.state!=='相同')
  node(result,'h4','第 '+iteration+' 次 · '+rows.length+' 项 · '+bad.length+' 项差异')
  node(result,'p','原始 AI 差异 '+bad.filter(d=>d.key.startsWith('摘录/')).length+' · 其余差异 '+bad.filter(d=>!d.key.startsWith('摘录/')).length)
  node(result,'p','核算指纹 '+core)
  for(const [name,items] of Object.entries(Object.groupBy(rows,r=>r.key.split('/')[0]))){
   const diff=items.filter(r=>r.state!=='相同')
   node(result,'p',name+' · '+(items.length-diff.length)+' / '+items.length+' 相同')
  }
  for(const d of bad)node(result,'p',d.key+' · '+d.state)
  const save=node(result,'button','导出全职业初筛与指纹 CSV')
  save.type='button'
  save.onclick=()=>{
   const quote=v=>'"'+String(v??'').replace(/^[=+@-]/,token=>"'"+token).replaceAll('"','""')+'"'
   const csv=['职业编号与序号,职业,机构,学历组,学分,ICT线索学分,分类未知学分,职业直接线索学分,相关ICT线索学分,学历直接线索段,职责直接线索段,覆盖月,相关线索月,初筛月（不代表已认列）,ACS毕业后可初算日数,ACS日数待核段,日期情境,机构待核条件（未带入人工确认）,职业结果SHA256',...table.map(row=>row.map(quote).join(','))].join('\r\n')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
   a.download='occupation-review-'+report.asOf+'.csv'
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  node(result,'small','按原始摘录分别试算每个职业及机构，不沿用其他职业的手动修正。导出含个人汇总，请妥善保管。')
  const detail=node(result,'details')
  node(detail,'summary','每项结果及指纹前缀')
  for(const d of rows)node(detail,'p',d.key+' · '+d.state+' · '+(baseline[d.key]||'—').slice(0,12)+' / '+(current[d.key]||'—').slice(0,12))
  const clear=node(result,'button','删除本页基准')
  clear.type='button'
  clear.onclick=()=>{baseline=null;iteration=0;result.replaceChildren();button.disabled=false;button.textContent='保存本次为基准'}
 }
}

