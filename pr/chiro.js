import {programs} from './chiro-data.js'
const sections=['脊医原理','基础医学','神经及骨科','鉴别诊断与器官系统','影像诊断','放射实践','临床病例','手法技能','影像判读','放射摆位']
const forms={local:'Form A',foreign:'Form B',exam:'Form C',update:'Form D',board:'Form E'}
const routes={local:'澳新认可课程或当地无条件现行注册',foreign:'认可境外课程，豁免 Part 1',exam:'未认可课程，须个别审查',update:'境外学历，已有 CCEA 证明需更新',board:'仅按澳新注册局指令参加指定考试'}
const status={conditions:'有条件认可',teachout:'停招过渡，持续监测',historic:'历史课程'}
export function chiroFields({field,choose,min,yes,is,link,notes}){
 for(const page of ['skills-assessment-requirements','accredited-programs','recognised-programs','cultural-safety-training-for-chiropractors','assessment-forms-and-fees','review-and-appeal-policy','s/REVISED-16-Dec-2025-Desktop-Audit-Instructions_vFINAL.pdf','s/CCEA-Candidate-Guide-Web_vFinal.pdf','s/Individualised-Assessment-requirements-Dec-2025_vFINAL-xclz.pdf'])link('www.ccea.com.au/'+page)
 const date=(k,l,on)=>field(k,l,{date:true},on)
 const a=is('route','local'),c=is('route','exam'),d=is('route','update'),e=is('route','board'),stage=is('route','foreign','exam'),first=is('route','local','foreign','exam')
 const audit=is('route','local','foreign','exam','update')
 choose('route','能力评估依据',routes)
 choose('form','申报表格',forms)
 yes('citizen','申请人为非澳大利亚及非新西兰公民，申请移民评估',a)
 choose('localProof','Form A 豁免依据',{registered:'现行无条件澳新注册',recent:'近期澳新认可学历',pending:'须由 CCEA 确认是否另考'},a)
 yes('unrestricted','已核对澳新注册机构、现行效力及无条件状态',p=>a(p)&&is('localProof','registered')(p))
 yes('recent','已获确认该学历满足近期要求',p=>a(p)&&is('localProof','recent')(p))
 const education=p=>stage(p)||a(p)&&is('localProof','recent')(p)
 choose('program','毕业院校与校区 · 对照认可年段',{...Object.fromEntries(Object.entries(programs).map(([id,[name,start,end,flag]])=>[id,name+' · '+(start||'起始另核')+' – '+(end||'截至快照')+(flag?' · '+status[flag]:'')])),usOther:'其他 CCE-US 课程',other:'其他院校或历史课程'},education)
 date('graduate','脊医专业毕业日',education)
 yes('accredit','核对具体学位、校区与毕业时认可状态，含会员机构更新或个别决定',education)
 yes('prior','境外学历及前次 CCEA 成功评估证明已核实',d)
 date('priorDate','前次 CCEA 证明签发日',d)
 yes('direction','有澳洲或新西兰注册局书面指令',e)
 choose('directed','指定考试范围',{written:'笔试',osce:'OSCE',both:'笔试及 OSCE'},e)
 yes('directedPass','已核对指令要求的所有笔试结果',p=>e(p)&&is('directed','written','both')(p))
 yes('osce','已核对指令要求的所有 OSCE 结果',p=>e(p)&&is('directed','osce','both')(p))
 date('applied','本次申请日',audit)
 yes('identity','姓名一致或有变更证明，护照完整彩扫至少 300 DPI 或接受的澳新替代证明，另有附照证件及出生证或第二附照证件',audit)
 yes('receipt','已缴费并取得回执，第三方提前送达的材料已在回执后重送',audit)
 yes('translation','文件为英文或已递交原文及 NAATI 认可译员翻译件',audit)
 choose('degree','学历证明',{award:'有校印的毕业证书',letter:'校方确认颁证日期，成绩单证明完成要求'},first)
 yes('transcript','院校直送或授权核验含校印、完成声明、全部科目及成绩的正式成绩单',first)
 choose('practice','执业证明情况',{current:'现有注册',previous:'曾注册但现未注册',new:'新毕业且未注册',pending:'其他情况须确认替代文件'},p=>stage(p)||d(p))
 const registered=p=>(stage(p)||d(p))&&is('practice','current')(p)
 min('places','当前注册辖区数',1,'个',registered,undefined,1)
 min('letters','注册局直送有效 CoRS 或良好执业证明的辖区数',1,'个',registered,undefined,1)
 yes('history','所有前注册机构直送无纪律程序证明',p=>(stage(p)||d(p))&&is('practice','previous')(p))
 yes('college','院校直送无纪律程序证明',p=>(stage(p)||d(p))&&is('practice','new')(p))
 yes('boardScores','未参加 NBCE / CCEB 或已安排直送有关成绩，更新仅核新增考试',audit)
 choose('resume','脊医工作履历',{cv:'近十年履历，含岗位、起止、每周工时及雇主联系方式',new:'新毕业，无须履历'},first)
 yes('resumeUpdate','已提供上次评估以来的履历',d)
 for(const [i,l] of ['完整课程表、学期、临床实习、考核及假期','必修与选修逐科名称、学期、学习成果、每周内容及教材','各考核时间、形式、通过分及权重','师资、设施、实验室、教学资源及设备','临床模式、领域、场所、病种和逐段督导类型及级别','放射实训及小时数证明或声明','逐科映射澳新毕业能力标准，所有材料有版本信息','另行提交个别审查，已核对学历层级及 CCEA 决定'].entries())yes('map'+i,'Form C · '+l,c)
 yes('audit','已获 Stage 1 Desktop Audit 成功结果',audit)
 date('letter','Stage 1 结果函签发日',audit)
 date('stageDate','Stage 2 首次考期开始日',stage)
 date('last','末次参加评估日期',stage)
 const cst=p=>(stage(p)||e(p))&&p.gate_CCEA_last>='2026-06-01'
 date('lastBoard','指定考期日期',e)
 const training=p=>e(p)?p.gate_CCEA_lastBoard>='2026-06-01':cst(p)||stage(p)&&p.gate_CCEA_stageDate>='2026-06-01'
 choose('cst','文化安全培训（2026 年 6 月奥克兰场起）',{official:'已核验结业证明',scores:'逐项核对培训分数'},training)
 for(let i=1;i<=7;i++)min('cst'+i,'CST · '+(i===7?'期末考核':'单元 '+i),80,'%',p=>training(p)&&is('cst','scores')(p),100,0.01)
 choose('result','能力评估结果依据',{official:'已核验全部适用部分的官方通过证明',scores:'按分段成绩和参加次数核对'},stage)
 const score=p=>is('result','scores')(p)&&stage(p)
 min('basic','Part 1 基础笔试官方成绩',50,'%',p=>score(p)&&c(p),100,0.01)
 for(let i=1;i<=10;i++){
  const active=p=>score(p)&&(i>2||c(p)),label='Section '+i+' · '+sections[i-1]
  if(i>=7)yes('pass'+i,label+' 达到入门能力',active)
  else if(i>=3)min('mark'+i,label,50,'%',active,100,0.01)
  min('attempt'+i,label+' 参加次数',1,'次',active,3,1)
 }
 field('notified','Stage 2 结果通知日（可选）',{date:true,optional:true},stage)
 choose('challenge','另核复核或申诉期限',{skip:'无需核对',review:'首次复核',appeal:'复核后的申诉',misconduct:'纪律决定，另核程序'})
 const disputed=is('challenge','review','appeal','misconduct')
 date('received','收到原决定或复核结果日期',disputed)
 date('lodged','实际或计划递交日',disputed)
 notes.push('Form B 仅免 Part 1。Form C 个别审查与申请分开提交。Form D 仅更新，Form E 不替代移民评估。CCEA 不要求英语证明或工作推荐信，履历与执业注册另核。','课程表仅作线索，年份未细化到日的须核实当届认可。训练各单元及期末均至少 80%，可重考。')
}
const valid=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
function offset(s,months,days=0){
 const d=new Date(s),day=d.getUTCDate()
 d.setUTCMonth(d.getUTCMonth()+months,1)
 const end=new Date(d)
 end.setUTCMonth(end.getUTCMonth()+1,0)
 d.setUTCDate(Math.min(day,end.getUTCDate())+days)
 return d.toISOString().slice(0,10)
}
export function chiroChecks(get,issues,details){
 const route=get('route'),stage=['exam','foreign'].includes(route)
 if(['review','appeal','misconduct'].includes(get('challenge'))&&valid(get('received'))){
  const start=get('received'),end=offset(start,0,28),file=get('lodged')
  details.push('复核或申诉 · 20 个工作日或 28 个日历日，日历参考日 '+end+'。工作日须另核当地假日。决定后 10 个工作日或 14 个日历日通知。')
  if(valid(file)&&(file<start||file>=end))issues.push(file<start?'递交早于收到决定':'达到或超过 28 日边界，请核实工作日及实际送达时点')
 }
 if(route==='board'){
  issues.push('Form E 仅供指定考试，不能单独作为移民技能评估')
  return
 }
 if(!Object.hasOwn(forms,route))return
 const date=k=>valid(get(k))?get(k):''
 const applied=date('applied'),letter=date('letter'),first=date('stageDate'),last=date('last'),notice=date('notified')
 if(applied&&letter&&letter<applied)issues.push('结果函早于申请')
 if(letter)details.push('Stage 1 移民结果函三周年 · '+offset(letter,36)+'，另核函件所列效期')
 if(route==='update'&&date('priorDate')&&applied&&date('priorDate')>applied)issues.push('更新申请早于前次签发')
 if(stage||route==='local'&&get('localProof')==='recent'){
  const key=get('program')||'',grad=date('graduate'),row=Object.hasOwn(programs,key)?programs[key]:null
  if(grad&&letter&&grad>letter)issues.push('毕业时间在结果函之后，请核实完成学位要求日期')
  if(grad&&key.startsWith('us')&&grad>='2018-01-01'){
   details.push('CCE-US 自 2018-01-01 毕业起使用 Form C')
   if(route!=='exam')issues.push('CCE-US 毕业日不适用认可豁免，请使用 Form C')
  }else if(row&&grad){
   const [name,y,until]=row
   if(y&&grad.slice(0,4)<y||until&&grad>until){
    if(route!=='exam')issues.push(name+' · 毕业日超出表列认可区间，须核对当届证明或改走个别审查')
    else details.push('毕业日超出表列区间，按 Form C 核对')
   }else{
    const expected=key.startsWith('au')?'local':'foreign'
    details.push(name+' · 表列参考 '+forms[expected]+'，仅按毕业年段初筛')
    if(route!==expected)issues.push('与表列 '+forms[expected]+' 路径不符，请核对具体学位与个别决定')
   }
  }else if(!row&&key&&route!=='exam')issues.push('未列课程的认可豁免需由 CCEA 确认')
 }
 if((stage||route==='update')&&get('practice')==='current'){
  if(['places','letters'].some(k=>get(k)&&!Number.isInteger(+get(k))))issues.push('注册辖区数应为整数')
  if(get('places')&&get('letters')&&+get('places')!==+get('letters'))issues.push('注册辖区与直送证明覆盖数不一致，请逐一核实')
 }
 if(!stage)return
 if(get('practice')==='new'&&get('resume')==='cv')details.push('新毕业者可免履历')
 if(first&&applied&&first<applied)issues.push('首考早于申请')
 if(letter&&first){
  const limit=offset(letter,36)
  if(first<letter)issues.push('首考早于 Stage 1 结果函')
  if(first>=limit)issues.push('首考'+(first===limit?'正逢':'超过')+'结果函三周年，须确认有效性')
 }
 if(first&&last){
  if(last<first)issues.push('末次考期早于首考')
  const limit=offset(first,37),recent=offset(first,36)
  details.push('首考起三年参考日 '+recent+' · 候选人指南重考期限 '+limit)
  if(last>limit)issues.push('已超过首考后三年一个月，按指南须重考全部项目')
  else if(last>=recent)issues.push('不同文件的完成期限存在差异，须核实三年与三年一个月边界')
 }
 if(applied&&last){
  const limit=offset(applied,36)
  details.push('2025 年 12 月申请说明按流程开始后三年内完成。暂按申请日起算至 '+limit+'，实际起算点向 CCEA 确认')
  if(last>=limit)issues.push('按申请日起算已达到三年，请向 CCEA 核实起算日和完成期限')
  if(last>offset(applied,12))details.push('申请已超过十二个月，可能须补交期间材料')
 }
 if(get('result')==='scores'){
  let practical=false,written=route==='exam'&&get('basic')!==''&&+get('basic')<50
  for(let i=route==='exam'?1:3;i<=10;i++){
   const n=get('attempt'+i)
   if(n&&!Number.isInteger(+n))issues.push('Section '+i+' 参加次数须为整数')
   const fail=i>=7?get('pass'+i)==='no':i>=3&&get('mark'+i)!==''&&+get('mark'+i)<50
   if(fail&&+n===3)issues.push('Section '+i+' 已用尽三次机会，请联系 CCEA')
   if(fail&&i>=7)practical=true
   if(fail&&i<7)written=true
  }
  if(practical)details.push('实操未通过通常不能参加补充评估，请核对重考安排')
  else if(written&&notice&&[7,8,9,10].every(i=>get('pass'+i)==='yes'))details.push('仅笔试未通过可询问补充评估 · 通知后 28 天参考日 '+offset(notice,0,28))
 }
 if(notice){
  if(last&&notice<last)issues.push('结果通知早于末次参加日期')
  details.push('实操反馈请求参考日 '+offset(notice,0,7)+' · 首次复核日历参考日 '+offset(notice,0,28)+'，以最新政策和通知为准')
 }
}

export const chiroLine=v=>/^\s*(?:CCEA|脊医评估|脊醫評估)\s*[:：\- ]\s*(?:Stage|Part|Section|CST|Form|Application|Graduat|Result|申请日|申請日|毕业日|畢業日)/i.test(v)
export function chiroEvidence(text,p){
 const values=new Map(),issues=[],rows=[]
 const add=(k,v,line)=>{
  const set=values.get(k)||new Set()
  set.add(v)
  values.set(k,set)
  rows.push({key:k,value:v,line})
 }
 const dates={application:'applied','申请日':'applied','申請日':'applied',graduation:'graduate','毕业日':'graduate','畢業日':'graduate','stage 1 letter':'letter','stage 2 first':'stageDate','stage 2 last':'last','result notice':'notified'}
 for(const [i,v] of String(text||'').split(/\r?\n| · /).entries()){
  if(!chiroLine(v))continue
  const line=i+1,s=v.trim().replace(/^(?:CCEA|脊医评估|脊醫評估)\s*[:：\- ]\s*/i,'').replace(/\s+/g,' ')
  let m=s.match(/^Form\s*([A-E])$/i)
  if(m){add('form',Object.keys(forms)['ABCDE'.indexOf(m[1].toUpperCase())],line);continue}
  m=s.match(/^(.+?)(?: date)?[:： ]+(\d{4}[-/]\d{1,2}[-/]\d{1,2})$/i)
  if(m&&Object.hasOwn(dates,m[1].toLowerCase())){
   const date=m[2].split(/[-/]/).map(n=>n.padStart(2,'0')).join('-')
   if(valid(date)){add(dates[m[1].toLowerCase()],date,line);continue}
  }
  m=s.match(/^(CST (?:tutorial )?[1-6]|CST final|Part 1|Section [3-6])(?: score)?[:： ]+(\d+(?:\.\d{1,2})?)\s*%$/i)
  if(m&&+m[2]<=100){
   const key=m[1].toLowerCase()
   add(key==='part 1'?'basic':key.startsWith('cst')?'cst'+(key.endsWith('final')?7:key.at(-1)):'mark'+key.at(-1),String(+m[2]),line)
   continue
  }
  m=s.match(/^Section (10|[1-9]) attempts?[:： ]+(\d+)$/i)
  if(m){add('attempt'+m[1],String(+m[2]),line);continue}
  issues.push('CCEA 第 '+line+' 行格式或范围待核，未带入')
 }
 const inputs={}
 const labels={applied:'申请日',graduate:'毕业日',letter:'结果函签发日',stageDate:'首考日',last:'末次考期',notified:'结果通知日',form:'申报表格',basic:'基础笔试',cst7:'文化安全期末考核'}
 for(const [k,set] of values){
  const label=labels[k]||k.replace(/^attempt/,'参加次数 · Section ').replace(/^mark/,'临床笔试 · Section ').replace(/^cst/,'文化安全单元 ')
  const name='gate_CCEA_'+k,v=[...set][0]
  if(set.size>1)issues.push('CCEA · '+label+' 有冲突记录，须核对原件')
  else{
   inputs[name]=v
   if(p[name]&&String(p[name])!==v)issues.push('CCEA · '+label+' 与填写值不同')
  }
 }
 return {inputs,rows,issues}
}
