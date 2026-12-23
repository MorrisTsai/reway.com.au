import {programs,oqMap,epMap,sources} from './architecture-data.js'
import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
const k='gate_AACA_',valid=s=>dayIndex(s)!==null
const oq=p=>['overseas','stage2'].includes(p.arch)
const ep=p=>['epa','localEPA'].includes(p.arch)
const portfolio=p=>oq(p)||ep(p)
const ver=p=>p.arch==='verify',uk=p=>p.arch==='uk',renew=p=>p.arch==='renew'
const local=p=>p.arch==='localEPA',foreign=p=>p.arch==='epa'
const normal=p=>portfolio(p)||ver(p)||uk(p)
const topics=['客户需求与任务书','利益相关者沟通','场地分析与环境整合','空间规划与概念设计','环境责任','环境与社会研究','设计深化','施工文件','结构、构造与材料','采购方式','质量及合约管理','法律伦理与实务','公平、多元、原住民与 Country']
const areas=[
 ['综合设计',/design (?:studio|integration|studies|development)|architectural design|building design|建[筑築][设設][计計]|[设設][计計]工作室/i],
 ['技术与施工文件',/construction (?:technolog|documentation|materials?|systems?)|building (?:technology|services|structure|materials)|technical documentation|structural (?:design|systems|mechanics)|施工[图圖]|建筑构造|建築構造|[结結][构構][设設][计計]/i],
 ['历史与理论',/architectural (?:history|theory|heritage)|(?:history|theory) of architecture|heritage conservation|建[筑築](?:史|理[论論])/i],
 ['执业与项目管理',/professional practice|architectural practice|project management|contract administration|construction law|procurement|建[筑築][实實][务務]|[项項]目管理|[专專]案管理/i],
 ['环境研究',/urban planning|environmental (?:design|studies|systems)|sustainab(?:ility|le (?:design|architecture))|building ecology|[环環]境[设設][计計]|永[续續]建[筑築]/i],
 ['表达与沟通',/architectural (?:communication|drawing|representation)|visual communication|digital (?:modelling|modeling|representation)|building information model|[视視][觉覺][传傳][达達]|建[筑築][绘繪][图圖]/i]
]
const items=Object.fromEntries(programs.map(([loc,school,code,start,end,hist],i)=>['a'+i,[loc,school,code,(hist?'历史 ':'' )+(start||'?')+' – '+(end||'待核')].join(' · ')]))
const yn={yes:'是',no:'否'}
const English=p=>oq(p)&&p[k+'medium']==='no'||foreign(p)&&(p[k+'medium']==='no'||p[k+'native']==='no')
const tests={ielts:['IELTS Academic',6.5,9],pte:['PTE Academic',61,90],cae:['Cambridge C1 Advanced',176,210],toefl:['TOEFL iBT 旧量表',85,120]}
const subject=p=>p.arch==='overseas'||ep(p)
export function architectureFields({field,choose,yes,min,is,notes,links}){
 links.push(...sources.filter((_,i)=>[0,2,3,4,5,6,7,8,9,10,14,15,16,17,18,19,20].includes(i)))
 const date=(n,t,w)=>field(n,t,{date:true},w)
 const text=(n,t,w)=>field(n,t,{multiline:true,branchOnly:true},w)
 date('submission','AACA 申请日或模拟日',p=>normal(p)||renew(p))
 date('award','专业建筑学资格取得日',normal)
 choose('program','AACA 2026 年 9 月目录 · 按院校和课程核对',{...items,pending:'未列或待核'},p=>ver(p)||local(p))
 yes('match','已核官方专业学位、授予学校、课程代码、校区、届别和全部学位要求',p=>ver(p)||local(p))
 yes('teach','YMAAL · 2025 年末已入读旧课程且在适用过渡安排内',p=>(ver(p)||local(p))&&programs[+String(p[k+'program']).slice(1)]?.[2]==='YMAAL')
 choose('cert','官方学位证书及正式成绩单',{digital:'可验证电子原件',scan:'彩色扫描原件',recent:'刚毕业，暂有 AHEGS 或完成函',pending:'其他或复印件'},ver)
 for(const [key,title] of [['one','英国 ARB 指定 Part 1'],['two','英国 ARB 指定 Part 2'],['certificate','UK ARB 已向 AACA 发出资格证明，已收到申请指引']])yes(key,title,uk)
 choose('prior','已完成的评估',{full:'合并 OQA 成功',second:'OQA 第二阶段成功',first:'仅第一阶段',verify:'已验证学历',pending:'其他或待核'},renew)
 date('previous','原评估签发日',renew)
 yes('letter','原成功结果及移民评估证明已核',renew)
 date('stageDate','旧 OQA 第一阶段结果日',p=>p.arch==='stage2')
 yes('stageLetter','已附原第一阶段结果证明',p=>p.arch==='stage2')
 yes('foreignDegree','用于本次申请的专业建筑学资格在澳洲境外取得',p=>p.arch==='overseas'||foreign(p))
 yes('eligible','取得资格时可在授予国申请建筑师注册',subject)
 choose('course','专业学位性质',{course:'授课型',research:'研究型',pending:'混合或待核'},subject)
 min('semesters','专业学位全日制等值总学期（含纯实习）',0,'学期',subject,30,0.5)
 min('practice','其中应扣除的实习等值学期',0,'学期',subject,30,0.5)
 yes('short','不足五年 · 附授予院校或注册机关的注册资格证明',p=>p.arch==='overseas'&&+p[k+'semesters']-p[k+'practice']<10)
 yes('weights','已核每门成绩、权重或接触小时、评分制度、课程结构及授予机构',subject)
 for(const [i,[t]] of areas.entries())yes('area'+i,'课程证据 · '+t+'已按成绩单或大纲确认',p=>p.arch==='overseas')
 choose('medium','专业课程全英文授课',yn,p=>oq(p)||foreign(p))
 choose('native','英语为第一语言',yn,foreign)
 choose('test','AACA 专业英语证明',{ielts:'IELTS Academic',pte:'PTE Academic',cae:'Cambridge C1 Advanced',toefl:'TOEFL iBT 旧量表',oet:'OET',letter:'现任雇主信',equiv:'其他或新版量表'},English)
 const test=(...keys)=>p=>English(p)&&keys.includes(p[k+'test'])
 date('englishDate','专业英语证明签发日',English)
 for(const [key,[label,score,max]] of Object.entries(tests))min(key,label+' 总分',score,'分',p=>test(key)(p)&&(oq(p)||['ielts','pte'].includes(key)),max,key==='ielts'?0.5:1)
 yes('equivalent','已核实 AACA 接受的等效成绩与量表',p=>test('equiv','oet')(p)||foreign(p)&&test('cae','toefl')(p))
 yes('resident','澳洲居民，已核实永居或适用临时身份',p=>ep(p)||test('letter')(p))
 yes('employer','澳洲现任建筑雇主证明英语可用于专业执业',test('letter'))
 yes('noMRA','已核实不适用现行互认注册途径',foreign)
 choose('state','本地 EPA 执业州或领地',Object.fromEntries('ACT NSW NT TAS VIC WA QLD SA'.split(' ').map(v=>[v,v])),local)
 min('months','OQA · 资格后带薪建筑工作全职等值',6,'个月',oq,960,0.01)
 min('overall','EPA · 资格后建筑经验全职等值',120,'个月',ep,960,0.01)
 min('complex','EPA · 复杂项目主要决策经验',36,'个月',ep,960,0.01)
 min('recent','EPA · 近三年澳洲主要决策经验',12,'个月',ep,36,0.01)
 yes('proof','已核正式抬头、签发日期、姓名、职称、职责、每周工时、准确起止、工资、项目阶段、主管联系方式及上级签署和薪资凭证',oq)
 min('projects','OQA · 作品项目数',3,'项',oq,4)
 min('epaProjects','EPA · 作品项目数',4,'项',ep,6)
 min('size','OQA · A3 横向作品集大小',0.01,'MB',oq,60,0.01)
 min('epSize','EPA · 单份 A4 评估文件大小',0.01,'MB',ep,50,0.01)
 min('cv','EPA · 按时间排列履历',1,'页',ep,4)
 for(const i of [1,2])min('ref'+i,'EPA · 推荐信 '+i,1,'页',ep,2)
 yes('references','近三年能力证明，现任或近期事务所注册建筑师参与作品，第二人来自另一机构且参与项目，至少一人为澳洲现行注册执业建筑师，已核各事务所覆盖',ep)
 yes('resume','已说明如何将海外经验用于澳洲法规与实务',foreign)
 yes('format','已核封面、目录、项目履历、顺序页码、逐页项目名、设计深化、图纸、构造详图及隐私处理',oq)
 yes('matrix','已按四个能力单元说明角色，核对项目资料、实景图、字号、文本比例、项目负责人期间与职称使用',ep)
 for(let i=1;i<=6;i++){
  const show=p=>portfolio(p)&&+p[k+(oq(p)?'projects':'epaProjects')]>=i
  const e=p=>ep(p)&&show(p),o=p=>oq(p)&&show(p)
  const tag='项目 '+i+' · '
  choose('type'+i,tag+'类型',{complex:'已核复杂项目',housing:'已核复杂多户住宅',non:'其他非住宅',res:'普通住宅',single:'独栋单户',fit:'室内装修',urban:'城市设计或屋面、外墙更换'},show)
  if(i<=4){
   min('units'+i,tag+'住宅户数',2,'户',p=>o(p)&&is('type'+i,'housing','res')(p))
   choose('origin'+i,tag+'来源',{student:'学术作品',work:'专业作品'},o)
   min('pages'+i,tag+'A3 页数',1,'页',o,6)
   yes('description'+i,tag+'摘要表，含地点、规模、说明、本人角色、学年或工作年份与证明人',o)
  }
  date('built'+i,tag+'竣工或补充项目批准日',e)
  choose('where'+i,tag+'项目所在地',{au:'澳洲',off:'境外'},e)
  choose('status'+i,tag+'进度',{done:'已建成',consent:'已获审批尚未建成'},e)
  yes('leader'+i,tag+'本人承担主要决策职责，有项目证据',e)
  min('length'+i,tag+'A4 页数',1,'页',e,2)
  min('words'+i,tag+'说明字数',1,'词',e,500)
  min('font'+i,tag+'最小字号',14,'pt',e,100)
  text('map'+i,tag+'NSCA 矩阵 PC 编号，逗号分隔，例如 1, 2, 3',e)
 }
 text('statements','OQA · 每行主题编号 | 词数 | 项目编号 | PC 编号。例如 1 | 325 | 1,2 | 5,6,19,23。主题 13 无对应项目可填 NA',oq)
 yes('mapped','已逐项核对陈述、项目与图纸页码及主题 13 原住民与 Country 阅读要求',oq)
 choose('interview','能力面试进度',{prep:'提交材料前',revise:'收到修订通知',scheduled:'面试已安排',suitable:'已获适合结果',fail:'未获适合结果'},portfolio)
 date('notice','修订通知日',p=>oq(p)&&is('interview','revise')(p))
 date('revision','修订送达日或预计日',p=>oq(p)&&is('interview','revise')(p))
 min('passed','面试确认前 12 主题达标数',10,'项',p=>oq(p)&&is('interview','suitable','fail')(p),12)
 yes('migration','已另行申请或确认取得移民用途评估函',p=>portfolio(p)||uk(p))
 min('ids','身份证明份数',3,'份',normal)
 min('photo','其中附照证明',2,'份',p=>ver(p)||uk(p)||ep(p))
 min('photoOQ','其中附照证明',1,'份',oq)
 yes('passport','已核护照要求与扫描范围',p=>uk(p)||ver(p))
 yes('docs','已核正式学位与成绩单、适用注册证明、彩色原件完整边缘、无密码 PDF、认证翻译、改名与代理授权文件',normal)
 min('dpi','扫描原件最低分辨率',300,'dpi',normal,9600)
 yes('declaration','已按居住地核声明、日期、签名及适用见证人',portfolio)
 notes.push('AACA 使用 OSCA 241131，目录保留 ANZSCO 232111。技能评估、执业注册及职称使用权分别核实。移民评估函通常自签发日起三年。','OQA 申请页及指南要求 3–4 件作品，旧清单与摘要模板写 2–4 件，按现行指南初筛。不得在此填写证件号、客户或雇主识别信息。')
}

const list=s=>/^\d+(?:[\s,，、]+\d+)*$/.test(s)?s.split(/[\s,，、]+/).map(Number):[]
const uniq=a=>[...new Set(a)]
const unit=n=>n<=16?1:n<=35?2:n<=47?3:4
export function matrix(p){
 const get=n=>p[k+n],issues=[],rows=[],seen=new Set()
 const n=Math.min(ep(p)?6:4,Math.max(0,+get(ep(p)?'epaProjects':'projects')||0))
 if(oq(p)){
  for(const line of String(get('statements')||'').split(/\r?\n/).filter(s=>s.trim())){
   const parts=line.trim().split(/\s*[|｜]\s*/),[id,words,projects,pcs]=parts,i=+id
   if(parts.length!==4||!/^([1-9]|1[0-3])$/.test(id)||seen.has(i)){issues.push('陈述索引格式不符或主题重复 · 第 '+(rows.length+1)+' 行');continue}
   seen.add(i)
   const ids=list(projects),codes=list(pcs),expected=oqMap[i-1]
   const gap=expected.filter(v=>!codes.includes(v)),extra=codes.filter(v=>!expected.includes(v))
   if(!/^\d+$/.test(words)||+words>400||+words<1)issues.push('主题 '+id+' · 须核对 1–400 词')
   if(!(i===13&&/^N\/?A$/i.test(projects))&&(!ids.length||ids.some(v=>v<1||v>n)||uniq(ids).length!==ids.length))issues.push('主题 '+id+' · 项目编号缺失、重复或越界')
   if(gap.length)issues.push('主题 '+id+' · 缺 PC '+gap.join('、'))
   if(extra.length||codes.length!==uniq(codes).length)issues.push('主题 '+id+' · 重复或不属于此主题的 PC '+extra.join('、'))
   rows.push({i,words:+words,ids,codes,gap,extra})
  }
  for(const [i,label] of topics.entries())if(!seen.has(i+1))issues.push('主题 '+(i+1)+' '+label+' · 待核 PC '+oqMap[i].join('、'))
 }else if(ep(p)){
  const core=new Set()
  for(let i=1;i<=n;i++){
   const codes=list(String(get('map'+i)||'').trim()),extra=codes.filter(v=>!epMap.includes(v))
   if(!codes.length||extra.length||uniq(codes).length!==codes.length)issues.push('项目 '+i+' · PC 缺失、重复或不在 EPA 矩阵 '+extra.join('、'))
   for(const v of codes)if(epMap.includes(v)){seen.add(v);if(i<=4)core.add(unit(v))}
   rows.push({i,codes,extra})
  }
  const gap=epMap.filter(v=>!seen.has(v))
  if(gap.length)issues.push('EPA 矩阵尚缺 PC '+gap.join('、'))
  if(core.size!==4)issues.push('前四项复杂作品须共同覆盖四个能力单元')
 }
 return {rows,issues}
}
export function architectureChecks(p,get,issues,details){
 const date=get('submission'),award=get('award')
 if(normal(p)&&valid(date)&&valid(award)&&award>date)issues.push('取得资格日晚于申请日')
 if(renew(p)){
  if(get('prior')==='first')issues.push('仅有第一阶段结果，须先完成第二阶段')
  if(get('prior')==='verify')issues.push('原验证结果须重新申请 Verification')
  if(valid(get('previous'))){
   if(valid(date)&&get('previous')>date)issues.push('原评估日不能晚于申请日')
   details.push('原评估三周年 '+shifted(get('previous'),3)+' · 续发后按新签发日起算')
  }
 }
 if(!normal(p))return
 const photo=oq(p)?'photoOQ':'photo'
 const counts=['ids',photo]
 if(ep(p))counts.push('cv','ref1','ref2')
 if(oq(p)&&['suitable','fail'].includes(get('interview')))counts.push('passed')
 for(const key of counts)if(get(key)&&!Number.isInteger(+get(key)))issues.push('数量及页数须为整数 · '+key)
 if(local(p))details.push('本地 EPA 用于执业注册，移民用途须另核 AACA 学历验证及评估函。')
 if(get('ids')!==''&&+get(photo)>+get('ids'))issues.push('附照证明不能超过身份证明总数')
 if(ver(p)||local(p)){
  const v=get('program'),r=Object.hasOwn(items,v)?programs[+v.slice(1)]:null
  if(r){
   const [loc,school,code,start,end,hist]=r
   if(local(p)&&loc!=='AU')issues.push('本地 EPA 须澳洲认证学历')
   if(hist)issues.push('历史或停办课程，须向院校及 AACA 取得届别认可依据')
   if(valid(award)&&(start&&award.slice(0,start.length)<start||end&&award.slice(0,end.length)>end))issues.push('资格年月在目录所列期间之外')
   if(loc==='HK'&&code.includes('Design'))issues.push('香港大学设计方向附条件，须核认可条款')
   if(school.includes('Chu Hai'))details.push('2022 年前核对旧校名及授予记录')
  }
  if(ver(p)&&get('cert')==='recent')issues.push('新近毕业替代件须由 AACA 个案接受')
 }
 if(!portfolio(p))return
 const n=+get(ep(p)?'epaProjects':'projects')
 if(p.arch==='stage2'&&valid(get('stageDate'))&&get('stageDate')>='2022-03-01')issues.push('须核对 2022 年 3 月前旧制第一阶段结果')
 if(subject(p)){
  const total=get('semesters'),practical=get('practice')
  if(get('course')==='research')issues.push('研究型学位不能代替所需授课型建筑资格')
  if(total!=null&&total!==''&&practical!=null&&practical!==''){
   const semesters=+total-+practical
   details.push('扣除实习后 '+semesters+' 个全日制等值学期')
   if(semesters<(ep(p)?10:8))issues.push('扣除实习后未达所列最低授课时长')
   else if(semesters<10)issues.push('不足五年，四年例外须由 AACA 个案接受')
  }
 }
 if(English(p)){
  const d=get('englishDate')
  if(valid(date)&&valid(d)){
   if(d>date)issues.push('英语证明晚于申请')
   if((oq(p)||get('test')!=='letter')&&shifted(d,3)<=date)issues.push('英语证明已到或超过三周年，核对效期')
  }
  if(oq(p)&&get('test')==='oet')details.push('指南未列 OET 数值，不换算自定分数')
 }
 if(ep(p)){
  if(local(p)&&['QLD','SA'].includes(get('state')))issues.push('本地 EPA 须向所属州注册委员会核实办理方式')
  if(+get('overall')<Math.max(+get('complex')||0,+get('recent')||0))issues.push('分项经验超过总经验')
 }
 let builtAU=false,supplement=false,hasComplex=false,allRes=true,units=0
 for(let i=1;i<=Math.min(n,ep(p)?6:4);i++){
  const type=get('type'+i),complex=['complex','housing'].includes(type),tag='项目 '+i+' · '
  if(complex)hasComplex=true
  if(!['single','res','housing'].includes(type))allRes=false
  if(['res','housing'].includes(type))units=Math.max(units,+get('units'+i)||0)
  if(ep(p)){
   const d=get('built'+i),built=get('status'+i)==='done',au=get('where'+i)==='au'
   if(valid(d)&&valid(date)&&(d>date||shifted(d,15)<date))issues.push(tag+'须在申请前十五年内')
   if(i<=4&&(!built||!complex))issues.push(tag+'前四项须为已建成复杂项目')
   if(au&&complex&&built&&get('leader'+i)==='yes')builtAU=true
   if(i>4&&complex&&au&&get('leader'+i)==='yes')supplement=true
  }
 }
 if(get(ep(p)?'epaProjects':'projects')&&!Number.isInteger(n))issues.push('项目数量须为整数')
 if(oq(p)){
  if(!hasComplex)issues.push('至少一项复杂作品，独栋或室内装修不能代替')
  if(n>0&&allRes&&units<4)issues.push('全住宅作品至少一个项目含四户')
  if(get('interview')==='revise'&&valid(get('notice'))){
   const due=new Date((dayIndex(get('notice'))+28)*86400000).toISOString().slice(0,10)
   details.push('四周修订截止参考日 '+due)
   if(valid(get('revision'))&&(get('revision')>due||get('revision')<get('notice')))issues.push('修订送达日期不在通知后四周内')
  }
 }else if(!builtAU&&!supplement)issues.push('无澳洲已建成复杂项目，须补一至两个澳洲主要决策复杂项目，另核审批进度')
 if(get('interview')==='fail')issues.push('未获适合结果，核对补件或复试。申诉仅限程序公正，核对结果信后 28 日期限')
 const m=matrix(p)
 issues.push(...m.issues)
 for(const row of m.rows)details.push((oq(p)?'主题 ':'项目 ')+row.i+' · PC '+row.codes.join('、'))
}

const floor=n=>Math.floor(n*100+1e-7)/100
const first=d=>valid(d)?+d.slice(0,4)*12+ +d.slice(5,7)-(d.endsWith('-01')?1:0):null
export function architectureConfig(p){
 const date=p[k+'submission'],award=p[k+'award']
 return {date,award,start:first(award),recent:valid(date)?first(shifted(date,-3)):null,route:p.arch,epa:ep(p),oqa:oq(p)}
}
const design=/architectural (?:design|practice|documentation|drawings?)|design development|building design|construction documentation|schematic design|建[筑築][设設][计計]|施工[图圖]/i
const tech=/\b(?:solution|software|enterprise|data|network|cloud|technical|systems?|security|information|IT) architect\b/i
export function architectureJob(j,c,m,end,base,reasons){
 const why=[...reasons],body=j.body||''
 if(!valid(c.date)||c.start===null)why.push('缺资格日或申请日')
 if(m===null||end===null||end<c.start)why.push('缺完整月或早于取得专业资格')
 if(j.aaKind!=='professional'||/course[- ]integrated|compulsory placement|课程实习|課程實習/i.test(body))why.push('非独立专业工作或课程实习')
 if(tech.test(body)&&!design.test(body))why.push('信息技术架构师须与建筑设计分开')
 if(j.relevant!=='yes'||j.aaEvidence!=='yes')why.push('须核实建筑职责、各阶段及实际工时证明')
 if(!(base>0&&base<=168&&+j.hours>0&&+j.hours<=168))why.push('须核每周工时及全职基准')
 if(c.oqa&&(j.paid!=='yes'||j.proof!=='yes'||j.aaLetter!=='yes'))why.push('OQA 须核上级推荐信及带薪证明')
 if(c.oqa&&+j.hours<base&&!/^[1-9]\d{0,3}$/.test(j.aaFirm))why.push('兼职须填雇主代号')
 if(c.epa&&(!['normal','lead','complex'].includes(j.aaRole)||!['au','off'].includes(j.region)))why.push('EPA 须核决策层级、项目复杂度及工作地区')
 if(!c.epa&&!c.oqa)why.push('所选路径不采用 OQA 或 EPA 经验门槛')
 return {why,from:Math.max(m,c.start),end,firm:j.aaFirm,role:j.aaRole,region:j.region,base,hours:j.hours,fraction:base>0&&+j.hours>0?Math.min(1,+j.hours/base):0,design:design.test(body)}
}
function best(values){
 return values.reduce((a,b)=>!a||b.fraction>a.fraction?b:a,null)
}
function evidenceMonths(c,rows,monthLabel){
 const map=new Map()
 for(const v of rows)if(!v.why.length)for(let n=v.from;n<=v.end;n++){
  if(!map.has(n))map.set(n,[])
  map.get(n).push(v)
 }
 const months=[...map].sort(([a],[b])=>a-b).map(([m,items])=>({m,items,conflict:uniq(items.map(v=>v.region).filter(Boolean)).length>1}))
 const timeline=[],firms=new Map()
 for(const {m,items,conflict} of months){
  const ok=conflict?[]:items,top=best(ok)
  const full=ok.find(v=>v.fraction===1)
  const complex=best(ok.filter(v=>v.role==='complex'))
  const recent=best(ok.filter(v=>v.region==='au'&&m>=c.recent&&['lead','complex'].includes(v.role)))
  const t={month:monthLabel(m),sources:items.map(v=>v.id),conflict,job:top?.id||null,fraction:top?.fraction||0}
  if(c.epa)Object.assign(t,{complex:complex?.fraction||0,principal:complex?.id||null,recent:recent?.fraction||0,australian:recent?.id||null})
  if(c.oqa){
   t.selected=full?.id||null;t.count=full?1:0
   if(!full)for(const v of ok){
    if(!firms.has(v.firm))firms.set(v.firm,new Map())
    const firm=firms.get(v.firm)
    if(!firm.has(m)||firm.get(m).fraction<v.fraction)firm.set(m,{...v,t})
   }
  }
  timeline.push(t)
 }
 let winner=null
 for(const [firm,records] of firms)for(const start of records.keys()){
  const span=[...records].filter(([m])=>m>=start&&m<start+18).map(([,v])=>v)
  const sum=span.reduce((s,v)=>s+v.fraction,0)
  if(!winner||sum>winner.sum+1e-9)winner={firm,span,sum,start}
 }
 if(winner)for(const v of winner.span){v.t.selected=v.id;v.t.count=v.fraction}
 const total=key=>floor(timeline.reduce((s,v)=>s+(v[key]||0),0))
 return {timeline,full:total('fraction'),months:total('count'),complex:total('complex'),recent:total('recent'),bestFirm:winner?.firm||'',window:winner?[monthLabel(winner.start),monthLabel(winner.start+17)]:[],firms:firms.size}
}
export function architectureTimeline(p,work,education,parsed,monthLabel){
 const c=architectureConfig(p),inputs={},issues=[]
 matrixInputs(p,parsed,inputs,issues)
 const courses=education.rows.map(r=>{
  const text=r.title+' '+(r.usedOutline?r.outline.content:'')
  const hits=areas.flatMap(([name,re])=>re.test(text)?[name]:[])
  const excluded=/internship|work placement|professional placement|实习|實習/i.test(text)
  return {program:r.program,code:r.code,title:r.title,status:r.status,grade:r.grade,credit:r.credit,outline:r.usedOutline,hits,eligible:r.status==='passed'&&r.credit>0&&!excluded&&!['conflict','no'].includes(r.related)}
 })
 const subjects=education.summaries.flatMap(s=>{
  const included=courses.filter(v=>v.eligible&&String(v.program)===String(s.program))
  const sum=rows=>rows.reduce((n,v)=>n+Number(v.credit),0)
  return areas.map(([label])=>{
   const found=included.filter(v=>v.hits.includes(label))
   return {program:s.program,label,codes:found.map(v=>v.code),credits:sum(found),total:sum(included),ratio:!s.conflicts&&sum(included)>0?floor(100*sum(found)/sum(included)):null}
  })
 })
 const rows=work.entries.map((j,i)=>({id:i+1,...j.architecture}))
 const data=evidenceMonths(c,rows,monthLabel)
 const evidence=parsed.study.join('\n')
 if(normal(p)&&valid(parsed.exact)&&education.summaries.length<=1&&/master of architecture|bachelor of architecture|architecture degree|建[筑築][学學]/i.test(evidence)){
  inputs[k+'award']=parsed.exact
  if(valid(c.award)&&c.award!==parsed.exact)issues.push('资格日与课程完成日不同，须核学位证与实际完成日期')
 }
 if(ver(p)||local(p)){
  const matches=programs.flatMap(([country,school,code,,,history],i)=>{
   if(history||country!=='AU'||!evidence.toLowerCase().includes(school.toLowerCase()))return []
   return evidence.toUpperCase().split(/[^A-Z0-9/-]+/).includes(code)?['a'+i]:[]
  })
  if(matches.length===1)inputs[k+'program']=matches[0]
  if(matches.length>1||matches.length===1&&p[k+'program']&&p[k+'program']!==matches[0])issues.push('课程代码与院校有多项或冲突，须人工选定')
 }
 if(c.oqa||c.epa){
  if(data.timeline.some(t=>t.conflict))issues.push('地区冲突月暂扣，须核实任职地点')
  if(c.oqa&&data.firms>1)issues.push('多家雇主的兼职未合并，只取同一雇主最有利的连续 18 个月范围')
  const totals=c.epa?{overall:data.full,complex:data.complex,recent:data.recent}:{months:data.months}
  const labels={months:'OQA 经验',overall:'EPA 总经验',complex:'复杂项目主要决策',recent:'近三年澳洲主要决策'}
  for(const [key,value] of Object.entries(totals)){
   if(rows.some(r=>!r.why.length))inputs[k+key]=value
   if(p[k+key]!==''&&p[k+key]!=null&&+p[k+key]!==value)issues.push(labels[key]+' · 申报与逐月核算 '+value+' 月不符')
  }
 }
 return {...c,...data,inputs,rows,courses,subjects,issues,matrix:matrix(p).rows}
}

export function architectureControls(d,o,j,periods,ongoing,{make,control,change}){
 const heading=make(d,'strong','AACA · 资格后建筑工作')
 const add=(key,title,kind)=>control(d,title,kind,o[key],v=>change(o,key,v))
 const edits=[add('aaKind','本段性质',{'':'待核',professional:'独立建筑专业工作',placement:'课程实习',other:'其他'}),add('base','本段全职每周小时（覆盖通用全职基准）','number'),add('aaFirm','OQA · 兼职雇主代号 1–9999，同一雇主填相同数字','number'),add('aaRole','EPA · 决策层级',{'':'待核',normal:'其他建筑专业工作',lead:'主要决策',complex:'复杂项目主要决策'})]
 const options={'':'待核',yes:'已核实',no:'未满足'}
 const proof=add('aaEvidence','本段建筑项目及职责、权限、任职期间、工时基准与履历相符',options)
 const letter=add('aaLetter','OQA · 已核实本段上级推荐信全部要素与薪资佐证',options)
 for(const node of [heading,edits[0].parentElement,edits[1].parentElement,proof.parentElement])node.dataset.aaca='both'
 edits[2].parentElement.dataset.aaca=letter.parentElement.dataset.aaca='oq'
 edits[3].parentElement.dataset.aaca='ep'
 for(const field of [...edits,...Object.values(periods),ongoing].filter(Boolean))field.addEventListener(['number','textarea'].includes(field.type)?'input':'change',()=>{
  letter.value=o.aaLetter='';proof.value='';change(o,'aaEvidence','')
 })
}
export function architectureView(parent,r,{make,section}){
 const box=section(parent,'AACA · 课程与项目证据',true)
 const courses=section(box,'六类课程权重线索',r.oqa)
 for(const s of r.subjects)make(courses,'p','第 '+s.program+' 组 · '+s.label+' · '+(s.codes.join('、')||'待核')+' · '+s.credits+' / '+s.total+' 学分 · '+(s.ratio===null?'待核':s.ratio+'%'))
 make(courses,'small','分母仅含可核、已通过的非实习学分。整合课可能涉及多类，不相加，不推定官方最低比例。成绩单以接触小时列示时须核原件。')
 if(!r.oqa&&!r.epa)return
 if(r.oqa){
  make(box,'p','OQA · 全职等值 '+r.months+' / 6 个月')
  if(r.bestFirm)make(box,'p','兼职雇主 '+r.bestFirm+' · '+r.window.join(' 至 '))
  make(box,'small','计入完整全职月，兼职另取同一雇主最有利的 18 个月窗口。排除课程实习与取得资格前经历。假期、多个雇主及不完整月须另核。')
  const mapping=section(box,'NSCA · 13 主题与 43 项指标',true)
  make(mapping,'small','可在职业注册栏逐行补充摘要，例如 Topic 1: 325 words | Projects 1,2 | PC 5,6,19,23。须本人确认原文。')
  for(const [i,t] of topics.entries()){
   const v=r.matrix.find(row=>row.i===i+1)
   make(mapping,'p',(i+1)+' '+t+' · PC '+oqMap[i].join('、')+(v?' · '+v.words+' 词 · 缺项 '+(v.gap.join('、')||'无'):' · 待核'))
  }
 }else{
  make(box,'p','EPA · 总计 '+r.full+' / 120 · 复杂项目主要决策 '+r.complex+' / 36 · 近三年澳洲主要决策 '+r.recent+' / 12 个月')
  make(box,'small','分项可重叠，不相加。按申请日前完整月及各段已核全职工时基准计。')
  const matrix=section(box,'EPA · 项目对应表',true)
  for(let u=1;u<=4;u++)make(matrix,'p','单元 '+u+' · PC '+epMap.filter(v=>unit(v)===u).join('、'))
 }
 for(const v of r.rows)make(box,'p','经历 '+v.id+' · '+(v.design?'有建筑设计线索':'另核职责')+' · '+(v.why.join('、')||v.hours+' / '+v.base+' 小时'))
 const d=section(box,'逐月核对')
 for(const v of r.timeline)make(d,'p',v.month+' · 经历 '+(v.sources.join('、'))+' · '+(v.conflict?'地区冲突':r.epa?'总计 '+floor(v.fraction)+' · 复杂 '+floor(v.complex)+' · 澳洲近期 '+floor(v.recent):'计入 '+floor(v.count)+(v.selected?' · 来源 '+v.selected:'')))
 make(box,'small','同月任职按最高等值单段初筛，未合并同时兼职。下方通用工作汇总未应用 OQA 的兼职窗口，实际认定以 AACA 为准。')
}

export const architectureSources=Object.fromEntries(sources.map((s,i)=>[s,'AACA · '+['技术移民与续期','OQA 总览','学历验证','OQA 新申请','认证院校及课程 PDF','OQA 申请指南','OQA 主题陈述 DOCX','项目摘要 PDF','OQA 清单 DOCX','旧制第二阶段','验证指南','英国互认','资深实务者','旧制指南','英国资格认可','EPA 申请','英国申请指南','EPA 指南','EPA 推荐信 DOCX','EPA 能力矩阵 PDF','EPA 清单'][i]]))
export function programSearch(l,field,make){
 field.id='aaca-program';l.htmlFor=field.id
 const text=make(l,'input'),status=make(l,'small','按授予院校和课程核对，历史项目需另核。')
 text.type='search';text.placeholder='筛选学校、地区、代码或年份';text.setAttribute('aria-label','筛选 AACA 课程')
 l.insertBefore(text,field);l.insertBefore(status,field)
 text.addEventListener('input',e=>{
  e.stopPropagation()
  const words=text.value.trim().toLowerCase().split(/\s+/),old=field.value
  let count=0
  for(const opt of field.options){
   if(!Object.hasOwn(items,opt.value))continue
   const match=words.every(w=>opt.text.toLowerCase().includes(w))
   opt.hidden=!match&&opt.value!==old
   if(match)count++
  }
  status.textContent=count+' 条匹配，筛选不会替换当前选择。'
 })
}
const topicLine=/^(?:OQA\s+)?(?:topic(?: area)?|主题|主題)\s*(\d{1,2})\s*[:：|]\s*(\d{1,4})\s*(?:words?|词|詞)?\s*[|｜]\s*(?:projects?|项目|項目)?\s*(N\/?A|[\d,，、 ]+)\s*[|｜]\s*(?:PCs?)?\s*([\d,，、 ]+)$/i
const projectLine=/^(?:EPA|NSCA)\s*(?:project|项目|項目)\s*([1-6])\s*[:：|]\s*(?:PCs?)?\s*([\d,，、 ]+)$/i
export const architectureLine=s=>topicLine.test(s)||projectLine.test(s)
function matrixInputs(p,parsed,inputs,issues){
 const lines=[...parsed.study,...parsed.duties,...String(p.other||'').split(/\r?\n|\s+·\s+/)]
 const topics=[],seen=new Set(),projects=new Map()
 for(const line of lines){
  const t=topicLine.exec(line.trim()),e=projectLine.exec(line.trim())
  if(oq(p)&&t){
   topics.push(t.slice(1).map(s=>s.trim()).join(' | '))
   seen.add(+t[1])
  }
  if(ep(p)&&e&&+e[1]<=+p[k+'epaProjects']){
   if(!projects.has(e[1]))projects.set(e[1],[])
   projects.get(e[1]).push(e[2])
  }
 }
 if(seen.size<topics.length)issues.push('OQA 主题记录重复，须核对文档版本')
 else if(topics.length)inputs[k+'statements']=topics.join('\n')
 for(const [i,entries] of projects)if(entries.length===1)inputs[k+'map'+i]=entries[0]
 else issues.push('EPA 项目 '+i+' 矩阵重复，须核版本')
}

export function showArchitectureControls(edit,p){
 const path=oq(p)?'oq':ep(p)?'ep':''
 for(const el of edit.querySelectorAll('[data-aaca]'))el.style.display=path&&['both',path].includes(el.dataset.aaca)?'':'none'
}
