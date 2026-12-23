export const cqvSource='https://www.vetassess.com.au/skills-assessment-for-migration/chinese-qualifications-verification'
export const prioritySource='https://www.vetassess.com.au/skills-assessment-for-migration/professional-occupations/priority-processing'
const regions={cn:'中国大陆（不含港澳）',eu:'欧洲',ph:'菲律宾',lb:'黎巴嫩'}
const multi=p=>p.vaRegion==='multi'
const inRegion=k=>p=>p.vaRegion===k||multi(p)&&p['vaArea'+k]==='yes'
const cn=inRegion('cn'),eu=inRegion('eu'),ph=inRegion('ph'),lb=inRegion('lb')
const current=p=>cn(p)&&['old','new'].includes(p.vaEra)
const prep=p=>current(p)&&['prepare','external'].includes(p.vaStatus)
const degree=p=>prep(p)&&['degree','master','doctor','masterOnly'].includes(p.vaType)
const regular=p=>!(p.vaRegion==='eu'&&p.vaSupplement==='replace')
const priority=p=>p.vaSpeed==='priority'
const binary={yes:'是',no:'否'}
export function regionalFields(fields,notes,links){
 links.push(cqvSource,prioritySource)
 const add=(key,label,values,when)=>fields.push({key:'va'+key,label:'递件 · '+label,values,when})
 const proof=(key,label,when)=>add(key,'材料 · '+label,undefined,when)
 notes.push('按本次用于评估的学历颁发地及工作所在地填写，不按国籍判断。勾选仅代表本人核实，请勿在本站输入证件号或 CQV 编号。多地区请逐组核对，同组多份学历需全部满足所选条件。')
 add('Region','本次申报学历的颁发地区',{other:'均不涉及以下四地（含澳洲、香港、澳门等）',...regions,multi:'涉及多个地区，分别核对'})
 for(const [k,label] of Object.entries(regions))add('Area'+k,'是否涉及'+label+'学历',binary,multi)
 add('Supplement','欧洲学历 · Diploma Supplement',{none:'无法取得，使用常规学历材料',extra:'另附补充说明和常规材料',replace:'以完整补充说明替代该学历的证书和成绩单'},eu)
 proof('SupplementCopy','已附欧洲学历补充说明',p=>eu(p)&&p.vaSupplement==='extra')
 proof('SupplementAll','欧洲学历补充说明包含学历证书及成绩单所需的全部信息',p=>eu(p)&&p.vaSupplement==='replace')
 add('Award','常规学历证明（不含已用完整欧洲补充说明替代者）',{issued:'颁授机构正式证书',temporary:'颁授机构临时证书',registrar:'注册处正式完成证明',mixed:'多份学历，分别使用上述方式',pending:'尚未完成或未取得可用证明'},regular)
 proof('AwardCopy','已完成学业并备妥所选学历证明，附属学院的证书由有权授予学历的机构颁发',p=>regular(p)&&['issued','temporary','registrar','mixed'].includes(p.vaAward))
 proof('Transcript','完整正式成绩单列明修读课程及最终成绩',regular)
 add('Units','成绩单或补充说明能否说明所学课程',binary)
 proof('Outline','另备课程大纲等材料说明修读内容',p=>p.vaUnits==='no')
 add('Licence','菲律宾学历 · PRC 执照情况',{na:'该学历不适用',held:'持有 PRC 执照',passed:'适用且已通过考试，未持执照',pending:'适用但未通过，或适用性待核'},ph)
 proof('Exam','菲律宾 PRC 执照考试通过证明',p=>ph(p)&&['held','passed'].includes(p.vaLicence))
 proof('LicenceCopy','菲律宾 PRC 执照副本',p=>ph(p)&&p.vaLicence==='held')
 add('Equiv','黎巴嫩学院或研究所学历 · 是否需教育与高教部等值委员会批准',{yes:'需要',no:'已确认不适用',pending:'尚未确认是否适用'},lb)
 proof('Approval','已备等值委员会批准文件，证明等同黎巴嫩大学学历',p=>lb(p)&&p.vaEquiv==='yes')
 add('Iran','本次申报是否含在伊朗的工作',binary)
 proof('Notice','已备伊朗工作所需 Notice of Establishment',p=>p.vaIran==='yes')
 add('Speed','申请处理方式',{standard:'普通',priority:'拟申请加急'})
 add('Route','加急申请类别',{new:'首次完整评估',renew:'原评估通过后续期',different:'改报其他职业重评',failed:'原评估未通过后续期或同职业曾未通过完整评估',review:'复核或上诉',other:'其他或待确认'},priority)
 add('Ready','加急 · 全部材料及两项费用可一次提交，工作可在十个工作日内核查',binary,priority)
 add('Era','中国大陆 · 本次学历颁发时间',{new:'2008 年 10 月起',old:'1982 年 1 月至 2008 年 9 月',early:'1981 年或更早',split:'多份学历，按各自颁发年月逐份核对'},cn)
 add('Status','中国大陆 · VETASSESS 中国学历验证 CQV 进度',{prepare:'准备申请',external:'仅有自行取得的认证报告',waiting:'已向 VETASSESS 申请，等待结果',suitable:'已取得 Suitable 结果',failed:'结果为 Not Suitable 或 Non-genuine'},current)
 proof('Number','持有效 VETASSESS CQV 申请编号',p=>current(p)&&p.vaStatus==='waiting')
 proof('Outcome','VETASSESS 验证结果函覆盖本次申报的中国大陆学历及所需前置学历',p=>current(p)&&p.vaStatus==='suitable')
 add('Transfer','大陆学历是否使用先前学习的学分减免',binary,current)
 proof('Previous','已将转入学分所依据的前置学历一并纳入 CQV',p=>current(p)&&p.vaTransfer==='yes')
 add('Type','中国大陆学历类别',{degree:'普通学士或以上（不含下列情形）',master:'专业硕士（双证）或同等学历硕士',masterOnly:'专业硕士（仅学位证和成绩单）',doctor:'专业博士（不含八年本博连读）',other:'其他或需另核材料范围'},current)
 proof('Bachelor','已将前置本科学历纳入硕士 CQV',p=>current(p)&&['master','masterOnly'].includes(p.vaType))
 proof('Doctor','专业博士 CQV 已包含前置本科和硕士学历',p=>current(p)&&p.vaType==='doctor')
 proof('Identity','CQV 已备护照资料页原件或出生公证书的彩色扫描及居民身份证复印件',prep)
 proof('Photo','CQV 已备六个月内非自拍彩色证件照',prep)
 proof('Degree','学位证原件或合规补发件及正式译本',degree)
 proof('Old','已备中文 CSSD 中国高等教育学位认证报告',p=>degree(p)&&p.vaEra==='old')
 proof('New','已备中文 CSSD 中国高等教育学位在线验证报告',p=>degree(p)&&p.vaEra==='new')
 proof('Graduation','毕业证原件或合规补发件及正式英译本',p=>degree(p)&&p.vaType!=='masterOnly')
 proof('Chinese','中文成绩单由教务处或档案室正式出具并认证，自考由相应考试委员会出具并认证',degree)
 proof('English','英文成绩单由教务处或档案室出具认证，或使用注册翻译服务或公证书内译文',degree)
 proof('Templates','按原件有无学期选用中文可编辑 PDF 并附英文模板，逐科核对课程名、分数和学分',degree)
 proof('Exceptions','已核实适用补件。遗失须合规补发，校方资料错误须盖章抬头说明，法定改名须正式文件，服役期间军校学历需联系机构确认额外材料',prep)
}

export function regionalReport(p,issues,details){
 if(multi(p)){
  if(!Object.keys(regions).some(k=>inRegion(k)(p)))issues.push('多地区学历 · 请确认涉及的地区，均不涉及请改选其他地区')
  if(p.vaSupplement==='replace'&&eu(p))details.push('完整欧洲补充说明仅替代对应欧洲学历。其他地区仍需常规证明。')
 }
 const verified=splitCQV(p)?splitReport(p,issues,details):current(p)&&p.vaStatus==='suitable'&&p.vaOutcome==='yes'&&
  (p.vaTransfer==='no'||p.vaTransfer==='yes'&&p.vaPrevious==='yes')&&
  (['degree','other'].includes(p.vaType)||p.vaType==='doctor'&&p.vaDoctor==='yes'||['master','masterOnly'].includes(p.vaType)&&p.vaBachelor==='yes')
 if(cn(p)){
  if(p.vaEra==='early')issues.push('1981 年或更早颁发的学历超出 CSSD 所列范围，须向 VETASSESS 确认验证方式')
  if(current(p)){
   if(p.vaStatus==='failed')issues.push('CQV 结果不支持据此确认学历，请向 VETASSESS 核实结果')
   if(prep(p))issues.push('须先独立申请 VETASSESS CQV，自行取得的报告不能替代该程序')
   if(prep(p)&&p.vaType==='other')issues.push('请另核该层级的 CQV 文件要求')
   if(p.vaStatus==='waiting'){
    if(p.vaNumber==='yes')details.push('已有有效 CQV 申请编号，可用于普通申请递件')
    issues.push('CQV 尚未出结果，正式学历评估需等待验证完成')
   }
   if(verified)details.push('CQV 结果由本人确认。学历层级和职业相关性仍须独立核对。')
  }
 }
 if(priority(p)){
  const reasons=[]
  if(['failed','review'].includes(p.vaRoute))reasons.push('该类申请不适用加急')
  else if(!['new','renew','different'].includes(p.vaRoute))reasons.push('需确认申请类别')
  if(cn(p)&&!verified)reasons.push('中国大陆学历须在申请加急前完成 CQV 并确认结果')
  if(p.vaReady!=='yes')reasons.push('需确认一次交齐材料、费用及工作可核查性')
  // Priority is an optional service. Its restrictions cannot disqualify a standard assessment.
  details.push('加急单独核对 · '+(reasons.length?reasons.join('。'):'仍须机构核准并收到费用，十个工作日从上述条件满足后起算，额外核查可能延长'))
 }
}


// No identity, certificate or application numbers are collected. Row IDs belong
// to this form only and stay stable when a different qualification is removed.
export const splitCQV=p=>cn(p)&&p.vaEra==='split'
const prefix=id=>'cqv'+id+'_'
const idsOf=p=>Object.keys(p).map(k=>/^cqv([1-9]\d*)_Month$/.exec(k)?.[1]).filter(Boolean).sort((a,b)=>+a-+b)
const era=m=>typeof m==='string'&&m.length===7&&/^(19|20)\d\d-(0[1-9]|1[012])$/.test(m)?m<'1982-01'?'early':m<'2008-10'?'old':'new':''
const titles={bachelor:'学士',academic:'普通硕士',master:'专业硕士（双证）或同等学历硕士',masterOnly:'专业硕士（仅学位证和成绩单）',doctor:'专业博士（不含八年本博连读）',degree:'其他学士以上学位',other:'其他或需另核材料范围'}
const masters=['academic','master','masterOnly']
const needsBA=t=>['master','masterOnly','doctor'].includes(t)
const rowData=(p,id)=>{
 const k=prefix(id)
 return {vaRegion:'cn',vaEra:era(p[k+'Month']),vaType:['bachelor','academic'].includes(p[k+'Type'])?'degree':p[k+'Type'],vaTransfer:p[k+'Transfer'],vaStatus:p[k+'Status'],vaOutcome:p[k+'Outcome'],vaNumber:p[k+'Number']}
}
export function cqvRowFields(fields,id,ids){
 const k=prefix(id),label='大陆学历 #'+id+' · '
 const rows=[]
 for(const f of fields.slice(fields.findIndex(f=>f.key==='vaStatus'))){
  if(!/^va[A-Z]/.test(f.key))break
  const name=f.key.slice(2)
  const row={...f,key:k+name,label:label+f.label.replace(/^递件 · (中国大陆 · )?/,''),when:p=>splitCQV(p)&&f.when(rowData(p,id))}
  if(name==='Type')row.values=titles
  if(name==='Outcome')row.label=label+'材料 · VETASSESS 验证结果函覆盖本学历'
  rows.push(row)
 }
 for(const [key,title,show] of [['BA','前置本科',needsBA],['MA','前置硕士',t=>t==='doctor']]){
  const values=Object.fromEntries(ids.filter(n=>n!==id).map(n=>[n,'学历 #'+n]))
  rows.push({key:k+key,label:label+title+'对应哪一份学历',values,when:p=>splitCQV(p)&&current(rowData(p,id))&&show(p[k+'Type'])})
 }
 return rows
}
export function appendCQV(fields,p){
 if(!splitCQV(p))return
 const ids=idsOf(p)
 const template=fields.slice()
 for(const id of ids)fields.push(...cqvRowFields(template,id,ids))
}
function splitReport(p,issues,details){
 const ids=idsOf(p)
 if(ids.length<2){
  issues.push('多份大陆学历 · 同一时期或跨验证时期请至少添加两份学历，仅一份请改选对应时期')
  if(!ids.length)return false
 }
 const sources=new Map(ids.map(id=>[id,p[prefix(id)+'Transfer']==='yes'?Object.keys(p).filter(k=>k.startsWith(prefix(id)+'from')&&p[k]==='yes').map(k=>k.slice((prefix(id)+'from').length)).sort():[]]))
 function circular(start){
  const seen=new Set(),pending=[...sources.get(start)]
  while(pending.length){
   const n=pending.pop()
   if(n===start)return true
   if(seen.has(n))continue
   seen.add(n)
   pending.push(...(sources.get(n)||[]))
  }
  return false
 }
 let complete=ids.length>=2,ready=complete
 for(const id of ids){
  const k=prefix(id),m=p[k+'Month'],r=rowData(p,id),t=p[k+'Type']
  const label='大陆学历 #'+id+' · '
  const problem=message=>{issues.push(label+message);complete=ready=false}
  if(!r.vaEra){problem('请填写有效颁发年月');continue}
  details.push(label+m+' · '+({early:'超出 CSSD 所列范围',old:'适用学位认证报告',new:'适用学位在线验证报告'})[r.vaEra])
  if(r.vaEra==='early'){problem('1981 年或更早，须向 VETASSESS 确认验证方式');continue}
  if(p.vet_submission&&m>p.vet_submission.slice(0,7))problem('颁发月晚于预计递交月，请核实日期及完成证明')
  if(!Object.hasOwn(titles,t)||!['yes','no'].includes(r.vaTransfer))complete=ready=false
  if(r.vaTransfer==='yes'){
   if(p[k+'Previous']!=='yes')complete=ready=false
   if(!sources.get(id).length)problem('请关联转入学分所依据的前置学历')
   if(circular(id))problem('转学分来源存在循环关联，请核对')
   for(const ref of sources.get(id)){
    const prior=p[prefix(ref)+'Month']
    if(!ids.includes(ref)||!era(prior)||ref===id||prior>m)problem('转学分来源编号或时间无效，请核对前置学历')
    else details.push(label+'学分来源 · 学历 #'+ref)
   }
  }
  if(needsBA(t)){
   if(p[k+(t==='doctor'?'Doctor':'Bachelor')]!=='yes')complete=ready=false
   for(const level of t==='doctor'?['BA','MA']:['BA']){
    const ref=p[k+level],prior=prefix(ref),title=level==='BA'?'本科':'硕士'
    if(!ids.includes(ref)||ref===id){problem('请关联有效的前置'+title+'学历');continue}
    if(level==='BA'?p[prior+'Type']!=='bachelor':!masters.includes(p[prior+'Type']))problem('学历 #'+ref+' 的类别与所选前置'+title+'不符')
    if(!era(p[prior+'Month'])||p[prior+'Month']>m)problem('前置学历 #'+ref+' 的颁发时间缺失或晚于本学历，须另核')
   }
  }
  if(r.vaStatus==='suitable'&&r.vaOutcome==='yes')details.push(label+'CQV 结果由本人确认')
  else{
   complete=false
   if(r.vaStatus==='waiting'&&r.vaNumber==='yes')issues.push(label+'CQV 尚未出结果，正式学历评估需等待验证完成')
   else{
    ready=false
    if(r.vaStatus==='failed')problem('CQV 结果不支持据此确认学历')
    if(prep(r))problem('须先独立申请 VETASSESS CQV，自行取得的报告不能替代该程序')
    if(prep(r)&&t==='other')problem('请另核该层级的 CQV 文件要求')
   }
  }
 }
 if(ready&&!complete)details.push('全部所列学历已有 CQV 结果或有效申请编号，可用于普通申请递件，仍须等待全部验证结果')
 if(complete)details.push('逐份 CQV 结果已由本人确认，学历层级和职业相关性仍须独立核对')
 return complete
}

