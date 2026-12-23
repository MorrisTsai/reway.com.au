import {thresholds} from './acs-policy.js'
// Fractions are local, applicant-confirmed estimates from a subject outline.
// Both percentages use the whole subject, never a percentage of a percentage.
export function splitCredit(edit,credit){
 if(edit.split!=='yes')return null
 const valid=v=>/^\d{1,3}(?:\.\d{1,2})?$/.test(v)&&+v<=100
 const {itPct,jobPct}=edit
 if(!credit||!valid(itPct)||!valid(jobPct)||+jobPct>+itPct)return {error:'请核对学分和比例。两项均按整门课计算，职业相关 ICT 不可超过 ICT 总比例。'}
 if(edit.splitProof!=='yes')return {error:'请按大纲或正式课程说明确认拆分比例。'}
 return {computing:credit*itPct/100,specific:credit*jobPct/100,itPct:+itPct,jobPct:+jobPct}
}
export const displayPercent=(a,b)=>b>0?Math.floor(a*10000/b+1e-8)/100:null
export function selectedSummary(education,choice){
 const groups=education.summaries
 return groups.find(s=>String(s.program)===String(choice))||(!choice&&groups.length===1?groups[0]:null)
}
// Only a documented three-year equivalent may be used for a longer bachelor.
// A blank weight is unknown. Zero means this subject is outside that mapping.
export function equivalentBachelor(summary,rows){
 const result={total:0,computing:0,specific:0,missing:[],program:summary.program}
 for(const r of rows){
  if(String(r.program)!==String(summary.program)||r.status==='excluded')continue
  const raw=r.equivalent
  if(r.status!=='passed'||!r.credit||!/^\d{1,6}(?:\.\d{1,2})?$/.test(raw)||+raw>100000){
   result.missing.push(r.code||r.title);continue
  }
  const n=+raw
  if(!n)continue
  if(r.split?.error||!r.split&&(r.ict==='unknown'||r.ict==='likely'&&!['direct','no'].includes(r.related))){
   result.missing.push(r.code||r.title);continue
  }
  result.total+=n
  result.computing+=r.split?n*r.split.itPct/100:r.ict==='likely'?n:0
  result.specific+=r.split?n*r.split.jobPct/100:r.ict==='likely'&&r.related==='direct'?n:0
 }
 const bad=summary.awardHold||summary.conflicts||summary.unresolved||summary.review?.issues.length||result.missing.length||!result.total
 return {...result,provisional:!!bad,bounds:!bad}
}
export function exactAcs(p,ledger,issues,details){
 const s=p.gate_ACS_study==='bLong'?ledger?.acsSummary?.equivalent:ledger?.acsSummary
 if(!s||s.provisional||!s.bounds||p.gate_ACS_research==='thesis'||!['general','post'].includes(p.acsPath))return {}
 const result={}
 const k=p.gate_ACS_study
 if(!['b3','bLong','d1','d2','dLoad','pg','auPg','au12','accredited'].includes(k))return result
 if(['pg','auPg','au12'].includes(k)&&(p.aus==='yes'||p.acsPath==='post'||k!=='pg')&&p.gate_ACS_units&&+p.gate_ACS_units!==s.units)issues.push('研究生科目数与所选学历组不同 · 已识别 '+s.units+' 门，另核学分转换、豁免和缺页')
 for(const [key,label,n,d] of [['ratio','ICT 占比',s.computing,s.total],['related','ICT 中与职业密切相关的比例',s.specific,s.computing]]){
  if(key==='ratio'&&k==='accredited')continue
  const entered=p['gate_ACS_'+key]
  if(entered==null||entered===''||!d)continue
  const value=displayPercent(n,d)
  if(+entered!==value)issues.push(label+'与第 '+s.program+' 组学分试算不同 · 表单 '+entered+'%，试算 '+value+'%，请核对课程大纲')
  else{
   result[key]=n*100/d
   details.push(label+' · 第 '+s.program+' 组 '+Number(n.toFixed(8))+' / '+Number(d.toFixed(8))+' 学分，按原始学分核对门槛')
  }
 }
 return result
}
export function splitControl(d,o,{make,control,change}){
 const mode=control(d,'混合课程 · 依大纲按比例拆分',{'':'整门课分类',yes:'按整门课百分比拆分'},o.split,v=>{panel.hidden=v!=='yes';change(o,'split',v)})
 const panel=make(d,'div')
 panel.hidden=mode.value!=='yes'
 make(panel,'small','例如 10 学分课中 6 学分为 ICT，其中 4 学分直接相关，请填 60 和 40。拆分取代上方整门课分类。')
 for(const [key,label] of [['itPct','ICT 占整门课（%）'],['jobPct','与提名职业密切相关的 ICT 占整门课（%）']]){
  const f=control(panel,label,'number',o[key],v=>change(o,key,v))
  f.max='100';f.step='0.01'
 }
 const proof=control(panel,'已核对课程大纲中的比例依据',{'':'待核',yes:'已核实'},o.splitProof,v=>change(o,'splitProof',v))
 for(const el of d.querySelectorAll('input,select')){
  if(el===proof)continue
  el.addEventListener(el.type==='number'?'input':'change',()=>{proof.value='';change(o,'splitProof','')})
 }
}

export function acsCourseCheck(p,ledger){
 const issues=[],details=[],get=k=>p['gate_ACS_'+k]
 if(!['post','general'].includes(p.acsPath))return {issues,details}
 if(ledger?.education?.selected===''){
  issues.push('存在多组学历，请选择本次评估采用的学历，再核对课程和毕业时间')
  return {issues,details}
 }
 const creditIssues=ledger?.acsSummary?.review?.issues||ledger?.dataStudy?.creditIssues
 if(creditIssues?.length){
  issues.push(...creditIssues.map(v=>'学历学分待核 · '+v))
  return {issues,details}
 }
 const study=get('study')
 if(study==='bLong'){
  const basis=ledger?.acsSummary?.equivalent,total=+get('equivalentTotal')
  if(get('research')==='thesis')issues.push('论文为主的学位须单独审查')
  if(get('equivalentProof')!=='yes')issues.push('请先核实三年等值课程范围与学分换算依据')
  if(!(total>0&&total<=100000&&Math.abs(total*100-Math.round(total*100))<1e-7))issues.push('请填写三年等值总学分')
  if(basis?.provisional||ledger?.acsSummary&&!basis)issues.push('请逐科核对三年等值学分、成绩和 ICT 分类')
  else if(basis&&Math.abs(total-basis.total)>1e-8)issues.push('三年等值逐科合计与所填总学分不同')
  if(issues.length)return {issues,details}
  details.push('超过三年学士 · 按本人核实的 AQF 7 三年等值范围试算，总学分 '+total+'，最终由 ACS 认定')
  if(!basis&&['ratio','related'].some(k=>get(k)==null||get(k)===''||!(+get(k)>=0&&+get(k)<=100)))issues.push('请核对三年等值范围内的两项比例')
 }
 const twelve=['pg','auPg'].includes(study)&&+get('units')===12&&(p.aus==='yes'||p.acsPath==='post'||study==='auPg')
 let loadCut
 if(study==='dLoad'&&get('research')!=='thesis'){
  const total=+get('awardCredits'),year=+get('yearCredits'),s=ledger?.acsSummary
  const valid=n=>n>0&&n<=100000&&Math.abs(n*100-Math.round(n*100))<1e-7
  if(!valid(total)||!valid(year))issues.push('请核对资格总学分和全年学分，须为正数且最多两位小数')
  else if(year>total)issues.push('资格总学分不足一个全日制学年')
  else if(s?.bounds&&!s.provisional&&Math.abs(total-s.total)>1e-8)issues.push('资格总学分与所选成绩单不符，请核对缺页、豁免或换算')
  else if(s?.provisional||s?.unresolved)issues.push('所选成绩单学分待核，暂不推算全年 ICT 学分')
  else if(get('loadProof')!=='yes')issues.push('待本人核实全年学分和学分单位')
  else if(get('ratio')==null||get('ratio')===''||!(+get('ratio')>=0&&+get('ratio')<=100))issues.push('请核对 ICT 学分占比')
  else loadCut=100*year/total
 }
 const cut=get('research')==='thesis'?null:study==='bLong'?thresholds.b3:twelve?67:loadCut??thresholds[study]
 const exact=exactAcs(p,ledger,issues,details)
 if(study==='bLong'&&ledger?.acsSummary?.equivalent){
  const s=ledger.acsSummary.equivalent
  if(!s.computing)issues.push('三年等值范围无已核 ICT 学分')
  exact.ratio=s.computing*100/s.total
  exact.related=s.computing?s.specific*100/s.computing:0
 }
 const ratio=exact.ratio??get('ratio'),related=exact.related??get('related')
 if(cut&&ratio!=null&&ratio!==''){
  const diploma=study==='d1'||study==='d2'||study==='dLoad'
  let major=+ratio+1e-9>=cut
  if(loadCut){
   if(ledger?.acsSummary?.bounds&&exact.ratio==null)return {issues,details}
   const amount=exact.ratio!=null?ledger.acsSummary.computing:+ratio*get('awardCredits')/100
   const gap=get('yearCredits')-amount
   major=gap<=1e-9
   const fmt=n=>Number(n.toFixed(8))
   details.push('ICT 学分 · '+fmt(amount)+' / 全年 '+get('yearCredits')+' 学分'+(gap>1e-9?' · 尚差 '+fmt(gap)+' 学分':' · 达到一个学年'))
  }
  const band=major?'major':!diploma&&+ratio*3+1e-9>=2*cut?'minor':'below'
  details.push('ICT 课程比例初筛 · '+({major:'主修',minor:'辅修',below:'低于此项参考线'})[band])
  if((diploma?'Diploma':'Bachelor')!==p.degree)issues.push('学历层级与 ICT 学制不符')
  if(band==='below'||band!==p.ict)issues.push('课程比例与所报主辅修不符，需按课程大纲复核')
 }
 if((cut||['accredited','auPg'].includes(study)&&get('research')!=='thesis')&&related!=null&&related!==''&&+related+1e-9<65&&p.field==='related')issues.push('相关 ICT 内容占比不足 65%，不能按密切相关直接推算')
 if(study==='short')issues.push('不足一年文凭不能据此套用 IT 主修工作年限')
 if(get('research')!=='thesis'&&ledger?.acsSummary?.unresolved&&ledger.education?.rows.some(row=>row.program===ledger.acsSummary.program&&row.status!=='excluded'&&row.split?.error))issues.push('混合课程比例未核实，请先完成逐科确认')
 return {issues,details}
}
