import {priorScenario,vetDayPlan} from './vet-service.js'
import {dayIndex,evidenceDate} from './acs-days.js'
import {academicFields,academicIssues} from './vet-academic.js'
// Retain original pathway numbers and source hashes. Resolve specific exceptions before evaluating.
const degrees=['Certificate II','Certificate III','Certificate IV','Diploma','Bachelor']
const labels={related:'高度相关',other:'非高度相关',either:'不限专业相关性'}
const tesol='teacher-of-english-to-speakers-of-other-languages'
const counselling=['careers-counsellor','counsellors-nec','drug-and-alcohol-counsellor','family-and-marriage-counsellor','psychotherapist','student-counsellor']
const subjects={psychology:'心理学或心理科学',psychiatry:'精神医学',social:'社会工作',mental:'心理健康或精神健康护理',education:'特殊教育',behaviour:'行为科学',crime:'犯罪学'}
const relevant={counselling:'咨询',therapy:'心理治疗'}
const present=v=>v!==undefined&&v!==null&&String(v).trim()!==''
const whole=v=>present(v)&&Number.isSafeInteger(+v)&&+v>=0
const useDate=v=>/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().startsWith(v)
export const employmentGuide='https://www.vetassess.com.au/skills-assessment-for-migration/skills-assessment-for-professional-occupations/application-process-for-a-professional-or-general-skills-application'
export function vetFields(page,fields,notes){
 // Evaluated for the matching branch only. Other paths must not inherit these gaps.
 const add=(key,label,props={},when)=>fields.push({key:'vet_'+key,label,...props,when,branchOnly:true})
 const choose=(k,l,values)=>add(k,l,{values:{...values,other:'其他或不确定'}})
 const slug=page.slug
 academicFields(slug,fields)
 if(counselling.includes(slug)){
  choose('major','分支 2 · 本科或以上相关领域',subjects)
  choose('grad','分支 2 · 额外资格的学科',relevant)
  choose('award','分支 2 · 额外资格的评估层级',{gd:'AQF Graduate Diploma'})
  notes.push('分支 2 限指定相关本科领域及 Graduate Diploma 层级，工作从完成本科或以上资格后核对。不可用 Graduate Certificate 或硕士直接替代该额外资格。')
 }
 if(['dental-therapist','dental-hygienist'].includes(slug)){
  choose('origin','分支 2 · 境外学历来源',{uk:'英国',ie:'爱尔兰共和国',nz:'新西兰',overseas:'其他境外地区'})
  add('dental','分支 2 · 已核对 Dental Board of Australia 认可清单与该资格')
  add('equivalence','分支 2 · 已取得适当 AQF 等值及个案认可依据')
  notes.push('英国、爱尔兰共和国及新西兰部分 Diploma 可能获个案认可，地区本身无法证明资格。')
 }
 if(slug==='diver'){
  add('card','分支 5 · ADAS Diver Card 有效期起日',{date:true})
  add('expires','分支 5 · ADAS Diver Card 截止日',{date:true})
  add('asAt','分支 5 · 未填预计递交日时的 ADAS 核对日',{date:true},p=>!p.vet_submission)
 }
 if(slug===tesol){
  choose('tesol','分支 2 · 额外 TESOL 资格',{aqf:'相关 AQF Certificate IV 或以上',celta:'CELTA',case:'其他课程，个案审查'})
  add('methods','分支 2 · 已核实课程包含 TESOL 教学法')
  for(const [k,l,n] of [['contact','接触课时或在线等值时数',100],['practice','受督导的 TESOL 教学实践时数',6]])add(k,'分支 2 · '+l,{min:n,unit:'小时',max:100000,step:0.5},p=>p.vet_tesol==='case')
 }
}
export function vetSpec(page,r){
 if(!r.manual)return {...r,kind:r.pre?'ordered':'post',need:r.years*12}
 if(page.slug==='diver'||page.slug==='apiaristbeekeeper')return {...r,kind:'recent',need:24}
 if(counselling.includes(page.slug)||['dental-therapist','dental-hygienist'].includes(page.slug))return {...r,kind:'post',need:12}
 throw Error('Unknown VETASSESS pathway '+page.slug)
}
function special(page,r,p,issues){
 const s=page.slug
 if(r.manual&&p.specialAward!=='yes')issues.push('特殊资格尚未核对')
 if(s==='apiaristbeekeeper'&&r.manual&&(p.degree!=='Certificate III'||p.field!=='related'))issues.push('请核对高度相关 Certificate III')
 if(counselling.includes(s)&&r.manual){
  if(p.degree!=='Bachelor'||p.field!=='other'||!Object.hasOwn(subjects,p.vet_major))issues.push('请核对非高度相关但属指定领域的本科或以上资格')
  if(!Object.hasOwn(relevant,p.vet_grad)||p.vet_award!=='gd')issues.push('仅接受指定咨询或心理治疗 Graduate Diploma 额外资格')
 }
 if(s.startsWith('dental-')&&r.manual){
  if(p.field!=='related'||!['uk','ie','nz','overseas'].includes(p.vet_origin))issues.push('待核境外资格及高度相关性')
  if(p.vet_dental!=='yes'||p.vet_equivalence!=='yes')issues.push('需牙科委员会认可及 AQF 等值个案依据')
 }
 if(s==='diver'&&r.manual){
  const {vet_card:start,vet_expires:end}=p
  const d=p.vet_submission||p.vet_asAt
  const card=adasEvidence(p.other)
  if(card.blocked)issues.push('ADAS 材料含失效或暂停提示，请核实当前状态')
  if(card.from&&(start&&card.from!==start||end&&card.to!==end))issues.push('ADAS 有效期与材料不一致')
  if(![start,end,d].every(useDate))issues.push('请补全有效的 ADAS 卡及核对日期')
  else if(start>end||d<start||d>end)issues.push('核对日不在 ADAS 卡有效期内')
  else if(d===end)issues.push('到期当日需核实 ADAS 卡有效时点')
 }
 if(s===tesol&&r.id===2){
  if(p.vet_methods!=='yes')issues.push('请核对 TESOL 教学法')
  if(p.vet_tesol==='case'){
   if(!(Number(p.vet_contact)>=100))issues.push('其他 TESOL 课程须核实至少 100 接触课时或等值时数')
   if(!(Number(p.vet_practice)>=6))issues.push('其他 TESOL 课程须核实至少 6 小时督导实践')
   issues.push('其他 TESOL 课程须个案审查')
  }else if(!['celta','aqf'].includes(p.vet_tesol))issues.push('请核对 CELTA 或适用的 TESOL 资格')
 }
}
export function vetChecks(page,p){
 return page.paths.map(raw=>{
  const r=vetSpec(page,raw),issues=[]
  if(p.vet_submission&&(!useDate(p.vet_submission)||p.vet_submission<'1900-02-01'||p.vet_submission>'2099-12-31'))issues.push('预计递交日无效')
  const isTesol=page.slug===tesol&&r.id===2
  if(!r.manual){
   if(!p.degree)issues.push('确认学历等同等级')
   else if(r.degree==='Certificate III'?p.degree!==r.degree:degrees.indexOf(p.degree)<degrees.indexOf(r.degree))issues.push('学历等级与该分支不符')
   if(r.field!=='either'&&r.field!==p.field)issues.push(p.field?'专业相关性与此分支不同':'核对专业相关性')
   if(r.extra&&(!isTesol||!['celta','case'].includes(p.vet_tesol))&&degrees.indexOf(p.extra)<degrees.indexOf(r.extra))issues.push('核对额外相关学历')
  }
  special(page,r,p,issues)
  issues.push(...academicIssues(page.slug,p))
  const check=(key,n,label,cap)=>{
   const val=p[key]
   if(!whole(val)||+val>cap)issues.push('待核 '+label+'（0–'+cap+' 个完整月）')
   else if(+val<n)issues.push(label+'尚差 '+(n-val)+' 个月')
  }
  if(r.pre){
   check('total',r.need,'累计工作',960)
   check('ten',r.need,'近十年资格工作',120)
   if(whole(p.ten)&&whole(p.total)&&+p.ten>+p.total)issues.push('近十年不能超过累计月数')
   if(whole(p.recent)&&whole(p.ten)&&+p.recent>+p.ten)issues.push('近五年不能超过近十年月数')
   check('recent',12,'近五年高度相关工作',60)
   if(whole(p.total)&&whole(p.recent)&&+p.recent>+p.total)issues.push('近五年不能超过累计月数')
   if(p.preOrder!=='yes')issues.push('资历前分支的先后顺序及不重叠性待核实')
  }else if(r.kind==='recent')check('recent',r.need,'近五年相关工作',60)
  else check('work',r.need,'近五年取得学历后工作',60)
  const duration=r.pre?'近十年内先累计 '+(r.need-12)+' 个月，再有近五年内 12 个月高度相关工作，不重复计月':'取得学历后近五年内 '+r.need+' 个月'
  const extra=isTesol?'，另核 TESOL Certificate IV 或以上、CELTA 或其他个案资格':r.extra?'，另需相关 '+r.extra+' 或以上':''
  return {title:'Pathway '+r.id,requirement:r.manual||'AQF '+r.degree+(r.degree==='Certificate III'?'':' 或以上')+' · '+labels[r.field]+extra+' · '+duration,issues}
 })
}

function spans(months,label){
 const groups=[]
 for(const m of months){
  const prev=groups.at(-1)
  if(prev&&prev.end===m-1)prev.end=m
  else groups.push({start:m,end:m})
 }
 return groups.map(g=>label(g.start)+(g.start===g.end?'':' 至 '+label(g.end))).join('、')
}
// Month keys are unique and sorted. Consume the earliest qualifying months
// first so none can also be used to satisfy the subsequent recent year.
export function adasEvidence(text){
 const cards=new Map()
 let unclear=false
 for(const line of String(text||'').split(/\r?\n| · /)){
  if(!/\bADAS\b/i.test(line))continue
  if(/suspend|revok|cancel|expired|invalid|暂停|暫停|吊銷|吊销|撤销|撤銷|失效|过期|過期/i.test(line))return {blocked:true}
  const match=line.match(/\bADAS\s+(?:Diver\s+Card|潜水员卡|潛水員卡)[\s:：,]*(?:valid from|有效期自|有效期起日)\s*[:：]?\s*(.{1,32}?)[,，;；\s]*(?:valid until|expires(?: on)?|有效期至|截止日)\s*[:：]?\s*(.+)$/i)
  if(!match){
   if(/valid from|有效期自|有效期起日|expires|valid until|有效期至|截止日/i.test(line))unclear=true
   continue
  }
  const [from,to]=match.slice(1).map(s=>evidenceDate(s.trim()))
  if(from&&to&&from<to)cards.set(from+to,{from,to})
  else unclear=true
 }
 return unclear||cards.size>1?{unclear:true}:cards.values().next().value||{}
}
// Check only the nominated award and any explicitly linked completion
// document. A separate supplementary diploma is not the primary degree.
export function vetDegreeIssue(parsed,p){
 if(p.degree!=='Bachelor')return ''
 const ranges=parsed.edu.ranges
 const ids=Object.keys(ranges)
 const selected=parsed.selected?[parsed.selected,parsed.linked?.id]:ids
 const matches=selected.some(id=>/^(?:(?:post[ -]?)?graduate diploma\b|(?:grad\.?\s*dip|pg\s*dip)\b|[\p{Script=Han}]{0,25}研究生文[凭憑])/iu.test(ranges[id]?.title?.normalize('NFKC')||''))
 if(!matches)return ''
 if(ids.length>1&&!parsed.selected)return '有多组学历且含 Graduate Diploma，请先选择用于核对本科门槛的学位。'
 return '所选学历标为 Graduate Diploma，单独或搭配低于本科的学历均不能代替本科。请另选本科或更高学位，境外文凭须核对实际等值。'
}
export function vetExtraPath(page,path){
 return !!path.extra||!!path.manual&&counselling.includes(page.slug)
}
// A supplementary award may reduce the required duration. It is never
// substituted for the primary qualification's completion date.
export function vetSupplement(x,p,parsed,id,closed){
 const page=x.pages.find(pg=>pg.paths.some(path=>vetExtraPath(pg,path)))
 if(!id||!page)return null
 const issues=[],key=String(id),range=Object.hasOwn(parsed.edu.ranges,key)?parsed.edu.ranges[key]:null
 const dates=range?parsed.programDates[key]:null
 const title=(range?.title||'').normalize('NFKC')
 const date=dates?.exact||dates?.completion||''
 if(!range||!parsed.selected)issues.push('请分别选择主学历与额外学历')
 else if(key===parsed.selected||key===String(parsed.linked?.id))issues.push('主学历及其完成证明不可同时用作额外学历')
 else if(title&&date&&title.toLowerCase()===parsed.edu.ranges[parsed.selected]?.title?.normalize('NFKC').toLowerCase()&&date===(parsed.exact||parsed.completion))issues.push('两组学历同名且完成日期一致，请核实是否重复提交')
 if(dates?.awardHold)issues.push('额外学历有未完成、未授予或撤销记录')
 else if(dates?.conflict||!date)issues.push('额外学历完成时间不明或有冲突')
 else if(p.vet_submission&&useDate(p.vet_submission)){
  if(date.length===7&&date===p.vet_submission.slice(0,7))issues.push('额外学历与递交同月，需核对完成日')
  else if(date>p.vet_submission)issues.push('额外学历晚于递交日')
 }else if(date.slice(0,7)>closed)issues.push('额外学历晚于核算截止月，请核对递交日')
 const path=page.paths.find(r=>vetExtraPath(page,r))
 const gd=/^(?:(?:post[ -]?)?graduate diploma\b|(?:grad\.?\s*dip|pg\s*dip)\b|[\p{Script=Han}]{0,25}研究生文[凭憑])/iu.test(title)
 const iv=/\bCertificate (?:IV|4)\b/i.test(title)
 const lower=/\bCertificate (?:I{1,3}|[123])\b/i.test(title)
 const diploma=gd||/^(?:(?:advanced )?diploma|associate degree)\b/i.test(title)
 const counsel=counselling.includes(page.slug)
 const alternative=page.slug===tesol&&['case','celta'].includes(p.vet_tesol)
 const inputs={}
 if(counsel){
  if(gd)inputs.vet_award='gd'
  else if(/^(?:master|doctor|bachelor|graduate certificate|(?:advanced )?diploma|certificate|associate degree)\b/i.test(title))issues.push('额外学历名称与限定的 Graduate Diploma 层级不符')
  const negated=/\b(?:not|no|minor|excluding|without|planned|pending|example)\b|不含|不包括|非主修|辅修|輔修/iu.test(title)
  const therapy=/\bpsychotherapy\b|心理治[疗療]/iu.test(title)
  const counsellingName=/\bcounsell?ing\b|[諮咨][询詢]/iu.test(title)
  const area=negated||therapy===counsellingName?'':therapy?'therapy':'counselling'
  if(area&&p.vet_grad&&p.vet_grad!==area)issues.push('额外学历专业与申报的咨询或心理治疗方向不一致')
  if(area)inputs.vet_grad=area
 }else if(!alternative){
  if(lower||iv&&path.extra==='Diploma')issues.push('额外学历名称低于本分支要求的 '+path.extra)
  if(iv&&p.extra==='Diploma')issues.push('额外学历为 Certificate IV，申报层级较高')
  if(iv||diploma)inputs.extra=iv?'Certificate IV':'Diploma'
 }
 const review=['interior-designer','photographer'].includes(page.slug)
 return {group:key,primary:parsed.selected||'',date,title,issues,inputs:issues.length?{}:inputs,review}
}
export function vetTimeline(x,p,work,label){
 const {series,award,last,add,five,ten}=work
 const issues=work.degreeIssue?[work.degreeIssue]:[]
 for(const [i,j] of work.entries.entries()){
  if(j.vetBreaks&&j.reference!=='no'&&j.vetEligible!=='no'){
   for(const issue of j.vetBreaks.issues)issues.push('第 '+(i+1)+' 段休假 · '+issue)
   if(!j.vetBreaks.issues.length&&(j.proof!=='yes'||j.vetEligible!=='yes'))issues.push('第 '+(i+1)+' 段 · 请核实扣除休假后的工时及证据')
  }
  const reason=j.reasons.find(s=>s.startsWith('职位与专页排除岗位一致'))
  if(reason&&j.reference==='yes'&&j.vetEligible!=='no')issues.push('第 '+(i+1)+' 段已申报相关，但'+reason)
 }
 const study=work.study
 if(p.field==='related'&&study?.conflicts.length&&!study.matches.length){
  issues.push('所选高度相关专业与专页排除示例冲突 · '+study.conflicts.map(r=>r.term).join('、')+'。请核对实际采用的资格。')
 }
 const d=p.vet_submission
 const invalid=d&&(!useDate(d)||d<'1900-02-01'||d>'2099-12-31')
 if(invalid)issues.push('预计递交日无效，无法按递交日核对工作年限')
 const c=work.vetService
 const plan=invalid?null:vetDayPlan(c,award,work.vetCompleted)
 const coverage=c?{...(c.sources?.length?{sources:c.sources}:{}),until:plan?.until||'',combined:c.combined,short:c.short,conflicts:c.conflicts,pending:c.pending,exact:c.exact,blocks:plan?.blocks||[]}:null
 if(c?.conflicts.length)work.warnings.push('同一并行岗位编号在重叠期间的周工时不一致，已排除该编号的冲突期间。')
 if(c?.pending.length)work.warnings.push('第 '+c.pending.join('、')+' 段每周不足 20 小时。若有同时任职，请核实独立岗位编号。')
 if(c?.scenario){
  work.warnings.push('一般相关工作只在前段经验假设中展示。职业专页还要求高度相关，未经机构确认不带入初筛、认定日或积分。')
  if(c.scenario.pending.length)work.warnings.push('前段试算缺独立岗位编号 · 第 '+c.scenario.pending.join('、')+' 段。')
  if(c.scenario.conflicts.length)work.warnings.push('前段试算已剔除同一岗位工时冲突的重叠期间。')
 }
 const window=plan?('按工作日起止合并，近五年从 '+plan.from+' 起，近十年从 '+plan.ten+' 起，计算至 '+plan.until+'。不足整月的中断余日不跨段相加。'):(!d||invalid?'未指定有效递交日，暂按截止月估算':'预计递交日 '+d)+' · 近五年自 '+label(five)+'、近十年自 '+label(ten)+' 起，计算至 '+label(last)+'。不计边界零散天数，实际日期另核。'

 const candidate=[...series.keys()]
 const checked=candidate.filter(m=>series.get(m).verified)
 const verified=(!!plan||checked.length>0)&&!invalid
 const all=verified?checked:candidate
 if(verified&&checked.length<candidate.length)work.warnings.push('分支仅使用已核实的 '+checked.length+' 个月，另有 '+(candidate.length-checked.length)+' 个月待核，未带入。')
 const decade=all.filter(m=>m>=ten)
 if(plan?.older||!plan&&decade.length<all.length){
  const continuous=plan?plan.crossing:all.includes(ten-1)&&all.includes(ten)
  work.warnings.push('资格期按递交前十年内的工作核算。'+(continuous?'有连续工作跨越十年起点，较早部分需 VETASSESS 个案审查，未自动计入。':'十年以前的工作未计入资格期。'))
 }
 const recent=all.filter(m=>m>=five)
 const post=award===null?[]:recent.filter(m=>m>award)
 const answers=plan?.answers??{total:all.length,ten:all.filter(m=>m>=ten).length,recent:recent.length,work:award===null?'':post.length}
 const rows=[]
 let ordered=false
 for(const page of x.pages)for(const path of page.paths){
  const r=vetSpec(page,path)
  const prior=r.pre?r.need-12:0
  const first=decade.slice(0,prior)
  const pool=r.pre?decade.slice(prior).filter(m=>m>=five):r.kind==='recent'?recent:post
  const used=pool.slice(0,r.need-prior)
  const specialPath=r.kind==='recent',diver=specialPath&&page.slug==='diver'
  const anchor=diver?p.vet_card:work.beeDate
  const daily=plan?.allocate(r,anchor)
  const ready=daily?!!daily.met:first.length===prior&&used.length===r.need-prior
  if(r.pre&&ready)ordered=true
  const title='VETASSESS · Pathway '+r.id
  const source=r.pre?'前段资格经验':r.kind==='post'?'学历后近五年':'近五年'
  const line={title,source,prior,first:spans(first,label),priorCount:first.length,used:spans(used,label),count:used.length,target:r.need-prior,verified:ready&&verified,...(daily||{})}
  if(prior&&c?.scenario&&!invalid)line.scenario=priorScenario(c,prior,ten,five,label,spans)
  rows.push(line)
  const b=vetChecks({slug:page.slug,paths:[path]},{...p,...answers,preOrder:ready?'yes':''})[0]
  const why=[...b.issues,...issues]
  if(work.supplement&&vetExtraPath(page,path)){
   line.supplement=work.supplement
   why.push(...work.supplement.issues)
  }
  if(!verified&&all.length)why.push('含未核实的职责、技能层级、工时或薪资')
  if(r.kind!=='recent'&&award===null)why.push('缺资格完成月')
  if(r.kind!=='recent'&&award!==null&&(plan&&plan.finish!==null?plan.finish>dayIndex(plan.until):award>last))why.push('资格完成月晚于截止月')
  if(r.pre&&!ready)why.push('前段和近期工作须独立满足')
  if(specialPath){
   line.basis=diver?'本期 ADAS 卡有效期起日（不推断首次获证日）':'高度相关 Certificate III 完成日'
   line.anchor=anchor||''
   if(diver){
    const card=line.card=adasEvidence(p.other)

    if(card.unclear)work.warnings.push('ADAS 卡日期存在歧义，不自动带入，请本人核对本期有效日期。')
   }
   if(!daily)why.push('特殊资格需精确工作日期')
   if(dayIndex(anchor)===null)why.push('待补'+line.basis)
   else if(plan&&anchor>plan.until)why.push('特殊资格晚于核算截止日')
  }
  if(daily&&why.length){line.date='';line.after=null;line.afterMonths=null;line.points=null}
  const at=daily?.qualifyingEnd
  const qualifyingMonths=r.kind==='post'&&award!==null?decade.filter(m=>m>award).slice(0,r.need):used
  if(!daily&&ready)line.qualifying=spans(qualifyingMonths,label)
  // The generic points ledger counts full calendar months after this boundary.
  // It must not skip a month when the first skilled day is the first of that month.
  const when=line.date?Number(line.date.slice(0,4))*12+Number(line.date.slice(5,7))-1-Number(line.date.endsWith('-01')):
   at?Number(at.slice(0,4))*12+Number(at.slice(5,7))-1:qualifyingMonths.at(-1)
  const date=ready&&!why.length?(line.date?when:Math.max(award,when)):null
  add(title,date,r.need,r.kind==='post'&&award===null?null:line.priorCount+line.count,why.join('、')||(line.date?'资格工作期末日 '+line.qualifyingEnd+'，技能认定日试算 '+line.date+'，仅供初筛。':'按本人核实的完整月推算。')+'实际认定日以 VETASSESS 结果信为准。')
  if(line.points&&date!==null)Object.assign(work.offsets.at(-1),line.points,{fromDay:line.date,date:line.date.slice(0,7)})
 }
 if(verified||c?.scenario){
  for(const [k,description] of Object.entries({total:'累计',ten:'近十年',recent:'近五年',work:'学历后近五年'})){
   if(present(p[k])&&present(answers[k])&&+p[k]!==answers[k])issues.push('申报的'+description+'月数与去重记录不一致 · '+p[k]+' / '+answers[k])
  }
  if(p.preOrder==='yes'&&!ordered&&rows.some(r=>r.prior))issues.push('已申报工作次序符合，但本次记录无法分配出完整的前段资格经验及独立近期一年。')
 }
 work.warnings.push(...issues)
 return {rows,verified,ordered,answers,window,issues,study,coverage,...(work.degreeIssue?{degreeIssue:work.degreeIssue}:{})}
}
