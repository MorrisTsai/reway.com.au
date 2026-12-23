import {materialField,confirmed,materialRows} from './materials.js'
import {checkedInputs} from './assessment-dates.js'
import {sidMonths} from './sid-work.js'
import {sidList} from './sid-list.js'
import {dayIndex} from './acs-days.js'
const law='https://www.legislation.gov.au/F2018L00294/latest/text'
const guide='https://www.tradesrecognitionaustralia.gov.au/download/453/temporary-skills-shortage-skills-assessment-program-guidelines/826/temporary-skills-shortage-applicant-guidelines/pdf'
const immigration='https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skills-in-demand-visa-subclass-482/specialist-skills-stream'
const table='https://www.tradesrecognitionaustralia.gov.au/temporary-skills-shortage-program-nominated-occupations-countries-and-sars'
const places={Bangladesh:'孟加拉国',Brazil:'巴西',China:'中国大陆',Fiji:'斐济','Hong Kong':'中国香港',India:'印度',Macau:'中国澳门',Nepal:'尼泊尔',Pakistan:'巴基斯坦','Papua New Guinea':'巴布亚新几内亚',Philippines:'菲律宾','South Africa':'南非',Thailand:'泰国',Vietnam:'越南',Zimbabwe:'津巴布韦',other:'以上均不属于'}
const selected=p=>p.sidReview==='yes'
export function sidGroup(x){
 const code=x.codes?.['2022'],row=sidList[code]
 if(!row||!x.visas?.includes('482'))return
 const {item,title,countries,authority,traCode}=row
 const tra=authority==='TRA',licensed=['341111','341112'].includes(code)
 const notes=['仅核对 482 主申请人指定职业评估。IMMI 18/039 第 '+item+' 项 · '+title+'（'+code+'）。按提名职业名称核实，代码仅供参考。与其他签证职业评估分开。',
 tra?'TRA · SID 或 TSS Skills Assessment。持任一本下列护照时请选该签发地，无需护照号。'+countries.map(k=>places[k]).join('、')+'。':'VETASSESS · Skills Assessment for General Professional Occupations。适用所有护照，另核豁免。']
 if(tra)notes.push('路径 1 · 提名职业有薪全职等值经验，有相关正规培训至少 '+(licensed?4:3)+' 年，无培训至少 '+(licensed?6:5)+' 年。路径 2 · 另核澳洲资格或适用执照和工作证据。')
 if(traCode&&traCode!==code)notes.push('代码差异 · 法规 '+code+'，TRA 网页 '+traCode+'。先核实提名与受理代码，不能直接替换。')
 if(licensed)notes.push('电工属于 TRA 持牌工种。若护照未列入本项，须向内政部及 TRA 核实强制评估适用范围。')
 const fields=[{key:'sidReview',label:'是否核对 482 主申请人的职业评估？',values:{yes:'是',no:'跳过'}}]
 function add(key,label,when=selected,opts={}){fields.push({key:'sid'+key,label,when,...opts})}
 add('Application','482 签证申请日（或预计日期）',selected,{date:true})
 if(tra)add('Passport','护照签发地（多本时优先选本项列出的签发地）',selected,{values:places})
 const covered=p=>selected(p)&&(!tra||countries.includes(p.sidPassport))
 const claim=k=>p=>covered(p)&&p.sidClaim===k
 const values={none:'不主张豁免，核对评估',current:'现持签证及在澳任职',sponsor:'境外公司及关联提名',...tra?{study:'相关资格与培训地点',licence:'法定执业要求',osap:'已达 OSAP 标准'}:{salary:'相关资格、高收入及认可担保人'}}
 add('Claim','本次核对哪一项豁免依据？可切换逐项检查',covered,{values})
 add('Visa','目前持有 457、482 TSS 或 482 SID',claim('current'))
 add('Primary','获该签证时满足主申请条件',claim('current'))
 add('Same','目前在澳大利亚从事本次提名的同一职业',claim('current'))
 add('Overseas','受雇于在境外已有实际业务的公司，工作与提名职业相同或相近',claim('sponsor'))
 add('Linked','提名方是该公司或其关联实体，且是标准商业担保人',claim('sponsor'))
 add('Award','持有与提名职业相关、符合 ANZSCO 对应水平的资格',claim(tra?'study':'salary'))
 if(tra){
  add('Study','取得该资格的课程或培训已成功完成，完成地点为',claim('study'),{values:{Australia:'澳大利亚',...places,other:'其他已确认未列入该项的境外国家或特别行政区'}})
  add('Required','从事该职业必须持有执照、注册或会员资格',claim('licence'))
  add('Granted','已获上述所需执照、注册或会员资格',claim('licence'))
  add('Osap','有证据证明该提名职业已达到 TRA OSAP 标准',claim('osap'))
 }else{
  add('Income','预计年收入（澳元）',claim('salary'),{unit:' AUD',max:99999999,min:180000})
  add('Accredited','由内政部认可的 accredited 标准商业担保人提名',claim('salary'))
 }
 add('Status','该提名职业的指定类型评估进度',claim('none'),{values:{positive:'已有正面结果',pending:'已启动评估，待结果',prepare:'准备申请',negative:'未通过'}})
 const status=k=>p=>claim('none')(p)&&p.sidStatus===k
 add('Reference','递交签证申请时已有评估参考号并可在申请表填写（请勿输入号码）',p=>status('positive')(p)||status('pending')(p))
 add('Started','评估实际启动日期（非预约日期）',status('pending'),{date:true})
 add('Result','正面评估日期',status('positive'),{date:true})
 if(tra){
  const preparing=p=>status('pending')(p)||status('prepare')(p)
  add('Basis','澳洲资格或执照依据',preparing,{values:{none:'无相关澳洲 VET 资格或指定执照 · 路径 1',vet:'相关澳洲 VET 资格 · 路径 2',...(licensed?{licence:'当前有效、无限制的指定澳洲执照 · 路径 2'}:{})}})
  const one=p=>preparing(p)&&p.sidBasis==='none'
  const two=p=>preparing(p)&&(p.sidBasis==='vet'||licensed&&p.sidBasis==='licence')
  add('Training','是否有相关正规培训？',one,{values:{yes:'有',no:'无'}})
  add('Months','提名职业有薪全职等值工作（整月）',one,{unit:'个月',max:960,min:p=>sidMonths(code,p.sidTraining)})
  add('Qualification','已备妥澳洲资格及成绩证明或适用的执照证明',two)
  add('Related','有提名或直接相关工作证明及雇主或推荐人证据，已向 RTO 核实要求',two)
  add('Employment','有工作职责、期间、时数及薪酬证据供 RTO 核实',preparing)
  add('Interview','可用英语参加技术面试，不使用口译员',preparing)
  if(licensed)add('Practical','已准备参加强制实操演示',one)
 }
 return {name:'482 · '+authority+' 强制评估与豁免',sid:true,notes,links:tra?[law,table,guide,immigration]:[law,immigration],fields,row,licensed,code}
}

export function sidCheck(g,submitted){
 const {errors,values:p}=checkedInputs(g.fields,submitted)
 const {name,notes,links,fields,row,licensed}=g
 const issues=[],details=[],result={name,notes,links,issues,details,materials:materialRows(fields,p)}
 const {countries,traCode}=row
 for(const f of fields){
  if(f.when&&!f.when(p))continue
  if(errors.has(f.key)){issues.push(errors.get(f.key));continue}
  const v=p[f.key]
  if(v==null||!String(v).trim()){issues.push('待核 · '+f.label);continue}
  if(f.date){
   if(dayIndex(v)==null)issues.push('日期无效 · '+f.label)
   else details.push(f.label+' · '+v)
  }else if(f.unit){
   const min=typeof f.min==='function'?f.min(p):f.min
   details.push(f.label+' · '+v+f.unit+(Number.isFinite(min)?'，至少 '+min+f.unit:''))
   if(+v<min)issues.push(f.label+' · 尚差 '+(min-v)+f.unit)
  }else if(f.values){
   if(!Object.hasOwn(f.values,v))issues.push('选项无效 · '+f.label)
   else details.push(f.label+' · '+f.values[v])
  }else if(materialField(f)){
   if(v==='yes')details.push(confirmed+' · '+f.label)
   else issues.push('未满足或缺件 · '+f.label)
  }else if(v!=='yes')issues.push('未确认 · '+f.label)
  else details.push('已自报 · '+f.label)
 }
 const date=p.sidApplication
 if(dayIndex(date)==null)return result
 if(date<'2024-12-14'){issues.push('申请日早于本版适用日期，请核实当时法规');return result}
 if(traCode&&traCode!==g.code)issues.push('须确认 Cabinetmaker 受理代码')
 if(countries&&!countries.includes(p.sidPassport)){
  if(Object.hasOwn(places,p.sidPassport)){
   details.push('该签发地未列入第 6 条本项，未触发本表指定评估。仍须核实其他护照、签证及执业要求。')
   if(licensed)issues.push('电工请另向内政部和 TRA 确认是否须评估')
  }
  return result
 }
 if(p.sidClaim!=='none'){
  if(p.sidClaim==='study'&&countries?.includes(p.sidStudy))issues.push('培训地点列入本职业名单，不符合此项地点条件')
  if(!issues.length)details.push('所选第 7 条豁免条件按自报均符合，须提交证据由内政部确认。')
  else issues.push('尚未确认豁免，请补证、核对其他依据或选择不主张豁免。')
  return result
 }
 details.push('按所填资料须核对 '+row.authority+' 指定评估。')
 const pending=p.sidStatus==='pending'
 const when=pending?p.sidStarted:p.sidResult
 const event=pending?'评估启动':'评估'
 if((p.sidStatus==='positive'||pending)&&dayIndex(when)!=null){
  const start=(Number(date.slice(0,4))-3)+date.slice(4)
  if(when>=date)issues.push(event+'须在申请日之前')
  else if(dayIndex(start)==null&&when===start.slice(0,8)+'28')issues.push('闰日边界须核实三年起算日')
  else if(when<start)issues.push(event+'早于申请日前三年窗口')
  else details.push(pending?'评估启动日期在申请日前三年内，须保留启动凭据并跟进结果。':'评估日期在申请日前三年内，另核结果信有效期。')
 }
 if(pending||p.sidStatus==='prepare'){
  issues.push(pending?'尚无正面结果，须跟进评估决定。':'尚未启动评估。须在递交前启动并在递交时提供评估参考号，不能事后补填。')
  if(countries&&['vet','licence'].includes(p.sidBasis))details.push('路径 2 由 RTO 核实技能与工作证据，不套用路径 1 年限。')
 }else if(p.sidStatus==='negative')issues.push('负面结果不可作为正面评估')
 return result
}
