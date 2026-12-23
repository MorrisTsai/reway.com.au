import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
import {readExam} from './english-report.js'
export const sources=[
 "https://speechpathologyaustralia.org.au/Common/Uploaded%20files/Smart%20Suite/Smart%20Library/19391023-50c3-4dc0-8a2c-b7e846fc7d2e/osqca-guide-for-applicants-apr-2026.pdf",
 "https://speechpathologyaustralia.org.au/Common/Uploaded%20files/Smart%20Suite/Smart%20Library/2197d36b-ecba-4f1a-8c6b-1326454bea56/mutual-recognition-assessment-guide-mra-20260112.pdf",
 "https://www.speechpathologyaustralia.org.au/Common/Uploaded%20files/Smart%20Suite/Smart%20Library/427e04bd-c11c-48f0-974b-27378ea90337/202601-OSQCA-Application-form.pdf",
 "https://www.speechpathologyaustralia.org.au/Common/Uploaded%20files/Smart%20Suite/Smart%20Library/5bb680ba-065a-4fb9-afde-f2fd4c04ed70/Phase-1-Eligibility-OSQCA-DEWR.pdf",
 "https://www.speechpathologyaustralia.org.au/Common/Uploaded%20files/Smart%20Suite/Smart%20Library/08d6d4f2-8d47-4517-98af-ac487296081b/20240509_COMMS_Fillable%20Skills%20Assessment%20for%20Migration%20Purposes%20Application.pdf",
 "https://www.speechpathologyaustralia.org.au/Common/Uploaded%20files/Smart%20Suite/Smart%20Library/aa23566c-1ca9-43fd-9c0d-ef4c282be9eb/MRA%20Agreement%202022.pdf"
]
// The former April OSQCA guide URL is offline. Retain its version as provenance only.
export const speechSources=Object.fromEntries(sources.map((url,i)=>[url,'SPA · '+['2026 年 4 月 V3 指南（历史）','互认申请指南','OSQCA 申请表','旧版第一阶段申请表（历史）','澳洲受训者移民评估表','互认协议 · 第 13 页 F 节'][i]]))
const k='gate_SPA_',valid=d=>dayIndex(d)!==null
const iso=n=>new Date(n*86400000).toISOString().slice(0,10)
const os=p=>p[k+'route']==='os',au=p=>p[k+'route']==='au',mr=p=>p[k+'route']==='mra'
const overseas=p=>mr(p)||os(p),active=p=>au(p)||overseas(p)
const body=(p,name)=>mr(p)&&p[k+'body']===name
const asha=p=>body(p,'us'),sac=p=>body(p,'ca'),uk=p=>body(p,'uk')
const approved=p=>Object.hasOwn(associations,p[k+'country'])
const year=(p,key='award')=>valid(p[k+key])?+p[k+key].slice(0,4):null
const assocYear=p=>year(p,'cert')
const needDys=p=>uk(p)||asha(p)&&p[k+'masters']==='yes'&&year(p)&&year(p)<1998||sac(p)&&assocYear(p)&&assocYear(p)<1999||body(p,'ie')&&year(p)&&year(p)<2011
const stage=(p,n)=>os(p)&&+p[k+'stage']>=n
const pair=p=>os(p)&&p[k+'sittings']==='pair'
const recentHours=p=>os(p)&&+p[k+'months']>60||sac(p)||asha(p)&&p[k+'basis']==='hours'
const tested=p=>os(p)&&['ielts','oet'].includes(p[k+'language'])
const associations={us:'ASHA · CCC-SLP',ca:'SAC · S-LP(C)（暂停，须确认）',uk:'RCSLT · Cert MRCSLT',ie:'IASLT · MIASLT 正式会员',nz:'NZSTA · 正式会员'}
const criteria=['循证实践','澳洲执业环境与资金来源','障碍对活动参与的影响','协作与伙伴关系','以个人、家庭和社区为中心','伦理判断','文化回应','沟通与吞咽权益倡导','反思、局限与学习计划','识别并寻求支援','沟通与吞咽评估','解读、诊断及报告','干预与服务规划','干预实施和成效评价','专业英语口头与书面表达','知识与技能迁移']
const yn={yes:'是',no:'否'}
export function speechFields({field,choose,min,yes,notes,links}){
 links.push(sources[1],sources[4],sources[5])
 const date=(name,title,w,optional=false)=>field(name,title,{date:true,optional},w)
 choose('route','言语病理评估类别',{au:'澳洲受训 · 移民评估',mra:'海外互认 MRA',os:'海外能力评估 OSQCA',pending:'尚待选择'})
 date('submission','SPA 初次申请日或模拟日',active)
 date('award','言语病理入门专业资格完成日',active)
 yes('specialty','专业资格为言语病理，已核授予机构、专业名称、成绩单及适用的更名证明',active)
 date('start','澳洲课程开始日',au)
 choose('evidence','澳洲毕业证明',{degree:'认证学位证副本',letter:'认证大学完成函副本'},au)
 yes('australia','已按毕业届别、校区、课程代码及学习方式核实澳洲课程认可情况',au)
 yes('transcript','已备认证成绩单，列明课程及成绩',au)
 yes('identityAU','已按 SPA 核实 A 类及 B 类身份证明各一份',au)
 choose('country','入门专业学历取得地',{us:'美国',ca:'加拿大',uk:'英国',ie:'爱尔兰共和国',nz:'新西兰',other:'其他国家或地区'},overseas)
 yes('identity','护照、出生证明及至少一份其他附照证件均有完整彩色原件照片，已核四角及更名文件',overseas)
 yes('translation','已备原件和专业译文，含译者姓名、职称、联系地址与签名，或无须翻译',overseas)
 yes('qualification','已核全部学位及研究生专业资格的彩色原件照片或适用的可验证电子证明',overseas)
 choose('body','所属协会与凭证',{...associations,pending:'其他或非正式会员'},mr)
 yes('membership','现持相应协会有效正式会员及要求的专业认证，非仅临时会员',mr)
 date('standing','良好执业证明 LoGS 签发日',mr)
 date('review','实际开始审理日（已知时填写）',mr,true)
 date('expires','LoGS 注明的失效日（如有）',mr,true)
 yes('letter','协会直接送达，正式抬头、认可签字人、认证状态及无已成立的职业伦理违规记录均已核',mr)
 yes('board','州监管机构另函确认现有认可、适任与无待决伦理或法律问题',asha)
 choose('masters','入门学位是否为言语病理硕士',yn,asha)
 choose('basis','ASHA 近期实践依据',{fellow:'获 ASHA 承认的 Clinical Fellowship',hours:'近五年执业时数'},asha)
 date('fellow','Clinical Fellowship 完成日',p=>asha(p)&&p[k+'basis']==='fellow')
 date('cert','SAC 首次认证日',sac)
 min('caMonths','加拿大认证地毕业后执业期间',12,'个月',sac,960,0.01)
 min('caHours','加拿大认证地毕业后有薪执业',1000,'小时',sac,500000,0.01)
 choose('dys','吞咽障碍能力证明',{course:'奥克兰大学 SPCHSCI 701 已通过',level:'RCSLT Level C',combined:'课程与临床、继续教育或主管确认等组合证据',pending:'证据待核'},needDys)
 yes('signed','已附督导签字的 RCSLT 能力框架并核对签字人资格',p=>needDys(p)&&p[k+'dys']==='level'&&uk(p))
 yes('scope','已核不同年龄的吞咽评估、诊断和管理能力，包括口腔运动、颅神经、干预、康复与饮食调整',p=>needDys(p)&&p[k+'dys']==='combined')
 min('resubmit','MRA 已补交证据次数',0,'次',mr,2,1)
 choose('stage','OSQCA 核对到哪一阶段',{1:'1 · 资格、英语和执业',2:'2 · 澳洲执业学习',3:'3 · 案例集',4:'4 · 独立面试'},os)
 yes('path','已核实不能直接使用 MRA，且已向 SPA 确认当前 OSQCA 版本和适用要求',os)
 min('dpi','第一阶段证件照片分辨率',300,'dpi',os,100000,1)
 min('aqf','专业学历 AQF 等值等级',7,'级',os,10,1)
 yes('clinical','专业学历包含受督导临床实践，已核实习或见习证明',os)
 yes('recognition','已核受训地或执业地专业协会认可、注册或适用的替代证明',os)
 yes('practice','已核申请前十五年内合资格执业证明，含岗位、起止、雇主所在国与工时',os)
 min('months','OSQCA · 资格后执业月数',0,'个月',os,960,0.01)
 min('hours','OSQCA · 资格后执业时数',0,'小时',os,500000,0.01)
 min('recent','近五年执业小时（OSQCA 旧版参考或互认要求）',1000,'小时',recentHours,43900,0.01)
 yes('attest','已核服务信、合同或职位说明及法定声明、雇佣系统证明，或适用的自雇职业与时数证明',p=>sac(p)||asha(p)&&p[k+'basis']==='hours')

 choose('language','SPA 专业英语依据',{degree:'指定国家全英文入门专业学历',ielts:'IELTS Academic',oet:'言语病理 OET',pending:'其他待核'},os)
 yes('medium','入门专业资格在指定国家大学全程以英语完成',p=>os(p)&&p[k+'language']==='degree')
 choose('sittings','英语考试方式',{one:'单场',pair:'两场合并',osr:'IELTS One Skill Retake'},tested)
 yes('inPerson','现场考试，已核成绩原件和查验授权；两场时每场均考四科',tested)
 for(const [n,suffix] of [[1,''],[2,'B']]){
  const when=p=>tested(p)&&(n===1||pair(p)),label='第 '+n+' 场 · '
  date('taken'+suffix,label+'考试日',when)
  for(const [method,max,step] of [['ielts',9,0.5],['oet',500,10]]){
   const show=p=>when(p)&&p[k+'language']===method
   for(const [i,t] of ['听力','阅读','写作','口语'].entries())min(method+i+suffix,label+t,0,'分',show,max,step)
   if(method==='ielts')min('overall'+suffix,label+'IELTS 总分',0,'分',show,9,0.5)
  }
 }
 min('combinedBand','SPA 已确认的组合 IELTS 总分',8,'分',p=>pair(p)&&p[k+'language']==='ielts',9,0.5)
 yes('combined','已向 SPA 核实两场组合规则及最终总分认定',p=>tested(p)&&pair(p))
 yes('osr','已核 IELTS 单科重考后的正式四科成绩单',p=>tested(p)&&p[k+'sittings']==='osr')
 for(let n=1;n<=4;n++){
  min('attempt'+n,'第 '+n+' 阶段 · 本次为第几次提交',1,'次',p=>stage(p,n),3,1)
  if(n<4)yes('passed'+n,'已取得第 '+n+' 阶段通过通知',p=>stage(p,n+1))
 }
 const learning=p=>stage(p,2),cases=p=>stage(p,3),interview=p=>stage(p,4)
 yes('ebp','已完成循证实践工作簿的全部活动',learning)
 yes('ethics','已完成职业伦理工作簿的全部活动',learning)
 yes('culture','已备每项文化学习的完成证书',learning)
 min('words','澳洲执业文化学习反思',800,'词',learning,1000,1)
 yes('cover','已核封面和每例摘要页，材料均已去标识，独立完成',cases)
 yes('range','已核跨年龄、个人及社区情境，含沟通与吞咽，反映澳洲执业语境',cases)
 yes('clinicalPlan','每例有评估计划与结果、长短期和单次目标、干预理据、至少一份详细单次计划及单次和长期结果',cases)
 field('matrix','仅填案例索引，每行如 1 | 沟通 | 1,2,3,11。类别选沟通、吞咽或两者。请勿提交患者资料。',{branchOnly:true,multiline:true},cases)
 yes('independent','确认面试全程独立、保密，不接受协助或泄露内容',interview)
 yes('video','已核网络、录音录像同意、摄像头、麦克风、私密环境及身份核验',interview)
 choose('appeal','是否核对申诉期限',{yes:'是',no:'否'},overseas)
 const review=p=>overseas(p)&&p[k+'appeal']==='yes'
 date('refused','收到不成功通知日',review)
 date('appealDate','申诉日或计划日',review)
 yes('grounds','书面申诉依据为程序未遵守、可证偏见或重大新证据，已核费用及收件人',review)
 notes.push('MRA 及 OSQCA 通过后的 CPSP 资格通常为两年，须在期间内开始澳洲执业，延期另核。职业英语与签证英语分开核对。','OSQCA 参考 2026 年 4 月 V3 存档及 1 月申请表，V3 原链接失效。旧版工时指标只供查漏，须向 SPA 核实当前门槛。','案例只核匿名索引和材料完整性。请勿上传临床档案、患者信息、面试题目或答案。临床能力由 SPA 评审。')
}
const sixMonths=d=>{
 if(!valid(d))return ''
 const dt=new Date(d+'T00:00:00Z'),day=dt.getUTCDate()
 dt.setUTCDate(1);dt.setUTCMonth(dt.getUTCMonth()+6)
 const m=dt.getUTCMonth()
 dt.setUTCDate(day)
 if(dt.getUTCMonth()!==m)dt.setUTCDate(0)
 return dt.toISOString().slice(0,10)
}
const linePattern=/^(?:OSQCA\s+)?(?:case|案例)\s*(\d{1,2})\s*[|｜]\s*(communication|swallowing|both|沟通|溝通|吞咽|吞嚥|两者|兩者)\s*[|｜]\s*(?:criteria\s*)?([\d ,，、]+)$/i
export const speechLine=s=>/^(?:OSQCA\s+)?(?:case|案例)/i.test(s)&&linePattern.test(s)
export function caseMatrix(text){
 const rows=[],issues=[],seen=new Set()
 for(const [i,line] of String(text||'').split(/\r?\n/).map(v=>v.trim()).filter(Boolean).entries()){
  const m=linePattern.exec(line.replace(/^(\d)/,'Case $1'))
  if(!m){issues.push('案例索引第 '+(i+1)+' 行格式待核');continue}
  const id=+m[1],label=m[2],codes=m[3].split(/[,，、]/).map(Number)
  if(seen.has(id)||id<1||id>8){issues.push('案例编号重复或越界 · '+id);continue}
  seen.add(id)
  if(new Set(codes).size!==codes.length||codes.some(n=>n<1||n>16))issues.push('案例 '+id+' · 能力编号重复或不在 1–16')
  rows.push({id,codes,communication:!/^(swallowing|吞咽|吞嚥)$/i.test(label),swallowing:!/^(communication|沟通|溝通)$/i.test(label)})
 }
 const map=criteria.map((name,i)=>({code:i+1,domain:i<8?1:i<10?2:3,name,ids:rows.filter(v=>v.codes.includes(i+1)).map(v=>v.id)}))
 const missing=map.filter(v=>!v.ids.length).map(v=>v.code)
 const communication=rows.filter(v=>v.communication).length,swallowing=rows.filter(v=>v.swallowing).length
 if(rows.length<5||rows.length>8)issues.push('第三阶段须有 5–8 个案例')
 if(!communication||!swallowing)issues.push('案例须覆盖沟通和吞咽')
 if(missing.length)issues.push('案例索引尚未对应能力 '+missing.join('、'))
 return {rows,map,issues,communication,swallowing}
}
function examChecks(p,get,issues,details){
 if(get('language')==='degree'&&!approved(p))issues.push('英语学历依据限英国、加拿大、新西兰、美国或爱尔兰共和国')
 if(!tested(p))return
 const method=get('language'),ielts=method==='ielts',minimum=ielts?7.5:400
 const dates=[],scores=[],totals=[]
 for(const suffix of pair(p)?['','B']:['']){
  const date=get('taken'+suffix),application=get('submission')
  if(valid(date)){
   dates.push(date)
   if(valid(application)&&(date>application||shifted(date,2)<application))issues.push('考试日须在初次申请前两年内')
  }
  const bands=[0,1,2,3].map(i=>get(method+i+suffix))
  if(bands.some(v=>v===''||v==null))continue
  if(bands.some(v=>!Number.isInteger(+v/(ielts?0.5:10))))issues.push('英语单项分值间隔不符')
  scores.push(bands.map(Number))
  const total=ielts?get('overall'+suffix):bands.reduce((s,v)=>s+Number(v),0)
  if(total==null||total==='')continue
  if(ielts&&!Number.isInteger(+total*2))issues.push('IELTS 总分须为半分或整分')
  totals.push(+total)
  details.push((suffix?'第二场':'第一场')+' · '+(ielts?'IELTS':'OET')+' 总分 '+total)
 }
 if(pair(p)&&ielts&&get('combinedBand')&&!Number.isInteger(+get('combinedBand')*2))issues.push('组合 IELTS 总分须为半分或整分')
 if(get('sittings')==='osr'&&!ielts)issues.push('单科重考只适用于 IELTS')
 if(pair(p)&&dates.length===2){
  dates.sort()
  if(dates[0]===dates[1])issues.push('两场考试日期相同，请核对独立成绩单')
  if(shifted(dates[0],1)<dates[1])issues.push('两场考试超过十二个月')
  else if(sixMonths(dates[0])<dates[1])issues.push('两场超过六个月，申请表与 V3 指南的十二个月规定不同，须书面确认')
 }
 if(scores.length!==(pair(p)?2:1))return
 const best=[0,1,2,3].map(i=>Math.max(...scores.map(v=>v[i])))
 for(const [i,t] of ['听力','阅读','写作','口语'].entries())if(best[i]<minimum)issues.push(t+' 尚差 '+(minimum-best[i])+'分')
 if(!pair(p)&&totals.length&&totals[0]<(ielts?8:1800))issues.push((ielts?'IELTS':'OET')+' 总分尚差 '+((ielts?8:1800)-totals[0])+'分')
 if(pair(p)){
  details.push('两场分项覆盖 · '+best.join(' / ')+'，不推算合并总分')
  if(!ielts&&best.reduce((a,b)=>a+b,0)<1800)issues.push('两场 OET 单项最高值合计仍不足 1800')
 }
}
export function speechChecks(p,get,issues,details){
 if(!active(p))return
 const date=get('submission'),award=get('award')
 const order=(a,b,msg)=>{if(valid(a)&&valid(b)&&a>b)issues.push(msg)}
 order(award,date,'资格完成日晚于申请日')
 if(au(p)){
  order(get('start'),award,'课程开始日晚于完成日')
  return
 }
 if(mr(p)){
  const log=get('standing'),review=get('review'),end=get('expires')
  if(!approved(p))issues.push('MRA 须在互认签约国家取得入门专业资格')
  if(approved(p)&&get('country')!==get('body'))issues.push('学历国家与所属协会不同，须核实本国协会适用性')
  order(log,date,'良好执业证明签发日晚于申请日')
  order(date,review,'审理日早于申请日')
  if(valid(log)){
   const limit=sixMonths(log)
   details.push('LoGS 六个月节点 · '+limit)
   order(date,limit,'申请日距 LoGS 签发超过六个月')
   order(review,limit,'开始审理时 LoGS 已超过六个月，须更新')
  }
  order(date,end,'申请时 LoGS 已失效')
  order(review,end,'开始审理时 LoGS 已失效')
  if(sac(p)){
   issues.push('2026 年 4 月指南注明暂停受理 SAC 互认。须核实恢复通知，另查 OSQCA，以下只列原互认条件')
   order(get('cert'),date,'SAC 认证日晚于申请日')
   order(award,get('cert'),'SAC 认证早于资格完成日')
  }
  if(asha(p)&&get('basis')==='fellow'){
   const f=get('fellow')
   order(award,f,'Clinical Fellowship 完成早于学位')
   order(f,date,'Clinical Fellowship 尚未完成')
   order(date,shifted(f,5),'Clinical Fellowship 已超过五年，改核近五年执业时数')
  }
  if(body(p,'nz')&&year(p)&&year(p)<1993)issues.push('NZSTA · 1993 年以前毕业不能使用 MRA')
  if(body(p,'nz')&&year(p)===1993)details.push('1993 届 · 指南排除 1993 年前毕业者，边界届别须核实')
  if(needDys(p)){
   details.push('须核吞咽障碍入门能力 · 可核奥克兰大学 SPCHSCI 701')
   if(get('dys')==='level'){
    if(!uk(p))issues.push('RCSLT Level C 不可自动替代其他协会的吞咽能力证明')
    else if(year(p)<2015)issues.push('2015 年以前毕业的 RCSLT 申请人不能只交 Level C')
    else if(year(p)===2015)issues.push('指南未明确 2015 届仅凭 Level C 是否足够，须向 SPA 确认')
   }
  }
  if(get('resubmit')&&!Number.isInteger(+get('resubmit')))issues.push('补交次数须为整数')
 }
 if(os(p)){
  examChecks(p,get,issues,details)
  if(get('hours')!==''&&get('hours')!=null&&get('months')!==''&&get('months')!=null){
   if(+get('hours')<1000&&+get('months')<12)issues.push('尚未达到互认指南提及的 1000 小时或约 12 个月经验参考值，请核当前要求')
   else if(+get('hours')<1000||+get('months')<12)details.push('只满足一项旧版经验参考值，须核实际执业记录')
   if(+get('hours')===0)issues.push('累计工作时数与执业期间待核')
  }
  if(+get('months')>60&&+get('recent')>+get('hours'))issues.push('近五年时数超过累计时数')
  if(valid(date))details.push('本轮 OSQCA 申请两周年 · '+shifted(date,2))
  for(const key of ['aqf','dpi',...Array.from({length:4},(_,i)=>i+1).filter(i=>stage(p,i)).map(i=>'attempt'+i),...(stage(p,2)?['words']:[])])if(get(key)&&!Number.isInteger(+get(key)))issues.push('级别、次数、字数及分辨率须为整数 · '+key)
  if(stage(p,3)){
   const matrix=caseMatrix(get('matrix'))
   issues.push(...matrix.issues)
   details.push('案例 '+matrix.rows.length+' · 沟通 '+matrix.communication+' · 吞咽 '+matrix.swallowing+' · 指南建议各至少两例')
   for(const v of matrix.map)details.push('能力 '+v.code+' · '+v.name+' · 案例 '+(v.ids.join('、')||'待核'))
  }
 }
 if(get('appeal')==='yes'){
  order(date,get('refused'),'不成功通知早于申请')
  order(get('refused'),get('appealDate'),'申诉早于通知')
  if(valid(get('refused'))){
   const due=iso(dayIndex(get('refused'))+28)
   details.push('申诉 28 日节点 · '+due)
   order(get('appealDate'),due,'申诉已超过 28 天')
  }
 }
}
const areas=[
 ['语言与读写',/\b(?:language (?:development|disorders?|acquisition|intervention|assessment)|literacy|aphasia|linguistics)\b|失[语語]|[语語]言(?:障[碍礙]|[发發]展)/i],
 ['语音与构音',/articulation|phonolog|phonetic|speech sound|motor speech|dysarthria|apraxia|[语語]音|[构構]音/i],
 ['听力',/hearing|audiolog|aural rehabilitation|[听聽]力/i],
 ['嗓音',/voice (?:therapy|disorder|assessment)|dysphonia|嗓音/i],
 ['流畅度',/fluency|stutter|stammer|口吃|流[畅暢]度/i],
 ['认知沟通',/cognitive.communication|cognition|[认認]知[沟溝]通/i],
 ['辅助与替代沟通',/augmentative|alternative communication|\bAAC\b|替代[沟溝]通/i],
 ['吞咽与进食',/dysphagia|swallowing|mealtime|feeding difficulties|吞[咽嚥]|进食困難|進食困難/i],
 ['评估与诊断',/speech (?:pathology )?assessment|assessment (?:of|and)|diagnos(?!tic (?:radiography|imaging|radiology))|[诊診][断斷]|[评評]估/i],
 ['干预与成效',/intervention|rehabilitation|therapy (?:outcomes|plan)|干[预預]|[复復]健/i],
 ['专业与循证',/evidence.based|professional ethics|cultural safety|循[证證]|[伦倫]理/i],
 ['临床实践',/clinical (?:practice|placement|practicum|rotation)|supervised clinic|[临臨]床[实實][习習]/i]
]
const hits=t=>areas.flatMap(([name,re])=>re.test(t)?[name]:[])
const speech=/\bspeech(?:[- ]language| and language)? (?:patholog(?:y|ist)|therap(?:y|ist))\b|\bSLP\b|言[语語](?:病理|治[疗療])|[语語]言治[疗療]/i
const support=/\b(?:audiologist|teacher|linguist|(?:therapy|pathology|therapist|health|SLP) assistant|teacher.s aide)\b|助理|[听聽]力[师師]/i
const student=/student (?:speech|slp)|clinical (?:placement|practicum)|[实實][习習]/i
function claim(text){
 const found=[...String(text||'').matchAll(/(?:total (?:practice |professional |clinical )?hours|(?:总|總)(?:执业|執業)?(?:小时|小時|工时|工時))\s*[:：]?\s*(\d+(?:,\d{3})*(?:\.\d+)?)(?![\d.,])|(\d+(?:,\d{3})*(?:\.\d+)?)\s+(?:total )?(?:practice|professional|clinical) hours\b/gi)].map(m=>+(m[1]||m[2]).replaceAll(',',''))
 return found.length===1?String(found[0]):''
}
export function speechJob(j,c,reasons){
 const why=[...reasons],body=j.body||'',a=dayIndex(j.startDay),b=j.current?Math.min(c.last,dayIndex(c.date)-1):dayIndex(j.endDay)
 const d=dayIndex(c.date),q=dayIndex(c.award),from=Math.max(a,q+1),to=Math.min(b,c.last,d-1)
 const role=j.spRole,volunteer=role==='volunteer'
 if([a,b,d,q].some(v=>v===null)||from>to)why.push('须核资格后工作起止日与申请日')
 if(/\b(?:never worked|no experience|aspiring|desired position|not a)\b|未从事|并非|未從事|並非/i.test(body))why.push('存在否定或意向表述，请拆分已任职记录')
 if(j.relevant!=='yes'||j.spProof!=='yes')why.push('须确认专业职责、日期、工时和证明文件')
 if(!['employee','self','volunteer'].includes(role))why.push('须确认执业形式')
 if(volunteer&&j.spArrangement!=='yes')why.push('须有正式志愿服务安排')
 if(!!role&&!volunteer&&j.paid!=='yes')why.push('带薪执业证明待核')
 if(volunteer&&j.paid==='yes')why.push('正式志愿服务与带薪记录冲突')
 if((support.test(body)||student.test(body))&&j.spSeparate!=='yes')why.push('须拆分学生、助理或相邻职业期间')
 if(role==='employee'&&!['service','contract','system'].includes(j.spEmployer))why.push('缺合资格雇佣文件')
 if(role==='self'&&!['declaration','accountant'].includes(j.spSelf))why.push('缺自雇职业及时数证明')
 if(role==='self'&&c.os&&j.spSelf!=='declaration')why.push('OSQCA 自雇须声明及辅助证据')
 const raw=j.spActual??claim(body),hours=Number(raw),hourIssues=[]
 if(!(hours>0&&hours<=24*(b-a+1)))hourIssues.push('总时数为空、冲突或超过日历跨度')
 if(a!==from||b!==to||j.current&&j.spCut!=='yes')hourIssues.push('期间跨资格或截止边界，须拆分并核实实际时数')
 const points=!why.length&&!volunteer&&j.proof==='yes'&&+j.hours>=20&&+j.hours<=168&&['au','off'].includes(j.region)
 return {why,hourIssues,hours:Number.isFinite(hours)?hours:0,from:why.length?null:from,to:why.length?null:to,role,volunteer,points,region:j.region,canada:j.spCanada==='yes',start:j.startDay,end:j.current?iso(b):j.endDay,title:speech.test(body),hits:hits(body),distinct:j.spDistinct==='yes'}
}

export function speechTimeline(p,work,education,parsed,monthLabel){
 const inputs={},issues=[],date=p[k+'submission'],award=p[k+'award']
 const study=parsed.study.join('\n')
 if(valid(parsed.exact)&&speech.test(study)&&education.summaries.length===1){
  inputs[k+'award']=parsed.exact
  if(valid(award)&&award!==parsed.exact)issues.push('专业资格完成日与成绩单不同')
 }
 const courses=education.rows.map(r=>({
  program:r.program,code:r.code,title:r.title,credit:r.credit,grade:r.grade,status:r.status,outline:r.usedOutline,
  hits:hits(r.title+' '+(r.usedOutline?r.outline.content:'')),
  include:r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)
 }))
 const sum=list=>list.reduce((n,r)=>n+Number(r.credit),0)
 const subjects=education.summaries.flatMap(s=>{
  const list=courses.filter(r=>String(r.program)===String(s.program)&&r.include)
  return areas.map(([name])=>{
   const found=list.filter(r=>r.hits.includes(name))
   return {program:s.program,name,codes:found.map(v=>v.code||v.title),credits:sum(found),total:sum(list)}
  })
 })
 const lines=[String(p.other||'').replaceAll(' · ','\n'),study,p.duties||''].join('\n').split(/\r?\n/).map(s=>s.trim()).filter(speechLine).join('\n')
 const matrix=caseMatrix(p[k+'matrix']||lines)
 if(stage(p,3)&&lines&&!caseMatrix(lines).issues.length)inputs[k+'matrix']=lines
 if(os(p)&&p.english){
  const tests=p.english.split(/\s+·\s+(?=IELTS Academic|Academic IELTS|OET|PTE Academic|TOEFL iBT Australia)/i).map(v=>readExam([v]))
  const method=tests[0]?.method
  if(tests.length<=2&&['ielts','oet'].includes(method)&&tests.every(t=>t?.method===method&&valid(t.date)&&Object.keys(t.scores||{}).length===4)&&(!p[k+'language']||p[k+'language']===method)){
   inputs[k+'language']=method
   for(const [n,t] of tests.entries()){
    const suffix=n?'B':''
    inputs[k+'taken'+suffix]=t.date
    if(method==='ielts'&&t.overall)inputs[k+'overall'+suffix]=t.overall
    for(const [i,v] of Object.entries(t.scores))inputs[k+method+i+suffix]=v
   }
  }
 }
 const rows=work.entries.map((j,i)=>({id:i+1,...j.speech}))
 const usable=rows.filter(r=>!r.why.length)
 const five=valid(date)?dayIndex(shifted(date,-5)):null,fifteen=valid(date)?dayIndex(shifted(date,-15)):null
 const timeline=[],monthsByDate=new Map()
 let hours=0,recent=0,caHours=0,paidHours=0,volunteerHours=0,days=0,within15=false
 for(const r of usable){
  const overlap=usable.filter(v=>v!==r&&r.from<=v.to&&v.from<=r.to)
  if(overlap.some(v=>!r.distinct||!v.distinct||r.region!==v.region||v.from===r.from&&v.to===r.to&&v.hours===r.hours&&v.role===r.role))r.hourIssues.push('重叠期间须排重，核实独立工时与工作地区')
  if(overlap.length){
   const group=[...overlap,r]
   if(group.reduce((n,v)=>n+v.hours,0)>24*(Math.max(...group.map(v=>v.to))-Math.min(...group.map(v=>v.from))+1))r.hourIssues.push('重叠时数超过日历跨度')
  }
  if(sac(p)&&r.canada&&r.region!=='off')r.hourIssues.push('加拿大地点与海外地区不符')
  if(r.hourIssues.length){issues.push('经历 '+r.id+' · '+r.hourIssues.join('、'));continue}
  if(r.volunteer)volunteerHours+=r.hours
  else paidHours+=r.hours
  if(r.volunteer&&mr(p))continue
  hours+=r.hours
  if(r.canada&&!r.volunteer)caHours+=r.hours
  if(r.from>=five)recent+=r.hours
  else if(r.to>=five&&(os(p)||recentHours(p)))issues.push('经历 '+r.id+' · 请在 '+iso(five)+' 拆分近五年实际工时')
  if(r.from>=fifteen)within15=true
 }
 const bounds=new Set()
 for(const r of usable){
  bounds.add(r.from);bounds.add(r.to+1)
  const first=new Date(r.from*86400000)
  for(let n=first.getUTCFullYear()*12+first.getUTCMonth()+1;n<=9999*12+11&&dayIndex(monthLabel(n)+'-01')<=r.to;n++)bounds.add(dayIndex(monthLabel(n)+'-01'))
 }
 const sorted=[...bounds].sort((a,b)=>a-b)
 for(let i=1;i<sorted.length;i++){
  const from=sorted[i-1],to=sorted[i]-1,span=to-from+1
  const matches=usable.filter(v=>v.from<=from&&v.to>=to)
  if(!matches.length)continue
  const eligible=matches.filter(r=>!(mr(p)&&r.volunteer))
  const ca=eligible.some(r=>r.canada&&!r.volunteer&&r.region==='off')&&eligible.every(r=>r.region==='off')
  const month=iso(from).slice(0,7)
  const m=monthsByDate.get(month)||{days:0,ca:0,total:new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).getUTCDate()}
  if(eligible.length){days+=span;m.days+=span}
  if(ca)m.ca+=span
  monthsByDate.set(month,m)
  timeline.push({from:iso(from),to:iso(to),ids:matches.map(v=>v.id),days:span,included:!!eligible.length,ca})
 }
 const full=key=>[...monthsByDate.values()].filter(m=>m[key]===m.total).length
 const months=full('days'),caMonths=full('ca')
 const round=n=>Math.round(n*100)/100
 if(rows.length&&!usable.length&&overseas(p)&&(os(p)||recentHours(p)))issues.push('已上传经历尚未核实，不能验证手填执业时数')
 if(usable.length&&overseas(p)){
  const totals=os(p)?{months,hours}:sac(p)?{caHours,caMonths}:{}
  if(recentHours(p)||os(p)&&months>60)totals.recent=recent
  for(const [name,value] of Object.entries(totals)){
   inputs[k+name]=String(round(value))
   if(p[k+name]!=null&&p[k+name]!==''&&+p[k+name]!==round(value))issues.push('执业合计与逐段核对不同 · '+name+' '+round(value))
  }
  if(os(p)&&!within15)issues.push('须拆分或提供近十五年执业证明')
 }
 return {rows,timeline,courses,subjects,matrix,inputs,issues,days,months,hours:round(hours),paidHours:round(paidHours),volunteerHours:round(volunteerHours),recent:round(recent),caMonths,caHours:round(caHours)}
}

export function speechControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','SPA · 言语病理执业')
 const add=(key,label,type={'':'待核',yes:'已核实',no:'否'})=>control(d,label,type,o[key],v=>change(o,key,v))
 const role=add('spRole','执业形式',{'':'待核',employee:'受雇',self:'自雇',volunteer:'正式志愿服务'})
 const employer=add('spEmployer','雇佣文件',{'':'待核',service:'服务证明信',contract:'合同或职位说明及法定声明',system:'雇佣系统证明'})
 const self=add('spSelf','自雇证明',{'':'待核',declaration:'法定声明及辅助证据',accountant:'会计师证明'})
 const formal=add('spArrangement','已核正式志愿服务安排')
 const separate=add('spSeparate','已排除实习、助理及相邻职业期间')
 const canada=add('spCanada','加拿大互认 · 此段在加拿大执业')
 const distinct=add('spDistinct','重叠任职 · 工时独立且没有重复')
 const cut=add('spCut','在职 · 工时仅截至申请前一日或已结算月末较早者')
 const actual=control(d,'证明所列本段实际总小时','number',o.spActual??claim(j.body),v=>change(o,'spActual',v))
 const proof=add('spProof','已核实本段言语病理专业职责、起止日、工时及证明')
 function show(){
  for(const [el,on] of [[employer,role.value==='employee'],[self,role.value==='self'],[formal,role.value==='volunteer'],[cut,ongoing?.checked||j.current],[separate,support.test(periods.body.value)||student.test(periods.body.value)]])el.parentElement.style.display=on?'':'none'
 }
 show()
 for(const field of [role,employer,self,formal,separate,canada,distinct,cut,actual,...Object.values(periods),ongoing].filter(Boolean)){
  field.addEventListener(['number','textarea'].includes(field.type)?'input':'change',()=>{
   if(field===periods.body){actual.value=claim(field.value);change(o,'spActual',actual.value)}
   show();proof.value='';change(o,'spProof','')
  })
 }
}
export function speechView(parent,r,{make,section}){
 const box=section(parent,'言语病理 · 课程与执业证据',true)
 const study=section(box,'课程与大纲线索',true)
 for(const v of r.subjects)make(study,'p','第 '+v.program+' 组 · '+v.name+' · '+(v.codes.join('、')||'待核')+' · '+v.credits+' / '+v.total+' 学分')
 make(study,'small','同一门课可覆盖多个领域，学分不可跨类累加。领域只用于定位证据。')
 make(box,'p','执业 '+r.days+' 天 · '+r.months+' 完整月 · '+r.hours+' 小时 · 近五年 '+r.recent+' 小时')
 make(box,'small','带薪 '+r.paidHours+' 小时 · 正式志愿 '+r.volunteerHours+' 小时（不计签证带薪经验，互认另核） · 加拿大 '+r.caMonths+' 月 / '+r.caHours+' 小时')
 for(const v of r.rows)make(box,'p','经历 '+v.id+' · '+(v.title?'职称命中':'职称待核')+' · '+(v.hits.join('、')||'职责待核')+' · '+([...v.why,...v.hourIssues].join('、')||v.hours+' 小时'))
 const periods=section(box,'逐段去重记录')
 for(const v of r.timeline)make(periods,'p',v.from+' – '+v.to+' · 经历 '+v.ids.join('、')+' · '+(v.included?v.days+' 天':'另核'))
 if(r.matrix.rows.length){
  const cases=section(box,'OSQCA · 匿名案例索引')
  for(const v of r.matrix.map)make(cases,'p',v.code+' · '+v.name+' · '+(v.ids.join('、')||'待核'))
  for(const msg of r.matrix.issues)make(cases,'p',msg)
 }
}
