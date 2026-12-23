import {checkWindow,dayIndex} from './acs-days.js'
const root='https://www.acs.org.au/msa/information-for-applicants/occupations-anzsco-codes/'
export const acsFocus={
 135111:'组织技术战略、投资组合、治理及资源决策',
 135112:'信息系统项目范围、工期、成本、风险及交付',
 135199:'技术服务管理职能，需排除有更具体管理类别的岗位',
 223211:'ICT 培训需求、课程设计、授课与学习评估',
 224114:'数据收集清洗、分析解释及可视化交付',
 224115:'统计建模、机器学习、实验验证及预测',
 224999:'仅限数据科学家方向，另核适用代码版本及签证',
 261111:'业务流程、需求调研、功能规格及验收',
 261112:'系统约束分析、方案设计、系统集成与改进',
 261211:'多媒体交互、数字内容及视听功能实现',
 261212:'网站及网络应用的实现、整合、维护与测试',
 261311:'用户需求分析、系统规格及程序实现',
 261312:'将规格转为代码、维护与调试程序、编写技术文档',
 261313:'软件架构与设计、工程实现、系统集成及验证',
 261314:'测试计划、用例、缺陷复现及验证修复',
 261315:'安全控制工程实施、自动化、验证及维护',
 261316:'交付流水线、基础设施自动化与运行可靠性',
 261317:'经授权的安全测试、风险报告及修复验证',
 261399:'其他软件及应用编程职责，先排除更具体的编程类别',
 262111:'数据库设计与实施、性能、备份恢复及权限管理',
 262112:'信息安全策略、风险与技术防护，核实代码版本',
 262113:'服务器、操作系统、账户、备份及运维管理',
 262114:'网络安全治理、风险评估、合规和审计',
 262115:'安全咨询、控制审查和改进建议',
 262116:'安全事件监测、分析研判与响应',
 262117:'安全架构设计、控制选型及系统安全规划',
 262118:'安全运营协调、事件处置流程与资源调度',
 263111:'网络与系统设计、配置集成及性能验证',
 263112:'网络日常运行、设备配置、故障排查与维护',
 263113:'网络需求、容量、性能与改进方案分析',
 263211:'ICT 质量体系、标准、流程审查及持续改进',
 263212:'技术支持流程、复杂故障定位与解决方案',
 263213:'系统级测试、集成验证及缺陷诊断',
 263299:'其他专业支持或测试工作，核实更具体类别是否适用',
 313113:'网站运行、访问控制、维护、发布及性能管理'
}
const isData=c=>['224114','224115','224999'].includes(c)
const isCyber=c=>['261315','261317','262114','262115','262116','262117','262118'].includes(c)
export const acsLink=c=>root+(isData(c)?'data-science':isCyber(c)?'cyber-security-occupations':'information-technology')+'.html'
export const thresholds={b3:33,d1:100,d2:50,pg:50,au12:67}
export function acsFields(x,{field,choose,yes,min,is,notes,links}){
 const c=x.codes[2022]||x.codes[2013]
 links.push(acsLink(c),'https://www.acs.org.au/msa/infohub/skill-level-requirement-met-date.html')
 notes.push('ACS · '+c+' 职责核对重点 · '+acsFocus[c]+'。需结合实际专业层级、职责深度与材料，关键词仅作线索。')
 if(isCyber(c)||c==='261316')notes.push('可另核 ACS 接受的厂商认证作为补充材料，不能替代工作或学历条件。')
 const date=(k,label,when)=>field(k,label,{date:true},when)
 const study=p=>['general','post'].includes(p.acsPath)
 const work=p=>['general','rpl'].includes(p.acsPath)||p.acsPath==='post'&&p.post==='days'
 const rpl=p=>p.acsPath==='rpl'
 date('submission','ACS 递交日或拟递交日（用于回溯）',p=>study(p)||rpl(p))
 yes('identity','有两份带照片的身份证明及适用的更名证明（无需上传）')
 yes('core','已核对成绩单、逐科大纲、资格等值及提名职业核心内容',study)
 choose('research','学历中的研究部分',{none:'无论文或研究项目',project:'包括研究项目或论文',thesis:'主要通过论文完成'},study)
 yes('abstract','有摘要，首页注明院校、发表或完成日期及相关 IT 比例和内容',p=>study(p)&&is('research','project','thesis')(p))
 if(!isData(c)){
  const pg=p=>study(p)&&is('study','pg','au12','auPg')(p)
  const local=p=>pg(p)&&(p.aus==='yes'||p.acsPath==='post'||is('study','auPg','au12')(p))
  min('units','澳洲研究生课程科目总数',12,'门',local,500)
  choose('duration','澳洲研究生课程时长依据',{sem:'学期',months:'全日制等值月数'},local)
  min('semesters','课程总学期数',3,'学期',p=>local(p)&&is('duration','sem')(p),100)
  min('length','课程总全日制等值月数',18,'个月',p=>local(p)&&is('duration','months')(p),240)
  choose('ictTime','ICT 学习时长依据',{sem:'学期',months:'全日制等值月数'},local)
  min('ictSemesters','ICT 内容学期数',2,'学期',p=>local(p)&&is('ictTime','sem')(p),100)
  min('ictLength','ICT 全日制等值月数',12,'个月',p=>local(p)&&is('ictTime','months')(p),240)
  yes('basis','已核实 ACS 认可课程或 Seoul Accord 状态、专业方向及毕业年份',p=>study(p)&&is('study','accredited')(p))
 }
 yes('level','各段均在年满 18 岁后开始，薪酬与专业层级匹配，已排除无薪及部分带薪假',work)
 yes('concurrent','重叠工作只申报适用岗位，已按角色、地点与起止日拆分证明',work)
 links.push('https://www.acs.org.au/msa/infohub/statutory-declarations-and-affidavits.html')
 acsProofFields({yes,min,work,is})
 notes.push('混合经历请展开工作记录，逐段选择证明类型并核实材料。其他类型的确认适用于全部申报工作。可在工作明细逐段对照共事、客户证明及见证日期。声明能否获接受仍由 ACS 核实。')
 choose('academic','是否含教学或研究经历',{no:'不含',teach:'教学',research:'研究',both:'两者都有'},work)
 yes('teach','认可机构内的认可 IT 课程，层级相当于 AQF Diploma 或以上',p=>work(p)&&is('academic','teach','both')(p))
 yes('separate','已剔除纯论文工作，另有导师说明其他研究内容',p=>work(p)&&is('academic','research','both')(p))
 min('postDays','毕业后去重且已核实的相关带薪工作日历天数',365,'天',p=>p.acsPath==='post'&&p.post==='days',60000)
 date('pyDate','ACS Professional Year 完成日',p=>p.acsPath==='post'&&p.post==='py')
 choose('recent','RPL · 最近合资格工作',{current:'仍在职',past:'已结束'},rpl)
 date('recentEnd','最近合资格工作结束日',p=>rpl(p)&&is('recent','past')(p))
 choose('reports','RPL · 两份工作报告类型',{project:'项目',other:'非项目岗位，需详列经历与挑战'},rpl)
 for(const n of [1,2]){
  date('project'+n,'项目 '+n+' 完成日（顺序不限）',p=>rpl(p)&&is('reports','project')(p))
  date('current'+n,'专业时效性证明 '+n+' 完成日',rpl)
 }
}
export function acsDetails(p,get,issues,details){
 const at=get('submission')
 if(['general','post'].includes(p.acsPath)){
  if(get('research')==='thesis')issues.push('研究型学位须按论文及研究成果审查，不能仅凭学分判定')
  if(get('study')==='short')issues.push('不足一年文凭未达到 ACS 的 ICT 学习时长')
  if(get('study')==='accredited')issues.push('认证不保证职业密切相关性，另核核心内容及 ACS 认定')
  if(['auPg','au12'].includes(get('study'))&&p.aus!=='yes')issues.push('所选研究生分支须核对澳洲学历')
  if(get('study')==='au12'&&get('units')&&+get('units')!==12)issues.push('12 科分支与科目数不符')
  if(['auPg','pg'].includes(get('study'))&&+get('units')===12&&(p.aus==='yes'||p.acsPath==='post'||get('study')==='auPg'))issues.push('澳洲研究生仅 12 科，须按 67% 参考线复核')
  if(get('study')==='auPg'&&+get('units')>12)issues.push('非标准两年课程须另核两年等值、课程时长与实际 ICT 内容')
  for(const [base,part,unit] of [['length','ictLength','months'],['semesters','ictSemesters','sem']]){
   if(get('duration')===unit&&get('ictTime')===unit&&get(base)&&get(part)&&+get(part)>+get(base))issues.push('ICT 学习时长不能超过课程总时长')
  }
 }
 if(p.acsPath==='post'&&p.post==='py'&&dayIndex(get('pyDate'))!==null&&dayIndex(at)!==null&&get('pyDate')>at)issues.push('递交时 Professional Year 尚未完成')
 if(p.acsPath!=='rpl')return
 const window=(value,y,label)=>{
  const status=checkWindow(value,at,y)
  if(status==='missing')return
  if(status==='within')details.push(label+' · 在近 '+y+' 年内')
  else issues.push(label+' · '+({expired:'超过 '+y+' 年',boundary:'处于 '+y+' 年边界，须复核',future:'晚于递交日'})[status])
 }
 if(get('recent')==='past')window(get('recentEnd'),2,'最近工作')
 if(get('reports')==='project'){
  const dates=[get('project1'),get('project2')].filter(v=>dayIndex(v)!==null).sort()
  if(dates.length===2){window(dates[0],4,'较早项目');window(dates[1],2,'最近项目')}
 }
 for(const n of [1,2])window(get('current'+n),2,'时效性证明 '+n)
}

// Keep inference separate from the user's confirmed fields. Unclassified ICT
// content can change both numerator and denominator in the related-content test.
export function sensitivity(summary){
 const {total,computing,possible,specific,undecided=0,unknownDirect=0,unknownUnclear=0}=summary
 if(!total||summary.conflicts||summary.unresolved||summary.review?.issues.length)return null
 const maxDenominator=computing+possible
 const lowest=computing+possible-unknownDirect
 const highest=computing+unknownDirect+unknownUnclear
 // Known related but ICT-unknown subjects increase the ratio if included.
 const lower=lowest?specific/lowest:unknownDirect?1:null
 const upper=highest?(specific+undecided+unknownDirect+unknownUnclear)/highest:maxDenominator?0:null
 const check=(part,whole,cut)=>part*100+1e-9>=whole*cut
 const scenarios=Object.entries(thresholds).map(([key,cut])=>{
  const band=n=>check(n,total,cut)?'主修':!key.startsWith('d')&&check(n*3,total,cut*2)?'辅修':'低于参考线'
  return {key,cut,low:band(computing),high:band(maxDenominator)}
 })
 return {lower,upper,scenarios,required:computing?Math.max(0,0.65*computing-specific):null,
  state:!computing?'未能计算':lower>=0.65?'达到参考线':upper<0.65?'低于参考线':'取决于待核内容'}
}

// The single-mode form and the mixed ledger share the same evidence requirements.
export function acsProofFields({yes,min,work,is}){
 yes('external','每组付款凭证至少一种来自雇主以外（如银行入账或官方税务记录）',p=>work(p)&&is('mode','staff','agency','unavailable')(p))
 yes('agency','派遣期间由实际接收工作单位提供证明',p=>work(p)&&is('mode','agency')(p))
 const declaration=p=>work(p)&&is('mode','self','unavailable')(p)
 const colleague=p=>work(p)&&is('mode','unavailable')(p)
 const business=p=>work(p)&&is('mode','self')(p)
 const contract=p=>work(p)&&is('mode','self','freelance')(p)
 yes('declaration','每份法定声明或宣誓书均由授权见证人当面见证签署，注明见证措辞、签名、地点及日期，非仅认证副本',declaration)
 yes('unaltered','声明书签署与见证同日，见证后未改动，职责为原创描述',declaration)
 yes('refusal','有公司正式信函或官方邮件解释无法出具工作证明的原因',colleague)
 yes('supervisor','声明书由同机构经理或主管同事亲自撰写，全程共事并直接观察日常职责，非本人撰写或仅附议',colleague)
 yes('relationship','声明书列出双方工作关系、同事全名、职称及现用联系方式',colleague)
 yes('refereeService','有同事的公司抬头在职证明或离职证明，载有入职日及适用的离职日',colleague)
 yes('applicantService','有本人的在职或服务证明，列明入职日及适用的离职日',colleague)
 yes('refDetails','声明书载有公司名称、地址、网址、本人姓名、出具日、各岗位起止日、地点、职称、雇佣性质、最低周工时、税前年薪、福利及逐项职责',colleague)
 yes('owner','本人经营或合伙经营，亲自撰写的法定声明书列明自雇起止、职业、身份、工作内容及适用的员工人数和职业',business)
 yes('businessRegistration','企业登记证明覆盖全部申报的自雇期间',business)
 yes('businessLetter','会计师或法律代表的抬头证明列明企业名称及性质、本人姓名和角色、连续自雇时长',business)
 yes('contracts','有自雇补充材料，例如客户或供应商合同',business)
 yes('clients','客户抬头证明列明工作内容、日期和每周最低工时，覆盖全部申报期间',contract)
 yes('income','持续收入凭证可核对，例如客户发票与对应银行流水或正式税务记录',contract)
 const employee=p=>work(p)&&is('mode','staff','agency','unavailable')(p)
 min('start','每段受雇开始时最少薪资凭证种类',2,'种',employee)
 min('end','每段结束时或仍在职近期最少薪资凭证种类',2,'种',employee)
 yes('reference','工作证明载有期间、雇佣性质、周工时、报酬与职责',p=>work(p)&&is('mode','staff','agency')(p))
}
