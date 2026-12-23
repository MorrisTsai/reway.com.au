import {jrpDates,psaBoundary} from './job-ready.js'
import {programs} from './tra-programs.js'
import {knownUnit} from './trade-evidence.js'
import {dayIndex,evidenceDate} from './acs-days.js'
import {documentBreak} from './course-ledger.js'
import {standards} from './offshore.js'
import {osap} from './osap.js'

export const psaGuide='https://www.tradesrecognitionaustralia.gov.au/download/352/provisional-skills-assessment-program-guidelines/629/provisional-skills-assessment-applicant-guidelines/pdf'
export const psaPage='https://www.tradesrecognitionaustralia.gov.au/our-programs/provisional-skills-assessment-program'
export function programRef(x){
 const codes=[...new Set(Object.values(x.codes).filter(Boolean))]
 const hits=codes.filter(code=>Object.hasOwn(programs,code))
 if(hits.length!==1)return {codes,code:null}
 const code=hits[0]
 return {codes,code,...programs[code]}
}
import {qualifications} from './tra-reference.js'
const knownAwards=new Set(Object.values(qualifications).flatMap(rows=>rows.map(([k])=>k)))
export function programOptions(x){
 const {programs:listed=[],code}=programRef(x)
 const table=osap[x.codes['2013']||x.codes['2022']]
 const licensed=table==='*'
 const check=code?'':' · 代码待核'
 const offshore=table?'':' · 未列入指定表'
 const msa=licensed?' · 持牌工种不适用':!x.lists?.some(k=>['MLTSSL','STSOL'].includes(k))?' · 需另核职业清单':check
 const jrp=licensed?' · 持牌工种不适用':listed.includes('JRP')?'':' · 代码待核'
 return {psa:'PSA · 485 或 JRP 前置'+check,jrp:'Job Ready Program'+jrp,msa:'MSA'+msa,os1:'OSAP · Pathway 1'+offshore,os2:'OSAP · Pathway 2'+offshore}
}
export function psaNote(text){
 return !/^(?:MSA |JRP ·|OSAP ·|积分邀请时点|ROL 在|仅见 CSOL|TRA 将本职业列为持牌工种|按所持护照和提名代码|本快照的 OSAP|当前职业代码未列于 OSAP)/.test(text)
}
const active=p=>p.traPath==='psa'
const coreDate=(s,pattern)=>{
 const lines=s.split(/\r?\n/).filter(l=>pattern.test(l))
 const days=new Set(lines.map(l=>evidenceDate(l.replace(pattern,'').trim())))
 const value=days.size===1?[...days][0]:null
 return {value:value||null,review:lines.length>0&&!value}
}
const rplTerm=/\bRPL\b|recognition of prior learning|既往[学學][习習][认認]可|先前[学學][习習][认認]可/i
const ctTerm=/\bcredit transfers?\b|(?:^|[\s|,:])CT(?:\s*$|\s*[:=]|\s+(?:granted|from|based on)\b)|[学學]分[转轉]移|抵免[学學]分/i
const neutral=/^(?:no (?:RPL|credit transfers?|recognition of prior learning)(?: (?:granted|awarded|applied|used))?|(?:RPL|CT|credit transfers?|recognition of prior learning|(?:先前|既往)[学學][习習][认認]可|[学學]分[转轉]移)\s*(?:[:=]\s*|\s+)(?:none|nil|no|0|N\/A|not (?:granted|awarded|applied)|无|無|未申請|未申请))\.?$/i
function creditTrace(text){
 const flags={rpl:[],ct:[]},grants=[],units=new Map()
 for(const [i,line] of text.split(/\r?\n/).entries()){
  const value=line.trim()
  if(!value||value.split(/[;；|]/).every(s=>neutral.test(s.trim()))||/^(?:legend|key|grading key|result codes?|图例|圖例)\s*[:：]\s*(?:RPL\s*=\s*Recognition of prior learning|CT\s*=\s*Credit transfer)\.?$/i.test(value))continue
  const rpl=rplTerm.test(value),ct=ctTerm.test(value)
  if(rpl)flags.rpl.push(i+1)
  if(ct)flags.ct.push(i+1)
  const m=/^(?:unit(?: code)?\s*:?\s*)?([a-z]{2,10}\d{2,6}[a-z]?)[\s:|,;-]+(.+)$/i.exec(value)
  if(!m||!knownUnit(m[1].toUpperCase()))continue
  const unit=m[1].toUpperCase(),tail=m[2].trim()
  const granted=/^(?:RPL(?: granted| awarded)?|recognition of prior learning (?:granted|awarded)|(?:CT|credit transfer) (?:from|based on) RPL|(?:先前|既往)[学學][习習][认認]可已[获獲]批)$/i.test(tail)
  if(!units.has(unit))units.set(unit,new Set())
  units.get(unit).add(granted?'rpl':'other')
  if(granted)grants.push({unit,line:i+1,transfer:ct})
 }
 const confirmed=grants.filter(g=>units.get(g.unit).size===1)
 return {flags,confirmed}
}
// Never infer a current passport, CRICOS registration, or absence of RPL.
// Select a single document. Use only explicit award/commencement labels.
export function psaEvidence(study,expected){
 const docs=String(study||'').normalize('NFKC').split(documentBreak).map((text,i)=>({index:i+1,text:text.trim()})).filter(d=>d.text)
 const selected=expected?docs.filter(d=>new RegExp('\\b'+expected+'\\b','i').test(d.text)):docs
 if(selected.length!==1)return {multiple:docs.length>1,unmatched:!!expected&&docs.length>0&&!selected.length,inputs:{}}
 const {index,text}=selected[0]
 const codes=new Set([...text.toUpperCase().matchAll(/\b(?:[A-Z]{3}\d{5}|\d{5}VIC)\b/g)].map(m=>m[0]).filter(c=>knownAwards.has(c)))
 const unclear=codes.size>1||/\b(?:not awarded|cancelled|revoked|not completed|in progress|expected|withdrawn)\b|未授予|未完成|已撤销/i.test(text)
 const {value:start,...startRead}=coreDate(text,/^\s*(?:study commencement date|course start date|date of commencement|开学日期|開學日期|入学日期|入學日期)\s*[:：]\s*/i)
 const {value:award,...awardRead}=coreDate(text,/^\s*(?:date of award|award date|qualification issue date|certificate issue date|授予日期|发证日期|發證日期)\s*[:：]\s*/i)
 const {flags,confirmed}=creditTrace(text)
 const dateIssues=[]
 if(startRead.review)dateIssues.push('开学日期不明确或记录不一致')
 if(awardRead.review)dateIssues.push('授予日期不明确或记录不一致')
 if(start&&award&&start>award)dateIssues.push('文件中的开学日迟于授予日')
 const inputs={}
 if(!unclear&&(!start||!award||start<=award)){
  if(start)inputs.gate_TRA_psaStart=start
  if(award)inputs.gate_TRA_psaAward=award
 }
 return {index,flags,confirmed,dateIssues,unclear,start,award,multiple:docs.length>1,inputs}
}
export function provisionalFields(x,options,{choose,yes,field,notes,links}){
 const ref=programRef(x)
 if(ref.code){
  notes.push('TRA 项目索引 · '+ref.code+' '+ref.title+' · '+ref.programs.join('、')+'（2025 年 7 月政策附件一第 '+ref.page+' 页）。须再核当前专项指南及签证。'+(ref.codes.length>1?'另有代码 '+ref.codes.filter(k=>k!==ref.code).join('、')+'，不可直接沿用旧版结论。':''))
 }else notes.push('TRA 项目索引未列此代码 '+ref.codes.join('、')+'。需另核适用的项目及职业版本。')
 links.push(standards+'#page='+(ref.page||20),psaGuide+'#page=7',psaPage)
 notes.push('PSA 用于 485 职业教育毕业生类别或 JRP 前置核对。只核最相关的一项资格。结果信有效期三年，衔接 JRP 须为相同提名职业。护照、改名材料及 USI 只在 TRA 官方入口提交，本页无需证件号码。')
 if(!ref.code)yes('programVerified','已向 TRA 核实本职业代码及本次项目',p=>!!p.traPath)
 if(!options?.length)yes('alternateAward','已向 TRA 核实本次资格与工种的对应依据',p=>['psa','msa','jrp'].includes(p.traPath)||p.traPath==='os2'&&p.gate_TRA_osBasis==='vet')
 choose('psaGoal','PSA · 用途',{graduate:'485 · Post-Vocational Education Work',entry:'申请 JRP 前置核对'},active)
 for(const [k,label] of [['Start','澳洲开始学习日'],['Award','资格证书签发或授予日'],['Apply','申请日或模拟日']])field('psa'+k,'PSA · '+label,{date:true},active)
 for(const [k,label] of [['Passport','护照有效且已备身份页'],['Rto','在澳洲完成，由 CRICOS 注册的 RTO 发证'],['Match','已核实资格层级、课程与提名工种直接对应'],['Record','已备证书与完整成绩单，含各单元、成绩及在澳开学日'],['Pdf','正式递交文件为清晰原件扫描 PDF、未加密、总计小于 90 MB，通过官方入口直接提交']])yes('psa'+k,'PSA · '+label,active)
 choose('psaCredit','PSA · 本项资格的学习认可及转学分',{none:'无 RPL 或转学分',ct:'有转学分，已确认来源不含 RPL',rpl:'含 RPL 或基于 RPL 的转学分',pending:'来源待确认'},active)
 choose('psaLetter','PSA · 是否已有成功结果信',{no:'尚未取得',yes:'已取得，核对衔接 JRP 日期'},p=>active(p)&&p.gate_TRA_psaGoal==='entry')
 const timed=p=>active(p)&&p.gate_TRA_psaGoal==='entry'&&p.gate_TRA_psaLetter==='yes'
 field('psaOutcome','PSA · 成功结果信签发日',{date:true},timed)
 field('psaUse','PSA · 计划登记 JRP 日期',{date:true},timed)
 yes('psaSame','PSA · 已核实结果信与 JRP 的提名职业一致',timed)
 choose('psaName','PSA · 旧姓名或姓名不一致',{same:'一致',changed:'有变更或不同'},active)
 yes('psaNameProof','PSA · 已备姓名变更证明',p=>active(p)&&p.gate_TRA_psaName==='changed')
 yes('psaExtra','PSA · 已备适用的旧护照、转入前成绩单及完整澳洲学习 USI 报告',p=>active(p)&&(p.gate_TRA_psaName==='changed'||p.gate_TRA_psaCredit==='ct'))
}

export function provisionalChecks(x,p,get,issues,details,ref){
 const path=p.traPath
 const index=programRef(x)
 if(path&&index.code)details.push('TRA 政策附件一 · '+index.code+' · 第 '+index.page+' 页 · '+index.programs.join('、')+'。以适用的专项规则为准。')
 if(path&&!index.code&&get('programVerified')!=='yes')issues.push('附件一未匹配该提名代码，请先向 TRA 核实评估项目')
 if(!active(p))return
 const [start,award,apply]=['psaStart','psaAward','psaApply'].map(k=>dayIndex(get(k)))
 if(start!==null&&award!==null&&start>award)issues.push('PSA · 开始学习日晚于资格证书日期')
 if(award!==null&&apply!==null){
  if(award>=apply)issues.push('PSA · 资格证书日期须早于申请日，同日不符合该项要求')
  else details.push('PSA · 证书日期早于申请日 '+(apply-award)+' 天')
 }
 if(get('psaGoal')==='entry'&&ref.excluded)issues.push('此持牌职业不适用 JRP，PSA 不会解除该限制')
 if(get('psaGoal')==='entry'&&get('psaLetter')==='yes'){
  const outcome=dayIndex(get('psaOutcome'))
  if(outcome!==null&&apply!==null&&outcome<apply)issues.push('PSA · 结果信早于申请日')
  const dates=jrpDates({gate_TRA_psaDate:get('psaOutcome'),gate_TRA_jreDate:get('psaUse')})
  if(outcome!==null){
   details.push('PSA · 结果信三周年边界 '+psaBoundary(outcome)+'，须在有效期内登记 JRP')
  }
  issues.push(...dates.issues)
 }
 if(get('psaCredit')==='rpl')issues.push('PSA · 该资格含 RPL 或基于 RPL 的转学分，不符合本项目要求')
 const expected=ref.options?.[+get('course')-1]?.[0]
 const evidence=psaEvidence(p.study,expected)
 if(evidence.unmatched)details.push('PSA · 学历材料未找到所选资格 '+expected+'，请核对文件与证书代码')
 if(evidence.multiple)details.push('PSA · 只核最相关的一项资格，不合并不同成绩单')
 if(evidence.unclear||evidence.multiple&&!evidence.index)issues.push('PSA · 请明确核对哪一份完整、已授予的资格')
 if(evidence.index){
  const at='PSA · 学历材料 '+evidence.index
  for(const reason of evidence.dateIssues)issues.push(at+' · '+reason+'，请核对原件')
  for(const {unit,line,transfer} of evidence.confirmed){
   const msg=at+' 第 '+line+' 行 · '+unit+' 的结果列标记为'+(transfer?'基于 RPL 转入':' RPL')+'，若以这份资格申请则不符合 PSA 要求'
   if(get('psaCredit')==='rpl')details.push(msg)
   else issues.push(msg+'，请核对所选学分来源')
  }
  const remaining=evidence.flags.rpl.filter(n=>!evidence.confirmed.some(row=>row.line===n))
  if(remaining.length)issues.push(at+' 第 '+remaining.join('、')+' 行有 RPL 字样，须核实是否实际授予或转入，不能仅凭字样判定')
  const transfer=evidence.flags.ct.filter(n=>!evidence.confirmed.some(row=>row.line===n))
  if(transfer.length){
   const msg=at+' 第 '+transfer.join('、')+' 行有转学分线索'
   if(get('psaCredit')==='ct')details.push(msg)
   else issues.push(msg+'，请核实原始课程与 RPL 来源')
  }
  for(const [key,value,label] of [['psaStart',evidence.start,'在澳开学日'],['psaAward',evidence.award,'证书日期']]){
   if(value&&get(key)&&get(key)!==value)issues.push(at+' · '+label+' '+value+' 与所填日期不一致')
  }
 }
 details.push('PSA · 结果信有效期为出信日起三年。衔接 JRP 须在有效期内申请，沿用相同提名职业。另核签证条件。')
}

