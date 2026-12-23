import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
import {readExam} from './english-report.js'
import {programs,units,urls} from './survey-data.js'
export const surveySources=Object.fromEntries(urls.map((u,i)=>[u,'ISNSW · '+['移民评估','申请手册（2026 年 9 月）','申请表','续期表','雇主推荐信','法定声明','AHSCP 教育对照表','内部复核','外部申诉','常见问题'][i]]))
const k='gate_ISNSW_',valid=v=>dayIndex(v)!==null,iso=n=>new Date(n*86400000).toISOString().slice(0,10)
const is=(key,...values)=>p=>values.includes(p[k+key])
const main=p=>!is('stage','internal','external')(p)
const land=is('path','a','b'),local=is('path','a'),foreign=is('path','b'),marine=is('path','c')
const map=p=>marine(p)&&is('category','other')(p)
const early=p=>valid(p[k+'award'])&&valid(p[k+'submission'])&&p[k+'award']<=p[k+'submission']&&shifted(p[k+'award'],2)>=p[k+'submission']
const grad=p=>early(p)&&is('cpdRoute','graduate')(p)
const test=p=>!is('language','passport','study')(p)
const exams={C1:[210,[169,169,169,169],[163,163,170,179]],IELTS:[9,[6,6,6,6],[6,6,6,6]],PTE:[90,[50,50,50,50],[47,48,51,54]],TOEFL:[30,[12,13,21,21],[16,16,19,19]],CELPIP:[12,null,[7,7,7,7]],MET:[80,null,[56,55,57,48]],LANGUAGECERT:[100,null,[57,60,64,70]]}
const bands=['听力','阅读','写作','口语']
const menu=Object.fromEntries(programs.map((r,i)=>['p'+(i+1),r.join(' · ')]))
const fees={new:850,renew:400,internal:400,external:850}
const groups={science:'基础科学',spatial:'测量与空间专业',broad:'拓展学习',professional:'专业实践',placement:'行业实习',project:'毕业研究或项目',other:'其他',check:'待核内容'}
export function surveyFields({field,choose,min,yes,notes,links}){
 links.push(...urls)
 const date=(key,label,when)=>field(key,label,{date:true},when)
 const application=predicate=>p=>main(p)&&predicate(p)
 choose('stage','ISNSW 办理事项',{new:'首次申请',renew:'适合结果续期',internal:'不适合结果内部复核',external:'内部复核维持原决定后的外部申诉'})
 date('submission','ISNSW 递交日或模拟日')
 date('decision','原结果签发日（外部申诉填内部复核决定日）',is('stage','renew','internal','external'))
 yes('renew','原结果为适合，已填续期表并更新履历、贡献与进修记录',is('stage','renew'))
 yes('grounds','已列明复核理由及适用的新证据，无须重复提交原材料',is('stage','internal'))
 yes('final','内部复核维持原决定，申诉未附新材料，了解外部决定为最终结果',is('stage','external'))
 choose('path','测量师评估途径',{a:'A · 澳洲认可课程',b:'B · 海外等值课程',c:'C · 水文测量'},main)
 choose('priority','是否申请优先处理',{no:'普通',yes:'优先'},main)
 date('deadline','澳洲签证截止日',application(is('priority','yes')))
 yes('fee','已核申请表、签署、付款证明及适用税费')
 min('size','提交机构的 PDF 文件大小',0,'MB',undefined,20,0.01)
 date('award','测量专业资格完成日',main)
 min('study','A / B · 全日制或等值学习量',48,'个月',application(land),600,0.01)
 choose('program','附录 B 澳洲课程指引',{...menu,other:'其他或历史课程，已有认可依据',pending:'待确认'},application(local))
 yes('course','已核澳洲大学批准课程与适用届次，或海外等值课程及教学大纲',application(land))
 yes('tas','已核测量与空间科学学士及土地测量研究生文凭组合',application(p=>local(p)&&p[k+'program']==='p7'))
 yes('melb','已核地籍、住宅土地开发、财产法等具体学科及适用版本',application(p=>local(p)&&p[k+'program']==='p8'))
 yes('cep','已备 Country Education Profiles 及专业课程等值依据',application(foreign))
 for(const [id,name] of [['science','基础科学'],['spatial','测量及空间专业']])min(id,name+'占完整课程比例',0,'%',application(foreign),100,0.01)
 yes('content','已核拓展学习、专业实践、实习及毕业研究，学分可代表课程学习量',application(foreign))
 yes('ahs','已核 AHSCP 对应 Level 1 的学历评估要求',application(marine))
 choose('category','C · 水文测量课程',{a:'IBSC 认可 Category A',other:'其他课程'},application(marine))
 yes('map','已按 AHSCP 的 IHO S-5A 工作簿逐行核对，未学内容留空',application(map))
 min('marine','水文测量行业含相应实操的任职月数',24,'个月',application(marine),960,1)
 yes('scope','实际从事 232212，已排除工料测量、估价、建筑测量与技术辅助岗位',main)
 yes('degree','已备首项和后续测量学历的核证学位文件及完整成绩单，无外文或附授权译文和译员签名、身份及联系方式',main)
 yes('passport','已备护照资料页及适用的更名证明核证件，请勿上传证件',main)
 for(const [i,title] of ['出生证明','澳洲签证及对应护照或 ImmiCard','政府照片证件','其他官方照片文件'].entries())choose('id'+i,'另一份独立核证材料 · '+title,{yes:'已备',no:'无'},main)
 choose('language','专业英语证明',{test:'考场考试',passport:'公民及有效护照豁免申请',study:'澳洲本科或研究生学历豁免申请'},main)
 choose('citizen','护照及公民身份所属国',{ca:'加拿大',nz:'新西兰',ie:'爱尔兰共和国',uk:'英国',us:'美国',pending:'其他或未确认'},application(is('language','passport')))
 date('passportEnd','所据护照到期日',application(is('language','passport')))
 date('englishAward','澳洲本科或研究生资格完成日（不限专业）',application(is('language','study')))
 yes('exempt','已核豁免原件，机构仍可要求成绩，签证英语另核',application(p=>!test(p)))
 date('taken','考场考试日期',application(test))
 choose('era','考试日期版本',{prior:'2025 年 8 月 6 日或之前',current:'2025 年 8 月 7 日起'},application(test))
 for(const [i,era] of ['prior','current'].entries()){
  const active=application(p=>test(p)&&is('era',era)(p))
  const options=Object.entries(exams).filter(([,v])=>v[i+1])
  choose(era,'考试种类 · '+(i?'新制':'旧制'),Object.fromEntries(options.map(([id])=>[id,id==='IELTS'?'IELTS Academic 或 General Training':id])),active)
  for(const [id,values] of options)bands.forEach((label,j)=>min(era+id+j,(i?'新制':'旧制')+id+' · '+label,values[i+1][j],'分',p=>active(p)&&p[k+era]===id,values[0],id==='IELTS'?0.5:1))
 }
 yes('valid','成绩报告可由官方系统查验，现场考试，非线上或居家版',application(test))
 yes('australia','已核报考时选择 Taking TOEFL for Australia',application(p=>test(p)&&is('era','current')(p)&&p[k+'current']==='TOEFL'))
 yes('paper','已核 C1 纸笔考试',application(p=>test(p)&&p[k+'era']==='prior'&&p[k+'prior']==='C1'&&p[k+'taken']>='2024-02-12'))
 min('referees','独立专业推荐报告，说明推荐人身份、关系、技能及表现',2,'份',main,100,1)
 yes('summary','履历说明职责、技术、标准、责任层级，表 7.1 按段列日期、职位、雇主地址、全兼职与工时，并附每段证据',main)
 yes('practice','已备适用的原始和当前注册、牌照核证件及会员证明，或不适用',main)
 yes('service','已附对测量行业贡献的书面说明',main)
 choose('cpdRoute','进修依据',{log:'近两年进修明细',graduate:'近两年完成测量学位'},main)
 yes('graduate','已核测量学位完成日及证明，按 FAQ 申请近期毕业处理',application(is('cpdRoute','graduate')))
 field('lines','每行示例：CPD 2025-03-15 | 协会 | 4 | GNSS 培训 | 掌握质量控制 | Y',{branchOnly:true,multiline:true},application(p=>!grad(p)))
 min('cpd','申请前两年可核实的进修时数',0,'小时',application(p=>!grad(p)),17568,0.01)
 yes('evidence','已核每项相关性、学习成果、证明及英文或核证译文，已排除重复和日常工作',application(p=>!grad(p)))
 notes.push('以水资源监测、采样和分析为主的工作也可比较 311415 Hydrographer。','ISNSW 评估有效两年，移民评估与州注册、执照及 CPHS1 认证分开。一般参考两年全职经验，兼职可个案考虑。','海外课程以基础科学约 20%、测量及空间约 40% 为指引。学分仅作学习量估算，需按课程大纲核实。','通常要求递交前两年 20 小时进修。水文非 Category A 请核官方表格的每个编号，空白不等于自动拒绝。')
}
function shiftMonth(date,count){
 if(!valid(date))return ''
 const d=new Date(date+'T00:00:00Z'),n=d.getUTCDate()
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+count)
 const last=new Date(d);last.setUTCMonth(last.getUTCMonth()+1);last.setUTCDate(0)
 d.setUTCDate(Math.min(n,last.getUTCDate()))
 return d.toISOString().slice(0,10)
}
function route(p){
 const s=p[k+'stage'],date=p[k+'submission'],prior=p[k+'decision'],deadline=p[k+'deadline']
 const requested=p[k+'priority']==='yes',gap=valid(date)&&valid(deadline)?dayIndex(deadline)-dayIndex(date):null
 const priority=requested&&land(p)&&main(p)&&gap!==null&&gap>0&&gap<84
 const due=s==='renew'?shifted(prior,2):s==='internal'?shiftMonth(prior,3):s==='external'?shiftMonth(prior,1):''
 return {due,requested,priority,gap,fee:Object.hasOwn(fees,s)?fees[s]+(priority?300:0):null,days:priority?14:s==='external'||main(p)&&marine(p)?60:30}
}
export function surveyChecks(p,get,issues,details){
 const date=get('submission'),r=route(p)
 const order=(a,b,msg)=>{if(valid(a)&&valid(b)&&a>b)issues.push(msg)}
 if(r.fee)details.push('费用参考 AUD '+r.fee+'（未含适用 GST），材料齐全后参考 '+r.days+' 个工作日')
 if(get('size')!==''&&+get('size')<=0)issues.push('须核 PDF 大小')
 if(valid(r.due)){
  details.push('按原决定推算期限 '+r.due)
  order(get('decision'),date,'递交时间早于原决定')
  order(date,r.due,get('stage')==='renew'?'原结果已超过两年，须重新申请':'已逾复核或申诉期限')
  if(date===r.due)issues.push('截止日当天，须确认受理时间')
 }
 if(!main(p))return
 if(r.requested&&!r.priority)issues.push('优先处理仅限 A/B 首次或续期，且距澳洲签证期限须大于零且不足 84 天')
 order(get('award'),date,'递交时尚未完成测量资格')
 const ids=[0,1,2,3].filter(i=>get('id'+i)==='yes').length
 if(ids<2)issues.push('护照以外还缺 '+(2-ids)+' 类独立核证身份证明')
 if(get('referees')&&!Number.isInteger(+get('referees')))issues.push('推荐报告份数须为整数')
 if(foreign(p)){
  for(const [id,n] of [['science',20],['spatial',40]])if(get(id)&&+get(id)<n)issues.push(groups[id]+'低于约 '+n+'% 参考值，请核学习量及课程大纲')
  if(+get('science') + +get('spatial')>100)issues.push('两类内容合计超过 100%，请排除重复学分')
 }
 if(get('language')==='passport')order(date,get('passportEnd'),'豁免护照已过期')
 if(get('language')==='study')order(get('englishAward'),date,'英语豁免所据澳洲学历尚未完成')
 if(test(p)){
  const t=get('taken'),era=get('era'),id=get(era)
  order(t,date,'考试日晚于递交日')
  order(date,shifted(t,3),'英语考试超过三年')
  if(era&&valid(t)&&era!==(t<'2025-08-07'?'prior':'current'))issues.push('所选英语版本与考试日期不符')
  if(id==='TOEFL'&&t>='2023-07-26'&&t<='2024-05-04')issues.push('该日期 TOEFL 不在内政部接受期内')
  for(let i=0;i<4;i++)if(get(era+id+i)&&!Number.isInteger(+get(era+id+i)*(id==='IELTS'?2:1)))issues.push('英语分数间隔不符 · '+bands[i])
 }
 if(get('cpdRoute')==='graduate'&&!grad(p))issues.push('未核实申请前两年内完成测量学位，须另核进修')
 if(!grad(p)&&get('cpd')&&+get('cpd')<20)issues.push('未达到通常要求的 20 小时进修，请核适用例外')
}
const clean=v=>String(v||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
export const surveyLine=v=>/^(?:CPD\b|继续教育|進修(?!假)|持续专业发展|持續專業發展)/i.test(v.trim())||/^(?:\d{4}-\d\d-\d\d|\d{1,2}\/\d{1,2}\/\d{4})\s*[|｜\t,，;；]/.test(v.trim())&&v.split(/[|｜\t,，;；]/).length===6&&/(?:yes|no|[YN是否])$/i.test(v.trim())
const dmy=s=>s.replace(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,(_,d,m,y)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0'))
export function cpdLedger(raw,sub){
 const rows=[],start=shifted(sub,-2),byEvent=new Map()
 for(const line of String(raw||'').split(/\r?\n/).map(v=>v.trim()).filter(Boolean)){
  const body=line.replace(/^(?:CPD\b|继续教育|進修|持续专业发展|持續專業發展)\s*[:：|｜]?\s*/i,'')
  const parts=body.split(/[|｜]/.test(body)?/[|｜]/:/[\t;；]/.test(body)?/[\t;；]/:/[,，]/).map(v=>v.trim())
  const [when='',provider='',time='',activity='',outcome='',proof='']=parts,date=dmy(when),why=[]
  const hours=Number(time.replace(/\s*(?:h(?:ours?|rs?)?|小時|小时)$/i,''))
  if(parts.length!==6||!provider||!activity||!outcome)why.push('缺日期、提供方、时数、活动、学习成果或证明栏')
  if(!valid(date)||!valid(sub)||date<start||date>=sub)why.push('待核日期或不在递交前两年')
  if(!Number.isFinite(hours)||hours<=0||hours>24||!Number.isInteger(Math.round(hours*1000000)/10000))why.push('时数无效或须拆分日期')
  if(!/^(?:y|yes|是|有)$/i.test(proof))why.push('未附证明')
  if(/routine work|work experience|reading list|self.reading|reading only|日常工作|工作[经經][历歷]|[阅閱][读讀](?:清[单單]|书目|書目)|^\s*https?:/i.test(activity))why.push('日常工作及阅读清单不计')
  if(/vendor|demo|marketing|产品演示|產品演示/i.test(activity)&&!/technical training|技[术術]培[训訓]/i.test(activity))why.push('演示或营销须证明技术培训')
  const row={id:rows.length+1,date,provider,hours:Number.isFinite(hours)?hours:null,activity,outcome,proof,why}
  rows.push(row)
  if(why.length)continue
  const key=[date,clean(provider),clean(activity)].join('|')
  if(!byEvent.has(key))byEvent.set(key,[])
  byEvent.get(key).push(row)
 }
 for(const entries of byEvent.values()){
  const mismatch=new Set(entries.map(r=>r.hours)).size>1
  if(mismatch)for(const row of entries)row.why.push('同一活动时数冲突')
  else for(const row of entries.slice(1))row.why.push('重复活动，只计一次')
 }
 const sums=new Map()
 for(const r of rows)if(!r.why.length)sums.set(r.date,(sums.get(r.date)||0)+Math.round(r.hours*100))
 for(const r of rows)if(!r.why.length&&sums.get(r.date)>2400)r.why.push('单日合计超过 24 小时')
 return {rows,total:rows.reduce((n,r)=>n+(r.why.length?0:Math.round(r.hours*100)),0)/100,start}
}
const domains=[
 ['topo',/topograph|terrain (?:model|survey)|地形[测測]/i],
 ['cadastral',/land survey|cadastral|boundary survey|地籍|土地[测測]|界址/i],
 ['geodesy',/geodetic|geodesy|\bgnss\b|大地[测測]/i],
 ['engineering',/engineering survey|setting out|construction survey|工程[测測]|施工放[样樣]/i],
 ['mining',/mine survey|mining survey|矿山测|礦山測/i],
 ['photo',/photogrammetr|摄影测量|攝影測量/i],
 ['hydro',/hydrograph|bathymetr|echo sound|multibeam|multi.beam|水文[测測]|水深[测測]|多波束/i]
]
const roles={topo:'地形测量',cadastral:'土地或地籍测量',geodesy:'大地测量',engineering:'工程测量',mining:'矿山测量',photo:'摄影测量',hydro:'水文测量'}
const signals=s=>domains.filter(([,re])=>re.test(s)).map(([id])=>id)
const excluded=/\b(?:quantity|building|general practice|valuation) survey|surveying (?:technician|associate)|cartographic associate|student surveyor|internship|not (?:a )?surveyor|工料[测測]量|工程造[价價]|建筑测量|建築測量|实习|實習/i
export function surveyJob(j,c,reasons){
 const why=[...reasons],body=j.body||'',a=dayIndex(j.startDay),b=j.current?c.last:dayIndex(j.endDay),date=dayIndex(c.date),award=dayIndex(c.award)
 const to=Math.min(c.last,b,date-1),from=Math.max(a,award+1),region=j.region
 if([a,b,date].includes(null)||a>to)why.push('须核起止日及递交日')
 if(!Object.hasOwn(roles,j.svRole)||j.relevant!=='yes'||excluded.test(body))why.push('须核专业测量职责，拆分相邻岗位、否定或实习')
 if(j.svEvidence!=='letter'&&!(j.svEvidence==='stat'&&['licence','tax','invoice','client','project'].includes(j.svExtra)))why.push('须具雇主信或法定声明及替代证据')
 if(j.svProof!=='yes')why.push('尚未核实本段证据与期间')
 const hours=+j.hours,base=+j.svBase
 const full=j.svMode==='full'&&!/part[- ]time|兼[职職]/i.test(body)
 const part=j.svMode==='part'&&hours>0&&base>hours&&base<=168
 if(!full&&!part)why.push('须确认全职或提供兼职平均周工时及对应全职基准')
 const ok=!why.length,points=ok&&award!==null&&from<=to&&j.proof==='yes'&&j.paid==='yes'&&hours>=20&&hours<=168&&['au','off'].includes(region)
 return {why,found:signals(body),role:j.svRole,evidence:j.svEvidence,eligible:ok,marine:ok&&j.svRole==='hydro'&&j.svField==='yes',fraction:ok?(full?1:hours/base):0,start:ok?a:null,to:ok?to:null,from:points?from:null,points,region}
}
function workPeriods(rows,monthLabel){
 const months=new Map()
 for(const r of rows){
  if(!r.eligible)continue
  const d=new Date(r.start*86400000)
  for(let m=d.getUTCFullYear()*12+d.getUTCMonth();;m++){
   const first=dayIndex(monthLabel(m)+'-01'),next=dayIndex(monthLabel(m+1)+'-01')
   if(first===null||next===null||first>r.to)break
   const slot=months.get(m)||Array.from({length:next-first},()=>[])
   for(let n=Math.max(first,r.start);n<Math.min(next,r.to+1);n++)slot[n-first].push(r)
   months.set(m,slot)
  }
 }
 const timeline=[...months].sort(([a],[b])=>a-b).map(([m,days])=>{
  const ids=new Set()
  let conflict=0,overlap=0,fte=0,hydro=0,worked=0,marine=0
  for(const period of days){
   if(!period.length)continue
   period.forEach(r=>ids.add(r.id))
   if(new Set(period.map(v=>v.region).filter(v=>['au','off'].includes(v))).size>1){conflict++;continue}
   if(period.length>1)overlap++
   worked++
   const sea=period.filter(r=>r.marine)
   if(sea.length)marine++
   fte+=Math.max(...period.map(r=>r.fraction))
   if(sea.length)hydro+=Math.max(...sea.map(r=>r.fraction))
  }
  return {month:monthLabel(m),days:days.length,worked,marine,fte:fte/days.length,hydro:hydro/days.length,conflict,overlap,ids:[...ids]}
 })
 const round=n=>Math.floor((n+1e-9)*100)/100
 const total=id=>round(timeline.reduce((n,r)=>n+r[id],0))
 const blocks=[]
 for(const r of rows.filter(r=>r.marine).sort((a,b)=>a.start-b.start)){
  const prev=blocks.at(-1)
  if(prev&&prev.end+1>=r.start)prev.end=Math.max(prev.end,r.to)
  else blocks.push({start:r.start,end:r.to})
 }
 const anniversary=!timeline.some(t=>t.conflict)&&blocks.some(t=>iso(t.end+1)>=shifted(iso(t.start),2))
 return {timeline,fte:total('fte'),hydro:total('hydro'),months:Math.max(anniversary?24:0,timeline.filter(t=>t.marine===t.days).length),anniversary}
}
const areas={
 science:/mathematics|mathematical|calculus|linear algebra|geometry|physics|data analysis|statistics|information technology|programming|[数數][学學]|微[积積]分|物理|[统統][计計]|[编編]程|程式設計/i,
 spatial:/\bsurveying\b|geodesy|geodetic|photogrammetr|spatial (?:studies|data|science)|map projection|cadastral|land law|property law|land administration|land development|\b(?:gnss|gps|gis)\b|remote sensing|geographic information|hydrograph|bathymetr|[测測]量|地籍|土地法|土地[开開][发發]|[遥遙]感|地理[资資][讯訊]|地理信息/i,
 broad:/environmental studies|political science|geography|[环環]境研究|政治[学學]|地理[学學]/i,
 professional:/project management|communication|business practice|professional ethics|professional practice|[项項]目管理|[专專][业業]道德|專案管理|[沟溝]通/i,
 placement:/placement|internship|industry experience|work.integrated learning|实习|實習/i,
 project:/capstone|final.year|research project|thesis|[毕畢][业業](?:[项項]目|[设設][计計]|[论論]文)/i
}
export function surveyArea(text){
 if(excluded.test(text)&&!/internship|实习|實習/i.test(text))return 'other'
 for(const key of ['placement','project'])if(areas[key].test(text))return key
 const matches=Object.keys(areas).filter(id=>areas[id].test(text))
 return matches.length===1?matches[0]:'check'
}
const wanted=['GEOM90041','GEOM90045','ABPL90041']
const hydroUnits=units.map(([row,code,group,topic,title])=>({row,code,group,topic,title,term:clean(title)}))
const unitKeys=new Set(units.map(v=>v[1].toLowerCase()))
function analyseStudy(p,education,parsed,inputs,issues,edits){
 const study=(parsed.degreeLines??parsed.study).join('\n'),lines=(parsed.degreeLines??parsed.study).map(clean)
 const found=programs.flatMap(([school,title],i)=>lines.includes(clean(school))&&lines.includes(clean(title))?['p'+(i+1)]:[])
 const courses=education.rows.map((row,i)=>{
  const r={...row,svArea:edits?.[i]?.svArea,svMap:edits?.[i]?.svMap,svVerified:edits?.[i]?.svVerified}
  const text=r.title+' '+(r.usedOutline?r.outline.content:'')
  const auto=surveyArea(text)
  const group=Object.hasOwn(groups,r.svArea)?r.svArea:auto
  const include=r.status==='passed'&&+r.credit>0&&!['no','conflict'].includes(r.related)
  const entry={id:i+1,program:r.program,code:r.code,title:r.title,outline:r.usedOutline,credit:r.credit,status:r.status,grade:r.grade,auto,group,include}
  if(!map(p))return entry
  const terms=' '+clean(text)+' '
  const candidate=hydroUnits.filter(v=>terms.includes(' '+v.term+' ')).map(v=>v.code)
  const keys=String(r.svMap||'').toLowerCase().split(/[,，、\s]+/).filter(Boolean)
  const invalid=keys.filter(id=>!unitKeys.has(id))
  if(invalid.length)issues.push('第 '+(i+1)+' 门课程有未知水文编号 '+invalid.join('、'))
  const confirmed=include&&r.svVerified==='yes'&&!invalid.length?hydroUnits.filter(v=>keys.length?keys.includes(v.code.toLowerCase()):candidate.includes(v.code)).map(v=>v.code):[]
  return {...entry,candidate,confirmed}
 })
 const subjects=education.summaries.map(s=>{
  const list=courses.filter(r=>String(r.program)===String(s.program)&&r.include)
  const sum=a=>a.reduce((n,r)=>n+Number(r.credit),0)
  const total=sum(list)
  const content=Object.keys(groups).map(area=>{
   const rows=list.filter(r=>r.group===area),credits=sum(rows)
   return {area,credits,codes:rows.map(r=>r.code||r.title),percent:total?Math.floor(10000*credits/total+1e-8)/100:null}
  })
  return {program:s.program,total,content,partial:!!(s.review?.issues.length||s.unresolved||s.conflicts||!total||content.at(-1).credits||new Set(list.map(r=>r.code)).size!==list.length)}
 })
 if(foreign(p)&&subjects.length){
  if(subjects.length!==1||subjects[0].partial)issues.push('课程不全、分类待核、重复或跨学位，暂不带入学习量比例')
  else{
   for(const item of subjects[0].content.slice(0,2)){
    const key=k+item.area
    inputs[key]=String(item.percent)
    if(p[key]&&Math.abs(+p[key]-item.percent)>0.01)issues.push(groups[item.area]+'申报比例与学分估算不同')
   }
   for(const item of subjects[0].content.slice(2,6))if(!item.credits)issues.push('须另核 '+groups[item.area]+' 证据')
  }
 }
 if(local(p)){
  if(found.length===1&&subjects.length===1){
   inputs[k+'program']=found[0]
   if(p[k+'program']&&p[k+'program']!==found[0])issues.push('所选课程与授予院校及课程线索不一致')
  }
  if((p[k+'program']||found[0])==='p8'){
   const missing=wanted.filter(code=>!courses.some(v=>v.include&&v.code===code))
   if(missing.length)issues.push('墨尔本大学专业路径须核科目或等值证据 '+missing.join('、'))
  }
 }
 if(subjects.length===1&&/(?:bachelor|master|graduate diploma|doctor).*(?:surveying|hydrography|digital infrastructure engineering)/i.test(study)&&!/quantity surveying|building surveying/i.test(study)){
  if(valid(parsed.exact)){
   inputs[k+'award']=parsed.exact
   if(p[k+'award']&&p[k+'award']!==parsed.exact)issues.push('所填测量学历日期与成绩单不同')
  }
  if(land(p)&&/\b(?:four|4)[ -]years?\s+full[ -]time\b/i.test(study))inputs[k+'study']='48'
 }
 const matrix=map(p)?hydroUnits.map(({term,...v})=>({...v,candidates:courses.filter(r=>r.include&&r.candidate.includes(v.code)).map(r=>r.id),verified:courses.filter(r=>r.confirmed.includes(v.code)).map(r=>r.id)})):[]
 return {courses,subjects,found,matrix}
}
function englishInputs(p,inputs,issues){
 if(!test(p))return
 if(p.english){
  const t=readExam([p.english],'quantity')
  const id=({ielts:'IELTS',general:'IELTS',pte:'PTE',toefl:'TOEFL',c1:'C1',celpip:'CELPIP',lc:'LANGUAGECERT',met:'MET'})[t?.method]
  const era=t?.date<'2025-08-07'?'prior':'current'
  if(!id||!exams[id][era==='prior'?1:2])issues.push('英语报告不在本期 ISNSW 表内或不能唯一读取，请核原件')
  else if(p[k+'era']&&p[k+'era']!==era||p[k+era]&&p[k+era]!==id)issues.push('英语报告与所选考试类别或日期版本不同')
  else{
   inputs[k+'language']='test';inputs[k+'era']=era;inputs[k+era]=id;inputs[k+'taken']=t.date
   for(const [i,n] of Object.entries(t.scores))inputs[k+era+id+i]=n
   for(const name of ['taken',...bands.map((_,i)=>era+id+i)])if(p[k+name]&&p[k+name]!==inputs[k+name])issues.push('英语报告与填报不同 · '+(name==='taken'?'日期':bands[+name.at(-1)]))
  }
 }
 const get=name=>p[k+name]||inputs[k+name],era=get('era'),id=get(era)
 if(!Object.hasOwn(exams,id))return
 return {id,date:get('taken'),era,target:exams[id][era==='prior'?1:2],scores:bands.map((_,i)=>get(era+id+i))}
}
export function surveyTimeline(p,work,education,parsed,monthLabel,edits){
 const inputs={},issues=[]
 if(!main(p))return {inputs,issues,route:route(p),rows:[],courses:[],subjects:[],matrix:[],timeline:[],cpd:{rows:[]},review:true}
 const study=analyseStudy(p,education,parsed,inputs,issues,edits)
 const rows=work.entries.map((e,i)=>({id:i+1,...e.survey}))
 const periods=workPeriods(rows,monthLabel)
 if(periods.timeline.some(v=>v.conflict))issues.push('境内外工作日期冲突，已暂扣同日记录')
 if(periods.timeline.some(v=>v.overlap))issues.push('并行任职按每日最高一项负荷估算，请核重复工时')
 if(land(p)&&periods.fte<24)issues.push('低于 FAQ 一般参考的两年全职经验，兼职及具体情况由机构核定')
 if(marine(p)){
  if(periods.months)inputs[k+'marine']=String(periods.months)
  if(+p[k+'marine']>periods.months||periods.hydro<24)issues.push('水文实操与全职等值须另核，任职月数和工时分开列示')
 }
 const text=String(p.other||'').split(/\r?\n| · /).filter(surveyLine).join('\n')
 const cpd=cpdLedger(p[k+'lines']||text,p[k+'submission'])
 if(!grad(p)){
  if(text&&text.length<=8000)inputs[k+'lines']=text
  if(cpd.rows.length&&valid(p[k+'submission']))inputs[k+'cpd']=String(cpd.total)
  if(+p[k+'cpd']>cpd.total)issues.push('进修申报超过逐条证明合计，请补明细')
 }
 const exam=englishInputs(p,inputs,issues)
 return {rows,...study,...periods,exam,cpd,graduate:grad(p),paid:work.series.size,route:route(p),inputs,issues}
}
export function surveyCourse(d,o,r,{make,control,change}){
 control(d,'ISNSW 学习量归类',{'':'自动 · '+groups[surveyArea(r.title)],...groups},o.svArea,v=>change(o,'svArea',v))
 const panel=make(d,'details')
 make(panel,'summary','水文 S-5A · 按大纲核对')
 const codes=control(panel,'采用的官方编号，逗号分隔。留空表示采用报告中本课程的线索','text',o.svMap,v=>change(o,'svMap',v))
 const proof=control(panel,'已核课程实际涵盖所采用的全部编号',{'':'待核',yes:'已核实',no:'不计'},o.svVerified,v=>change(o,'svVerified',v))
 for(const el of d.querySelectorAll('input,select'))if(el!==proof)el.addEventListener(['number','text'].includes(el.type)?'input':'change',()=>{
  if(el===codes)o.svMap=codes.value
  proof.value='';change(o,'svVerified','')
 })
}
export function surveyControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','ISNSW · 每段实际职责与证明')
 const add=(key,label,kind={'':'待核',yes:'已核实',no:'否'})=>control(d,label,kind,o[key],v=>change(o,key,v))
 const role=add('svRole','测量职责领域',{'':'待核',...roles,other:'其他或技术辅助'})
 const field=add('svField','具有可转移的水文测量实操经验')
 const mode=add('svMode','该段工作性质',{'':'待核',full:'全职',part:'兼职'})
 const base=add('svBase','兼职折算依据 · 全职每周小时','number')
 const evidence=add('svEvidence','逐段任职证据',{'':'待核',letter:'雇主抬头签署信，含日期、职位、全兼职与工时、职责、技术、项目、签署日和联系人',stat:'自雇或无法取得雇主信，有法定声明'})
 const extra=add('svExtra','法定声明所附替代证据',{'':'待核',licence:'商业注册、执业或营业许可',tax:'税表或会计师营业期间证明',invoice:'客户合同、发票与收款记录',client:'客户独立说明或董事、客户声明',project:'图纸、现场记录、点云或平差报告等成果'})
 const proof=add('svProof','已核本段实际职责、期间与证据')
 function show(){
  field.parentElement.hidden=role.value!=='hydro'
  extra.parentElement.hidden=evidence.value!=='stat'
  base.parentElement.hidden=mode.value!=='part'
 }
 show()
 for(const el of [role,field,mode,base,evidence,extra,...Object.values(periods),ongoing].filter(el=>el?.addEventListener)){
  el.addEventListener(['number','textarea'].includes(el.type)?'input':'change',()=>{show();proof.value='';change(o,'svProof','')})
 }
}
export function surveyView(parent,r,{make,section}){
 const box=section(parent,'ISNSW · 测量课程、任职与进修',true)
 if(r.route.fee)make(box,'p','参考费用 AUD '+r.route.fee+'（未含适用 GST） · '+r.route.days+' 个工作日'+(r.route.due?' · 期限 '+r.route.due:''))
 if(r.review)return
 if(r.found.length)make(box,'p','附录 B 课程线索 · '+r.found.map(id=>menu[id]).join(' / '))
 for(const s of r.subjects){
  const panel=section(box,'学历组 '+s.program+' · 已通过 '+s.total+' 学分'+(s.partial?' · 待补全':''),true)
  for(const item of s.content.filter(v=>v.credits||['science','spatial'].includes(v.area)))make(panel,'p',groups[item.area]+' · '+item.credits+'/'+s.total+' 学分 · '+(item.percent===null?'—':item.percent+'%')+' · '+(item.codes.join('、')||'暂无'))
 }
 if(r.matrix.length){
  const panel=section(box,'水文 S-5A · 已核 '+r.matrix.filter(v=>v.verified.length).length+' / '+r.matrix.length+' 项',false)
  make(panel,'p','按原表行号核对。未覆盖的项目留空。第 209 行保留原表编号 E6.1c。')
  for(const group of new Set(r.matrix.map(v=>v.group))){
   const entries=r.matrix.filter(v=>v.group===group)
   const sub=section(panel,group+' · '+entries.length+' 项',false)
   const courses=ids=>ids.map(id=>'#'+id+' '+r.courses[id-1].code).join('、')||'—'
   for(const item of entries)make(sub,'p','第 '+item.row+' 行 · '+item.code+' '+item.title+' · 线索 '+courses(item.candidates)+' · 已核 '+courses(item.verified))
  }
 }
 make(box,'p','全职等值 '+r.fte+' 个月 · 水文实操任职 '+r.months+' 个月（全职等值 '+r.hydro+'） · 签证工时初筛 '+r.paid+' 个月')
 make(box,'small','按日历月内实际天数比例估计。并行岗位按每日最高负荷计，水文按完整月或两周年核对。签证工时仅列取得专业资格后已核实的完整月份。')
 for(const j of r.rows)make(box,'p','经历 '+j.id+' · '+[...j.found.map(id=>roles[id]),...j.why,j.eligible?'已核 '+roles[j.role]:'待核',j.points?'签证工时初筛符合':'未计签证工时'].join(' · '))
 if(r.timeline.length){
  const panel=section(box,'逐月查看任职及重叠',false)
  for(const t of r.timeline)make(panel,'p',t.month+' 经历 '+t.ids.join('/')+' · 任职 '+t.worked+'/'+t.days+' 天 · 水文 '+t.marine+' 天 · 全职等值 '+t.fte.toFixed(3)+' · 重叠 '+t.overlap+' 天 · 地点冲突 '+t.conflict+' 天')
 }
 if(r.graduate)make(box,'p','近两年毕业途径 · 须核测量学位完成证明')
 else{
  const panel=section(box,'进修初筛 '+r.cpd.total+' 小时 · 通常参考 20 小时',true)
  for(const t of r.cpd.rows)make(panel,'p','#'+t.id+' '+t.date+' · '+t.provider+' · '+t.activity+' · '+(t.hours??'—')+' 小时 · '+(t.why.join('、')||'列入，待核原件'))
 }
 if(r.exam)make(box,'p',r.exam.id+' '+(r.exam.date||'待核日期')+' · 听读写说 '+r.exam.scores.join('/')+' · 门槛 '+(r.exam.target?.join('/')||'待核'))
}
