import {documentBreak} from './course-ledger.js'
import {provisionalFields,provisionalChecks} from './provisional.js'
import {trainingEvidence,trainingSummary,trainingLinks,sharedTrades} from './trade-evidence.js'
import {jrpGuide,jrpFields,checkJrp} from './job-ready.js'
import {tradeRef} from './trade-reference.js'
const base='https://www.tradesrecognitionaustralia.gov.au/'
export const guide=base+'download/238/australian-qualification-occupation/803/australian-qualification-occupation/pdf'
export {tradeRef}
export function tradeFields(x,{choose,yes,min,field,is,notes,links}){
 const {code,options,excluded}=tradeRef(x)
 const jrp=p=>p.traPath==='jrp'&&!excluded
 const os=p=>['os1','os2'].includes(p.traPath)
 const au=p=>p.traPath==='psa'||p.traPath==='msa'||p.traPath==='os2'||jrp(p)
 provisionalFields(x,options,{choose,yes,field,notes,links})
 trainingLinks(options,links)
 links.push(guide+(options?.length?'#page='+options[0][2]:''),jrpGuide)
 if(!options)notes.push('TRA 澳洲资格指南未匹配本职业代码。请直接核实所用 ANZSCO 版本和课程，不能套用近似职业。')
 else if(!options.length)notes.push('TRA 在 '+code+' 明列暂无当前资格，请联系 TRA 核实。')
 else{
  notes.push('TRA · '+code+' · 澳洲资格参考（非完整清单，旧版及其他相关资格需复核）')
  for(const [id,name,page] of options)notes.push(id+' · '+name+' · 第 '+page+' 页')
  for(const [id] of options)links.push('https://training.gov.au/training/details/'+id+'/summary')
  const kitchen=options.some(([id])=>id==='SIT40521')
  if(kitchen){
   notes.push('SIT40521 为 Kitchen Management，旧版 Commercial Cookery 对应 SIT40516。国家培训登记册列明替代等值，须另核 TRA 的实际认可。')
   if(code==='351311')notes.push('TRA 指南在主厨一栏将两种名称都列为 SIT40521。按证书原件和国家培训登记册核对，不自动改写。')
   links.push('https://training.gov.au/training/details/SIT40516/summary')
  }
  if(options.some(([id])=>sharedTrades(id).length>1))notes.push('不同工种可共用同一资格代码。需对照专业方向、学习单元和实际工作，不能只凭代号判定。')
  const list=Object.fromEntries(options.map(([id,title],i)=>[String(i+1),id+' · '+title]))
  choose('course','拟提交的资格（按证书代码及名称）',{...list,...(kitchen?{legacy:'SIT40516 · Commercial Cookery（旧版，另核）'}:{}),other:'其他或旧版资格',overseas:'海外资格',licence:'澳洲执照途径'},au)
  yes('equiv','另有资格等值、学习内容及对应工种依据',p=>au(p)&&is('course','other','overseas','legacy')(p))
 }
 if(excluded)notes.push('该持牌工种不能参加 JRP。另查 TRA 指定项目与发牌要求。')
 yes('osInterview','OSAP · 已核对独立英语技术面谈、雇主及第三方证据要求',os)
 if(excluded)yes('osPractice','OSAP 1 持牌工种 · 必须完成实操演示',p=>p.traPath==='os1'&&excluded)
 choose('osBasis','OSAP 2 · 申请依据',{vet:'相关澳洲 VET 资格',licence:'当前有效且无限制的指定澳洲职业执照',pending:'依据不足或待确认'},p=>p.traPath==='os2')
 yes('osRole','OSAP · 近三年的 12 个月为提名岗位本人带薪工作，非仅相邻工种',os)
 if(excluded)return
 jrpFields({field,yes,min,choose,links},jrp)
 notes.push('JRP · 按平均每周 38 小时折算，兼职按比例。仅核准工作计入。申请前同一现任雇主最多申报 3 个月，获批后依 TRA 调整的开始日计算，勿重复累加。')
 for(const [k,t] of [['psaDate','PSA 结果日'],['jreDate','JRE 申请日'],['jrpStart','TRA 确认的项目起算日（含获批提前起算）'],['jrpAt','项目核对日或完成日']])field(k,'JRP · '+t,{date:true},jrp)
 min('employers','JRP · 项目累计登记雇主数（最多 5）',1,'家',jrp,5)
 min('payWeeks','JRE · 各雇主最短连续薪酬证明周数',3,'周',jrp,160)
 min('prior','JRE · 申报提前起算的月数（没有填 0）',0,'个月',jrp,3)
 yes('priorProof','申请时已申报，与当时雇主一致，连续紧接申请且未用于 PSA，有起点、中间及最近薪酬证据',p=>jrp(p)&&+p.gate_TRA_prior>0)
 min('leave','JRP · 所有登记雇主累计休假周数',0,'周',jrp,160,0.1)
 choose('sub','JRP · 是否有分包工作',{yes:'有',no:'没有'},jrp)
 min('contract','分包 · 单一承包方全职等值月数',6,'个月',p=>jrp(p)&&is('sub','yes')(p),36)
 yes('sign','分包 · 承包方可签署工作核实和技能进展报告',p=>jrp(p)&&is('sub','yes')(p))
 yes('evr','已提交各雇主的工作核实报告（EVR）',jrp)
 yes('six','6 个月 · 工作确认及技能进展报告齐备',p=>jrp(p)&&+p.jrpMonths>=6)
 yes('jrwa','现场评估 · 确认表及评估时仍在登记单位工作',p=>jrp(p)&&+p.jrpMonths>=6)
 yes('final','12 个月 · 通过前置阶段并备妥最终工作确认表',p=>jrp(p)&&+p.jrpMonths>=12)
}
export function tradeChecks(x,p,get,issues,details){
 const {excluded,options}=tradeRef(x)
 const path=p.traPath
 provisionalChecks(x,p,get,issues,details,tradeRef(x))
 if(path==='msa'&&+p.currency>+p.fte&&p.fte)details.push('近期折算高于累计，请复核两项全职基准是否不同。')
 if(['os1','os2'].includes(path)&&p.currency&&p.fte&&+p.currency>+p.fte)issues.push('近三年经验不可大于累计经验')
 if(['os2','msa','jrp','psa'].includes(path)){
  const choice=get('course')
  const check=trainingEvidence(tradeRef(x),p.study,choice)
  if(check.expected)for(const row of trainingSummary(check)){
   if(!row.named||row.id!==check.expected)continue
   if(row.tally)details.push(row.name+' · '+row.tally)
   for(const reason of row.conflicts)issues.push(row.name+' · '+reason)
   for(const note of row.notes)details.push(row.name+' · '+note)
  }
  if(!check.expected&&check.documents.some(v=>v.versions.some(m=>m.conflict)))issues.push('学历材料版本与当前单元表不同，须复核对应版本')
  if(check.mismatch)issues.push('学历参考代码与所选资格 '+check.expected+' 不一致，请核原件及资格版本')
  if(!check.expected&&check.documents.some(d=>d.ambiguous))issues.push('有多个资格代码，请按证书分开核对学习单元')
  if(choice==='legacy'||options?.some(([id])=>id==='SIT40521')&&/\bSIT40516\b/i.test(p.study||''))issues.push('SIT40516 属旧版资格，请核实认可及专业内容')
  if(options?.some(([id])=>id==='SIT40521')&&/\bSIT40521\b.{0,45}Commercial Cookery|Commercial Cookery.{0,45}\bSIT40521\b/i.test(p.study||''))issues.push('SIT40521 代码与 Commercial Cookery 名称需比对证书原件')
  if(options?.[+choice-1])details.push('指南中有对应代码及名称，仍需核实版本、课程和证书')
  if(choice==='licence'&&path!=='os2')issues.push('不能仅以执照替代该途径要求的资格')
  if(choice==='overseas'&&path!=='msa')issues.push('单独的海外资格不能证明具备对应澳洲资格')
  if(path==='os2'&&choice&&get('osBasis')&&get('osBasis')!=='pending'&&(choice==='licence')!==(get('osBasis')==='licence'))issues.push('OSAP 2 资格与所选依据不一致')
 }
 if(path!=='jrp')return
 if(excluded){issues.push('TRA 明列该持牌职业不适用 JRP，不计算 JRP 达标结论');return}
 checkJrp(p,get,issues,details)
}
export function matchTraining(x,study){
 const text=String(study||'').normalize('NFKC').toUpperCase()
 return [...new Set((tradeRef(x).options||[]).map(([id])=>id).filter(id=>new RegExp('(?:^|[^A-Z0-9])'+id+'(?![A-Z0-9])').test(text)))]
}

export function tradeAward(x,study){
 const options=tradeRef(x).options||[]
 const ids=matchTraining(x,study)
 if(ids.length!==1)return null
 const files=String(study).normalize('NFKC').split(documentBreak).filter(file=>matchTraining(x,file).includes(ids[0]))
 if(files.length!==1)return null
 study=files[0]
 const check=trainingEvidence(tradeRef(x),study)
 if(trainingSummary(check).some(v=>v.named&&v.conflicts.length))return null
 if(check.documents.some(v=>v.codes.length>1||v.versions.some(m=>m.conflict)))return null
 const plain=s=>s.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 const raw=String(study||'').split(/\r?\n/).map(v=>v.replace(/^(?:qualification|course|program) (?:code|name|title)\s*[:：]\s*|^(?:课程|資格|資格證書|资格|課程)(?:代碼|代码|名稱|名称)\s*[:：]\s*/i,'').trim())
 const lines=raw.filter(v=>(' '+plain(v)+' ').includes(' '+ids[0].toLowerCase()+' '))
 const candidates=[...lines]
 if(lines.length===1&&plain(lines[0])===ids[0].toLowerCase()){
  const pos=raw.indexOf(lines[0])
  for(const i of [pos-1,pos+1])if(raw[i])candidates.push(lines[0]+' '+raw[i])
 }
 const hits=options.flatMap(([code,title],i)=>{
  if(code!==ids[0])return []
  if(!candidates.some(v=>plain(v)===plain(code+' '+title)||plain(v)===plain(title+' '+code)))return []
  return [{code,title,choice:String(i+1)}]
 })
 if(hits.length!==1||lines.length!==1)return null
 if(/\b(?:not awarded|not completed|not yet competent|not competent|withdrawn|fail(?:ed)?|pending|incomplete|in progress|currently studying|planned|expected|revoked|cancelled|NYC)\b|未完成|未取得|未通过|未通過|不及格|已撤销|在读|在讀|预计|預計/i.test(study))return null
 return hits[0]
}
