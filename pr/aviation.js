import {dayIndex} from './acs-days.js'
export const sources=["https://www.casa.gov.au/licences-and-certificates/pilots/pilot-licences/military-and-international-licences/apply-skills-assessment","https://www.casa.gov.au/skills-assessment-purpose-migration-application-form","https://www.casa.gov.au/licences-and-certificates/english-language-standards-flight-crew/aviation-english-language-proficiency","https://www.casa.gov.au/operations-safety-and-travel/aviation-safety-and-security-pilots/security-requirements-pilots"]
const category=x=>x.codes['2013']==='231114'?'H':'A'
const labels={A:'固定翼飞机',H:'直升机'}
const iso=n=>new Date(n*86400000).toISOString().slice(0,10)
function shift(s,y){
 const d=new Date(s),m=d.getUTCMonth()
 d.setUTCFullYear(d.getUTCFullYear()+y)
 if(d.getUTCMonth()!==m)d.setUTCDate(0)
 return d.toISOString().slice(0,10)
}
const roles=['Dual','Co-pilot','ICUS','PIC']
export const hours=[...['Day','Night'].flatMap(t=>roles.map(r=>t+' '+r)),'Instrument flight time','Instrument ground time','Instructor flight time single engine','Instructor flight time multi engine']
const checks={caService:'有航空雇主推荐信或服务证明，已核实任职与中断日期',caLog:'有对应工作飞行日志认证页，排除个人飞行、训练及空档',caRight:'已核实当时具备相应专业驾驶资格及当地权限'}
export function aviationFields(x,{choose,field,min,yes,is,notes,links}){
 links.push(...sources)
 const date=(k,t,when)=>field(k,t,{date:true},when)
 const role=labels[category(x)]
 date('submission','Form 79 送件日或模拟日')
 yes('visa','已核对适用技术或雇主提名签证清单')
 choose('category','CASA Part 61 执照类别',labels)
 date('issue','对应 CASA 执照签发日')
 date('qualified','本次适用专业驾驶资格取得日，境外转换须核实原资格认可日')
 yes('flight','已核对'+role+'等级、限制、近期经历与专业受雇权限')
 yes('medical','持有效 Class 1 航空体检证书，符合限制条件')
 date('medicalEnd','Class 1 证书有效至')
 date('elp','航空英语 AELP 评估日')
 choose('card','航空安全背景审查证明',{ASIC:'ASIC',AVID:'AVID'})
 date('cardEnd','背景审查证明有效至')
 choose('airport','在安保管制机场飞行、须无陪同进入其安全区域或未满 18 岁',{yes:'是',no:'否'})
 yes('post','送件前紧接至少五年从事取得资格后的对应职业飞行，已核实各段证据')
 yes('logs','工作飞行日志开页及最后填妥页齐全')
 yes('copies','各段工作证明、日志等为认证副本，附英文或英文译本')
 yes('contact','已有 ARN，联系方式最新，myCASA 79 表英文填写完整，已核对声明及雇主查证授权')
 choose('third','需向第三方披露申请信息',{yes:'是',no:'否'})
 yes('release','已核对联系人及 release of information 授权',is('third','yes'))
 hours.forEach((t,i)=>min('h'+i,(i<8?role:'其他')+' · '+t+'（无则填 0）',0,'小时',undefined,undefined,0.01))
 notes.push('境外执照须先转换。背景审查、工作权限及各项证明须由 CASA 确认。仅填写日期与分类，不要提交 ARN、证件号或体检报告。','日志按表 79 第 5 或 6 项及第 7 项分类。仪表、教员与其他飞行可能重叠，不相加。未设自行推算的飞行时数或学历门槛。')
}
export function aviationChecks(x,p,get,issues,details){
 const s=get('submission'),valid=v=>dayIndex(v)!==null
 if(get('category')&&get('category')!==category(x))issues.push('执照类别与提名不符 · '+labels[category(x)])
 if(get('airport')==='yes'&&get('card')==='AVID')issues.push('AVID 不授予安全区域通行权限，核对 ASIC')
 if(valid(s)){
  for(const [k,t] of [['issue','CASA 执照'],['qualified','驾驶资格'],['elp','AELP']])if(valid(get(k))&&get(k)>s)issues.push(t+' 日期晚于送件日')
  for(const [k,t] of [['medicalEnd','Class 1'],['cardEnd','背景审查']])if(valid(get(k))&&get(k)<s)issues.push(t+' 在送件日已过期')
  if(valid(get('qualified'))&&get('qualified')>shift(s,-5))issues.push('对应资格取得后未满五年')
  if(valid(get('issue'))&&valid(get('qualified'))&&get('qualified')<get('issue'))details.push('早于现有执照的经历须核原资格、转换及认可依据')
 }
 if(p.aviation&&!/^[456]$/.test(p.aviation))issues.push('AELP 仅接受 4、5、6 级')
 if(+p.aviation===6)details.push('AELP 6 级无定期复评期限')
 if(valid(get('elp'))&&[4,5].includes(+p.aviation)){
  const end=shift(get('elp'),+p.aviation===4?3:6)
  details.push('AELP 复评节点 '+end)
  if(valid(s)&&s>=end)issues.push('AELP 已到复评节点，请核实有效记录')
 }
 const parts=hours.map((_,i)=>get('h'+i))
 if(parts.slice(0,8).every(v=>v!==''&&v!=null&&+v===0))issues.push('所选类别昼夜飞行均为零，请核对职业飞行记录')
 if(parts.some(v=>v!==''&&v!=null&&!/^\d+(?:\.\d{1,2})?$/.test(v)))issues.push('飞行小时数须为非负数，最多两位小数')
}

export function aviationConfig(x,p){
 const date=p.gate_CASA_submission,qualified=p.gate_CASA_qualified
 const end=dayIndex(date),q=dayIndex(qualified)
 return {date,qualified,role:category(x),q,end,first:end!==null?dayIndex(shift(date,-5)):null}
}
function hint(text){
 const a=/\b(?:aeroplane|airplane|fixed[ -]wing|CPL\(A\)|ATPL\(A\))|固定翼|飞[机機]驾驶员|飛機駕駛員/i.test(text)
 const h=/\b(?:helicopter|rotorcraft|CPL\(H\)|ATPL\(H\))|直[升昇][机機]/i.test(text)
 return a&&h?'mixed':a?'A':h?'H':''
}
export function aviationJob(j,c,reasons,confirmed){
 const alerts=reasons.filter(v=>v!=='工时或薪资冲突')
 const found=hint(j.body),start=dayIndex(j.startDay),last=j.current&&confirmed&&c.end!==null?c.end-1:dayIndex(j.endDay)
 if(c.first===null||c.q===null)alerts.push('须核送件日与取得资格日')
 if(start===null||last===null||last<start)alerts.push('须核实际起止日或确认在职')
 if(j.caRole!==c.role)alerts.push('工作类别与提名不符或待核')
 if(j.caRole&&found&&found!==j.caRole&&j.caMixed!=='yes')alerts.push('类别冲突，须拆分或确认原文')
 if(j.relevant!=='yes')alerts.push('须确认相应职业驾驶职责')
 for(const [k,v] of Object.entries(checks))if(j[k]!=='yes')alerts.push('待核 · '+v)
 const from=start!==null&&c.q!==null?Math.max(start,c.q):null
 const until=last!==null&&c.end!==null?Math.min(last,c.end-1):null
 if(from!==null&&until!==null&&from>until)alerts.push('没有取得资格后、送件前的经历')
 const complete=from===null?null:new Date(from*86400000)
 const firstMonth=complete?complete.getUTCFullYear()*12+complete.getUTCMonth()+(complete.getUTCDate()===1?0:1):null
 return {found,start,last,from,until,firstMonth,alerts}
}
export function aviationControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','CASA · 逐段职业飞行')
 const field=(k,t,values={'':'待核',yes:'是',no:'否'})=>control(d,t,values,o[k],v=>change(o,k,v))
 const role=field('caRole','实际工作飞行类别',{'':'待核',...labels,other:'其他或非职业飞行'})
 const docs=Object.entries({...checks,caMixed:'如有跨类线索，已逐项区分机种和日期'}).map(([k,t])=>[k,field(k,t)])
 for(const el of [...Object.values(periods),ongoing,role].filter(Boolean))el.addEventListener(['number','textarea'].includes(el.type)?'input':'change',()=>{
  for(const [k,input] of docs)o[k]=input.value=''
  change(o,'caLog','')
 })
}
const subjects=[
 ['航空法',/air law|aviation law|航空法/i],['气象',/meteorology|航空[气氣]象/i],['领航',/air navigation|flight navigation|航空[导導]航/i],['飞行原理',/principles of flight|aerodynamics|飛行原理|飞行原理/i],['飞行性能与计划',/flight planning|flight performance|[飞飛]行[计計][划畫]/i],['人为因素',/human factors|人[为為]因素/i],['航空器知识',/aircraft systems|aircraft general knowledge|航空器系[统統]/i],['仪表飞行',/instrument flying|instrument flight|[仪儀]表[飞飛]行/i]
]
function logHours(role,lines,p,conflicts){
 const inputs={},log=[]
 for(const [i,t] of hours.entries()){
  const re=new RegExp('^(?:'+(role==='H'?'helicopter':'aeroplane')+'|'+labels[role]+')\\s+'+t.replace('-','[- ]')+'\\s*[:=]\\s*(\\d+(?:\\.\\d{1,2})?)\\s*(?:h|hrs?|hours?|小时)?$','i')
  const key='gate_CASA_h'+i
  const values=[...new Set(lines.flatMap(line=>{const m=re.exec(line);return m?[+m[1]]:[]}))]
  if(values.length===1)inputs[key]=values[0]
  if(values.length>1||values.length&&p[key]!=null&&p[key]!==''&&+p[key]!==values[0])conflicts.push(t+' 飞行小时存在不同记录，请核实总表')
  log.push({label:t,values})
 }
 return {inputs,log}
}
export function aviationTimeline(c,p,work,education,parsed,closed){
 const conflicts=[],spans=[],timeline=[]
 const lines=[...parsed.study,...parsed.duties,...String(p.other||'').split(/\r?\n|\s+·\s+/)]
 const {inputs,log}=logHours(c.role,lines,p,conflicts)
 Object.assign(inputs,flightCredentials(c.role,lines,p,conflicts))
 const courses=education.rows.map(r=>{
  const text=r.title+' '+(r.usedOutline?r.outline.content:'')
  const hits=subjects.flatMap(([name,re])=>re.test(text)?[name]:[])
  const found=hint(text)
  return {program:r.program,code:r.code,title:r.title,status:r.status,credit:r.credit,found,hits,candidate:!!hits.length&&(!found||found===c.role)&&r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)}
 })
 const rows=work.entries.map((j,i)=>({source:i+1,role:j.caRole,region:j.region,...j.flying,paidMonths:j.used,paidReasons:j.reasons}))
 const limit=dayIndex(closed+'-01')
 const cutoff=limit===null?null:Date.UTC(+closed.slice(0,4),+closed.slice(5),1)/86400000
 let covered=0
 if(c.first!==null)for(let day=c.first;day<c.end;day++){
  const list=rows.filter(v=>!v.alerts.length&&day>=v.from&&day<=v.until)
  const sources=list.map(v=>v.source)
  const conflict=list.some(v=>v.region==='off')&&list.some(v=>v.region==='au')
  const status=cutoff===null||day>=cutoff?'超出核算截止月':conflict?'地区冲突':sources.length?'有证据':'待补证'
  const date=iso(day)
  if(status==='有证据')covered++
  const last=spans.at(-1)
  if(last&&last.status===status&&last.sources.join()===sources.join()){last.end=date;last.days++}
  else spans.push({start:date,end:date,status,sources,days:1})
  timeline.push({date,status,sources})
 }
 const missing=timeline.length-covered
 if(!timeline.length)conflicts.push('需有效送件日期计算五年窗口')
 if(missing)conflicts.push('送件前五年有 '+missing+' 天尚未核实职业飞行经历，核对空档或向 CASA 确认')
 if(typeof c.date==='string'&&c.date.endsWith('-02-29'))conflicts.push('闰日送件，起点按二月末初筛，须确认边界')
 return {...c,rows,courses,log,inputs,conflicts,timeline,spans,covered,missing}
}
export function aviationView(parent,r,{make,section}){
 const box=section(parent,'CASA · '+labels[r.role]+'职业飞行',true)
 make(box,'p','送件前五年 · 已核 '+r.covered+' 天 · 待核 '+r.missing+' 天')
 make(box,'small','按送件日前一天往回五年核对任职证据，重叠日只计一次。并非要求每天飞行。月级日期须补实际日期，最后完整月后暂不计。其他带薪月份独立初筛，不替代 CASA 经历审查。')
 for(const v of r.rows)make(box,'p','经历 '+v.source+' · '+(labels[v.found]|| (v.found?'多类别':'类别待核'))+' · '+(v.alerts.join('；')||'已核实职业飞行')+' · 带薪初筛 '+v.paidMonths+' 月')
 for(const s of r.spans)make(box,'p',s.start+' 至 '+s.end+' · '+s.days+' 天 · '+s.status+(s.sources.length?' · 经历 '+s.sources.join('、'):''))
 const group=section(box,'课程与日志线索',true)
 for(const [key,t] of Object.entries({pilot:'执照',aviation:'AELP 等级',gate_CASA_issue:'签发日',gate_CASA_qualified:'取得资格日',gate_CASA_medicalEnd:'Class 1 有效至',gate_CASA_elp:'AELP 评估日'}))if(r.inputs[key])make(group,'p',t+' · '+({commercial:'CPL',transport:'ATPL'}[r.inputs[key]]||r.inputs[key]))
 for(const v of r.courses)make(group,'p',v.code+' '+v.title+' · '+(v.candidate?v.hits.join('、'):'待核或排除'))
 make(group,'small','课程仅提示学习内容，不能替代飞行执照或工作日志。仅识别明确标注机种的小时汇总，如 Helicopter Day PIC: 250。')
 for(const v of r.log)make(group,'p',v.label+' · '+(v.values.length?v.values.join(' / ')+' 小时':'待核'))
}

// Accept only explicit summary labels. Never infer qualification from a training date.
export function flightCredentials(role,lines,p,conflicts){
 const values=new Map()
 function add(key,v){
  if(!values.has(key))values.set(key,new Set())
  values.get(key).add(v)
 }
 const dates=[
  ['qualified',/^(?:professional pilot qualification date|职业驾驶资格取得日|職業駕駛資格取得日)$/i],
  ['medicalEnd',/^(?:class 1 medical (?:expiry|valid until)|一[级級][体體][检檢]有效至)$/i],
  ['elp',/^(?:AELP assessment date|航空英[语語][评評]估日)$/i]
 ]
 for(const line of lines){
  const pair=line.normalize('NFKC').split(/\s*[:=]\s*/)
  if(pair.length!==2)continue
  const [label,raw]=pair
  const date=raw.replace(/[./]/g,'-')
  const lic=/^CASA (CPL|ATPL) ?\(([AH])\) (?:issue date|issued)$/i.exec(label)
  if(lic&&lic[2].toUpperCase()===role){
   add('pilot',lic[1].toUpperCase()==='CPL'?'commercial':'transport')
   add('gate_CASA_category',role)
   add('gate_CASA_issue',dayIndex(date)!==null?date:null)
  }
  if(/^(?:AELP level|航空英[语語]等[级級])$/i.test(label))add('aviation',/^[456]$/.test(raw)?raw:null)
  for(const [k,re] of dates)if(re.test(label))add('gate_CASA_'+k,dayIndex(date)!==null?date:null)
 }
 const inputs={}
 for(const [k,items] of values){
  const [v]=items
  if(items.size!==1||v===null||p[k]&&String(p[k])!==v){
   const label=({pilot:'执照',aviation:'AELP 等级',gate_CASA_issue:'执照签发日',gate_CASA_qualified:'取得资格日',gate_CASA_category:'机种',gate_CASA_medicalEnd:'Class 1 截止日',gate_CASA_elp:'AELP 评估日'})[k]
   conflicts.push(label+' · 原文有无效值或记录不一致，须核实')
  }else inputs[k]=v
 }
 if(values.has('pilot')&&(!inputs.pilot||!inputs.gate_CASA_issue)){delete inputs.pilot;delete inputs.gate_CASA_issue}
 return inputs
}

export function flightLine(value){
 const line=value.normalize('NFKC').trim()
 if(/^(?:CASA (?:CPL|ATPL) ?\([AH]\) (?:issue date|issued)|professional pilot qualification date|职业驾驶资格取得日|職業駕駛資格取得日|class 1 medical (?:expiry|valid until)|一[级級][体體][检檢]有效至|AELP assessment date|航空英[语語][评評]估日)\s*[:=]\s*\d{4}[-/.]\d{2}[-/.]\d{2}$/i.test(line)||/^(?:AELP level|航空英[语語]等[级級])\s*[:=]\s*\d$/i.test(line))return true
 return /^(?:aeroplane|helicopter|固定翼飞机|直升机)\s+(?:(?:day|night) (?:dual|co[ -]pilot|icus|pic)|instrument (?:flight|ground) time|instructor flight time (?:single|multi) engine)\s*[:=]\s*\d+(?:\.\d{1,2})?\s*(?:h|hrs?|hours?|小时)?$/i.test(line)
}
