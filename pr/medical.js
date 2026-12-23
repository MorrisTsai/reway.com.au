import {supervisionWeeks,coreRotations} from './med-rotation.js'
import {dayIndex} from './acs-days.js'
// Local search cues, not an official equivalence of specialties and ANZSCO.
export const medicine={
 253111:'General practice|family medicine|全科医学|家庭醫學',
 253112:'Resident medical officer|hospital medical officer|住院医师|住院醫師',
 253211:'Anaesthesia|anesthesiology|麻醉学|麻醉學',
 253311:'General medicine|general internal medicine|普通内科|普通內科',
 253312:'Cardiology|心脏病学|心臟病學|心血管内科',
 253313:'Clinical haematology|clinical hematology|临床血液学|臨床血液學',
 253314:'Medical oncology|肿瘤内科|腫瘤內科',
 253315:'Endocrinology|内分泌科|內分泌科',
 253316:'Gastroenterology and hepatology|gastroenterology|消化内科|消化內科',
 253317:'Intensive care medicine|critical care medicine|重症医学|重症醫學',
 253318:'Neurology|神经内科|神經內科',
 253321:'Paediatrics and child health|general paediatrics|general pediatrics|小儿内科|小兒內科',
 253322:'Nephrology|renal medicine|肾脏内科|腎臟內科',
 253323:'Rheumatology|风湿病学|風濕病學',
 253324:'Respiratory and sleep medicine|respiratory medicine|pulmonology|呼吸内科|呼吸內科',
 253399:'Specialist physicians nec',
 253411:'Psychiatry|精神医学|精神醫學',
 253511:'General surgery|普通外科',
 253512:'Cardio-thoracic surgery|cardiothoracic surgery|心胸外科',
 253513:'Neurosurgery|神经外科|神經外科',
 253514:'Orthopaedic surgery|orthopedic surgery|骨科手术|骨科手術',
 253515:'Otolaryngology|otorhinolaryngology|耳鼻喉科',
 253516:'Paediatric surgery|pediatric surgery|小儿外科|小兒外科',
 253517:'Plastic surgery|plastic and reconstructive surgery|整形外科',
 253518:'Urology|泌尿外科',
 253521:'Vascular surgery|血管外科',
 253911:'Dermatology|皮肤科|皮膚科',
 253912:'Emergency medicine|急诊医学|急診醫學',
 253913:'Obstetrics and gynaecology|obstetrics and gynecology|妇产科|婦產科',
 253914:'Ophthalmology|眼科学|眼科學',
 253915:'General pathology|anatomical pathology|forensic pathology|病理科',
 253917:'Diagnostic radiology|interventional radiology|诊断放射学|診斷放射學',
 253918:'Radiation oncology|放射肿瘤学|放射腫瘤學',
 253999:'Medical practitioners nec'
}
const categories={A:'A · 英国 PLAB',B:'B · 英国 GMC 医学课程',C:'C · 加拿大 LMCC',D:'D · 美国 USMLE 或 NBME',E:'E · 新西兰 NZREX',F:'F · 爱尔兰 MCI 医学课程',G:'G · 美国 COMLEX-USA'}
const periods={A:'英国 · FY1 或等同实习',C:'加拿大 · 研究生医学教育或住院培训',D:'美国 · ACGME 认证住院培训',E:'新西兰 · MCNZ 认可轮转',F:'爱尔兰 · 实习证明',G:'美国 · ACGME 或 AOA 认证住院培训',au:'澳洲临床经历替代，另核'}
export function medicalFields(x,{field,choose,yes,min,is,notes,link}){
 const code=x.codes['2013'],area=medicine[code].split('|')[0]
 const broad=['253399','253999'].includes(code)
 const base='www.medicalboard.gov.au/Registration/International-Medical-Graduates/'
 link(base+'Standard-Pathway.aspx')
 link(base+'Competent-Authority-Pathway.aspx')
 link('www.medicalboard.gov.au/documents/default.aspx?chksum=iwRptQDzbf7vWxxzQKd7PA%3D%3D&dbid=AP&record=WD15%2F18949#page=9')
 link('www.medicalboard.gov.au/documents/default.aspx?chksum=07LyDUkqqYa5O5LXuqbSzg%3D%3D&dbid=AP&record=WD10%2F106')
 yes('scope','邀请时注册有效且涵盖 '+code+' · '+x.name,p=>['special','general'].includes(p.reg))
 yes('unrestricted','注册仅限所选专科，无进一步培训或监督要求',p=>p.reg==='special')
 if(broad)yes('nec','已逐一排除更具体的职业代码，并附实际临床领域和职责说明')
 if(!broad&&code!=='253112')choose('specialty','专科注册范围线索 · 对照注册记录原文',{...Object.fromEntries(Object.entries(medicine).filter(([c])=>!['253112','253399','253999'].includes(c)).map(([c,v])=>[c,v.split('|')[0]])),other:'其他、子专科或跨科，另核'},p=>p.reg==='special')
 choose('entry','另查注册准备情况',{standard:'Standard pathway',competent:'Competent Authority pathway',other:'其他或专科注册路径，另核'},p=>p.reg==='other')
 const std=p=>p.reg==='other'&&is('entry','standard')(p)
 const ca=p=>p.reg==='other'&&is('entry','competent')(p)
 const either=p=>std(p)||ca(p)
 const when=(k,...v)=>p=>ca(p)&&is(k,...v)(p)
 yes('primary','医学学历已完成原始来源核验，已核对实习或等效经历及适用例外',either)
 link('www.medicalboard.gov.au/Registration/Types/General-Registration/imgs-with-AMC')
 link('www.medicalboard.gov.au/documents/default.aspx?chksum=m7Wy3lneNVV40o5RtYH%2Bzw%3D%3D&dbid=AP&record=WD18%2F24901#page=1')
 choose('mix','AMC 持证人 · 澳洲监督执业证明方式',{core:'标准医院轮转',alternative:'轮转不完整，另证学习成果',intern:'澳洲获认证实习完成证明',gp:'全科执业',narrow:'特定领域执业'},std)
 const mix=(...m)=>p=>std(p)&&is('mix',...m)(p)
 for(const [k,t,n] of coreRotations)min(k,'标准医院轮转 · '+t+'全职等值周数',n,'周',mix('core'),5200,0.01)
 yes('internEvidence','已核实在澳洲获认证实习岗位完成实习的正式证书',mix('intern'))
 const letter=mix('core','alternative','gp','narrow')
 yes('letter','推荐信有雇主抬头、本人姓名、服务起止或仍在职说明、全兼职比例及剔除休假的周数，覆盖不足另有补证',letter)
 yes('rotationDates','已列各医院轮转起止日期及相应学习成果',mix('core','alternative'))
 yes('director','培训主任、医疗服务主任或委员会认可的获授权人员已签署推荐意见',mix('core','alternative'))
 yes('principal','委员会批准的主要督导已出具推荐信并明确是否建议授予一般注册',mix('gp','narrow'))
 yes('performance','主要督导已按规定模板提供工作表现报告，明确记录能力与学习成果',letter)
 yes('outcomes','有完整学习成果证明，已为缺少的轮转或经历提供督导补充说明',mix('alternative','gp'))
 yes('areaProof','主要督导已证明该特定领域的执业能力',mix('narrow'))
 notes.push('AMC 标准医院组合为内科 10 周、外科 10 周、急诊医疗 8 周，合计仍须至少 47 全职等值周。轮转不足可另核学习成果。其他注册路径单独核实。')
 yes('mcq','已通过 AMC CAT MCQ',std)
 choose('clinical','AMC 临床能力证明',{clinical:'通过临床考试',wba:'完成获认可的 WBA',pending:'尚未完成'},std)
 yes('amc','已获 AMC Certificate',std)
 choose('category','资格或考试类别',categories,ca)
 yes('examProof','已核实考试各阶段或医学课程认证、适用境外授课名单及证明',ca)
 choose('us','美国考试',{usmle:'USMLE Step 1、2、3',nbme:'NBME I、II、III'},when('category','D'))
 min('examYear','完成全部规定考试的年份',1900,'年',when('category','A','C','D','G'),2099)
 choose('experience','经验证的临床经历来源，可与考试或学历类别不同',periods,ca)
 const uk=when('experience','A')
 choose('uk','英国实习证明',{fy:'完成 FY1',months:'等同实习的监督培训',gmc:'B 类 GMC 良好信誉证明载明已获完整注册'},uk)
 min('monthsUK','英国等同实习监督培训',12,'个月',p=>uk(p)&&is('uk','months')(p))
 min('monthsCA','加拿大医学教育或住院培训',12,'个月',when('experience','C'))
 min('monthsUS','美国认可住院培训',24,'个月',when('experience','D','G'))
 min('runs','MCNZ 认可实习轮转',4,'段',when('experience','E'))
 yes('irish','已获爱尔兰 Certificate of Experience',when('experience','F'))
 yes('local','澳洲临床经历时长、场所及替代条件已有书面确认',when('experience','au'))
 yes('experienceProof','已核对经历顺序、认证、适用类别及证明材料',ca)
 field('start','获批监督执业首日',{date:true},either)
 field('end','监督执业最后完成日（含当日）',{date:true},either)
 min('supervision','扣除缺勤和重叠后获认可的监督执业全职等值周数',supervisionWeeks,'周',either,5200,0.01)
 yes('year','已完成规定的 12 个月监督执业期，岗位及督导已获批',either)
 yes('reports','已核实三个月入职及工作表现报告、最终监督证明或适用的替代证明',either)
 notes.push('职业线索 · '+area+'。按注册记录及实际职责核实，专科名称与职业代码并非一一对应。培训完成不能替代现行注册。')
}
export function medicalChecks(x,p,get,issues,details){
 const code=x.codes['2013']
 if(p.reg==='special'){
  if(['253112','253399','253999'].includes(code))issues.push('本职业没有唯一对应专科，须复核注册范围与实际岗位')
  else if(get('specialty')&&get('specialty')!==code)issues.push('专科与职业线索未直接对应，需核对分科、执业范围和实际职责')
 }
 if(p.reg!=='other')return
 if(get('entry')==='other')issues.push('请另核对应注册路径和适用专科要求')
 if(!['standard','competent'].includes(get('entry')))return
 if(get('entry')==='competent'){
  const c=get('category'),year=Number(get('examYear')),e=get('experience')
  const minYear={A:1975,C:1992,D:get('us')==='usmle'?1992:null,G:2005}[c]
  if(year&&minYear&&year<minYear)issues.push('考试完成年份不得早于 '+minYear+' 年')
  if(c==='D'&&get('us')==='nbme'&&year>=1992)issues.push('NBME 须在 1992 年前完成')
  if(e==='A'&&get('uk')==='gmc'&&c!=='B')issues.push('仅 B 类可使用此 GMC 证明替代实习文件')
  if(e==='au')details.push('澳洲临床经历替代须单独核实，不自动加算监督周数')
  if(e&&c&&e!=='au'&&e!==c&&!(c==='B'&&e==='A'))details.push('跨类别组合 · 逐项核实经历与所选类别的等同性')
 }
 if(get('entry')==='standard'){
  if(get('mix')==='core'){
   const parts=coreRotations.map(([k])=>Number(get(k)))
   if(parts.every(Number.isFinite)&&parts.reduce((a,b)=>a+b,0)>Number(get('supervision'))+1e-8)issues.push('三类轮转合计超过监督执业总周数，请核实重复期间')
   if(parts.some((v,i)=>v<coreRotations[i][2]))details.push('标准轮转未满，若有相应成果证明可另核轮转不完整路径')
  }
  if(get('mix')==='narrow')issues.push('特定领域可能附带执业范围限制，另核注册条件与移民证明要求')
 }
 const start=get('start'),end=get('end')
 const a=dayIndex(start),b=dayIndex(end)
 if(a===null||b===null)return
 if(b<a){issues.push('监督执业结束早于开始');return}
 const days=b-a+1
 const next=Date.UTC(+start.slice(0,4)+1,+start.slice(5,7)-1,+start.slice(8))/86400000
 if(b+1<next)issues.push('监督执业日期跨度不足 12 个月，至少还差 '+(next-b-1)+' 天')
 if(+get('supervision')*7>days+0.035)issues.push('申报全职等值周数超过日历跨度，请核对重叠和工时')
 details.push('监督期首尾跨度 '+days+' 天 · 日历跨度仅用于排除不足，实际服务及缺勤须依监督证明核实')
}
