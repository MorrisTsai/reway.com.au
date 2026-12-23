import {dayIndex} from './acs-days.js'
export const medicalSource='www.ahpra.gov.au/documents/default.aspx?record=WD16%2f19475&dbid=AP&chksum=c1dO2mg590igBem%2fsQqO6w%3d%3d'
const iso=d=>new Date(d*86400000).toISOString().slice(0,10)
const get=p=>k=>p['gate_MedBA_'+k]
function anniversary(d,n){
 const v=String(+d.slice(0,4)+n)+d.slice(4)
 return v.endsWith('-02-29')&&dayIndex(v)===null?v.slice(0,8)+'28':v
}
export function returnPlan(p){
 const read=get(p),start=read('breakStart'),end=read('returnDate'),experience=read('resuming')
 if(experience==='none')return 'none'
 if(!['junior','senior'].includes(experience)||dayIndex(start)===null||dayIndex(end)===null||start>=end)return 'unknown'
 if(end<=anniversary(start,1))return 'short'
 if(experience==='junior')return 'supervised'
 return end<=anniversary(start,3)?'cpd':'plan'
}
const proof={
 cpd:['cpdProof','已核实复职前完成相当于一年的相关 CPD 活动证明'],
 plan:['planProof','已核实医委会批准专业发展及重返执业计划的证明'],
 supervised:['positionProof','已核实医委会批准的培训岗位及监督证明'],
 extend:['extensionProof','已核实同行合理预期的扩展培训证明或无需培训的依据'],
 different:['changeProof','已咨询相关专科学院并取得医委会批准新领域专业发展计划的证明']
}
export function medicalRecencyFields({field,is,notes,link}){
 link(medicalSource)
 link('www.medicalboard.gov.au/Codes-Guidelines-Policies/FAQ/FAQ-Recency-of-practice')
 notes.push('近期执业单独核对。每年 10 月 1 日至次年 9 月 30 日为一个注册期。仅计实际执业，每周合计最多 38 小时，境外及无薪实践可按范围核对。保留五年记录。')
 const add=(k,l,props,when)=>field(k,l,{...props,branchOnly:true},when)
 const choose=(k,l,values,when)=>add(k,l,{values},when)
 choose('recency','医师近期执业 · 独立试算',{skip:'仅核对移民评估',hours:'核对注册期、复职与执业范围',graduate:'首次注册 · 近期毕业生',outside:'学生或仅持非执业注册，未申请转为执业'})
 const hours=is('recency','hours'),grad=is('recency','graduate')
 add('reference','目标注册期内的核算截止日（含当日）或首次注册申请日',{date:true},p=>hours(p)||grad(p))
 add('graduation','注册所需医学资格授予日',{date:true},grad)
 add('approved','已核实首次申请注册及相应资格证明',{},grad)
 choose('weekStart','实际记录使用的每周起始日（各单位须一致）',{'1':'星期一','2':'星期二','3':'星期三','4':'星期四','5':'星期五','6':'星期六','7':'星期日'},hours)
 choose('resuming','复职前注册医师临床经验',{none:'持续执业，无复职情形',junior:'复职 · 不足两年',senior:'复职 · 至少两年'},hours)
 const pause=p=>hours(p)&&is('resuming','senior','junior')(p)
 add('breakStart','非执业注册或未注册首日（临床经验不足两年者也核停业首日，取适用的较长中断）',{date:true},pause)
 add('returnDate','复职首日或计划复职日',{date:true},pause)
 choose('changeScope','拟执业范围',{same:'维持现有范围',narrow:'缩小至原有范围内',extend:'同行合理预期的扩展',different:'转入不同领域'},hours)
 for(const [kind,[key,label]] of Object.entries(proof))add(key,label,{},p=>hours(p)&&(kind==='extend'||kind==='different'?is('changeScope',kind)(p):returnPlan(p)===kind))
}
export function medicalWindow(date){
 const y=+date.slice(0,4)-(date.slice(5,7)<'10'?1:0)
 return {from:(y-2)+'-10-01',recent:y+'-10-01',last:date,until:(y+1)+'-09-30'}
}
export function medicalGraduate(p,result){
 const read=get(p),d=read('graduation'),{issues,date}=result
 if(dayIndex(d)===null||d>date)issues.push('核对资格授予日及首次申请日')
 else{
  result.until=anniversary(d,2)
  if(date>result.until)issues.push('首次申请已超出两年，请核实医委会指引及其他途径')
  if(d.endsWith('-02-29')&&date===result.until)issues.push('闰日周年边界，请核实具体时点')
 }
 if(read('approved')!=='yes')issues.push('缺首次注册及资格证明')
 return {...result,met:!issues.length}
}

// Cap a shared week across employers before testing either window. Allocate
// chronologically so a week spanning 1 October cannot restart its allowance.
export function medicalHours(p,result,window){
 const read=get(p),{issues,rows,checks}=result,{recent,from,last,until}=window
 const first=read('weekStart'),plan=returnPlan(p),change=read('changeScope')
 const notes=['目标注册期 '+recent+' 至 '+until+'，仅计至 '+last+'。按实际记录的周起始日跨单位合并，先发生的时数先占用每周 38 小时。请核对跨期周的完整记录。']
 if(plan==='unknown')issues.push('请核对临床经验、中断首日及复职首日')
 if(plan==='short')notes.push('中断不超过 12 个月，未触发本项额外复职要求。')
 if(!['same','narrow','extend','different'].includes(change))issues.push('请核实拟执业范围')
 for(const kind of [plan,change])if(Object.hasOwn(proof,kind)){
  const [key,label]=proof[kind]
  if(read(key)!=='yes')issues.push('待核 · '+label)
  else notes.push('符合（本人已核實） · '+label)
 }
 const weekly=new Map()
 if(from<'2016-10-01')notes.push('三期窗口涉及旧版标准，请另查历史要求。')
 if(recent<'2016-10-01')issues.push('本标准自 2016 年 10 月 1 日生效，请核对当时版本')
 if(!/^[1-7]$/.test(first))issues.push('请选择时数记录的周起始日')
 else{
  const week=d=>d-((d+4-Number(first))%7+7)%7
  for(const row of rows){
   if(row.why.length)continue
   const a=dayIndex(row.start),b=dayIndex(row.end)
   if(week(a)!==week(b)||row.cross||row.start<from&&row.end>=from)row.why.push('跨周或注册期边界，请拆分实际小时')
   else row.week=iso(week(a))
  }
  const ordered=rows.filter(r=>!r.why.length&&!r.overlap.length).sort((a,b)=>a.start.localeCompare(b.start))
  for(const row of ordered){
   const prev=weekly.get(row.week)||0,actual=Math.round(row.hours*100)
   const used=Math.min(3800-prev,actual)
   weekly.set(row.week,prev+used)
   row.credit=row.start<from?0:used/100
   row.excess=(actual-used)/100
  }
 }
 for(const [label,start,need] of [['本注册期',recent,152],['连续三个注册期',from,456]]){
  const count=rows.reduce((total,r)=>total+(r.start>=start&&r.credit?Math.round(r.credit*100):0),0)/100
  checks.push({label,from:start,last,count,need,...(start<'2016-10-01'?{held:true,reason:'按当期版本另核'}:{}),gap:Math.max(0,Math.round((need-count)*100)/100)})
 }
 return {...result,plan,notes,met:!issues.length&&checks.some(c=>!c.gap&&!c.held)}
}
