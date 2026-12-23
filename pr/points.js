// Schedule 6D, Migration Regulations 1994. Self-declared inputs at invitation.
export const schedule='https://www.legislation.gov.au/F1996B03551/latest/text'
export const table='https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-table'
export const categories={
 language:['邀请时符合的英语级别',{below:'未达到 Competent',competent:'Competent',proficient:'Proficient',superior:'Superior'}],
 education:['最高可计分学历（只计一项）',{none:'无',phd:'获认可博士',bachelor:'获认可学士或以上（非博士）',trade:'澳洲 Diploma、技工资格或评估机构认可的适用资格'}],
 overseas:['近十年可计分的海外月数'],
 domestic:['近十年可计分的澳洲月数'],
 partner:['配偶情况（只计一项）',{none:'无可申报项目',single:'单身或配偶为澳洲公民／永久居民',english:'同签证随行非澳籍非永居配偶，具 Competent 英语',skilled:'上述随行配偶未满 45 岁，符合职业清单与非 485 技能评估要求'}],
 studyPoints:['已满足 Australian study requirement'],
 regionStudy:['符合澳洲学习要求，校区和居住地均符合指定地区要求，全程非远程'],
 specialist:['符合指定研究学历条件的澳洲 STEM／ICT 研究型硕士或博士，至少两学年'],
 py:['近 48 个月完成至少 12 个月获认可的相关澳洲 Professional Year'],
 community:['具有符合 6D91 的社区语言资质'],
 skillResult:['已取得目标职业适用且有效的技能评估或获接受的证明']
}
const yesNo={yes:'是',no:'否'}
// Schedule 6D as substituted by F2026L01742, for visa applications made on or after 1 July 2027.
export const reform='https://www.legislation.gov.au/F2026L01742/asmade/text'
export const reformNews='https://www.homeaffairs.gov.au/news-subsite/Pages/2026-Dec/new-skilled-visa-points-test-what-you-need-to-know.aspx'
export const reformCategories={
 skillLevel:['提名职业的 ANZSCO 技能等级',{1:'1 级',2:'2 级',other:'3 级或以下'}],
 partnerStudy:['随行配偶学历（同签证、非澳籍非永居、邀请时未满 45 岁）',{none:'没有学士或以上，或不符合括号内条件',bachelor:'获认可学士或以上（非博士）',phd:'获认可博士'}],
 partnerEnglish:['随行配偶英语（条件同上）',{none:'未达到 Proficient，或不符合条件',proficient:'Proficient',superior:'Superior'}]
}
export function pointForm(parent){
 for(const [key,[label,opts]] of Object.entries(categories)){
  const l=document.createElement('label')
  l.textContent=label
  const months=['overseas','domestic'].includes(key)
  const field=document.createElement(months?'input':'select')
  field.name=key
  if(months){field.type='number';field.min=0;field.max=120}
  else{
   field.add(new Option('未确认',''))
   for(const [v,s] of Object.entries(opts||yesNo))field.add(new Option(s,v))
  }
  l.append(field);parent.append(l)
 }
 const later=document.createElement('details'),title=document.createElement('summary')
 title.textContent='2027 年 7 月 1 日起的新计分表 · 补充资料（选填）'
 later.append(title)
 for(const [key,[label,opts]] of Object.entries(reformCategories)){
  const l=document.createElement('label'),field=document.createElement('select')
  l.textContent=label
  field.name=key
  field.add(new Option('未确认',''))
  for(const [v,s] of Object.entries(opts))field.add(new Option(s,v))
  l.append(field);later.append(l)
 }
 parent.append(later)
}
export function points(p){
 const a=Number(p.age),au=Number(p.domestic),os=Number(p.overseas)
 const rows=[],gaps=[],missing=Object.keys(categories).filter(k=>p[k]==null||p[k]==='').map(k=>categories[k][0])
 if(!p.age)missing.unshift('年龄')
 const add=(key,value)=>rows.push([key,value||0])
 add('年龄',a<18?0:a<25?25:a<33?30:a<40?25:a<45?15:0)
 if(a<18||a>=45||!Number.isInteger(a))gaps.push('邀请年龄须另核，当前未处于 18–44 岁计分区间')
 add('英语',p.language==='superior'?20:p.language==='proficient'?10:0)
 if(!['competent','proficient','superior'].includes(p.language))gaps.push('未确认 Competent 以上英语')
 if(p.qsPath==='qual')gaps.push('AIQS 仅评学历不能代替 PR 职业评估')
 else if(p.skillResult!=='yes')gaps.push('尚未确认适用的有效技能评估')
 add('最高学历',({phd:20,bachelor:15,trade:10})[p.education])
 const local=au>=96?20:au>=60?15:au>=36?10:au>=12?5:0
 const foreign=os>=96?15:os>=60?10:os>=36?5:0
 const invalid=(au||0)+(os||0)>120||[au,os].some(v=>Number.isFinite(v)&&(v<0||!Number.isInteger(v)))
 if(invalid)gaps.push('十年内不可重复计算经历，请核对工作月数，暂不计经验分')
 add('工作（澳洲 '+local+'、海外 '+foreign+'，合计上限 20）',invalid?0:Math.min(20,local+foreign))
 add('配偶或单身',({single:10,skilled:10,english:5})[p.partner])
 for(const [key,label,n] of [['studyPoints','澳洲学习',5],['specialist','指定研究学历',10],['py','职业年',5],['community','社区语言',5]])add(label,p[key]==='yes'?n:0)
 add('指定地区学习',p.studyPoints==='yes'&&p.regionStudy==='yes'?5:0)
 if(p.regionStudy==='yes'&&p.studyPoints!=='yes')gaps.push('请核对澳洲学习前提，暂不计地区学习分')
 if(p.aus==='no'&&[p.studyPoints,p.specialist].includes('yes'))gaps.push('澳洲学历与学习项目填写不一致，请更正')
 const total=rows.reduce((n,[,v])=>n+v,0)
 return {rows,total,gaps,missing}
}
export function scenario(result,key){
 const bonus=({189:0,190:5,'491S':15,'491F':15})[key]
 if(bonus==null)return null
 const total=result.total+bonus
 return {bonus,total,shortfall:Math.max(0,65-total)}
}
// One item per Part, highest first (reg 2.26AC(4)). Nomination groups and priority skills await instruments.
export function reformPoints(p){
 const a=Number(p.age),au=Number(p.domestic)||0,os=Number(p.overseas)||0,months=au+os
 const rows=[],missing=[]
 const add=(key,value)=>rows.push([key,value||0])
 const need=(...keys)=>{for(const k of keys)if(p[k]==null||p[k]==='')missing.push((categories[k]||reformCategories[k])[0])}
 if(!p.age)missing.push('年龄')
 add('年龄',!Number.isInteger(a)||a<18?0:a<21?35:a<30?40:a<34?32:a<37?24:a<40?16:a<42?8:a<44?4:0)
 need('language')
 add('英语',({superior:40,proficient:20})[p.language])
 const invalid=months>120||[au,os].some(v=>v<0||!Number.isInteger(v))
 need('overseas','domestic')
 if(months>=24&&!invalid)need('skillLevel')
 add('工作满 24 个月',invalid||months<24?0:({1:20,2:10})[p.skillLevel])
 need('education')
 add('最高学历',({phd:50,bachelor:20,trade:10})[p.education])
 need('studyPoints','community')
 add('澳洲学习',p.studyPoints==='yes'?5:0)
 add('社区语言',p.community==='yes'?5:0)
 need('partner')
 if(p.partner&&p.partner!=='single')need('partnerStudy','partnerEnglish')
 const english={superior:2,proficient:1}[p.partnerEnglish]||0
 add('配偶或单身',p.partner==='single'?20:!p.partner?0:({phd:[10,15,20],bachelor:[5,10,15]}[p.partnerStudy]||[0,5,10])[english])
 const regional=p.studyPoints==='yes'&&p.regionStudy==='yes'?5:0
 if(p.studyPoints==='yes')need('regionStudy')
 return {rows,missing,regional,total:rows.reduce((n,[,v])=>n+v,0)}
}
// Regional study counts for 190 and 491 only. Every nomination or sponsorship group is worth 5 to 25 points.
export function reformScenario(result,key){
 if(key==='189')return {base:result.total,min:result.total,max:result.total}
 const base=result.total+result.regional
 return {base,min:base+5,max:base+25}
}
