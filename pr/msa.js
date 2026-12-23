import {dayIndex} from './acs-days.js'
import {osap} from './osap.js'
// TRA MSA Program Guidelines, pp. 9–10. Only category counts are needed.
// A document mention is a cue, never proof of verification.
export const msaGuide='https://www.tradesrecognitionaustralia.gov.au/download/169/migration-skills-assessment-program-guidelines/519/migration-skills-assessment-applicant-guidelines/pdf'
const wages={slips:'工资单（列明雇主与员工，三张计一类）',super:'养老金记录（双方姓名）',bank:'银行工资入账（双方姓名及收入）'}
const business={bank:'经营收支流水',accountant:'注册或认证会计师声明（适用时）'}
const sources={
 auEmployee:{tax:'Income Statement 或 Notice of Assessment',...wages},
 offEmployee:{tax:'政府税务记录',government:'政府签发的雇主及任期证明',...wages},
 auSelf:{abn:'ABN 证明',financial:'财务报表',invoice:'客户或供应商发票',...business,bas:'BAS',tax:'含 Business Schedule 的报税表',assessment:'Notice of Assessment'},
 offSelf:{registration:'企业登记',licence:'行业或经营许可',annual:'年度经营申报',invoice:'客户及供应商两类发票齐备',...business,tax:'注明企业名称的税务文件'}
}
const cues={
 tax:/\b(?:income statements?|tax (?:records?|documents?|returns?)|payment summar(?:y|ies)|group certificates?)\b|税务记录|報稅表|报税表/i,
 assessment:/notice of assessment/i,government:/work permit|social insurance|工作许可|社会保险/i,
 slips:/\bpay\s*slips?\b|工资单|薪資單/i,super:/superannuation|养老金/i,
 bank:/bank statements?|银行流水|銀行流水/i,accountant:/accountant|会计师|會計師/i,abn:/\babn\b/i,financial:/financial statements?|财务报表|財務報表/i,
 invoice:/invoices?|发票|發票/i,bas:/\bBAS\b/,registration:/business registration|企业登记/i,licence:/business licen[sc]e|trade licen[sc]e|营业执照/i,annual:/annual business returns?|年度经营申报/i
}
export function msaType(j){
 if(!['au','off'].includes(j.region)||!['self','employee'].includes(j.msaType))return ''
 return j.region+(j.msaType==='self'?'Self':'Employee')
}
export function msaSources(type){return sources[type]||{}}
export function msaKeys(type,m,end){
 if(!type||!Number.isInteger(m)||!Number.isInteger(end)||m>end||m<1900*12||end>=2100*12)return []
 if(type!=='offSelf')return ['period']
 return Array.from({length:Math.floor(end/12)-Math.floor(m/12)+1},(_,i)=>String(Math.floor(m/12)+i))
}
export function msaCues(text,type){
 const seen=[]
 for(const line of (text||'').normalize('NFKC').split(/[·;；\n]/)){
  if(/\b(?:not|no|missing|none|without|pending|required|unavailable)\b|缺|无|未|無/i.test(line))continue
  for(const [key,title] of Object.entries(msaSources(type))){
   if(cues[key].test(line)||key==='tax'&&type==='auEmployee'&&cues.assessment.test(line))seen.push(title)
  }
 }
 return [...new Set(seen)]
}
export function msaJob(j,m,end){
 const type=msaType(j),issues=[],need=j.msaType==='self'?3:2
 const basis=Number(j.base||(j.region==='au'?38:0))
 if(!type)issues.push('请指定受雇或自雇及工作地区')
 if(!Number.isFinite(basis)||basis<=0||basis>168)issues.push('请核实本段当地全职基准')
 if(j.msaSource!=='yes')issues.push(j.msaType==='self'?'自雇业务联系方式与工作内容待核':'每段须核实雇主或主管填写的 Employer Template')
 if(j.msaPay!=='yes')issues.push(j.msaPay==='cash'?'仅现金支付，无法按 MSA 核实':'本段收入及原件可核实性待确认')
 const rows=msaKeys(type,m,end).map(key=>{
  const docs=j.msaDocs?.[type]?.[key]||{}
  const names=Object.keys(msaSources(type)).filter(k=>k==='slips'?Number.isInteger(+docs[k])&&+docs[k]>=3:docs[k]===true)
  return {key,names,count:names.length,need,eligible:names.length>=need}
 })
 const baseReady=!issues.length
 const missing=rows.filter(row=>!row.eligible)
 if(missing.length)issues.push('薪酬证据类别不足 · '+missing.map(r=>(r.key==='period'?'本段':r.key+' 年')+' '+r.count+'/'+need).join('、'))
 return {type,basis,rows,issues,baseReady,usable:baseReady&&rows.some(r=>r.eligible),ready:!!rows.length&&!issues.length}
}
// The recent-work denominator is 38 hours even when the local total uses a different standard.
export function msaTotals(entries,last,submission,label,asMonth){
 const until=submission?asMonth(submission.slice(0,7)):last+1
 const first=until-36+(submission&&submission.slice(-2)!=='01'?1:0)
 const months=new Map(),counts={},gaps=[]
 for(const [i,j] of entries.entries()){
  if(!j.verified||!j.msa?.usable)continue
  const key=j.msa.type.endsWith('Employee')?'employee':j.msa.type
  counts[key]=Math.min(counts[key]??Infinity,...j.msa.rows.filter(r=>r.eligible).map(r=>r.count))
  const start=asMonth(j.start),stop=Math.min(last,j.current?last:asMonth(j.end))
  for(let m=start;m<=stop;m++){
   if(!msaMonth(j.msa,m)||j.tradeBreaks?.blocks.some(b=>b.from.slice(0,7)<=label(m)&&b.to.slice(0,7)>=label(m)))continue
   const row=months.get(m)||{month:label(m),total:0,recent:0,job:0,recentJob:0,overlap:false}
   if(row.job)row.overlap=true
   const total=Math.min(1,+j.hours/j.msa.basis),recent=m>=first&&m<until?Math.min(1,+j.hours/38):0
   if(total>row.total){row.total=total;row.job=i+1}
   if(recent>row.recent){row.recent=recent;row.recentJob=i+1}
   months.set(m,row)
  }
 }
 const timeline=[...months].sort(([a],[b])=>a-b).map(([,v])=>v)
 const sum=k=>Math.floor(timeline.reduce((n,v)=>n+v[k],0)+1e-8)
 const total=sum('total'),currency=sum('recent')
 if(total<36)gaps.push('累计尚差 '+(36-total)+' 个月')
 if(currency<12)gaps.push('近三年尚差 '+(12-currency)+' 个月')
 return {timeline,counts,total,currency,gaps,first:label(first),last:label(Math.min(last,until-1)),overlap:timeline.some(v=>v.overlap)}
}
export function msaInputs(r){
 const {msa,entries}=r,fields={}
 if(!msa||!(msa.daily?msa.daily.total.days:msa.timeline.length)||msa.route?.blocked)return fields
 fields.fte=msa.total;fields.currency=msa.currency
 for(const [key,count] of Object.entries(msa.counts)){
  fields['gate_TRA_'+key]='yes'
  fields['gate_TRA_'+key+'Docs']=count
 }
 if(entries.every(j=>(j.tradeRange?j.tradeReady:j.verified)&&j.msa.ready||j.reference==='no')){
  fields.gate_TRA_template='yes'
  fields.gate_TRA_pay='yes'
  for(const k of ['employee','auSelf','offSelf'])if(!(k in msa.counts))fields['gate_TRA_'+k]='no'
 }
 return fields
}

export function msaMonth(msa,m){return msa.rows.some(r=>r.eligible&&(r.key==='period'||+r.key===Math.floor(m/12)))}

export function msaRoute(x,p){
 const visa=p.gate_TRA_visa,passport=p.gate_TRA_passport
 const table=osap[x.codes['2013']||x.codes['2022']]
 const issues=[]
 if(visa==='v482'||visa==='v485')issues.push(visa.slice(1)+' 不适用 MSA，另查对应项目')
 if(table==='*')issues.push('该持牌工种不适用 MSA，请核对 OSAP 或签证指定项目')
 else if(table&&visa==='ordinary'&&table.includes(passport))issues.push('职业及护照组合指定 OSAP，不能直接按 MSA 申报')
 if(p.gate_TRA_submission&&dayIndex(p.gate_TRA_submission)===null)issues.push('MSA 递交日期无效，暂不带入')
 const blocked=issues.length>0
 if(!blocked){
  if(!x.lists?.some(k=>['MLTSSL','STSOL'].includes(k))&&p.gate_TRA_listReview!=='yes')issues.push(x.lists?.includes('ROL')?'ROL 见通用标准，未列于 MSA 专项指南的清单范围，需 TRA 确认':'仅见 CSOL，需 TRA 确认职业版本、签证及项目')
  if(visa!=='ordinary'||table&&!['other',...table].includes(passport))issues.push('请先确认签证类别及适用的护照条件')
 }
 return {issues,blocked}
}
