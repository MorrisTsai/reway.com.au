import {registrationFields,registrationChecks} from './board-registration.js'
import {osteoChecks} from './osteopathy.js'
import {chiroChecks} from './chiro.js'
import {optometryFields} from './optometry.js'
import {lawFields} from './admission.js'
import {practiceFields,hasPractice,examFields,examChecks} from './practice.js'
import {marineFields,marineChecks,ranksFor} from './maritime.js'
const states={ACT:'ACT',NSW:'NSW',NT:'NT',QLD:'QLD',SA:'SA',TAS:'TAS',VIC:'VIC',WA:'WA'}
const boards=['CMBA','PodBA']
const sea={master:'Master Unlimited · II/2',chief:'Chief Mate Unlimited · II/2',deck:'Deck Watchkeeper Unlimited · II/1',engineer:'Chief Engineer Unlimited · III/2',second:'Second Engineer Unlimited · III/2',watch:'Engineer Watchkeeper Unlimited · III/1',pending:'非上述等级、限制证书或待核'}
const valid=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
export function credentialFields(x,a,{field,choose,yes,min,is,notes,link}){
 if(a==='OCANZ')optometryFields({field,is})
 if(hasPractice(a)){practiceFields(a,{field,choose,yes,is,link,notes});examFields(a,{choose,yes,min,is,field,link,notes})}
 const date=(key,label,when)=>field(key,label,{date:true},when)
 if(boards.includes(a)||a.startsWith('Legal')||a==='OCANZ'||a==='AOAC'||a==='ANZSNM'){
  const active=p=>a==='OCANZ'?is('route','au')(p):a==='AOAC'?is('basis','reg')(p):a==='ANZSNM'?is('register','au','nz')(p):true
  choose('window','另核注册或准入证明适用日期',{yes:'按目标日期核对',no:'暂不核对日期'},active)
  const timed=p=>active(p)&&is('window','yes')(p)
  date('from',a.startsWith('Legal')?'目标日所用准入或执业证明生效日':'注册或准入生效日',timed)
  date('asAt','拟使用证明的日期',timed)
  field('until','证书有效期末日（终身准入等无截止日时留空）',{date:true,optional:true},timed)
  yes('standing','目标日未被撤销、暂停或受影响提名类别的限制',timed)
 }
 if(a.startsWith('Legal')){
  lawFields({field,is,link,notes})
  notes.push('请将每份准入证书或律师执业证书分别上传。法院准入请列明签发法院及 Date of Admission。执业证书请列明州别、Valid from 和 Valid until。执业期间不会被当作首次准入日期。')
  yes('renewalProof','已核实两份律师执业证书属于同一人、同一州或领地及适用范围，两日效力和续证情况已核对',p=>
   is('proof','practice')(p)&&is('window','yes')(p)&&is('timing','yes')(p)&&[['issued','from'],['expiry','until']].some(([x,y])=>
    valid(p['gate_Legal_'+x])&&valid(p['gate_Legal_'+y])&&p['gate_Legal_'+x]!==p['gate_Legal_'+y]))
  choose('jurisdiction','签发准入证明的澳洲州或领地',states)
  yes('admissionScope','已核实准入机构、持有人身份和适用范围；仅有海外准入或法学学位不足以证明已在澳洲获准执业')
  notes.push('189 按邀请时是否已获澳洲准入核对。移民证明与实际在当地出庭或独立执业要求须分别确认。')
 }
 if(boards.includes(a)){
  registrationFields(x,a,{field,is,link,notes})
  const prefix='gate_'+a+'_'
  yes('renewalProof','邀请日与目标日所用证明日期不同，已核实两份注册证书属于同一人及同一专业，续证情况和两日的实际效力均已核对',p=>
   is('window','yes')(p)&&is('timing','yes')(p)&&[['issued','from'],['expiry','until']].some(([x,y])=>
    valid(p[prefix+x])&&valid(p[prefix+y])&&p[prefix+x]!==p[prefix+y]))
 }
 if(a==='CMBA'){
  choose('division','Ahpra 一般注册证书所列专业',{acu:'Acupuncturist',herbal:'Chinese herbal medicine practitioner',dispense:'Chinese herbal dispenser',pending:'其他或仅有学生、非执业注册'})
  if(x.name!=='Acupuncturist')yes('discipline','已向主管机构核实证书分区适用于本项提名')
 }
 if(a==='PodBA')choose('division','Ahpra 证书类别',{general:'Podiatrist · General registration',pending:'非一般注册或未取得证明'})


 if(a==='ANZSNM'){
  const overseas=p=>!is('route','local')(p)
  min('ref','正式且经认证的专业能力推荐信',2,'份',overseas)
  choose('referee','推荐人类型',{employer:'雇主',placement:'应届毕业生的实习督导',peer:'自雇者的专业同行',pending:'不符或待核'},overseas)
  yes('certified','资格及成绩单认证副本、适用注册记录、改名材料与非英文文件的认证翻译已齐备',overseas)
  notes.push('一般技术移民须有澳洲 MRPBA 注册证明。新西兰注册本身不等于已确认澳洲注册。无法取得材料时应另附说明。')
 }
 if(a==='OCANZ')notes.push('按当前澳洲注册状态区分。仅有境外注册不能直接选用澳洲已注册途径。')
 if(a==='AMSA'){
  if(x.name!=='Marine Surveyor'){
   if(x.name==="Ship's Engineer")yes('workshop','有 STCW A-III/1 第 1 栏要求的岸上实操训练证明')
   choose('rank','STCW 无限航区适任证书',Object.fromEntries([...ranksFor(x.name),'pending'].map(k=>[k,sea[k]])))
   marineFields(x.name,{choose,yes,min,is,field,notes,link})
   notes.push('不接受 STCW(F)、仅技能熟练证、仅近岸、游艇轮机或带推进功率限制的证书。签发国须与澳洲有对应认可安排。')
   yes('country','已在 AMSA 认可国家清单核实签发国及证书适用范围',is('issuer','other'))
   yes('seaProof','海上服务公司函含船名、IMO、总吨、功率、船型、职务及上下船日期')
   yes('stcw','有经认证的有效适任证、护照、院校及短训结业证明、海员证记录或值班证明')
   if(x.name!=="Ship's Engineer")yes('radio','持有效 GMDSS 无线电操作证及当前复训证明')
   choose('stage','AMSA 评估阶段',{first:'首次申请',oral:'临时函与口试',final:'最终函',renew:'同等级续期',higher:'升级申请'})
   date('provisional','临时函签发日',is('stage','oral'))
   date('exam','口试日期或拟考日',is('stage','oral'))
   yes('passed','已通过对应等级口试',is('stage','final','higher'))
   yes('medical','同级续期 · 已备新申请表及有效体检证明',is('stage','renew'))
  }else{
   choose('surveyor','专业胜任证明',{port:'Port State Control Inspector',iacs:'IACS surveyor',pending:'尚不能提供'})
   notes.push('船舶检验师不要求海龄或口试。另核学位后八年相关专业经历。')
  }
  choose('hasFinal','是否要核对最终移民评估函日期',{yes:'核对',no:'暂不核对'})
  date('finalDate','最终函签发日',is('hasFinal','yes'))
  date('useDate','拟使用最终函日期',is('hasFinal','yes'))
 }
}
export function credentialChecks(x,a,get,issues,details){
 registrationChecks(a,get,issues,details)
 if(a==='AOAC')osteoChecks(get,issues,details)
 if(a==='CCEA')chiroChecks(get,issues,details)
 examChecks(a,get,issues,details)
 function window(start,end,at,label,years){
  if(!valid(start)||!valid(at)||end&&!valid(end))return
  const anniversary=years?String(+start.slice(0,4)+years)+start.slice(4):null
  if(end&&end<start)issues.push(label+' · 截止早于生效')
  else if(at<start)issues.push(label+' · 目标日尚未生效')
  else if(end&&at>end||anniversary&&at>anniversary)issues.push(label+' · 已过期')
  else if(at===end||at===anniversary||anniversary&&!valid(anniversary)&&at===anniversary.slice(0,8)+'28')issues.push(label+' · 截止边界另核')
  else details.push(label+' · 未发现所填日期冲突，仍核对实际效力')
 }
 if(get('window')==='yes'&&!(a==='AOAC'&&get('basis')!=='reg'||a==='OCANZ'&&get('route')!=='au'||a==='ANZSNM'&&!['au','nz'].includes(get('register')))){
  window(get('from'),get('until'),get('asAt'),'注册或准入证明')
  if(a.startsWith('Legal')&&get('proof')==='practice'&&!get('until'))issues.push('请核实目标日律师执业证书有效期')
 }
 if(a==='CMBA'&&['acu','herbal','dispense'].includes(get('division'))&&(x.name==='Acupuncturist')!==(get('division')==='acu'))issues.push('注册分区与提名不一致，不能直接套用')
 if(a==='CCEA'&&get('route')&&get('form')&&get('route')!==get('form'))issues.push('表格与课程认可途径不符')
 if(a==='ANZSNM'&&get('register')==='nz')issues.push('须另核 MRPBA 注册，不能单凭 NZMRTB 申请澳洲 GSM')
 if(a==='AMSA'){
  if(x.name!=='Marine Surveyor'){
   marineChecks(get,issues,details)
   const rank=get('rank')
   if(rank&&rank!=='pending'&&(x.name==="Ship's Engineer")!==['engineer','second','watch'].includes(rank))issues.push('甲板与轮机证书类别不一致')
   else if(x.name==="Ship's Master"&&rank&&rank!=='master')issues.push('须核实该证书是否覆盖船长等级')
   if(get('stage')==='oral')window(get('provisional'),'',get('exam'),'AMSA 临时函',3)
   if(get('stage')==='higher')issues.push('升级须重新申请并通过新等级口试，不可沿用同级续期')
   if(['first','oral'].includes(get('stage'))&&get('hasFinal')==='yes')issues.push('申请阶段与最终函状态不一致')
  }
  if(get('hasFinal')==='yes')window(get('finalDate'),'',get('useDate'),'AMSA 最终函',3)
 }
}
