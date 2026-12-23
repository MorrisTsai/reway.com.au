import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
import {readExam} from './english-report.js'
import {sources,indicators} from './aopa-data.js'
const k='gate_AOPA_',valid=v=>dayIndex(v)!==null
const iso=n=>new Date(n*86400000).toISOString().slice(0,10)
function plusMonths(date,n){
 if(!valid(date))return ''
 const d=new Date(date+'T00:00:00Z'),day=d.getUTCDate()
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n)
 const month=d.getUTCMonth()
 d.setUTCDate(day)
 if(d.getUTCMonth()!==month)d.setUTCDate(0)
 return d.toISOString().slice(0,10)
}
const linkNames=['移民评估','在澳工作','非认证学历途径','现行标准及过渡期','','申请指南与原版清单','CV 格式','章程细则 2 · 近期执业','英语证明','申请问答','2026 能力标准','2014 能力标准','','澳洲认证课程','认证会员','澳洲学历途径','章程细则 1 · 会员资格','强制声明指引','声明要求','恢复执业及例题','澳洲课程毕业生指南','2026 章程']
export const aopaSources=Object.fromEntries(linkNames.flatMap((v,i)=>v?[[sources[i],'AOPA · '+v]]:[]))
const programs={latrobe:'La Trobe University · Bachelor of Prosthetics and Orthotics (Honours) · 四年',usc:'University of the Sunshine Coast · Bachelor of Prosthetics and Orthotics · 三年',history:'历史或过渡课程，另核认可'}
const countries={uk:'英国',ca:'加拿大',us:'美国',ie:'爱尔兰共和国',nz:'新西兰'}
const yn={yes:'是',no:'否'}
const au=p=>p[k+'route']==='au',international=p=>p[k+'route']==='intl'
const active=p=>au(p)||international(p)
const eligible=p=>valid(p[k+'award'])&&valid(p[k+'submission'])&&p[k+'award']<=p[k+'submission']
const grad=p=>eligible(p)&&shifted(p[k+'award'],2)>=p[k+'submission']
const recency=p=>active(p)&&!grad(p)
const repeat=p=>recency(p)&&['a','b'].includes(p[k+'stream'])
const mentor=p=>repeat(p)&&p[k+'stream']==='b'
const stage=p=>international(p)&&['portfolio','resubmit'].includes(p[k+'stage'])
const english=p=>international(p)&&['ielts','pte'].includes(p[k+'language'])
const pair=p=>english(p)&&p[k+'sittings']==='pair'
const expired=p=>english(p)&&valid(p[k+'submission'])&&valid(p[k+'taken'])&&shifted(p[k+'taken'],2)<p[k+'submission']
const ext=p=>expired(p)&&p[k+'language']==='ielts'
const labels=['听力','阅读','写作','口语']
export function aopaFields({field,choose,yes,min,links,notes}){
 links.push(...[2,5,19,7,8,6,3,10,11,13,15,20,16,17,18,21].map(i=>sources[i]))
 const date=(name,title,when,optional=false)=>field(name,title,{date:true,optional},when)
 choose('route','假肢与矫形器 · 入门学历',{intl:'海外非认证双专业 · IHP 加移民评估',au:'澳洲认证学历 · 核对会员与移民证明',pending:'其他情况须另核'})
 date('submission','AOPA 申请日或模拟日',active)
 date('award','假肢与矫形器入门学历完成日',active)
 choose('program','澳洲认证课程',programs,au)
 choose('cohort','毕业当届课程认可状态',{full:'已核完整认证',transition:'AOPA 书面确认过渡安排',pending:'仅临时认可或未核'},au)
 yes('migrationAU','已另向 AOPA 确认移民评估及证明要求，未将自动会员资格视为移民结果',au)
 yes('migration','已在 IHP 申请选择移民评估并核对额外费用与结果函',international)
 yes('dual','入门学历同时覆盖假肢与矫形器，非单方向或技术员课程',international)
 min('aqf','按 Country Education Profiles 核实的专业等值 AQF',7,'级',international,10,1)
 yes('recognition','授予机构受认可，已核与澳洲 AQF 7 专业资格等值及成绩单双面',international)
 yes('fee','已核网上申请、清单、收费及本次适用的提交方式',active)
 yes('documents','已核学历、身份证明（护照、驾照或出生证明）与适用更名文件，复印件按要求逐页签注，含认证人职称、地址、签名及末页声明',active)
 yes('translations','非英语文件均有专业认证译文及译者签名、职称和地址，或无须翻译',active)
 choose('declarations','AOPA 强制声明材料核对（此处不签署）',{ready:'已逐项核对',review:'需另交法定声明及证据',pending:'尚未核对'},active)
 yes('cv','CV 按模板列教育、每段雇主、日期、岗位、职责、周工时、毕业后空档、每年 CPD 和本人签名日期',p=>international(p)||au(p)&&!grad(p))
 min('refs','可核实近期执业的专业推荐人',2,'人',p=>international(p)||au(p)&&!grad(p),100,1)
 choose('registration','资格取得国、现任及所有曾执业国家的许可证明',{all:'各地都有主管机构',none:'各地均无主管机构',mixed:'两种情况均有',pending:'有未核、限制或纪律事项'},international)
 yes('licences','各适用地主管机构证明涵盖无条件执业期间、未被撤销及无待决纪律程序',p=>international(p)&&['all','mixed'].includes(p[k+'registration']))
 yes('legal','无主管机构的各地均有公证人或太平绅士见证的法律声明',p=>international(p)&&['none','mixed'].includes(p[k+'registration']))
 choose('language','AOPA 英语依据',{degree:'指定国家英语入门学位',ielts:'IELTS Academic',pte:'PTE Academic'},international)
 const degree=p=>international(p)&&p[k+'language']==='degree'
 choose('country','入门专业学历取得地',{...countries,za:'南非 · 版本冲突须核',pending:'其他地区'},degree)
 yes('medium','该大学入门双专业以英语授课，未使用额外硕士替代',degree)
 choose('sittings','专业英语场次',{one:'一场',pair:'两场同类合并',osr:'IELTS 单科重考后正式完整报告'},english)
 yes('test','已核认证成绩或考试机构直送，申请时可查验，已在申请前取得',english)
 for(const suffix of ['','B']){
  const show=suffix?pair:english,label='AOPA 第 '+(suffix?2:1)+' 场 · '
  date('taken'+suffix,label+'考试日',show)
  for(const method of ['ielts','pte']){
   const when=p=>show(p)&&p[k+'language']===method,ielts=method==='ielts'
   for(const [i,v] of labels.entries())min(method+i+suffix,label+method.toUpperCase()+' '+v,0,'分',when,ielts?9:90,ielts?0.5:1)
   min(method+'Total'+suffix,label+method.toUpperCase()+' 总分',ielts?7:65,'分',when,ielts?9:90,ielts?0.5:1)
  }
 }
 yes('osr','原成绩只有一项不足 7，已核正式单科重考结果',p=>english(p)&&p[k+'sittings']==='osr')
 yes('combine','已取得 AOPA 对两场 PTE 合并及各场底线的书面确认',p=>pair(p)&&p[k+'language']==='pte')
 date('begin','英语延用 · 连续认证执业开始日',ext)
 date('end','英语延用 · 最近执业结束日（持续者填至申请日）',ext)
 yes('extend','已核认可国家连续认证任职、英语为主要执业语言及旧成绩例外适用性',ext)
 yes('annualHours','已核各十二个月至少 200 小时，或已由 AOPA 确认适用的累计、豁免或复业口径',recency)
 yes('history','已逐段核对毕业后全部执业及空档，未以学生实习代替执业',recency)
 min('hours','近五年实际专业执业时数（含适用无薪及非临床）',0,'小时',recency,43900,0.01)
 choose('experience','毕业后合计执业经验（含五年前）',{less:'少于两年',equal:'正好两年',more:'超过两年'},recency)
 date('gapStart','最长连续空档首日（无空档留空）',recency,true)
 date('gapEnd','最长连续空档末日（含当日）',recency,true)
 choose('stream','恢复执业方案',{none:'未获分配',a:'A · 独立',b:'B · 导师督导',pending:'正在等委员会确认'},recency)
 date('cpdStart','方案开始日',repeat)
 date('cpdEnd','方案完成日',repeat)
 min('required','委员会书面指定 CPD 总点数',0,'点',repeat,240,1)
 min('earned','已核方案 CPD 总点数',0,'点',repeat,100000,0.01)
 min('annual','最低年度完成点数',0,'点',repeat,100000,0.01)
 yes('audit','已完成能力对照、必修类别、CPD 记录、年度审计及结业核验，已获恢复确认',repeat)
 min('mentorYears','导师毕业后执业年限',5,'年',mentor,100,0.01)
 yes('mentor','导师为现任正式认证会员，有督导经验且提名获批，已完成指导和反思报告',mentor)


 choose('stage','非认证学历评估进度',{first:'第一阶段 · 资格审查',missing:'第一阶段 · 补件',portfolio:'第二阶段 · 首次提交',resubmit:'第二阶段 · 唯一一次补交'},international)
 const missing=p=>international(p)&&p[k+'stage']==='missing'
 date('notice','收到第一阶段补件通知日',missing)
 date('reply','补件提交日',missing)
 yes('invited','已通过第一阶段并收到第二阶段邀请',stage)
 date('invitation','第二阶段邀请日或未达标补交通知日',stage)
 date('sent','本次作品集提交日或计划日',stage)
 choose('extension','第二阶段延期',{none:'无',month:'经理已批准不超过一个月',committee:'委员会另批'},stage)
 date('approved','书面批准的新期限',p=>stage(p)&&['month','committee'].includes(p[k+'extension']))
 choose('edition','以邀请函和附件为准的能力清单',{2014:'2014 · 申请指南附件三 · 68 项',2026:'2026 · 现行标准 · 64 项',pending:'未确认版本'},stage)
 yes('version','已向 AOPA 确认本次作品集适用的标准及提交格式',stage)
 field('matrix','仅填匿名证据索引，每行如 AOPA 2014 E1 | video | 1.1.1,2.1.2。其他格式用 doc 或 audio。不得填患者信息或上传录音。',{branchOnly:true,multiline:true},stage)
 yes('authentic','独立完成并签署真实性声明，模拟材料已明确标识及说明',stage)
 yes('privacy','资料去标识，客户录音或录像已获书面或视听同意，非英语录制有转录与认证翻译',stage)
 yes('video','至少一份清晰录像展示本人执行临床或技术任务，声音及画面可辨',stage)
 yes('list','已核附件清单、各证据标签、日期、格式、位置、封面、指标及逐件本人书面说明',stage)
 yes('copies','已核数字及纸质提交、认证副本和自存备份，或获 AOPA 另行书面指示',stage)
 yes('unmet','本次已逐项核对首次未满足指标及新增证据',p=>stage(p)&&p[k+'stage']==='resubmit')
 choose('appeal','核对不成功后申诉期限',yn,active)
 const appeal=p=>active(p)&&p[k+'appeal']==='yes'
 date('refused','不成功通知日',appeal)
 date('appealDay','书面申诉日',appeal)
 yes('grounds','已核现行程序、费用、理由及证据，未以申诉代替申请材料',appeal)
 notes.push('会员指南 2026 第 9 页另列每十二个月 200 小时，第 10 页按每离岗一年 20 小时 CPD；恢复指引示例与细则采用累计及点数。须核委员会适用口径，不将点数换算成小时。PTE 与单科重考按现行 IHP 页核对。','移民评估与会员申请须分清。国际申请人应选含移民评估的申请，第一阶段通过后才进入第二阶段。现行网页采用在线提交，旧指南的纸本要求请核对邀请函。','AOPA 2026 标准已生效，会员过渡期 24 个月。2024 申请指南仍按 2014 清单，不能按相同编号自动互换。这里只核索引，不生成作品集、说明或能力结论。','近期执业包含使用专业技能的有薪或无薪岗位，按毕业后连续空档与近五年实际小时分别核对。恢复方案以委员会指定为准。','强制声明须本人核实职业伦理、近期执业、CPD、良好执业状态、定罪事项、适任、隐私、资料更新和审计。不能声明时须通知 AOPA。请勿在此提交个人敏感资料。')
}
const pattern=/^AOPA\s+(2014|2026)\s+E([1-9]\d*)\s*[|｜]\s*(video|doc|audio)\s*[|｜]\s*((?:\d+\.\d+\.\d+)(?:\s*[,，、]\s*\d+\.\d+\.\d+)*)$/i
export const aopaLine=line=>pattern.test(line.trim())
export function portfolio(text,year){
 const rows=[],issues=[],index=indicators[year]
 if(!Array.isArray(index))return {rows,issues,map:[]}
 const seen=new Set(),codes=new Set(index.map(([id])=>id))
 for(const [i,line] of String(text||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean).entries()){
  const m=pattern.exec(line),label='索引第 '+(i+1)+' 行 · '
  if(!m||m[1]!==String(year)){issues.push(label+'格式或标准版本不符');continue}
  const id=m[2],ids=m[4].split(/\s*[,，、]\s*/)
  if(seen.has(id)||new Set(ids).size!==ids.length){issues.push(label+'证据编号或指标重复');continue}
  if(ids.some(code=>!codes.has(code))){issues.push(label+'存在本版以外的指标');continue}
  seen.add(id)
  rows.push({id,format:m[3].toLowerCase(),ids})
 }
 const map=index.map(([code,name])=>({code,name,ids:rows.filter(v=>v.ids.includes(code)).map(v=>v.id)}))
 if(rows.length<2)issues.push('作品集须有多份证据')
 if(!rows.some(v=>v.format==='video'))issues.push('未索引临床或技术操作录像')
 const missing=map.filter(v=>!v.ids.length)
 if(missing.length)issues.push('未对应证据的指标 '+missing.length+' 项 · '+missing.map(v=>v.code).join('、'))
 return {rows,issues,map}
}
function language(p,get,issues,details,order){
 if(get('language')==='degree'&&get('country')==='za')issues.push('2026 会员指南列南非，现行 IHP 网页与考试指引未列，须书面确认')
 if(!english(p))return
 const method=get('language'),ielts=method==='ielts',target=ielts?7:65,step=ielts?0.5:1
 const dates=[get('taken'),...(pair(p)?[get('takenB')]:[])],scores=[]
 for(const [i,date] of dates.entries()){
  const suffix=i?'B':'',name='第 '+(i+1)+' 场 · '
  order(date,get('submission'),name+'考试日晚于申请日')
  const parts=labels.map((_,j)=>get(method+j+suffix)),total=get(method+'Total'+suffix)
  if(parts.some(v=>v==null||v===''))continue
  scores.push(parts.map(Number))
  if([...parts,total].some(v=>v!==undefined&&v!==''&&!Number.isInteger(+v/step)))issues.push(name+'分值间隔不正确')
  if(ielts&&total&&Math.round(parts.reduce((s,v)=>s+Number(v),0)/2)/2!==+total)issues.push(name+'雅思总分与四科不符')
  if(pair(p)&&ielts)for(const [j,v] of parts.entries())if(+v<6.5)issues.push(name+labels[j]+' 低于双场底线 6.5')
 }
 if(pair(p)){
  if(dates.every(valid)&&dates[0]>=dates[1])issues.push('两场须按不同日期先后填写')
  order(dates[1],plusMonths(dates[0],6),'两次考试相隔超过六个月')
  if(!ielts)details.push('PTE 双场按申请指南核总分及四项，未公布的分项底线须书面确认')
 }
 if(!ielts&&get('sittings')==='osr')issues.push('单科重考仅限雅思')
 if(scores.length===dates.length)for(const [j,label] of labels.entries()){
  const best=Math.max(...scores.map(v=>v[j]))
  details.push(label+' · '+scores.map(v=>v[j]).join(' / ')+' · 目标 '+target)
  if(best<target)issues.push(label+' 尚差 '+(target-best)+'分')
 }
 if(expired(p)){
  if(!ielts)issues.push('PTE 距申请超过两年，无自动延用依据')
  else{
   order(dates[0],get('begin'),'旧成绩延用的执业开始早于首场，须核认可')
   order(get('begin'),shifted(dates[0],1),'连续执业开始距首场超过十二个月')
   order(get('begin'),get('end'),'英语延用日期倒置')
   order(get('end'),get('submission'),'延用期间超出递交日')
   order(get('submission'),shifted(get('end'),1),'结束执业距申请超过十二个月')
   order(get('award'),get('begin'),'英语延用早于资格完成')
  }
 }
}
function threshold(award,date){
 if(!valid(award)||!valid(date)||award>date)return null
 if(shifted(award,2)>=date)return 0
 if(shifted(award,5)<=date)return 1000
 for(const n of [3,4])if(shifted(award,n)===date)return n*200
 return null
}
export function aopaChecks(p,get,issues,details){
 if(!active(p))return
 const date=get('submission'),award=get('award')
 const order=(a,b,msg)=>{if(valid(a)&&valid(b)&&a>b)issues.push(msg)}
 const due=(from,to,n,label)=>{
  if(!valid(from))return ''
  const deadline=iso(dayIndex(from)+n)
  details.push(label+'节点 · '+deadline)
  order(from,to,label+'早于通知')
  order(to,deadline,label+'超过 '+n+' 天')
  return deadline
 }
 order(award,date,'专业资格尚未完成')
 if(au(p)&&grad(p))details.push('澳洲认可课程近期毕业者按现行申请网页可免 CV，若实际收件指示要求仍须提交')
 if(get('declarations')==='review')issues.push('无法完成全部声明，须由委员会审理')
 if((international(p)||recency(p))&&get('refs')&&!Number.isInteger(+get('refs')))issues.push('推荐人数须为整数')
 if(au(p)&&get('program')==='history'&&get('cohort')!=='transition'&&get('cohort')!=='full')issues.push('历史课程须有正式认可依据')
 if(grad(p))details.push('毕业未超过两年 · 近期执业豁免，海外途径仍核 CV')
 if(recency(p)){
  const need=threshold(award,date),hours=get('hours'),experience=get('experience')
  const a=get('gapStart'),b=get('gapEnd')
  if(!!a!==!!b)issues.push('请补齐最长空档首末日')
  order(a,b,'空档日期倒置')
  if(valid(a)&&valid(award)&&a<=award||valid(b)&&valid(date)&&b>=date)issues.push('空档应在毕业后、申请前')
  if(need===null&&get('annualHours')!=='yes')issues.push('非整年毕业期间按每年 200 小时比例复核，须确认部分年度口径')
  else if(need===null)details.push('部分年度门槛由申请人另核，未自动推算')
  else details.push('近期执业时数参考 · '+(hours||'待填')+' / '+need+' 小时')
  if(valid(award)&&valid(date)&&hours&&+hours>24*Math.min(dayIndex(date)-dayIndex(award),dayIndex(date)-dayIndex(shifted(date,-5))))issues.push('申报时数超过毕业后可用期间')
  if(experience==='equal')issues.push('正好两年经验的分类须由 AOPA 确认')
  let gap=false
  if(valid(a)&&valid(b)&&['less','more'].includes(experience)){
   const edge=shifted(a,experience==='less'?2:3),after=iso(dayIndex(b)+1)
   if(after===edge)issues.push('连续空档正处于复业边界，细则与示例表述不同，须确认')
   if(after>edge)gap=true
   if(gap){
    const five=shifted(a,5)
    const expected=experience==='less'||after>five?'b':'a'
    if(after===five&&experience==='more')issues.push('五年空档同时涉及两种方案，请以委员会决定为准')
    else{
     details.push('连续空档提示 · '+(expected==='b'?'导师督导':'独立恢复'))
     if(repeat(p)&&get('stream')!==expected)issues.push('所选复业方案与空档分组不同，须核分配函')
    }
   }
  }
  if(!repeat(p)){
   if(gap)issues.push('连续空档超过近期执业限制，须核恢复方案')
   if(need&&hours!==''&&hours!=null&&+hours<need)issues.push('专业执业尚差 '+(need-Number(hours))+'小时，须核恢复方案')
  }else{
   const min=mentor(p)?150:90,max=mentor(p)?240:150,annual=mentor(p)?50:30
   const start=get('cpdStart'),end=get('cpdEnd')
   order(start,end,'恢复方案日期倒置')
   if(valid(start)&&valid(end)&&(mentor(p)?end>shifted(start,3):end>=shifted(start,2)))issues.push(mentor(p)?'导师方案超过 36 个月':'独立方案须在不足 24 个月内完成')
   if(+get('required')<min||+get('required')>max)issues.push('细则点数范围 '+min+'–'+max+'，须核委员会指定点数和新版时数口径')
   if(+get('earned')<+get('required'))issues.push('累计 CPD 尚差 '+(+get('required')- +get('earned'))+'点')
   if(+get('annual')<annual)issues.push('年度 CPD 至少 '+annual+' 点')
   if(valid(end)&&valid(date)&&end>date)issues.push('恢复方案完成晚于申请，不能视为申请时已满足')
   if(+get('annual')>+get('earned'))issues.push('单年记录超过总点数')
   details.push('细则基准每离岗一年 30 点 · '+min+'–'+max+' 点，方案时数与点数不可混算')
  }
 }
 if(international(p)){
  if(get('aqf')&&!Number.isInteger(+get('aqf')))issues.push('AQF 等级须为整数')
  language(p,get,issues,details,order)
  if(get('stage')==='missing'){
   order(date,get('notice'),'补件通知早于申请')
   due(get('notice'),get('reply'),30,'第一阶段补件')
  }
  if(stage(p)){
   const from=get('invitation'),sent=get('sent'),extended=['month','committee'].includes(get('extension'))
   order(date,from,'邀请或补交通知早于第一阶段申请')
   const limit=due(from,extended?null:sent,112,'第二阶段十六周')
   if(extended){
    order(from,sent,'提交早于邀请')
    order(limit,get('approved'),'新期限早于原期限')
    if(get('extension')==='month')order(get('approved'),plusMonths(limit,1),'延期超过一个月须委员会批准')
    order(sent,get('approved'),'超过获批延期')
   }
   const v=portfolio(get('matrix'),get('edition'))
   issues.push(...v.issues)
   if(v.map.length)details.push('已索引 '+v.rows.length+' 件 · 覆盖 '+v.map.filter(r=>r.ids.length).length+' / '+v.map.length+' 项，是否达标由评审决定')
   for(const r of v.map)details.push(get('edition')+' · '+r.code+' '+r.name+' · '+(r.ids.map(v=>'E'+v).join('、')||'待核'))
  }
 }
 if(get('appeal')==='yes'){
  order(date,get('refused'),'结果早于申请')
  due(get('refused'),get('appealDay'),7,'2024 指南申诉')
 }
}

const areas=[
 ['假肢',/\bprosthe(?:sis|ses|tic\w*|tist)\b|假肢|[义義]肢/i],
 ['矫形器',/\bortho(?:sis|ses|tic\w*|tist)\b|[矫矯]形器|支具/i],
 ['生物力学与步态',/biomechanic|gait analysis|kinesiology|生物力[学學]|步[态態]/i],
 ['解剖与病理',/anatomy|physiology|pathology|解剖|生理|病理/i],
 ['处方与适配',/prescri(?:ption|b)|fitting|alignment|socket design|适配|適配|[处處]方/i],
 ['取型与制作',/casting|fabricat|laminat|material science|cad.cam|取型|制作|製作/i],
 ['评估与康复',/assessment|rehabilitat|outcome measures|康[复復]|[评評]估/i],
 ['专业实践',/clinical practice|placement|ethics|evidence.based|[实實][习習]|[伦倫]理/i]
]
const hits=s=>areas.flatMap(([name,re])=>re.test(s)?[name]:[])
const title=/\b(?:orthotist|prosthetist)\b|(?:[义義]肢|假肢|[矫矯]形器)[师師]/i
const auxiliary=/technician|assistant|student (?:orthotist|prosthetist)|clinical placement|技[术術][员員]|助理|[实實][习習]/i
function claim(body){
 const found=[...String(body).matchAll(/(?:total (?:practice |professional )?hours|[总總](?:执业|執業)?(?:工[时時]|小[时時]))\s*[:：]\s*(\d+(?:,\d{3})*(?:\.\d+)?)(?![\d.,])/gi)]
 return found.length===1?found[0][1].replaceAll(',',''):''
}
export function aopaJob(j,c,reasons){
 const why=[...reasons],body=j.body||'',a=dayIndex(j.startDay),award=dayIndex(c.award),date=dayIndex(c.date)
 const b=j.current?Math.min(c.last,date-1):dayIndex(j.endDay),from=Math.max(a,award+1),to=Math.min(b,c.last,date-1)
 if([a,b,date,award].includes(null)||from>to)why.push('须核毕业后实际任职期间')
 if(j.opProof!=='yes'||!['clinical','other'].includes(j.opRole))why.push('须核 O&P 专业职责、证明与任职期间')
 if(/never worked|not an? (?:orthotist|prosthetist)|aspiring|desired position|no experience|未[从從]事|[并並]非/i.test(body))why.push('须拆分求职意向和否定表述')
 if(/dental prosthetist|dental prosthetics/i.test(body))why.push('牙科修复岗位不能作假肢与矫形器执业')
 if(auxiliary.test(body)&&j.opSeparate!=='yes')why.push('先排除学生、助理或纯技术员工作')
 const hours=Number(j.opActual??claim(body)),hourIssues=[]
 const estimate=!why.length&&+j.hours>0&&+j.hours<=168&&!(hours>0)?Math.round((to-from+1)*Number(j.hours)/7*100)/100:null
 if(!(hours>0&&hours<=24*(to-from+1)))hourIssues.push('实际总工时缺失、冲突或超过期间')
 if(from!==a||to!==b||j.current&&j.opCut!=='yes')hourIssues.push('期间跨资格或递交边界，须拆分实际工时')
 const points=!why.length&&j.relevant==='yes'&&j.proof==='yes'&&j.paid==='yes'&&+j.hours>=20&&+j.hours<=168&&['au','off'].includes(j.region)
 return {why,hourIssues,estimate,role:j.opRole,points,region:j.region,paid:j.paid,from:why.length?null:from,to:why.length?null:to,hours:Number.isFinite(hours)?hours:0,distinct:j.opDistinct==='yes',title:title.test(body),hits:hits(body),english:j.opEnglish==='yes'&&Object.hasOwn(countries,j.opCountry)&&j.region!=='au'||j.opEnglish==='yes'&&j.opCountry==='au'&&j.region!=='off',country:j.opCountry}
}
function intervals(list,start,end){
 const cuts=new Set([start,end+1])
 for(const r of list){cuts.add(r.from);cuts.add(r.to+1)}
 const dates=[...cuts].sort((a,b)=>a-b)
 return dates.slice(1).map((v,i)=>{
  const a=dates[i],b=v-1
  return {from:iso(a),to:iso(b),days:v-a,ids:list.filter(r=>r.from<=a&&r.to>=b).map(v=>v.id)}
 })
}
function collect(p,rows,inputs,issues){
 const award=p[k+'award'],date=p[k+'submission'],start=dayIndex(award)+1,end=dayIndex(date)-1
 const usable=rows.filter(v=>v.from!==null),five=dayIndex(shifted(date,-5))
 const timeline=eligible(p)&&end>=start?intervals(usable,start,end):[]
 const gaps=timeline.filter(v=>!v.ids.length).sort((a,b)=>b.days-a.days)
 const days=timeline.reduce((n,v)=>n+(v.ids.length?v.days:0),0)
 let total=0,paid=0,complete=true
 for(const r of usable){
  if(r.to<five)continue
  if(r.from<five)r.hourIssues.push('请在 '+iso(five)+' 拆分五年窗口，不按日摊算总工时')
  const peers=usable.filter(v=>v!==r&&v.from<=r.to&&v.to>=r.from)
  if(peers.some(v=>!v.distinct||!r.distinct||v.region!==r.region||v.from===r.from&&v.to===r.to&&v.hours===r.hours&&v.role===r.role))r.hourIssues.push('重叠期间须排除重复并核地区与独立工时')
  if(peers.length&&peers.reduce((n,v)=>n+v.hours,r.hours)>24*(Math.max(r.to,...peers.map(v=>v.to))-Math.min(r.from,...peers.map(v=>v.from))+1))r.hourIssues.push('重叠工时超过日历期间')
  if(r.hourIssues.length){complete=false;continue}
  total+=r.hours
  if(r.paid==='yes')paid+=r.hours
 }
 total=Math.round(total*100)/100
 const known=eligible(p)&&rows.length>0&&rows.every(v=>!v.why.length||v.role==='excluded')
 if(recency(p)&&rows.length){
  if(!known)issues.push('尚无完整的已核任职，无法验证空档及总时数')
  for(const r of usable)if(r.to>=five&&r.hourIssues.length)issues.push('经历 '+r.id+' · '+r.hourIssues.join('、'))
  if(known){
   if(complete)inputs[k+'hours']=String(total)
   if(gaps.length){inputs[k+'gapStart']=gaps[0].from;inputs[k+'gapEnd']=gaps[0].to}
   if(days<730)inputs[k+'experience']='less'
   else if(days>731)inputs[k+'experience']='more'
   else if(!gaps.length||gaps.length<=2&&gaps.every(g=>g.from===iso(start)||g.to===iso(end))){
    const jobs=timeline.filter(v=>v.ids.length)
    const after=iso(dayIndex(jobs.at(-1).to)+1),edge=shifted(jobs[0].from,2)
    inputs[k+'experience']=edge===after?'equal':edge<after?'more':'less'
   }else issues.push('零散任职合计处于两年边界，须核历年口径')
   for(const v of ['hours','gapStart','gapEnd','experience']){
    const key=k+v
    if(p[key]&&!(v==='hours'&&!complete)&&(v==='hours'?+p[key]!==total:p[key]!==inputs[key]))issues.push('手填近期执业与记录不一致 · '+v)
   }
  }
 }
 const annual=[]
 if(recency(p)&&eligible(p))for(let n=1;n<=5;n++){
  const a=dayIndex(shifted(date,-n)),b=dayIndex(shifted(date,1-n))-1
  if(a===null||a<dayIndex(award))break
  const matches=usable.filter(v=>v.from<=b&&v.to>=a)
  const exact=known&&matches.every(v=>v.from>=a&&v.to<=b&&!v.hourIssues.length)
  const value=exact?Math.round(matches.reduce((s,v)=>s+v.hours,0)*100)/100:null
  annual.push({from:iso(a),to:iso(b),ids:matches.map(v=>v.id),hours:value,short:value===null?null:Math.max(0,200-value)})
 }
 const english=usable.filter(v=>v.english),coverage=ext(p)&&english.length?intervals(english,Math.min(...english.map(v=>v.from)),Math.max(...english.map(v=>v.to))):[]
 if(ext(p)&&rows.length){
  if(coverage.length&&coverage.every(v=>v.ids.length)){inputs[k+'begin']=coverage[0].from;inputs[k+'end']=coverage.at(-1).to}
  const a=dayIndex(p[k+'begin']),b=dayIndex(p[k+'end'])
  if(a!==null&&b!==null){
   const stop=Math.min(b,end)
   const covered=coverage.reduce((s,v)=>s+(v.ids.length?Math.max(0,Math.min(dayIndex(v.to),stop)-Math.max(a,dayIndex(v.from))+1):0),0)
   if(covered<stop-a+1)issues.push('英语延用缺 '+(stop-a+1-covered)+' 天连续执业证明')
  }else if(!inputs[k+'begin'])issues.push('英语延用尚缺连续执业证明')
 }
 return {timeline,annual,known,days,total,paid:Math.round(paid*100)/100,coverage,need:threshold(award,date)}
}


export function aopaTimeline(p,work,education,parsed){
 const inputs={},issues=[],study=parsed.study.join('\n')
 const courses=education.rows.map(r=>({program:r.program,code:r.code,title:r.title,status:r.status,grade:r.grade,credit:r.credit,outline:r.usedOutline,
  hits:hits(r.title+' '+(r.usedOutline?r.outline.content:'')),include:r.status==='passed'&&+r.credit>0&&!['conflict','no'].includes(r.related)}))
 const subjects=education.summaries.flatMap(s=>{
  const list=courses.filter(r=>r.include&&String(r.program)===String(s.program))
  const sum=rows=>rows.reduce((v,r)=>v+Number(r.credit),0)
  return areas.map(([name])=>{
   const found=list.filter(r=>r.hits.includes(name))
   return {name,program:s.program,credits:sum(found),total:sum(list),codes:found.map(r=>r.code||r.title)}
  })
 })
 if(education.summaries.length===1&&/(?:bachelor|master|degree|[学學]士|本科).{0,100}(?:prosthetics?\s*(?:and|&|\/)\s*orthotics?|orthotics?\s*(?:and|&|\/)\s*prosthetics?)|(?:假肢|[义義]肢).{0,8}[矫矯]形器.{0,10}[学學]士/i.test(study)){
  if(valid(parsed.exact)){
   inputs[k+'award']=parsed.exact
   if(valid(p[k+'award'])&&p[k+'award']!==parsed.exact)issues.push('请核专业毕业日与成绩单差异')
  }
  if(au(p)&&/Bachelor of Prosthetics and Orthotics/i.test(study)){
   const la=/La Trobe University/i.test(study),usc=/University of the Sunshine Coast/i.test(study)
   if(la&&!usc&&/Honours/i.test(study))inputs[k+'program']='latrobe'
   if(usc&&!la&&!/Honours/i.test(study))inputs[k+'program']='usc'
  }
 }
 if(international(p)&&p.english){
  const tests=p.english.split(/\s+·\s+(?=IELTS Academic|Academic IELTS|OET|PTE Academic|TOEFL iBT|Cambridge C[12])/i).map(v=>readExam([v],true))
  const method=tests[0]?.method
  if(tests.length<=2&&['ielts','pte'].includes(method)&&tests.every(v=>v?.method===method)&&(!p[k+'language']||p[k+'language']===method)){
   inputs[k+'language']=method
   if(!p[k+'sittings']||pair(p)===(tests.length===2)){
    if(p[k+'sittings']!=='osr')inputs[k+'sittings']=tests.length===2?'pair':'one'
    for(const [i,t] of tests.sort((a,b)=>a.date.localeCompare(b.date)).entries()){
     const s=i?'B':''
     inputs[k+'taken'+s]=t.date
     for(const [j,v] of Object.entries(t.scores))inputs[k+method+j+s]=v
     if(t.overall)inputs[k+method+'Total'+s]=t.overall
    }
   }
  }
 }
 const rows=work.entries.map((e,i)=>({id:i+1,...e.aopa}))
 const lines=String(p.other||'').split(/\r?\n| · /).map(s=>s.trim()).filter(aopaLine).join('\n')
 const matrix=portfolio(p[k+'matrix']||lines,p[k+'edition'])
 const proposed=portfolio(lines,p[k+'edition'])
 if(stage(p)&&lines&&proposed.rows.length&&!proposed.issues.some(v=>v.startsWith('索引第')))inputs[k+'matrix']=lines
 return {rows,courses,subjects,matrix,inputs,issues,...collect(p,rows,inputs,issues)}
}
export function aopaControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','AOPA · 近期执业与签证年资')
 const add=(key,label,type={'':'待核',yes:'已核实',no:'否'})=>control(d,label,type,o[key],v=>change(o,key,v))
 const kind=add('opRole','O&P 专业角色',{'':'待核',clinical:'临床假肢或矫形器执业',other:'运用专业技能的非临床工作',excluded:'不属于此专业执业'})
 const actual=control(d,'任职证明所列本段实际总小时','number',o.opActual??claim(j.body),v=>change(o,'opActual',v))
 const separate=add('opSeparate','已分离学生、助理和纯技术员期间')
 const distinct=add('opDistinct','重叠工作已核工时独立且地区一致')
 const cut=add('opCut','在职期间总时数仅截至申请前一日或结算月末较早者')
 const country=add('opCountry','英语延用 · 任职国家',{'':'未使用',au:'澳洲',...countries})
 const english=add('opEnglish','连续以英语为主要执业语言且全段为认证执业者')
 const proof=add('opProof','已核实专业任职、日期、实际工时和证据')
 function show(){
  separate.parentElement.style.display=auxiliary.test(periods.body.value)?'':'none'
  cut.parentElement.style.display=ongoing?.checked||j.current?'':'none'
  english.parentElement.style.display=country.value?'':'none'
 }
 show()
 for(const field of [kind,actual,separate,distinct,cut,country,english,...Object.values(periods),ongoing].filter(Boolean)){
  field.addEventListener(['number','textarea'].includes(field.type)?'input':'change',()=>{
   if(field===periods.body){actual.value=claim(field.value);change(o,'opActual',actual.value)}
   show();proof.value='';change(o,'opProof','')
  })
 }
}
export function aopaView(parent,r,{make,section}){
 const box=section(parent,'假肢与矫形器 · 学历、执业与证据索引',true)
 const study=section(box,'课程与大纲线索',true)
 for(const v of r.subjects)make(study,'p','第 '+v.program+' 组 · '+v.name+' · '+(v.codes.join('、')||'待核')+' · '+v.credits+' / '+v.total+' 学分')
 make(study,'small','同一门课可涉及多类。双方向线索不代表专业资格已获认可。')
 make(box,'p','去重执业 '+r.days+' 天 · 近五年已核 '+r.total+' 小时 · 其中带薪 '+r.paid+' 小时 · '+(r.need===null?'门槛待核':r.need?'参考要求 '+r.need+' 小时':'近期毕业豁免'))
 for(const v of r.rows)make(box,'p','经历 '+v.id+' · '+(v.hits.join('、')||'职责待核')+' · '+(v.role==='excluded'?'已排除':[...v.why,...v.hourIssues].join('、')||v.hours+' 小时')+(v.estimate===null?'':' · 按周工时粗估 '+v.estimate+' 小时，未计入实际总时数'))
 if(r.annual.length){
  const byYear=section(box,'每十二个月工时 · 申请日前倒推',true)
  for(const a of r.annual)make(byYear,'p',a.from+' – '+a.to+' · '+(a.hours===null?'缺完整证据或跨年，请分段核工时':a.hours+' / 200 小时'+(a.short?' · 差 '+a.short+' 小时，另核累计口径':'')))
 }
 if(r.timeline.length&&r.rows.length){
  const list=section(box,'毕业后任职与空档',true)
  for(const v of r.timeline)make(list,'p',v.from+' – '+v.to+' · '+(v.ids.length?'经历 '+v.ids.join('、'):r.known?'空档':'缺已核记录')+' · '+v.days+' 天')
 }
 if(r.matrix.map.length){
  const matrix=section(box,'作品集指标 · 已索引 '+r.matrix.map.filter(v=>v.ids.length).length+' / '+r.matrix.map.length,true)
  make(matrix,'small','仅核索引覆盖。旧版指南所举 25–30 件为示例，不代表强制数量。请勿上传临床材料。')
  for(const v of r.matrix.map)make(matrix,'p',v.code+' · '+v.name+' · '+(v.ids.map(id=>'E'+id).join('、')||'待核'))
  for(const issue of r.matrix.issues)make(matrix,'p',issue)
 }
}
