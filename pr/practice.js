import {dayIndex} from './acs-days.js'
import {medicalSource,medicalRecencyFields,medicalWindow,medicalGraduate,medicalHours} from './medical-recency.js'
export const practiceSources={
 MedBA:medicalSource,
 "CMBA": "www.chinesemedicineboard.gov.au/documents/default.aspx?chksum=iZAl8fslfMXf4jXTRSFR1A%3D%3D&dbid=AP&record=WD19%2F28897",
 "PodBA": "www.podiatryboard.gov.au/documents/default.aspx?chksum=c9bDeH6YAdHZYXtx6xnw3w%3D%3D&dbid=AP&record=WD16%2F19488",
 "CCEA": "www.chiropracticboard.gov.au/documents/default.aspx?chksum=mgCPE%2Bn17mmqgN3ce%2BUf%2Bg%3D%3D&dbid=AP&record=WD15%2F18459",
 "OCANZ": "www.optometryboard.gov.au/documents/default.aspx?chksum=670jjM4sV%2FUsN3K%2F1rnrKQ%3D%3D&dbid=AP&record=WD15%2F18464",
 "AOAC": "www.osteopathyboard.gov.au/documents/default.aspx?record=WD15%2f18474&dbid=AP&chksum=OSD91HTaeIj4VtwolHFDig%3d%3d"
}
export const hasPractice=a=>Object.hasOwn(practiceSources,a)
const firstYears={CMBA:2,PodBA:1,CCEA:1,OCANZ:2,AOAC:1}
const iso=d=>new Date(d*86400000).toISOString().slice(0,10)
export function shifted(value,years){
 if(dayIndex(value)===null)return ''
 const result=String(+value.slice(0,4)+years)+value.slice(4)
 return dayIndex(result)===null?result.slice(0,8)+'28':result
}
export function practiceFields(a,{field,choose,yes,is,link,notes}){
 if(a==='MedBA')return medicalRecencyFields({field,is,notes,link})
 link(practiceSources[a])
 notes.push('澳洲执业注册的近期实践另行试算，不作为移民技能评估的附加否决条件。可在逐段工作记录中核实实际小时。')
 const options={skip:'仅核对移民评估',hours:'另核近期实践小时',graduate:'首次申请注册 · 应届毕业'}
 if(a==='OCANZ')options.exam='另核认可的能力考核'
 field('recency','澳洲执业注册 · 选填',{values:options,branchOnly:true})
 const on=is('recency','hours'),grad=is('recency','graduate'),exam=is('recency','exam')
 const extra=(k,l,props,when)=>field(k,l,{branchOnly:true,...props},when)
 extra('reference','注册或续期申请日',{date:true},is('recency','hours','graduate','exam'))
 extra('graduation','注册依据资格取得日',{date:true},grad)
 extra('approved','首次申请且注册所用课程已获认可',{},grad)
 if(a==='OCANZ'){
  extra('examDate','验光委员会认可的能力考核通过日',{date:true},exam)
  extra('examApproved','已核对考试及认可范围',{},exam)
 }
 if(['AOAC','CCEA'].includes(a))extra('scope','拟从事的执业范围',{values:{clinical:'临床',other:'非临床'}},on)
 if(a==='CMBA')extra('divisions','注册涉及的全部分区',{values:{acu:'针灸',herbal:'中药执业',dispense:'中药调剂','acu+herbal':'针灸及中药执业','acu+dispense':'针灸及中药调剂','herbal+dispense':'中药执业及调剂','acu+herbal+dispense':'三个分区'}},on)
 if(a==='CCEA')extra('absence','近三年在目标执业范围内是否曾连续离岗超过两年',{values:{yes:'有超过两年连续离岗',no:'已核实没有'}},on)
}

export function practiceHours(body=''){
 const found=[...body.matchAll(/(?:\btotal (?:clinical |practice |clinical practice |non.clinical |paid )?(?:hours?|hrs?)\s*[:=]?\s*|(?:累计|累計|合计|合計)(?:临床|臨床|执业|執業|实践|實踐)?(?:工时|工時|时数|時數)\s*[:：]?\s*)(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?(?![\d.,]|\s*(?:\/|per|weekly|每))|\b(?:total\s+)?(\d+(?:\.\d{1,2})?)\s+(?:clinical |practice |clinical practice |paid )?hours?\s+(?:in total|total)\b/gi)]
 if(found.length!==1||/\b(?:target|approx\w*|estimated?|expected|not|training|placement|cpd)\b|预计|預計|估算|实习|實習/i.test(body))return ''
 const m=found[0]
 return m[3]||m[1].replaceAll(',','')+(m[2]||'')
}
const divisions={acu:'针灸',herbal:'中药执业',dispense:'中药调剂'}
const split=v=>String(v||'').split('+').filter(k=>Object.hasOwn(divisions,k))
const sum=(rows,test)=>rows.reduce((n,row)=>n+(test(row)?Math.round(row.hours*100):0),0)/100
const logEntry=/^(\d{4}-\d\d(?:-\d\d)?)(?:\s*(?:至|到|~|–|—|to|\.\.| - |,)\s*(\d{4}-\d\d-\d\d))?[\s,，:：]+(\d{1,6}(?:\.\d{1,2})?)\s*(?:h|hrs?|hours?|小时|小時)?$/i
const logHeader=/(?:\bpractice (?:log|breakdown)|执业明细|執業明細)\s*[:：]/i
// A labelled hours table may contain a calendar date immediately followed
// by a number. Separate validated columns before phone-number redaction.
export function separatePracticeColumns(text){
 if(!logHeader.test(text))return text
 let active=false
 return text.split('\n').map(line=>{
  const head=line.match(logHeader)
  if(head)active=true
  if(!active)return line
  const offset=head?head.index+head[0].length:0
  const tail=line.slice(offset)
  if(!tail.trim())return line
  const rows=logParts(tail).map(v=>v.match(logEntry))
  if(!rows.length||rows.some(v=>!v)){
   active=false
   return /^\s*\d{4}-\d\d(?:-\d\d)?[\s,，:：]+\d/.test(tail)?line.slice(0,offset)+'[无效工时行] '+tail:line
  }
  return line.slice(0,offset)+rows.map(([,first,second,hours])=>{
   const month=first.length===7
   const lo=dayIndex(month?first+'-01':first)
   const hi=month?Date.UTC(+first.slice(0,4),+first.slice(5,7),0)/86400000:dayIndex(second||first)
   if(month&&second||lo===null||hi===null||hi<lo||!(+hours>0)||+hours>24*(hi-lo+1))return '[无效工时行]'
   return first+(second?' 至 '+second:'')+', '+hours+'h'
  }).join('; ')
 }).join('\n')
}
const logParts=s=>s.split(/[;\n；]+/).map(v=>v.trim()).filter(Boolean)
// Only suppress dates within a labelled, strictly structured hours table.
export function practiceLines(lines){
 const logs=new Map(),scan=[...lines]
 for(let i=0;i<lines.length;i++){
  const m=lines[i].match(logHeader)
  if(!m)continue
  const head=lines[i].slice(0,m.index),tail=lines[i].slice(m.index+m[0].length)
  const parts=logParts(tail)
  if(parts.some(s=>!logEntry.test(s))){logs.set(i,tail);continue}
  scan[i]=head
  for(let n=i+1;n<lines.length;n++){
   const more=logParts(lines[n])
   if(!more.length||more.some(s=>!logEntry.test(s))){
    if(/\[无效工时行\]|^\d{4}-\d\d(?:-\d\d)?[\s,，:：]+(?:\d|\[号码\])/.test(lines[n]))parts.push('[无效工时行]')
    break
   }
   scan[n]=''
   parts.push(...more)
  }
  logs.set(i,parts.join('\n')||'待补')
 }
 return {logs,scan}
}
// An attested dated schedule replaces the aggregate, never supplements it.
function attachedLog(body=''){
 const markers=[...body.matchAll(/(?:\bpractice (?:log|breakdown)|执业明细|執業明細)\s*[:：]/gi)]
 if(!markers.length)return ''
 const m=markers[0]
 return body.slice(m.index+m[0].length).trim()||'待补'
}
function practiceBlocks(j){
 const log=String(j.practiceLog??attachedLog(j.body)).trim()
 if(!log)return null
 const failCurrent=j.current&&(!j.practiceCurrent||!j.practiceThrough)
 const parts=logParts(log)
 const fail=reason=>[{start:j.startDay,end:j.endDay,hours:'',problem:reason}]
 if(failCurrent)return fail('请确认仍在职及实际截止月')
 if(!parts.length||parts.length>4000)return fail('请填 1 至 4000 行执业明细')
 const rows=[]
 let total=0
 for(const [i,line] of parts.entries()){
  const m=line.match(logEntry)
  if(!m)return fail('执业明细第 '+(i+1)+' 行格式有误')
  const month=m[1].length===7
  const start=month?m[1]+'-01':m[1]
  const end=month?iso(Date.UTC(+start.slice(0,4),+start.slice(5,7),0)/86400000):m[2]||start
  const lo=dayIndex(start),hi=dayIndex(end),hours=m[3]
  if(month&&m[2]||lo===null||hi===null||lo>hi||!(+hours>0)||+hours>24*(hi-lo+1))return fail('执业明细第 '+(i+1)+' 行日期或时数无效')
  if(dayIndex(j.startDay)===null||start<j.startDay||j.current&&end.slice(0,7)>j.practiceThrough||(!j.current&&(dayIndex(j.endDay)===null||end>j.endDay)))return fail('执业明细第 '+(i+1)+' 行超出任职日期或缺任职起止日')
  rows.push({start,end,hours,part:i+1})
  total+=Math.round(+hours*100)
 }
 const declared=j.actualPractice??practiceHours(j.body)
 if(String(declared).trim()&&(!/^\d+(?:\.\d{1,2})?$/.test(String(declared))||Math.round(+declared*100)!==total))return fail('执业明细合计 '+total/100+' 小时与本段总时数不一致')
 rows.sort((a,b)=>a.start.localeCompare(b.start)||a.end.localeCompare(b.end))
 if(rows.some((v,i)=>i&&v.start<=rows[i-1].end))return fail('同一经历的执业明细重叠，请去重或分日填写')
 return rows
}
export function practiceAnalysis(a,p,entries){
 const read=k=>p['gate_'+a+'_'+k]
 const mode=read('recency'),date=read('reference'),issues=[],rows=[],checks=[]
 const result={mode,date,issues,rows,checks,met:false}
 const medical=a==='MedBA'
 if(medical&&mode==='outside')return {...result,outside:true}
 if(!['hours','graduate','exam'].includes(mode))return {...result,mode:'skip',suggestions:entries.map((j,i)=>({i:i+1,start:j.startDay,end:j.endDay,hours:j.actualPractice??practiceHours(j.body),related:j.related,hits:j.hits}))}
 if(dayIndex(date)===null){issues.push(medical?'请填核算截止日或首次申请日':'请填注册或续期申请日');return result}
 if(medical&&mode==='graduate')return medicalGraduate(p,result)
 if(mode!=='hours'){
  const grad=mode==='graduate',d=read(grad?'graduation':'examDate')
  if(!grad&&a!=='OCANZ')return null
  if(dayIndex(d)===null||d>date){issues.push('请核对申请前的资格或考试日期');return result}
  const until=shifted(d,grad?firstYears[a]:2)
  if(read(grad?'approved':'examApproved')!=='yes')issues.push('缺课程或考试认可证明')
  if(date>until)issues.push('超出日期范围，请核近期实践或其他途径')
  if(date===until&&!['PodBA','CCEA'].includes(a))issues.push('周年边界，需核对实际时点')
  return {...result,until,met:!issues.length}
 }
 const scope=read('scope'),multi=split(read('divisions')),clinical=scope==='clinical'
 const window=medical?medicalWindow(date):{from:shifted(date,-3),recent:shifted(date,-1),last:iso(dayIndex(date)-1)}
 const {from,recent,last}=window
 if(['CCEA','AOAC'].includes(a)&&!['clinical','other'].includes(scope))issues.push('请选择目标执业范围')
 if(a==='CMBA'&&(!multi.length||!multi.includes(read('division'))))issues.push('请核实全部注册分区与提名分区')
 for(const [i,j] of entries.entries()){
  const blocks=hasPractice(a)?practiceBlocks(j):null
  for(const {start,end,hours:n,part,problem} of blocks||[{start:j.startDay,end:j.endDay,hours:j.actualPractice??practiceHours(j.body)}]){
   const why=problem?[problem]:[]
   const lo=dayIndex(start),hi=dayIndex(end)
   if(lo===null||hi===null||lo>hi)why.push('缺准确起止日')
   else{
    if(medical){
     if(hi<dayIndex(from)-6||start>last)why.push('不在目标注册期范围内')
     else if(end>last)why.push('跨核算截止日，请拆分')
     if(j.current&&!part)why.push('仍在职请填有截止日的实际时数明细')
    }else if(end<from||start>=date)why.push('不在三年范围内')
    else if(start<from||end>=date)why.push('跨三年起点或申请日，请按实际工时拆分')
    if(+n>(hi-lo+1)*24)why.push('超过该段日历小时上限')
   }
   if(!problem&&(!/^\d+(?:\.\d{1,2})?$/.test(String(n))||!(+n>0)))why.push('缺实际总小时，不能用每周工时推算')
   if(j.practiceProof!=='yes'||j.detached&&!j.correctedBody)why.push('缺职责与时数证明或日期未绑定')
   if(j.negative||j.reference==='no')why.push('已排除或原文含否定职责，请核对')
   if(['CCEA','AOAC'].includes(a)&&(!['clinical','other'].includes(j.domain)||clinical&&j.domain!=='clinical'||a==='AOAC'&&j.domain!==scope))why.push('执业领域不符或待核')
   const areas=split(j.practiceDiv)
   if(a==='CMBA'&&(!areas.length||areas.some(k=>!multi.includes(k))))why.push('本段注册分区待核，请拆分其他领域')
   rows.push({i:i+1,...(part?{part}:{}),start,end,hours:+n||0,areas,domain:j.domain,why,overlap:[],annual:start>=recent,cross:start<recent&&end>=recent})
  }
 }
 const valid=rows.filter(r=>!r.why.length).sort((a,b)=>a.start.localeCompare(b.start))
 for(let i=0;i<valid.length;i++)for(let j=i+1;j<valid.length;j++){
  const r=valid[i],s=valid[j]
  if(s.start>r.end)break
  if(!r.overlap.includes(s.i))r.overlap.push(s.i)
  if(!s.overlap.includes(r.i))s.overlap.push(r.i)
 }
 if(medical)return medicalHours(p,result,window)
 const eligible=valid.filter(r=>!r.overlap.length)
 if(a==='CMBA')for(const k of multi)if(!eligible.some(r=>r.areas.includes(k)))issues.push('缺分区实践 · '+divisions[k])
 const check=(label,days,filter,need,held=false)=>{
  const count=sum(eligible,filter)
  checks.push({label,from:days,last,count,need,gap:Math.max(0,Math.round((need-count)*100)/100),held})
 }
 if(a==='CCEA'){
  check('临床',recent,r=>r.annual&&r.domain==='clinical',150)
  if(!clinical)check('非临床',recent,r=>r.annual&&r.domain==='other',150)
 }else if(a==='CMBA'||a==='PodBA')check('相应执业范围',recent,r=>r.annual,150,a==='CMBA'&&multi.some(k=>!eligible.some(r=>r.annual&&r.areas.includes(k))))
 check(a==='CCEA'&&!clinical?'临床及非临床':'相应执业范围',from,()=>true,450,a==='CCEA'&&read('absence')!=='no')
 return {...result,met:!issues.length&&checks.some(c=>!c.gap&&!c.held)}
}

export function practiceControls(a,d,o,j,periods,ongoing,{make,change,control}){
 make(d,'strong','注册近期实践 · 不要求从每周带薪时数折算')
 const edits=[]
 const item=(k,label,type,initial='')=>edits.push(control(d,label,type,o[k]??initial,v=>change(o,k,v)))
 item('actualPractice','本段有证明的实际执业总小时','number',practiceHours(o.body??j.body))
 if(hasPractice(a)){
  item('practiceLog','实际执业明细（选填，每行一个月、一天或连续日期及小时）','textarea',o.body===undefined?j.practiceLog??attachedLog(j.body):attachedLog(o.body))
  if(a==='MedBA')make(d,'small','医师请按日或同一周内的起止日填写。跨 10 月 1 日须拆分，跨单位同日请去重合并。')
  edits[1].placeholder=a==='MedBA'?'2025-10-01 8\n2025-10-06 至 2025-10-10 40':'2025-01 80\n2025-02-01 7.5\n2025-02-10 至 2025-02-20 60'
  make(d,'small','跨核算起点请拆开填写实际小时。明细替代本段总时数，两者都有时须相符。整月须完全处于任职期内。')
 }
 if(a==='CCEA'||a==='AOAC')item('domain','本段执业范围',{'':'待核',clinical:'临床或符合要求的临床督导',other:'非临床'})
 if(a==='CMBA')item('practiceDiv','本段实际执业分区',{'':'待核',...divisions,'acu+herbal':'针灸及中药执业','acu+dispense':'针灸及中药调剂','herbal+dispense':'中药执业及调剂','acu+herbal+dispense':'全部三项'})
 const proof=control(d,a==='ANZSNM'?'已核实本专业实际执业范围、日期与工时证明（限取得相应资格后，不含学生实习）':a==='CCEA'?'已核对本段人体脊医实践、日期、领域及工时证明':'已核实本专业实际执业范围、日期与工时证明',{'':'待核',yes:'已核实',no:'排除'},o.practiceProof,v=>change(o,'practiceProof',v))
 for(const el of [...edits,...Object.values(periods),ongoing].filter(Boolean))el.addEventListener(el.type==='number'?'input':'change',()=>{
  if(el===periods.body){
   if(hasPractice(a)&&logHeader.test(o.body))edits[1].value=o.practiceLog=attachedLog(o.body)
   o.correctedBody=true
   edits[0].value=o.actualPractice=practiceHours(o.body)
  }
  if(a==='ANZSNM'&&el===edits[0]&&periods.nmSplit)periods.nmSplit.value=o.nmSplit=''
  proof.value='';proof.syncMaterial?.();change(o,'practiceProof','')
 })
}
export function practiceView(parent,r,{make,section}){
 if(r.mode==='skip'){for(const j of r.suggestions)if(j.hours)make(parent,'p','第 '+j.i+' 段 · 找到 '+j.hours+' 小时，选择近期实践核对后可按日期检查。');return}
 const box=section(parent,'澳洲执业注册 · 近期实践（独立核对）',true)
 if(r.outside){make(box,'p','所选学生或非执业注册情形不适用。转为执业时请重新核对。');return}
 for(const note of r.notes||[])make(box,'p',note)
 make(box,'p',r.met?'已达到所选时数或日期条件，须核对原件及适用范围。':'现有记录尚不足以核实，请查缺项或执业恢复途径。此项不直接决定移民评估。')
 if(r.until)make(box,'p','所选途径周年参考日 · '+r.until)
 for(const c of r.checks)make(box,'p',c.from+' 至 '+c.last+' · '+c.label+' '+c.count+' / '+c.need+' 小时'+(c.gap?' · 差 '+c.gap+' 小时':'')+(c.held?c.reason?' · '+c.reason:(c.need===150?' · 近一年未覆盖全部注册分区，须另核':' · 须排除超过两年连续离岗'):''),c.gap||c.held?'warn':'')
 for(const message of r.issues)make(box,'p',message,'warn')
 if(r.all)make(box,'small','每一分科均须满足。仅计资格后实际执业小时，其他分科另核相应资格。同分科日期重叠暂扣，跨分科须核对小时未重复。')
 else if(r.checks.length)make(box,'small','按实际总时数核对，各途径择一。重叠记录暂扣，请按非重叠区间拆分或合并实际工时。')
 for(const row of r.rows){
  const notes=[...row.why]
  if(row.overlap.length)notes.push('与第 '+row.overlap.join('、')+' 段重叠，暂扣')
  else if(row.credit!=null)notes.push('周起始 '+row.week+' · 计入 '+row.credit+' 小时'+(row.excess?' · 超出周上限 '+row.excess+' 小时':'')+(row.start<r.checks.at(-1).from?' · 窗口前，仅占用当周额度':''))
  else if(!r.all&&!notes.length&&row.cross&&r.checks.length>1)notes.push('仅计入三年，跨一年起点需拆分')
  make(box,'p','第 '+row.i+' 段'+(row.part?' · 明细 '+row.part:'')+' · '+(row.start||'?')+' 至 '+(row.end||'?')+' · '+row.hours+' 小时 · '+(notes.join('、')||'已计入'),notes.length&&row.credit==null?'warn':'')
 }
}
export function examFields(a,{choose,yes,min,is,field,link,notes}){
 if(a==='OCANZ'){
  link('ocanz.org/wp-content/uploads/2026/12/COE-Examination-Guide-2026-2027-1.pdf')
  yes('form1','已备 Form 1 及现行澳洲注册证明',is('route','au'))
  choose('checkCoe','COE 证明依据',{official:'已有完整通过结果',steps:'按 2026–27 指南逐项核对'},is('route','other'))
  const active=p=>is('route','other')(p)&&is('checkCoe','steps')(p)
  choose('papers','笔试情况',{both:'同次通过 MCQ 与 SAQ',repeat:'首次仅过一卷，第二次仅补考另一卷并通过',pending:'需要重考两卷或未完成'},active)
  field('firstPass','首卷通过日',{date:true},p=>active(p)&&is('papers','repeat')(p))
  field('writtenPass','两卷均通过日',{date:true},active)
  min('culture','文化安全六单元及期末考核最低通过分数',80,'%',active,100,0.01)
  field('trained','文化安全训练通过日',{date:true},active)
  min('stations','技能站通过项目',12,'项',active,12,1)
  field('skillDate','技能站通过日',{date:true},active)
  min('patients','四次患者检查中通过次数',3,'次',active,4,1)
  field('clinicalDate','患者检查通过日',{date:true},active)
  choose('limit','临床考试期限依据',{normal:'正常考期',limited:'每年不足两次或场次额满，有记录'},active)
  min('session','第几个连续合资格场次通过',1,'场',p=>active(p)&&is('limit','limited')(p),6,1)
  notes.push('首次笔试须同次报考两卷。首考两卷都未通过、单卷补考未通过或超过三年，须重考两卷。另核眼科用药资格。')
 }

}
export function examChecks(a,get,issues,details){
 if(a!=='OCANZ'||get('route')!=='other'||get('checkCoe')!=='steps')return
 const valid=k=>dayIndex(get(k))!==null
 const order=['writtenPass','trained','skillDate','clinicalDate']
 if(get('papers')==='repeat')order.unshift('firstPass')
 for(let i=1;i<order.length;i++)if(valid(order[i-1])&&valid(order[i])&&get(order[i])<get(order[i-1]))issues.push('COE 日期顺序冲突 · 笔试、文化安全、技能站、患者检查须依次完成')
 for(const k of ['stations','patients',...(get('limit')==='limited'?['session']:[])])if(get(k)&&!Number.isInteger(+get(k)))issues.push('COE 考试项目和场次须填整数')
 const limit=(start,end,label)=>{
  if(!valid(start)||!valid(end))return
  const until=shifted(get(start),3)
  if(get(end)>until)issues.push(label+'超出三年，须重新核对重考要求')
  else if(get(end)===until)issues.push(label+'三周年边界另核')
  else details.push(label+'三周年参考日 · '+until)
 }
 if(get('papers')==='repeat')limit('firstPass','writtenPass','单卷补考')
 if(get('limit')==='normal')limit('writtenPass','clinicalDate','临床考试')
}


// Hours on the supplied record only. No inferred registration date,
// scope, proof or hours derived from a weekly roster.
export function practicePreview(entries,asOf){
 const rows=[]
 for(const [i,j] of entries.entries()){
  if(j.related!=='direct'||j.negative)continue
  const blocks=practiceBlocks(j)||[{start:j.startDay,end:j.endDay,hours:practiceHours(j.body)}]
  for(const {start,end,hours,problem} of blocks){
   const lo=dayIndex(start),hi=dayIndex(end)
   const issues=[]
   if(problem)issues.push(problem)
   if(j.invalid||j.ambiguousDay||j.detached||j.current||lo===null||hi===null||hi<lo||end.slice(0,7)>asOf)issues.push('核对实际起止日和截止日期')
   if(j.conflict||j.leaveRows?.length)issues.push('核对实际工时与休假扣除')
   if(!problem&&!(+hours>0&&+hours<=24*(hi-lo+1)))issues.push('请补充期间内实际总小时并核对上限')
   rows.push({job:i+1,start,end,hours,issues})
  }
 }
 const spans=rows.filter(r=>!r.issues.length).sort((a,b)=>a.start.localeCompare(b.start))
 let previous=null
 for(const r of spans){
  if(previous&&r.start<=previous.end){
   const issue='期间重叠，请按实际日期拆分工时'
   if(!previous.issues.includes(issue))previous.issues.push(issue)
   r.issues.push(issue)
  }
  if(!previous||r.end>previous.end)previous=r
 }
 const eligible=spans.filter(r=>!r.issues.length)
 return {rows,hours:eligible.length?eligible.reduce((n,r)=>n+Math.round(+r.hours*100),0)/100:null}
}
