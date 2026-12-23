import {checkedInputs} from './assessment-dates.js'
import {materialField,confirmed,materialRows} from './materials.js'
import {sidGroup,sidCheck} from './sid.js'
import {trainingNames} from './training-codes.js'
export const training=x=>trainingNames.has(x.name)
const root='https://immi.homeaffairs.gov.au/visas/'
const listing=root+'getting-a-visa/visa-listing/'
const rsms=listing+'regional-sponsor-migration-scheme-187'
const trainingURL=listing+'training-407'
const agreement=root+'employing-and-sponsoring-someone/labour-agreements/types-of-labour-agreements/industry-labour-agreements'
const parole='https://www.communitywork.org.au/occupation/parole-or-probation-officer-dama-only'
export function specialLabel(x){
 if(x.conflict)return '代码冲突 · 待核实'
 if(x.name==='Minister of Religion')return '407 培训与宗教行业协议'
 if(x.name==='Parole or Probation Officer')return '仅限 DAMA 专项评估'
 if(!x.authorities.length&&x.lists.includes('RSMS ROL'))return '历史清单 · 187 直接申请已关闭'
 return '未列一般评估机构'
}
const flag=(key,label,when)=>({key,label,when})
const pick=(key,label,values,when)=>({key,label,values,when})
const months=(key,label,min,when,max=960)=>({key,label,min,unit:'个月',when,max})
const on=(k,...values)=>p=>values.includes(p[k])
export function specialRoutes(x){
 if(x.conflict)return []
 const groups=[]
 if(!x.authorities.length&&x.lists.includes('RSMS ROL')){
  groups.push({name:'RSMS ROL · 历史记录',notes:['内政部清单本行未列签证及评估机构。187 Direct Entry 已停止接受新申请，不能据此计算新申请资格或推定豁免。既有申请、过渡安排及地区协议另核。'],links:[rsms],fields:[]})
 }
 if(training(x)){
  const active=on('trReview','yes')
  groups.push({name:'407 · 职业技能提升培训',links:[trainingURL,trainingURL+'/occupational-training-types','https://www.legislation.gov.au/F2019L00277/latest/text'],notes:['仅核对提升职业技能的培训提名，非 PR 或职业评估。注册所需培训、海外能力建设须另查。提名前 24 个月内累计至少 12 个月相关全职等值工作或学习。'],fields:[
   pick('trReview','核对 407 职业技能提升培训',{yes:'核对该培训提名',no:'不适用'}),
   flag('trMatch','提名职业及实际培训内容符合当前 407 清单和 6 位代码',active),
   flag('trPlan','有量身制定、按需要安排期限的结构化工作场所培训计划',active),
   months('trMonths','提名前 24 个月内本职业工作或学习全职等值月数（去重）',12,active,24),
   flag('trSponsor','递交签证申请前担保资格与提名均已批准',active)
  ]})
 }
 if(x.name==='Parole or Probation Officer'){
  const wa=on('poRoute','482','regional','perth')
  groups.push({name:'Community Work Australia · 411714 · DAMA only',links:[parole],notes:['只适用于指定地区移民协议，不能用于一般技术移民。须为相应技能层级的直接服务工作。排除 4421 监狱人员、4422 安保人员及 4413 警察。','需相关 AQF 5 或以上学历。非专门课程核对社会结构、社会政策、人的发展、福利体系、个案与团体服务、沟通和辅导。过短课程不获接受，研究生证书或文凭还需相关的前置或其他学历。','WA 对应经验为 482 至少 12 个月，494 或 186 在偏远地区至少 24 个月、珀斯都会区至少 36 个月。额外经验按项目另核，不能直接加在基础年资上。'],fields:[
   flag('poDama','已核实当地协议、职业清单、雇主及提名适用性'),
   pick('poRoute','地区与签证',{other:'其他 DAMA，另查协议',482:'WA · 482',regional:'WA 偏远地区 · 494 或 186',perth:'珀斯都会区 · 494 或 186'}),
   pick('poAward','AQF 5 或更高的相关学历',{justice:'刑事司法、犯罪学或矫正实务专门方向',community:'相关社区服务非专门方向',other:'不符或等值未确认'}),
   flag('poBreadth','已核对学制、核心内容、前置学历及等值层级'),
   {key:'poRpl',label:'先前学习认可 RPL 百分比（没有填 0）',unit:'%',min:0,max:100,step:0.01},
   flag('poProof','学校提供 RPL 审核及批准依据',p=>+p.poRpl>0),
   flag('poExclude','已排除监狱、安保、警察等非相关经历，直接服务及职责层级有证明'),
   months('poMonths','近五年学历后带薪直接服务的全职等值月数',12,null,60),
   flag('poCurrency','相关学历在过去四年内完成或近五年有至少 12 个月相关工作'),
   months('poWa','WA 对应签证可评的相关全职等值经验月数',p=>({482:12,regional:24,perth:36})[p.poRoute],wa)
  ]})
 }
 if(x.name==='Minister of Religion'){
  const active=on('moRoute','sid','ens','senior')
  groups.push({name:'272211 · 宗教行业劳工协议 MoRLA',links:[agreement],notes:['协议需单独核对雇主及提名条件。核对宗教任命或同等程序与相关学士等值资格，或至少五年相关系统培训。仅在任命、学历或系统培训条件不可用或不适用时，另查五年相关宗教人员任职经历。'],fields:[
   pick('moRoute','适用协议提名',{sid:'482 劳工协议',ens:'186 协议提名',senior:'ENS 直接申请 · 大主教或同等高级职位',skip:'不适用'}),
   flag('moSponsor','雇主有适用协议，已核对职位、年龄、薪酬和英语条件',active),
   pick('moBasis','资格依据',{degree:'任命及相关学士等值',training:'相关系统培训或教导',experience:'其他条件不可用时的任职经历'},active),
   flag('moOrdained','有按本宗教传统受任、发愿或等同认可证明',p=>active(p)&&(['degree','training'].includes(p.moBasis)||p.moRoute==='senior')),
   flag('moDegree','相关学历相当于 AQF 学士或更高',p=>active(p)&&p.moBasis==='degree'),
   months('moTraining','相关系统培训月数',60,p=>active(p)&&p.moBasis==='training'),
   flag('moAlternative','有证据说明通常任命、资格或培训途径不可用或不适用',p=>active(p)&&p.moBasis==='experience'),
   months('moWork','相关宗教人员任职月数',60,p=>active(p)&&p.moBasis==='experience'),
   months('moSenior','高级职位受任月数',60,on('moRoute','senior')),
   flag('moPost','适用时有研究生资格或同等正式培训，或已核实不适用',on('moRoute','senior'))
  ]})
 }
 const sid=sidGroup(x)
 if(sid)groups.unshift(sid)
 return groups
}
export function specialChecks(x,submitted){
 return specialRoutes(x).filter(g=>!g.sid||submitted.sidReview==='yes').map(g=>{
  if(g.sid)return sidCheck(g,submitted)
  const {errors,values:p}=checkedInputs(g.fields,submitted)
  const {name,notes,links,fields}=g
  const issues=[],details=[]
  for(const f of fields){
   if(f.when&&!f.when(p))continue
   if(errors.has(f.key)){issues.push(errors.get(f.key));continue}
   const v=p[f.key]
   if(v==null||String(v).trim()===''){issues.push('待核 · '+f.label);continue}
   if(f.unit){
    const n=+v,limit=typeof f.min==='function'?f.min(p):f.min
    details.push(f.label+' · '+n+f.unit)
    if(n<limit)issues.push(f.label+' · 尚差 '+(limit-n)+f.unit)
    if(f.key==='poRpl'&&n>40)issues.push('RPL 超过 40% 上限')
   }else if(f.values){
    if(!Object.hasOwn(f.values,v)||f.key==='poAward'&&v==='other')issues.push('请复核 · '+f.label)
    else details.push(f.label+' · '+f.values[v])
    if(f.key==='poRoute'&&v==='other')issues.push('须核实该地区协议的额外年资和证据要求')
   }else if(materialField(f)){
    if(v==='yes')details.push(confirmed+' · '+f.label)
    else issues.push('未满足或缺件 · '+f.label)
   }else if(v!=='yes')issues.push('未确认 · '+f.label)
  }
  return {name,notes,links,issues,details,materials:materialRows(fields,p)}
 })
}
