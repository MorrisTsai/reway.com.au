import {codeReader} from './nqf-code.js'
import {programs} from './nqf-programs.js'
import {dayIndex} from './acs-days.js'
const links={
 "list": "https://www.acecqa.gov.au/qualifications/nqf-approved",
 "guidelines": "https://www.acecqa.gov.au/sites/default/files/2025-11/20251114%20Skills%20Assessment%20Application%20Guidelines.pdf",
 "equivalent": "https://www.acecqa.gov.au/sites/default/files/2025-08/Guidelines%20for%20determination%20of%20equivalent%20early%20childhood%20qualifications.pdf",
 "osh": "https://www.acecqa.gov.au/sites/default/files/2025-08/AssessmentStandardsOSHCCareWorker.pdf",
 "manager": "https://www.acecqa.gov.au/sites/default/files/2024-02/Assessment-Standards-Child-Care-Centre-Manager.pdf",
 "teacher": "https://www.acecqa.gov.au/sites/default/files/2024-11/Assessment%20Standards%20Early%20Childhood%20(Pre-Primary%20School)%20Teacher.pdf",
 "employer": "https://www.acecqa.gov.au/sites/default/files/2024-06/Skills%20Assessment%20-%20Employer%20Reference%20Template%20-%20Editable%20PDF.pdf",
 "employee": "https://www.acecqa.gov.au/sites/default/files/2024-06/Skills%20Assessment%20-%20Employment%20Experience%20Template%20-%20Editable%20PDF.pdf",
 "faq": "https://www.acecqa.gov.au/help/faq",
 "school": "https://www.acecqa.gov.au/qualifications-0/apply-qualifications-assessment-individuals/school-age-qualification-assessment"
}
const labels={list:'NQF 资格名录',guidelines:'移民评估申请指南',equivalent:'幼教等值认定及实习要求',osh:'课外照护评估标准',manager:'中心经理评估标准',teacher:'幼教教师评估标准',employer:'雇主证明表',employee:'本人工作经历表',faq:'材料与英语常见问题',school:'学龄照护州别要求'}
export const aceSources=Object.fromEntries(Object.entries(links).map(([k,url])=>[url,labels[k]]))
export const careRole=x=>x.name.includes('group leaders')?'leader':({'134111':'centre','421111':'worker','241111':'teacher','421114':'osh'})[x.codes['2013']||x.codes['2022']]
const managed=r=>['centre','leader'].includes(r)
const valid=d=>dayIndex(d)!==null
const number=v=>v!==''&&v!=null&&Number.isFinite(+v)
const ranks={ECT:7,Diploma:5,'Certificate III':3}
const need={centre:5,leader:5,worker:3,teacher:7}
const states=['NSW','ACT','QLD','NT','WA','SA','TAS','VIC']
const issueRanges={1162:['1997-01','1999-12'],320:['2007-11'],321:['2014-05'],322:['2000-09','2010-10']}
const conditions={
 1149:'两年制原住民教育工作者 BECC 转换课程证明',1162:'1997–1999 年授予',
 320:'证书自 2007 年 11 月起签发',321:'证书自 2014 年 5 月起签发',322:'证书签发范围为 2000 年 9 月至 2010 年 10 月',
 406:'一年制衔接课程，入学须有三年制教学文凭或文学学士（教育），最后一届入学为 2011 年',
 416:'西澳文凭等值说明仅限当地规定，另核全国资格层级',
 153:'小学教育学士及幼教研究生证书两项',238:'成绩单的幼儿或幼儿与小学方向',260:'幼教方向及 2007–2011 开设期间',
 262:'幼教及小学教学方向',263:'幼教及小学方向',346:'幼教方向选修课',485:'幼教照护方向，可核对 160 学分抵免',486:'幼教照护方向',
 487:'幼教主修',640:'证书及成绩单中的幼教主修',716:'入学须具备教育学士',718:'另附儿童服务文凭衔接模块',720:'蒙氏 3–6 岁组及入学时认可的大学相关学士学位',
 721:'证书列明蒙氏 0–3 或 3–6 岁组',723:'证书列明蒙氏 0–3 或 3–6 岁组',724:'证书列明蒙氏 3–6 岁组',
 854:'DETA 幼教组八门指定科目',1051:'幼教主修 MJ0035',1125:'另附社会科学学士',1126:'另附社会科学学士（幼教方向）',
 1232:'另附认可的教育与照护文凭',1239:'文学学士及教育文凭并有幼教方向证明',1240:'1997 年前签发的一年制教育文凭、幼教方向及三年制学士',1348:'证书上的出生至 5 或 12 岁方向'
}
for(const i of [330,366,370,889,931,965,966,969,1132,1205,1224,1231,1233,1242])conditions[i]='成绩单需证明幼教专业方向'
const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ')
export function dateRule(text){
 if(text==='Any date')return null
 const match=text.match(/^Any date (if enrolled )?(?:before|prior to) (?:(\d{1,2}) )?([A-Za-z]+) (\d{4})$/)
 if(!match)return {unknown:true}
 const date=match[4]+'-'+String(months.indexOf(match[3].slice(0,3).toLowerCase())+1).padStart(2,'0')+'-'+(match[2]||'1').padStart(2,'0')
 return valid(date)?{key:match[1]?'enrol':'award',date}:{unknown:true}
}
const normalize=t=>t.toLowerCase().normalize('NFKC').replace(/[^a-z0-9\u3400-\u9fff]+/g,' ').trim()
function noteText(id,info){
 if(!info)return ''
 const parts=[]
 if(info.date)parts.push('名录核准或复核日期 '+info.date+'，与个人入学及授予期限分开核对。')
 if(info.aliases)parts.push((info.kind==='alias'?'原校名':'关联院校名称')+' · '+info.aliases.join('、'))
 if(info.titles)parts.push('课程别名 · '+info.titles.join('、'))
 if(info.codes)parts.push('成绩单也可列出 · '+info.codes.join('、'))
 if(info.chain)parts.push('历次代码 · '+info.chain.join(' → ')+'。请按实际获授代码核对，替代课程不沿用本条认可。')
 if(info.kind==='queensland')parts.push('昆州原等值认定，跨州或超出授予期限请另核 ACECQA 等值评估。')
 if(info.kind==='transition')parts.push(id<9?'原南澳大学学生自 2026 年起可经 Adelaide University 完成课程。':'Adelaide University 过渡授予时段为 2026 至 2028 年，原入学或授予限制另核。')
 if(info.kind==='history')parts.push('按颁发年代核对校名，1900–1973、1983–1989 及 1989 年起的记录须分别比对。')
 if(info.kind==='currency')parts.push('培训登记有效期于 2012-08-26 结束，另核证书签发背景。')
 if(id===59||id===75)parts.push('该条目明确不涵盖 '+info.chain.at(-1)+'。')
 if(id===710)parts.push('仅持内嵌的 D4011 Graduate Certificate 不能按 D5005 认定。')
 if(id===869)parts.push('须为 Early Childhood Teaching，EU70 的 Early Years 不适用。')
 if(id===1149)parts.push('两年制 BECC 转换课程，须核实教育工作者入学背景。')
 if(id===949)parts.push('该课程自 2022 年 3 月开始授课。')
 if(id===1162)parts.push('名录记载的授予年份为 1997 至 1999 年。')
 return parts.join(' ')
}
export const nqf=programs.map(([id,level,school,name,code,rule,where,country,note,info])=>{
 const state=states[id-1286],cut=dateRule(rule)
 const label=[level,where==='National'?'全国':'仅昆州',state||school,code,state?'教师注册组合':name,rule,'#'+(id+1)].filter(Boolean).join(' · ')
 const aliases=info?.aliases||[],codes=info?.codes||[]
 const extra=noteText(id,info)||(note?'名录第 '+(id+1)+' 项有补充说明，请对照 ACECQA 原文核实。':'')
 const condition=conditions[id]
 return {id,key:'n'+id,level,school,name,code,cut,rule,where,country,note,state,condition,info,extra,
  review:!issueRanges[id]&&(!!condition||note&&!info),label,search:normalize([label,country,...aliases,...(info?.titles||[]),...codes,...codes.map(c=>c.replaceAll(' ',''))].join(' '))}
})
const focus={
 238:['infant','primary'],262:['combined'],263:['combined'],720:['m36'],721:['m03','m36','both'],
 723:['m03','m36','both'],724:['m36'],1348:['b5','b12']
}
const focusNames={infant:'婴幼儿',primary:'婴幼儿与小学',combined:'幼教及小学教学',m03:'蒙氏 0–3 岁',m36:'蒙氏 3–6 岁',both:'蒙氏 0–3 及 3–6 岁',b5:'出生至 5 岁',b12:'出生至 12 岁',other:'其他方向',pending:'未确认方向'}
const combinations={
 153:['certificate'],718:['bridge'],1125:['social','socialECE'],1126:['socialECE'],1232:['diploma'],1239:['education'],1240:['bachelor']
}
const combinationNames={certificate:'小学教育学士及幼教研究生证书',bridge:'儿童服务文凭衔接模块',social:'社会科学学士',socialECE:'社会科学学士（幼教方向）',diploma:'认可的教育与照护文凭',education:'文学学士及教育文凭',bachelor:'配套学士学位',other:'缺少配套资格',pending:'待核证书组合'}
const streams={
 260:'early',346:'electives',485:'care',486:'care',487:'early',640:'both',1051:'mj',1239:'early',1240:'early'
}
for(const id of [330,366,370,889,931,965,966,969,1132,1205,1224,1231,1233,1242])streams[id]='early'
const streamNames={early:'幼教主修或专业方向',electives:'选修课集中在幼教方向',care:'Early Childhood Education and Care 专业方向',both:'证书及成绩单均列明幼教主修',mj:'幼教主修 MJ0035',other:'未列出相应方向',pending:'主修待核'}
const chcCodes=new Set(nqf.flatMap(r=>r.info?.chain||[]))
const chcOptions=Object.fromEntries([...chcCodes].sort().map(k=>[k,k]))
const byKey=new Map(nqf.map(v=>[v.key,v]))
const list=Object.fromEntries(nqf.map(v=>[v.key,v.label]))
const selected=p=>p.gate_ACECQA_path==='list'?byKey.get(p.gate_ACECQA_item):null
export function nqfSearch(q){
 const parts=normalize(q).split(' ').filter(Boolean)
 return nqf.filter(row=>parts.every(w=>row.search.includes(w)))
}
export function listSearch(l,field,make){
 field.id='ace-nqf-item';l.htmlFor=field.id
 const text=make(l,'input')
 text.type='search';text.placeholder='筛选院校、课程、代码或州（仅本机）'
 text.setAttribute('aria-label','筛选 NQF 资格')
 const status=make(l,'small','共 '+nqf.length+' 条幼教资格，昆州专用条目不作全国认可。')
 l.insertBefore(text,field);l.insertBefore(status,field)
 const note=make(l,'small')
 note.setAttribute('role','status')
 l.insertBefore(note,field)
 field.syncQualification=()=>{
  const row=byKey.get(field.value)
  note.textContent=row?[row.cut?(row.cut.key==='enrol'?'入学':'授予')+'须早于 '+row.cut.date:'',row.condition,row.extra].filter(Boolean).join(' · '):''
  note.hidden=!note.textContent
 }
 field.syncQualification()
 text.addEventListener('input',e=>{
  e.stopPropagation()
  const items=nqfSearch(text.value),old=field.value
  field.replaceChildren(new Option('待确认',''))
  if(old&&!items.some(v=>v.key===old))field.add(new Option('当前选择 · '+list[old],old))
  for(const item of items)field.add(new Option(item.label,item.key))
  field.value=old;status.textContent=items.length+' 条符合筛选。请选择与证书一致的条目。'
 })
}
function shift(date,n){
 const end=new Date(Date.UTC(+date.slice(0,4),+date.slice(5,7)+n,0))
 end.setUTCDate(Math.min(end.getUTCDate(),+date.slice(8)))
 return end.toISOString().slice(0,10)
}
export const oshAwards={CHC50221:'学龄教育与照护 Diploma',CHC40221:'校内教育支持 Certificate IV',CHC30221:'校内教育支持 Certificate III','10983NAT':'课外照护 Certificate III'}
const qualified=p=>p.gate_ACECQA_path==='dual'
const ageAreas={
 development:['儿童发展与照护',/child(?:hood)? development|development of children|infant care|child health|safe sleep|early intervention|儿童发展|兒童發展|婴幼儿照护|嬰幼兒照護/i],
 curriculum:['教育和课程设计',/curriculum|early years learning framework|\beylf\b|early literacy|numeracy|课程设计|課程設計|幼儿课程|幼兒課程/i],
 family:['家庭与社区',/famil(?:y|ies) and communit|partnerships? with families|cultural competence|torres strait|aboriginal|家庭与社区|家庭與社區|家园共育/i],
 profession:['幼教专业实务',/child protection|educational leadership|first aid|professional (?:identity|practice)|legal and ethical|儿童保护|兒童保護|教育领导|教育領導/i],
 methods:['教学法',/pedagog|play.based|teaching methods|behavio[u]?r guidance|教学法|教學法|游戏教学|遊戲教學/i],
 history:['幼教历史、哲学和伦理',/philosophy|history of (?:education|early childhood)|professional ethics|教育史|教育哲学|教育哲學|专业伦理|專業倫理/i]
}
const levels=r=>r==='teacher'?['ECT']:r==='worker'?['Certificate III','Diploma','ECT']:['Diploma','ECT']
const level=(r,p)=>r==='teacher'?'ECT':p.gate_ACECQA_target
const dual=(r,p)=>qualified(p)&&r!=='osh'
const teaching=(r,p)=>dual(r,p)&&level(r,p)==='ECT'
const languages={au:'澳洲',nz:'新西兰',ie:'爱尔兰',ca:'加拿大',uk:'英国',us:'美国'}
const scoreNames=['听力','口语','阅读','写作']
export function careFields(x,{choose,field,min,yes,is,notes,links:refs}){
 const r=careRole(x),os=r==='osh',mgr=managed(r)
 for(const k of ['guidelines','faq',...(os?['osh','school']:['list','equivalent']),...(mgr?['employee','employer']:[]),...(links[r]&&!os?[r]:[])])refs.push(links[k])
 notes.push('技能评估信一般有效三年。学历认可、任职许可和签证另核。只核对证明状态，不要填写证件号码。')
 if(r==='leader'||r==='worker')notes.push(r==='leader'?'421111 · 2013 版组长限定，单独核对带队经验。':'421111 · 2022 版一般托育员，不能套用旧版组长门槛。')
 if(mgr)notes.push('任职从获授相关资格后起算，近三年需六个月全职等值。请逐段核对适用全职工时、变动和长期休假。')
 const date=(k,label,when)=>field(k,label,{date:true},when)
 date('submission','ACECQA 拟申请日')
 choose('path','资格依据',os?{national:'四项指定证书之一',decision:'已有适用的等值认定',dual:'需同时评估学龄照护资格'}:{list:'NQF 名录',decision:'已有 ACECQA 等值认定',former:'澳洲旧法过渡认可',dual:'同时申请 NQF 等值评估'})
 if(os)choose('osh','课外照护证书',Object.fromEntries(Object.entries(oshAwards).map(([k,v])=>[k,k+' · '+v])),is('path','national'))
 else{
  choose('item','NQF 资格条目',list,is('path','list'))
  date('enrol','对应课程入学日',p=>selected(p)?.cut?.key==='enrol')
  yes('condition','已核对名录补充说明、课程方向及组合证书原件',p=>selected(p)?.review)
  choose('focus','证书或成绩单列明的专业方向',focusNames,p=>!!focus[selected(p)?.id])
  choose('entryDegree','入学时具备的学士资格',{education:'教育学士',related:'澳洲认可的相关大学学士',both:'符合上述两项',other:'其他或没有',pending:'未核对入学资格'},p=>[716,720].includes(selected(p)?.id))
  choose('dipLength','配套教育文凭的课程学制',{year:'一年制',other:'其他学制',pending:'学制待确认'},p=>selected(p)?.id===1240)
  choose('combination','已完成的配套学历或衔接模块',combinationNames,p=>!!combinations[selected(p)?.id])
  choose('stream','主修、选修或专业方向的记录',streamNames,p=>!!streams[selected(p)?.id])
  choose('issuedCode','实际获授的 CHC 代码（按证书填写）',{...chcOptions,other:'其他',pending:'待核代码'},p=>!!selected(p)?.info?.chain)
  choose('actualTitle','证书上的完整课程名称',{diploma:'D5005 · Graduate Diploma of Early Childhood Education',embedded:'D4011 · Graduate Certificate',teaching:'Master of Education (Early Childhood Teaching)',years:'Master of Education (Early Years)',other:'其他',pending:'待核证书名称'},p=>selected(p)?.info?.kind==='exclusion')
  choose('issuer','实际授予院校与衔接情况',{original:'University of South Australia 授予',new:'Adelaide University 直接就读并授予',transfer:'南澳大学入学，Adelaide University 授予',other:'其他',pending:'待核授予院校'},p=>selected(p)?.info?.kind==='transition')
  choose('conversion','转换课程的入学背景',{teaching:'三年制 Diploma of Teaching',arts:'Bachelor of Arts (Education)',officer:'BECC 教育工作者转换项目',other:'其他',pending:'待确认入学背景'},p=>[406,1149].includes(selected(p)?.id))
  choose('length','转换课程学制',{one:'一年制',two:'两年制',other:'其他',pending:'待核学制'},p=>[406,1149].includes(selected(p)?.id))
  choose('historicIssuer','毕业文件上的颁发机构名称',{kindergarten:"Melbourne Kindergarten Teachers' College",college:'Melbourne College of Advanced Education',university:'University of Melbourne',listed:'名录所列原机构',other:'其他',pending:'待核名称'},p=>selected(p)?.info?.kind==='history')
  const registration=p=>!!selected(p)?.state
  yes('school','持小学或中学教师资格及名录认可的幼教 Certificate III 或以上',registration)
  choose('registration','对应澳洲州或领地的教师注册或认证（新西兰申请者须另核互认）',{full:'完整',provisional:'临时 Provisional',inactive:'非执业 Non-Practising',pending:'未满足或待互认'},registration)
  min('deta','完成 DETA 指定幼教科目',8,'门',p=>selected(p)?.id===854)
  min('bachelor','配套本科年限',3,'年',p=>selected(p)?.id===1240)
  choose('former','旧法认可州别',{wa:'西澳',other:'其他州或领地'},is('path','former'))
  date('approved','旧法批准日',is('path','former'))
  yes('employed','已有旧法批准信及分界日前紧接期间在澳洲受监管机构任职的证明',is('path','former'))
 }
 yes('decision','有对应级别、用途和方向的 ACECQA 认定信或证书',is('path','decision'))
 const ect=p=>teaching(r,p)
 const assess=p=>dual(r,p)
 const letter=p=>r==='teacher'&&p.gate_ACECQA_parchment==='letter'&&is('path','list')(p)
 choose('parchment','资格文件',{award:'正式证书及完整成绩单',...(r==='teacher'?{letter:'澳洲大学近期完成认可 ECT，尚待授予'}:{}),pending:'缺证书或成绩单'})
 date('award','相关资格正式授予日',p=>!letter(p))
 if(r==='teacher')date('completion','已通过全部课程要求的完成日',letter)
 if(r==='teacher')yes('letter','正式完成信载明课程及全部要求已通过，附最终成绩单，获证后补交',letter)
 yes('ident','有效护照原件彩色副本、适用更名证明、本人声明、代理授权及适用教师注册材料已核实')
 choose('translate','非英文材料',{none:'全部英文',au:'澳洲 NAATI 译员，附原件与译件认证彩色副本',off:'境外当地授权译员，附原件与译件认证彩色副本'})
 yes('certified','双重评估 · 逐页正面认证的彩色副本、认证人资料、实习证明及独立 NQF 声明',qualified)
 yes('prior','研究生课程已附入学先修学历认证材料，或不适用',qualified)
 if(os){
  yes('scope','已备学龄照护课程、受督导实习及适用州别要求证明，工作许可不代替移民等值决定',qualified)
 }else{
  if(r!=='teacher')choose('target','拟申请等值级别',Object.fromEntries(levels(r).map(v=>[v,v])),assess)
  choose('basis','等值层级依据',{aqf:'学历层级比对',reg:'适用教师注册或认证，仅用于 ECT 层级'},assess)
  min('aqf','对应 AQF 等级',1,'级',p=>assess(p)&&is('basis','aqf')(p),10)
  yes('registrationProof','教师注册或认可及适用互认证明',p=>assess(p)&&is('basis','reg')(p))
  yes('age','课程及受督导实践覆盖出生至五岁，ECT 含入学衔接，婴幼儿替代证据另核',assess)
  choose('span','教学年龄范围',{five:'出生至五岁或八岁',twelve:'出生至十二岁',pending:'其他范围须复核'},ect)
  yes('specialism','幼儿教育专门方向的科目和学时证明',p=>ect(p)&&is('span','twelve')(p))
  for(const [k,[label]] of Object.entries(ageAreas))yes(k,'大纲及考核覆盖 · '+label,['methods','history'].includes(k)?ect:assess)
  field('lines','受督导实习原文（选填，每行一段，覆盖学历摘录）例如 Placement 1: supervised preschool ages 3-5 years 30 days',{multiline:true,branchOnly:true},assess)
  yes('verified','实习受督导并通过评核，时长和年龄段分开核实，跨资格实习有相应转学分',assess)
  min('days','受督导实习总天数',45,'天',ect)
  min('infant','其中出生至 35 个月的天数',0,'天',ect)
  min('preschool','其中满三岁至正式入学前天数',0,'天',ect)
  const placement=p=>assess(p)&&['Diploma','Certificate III'].includes(level(r,p))
  if(r!=='teacher')min('hours','幼教环境受督导实习小时',0,'小时',placement)
  const supplement=p=>ect(p)&&(number(p.gate_ACECQA_infant)&&+p.gate_ACECQA_infant<10||p.gate_ACECQA_age==='no')
  choose('alternative','未满三岁部分的补证',{experience:'0–35 个月年龄组工作经验',certificate:'获认可幼教 Certificate III 或以上',unit:'相关非学位单元',pending:'暂无'},supplement)
  yes('altEvidence','可提供对应婴幼儿课程或认可证书证明',p=>supplement(p)&&is('alternative','unit','certificate')(p))
  min('months','拟用于补证的相关工作月数（通常三至六个月，机构决定）',0,'个月',p=>supplement(p)&&is('alternative','experience')(p)||placement(p)&&number(p.gate_ACECQA_hours)&&+p.gate_ACECQA_hours<(level(r,p)==='Diploma'?280:160))
 }
 const applies=p=>!mgr||qualified(p)
 const english=k=>p=>applies(p)&&is('english',k)(p)
 choose('english','英语证明方式',{ielts:'IELTS',islpr:'ISLPR 教师专项',study:'指定国家高等教育',ref:'雇主专业推荐信（个案）'},applies)
 const high=p=>r==='teacher'||ect(p)
 choose('version','IELTS 类别',{academic:'Academic',general:'General'},english('ielts'))
 date('test','语言考试日',p=>english('ielts')(p)||english('islpr')(p))
 yes('site','获认可考点的教师专项测试',english('islpr'))
 for(const [i,b] of scoreNames.entries()){
  min('band'+i,'IELTS · '+b,5,'分',english('ielts'),9,0.5)
  min('level'+i,'ISLPR · '+b,4,'级',english('islpr'),5,0.5)
 }
 choose('country','学习或提供推荐信的雇主所在国',languages,p=>english('study')(p)||english('ref')(p))
 yes('study','有高等教育或以上正式成绩单及全职等值学习量证明',english('study'))
 min('duration','高等教育全职等值月数',12,'个月',english('study'))
 if(!os)min('weeks','ECT 全职等值学习周数',40,'周',p=>english('study')(p)&&high(p))
 if(!os)min('weekly','ECT 全职等值每周学习时数',20,'小时',p=>english('study')(p)&&high(p),168)
 yes('reference','已联系 ACECQA 确认推荐信适用性并备妥所需材料',english('ref'))
 if(mgr)yes('service','各段有机构注册证明、合同、岗位说明、本人经历表与直接主管或见证人推荐表')
}
export function careChecks(x,p,get,issues,details){
 const role=careRole(x),row=selected(p),path=get('path'),date=get('submission'),award=get('award'),letter=role==='teacher'&&path==='list'&&get('parchment')==='letter'
 const check=(v,msg)=>{if(!v)issues.push(msg)}
 const day=letter?get('completion'):award
 if(valid(day)&&valid(date)){
  check(day<=date,'资格日期晚于申请日')
  if(letter)check(shift(day,6)>=date,'完成已超过六个月，须附正式证书')
 }
 if(get('parchment')==='pending'||get('parchment')==='letter'&&!letter)issues.push('此途径须提供正式证书和完整成绩单')
 if(row){
  details.push(row.label)
  if(row.condition)details.push(row.condition)
  if(row.extra)details.push(row.extra)
  if(focus[row.id]&&get('focus'))check(focus[row.id].includes(get('focus')),'名录方向须为 '+focus[row.id].map(k=>focusNames[k]).join(' 或 '))
  if([716,720].includes(row.id)&&get('entryDegree'))check([row.id===716?'education':'related','both'].includes(get('entryDegree')),'入学资格不符或待核 · '+row.condition)
  if(row.id===1240&&get('dipLength'))check(get('dipLength')==='year','配套教育文凭须为一年制')
  if(combinations[row.id]&&get('combination'))check(combinations[row.id].includes(get('combination')),'配套资格不符或待核 · '+row.condition)
  if(streams[row.id]&&get('stream')){
   const match=streams[row.id]===get('stream')||streams[row.id]==='early'&&['both','mj'].includes(get('stream'))
   check(match,'专业方向不符或待核 · '+row.condition)
  }
  if(row.info?.chain&&get('issuedCode'))check(row.code.split(/,\s*/).includes(get('issuedCode')),'证书代码不属于本条目 · 须核对 '+row.code+'，不可沿用替代关系')
  if(row.info?.kind==='exclusion'&&get('actualTitle'))check(get('actualTitle')===(row.id===710?'diploma':'teaching'),'课程名称不符或待核 · '+row.extra)
  if(row.info?.kind==='transition'&&get('issuer')){
   const issuer=get('issuer'),year=valid(award)?+award.slice(0,4):null
   if(row.id<9){
    check(['new','transfer'].includes(issuer),'授予院校与 Adelaide University 条目不符')
    if(issuer==='transfer')check(year!==null&&year>=2026,'衔接授予须核实 2026 年起的正式授予日')
   }else if(issuer!=='original'){
    check(issuer==='transfer','须核实从南澳大学衔接至 Adelaide University 的记录')
    check(year!==null&&year>=2026&&year<=2028,'衔接授予日期须在 2026–2028 年，另核原条目期限')
   }
  }
  if([406,1149].includes(row.id)){
   if(get('conversion'))check((row.id===406?['teaching','arts']:['officer']).includes(get('conversion')),'转换课程入学背景待核 · '+row.condition)
   if(get('length'))check(get('length')===(row.id===406?'one':'two'),'转换课程学制不符 · '+row.condition)
  }
  if(row.info?.kind==='history'&&get('historicIssuer')&&get('historicIssuer')!=='listed'){
   const year=valid(award)?+award.slice(0,4):null
   check(year!==null&&({kindergarten:year>=1900&&year<=1973,college:year>=1983&&year<=1989,university:year>=1989})[get('historicIssuer')],'授予年代与历史校名不符或待核')
  }
  if(row.info?.kind==='currency'&&valid(award)&&award>='2012-08-26')issues.push('已达培训登记有效期边界，请另核过渡签发安排')
  if(row.id===949&&valid(get('enrol'))&&get('enrol')<'2022-03-01')issues.push('入学早于名录所列开课月份 2022-03，请核对原件')
  if(issueRanges[row.id]){
   const [from,to]=issueRanges[row.id],month=valid(award)?award.slice(0,7):''
   check(month>=from&&(!to||month<=to),'核对证书签发月份 · '+row.condition)
  }
  if(row.id===260&&valid(get('enrol'))&&get('enrol')<'2007-01-01')issues.push('入学早于名录所列 2007–2011 开设期间，请核实对应课程')
  check(row.where==='National','昆州限定条目不能单独证明全国认可')
  check(ranks[row.level]>=need[role],'名录资格低于本职业所需级别')
  if(row.cut){
   const ref=row.cut.key==='enrol'?'入学':'授予'
   check(!row.cut.unknown&&valid(get(row.cut.key))&&get(row.cut.key)<row.cut.date,'核对名录'+ref+'期限 · 须早于 '+row.cut.date+'（'+row.rule+'）')
   if(row.cut.key==='enrol'&&valid(day)&&valid(get('enrol')))check(get('enrol')<=day,'入学日期晚于资格日期')
  }
  if(row.id===1240)check(valid(award)&&award<'1997-01-01','配套教育文凭须于 1997 年前签发')
  if(row.state)check(['full','provisional'].includes(get('registration'))||['WA','VIC'].includes(row.state)&&get('registration')==='inactive','核对 '+row.state+' 教师注册状态与互认')
 }
 if(path==='former'){
  const limit=get('former')==='wa'?'2012-08-01':'2012-01-01'
  check(valid(get('approved'))&&get('approved')<limit,'旧法批准须早于 '+limit)
 }
 if(qualified(p)){
  issues.push('双重评估须由 ACECQA 确认资格等值')
  if(dual(role,p)){
   const ect=teaching(role,p),target=level(role,p)
   if(get('basis')==='reg')check(ect,'教师注册仅适用于 ECT 等值层级')
   if(get('basis')==='aqf'&&ranks[target])check(+get('aqf')>=ranks[target],'对应层级至少 AQF '+ranks[target])
   if(ect){
    check(get('span')!=='pending','教学年龄范围待复核')
    if(['infant','preschool','days'].every(k=>number(get(k))))check(+get('infant') + +get('preschool')<=+get('days'),'实习分龄天数超过总天数')
    if(number(get('infant')))check(+get('infant')>=10,'0–35 个月实习未满十天，替代证明由机构核定')
    if(number(get('preschool')))details.push('学前组 '+get('preschool')+' 天，通常参考 25–30 天，须核实足够覆盖')
   }else if(number(get('hours'))&&target){
    const minimum=target==='Diploma'?280:160
    check(+get('hours')>=minimum,'受督导实习少于 '+minimum+' 小时，另核补充工作证明')
   }
  }
 }
 if(managed(role)){
  const [a,b]=role==='centre'?['centre','centreRecent']:['leaderWork','leaderRecent']
  if(number(p[b]))check(+p[b]<=36&&(!number(p[a])||+p[b]<=+p[a]),'近期等值月数超过三年或总月数')
  if(valid(award)&&valid(date)&&number(p[a]))check(+p[a]<=(+date.slice(0,4)- +award.slice(0,4))*12 + +date.slice(5,7)- +award.slice(5,7)+1,'申报经验超过取得资格后的可用期间')
  if(!qualified(p))return
 }
 const english=get('english'),test=get('test')
 if(['ielts','islpr'].includes(english)&&valid(test)&&valid(date))check(test<=date&&shift(test,36)>=date,'语言考试须在申请日前三年内')
 if(english==='ielts'&&(role==='teacher'||teaching(role,p))){
  check(get('version')==='academic','ECT 需 Academic IELTS')
  scoreNames.forEach((s,i)=>{if(number(get('band'+i)))check(+get('band'+i)>=(i<2?8:7),'ECT · IELTS '+s+' 至少 '+(i<2?8:7))})
 }
 if(english==='ref')issues.push('推荐信英语途径须由 ACECQA 个案审查')
}
export function carePlacements(text){
 const rows=[],seen=new Map()
 for(const line of text.split(/\r?\n/)){
  const match=line.trim().match(/^(?:placement|practicum|实习|實習)\s*#?(\d+)\s*[:：-]\s*(.+)$/i)
  if(!match)continue
  const id=Number(match[1]),body=match[2]
  const units=[...body.matchAll(/(\d+(?:\.\d+)?)\s*(days?\b|hours?\b|hrs?\b|天|小时|小時)/gi)]
  const ages=[...body.matchAll(/(\d+)\s*[-–至]\s*(\d+)\s*(months?|years?|个月|個月|岁|歲)/gi)]
  const age=ages.length===1?ages[0]:null
  const months=age&&/month|月/i.test(age[3])
  const early=/preschool|pre.school|child\s?care|early childhood|nursery|幼儿|幼兒|学前|學前/i.test(body)
  const school=/\b(?:primary school|school.age|school ages)|小学|小學/i.test(body)
  const group=age&&+age[1]<=+age[2]?(months&&+age[2]<=35&&early?'infant':!months&&+age[1]>=3&&+age[2]<=5&&/pre.?school|学前|學前/i.test(body)?'preschool':school&&!months&&+age[1]>=5?'school':early&&(months?+age[2]<=71:+age[2]<=5)?'early':'unknown'):'unknown'
  const value=+units[0]?.[1],unit=/day|天/i.test(units[0]?.[2])?'days':'hours'
  const ok=ages.length===1&&units.length===1&&value>0&&(unit!=='days'||Number.isInteger(value))&&group!=='unknown'&&/\bsupervised\b|受督导|受督導/i.test(body)&&!/(?:not |un)supervised|no supervision|partial|cancelled|excluded|fail|withdraw|pending|planned|incomplete|unverified|week|per |\/|未|每|不合格|\d\s*[-–]\s*\d+\s*(?:days|hours)/i.test(body)
  const item={id,value:value||0,unit,group,ok}
  if(seen.has(id)){seen.get(id).ok=false;item.ok=false}
  seen.set(id,item);rows.push(item)
 }
 return rows
}
const duties={
 centre:[['发展课程',/developmental program|child development|课程开发/i],['督导团队',/supervis.*educator|manage.*staff|督导教师/i],['安全健康',/safety|safe and healthy|安全/i],['合规',/compliance|regulatory|合规/i],['家园合作',/families|parents|家长/i],['档案及预算',/service records|budget|accounts|预算/i],['招聘与培训',/recruit|professional development|招聘/i]],
 leader:[['婴幼儿照护',/babies|toddlers|infants|婴幼儿/i],['准备活动材料',/materials|equipment|教具/i],['游戏学习',/play|游戏/i],['儿童关系',/relationships|儿童关系/i],['健康安全',/health|safety|安全/i],['日常作息',/routine|作息/i],['融合教育',/inclusion|inclusive|融合/i],['合作行为',/cooperati|合作/i],['指导团队',/guid.*educator|mentor.*staff|指导教师/i]]
}
const checks={aceReg:'本段机构受监管，注册及儿童年龄范围有证据',aceDocs:'合同、职位说明及双方签署表格齐全，有具体情境、行动及结果',aceHours:'已按工时变动拆段并扣除长期休假，已披露超出每年四周年假、两周病假的休假'}
export function careJob(j,change,end,award,config){
 const role=config.aceRole,reasons=[],hints=(duties[role]||[]).filter(([,re])=>re.test(j.body)).map(([t])=>t)
 if(!managed(role))return {hints,reasons:['此职业不设必需任职年限']}
 if(!valid(config.aceDate)||award===null)reasons.push('须核实授予日及申请日')
 else if(end!==null&&end<=award)reasons.push('未覆盖授予后的完整月份')
 if(j.aceRole!==role)reasons.push('任职级别不符或待核')
 if(change.relevant!=='yes'||change.proof!=='yes'||j.current&&change.current!==true)reasons.push('须逐段核实职责、证据及在职状态')
 for(const [k,t] of Object.entries(checks))if(j[k]!=='yes')reasons.push('待核 · '+t)
 return {hints,reasons}
}
export function careControls(x,d,o,periods,ongoing,{make,control,change}){
 const role=careRole(x)
 if(!managed(role))return
 make(d,'strong','ACECQA · 核对任职职责及全职等值')
 make(d,'small',duties[role].map(([t])=>t).join('、'))
 const base=control(d,'本段有证明的全职周工时','number',o.base,v=>change(o,'base',v))
 const fields={}
 for(const [k,t] of Object.entries({aceRole:'实际负责范围',...checks}))fields[k]=control(d,t,k==='aceRole'?{'':'待核',centre:'全中心经理',leader:'组长',other:'其他'}:{'':'待核',yes:'是',no:'否'},o[k],v=>change(o,k,v))
 for(const el of [...Object.values(periods),ongoing,base].filter(Boolean))el.addEventListener(el.type==='number'?'input':'change',()=>{
  for(const [k,f] of Object.entries(fields))o[k]=f.value=''
  change(o,'aceDocs','')
 })
}
const readCodes=codeReader(nqf)
export function careMatches(study){
 const {hits,codes,withheld}=readCodes(study),alerts=[]
 const text=study.normalize('NFKC').toUpperCase()
 const tokens=new Set(text.match(/\b[A-Z0-9]+(?:[/-][A-Z0-9]+)*\b/g)||[])
 for(const code of ['CHC30221','CHC40221'])if(tokens.has(code))alerts.push(code+' 未列入此版 NQF 名录，不能沿用前一课程的认可。')
 if(tokens.has('D4011'))alerts.push('D4011 不能代替完整的 D5005，请分开核对。')
 for(const token of [...withheld].sort())alerts.push(token+' 存在未完成、撤回或尚未获授的记录，暂停自动带入，请核对证书。')
 const qut=text.split(/\r?\n/).filter(line=>/\b(?:EU70|ED79|EU72)\b/.test(line))
 const excluded=qut.some(line=>/\bEU70\b/.test(line)&&/\bEARLY YEARS\b/.test(line))
 const teaching=qut.some(line=>/\bEARLY CHILDHOOD TEACHING\b/.test(line))
 if(excluded){
  alerts.push('EU70 · Early Years 与 Early Childhood Teaching 不同，请核对证书全名。')
  if(!teaching)hits.delete('n869')
 }
 const matches=nqf.filter(r=>hits.has(r.key)).map(r=>r.key)
 const inputs={}
 if(matches.length===1&&!alerts.length){
  const row=byKey.get(matches[0])
  if(row.info?.chain&&codes.size===1)inputs.gate_ACECQA_issuedCode=[...codes][0]
  if(row.id===710&&text.split(/\r?\n/).some(l=>/\bD5005\b/.test(l)&&/\bGRADUATE DIPLOMA OF EARLY CHILDHOOD EDUCATION\b/.test(l)))inputs.gate_ACECQA_actualTitle='diploma'
  if(row.id===869&&teaching)inputs.gate_ACECQA_actualTitle='teaching'
  if(row.info?.kind!=='exclusion'||inputs.gate_ACECQA_actualTitle)inputs.gate_ACECQA_item=row.key
 }
 return {matches,alerts,inputs}
}
export function careTimeline(x,p,work,education,monthLabel,parsed){
 const role=careRole(x),date=p.gate_ACECQA_submission,award=p.gate_ACECQA_award
 const start=valid(date)?shift(date,-36):'',cut=start.slice(0,7)
 const inputs={},timeline=[],study=parsed.study.join('\n')
 let total=0,recent=0
 for(const [m,v] of work.series){
  const month=monthLabel(m),fresh=month>cut||month===cut&&start.endsWith('-01')
  total+=v.fraction
  if(fresh)recent+=v.fraction
  timeline.push({month,source:v.job+1,sources:v.overlap||[v.job+1],fraction:v.fraction,fresh})
 }
 const rows=work.entries.map((j,i)=>({source:i+1,role:j.aceRole,start:j.startDay||j.start,end:j.current?monthLabel(work.last):j.endDay||j.end,hours:j.hours,base:j.base,reg:j.aceReg,docs:j.aceDocs,active:j.aceHours,verified:j.verified,reasons:j.reasons,hints:j.care.hints,used:j.used}))
 if(managed(role)&&timeline.length){
  inputs[role==='centre'?'centre':'leaderWork']=Math.floor(total+1e-9)
  inputs[role==='centre'?'centreRecent':'leaderRecent']=Math.floor(recent+1e-9)
 }
 const topics=Object.entries(ageAreas).slice(0,role==='teacher'||teaching(role,p)||selected(p)?.level==='ECT'?6:4)
 const courses=education.rows.map(r=>({program:r.program,code:r.code,title:r.title,status:r.status,grade:r.grade,credit:r.credit,outline:r.usedOutline,topics:topics.filter(([,v])=>v[1].test(r.title+' '+(r.usedOutline?r.outline.content:''))).map(([,v])=>v[0]),candidate:r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)}))
 const placements=dual(role,p)?carePlacements(p.gate_ACECQA_lines||study):[]
 const ect=teaching(role,p),units=ect?'days':'hours'
 const candidates=placements.filter(v=>v.ok&&v.unit===units&&(ect||v.group!=='school'))
 const sum=group=>candidates.filter(v=>!group||v.group===group).reduce((s,v)=>s+v.value,0)
 if(candidates.length&&level(role,p)&&candidates.length===placements.length){
  inputs['gate_ACECQA_'+units]=sum()
  if(ect)for(const k of ['infant','preschool'])inputs['gate_ACECQA_'+k]=sum(k)
 }
 const tokens=new Set(study.toUpperCase().match(/\b[A-Z0-9]{6,12}\b/g)||[])
 const match=role==='osh'?{matches:Object.keys(oshAwards).filter(k=>tokens.has(k)),alerts:[]}:careMatches(study)
 const {matches,alerts}=match
 if(matches.length===1){
  if(role==='osh'&&p.gate_ACECQA_path==='national'&&(!p.gate_ACECQA_osh||p.gate_ACECQA_osh===matches[0]))inputs.gate_ACECQA_osh=matches[0]
  if(role!=='osh'&&p.gate_ACECQA_path==='list'&&(!p.gate_ACECQA_item||p.gate_ACECQA_item===matches[0]))Object.assign(inputs,match.inputs)
 }
 return {role,date,award,start,total,recent,rows,timeline,courses,placements,units,matches,alerts,inputs}
}
export function careView(parent,r,{make,section}){
 const box=section(parent,'ACECQA · 幼教与学龄照护',true)
 for(const alert of r.alerts||[])make(box,'p',alert)
 for(const key of r.matches)make(box,'p','证书代码线索 · '+(list[key]||key)+'，请核对证书及适用范围')
 for(const c of r.courses)make(box,'p',[c.code,c.title,c.topics.join('、')||'无明确主题',c.candidate?'课程线索，另核大纲':'不计入'].join(' · '))
 for(const v of r.placements)make(box,'p','实习 '+v.id+' · '+v.value+(v.unit==='hours'?' 小时':' 天')+' · '+({infant:'0–35 个月',preschool:'学前',school:'学龄',early:'幼教混龄',unknown:'年龄或场景不明'})[v.group]+(v.ok&&v.unit===r.units&&(r.units==='days'||v.group!=='school')?'':' · 待核，本组暂停汇总'))
 if(!managed(r.role)){make(box,'p','本职业无强制工作月数。');return}
 make(box,'p','资格授予后 '+r.total.toFixed(2)+' 个月全职等值，其中近三年 '+r.recent.toFixed(2)+' 个月。仅取完整月，同月按已核实最高比例计算，汇总后向下取整。未核实不代表没有经验。')
 for(const j of r.rows)make(box,'p','经历 '+j.source+' · '+(j.hints.join('、')||'无明确职责线索')+' · '+(j.reasons.join('；')||'已核实'))
 if(r.timeline.length){
  const d=section(box,'逐月核对',false)
  for(const m of r.timeline)make(d,'p',m.month+' · 经历 '+m.source+' · '+m.fraction.toFixed(3)+(m.fresh?' · 近三年':'')+(m.sources.length>1?' · 重叠 '+m.sources.join('、'):''))
 }
}
