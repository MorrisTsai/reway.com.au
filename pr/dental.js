import {urls,local,overseas,specialties} from './dental-programs.js'
import {dayIndex} from './acs-days.js'
const sourceNames=['移民技能评估','初评','笔试','实操','评估标准','常见问题','认可课程名录','翻译规范','推荐信规范','初评清单','境外认可资格','专科注册','专科互认','专科能力','笔试手册','实操手册','专科学历等效','执业证明']
export const dentalSources=Object.fromEntries(urls.map((u,i)=>[u,(u.includes('dentalboard')?'Dental Board':'ADC')+' · '+sourceNames[i]]))
const valid=d=>dayIndex(d)!==null
function shift(d,n){
 const end=new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7)+n,0))
 end.setUTCDate(Math.min(end.getUTCDate(),+d.slice(-2)))
 return end.toISOString().slice(0,10)
}
const iso=s=>{const [d,m,y]=s.split(' ');return y+'-'+({January:'01',March:'03',December:'12'})[m]+'-'+d.padStart(2,'0')}
const specialist=x=>x.codes['2013']==='252311'
const specId=r=>specialties.indexOf(r[8].replace('Dental Specialist in ',''))
const specNames=['普通牙科','牙髓病','正畸','牙周病','修复','特殊需求牙科','口腔颌面外科','法医牙科','口腔医学','儿童牙科','牙颌面放射','口腔外科','公共卫生牙科','口腔颌面病理']
const groups=Object.fromEntries(specialties.slice(1).map((v,i)=>['s'+(i+1),specNames[i+1]+' · '+v]))
const australian=s=>Object.fromEntries(local.flatMap((r,i)=>s===(specId(r)>0)?[['a'+i,r[0]+' · '+r[1]]]:[]))
const foreign=Object.fromEntries(overseas.map(([country,name,,title,notes],i)=>['o'+i,[country,name,title,notes.match(/from \d{4} onwards/)?.[0]].filter(Boolean).join(' · ')]))
const other={other:'其他或历史批次，另核官方证明'}
const clusters=['职业素养及健康促进','临床资料收集','诊断与治疗计划','临床治疗与评估']
const subjects=[
 ['解剖学',/\banatomy\b|解剖/i],['生物化学',/biochem|生物化[学學]|生化/i],['生理学',/\bphysiology\b|生理[学學]/i],['病理学',/patholog|病理/i],
 ['牙髓病学',/endodont|牙髓/i],['口腔外科',/oral (?:and maxillofacial )?surgery|口腔(?:[颌頜顎]面)?外科/i],['正畸学',/orthodont|正畸|齒[顎颚]矯正/i],['儿童牙科',/pa?ediatr|p[ae]edodont|[儿兒]童牙|小[儿兒]牙/i],
 ['牙周病学',/periodont|牙周/i],['药理与治疗',/pharmacolog|therapeutics|[药藥]理|[药藥]物治[疗療]/i],['放射学',/radiolog|radiograph|放射[学學]|影像[学學]/i],['修复与保守牙科',/(?:restorative|conservative|operative) dent|牙体牙髓|修[复復]牙|保存[齿歯齒]科/i]
]
const grades={A:'A',B:'B',pending:'未达 A / B 或待核'}
export function dentalFields(x,{choose,field,min,yes,is,links,notes}){
 const sp=specialist(x)
 urls.forEach((u,i)=>{if((sp||![11,12,13,16].includes(i))&&!links.includes(u))links.push(u)})
 notes.push('初评用于进入考试，移民另需 ADC 技能评估信。近五年为履历申报范围，不是五年最低经验。执业、签证计分和专科注册分别核对。')
 const date=(k,t,w,optional=false)=>field(k,t,{date:true,optional},w)
 const direct=is('route','direct'),exam=is('route','exam'),fresh=is('route','direct','exam'),renew=is('route','renew','copy')
 const basis=k=>p=>direct(p)&&is('basis',k)(p)
 choose('route','ADC 申请路径',{direct:'仅申请移民技能评估',exam:'初评与考试后申请移民技能评估',renew:'重评工作记录',copy:'过期信件重发'})
 date('submission','ADC 技能评估申请日或模拟日')
 date('old','原技能评估信签发日',renew)
 yes('renew','已按 ADC Connect 更新工作证据及完成续评表',is('route','renew'))
 yes('contact','已联系 ADC 确认重发资格及行政费',is('route','copy'))
 choose('basis','直接申请依据',{au:'澳洲普通牙科学历',nz:'当前新西兰牙医注册',list:'英国、爱尔兰共和国或新西兰认可学历',ca:'加拿大认可 DDS / DMD'},direct)
 choose('local','普通牙科课程',{...australian(false),...other},basis('au'))
 choose('foreign','境外普通牙科资格',{...foreign,...other},basis('list'))
 yes('nzReg','已核实新西兰现行牙医注册及执业权',basis('nz'))
 yes('canada','CDAC 认可大学普通牙科 DDS / DMD，已通过 NDEB 并有资格注册',basis('ca'))
 yes('direct','已核实授予年份、学校、适用注册或批准依据',direct)
 date('award','普通牙科资格授予日',fresh)
 min('duration','认可大学牙科学位或文凭全日制等值学习',48,'个月',exam,240,0.5)
 yes('initial','初评或更新已完成且覆盖笔试报名及考试',exam)
 date('initialDate','适用笔试的初评完成日',exam)
 date('writtenDate','笔试最后考试日',exam)
 date('result','笔试合格通知日',exam)
 for(const [i,label] of clusters.entries())choose('grade'+i,'同一次笔试 · '+label,grades,exam)
 date('newInitial','实操前若另续初评，填写续评完成日',exam,true)
 yes('admission','初评及笔试合格结果均已覆盖实操报名期',exam)
 date('practical','实操最后考试日',exam)
 yes('technical','同次实操 · 技术日通过',exam)
 yes('clinical','同次实操 · 临床日通过',exam)
 date('pass','实操通过通知日',exam)
 yes('curriculum','成绩单确认初评清单的 12 类科目全部通过，含最低及格标准',exam)
 date('passport','护照有效至',fresh)
 date('photo','护照照片拍摄日',fresh)
 yes('id','完整清晰彩色护照与签字页、适用出生与公民证明，未修图证件照为 JPG / PNG，已核同一人声明',fresh)
 choose('name','文件姓名',{same:'一致',change:'正式更名证书或契据',short:'简称由发证学校或注册机构直接说明'},fresh)
 yes('education','正式毕业证与完整成绩单载明本人、课程起止、科目及成绩，清晰显示抬头和签章',fresh)
 choose('intern','学位实习',{none:'无必修实习',yes:'已附规定实习完成证书'},fresh)
 choose('translation','非英语资料',{none:'全英文',yes:'原件合并完整认证译文，含抬头、印章、认证声明、译员姓名、邮箱与适用编号'},fresh)
 yes('files','非照片材料为清晰 PDF、JPG、TIF、TIFF 或 PNG',fresh)
 yes('licence','现任或最近执业地初次与现行执照，含姓名、日期、签署状态、限制及纪律记录',fresh)
 date('good','良好执业证明签发日',fresh)
 date('received','ADC 收件日（可填预计）',fresh)
 yes('sent','由注册监管机关直接发送良好执业证明，非本人转交',fresh)
 choose('recent','过去五年执业申报',{worked:'已逐段列出持证执业与雇用或执业证据',none:'未执业，已附注明日期的签字说明'},p=>fresh(p)||is('route','renew')(p))
 yes('different','两位不同推荐人分别撰写，内容不雷同，均为注册牙医且非亲属',fresh)
 for(const n of [1,2]){
  const t='推荐信 '+n+' · '
  date('ref'+n,t+'签发日',fresh)
  choose('author'+n,t+'推荐人',{boss:'雇主或主管',teacher:'大学导师或讲师',peer:'同事（自雇例外）',pending:'亲属或其他不符人选'},fresh)
  yes('letter'+n,t+'机构抬头、标志、地址、电话、电邮、网址、本人全名、关系、亲自观察能力及品行、手签与下方印列姓名职务和直线电话',fresh)
 }
 const author=v=>p=>fresh(p)&&(is('author1',v)(p)||is('author2',v)(p))
 yes('self','同事推荐例外 · 已提供本人现在或曾经自雇的证据',author('peer'))
 choose('teacher','毕业后累计执业情况',{ok:'不超过两年，已核对实际起止及中断',pending:'超过两年或无法确认，另找合适推荐人'},author('teacher'))
 if(sp){
  choose('specialty','注册专科',{...groups,pending:'其他或仅新西兰 restorative dentistry'})
  yes('specialist','持有与提名相符的 Ahpra 牙科专科注册证书')
  choose('specPath','另核专科注册依据',{held:'仅核已有专科注册',local:'Board 批准的专科资格',equiv:'其他专科学历等效评审',college:'口腔颌面外科 College 评审',nz:'跨塔斯曼互认'})
  const eq=is('specPath','equiv'),college=is('specPath','college'),standard=is('specPath','local','equiv','college')
  choose('program','专科认可课程',{...australian(true),...other},is('specPath','local'))
  date('specialDate','专科学历完成日',standard)
  yes('general','满足普通牙医注册要求，已核实专科资格及适用条件',standard)
  min('generalMonths','一般牙科执业，境外经历须获 Board 接受',24,'个月',standard,1000)
  min('base','普通牙科学历等值学习',48,'个月',eq,240)
  date('specialStart','专科学习开始日',eq)
  min('advanced','单一专科全日制等值学习（36 至 48 个月）',36,'个月',eq,48,0.5)
  yes('accredit','整个就读期学校及单一专科课程均受定期外部审核与认证，专科标准与澳洲相当',eq)
  yes('level','已核实等同 AQF 9 延伸硕士，证明资料已去识别',eq)
  for(const [i,t] of ['理论教学','临床或专业实践','研究'].entries())yes('part'+i,'专科学习组成 · '+t,eq)
  yes('college','医学及牙科双资格，已通过 Royal Australasian College of Dental Surgeons 评审',college)
  yes('trans','新西兰同等专科现行注册与年度执业证，已核对执业范围及限制',is('specPath','nz'))
 }
 yes('outcome','已取得适用 ADC 移民技能评估信，核实职业、签发日期及有效期')
}

export function dentalChecks(x,p,get,issues,details){
 const route=get('route'),d=get('submission'),a=get('award'),old=get('old')
 const order=(u,v,label)=>{if(valid(u)&&valid(v)&&u>v)issues.push(label+' · 日期顺序不符')}
 const recent=(s,n,label)=>{if(valid(s)&&valid(d)&&(s>d||shift(s,n)<d))issues.push(label+' · 须在申请前 '+n+' 个月内')}
 const program=(key,date,s)=>{
  if(key==='other'){issues.push('须另核历史课程及 Board 批准');return}
  if(!Object.hasOwn(australian(s),key))return
  const r=local[+key.slice(1)],from=iso(r[4]),to=iso(r[5])
  details.push(r[8]+' · '+r[2]+' · '+from+' 至 '+to+(r[6]==='Yes'?' · 附带条件须核实':''))
  if(valid(date)&&(date<from||date>to))issues.push('不在当前名录认证期，须另核毕业批次')
  if(s&&get('specialty')!=='s'+specId(r))issues.push('专科学位与提名分科不符')
 }
 if(['direct','exam'].includes(route)){
  order(a,d,'普通牙科学位')
  order(d,get('passport'),'护照到期')
  recent(get('photo'),3,'照片')
  for(const n of [1,2])recent(get('ref'+n),12,'推荐信 '+n)
  order(get('good'),get('received'),'良好执业证明签发与送达')
  if(valid(get('received'))&&valid(d)&&get('received')<d)recent(get('good'),3,'提前送达的良好执业证明')
  else if(valid(get('good'))&&valid(get('received'))&&shift(get('good'),3)<get('received'))issues.push('良好执业证明送达时超过三个月，须确认')
 }
 if(route==='direct'){
  if(get('basis')==='ca'&&valid(a)&&a<='2010-03-31')issues.push('加拿大资格须在 2010-03-31 后授予')
  if(get('basis')==='au')program(get('local'),a,false)
  if(get('basis')==='list'){
   const k=get('foreign')
   if(k==='other')issues.push('须另核海外资格名单')
   if(Object.hasOwn(foreign,k)){
    const note=overseas[+k.slice(1)][4],y=note.match(/from (\d{4}) onwards/)?.[1]
    if(y&&valid(a)&&a.slice(0,4)<y)issues.push('该课程须在 '+y+' 年起授予')
    if(note)details.push(note)
   }
  }
 }
 if(route==='exam'){
  const init=get('initialDate'),w=get('writtenDate'),passed=get('result'),again=get('newInitial'),prac=get('practical'),done=get('pass')
  order(a,init,'毕业与初评')
  order(init,w,'初评与笔试')
  order(w,passed,'笔试与合格通知')
  order(passed,prac,'笔试合格与实操')
  order(prac,done,'实操与合格通知')
  order(done,d,'通过实操后方可申请')
  if(again){order(init,again,'续评');order(again,prac,'续评与实操')}
  for(const [start,n,end,label] of [[init,84,w,'笔试时初评'],[again||init,84,prac,'实操时初评'],[passed,60,prac,'实操时笔试']]){
   if(!valid(start))continue
   const limit=shift(start,n)
   details.push(label+' · 参考截止 '+limit)
   if(valid(end)&&end>=limit)issues.push(label+'有效期须晚于最后考试日')
  }
  if(valid(d)&&valid(done)&&done<=d)details.push('实操合格不失效，移民评估信另计。'+(d<=shift(done,12)?'通知后十二个月内，核实考试完成日及适用免收费期。':'已超过通知后十二个月，另核收费。'))
 }
 if(['renew','copy'].includes(route)&&valid(old)&&valid(d)){
  order(old,d,'原 ADC 信')
  const expired=shift(old,36)
  details.push('原信三周年参考日 · '+expired)
  if(route==='copy'&&d<expired)issues.push('原信尚未到三周年，须核对重发理由')
  if(route==='renew'&&d>=expired)issues.push('原信已达三周年，请先向 ADC 确认重发与工作重评程序')
 }
 if(specialist(x)){
  const path=get('specPath'),s=get('specialty')
  if(path==='local')program(get('program'),get('specialDate'),true)
  if(['local','college','equiv'].includes(path))order(get('specialDate'),d,'专科毕业与申请')
  if(path==='equiv'){
   if(s==='s6')issues.push('口腔颌面外科未获批准学历须走 College 评审')
   if(['direct','exam'].includes(route))order(a,get('specialStart'),'普通牙科毕业与专科学习')
   order(get('specialStart'),get('specialDate'),'专科学习')
  }
  if(path==='college'&&s!=='s6')issues.push('College 评审仅对应口腔颌面外科')
  if(path==='nz'&&['s7','s10'].includes(s))issues.push('该专科不在澳新共同承认的 11 项内')
 }
}
const hints=[/general dentist|general dental practi|普通牙[医醫科]/i,/endodont/i,/orthodont/i,/periodont/i,/prosthodont/i,/special needs dent/i,/maxillo.?facial surg/i,/forensic odont/i,/oral medicine/i,/pa?ediatric dent/i,/maxillo.?facial radiol/i,/oral surg/i,/dental public health|public health dent/i,/maxillo.?facial pathol/i]
const month=d=>+d.slice(0,4)*12+Number(d.slice(5,7))-1
const first=d=>month(d)+Number(!d.endsWith('-01'))
const last=d=>month(d)-Number(new Date((dayIndex(d)+1)*86400000).getUTCDate()!==1)
export function dentalDates(body){
 const entries={adFrom:[],adTo:[]}
 for(const line of String(body||'').normalize('NFKC').split(/[·;\n]/)){
  const m=line.trim().match(/^(dental (?:registration|licence|license) (?:from|until)|牙[医醫][注註][册冊](?:起始日|覆盖至|覆蓋至))\s*:\s*(\d{4}-\d\d-\d\d)$/i)
  if(m&&valid(m[2]))entries[/from|起始/i.test(m[1])?'adFrom':'adTo'].push(m[2])
 }
 return Object.fromEntries(Object.entries(entries).filter(([,a])=>new Set(a).size===1).map(([k,a])=>[k,a[0]]))
}
const checks={adEvidence:'有本段雇用信或执业证明，列明日期、职责与范围，已扣除中断及非执业期',adLicence:'已核实该地点及分科执照覆盖起止，符合限制条件',adBoard:'如为境外一般牙科经验，Board 已确认接受'}
export function dentalControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','ADC · 逐段持证执业')
 const read=()=>dentalDates(o.body??j.body),found=read()
 const add=(k,t,kind)=>control(d,t,kind,o[k]??found[k],v=>change(o,k,v))
 const role=add('adRole','本段实际执业范围',{'':'待核',general:'普通牙科',...groups,other:'助理、在读实习或其他'})
 const start=add('adFrom','牙医注册起始日','date'),end=add('adTo','牙医注册覆盖至','date')
 const docs=Object.entries(checks).map(([k,t])=>[k,add(k,t,{'':'待核',yes:'是',no:'否'})])
 for(const el of [...Object.values(periods),ongoing,role,start,end].filter(Boolean))el.addEventListener(['number','textarea'].includes(el.type)?'input':'change',()=>{
  if(el===periods.body){
   const dates=read()
   delete o.adFrom;delete o.adTo
   start.value=dates.adFrom||'';end.value=dates.adTo||''
  }
  for(const [k,c] of docs)o[k]=c.value=''
  change(o,'adEvidence','')
 })
}
export function dentalConfig(x,p){
 const date=p.gate_ADC_submission
 return {date,role:specialist(x)?p.gate_ADC_specialty:'general',route:p.gate_ADC_route,award:['direct','exam'].includes(p.gate_ADC_route)?p.gate_ADC_award:'',until:valid(date)?month(date)-1:null,recent:valid(date)?first(date)-60:null}
}
export function dentalJob(j,cfg,m,end,base){
 const text=j.body||'',dates=dentalDates(text),reasons=[...base]
 const start=j.adFrom??dates.adFrom,stop=j.adTo??dates.adTo,role=j.adRole
 const topics=hints.flatMap((re,i)=>re.test(text)?[specNames[i]]:[])
 if(!valid(cfg.date))reasons.push('缺申请日')
 if(!valid(start)||!valid(stop)||start>stop)reasons.push('执照起止待核')
 if(!Object.hasOwn(groups,role)&&role!=='general')reasons.push('执业类别不符或待核')
 if(j.adEvidence!=='yes'||j.adLicence!=='yes')reasons.push('须核雇用或执业证明及执照范围')

 const from=valid(start)?Math.max(first(start),valid(cfg.award)?first(cfg.award):0):null
 const until=valid(stop)&&cfg.until!==null?Math.min(last(stop),cfg.until):null
 if(m===null||end===null||from===null||until===null||Math.max(m,from)>Math.min(end,until))reasons.push('无可核实的持证完整月')
 const practice=[...reasons]
 if(j.adRole!==cfg.role)reasons.push('非所选提名范围或分科待选')
 if(j.relevant!=='yes'||j.proof!=='yes')reasons.push('提名职责与带薪证据待核')
 return {start,stop,role,topics,from,until,practice,reasons}
}

export function dentalTimeline(x,p,work,education,monthLabel,asMonth,parsed){
 const cfg=dentalConfig(x,p),inputs={},months=new Map(),timeline=[],sp=specialist(x)
 const courses=education.rows.map(r=>{
  const text=r.title+' '+(r.usedOutline?r.outline.content:'')
  const hits=subjects.filter(([,re])=>re.test(text)).map(([label])=>label)
  const domains=hints.flatMap((re,i)=>re.test(text)?[specNames[i]]:[])
  return {program:r.program,code:r.code,title:r.title,grade:r.grade,status:r.status,credit:r.credit,outline:r.usedOutline,hits,domains,candidate:!!(hits.length||domains.length)&&r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)}
 })
 const topics=subjects.map(([label])=>({label,courses:courses.filter(c=>c.candidate&&c.hits.includes(label)).map(c=>c.code)}))
 const rows=work.entries.map((j,i)=>{
  const {practice,topics,start,stop,role,from,until}=j.dental
  if(!practice.length&&j.count){
   const m=asMonth(j.start)
   for(let n=Math.max(m,from);n<=Math.min(until,m+j.count-1);n++){
    if(!months.has(n))months.set(n,[])
    months.get(n).push(i+1)
   }
  }
  return {source:i+1,practice,topics,start,stop,role,paidReasons:j.reasons,used:j.used,region:j.region,board:j.adBoard==='yes'}
 })
 for(const [m,sources] of [...months].sort(([a],[b])=>a-b)){
  const entries=sources.map(n=>rows[n-1]),conflict=new Set(entries.map(v=>v.region)).size>1
  const general=!conflict&&entries.some(v=>v.role==='general'&&(v.region==='au'||v.region==='off'&&v.board))
  const nominated=entries.some(v=>v.role===cfg.role)
  const paid=work.series.get(m)
  timeline.push({month:monthLabel(m),sources,source:paid?paid.job+1:sources[0],general,nominated,paid:!!paid,recent:m>=cfg.recent,conflict})
 }
 const count=k=>timeline.filter(v=>v[k]).length
 const general=count('general'),recent=count('recent'),nominated=count('nominated'),paid=count('paid')
 if(sp&&general&&['local','equiv','college'].includes(p.gate_ADC_specPath))inputs.gate_ADC_generalMonths=general
 if(!sp&&['direct','exam'].includes(cfg.route)&&valid(parsed.exact))inputs.gate_ADC_award=parsed.exact
 const conflicts=[]
 if(['direct','exam','renew'].includes(cfg.route)&&p.gate_ADC_recent==='none'&&recent)conflicts.push('申报近五年无执业，但存在已核记录')
 if(['direct','exam'].includes(cfg.route)&&timeline.length>24&&[p.gate_ADC_author1,p.gate_ADC_author2].includes('teacher'))conflicts.push('已核执业超过两年，不适用大学导师推荐')
 if(sp&&['local','equiv','college'].includes(p.gate_ADC_specPath)&&timeline.length&&p.gate_ADC_generalMonths&&+p.gate_ADC_generalMonths!==general)conflicts.push('一般执业申报与逐段核实月数不一致')
 return {...cfg,courses,topics,rows,timeline,inputs,general,recent,nominated,paid,conflicts}
}
export function dentalView(parent,r,{make,section}){
 const box=section(parent,'ADC · 课程与执业依据',true)
 const group=section(box,'初评 12 类科目线索',r.route==='exam')
 for(const t of r.topics)make(group,'p',t.label+' · '+(t.courses.join('、')||'待核成绩或大纲'))
 make(group,'small','仅提示通过记录中的相关主题。须核实最低及格线、实际内容与全部组成部分。')
 for(const c of r.courses)make(group,'p',c.code+' '+c.title+' · '+(c.candidate?'课程线索':'待核或排除')+' · '+[...new Set([...c.hits,...c.domains])].join('、'))
 make(box,'p','持证执业 '+r.timeline.length+' 个完整月 · 近五年 '+r.recent+' · 一般牙科已核 '+r.general+' · 提名范围 '+r.nominated+' · 其中有带薪证明且每周至少 20 小时 '+r.paid)
 make(box,'small','持证履历独立核对，不设移民积分工时门槛。一般牙科月数只列澳洲或已获 Board 接受的境外经历。重叠月按各用途独立去重，不能相加。带薪记录另核技能认定日、邀请日及计分资格。')
 for(const row of r.rows)make(box,'p','经历 '+row.source+' · '+[...row.topics,...row.practice,...(row.practice.length?[]:['持证范围已核']),...row.paidReasons.filter(t=>!row.practice.includes(t)),row.used+' 个带薪初筛月'].join(' · '))
 if(r.timeline.length){
  const d=section(box,'逐月核对',false)
  for(const v of r.timeline)make(d,'p',v.month+' · 经历 '+v.source+(v.general?' · 一般牙科':'')+(v.nominated?' · 提名范围':'')+(v.paid?' · 带薪初筛':'')+(v.recent?' · 近五年':'')+(v.sources.length>1?' · 重叠 '+v.sources.join('、'):'')+(v.conflict?' · 地区冲突':''))
 }
}
