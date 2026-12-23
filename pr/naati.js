import {dayIndex} from './acs-days.js'
export const sources=[
 "https://www.naati.com.au/migration-assessments/",
 "https://www.naati.com.au/wp-content/uploads/2023/08/Application-Assessment-of-Educational-Qualifications-Skilled-Employment.pdf",
 "https://www.naati.com.au/certification/prerequisites-training/",
 "https://www.naati.com.au/certification/recertification/",
 "https://www.naati.com.au/certification/ct/",
 "https://www.naati.com.au/certification/cpi/",
 "https://www.naati.com.au/certification/cpi-auslan/",
 "https://www.naati.com.au/certification/cpdi/",
 "https://www.naati.com.au/certification/ci/",
 "https://www.naati.com.au/certification/ci-auslan/",
 "https://www.naati.com.au/certification/cshi/",
 "https://www.naati.com.au/certification/cshi-auslan/",
 "https://www.naati.com.au/certification/csli/",
 "https://www.naati.com.au/certification/csli-auslan/",
 "https://www.naati.com.au/certification/cci/",
 "https://www.naati.com.au/certification/cci-auslan/",
 "https://www.naati.com.au/certification/",
 "https://www.naati.com.au/certification/prerequisites-training/language-proficiency/",
 "https://www.naati.com.au/wp-content/uploads/2023/08/English-proficiency-test-scores-for-each-credential-type-2.pdf"
]
const credentials={ct:'CT 笔译',cpi:'CPI 初阶口译',aus:'CPI 澳洲手语',deaf:'CPDI 聋人口译',ci:'CI 口译',cia:'CI 澳洲手语',health:'CSHI 医疗',healthA:'CSHI 医疗手语',law:'CSLI 法律',lawA:'CSLI 法律手语',conf:'CCI 会议',confA:'CCI 会议手语'}
export const naatiSources=Object.fromEntries(sources.map((v,i)=>[v,'NAATI · '+['移民评估','学历与就业表','报考前提','续证与活动目录',...Object.values(credentials),'认证体系','语言证明','分项成绩'][i]]))
const translator=x=>x.codes['2013']==='272413'
const type=k=>({ct:'ct',cpi:'cpi',aus:'cpi',deaf:'cpi',ci:'ci',cia:'ci',health:'special',healthA:'special',law:'special',lawA:'special',conf:'conf',confA:'conf'})[k]
const paths={
 ct:['认可笔译课程','非认可或超过三年的认可笔译课程','另一语对 CAT、CT 或 RPT','笔译理论单元或获准培训'],
 cpi:['认可口译课程','非认可或超过三年的认可口译课程','另一语对 RPI、CPI、CI、专科或会议口译','口译理论单元或获准培训'],
 ci:['认可口译课程','非认可或超过三年的认可口译课程','另一语对 CI、专科或会议口译','同语对 CPI 加工作与进修'],
 special:['认可口译课程含对应专科','非认可口译课程含对应专科','另一语对同类专科认证','专科工作与进修','专科工作与对应医疗或法律学历'],
 conf:['认可会议口译硕士','非认可会议口译硕士','另一方向或语对 CCI','现行 AIIC 会籍','同语对 CI 加会议工作与进修']
}
const valid=d=>dayIndex(d)!==null
function anniversary(d,y){
 const at=String(+d.slice(0,4)+y)+d.slice(4)
 return valid(at)?at:at.slice(0,8)+'28'
}
const tests={ielts:'IELTS General',toefl:'TOEFL iBT（30 分制）',islpr:'ISLPR',pte:'PTE Academic'}
const thresholds={
 ct:[[0,0,6,6],[0,0,18,17],[0,0,3,3],[0,0,76,76]],
 cpi:[[6,6],[18,18],[3,3],[51,59]],
 ci:[[7,7,7,6],[22,25,24,21],[4,4,4,3],[76,76,76,59]],
 conf:[[7.5,7.5,7,6],[24,27,24,21],[null,4,4,3],[76,76,76,59]]
}
export function naatiFields(x,{choose,field,yes,is,min,notes,links}){
 const ct=translator(x)
 sources.forEach((v,i)=>{if((i<4||i>=16||ct===(i===4))&&!links.includes(v))links.push(v)})
 notes.push('须通过对应职业认证考试。CCL 或 Recognised Practising 不能单独作为技能评估。通常三年有效，以最新信件为准。就业、海外学历意见及续证单独核对。')
 const date=(k,t,w)=>field(k,t,{date:true},w)
 choose('cert','所持资质',{cert:'通过考试取得 NAATI Certification',plan:'尚未认证，先核报考条件',pending:'仅 Recognised Practising、CCL 或未获认证'})
 const has=is('cert','cert'),plan=is('cert','plan'),cert=p=>p.gate_NAATI_level,kind=p=>type(cert(p)),group=(...ks)=>p=>ks.includes(kind(p))
 choose('level','目标或已获认证',Object.fromEntries(Object.entries(credentials).filter(([k])=>ct===(k==='ct'))))
 date('submission','NAATI 评估或报考日期')
 yes('languagePair','已核实对应语言组合、方向及可考类别')
 date('start','本期认证生效日',has)
 date('end','最新认证信到期日',has)
 yes('letter','已核实对应职业考试合格信及当前认证状态',has)
 if(!ct){
  yes('dual','同语对 CPI 与 CI 均已通过',p=>has(p)&&kind(p)==='ci')
  yes('domain','对应专科知识和口译测试均已通过',p=>has(p)&&kind(p)==='special')
 }
 for(const [k,names] of Object.entries(paths))if(ct===(k==='ct'))choose('path'+k,'报考依据 · '+k.toUpperCase(),Object.fromEntries(names.map((t,i)=>[String(i+1),i+1+' · '+t])),p=>plan(p)&&kind(p)===k)
 const route=(ks,...ids)=>p=>plan(p)&&ks.split(' ').includes(kind(p))&&ids.includes(+p['gate_NAATI_path'+kind(p)])
 const degree=route('ct cpi ci special conf',1,2),basic=route('ct cpi',4),non=route('ct cpi ci conf',2)
 date('award','毕业或具备毕业资格日',degree)
 yes('study','已核实对应专业、认可情况、适用专科单元及完成证据',degree)
 for(const [k,n] of Object.entries({ct:6,cpi:5,ci:6,special:7,conf:9}))if(ct===(k==='ct'))min('aqf'+k,'对应学历 AQF 等级或等同等级 · '+k.toUpperCase(),n,'级',p=>degree(p)&&kind(p)===k,10)
 yes('other','已核实所选其他语对或方向的适用凭证',route('ct cpi ci special conf',3))
 yes('training','已核实理论单元或 NAATI 接受的替代培训（40 小时课程为例，非统一门槛）',basic)
 if(!ct){
  yes('same','已核实同语对前置 CI（CI 升级路径为 CPI）',p=>route('special',1,2,4,5)(p)||route('ci',4)(p)||route('conf',5)(p))
  yes('advanced','已完成进阶实践相关进修',p=>route('ci',4)(p)||route('conf',5)(p))
  min('work','同语对口译经验证明',24,'个月',p=>route('ci',4)(p)||route('special',1)(p),1000)
  min('special','同语对持续、现行、定期专科口译',48,'个月',route('special',2,5),1000)
  min('senior','同语对持续、现行、定期专科口译',72,'个月',route('special',4),1000)
  min('pdHours','四年内对应专科进修',50,'小时',route('special',4),35064,0.5)
  min('domainAQF','对应医疗或法律学历 AQF 或等同等级',7,'级',route('special',5),10)
  yes('aiic','当前 AIIC 会籍已核实',route('conf',4))
  for(const [k,t,n] of [['months','同语对会议口译月数',36],['days','会议口译天数',50],['booth','其中同传厢天数',35]])min(k,t,n,k==='months'?'个月':'天',route('conf',5),k==='months'?1000:30000)
  notes.push('会议口译学历路径建议两年经验，不作硬性门槛。报考经验与移民加分工作的口径不同。')
 }
 const language=p=>non(p)||basic(p)
 yes('ethics','已满足职业伦理要求或通过指定测试',p=>language(p)||route('conf',4)(p))
 yes('culture','已满足跨文化能力或通过指定测试',language)
 choose('lang','语言证明',{degree:'英语授课学位，学校网站可核入学英语标准',native:'英语为官方语言国家的英语授课小学至高中或高中至高等教育，含就读年限',course:'三年内获认可且确认满足语言要求的课程',...tests,other:'其他考试或量表，另核 NAATI 确认'},p=>language(p)&&cert(p)!=='deaf')
 if(!ct)choose('auslan','Auslan 证明',{study:'手语或双语小学至高中，或双语高中至高等教育，含年限',letter:'州聋人协会确认社区成员及手语流利程度'},p=>language(p)&&cert(p)==='deaf')
 const uses=k=>p=>language(p)&&cert(p)!=='deaf'&&is('lang',k)(p)
 date('course','获认可语言课程完成日',uses('course'))
 yes('equiv','有适用于该认证的正式语言成绩等效确认',uses('other'))
 for(const [k,t] of Object.entries(tests))for(const [i,l] of ['听','说','读','写'].entries()){
  if(ct&&i<2)continue
  const j=Object.keys(tests).indexOf(k)
  const groups=Object.keys(thresholds).filter(z=>ct===(z==='ct')&&thresholds[z][j][i])
  for(const n of new Set(groups.map(z=>thresholds[z][j][i]))){
   const keys=groups.filter(z=>thresholds[z][j][i]===n)
   min(k+i+'Min'+String(n).replace('.','_'),t+' · '+l+'（至少 '+n+'）',+n,'分',p=>uses(k)(p)&&keys.includes(kind(p)),[9,30,5,90][j],[0.5,1,0.5,1][j])
  }
 }
 choose('edu','海外翻译学历意见',{yes:'申请',no:'不申请'},has)
 const edu=p=>has(p)&&is('edu','yes')(p)
 yes('overseas','海外口笔译学历及英文证书和成绩单齐全',edu)
 choose('compare','待比对澳洲层级',{doc:'博士',degree:'学士',diploma:'文凭或技工资格',pending:'其他层级，另向 NAATI 确认'},edu)
 choose('claim','是否另核技能就业加分',{yes:'是',no:'否'},has)
 const jobs=p=>has(p)&&is('claim','yes')(p)
 min('hours','近十年申报的连续有偿工作最低周工时（仅加分）',20,'小时',jobs,168,0.01)
 yes('proof','每段有薪、专业层级、连续、每周达标，已核实付款和逐岗证明',jobs)
 yes('declare','已备学历或就业评估表、适用证据与声明',p=>jobs(p)||edu(p))
 choose('renew','独立核对续证（2026-06-02 起）',{no:'暂不核对',yes:'计算本期专业进修'},has)
 const renew=p=>has(p)&&is('renew','yes')(p)
 field('renewDate','拟递交续证日期',{date:true,branchOnly:true},renew)
 field('log','每行填 日期 | 活动代码 | 数量 | 唯一编号 | 已核。例如 2026-08-10 | A1 | 2 | 01 | 已核。勿填客户资料或译文。',{multiline:true,branchOnly:true},renew)
}

export function naatiChecks(x,p,get,issues,details){
 const k=type(get('level')),path=get('path'+k),d=get('submission'),a=get('award'),from=get('start'),to=get('end')
 if(get('cert')==='plan'){
  if(k==='ci')details.push('授予 CI 前须通过同语对 CPI 和 CI')
  if(k==='special')details.push('先通过对应医疗或法律知识测试，再参加专科口译测试')
  issues.push('报考预核，仍须取得对应考试认证')
  if(valid(a)&&valid(d)&&['1','2'].includes(path)){
   if(a>d)issues.push('尚未完成报考学历')
   if(path==='1'&&anniversary(a,k==='special'?6:3)<d)issues.push('认可课程超过本路径有效期，请核其他路径')
  }
  if(path==='5'&&k==='conf'&&+get('booth')>+get('days'))issues.push('同传厢天数超过会议总天数')
  if(k!=='special'&&(path==='2'||path==='4'&&['ct','cpi'].includes(k))&&get('level')!=='deaf'){
   const lang=get('lang'),index=Object.keys(tests).indexOf(lang)
   if(lang==='course'&&valid(d)&&valid(get('course'))&&(get('course')>d||anniversary(get('course'),3)<d))issues.push('语言课程不在报考前三年内')
   const limits=thresholds[k]?.[index]
   if(limits)limits.forEach(n=>{
    if(n===null)issues.push('CCI 的 ISLPR 听力栏列 C1，须核实量表')

   })
  }
 }
 if(get('cert')==='cert'&&valid(from)&&valid(to)){
  if(from>=to)issues.push('认证期间顺序错误')
  if(valid(d)&&(d<from||d>to))issues.push('评估日不在有效认证期内')
  if(get('timing')==='yes'&&valid(get('inviteDate'))&&(get('inviteDate')<from||get('inviteDate')>to))issues.push('邀请日不在本期认证内，另核当时证书')
  if(get('renew')==='yes'){
   const r=development(get('log'),from,to,get('renewDate'),translator(x))
   details.push('续证独立预核 · '+r.total+' / 120 分 · '+r.notes.join(' · '))
  }
 }
}
// label, unit, minimum, rate per unit or fixed award, entry cap, period cap, year cap
export const activities={
 A1:['伦理培训','小时',0,5],A2:['讲授伦理','小时',1,0,10,0,20],A3:['伦理研讨或自学，需书证','小时',1,0,10],A4:['高等院校伦理教学','学期',1,0,30],A5:['其他伦理，附说明','小时',0,5,10],
 B1:['相关高教单元（超过20小时）或新考试认证','小时或 cert',0,0,30],B2:['专业培训','小时',1,5,20],B3:['辅助实践培训','小时',1,3,20],B4:['行业会议','整天',1,20,40],B5:['正式接受辅导','小时',6,0,20,20],B6:['技能自学研讨','小时',1,5,10],B7:['其他技能，附说明','小时',1,5,10],B8:['行业科技培训','小时',1,5],B9:['NAATI 技术课程','次',1,0,20],B10:['平台认证','次',1,0,10,20],B11:['机器翻译或 AI 培训','小时',0,5],B12:['NAATI 残障意识课程','次',1,0,20,20],B13:['原住民或毛利文化活动','小时',0,5,0,10],B14:['澳新社会群体培训','小时',0,5,0,10],
 C1:['AUSIT、ASLITA 或 NZSTI 活跃会员','年',1,0,20,0,20],C2:['上述协会委员','年',1,0,10,0,10],C3:['其他行业协会活跃会员','年',1,0,10,0,10],C4:['行业说明会或计分调查','小时',1,0,10,20],C5:['行业交流，需可验证记录','次',1,0,5,10],C6:['其他行业参与，附说明','次',1,0,10],C7:['高等院校口笔译教学','学期',1,20],C8:['NAATI 考官','年',1,0,20,0,20],C9:['考官培训','小时',0,5],C10:['演讲或行业发表','分钟或字数加 w',0,0,10],C11:['正式担任导师','小时',6,0,20],C12:['资源共享或研究','次',1,0,10,20],
 D1:['高教或语言学校相关培训，超过20小时','小时',0,0,30],D2:['本期工作合计，笔译字数或口译小时','字或小时',0,0],D3:['目标语言地区停留，短期合并','周',1,0,20,20],D4:['经常接触认证语言内容','次',1,0,10,20],D5:['认证语言社区活动','场',2,0,10,0,10],D6:['文化体育或媒体参与','次',1,0,10,0,10],D7:['语言教学','学段填 term 或学期数',0,0,20],D8:['分享认证语言学习材料','次',1,0,10,0,10],D9:['其他语言维护，附说明','次',1,0,10]
}
export function development(log,start,end,date,ct){
 const notes=[],rows=[],sums={A:0,B:0,C:0,D:0},caps=new Map()
 const window=valid(start)&&valid(end)&&start<end&&valid(date)
 if(!window)notes.push('待核认证期与续证日期')
 else{
  if(date<'2026-06-02')notes.push('该日期须查旧制')
  if(date<anniversary(end,-1))notes.push('尚未到期前一年')
  if(date>=anniversary(end,1))notes.push('已达过期一年，另核重新认证')
  else if(date>end)notes.push('已过期，续证窗口不等于有效认证')
 }
 const ids=new Map()
 for(const [i,line] of String(log||'').split(/\r?\n/).entries()){
  if(!line.trim())continue
  const [when,raw='',qty='',id='',proof,...extra]=line.normalize('NFKC').split('|').map(v=>v.trim())
  const key=raw.toUpperCase().replace(/^([ABCD])\./,'$1')
  const code=id.toUpperCase()
  ids.set(code,1+(ids.get(code)||0))
  rows.push({line:i+1,when,key,qty,code,checked:!extra.length&&['已核','yes'].includes(proof),points:0})
 }
 const work=rows.filter(v=>v.key==='D2').length
 const stays=rows.filter(v=>v.key==='D3').length
 for(const r of rows){
  const {key,qty,when,code}=r,def=Object.hasOwn(activities,key)?activities[key]:null
  delete r.code
  const reject=s=>{r.reason=s}
  if(!def||!code||ids.get(code)!==1||!r.checked){reject('代码、唯一编号或证明待核');continue}
  if(!window||!valid(when)||when<start||when>end||when>date||date<'2026-06-02'){reject('日期不适用或待核');continue}
  const [,unit,min,rate,entry,period,year]=def
  const words=key==='C10'&&qty.endsWith('w'),special=key==='D7'&&qty==='term'||key==='B1'&&qty==='cert'
  const raw=words?qty.slice(0,-1):qty,n=special?1:Number(raw)
  if(!special&&!/^\d{1,8}(\.\d{1,2})?$/.test(raw)||!(n>0&&n>=min)||['次','年'].includes(unit)&&n!==1||['整天','学期','场','学段填 term 或学期数'].includes(unit)&&!Number.isInteger(n)||key==='D2'&&ct&&!Number.isInteger(n)||words&&!Number.isInteger(n)){
   reject('核对数量及单位');continue
  }
  if((key==='D1'||key==='B1'&&!special)&&n<=20||key==='C10'&&n<(words?1000:30)){reject('未达到活动门槛');continue}
  let points=rate?Math.min(rate*n,entry||Infinity):entry
  if(key==='D2'){
   if(work!==1){reject('工作量须合并一行');continue}
   const limits=ct?[50000,70000,150000,250000]:[100,250,350,450]
   if(ct&&limits.includes(n)||!ct&&(n===450||!Number.isInteger(n))){reject('工作量分界需向 NAATI 核对');continue}
   points=5+5*limits.filter(v=>n>v).length
  }
  if(key==='D3'){
   if(stays!==1){reject('停留时间须合并一行');continue}
   if(n===4){reject('四周分界待核');continue}
   points=n>4?20:10
  }
  if(key==='D7'&&special)points=10
  const diff=+when.slice(0,4)-start.slice(0,4)
  const index=diff-Number(when<anniversary(start,diff))
  const bucket=year?key+'-'+index:key
  const used=caps.get(bucket)||0
  r.points=Math.max(0,Math.min(points,(period||year||Infinity)-used))
  if(r.points<points)r.reason='已套用上限'
  caps.set(bucket,used+r.points)
  sums[key[0]]+=r.points
 }
 const total=Object.values(sums).reduce((a,b)=>a+b,0)
 for(const [k,n] of Object.entries({A:10,B:30,C:20,D:30}))if(sums[k]<n)notes.push(k+' 类缺 '+(n-sums[k]).toFixed(2))
 if(total<120)notes.push('总分缺 '+(120-total).toFixed(2))
 if(rows.some(v=>v.reason&&v.reason!=='已套用上限'))notes.push('部分记录未计入')
 notes.push('按认证周年暂估年上限，须核 myNAATI 记录、年度口径及提交缴费')
 return {total:+total.toFixed(2),sums,notes,rows}
}

const roles={ct:'专业笔译',ci:'专业口译',other:'其他或未达专业层级'}
const topics={
 ct:{笔译:/\btranslat(?:ion|or|ing|ed|e)s?\b|笔译|筆譯/i,译文审校:/proofread|translation revision|[译譯]文[審审]校/i,翻译工具:/\b(?:trados|memoq|CAT tools)\b/i},
 ci:{口译:/\binterpret(?:ation|er|ing|ed)s?\b|口[译譯]/i,交替传译:/consecutive|交替[传傳][译譯]/i,同声传译:/simultaneous|同[声聲][传傳][译譯]/i,手语:/Auslan|sign language|手[语語]/i,视译:/sight translation|[视視][译譯]/i}
}
function themes(kind,text){
 return Object.entries(topics[kind]).filter(([,re])=>re.test(text)).map(([k])=>k)
}
const docs={
 naContinuous:'逐周均连续达标，排除无薪、间断和跨周平均，比例与本职业实际最低工时已确认',
 naCompany:'公司抬头含完整地址、电话、传真、邮箱和网站',
 naDates:'准确起止、全兼职、每周工时、翻译占比和长期、临时或合同性质',
 naTasks:'职责清单列明具体文件类型或口译情境，达到专业层级',
 naSigner:'直属经理、CEO 或 HR 签名，附全名、职位、直拨电话与邮箱',
 naPay:'本岗位有工资单等付款凭证'
}
// Read only explicit labelled values in the nominated discipline. Do not
// mistake a general weekly average or another language job for a minimum.
export function naatiFigures(body,kind){
 const share=[],minimum=[]
 for(const line of String(body||'').normalize('NFKC').split(/[\n·;]+/)){
  const match=line.trim().match(/^(translation|interpreting|笔译|口译|筆譯|口譯)\s*(?:(?:duties|share|占比|佔比|职责占比|職責佔比)\s*)?[:=]\s*(\d+(?:\.\d{1,2})?)\s*%$/i)
  const low=line.trim().match(/^(translation|interpreting|笔译|口译|筆譯|口譯)\s*(?:minimum weekly hours|每周最低小时|每週最低小時)\s*[:=]\s*(\d+(?:\.\d{1,2})?)$/i)
  for(const [m,arr] of [[match,share],[low,minimum]])if(m&&(/^translation|^[笔筆]/i.test(m[1])?'ct':'ci')===kind)arr.push(+m[2])
 }
 const unique=(arr,max)=>new Set(arr).size===1&&arr[0]>0&&arr[0]<=max?arr[0]:undefined
 return {naShare:unique(share,100),naMinimum:unique(minimum,168),conflict:new Set(share).size>1||new Set(minimum).size>1}
}

export function naatiJob(j,cfg){
 const parsed=naatiFigures(j.body,cfg.kind)
 if(!parsed.conflict){j.naMinimum??=parsed.naMinimum;j.naShare??=parsed.naShare}
 const reasons=[],hits=themes(cfg.kind,j.body),share=+j.naShare
 const estimate=share>0&&share<=100&&+j.hours>0?j.hours*share/100:null
 if(parsed.conflict&&!(j.naMinimum&&j.naShare))reasons.push('存在多个职责比例或最低工时，须按变化分段')
 if(!cfg.claim)reasons.push('未选择就业意见或尚缺考试认证')
 if(!valid(cfg.date))reasons.push('缺评估日期')
 if(j.naRole!==cfg.kind)reasons.push('须确认提名专业及实际工作层级')
 if(!estimate||!(+j.naMinimum>=20&&+j.naMinimum<=+j.hours&&+j.naMinimum<=estimate+1e-9))reasons.push('须核实职责占比与每周最低专业工时，不可按平均凑足 20 小时')
 if(!['au','off'].includes(j.region))reasons.push('工作地区待核')
 if(j.relevant!=='yes'||j.proof!=='yes')reasons.push('须逐段核实工作与证据')
 for(const [k,t] of Object.entries(docs))if(j[k]!=='yes')reasons.push('待核 · '+t)
 return {hits,estimate:estimate===null?null:+estimate.toFixed(4),reasons}
}
export function naatiControls(x,d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','NAATI · 逐岗证明')
 const read=()=>naatiFigures(o.body??j.body,translator(x)?'ct':'ci')
 const found=read()
 const add=(key,t,kind)=>control(d,t,kind,o[key]??(found.conflict?'':found[key]),v=>change(o,key,v))
 const fields=[add('naRole','实际专业类别',{'':'待核',...roles}),add('naShare','提名职责占比（%）','number'),add('naMinimum','提名工作每周最低小时','number')]
 const checks=Object.entries(docs).map(([k,t])=>[k,add(k,t,{'':'待核',yes:'是',no:'否'})])
 for(const el of [...Object.values(periods),ongoing,...fields].filter(Boolean))el.addEventListener(['number','textarea'].includes(el.type)?'input':'change',()=>{
  if(el===periods.body){
   const next=read()
   for(const [i,k] of ['naShare','naMinimum'].entries()){delete o[k];fields[i+1].value=next.conflict?'':next[k]??''}
  }
  for(const [k,f] of checks)o[k]=f.value=''
  change(o,'naContinuous','')
 })
}
export function naatiConfig(x,p){
 return {kind:translator(x)?'ct':'ci',date:p.gate_NAATI_submission,claim:p.gate_NAATI_cert==='cert'&&p.gate_NAATI_claim==='yes'}
}
export function naatiTimeline(x,p,work,education,monthLabel){
 const cfg=naatiConfig(x,p),inputs={},timeline=[],ct=cfg.kind==='ct'
 const pd=p.gate_NAATI_cert==='cert'&&p.gate_NAATI_renew==='yes'?development(p.gate_NAATI_log,p.gate_NAATI_start,p.gate_NAATI_end,p.gate_NAATI_renewDate,ct):null
 const courses=education.rows.map(r=>{
  const text=r.title+' '+(r.usedOutline?r.outline.content:'')
  const hits=themes(cfg.kind,text)
  if(/ethics|伦理|倫理/i.test(text))hits.push('职业伦理')
  if(/intercultural|cross.cultural|跨文化/i.test(text))hits.push('跨文化')
  if(!ct&&hits.some(t=>Object.hasOwn(topics.ci,t)))for(const [title,re] of [['医疗',/health|medical|医[疗学]|醫[療學]/i],['法律',/legal|court|法律/i],['会议',/conference|会[议議]|會議/i]])if(re.test(text))hits.push(title)
  return {program:r.program,code:r.code,title:r.title,grade:r.grade,status:r.status,credit:r.credit,outline:r.usedOutline,hits,candidate:hits.length>0&&r.status==='passed'&&r.credit>0&&!['conflict','no'].includes(r.related)}
 })
 for(const [m,v] of work.series){
  const j=work.entries[v.job]
  timeline.push({month:monthLabel(m),source:v.job+1,sources:v.overlap||[v.job+1],hours:+j.hours,minimum:+j.naMinimum,share:+j.naShare,region:v.region})
 }
 const rows=work.entries.map((j,i)=>({source:i+1,role:j.naRole,minimum:j.naMinimum,share:j.naShare,hits:j.naati.hits,estimate:j.naati.estimate,reasons:j.reasons,used:j.used}))
 if(timeline.length)inputs.gate_NAATI_hours=Math.min(...timeline.flatMap(v=>v.sources.map(i=>+rows[i-1].minimum)))
 const au=timeline.filter(v=>v.region==='au').length,off=timeline.length-au
 const domestic=[12,36,60,96].filter(n=>au>=n).length*5,overseas=[36,60,96].filter(n=>off>=n).length*5
 return {...cfg,inputs,pd,courses,rows,timeline,au,off,domestic,overseas,points:Math.min(20,domestic+overseas),conflicts:work.socialConflicts.map(monthLabel)}
}
export function naatiView(parent,r,{make,section}){
 const box=section(parent,'NAATI · '+roles[r.kind]+'证据',true)
 for(const c of r.courses)make(box,'p',c.code+' '+c.title+' · '+(c.candidate?'课程线索':'待核或排除')+' · '+(c.hits.join('、')||'未识别主题'))
 if(r.pd){
  const {sums,total,notes,rows}=r.pd
  make(box,'strong','续证预核 · '+total+' / 120 · 伦理 '+sums.A+' / 10 · 技能 '+sums.B+' / 30 · 行业 '+sums.C+' / 20 · 语言 '+sums.D+' / 30')
  make(box,'p',notes.join(' · '))
  const catalog=section(box,'续证活动代码与计分',false)
  make(catalog,'p','每项独立编号，按活动日期填写。D2、D3 各合并一行。年度会员或考官每年一行。已核表示已核实活动、适用语言与要求的证据。')
  for(const [k,[label,unit,min,rate,entry,period,year]] of Object.entries(activities)){
   const rule=({D2:'按本期总量分档 5 至 25 分',D3:'不足四周 10 分，超过四周 20 分',D7:'学段 10 分，学期 20 分',C10:'至少 30 分钟或 1000 字，10 分'})[k]||(rate?'每单位 '+rate+' 分'+(entry?'，单项上限 '+entry:''):entry+' 分')
   make(catalog,'p',k+' · '+label+' · '+(min?'至少 '+min:'')+unit+' · '+rule+(period?' · 整期上限 '+period:'')+(year?' · 每年上限 '+year:''))
  }
  for(const v of rows)make(box,'p','第 '+v.line+' 行 · '+v.key+' · '+v.points+' 分 '+(v.reason||''))
 }
 for(const j of r.rows)make(box,'p','经历 '+j.source+' · '+[...j.hits,...j.reasons,...(j.estimate?['按占比约 '+j.estimate+' 小时/周']:[]),j.used+' 个月'].join(' · '))
 if(!r.claim)return
 make(box,'p','评估日前十年完整月 · 澳洲 '+r.au+' 月（'+r.domestic+' 分） · 海外 '+r.off+' 月（'+r.overseas+' 分） · 合计上限内 '+r.points+' 分。仅按已核实记录试算，另核邀请日、技能认定日和内政部决定，不自动写入签证积分。')
 if(r.conflicts.length)make(box,'p','跨地区重叠暂扣 · '+r.conflicts.join('、'))
 if(r.timeline.length){
  const d=section(box,'逐月核对',false)
  for(const v of r.timeline)make(d,'p',v.month+' · 经历 '+v.source+' · '+(v.region==='au'?'澳洲':'海外')+' · 每周最低 '+v.minimum+' 小时 · 占比 '+v.share+'%'+(v.sources.length>1?' · 重叠 '+v.sources.join('、'):''))
 }
}
