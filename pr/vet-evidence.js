import {confirmed} from './materials.js'
export const chartSource='https://www.vetassess.com.au/sites/default/files/2026-07/List%20of%20occupations%20requiring%20organisatinal%20charts%20july%202026.pdf'
export const employmentSource='https://www.vetassess.com.au/skills-assessment-for-migration/skills-assessment-for-professional-occupations/am-i-eligible-to-apply-with-my-professional'
// July 2026. Several titles share 149999 or 070499. Match both catalog editions.
const listed=new Set('070499 132111 132411 132511 133111 133112 133311 133411 133511 133512 133513 134211 134213 134299 134311 134411 134412 134499 139911 139912 139913 139914 139999 141111 141211 141311 141411 141912 141999 142111 142113 142114 142115 142116 149111 149112 149113 149211 149212 149411 149412 149413 149912 149913 149914 149915 149999 212316 221214 224213 224711 225113 431411 511112 512111 512211 512299 541111'.split(' '))
export const needsChart=x=>Object.values(x.codes).some(c=>listed.has(c))
// Requirements from the lodgement page and the forms it links to.
const activityForms=[
 "https://www.vetassess.com.au/sites/default/files/2026-03/Management%20Consultant%20Form%202026.pdf",
 "https://www.vetassess.com.au/sites/default/files/2025-09/Construction%20Project%20Manager%20Project%20List%20Template.pdf",
 "https://www.vetassess.com.au/sites/default/files/2025-07/PPA%20Form%20July%202025%20interactive%20%231.pdf",
 "https://www.vetassess.com.au/sites/default/files/2025-07/Events%20List%20Conference%20Event%20Organiser%20Template%20July%202025%20interactive%20%231.pdf",
 "https://www.vetassess.com.au/sites/default/files/2026-02/Client%20List%20Tech%20Sales%20Professionals%20Template%202026.pdf",
 "https://www.vetassess.com.au/sites/default/files/2025-07/Client%20List%20ICT%20Sales%20Professionals%20Template%20July%202025%20interactive%20%231.pdf",
 "https://www.vetassess.com.au/sites/default/files/2025-08/Farm%20List%20Farmers%20and%20Farm%20Manageres%20Template%20July%202025%20interactive%20%231_aug%202025.pdf",
 "https://www.vetassess.com.au/sites/default/files/2025-08/Publication%20List%20University%20Lecturer%20Template%20July%202025%20interactive%20%231_Aug%202025.pdf"
]
const activities=[
 '224711 224713','133111','511112','149311','225411 225412 225499','225211 225212 225213',
 '121111 121211 121212 121611 121213 121214 121215 121216 121217 121218 121221 121299 121311 121312 121313 121314 121315 121316 121317 121318 121321 121322 121399 121411',
 '242111','312111 312211 232311 232411 232412 232312 232511 232313 232112 232413 211311 232414'
].map(s=>new Set(s.split(' ')))
function activityFields(x,form,notes,links){
 const i=activities.findIndex(group=>Object.values(x.codes).some(c=>group.has(c)))
 if(i<0)return
 const yes=(key,label,when)=>form.push({key:'vetList'+key,label:'补充材料 · '+label,when})
 if(i===8){
  form.push({key:'vetListMode',label:'作品集 · 递交方式',values:{link:'提供作品集链接',files:'上传作品样本'}})
  yes('Link','已备可访问的个人作品集链接',p=>p.vetListMode==='link')
  form.push({key:'vetListSize',label:'最大单份作品样本（每份不超过 5 MB）',min:0,max:5,step:'any',unit:'MB',when:p=>p.vetListMode==='files'})
  notes.push('作品集可提供链接或上传样本。这里只核对准备情况，不需要提交私人链接或作品。')
  return
 }
 links.push(activityForms[i])
 notes.push('请按对应的 VETASSESS 官方表格准备清单。近五年从预计递交日回推，清单内容由本人核实。')
 if(i===7){
  const pub=p=>p.vet_published==='published'
  yes('Research','已按官方表格列全近五年研究成果，含日期、标题、刊物、出版方及适用的 ISSN 或 ISBN，非英文文件附注册翻译服务出具的译本',pub)
  yes('Access','每项成果均有 DOI 或有效链接，无法提供时已备全文 PDF、期刊封面和目录',pub)
 }else if(i===6){
  if([121311,121316].includes(+x.codes['2013']))notes.push('农场表格明确列出此职业，网页摘要未列出。请在递交前向 VETASSESS 确认适用版本。')
  yes('Farms','已按农场表格逐一列出申报的农场，覆盖近五年每段工作的代表性活动')
  yes('Production','已列出地址、面积（公顷）、业主、品种及数量、销售产品、月销量及客户')
  yes('Photos','已另备当前或最近农场的全方位（360°）照片，包含现场标牌（如有）')
 }else if(i>=4){
  yes('Sales','已按'+(i===5?' ICT 销售':'技术销售')+'表格列出近五年每段工作的代表性销售，含雇主、客户、联系方式与客户类别')
  yes('Deals','已列出产品或方案名称、用途、交易规模及销售结果')
 }else{
  if(i===0)yes('Consult','已列全近五年相关咨询项目，每段申报工作至少一项，含客户业务、咨询方法、目标和预期方案')
  if(i===1||i===2)yes('Projects','已列全近五年相关项目，每段申报工作至少一项，含项目名称、公司、范围、目标、预算及状态')
  if(i===3)yes('Events','已列出近五年每段工作的代表性活动，含客户、名称、规模、服务范围、目标、预算及状态')
  yes('Role','清单已列出各项起止日期、本人职责和主要相关方')
  if(i>=2)form.push({key:'vetListCount',label:i===2?'近五年本人管理的项目总数':'近五年本人管理的活动总数',min:3,unit:i===2?'项':'场',step:1})
 }
}
const kinds={staff:'受雇',self:'自雇'}
const isStaff=p=>p.vetEvidence==='staff',isSelf=p=>p.vetEvidence==='self'
const common=[
 {key:'vetEvidence',label:'VETASSESS · 工作证明类型',values:kinds},
 {key:'vetLetter',label:'服务证明有出具日、公司抬头、完整地址、电话、邮箱和网址',when:isStaff},
 {key:'vetPositions',label:'服务证明列出本人全名、各职位名称、逐日起止日期及主要职责',when:isStaff},
 {key:'vetSalary',label:'服务证明列明每周工时及实际薪资',when:isStaff},
 {key:'vetSigner',label:'服务证明由直属主管或人力资源经理签署，有签署人全名、职称及正式联系方式',when:isStaff},
 {key:'vetPayment',label:'受雇薪资证据（选一项）',when:isStaff,values:{slips:'工资单',bank:'银行对账单',tax:'税务记录',fund:'雇佣相关保险或养老金记录'}},
 {key:'vetSlips',label:'每段受雇最少工资单份数',when:p=>isStaff(p)&&p.vetPayment==='slips',min:2,unit:'份',step:1},
 {key:'vetDeposits',label:'各段银行对账单中最少薪资入账笔数',when:p=>isStaff(p)&&p.vetPayment==='bank',min:2,unit:'笔',step:1},
 {key:'vetBankNames',label:'银行流水注明雇主名称和本人姓名',when:p=>isStaff(p)&&p.vetPayment==='bank'},
 {key:'vetTaxNames',label:'税务证明显示公司名称、本人姓名及薪资汇总',when:p=>isStaff(p)&&p.vetPayment==='tax'},
 {key:'vetFundNames',label:'保险或养老金证明与雇佣关联，显示公司名称及本人姓名',when:p=>isStaff(p)&&p.vetPayment==='fund'},
 {key:'vetBusiness',label:'自雇身份依据',when:isSelf,values:{registration:'个体经营或企业登记',letter:'注册会计师或法律代表出具声明'}},
 {key:'vetRegistration',label:'有个体经营或企业登记证明',when:p=>isSelf(p)&&p.vetBusiness==='registration'},
 {key:'vetRepresentative',label:'专业代表的抬头声明书载有本人全名、企业性质、连续自雇时长、各岗位日期、签署人签名及联系方式',when:p=>isSelf(p)&&p.vetBusiness==='letter'},
 {key:'vetOwnerDuties',label:'法定声明书列明自雇期间主要职责',when:isSelf},
 {key:'vetIncome',label:'有持续收入凭证，例如客户发票配合银行流水或正式税务记录',when:isSelf},
 {key:'vetSupplement',label:'有补充材料，例如客户或供应商合同、客户推荐信或项目完成证据',when:isSelf}
]
const chart=[
 {key:'vetChart',label:'组织架构图 · 证明方式',values:{company:'公司出具的组织架构图',declaration:'无法取得公司图，改用法定声明'}},
 {key:'vetChartHead',label:'组织架构图有公司正式抬头',when:p=>p.vetChart==='company'},
 {key:'vetChartRoles',label:'组织架构图列明本人职位、上级及下属职位',when:p=>p.vetChart==='company'},
 {key:'vetChartLines',label:'组织架构图包括向本人直属主管及各直接下属汇报的全部岗位',when:p=>p.vetChart==='company'},
 {key:'vetChartWhy',label:'法定声明书解释无法取得公司组织架构图的原因',when:p=>p.vetChart==='declaration'},
 {key:'vetChartStatement',label:'法定声明书列明本人、上级、下属及向直属主管和各直接下属汇报的全部岗位',when:p=>p.vetChart==='declaration'}
]
const fields=required=>required?[...common,...chart]:common
export function vetEvidenceFields(x,form,notes,links){
 activityFields(x,form,notes,links)
 const required=needsChart(x)
 links.push(employmentSource)
 if(required){
  links.push(chartSource)
  notes.push('本职业列入 VETASSESS 组织架构图清单。无法取得时，须用法定声明说明原因及完整汇报关系。')
 }
 notes.push('同类材料适用于每段申报工作。若证明类型不同，请选逐段核对，在工作记录中分别确认。银行入账按笔数计算，不按页数计算。')
 for(const f of fields(required)){
  if(f.key==='vetEvidence')form.push({...f,values:{...kinds,individual:'逐段核对（混合经历或不同证明）'}})
  else form.push({...f,when:p=>(isStaff(p)||isSelf(p))&&(!f.when||f.when(p))})
 }
}
const countError='请按整数填写'
export function vetJobEvidence(p,required){
 const details=[],issues=[]
 for(const f of fields(required)){
  if(f.when&&!f.when(p))continue
  const v=p[f.key]
  if(f.values){
   if(Object.hasOwn(f.values,v))details.push(f.label+' · '+f.values[v])
   else issues.push('待选择 · '+f.label)
  }else if(f.unit){
   if(!Number.isSafeInteger(+v)||+v<f.min)issues.push(f.label+'至少 '+f.min+' '+f.unit+'，'+countError)
   else details.push(f.label+' '+v+' '+f.unit)
  }else if(v==='yes')details.push(confirmed+' · '+f.label)
  else issues.push((v==='no'?'缺件或不符合':'待核')+' · '+f.label)
 }
 return {details,issues}
}
export function vetEvidenceReport(p,entries,issues,details){
 if(p.vetEvidence!=='individual'){
  for(const f of common)if(f.unit&&f.when(p)&&p[f.key]&&!Number.isSafeInteger(+p[f.key]))issues.push(f.label+' · '+countError)
  return
 }
 if(!entries?.some(j=>j.reference!=='no'&&j.vetEligible!=='no'))issues.push('逐段核对 · 请添加需要申报的工作记录')
 for(const [i,j] of (entries||[]).entries()){
  if(j.reference==='no'||j.vetEligible==='no')continue
  const prefix='VETASSESS 第 '+(i+1)+' 段 · '
  if(!j.vetDocs){issues.push(prefix+'请重新核对本段证明');continue}
  issues.push(...j.vetDocs.issues.map(v=>prefix+v))
  details.push(...j.vetDocs.details.map(v=>prefix+v))
  if(j.reference!=='yes'||j.proof!=='yes'||j.vetEligible!=='yes')issues.push(prefix+'请核对工作证据、职责及技能层级')
 }
}


export function vetProofControls(d,o,periods,ongoing,required,{make,control,change}){
 const panel=make(d,'div')
 panel.dataset.vetDocs=''
 panel.hidden=true
 const spec=fields(required)
 const controls=new Map()
 const reset=()=>{
  for(const f of spec){
   const input=controls.get(f.key)
   if(!input||!f.values&&o[f.key]==='no')continue
   delete o[f.key]
   input.value=''
   input.syncMaterial?.()
  }
 }
 function draw(){
  for(const f of spec){
   const input=controls.get(f.key)
   const hidden=!!f.when&&!f.when(o)
   input.parentElement.hidden=hidden
   input.disabled=hidden
   if(hidden){
    delete o[f.key]
    input.value=''
   }
   input.syncMaterial?.()
  }
 }
 panel.updateEvidence=show=>{
  if(!show){
   if(!panel.hidden)reset()
   panel.hidden=true
   return
  }
  panel.hidden=false
  if(!controls.size)for(const f of spec){
   const kind=f.values?{'':'请选择',...f.values}:f.unit?'number':{'':'待核',yes:'已核实',no:'缺件'}
   const el=control(panel,f.label+(f.unit?'（至少 '+f.min+' '+f.unit+'）':''),kind,o[f.key],v=>change(o,f.key,v))
   el.dataset.vetItem=f.key
   if(f.unit)el.step='1'
   controls.set(f.key,el)
  }
  draw()
 }
 for(const el of [...Object.values(periods),ongoing]){
  if(!el?.addEventListener)continue
  el.addEventListener(el.type==='number'?'input':'change',reset,true)
 }
}

