import {dayIndex} from './acs-days.js'
const lecturer='university-lecturer',teacher='vocational-education-teacher-non-trades'
const levels={3:'AQF 3',4:'AQF 4',5:'AQF 5',6:'AQF 6',7:'AQF 7',8:'AQF 8',9:'AQF 9',10:'AQF 10',1:'AQF 1',2:'AQF 2'}
export function academicFields(slug,fields){
 const field=(key,label,values,when)=>fields.push({key:'vet_'+key,label,branchOnly:true,when,...(values==='date'?{date:true}:values?{values}:{})})
 if(slug===teacher){
  field('voc','非技工职业教育 · 本科或以上专业',{same:'与非技工授课方向高度相关',adult:'成人教育或职业教育与培训',extra:'其他专业，另有相关资格',none:'其他专业，未取得额外相关资格'})
  for(const [key,label] of [['teachLevel','授课课程的 AQF 层级'],['extraLevel','额外相关资格的 AQF 层级']])field(key,label,levels,p=>p.vet_voc==='extra')
 }
 if(slug!==lecturer)return
 field('role','计入的大学工作类型',{dual:'教学及学术研究',research:'独立学术研究为主，无教学',session:'按学期聘任，同时教学与研究',only:'仅教学，无学术研究'})
 field('faculty','已核对独立学术研究职责与相应技能层级',null,p=>p.vet_role==='research')
 field('higher','授课层级、课程认可及服务证明',{course:'相关且获认可的高等教育课程，证明列明授课科目与层级',diploma:'仅教授 Diploma',other:'未认可或证明不全'},p=>['dual','session'].includes(p.vet_role))
 field('sessions','雇主证明持续从事带薪教学及研究，每周至少 20 小时',null,p=>p.vet_role==='session')
 field('pay','任职期间报酬',{full:'按岗位正常全薪支付',leave:'全薪学习假，已备合同变更和工资单',stipend:'仅生活津贴或助学金',other:'非全薪或待核'})
 field('published','研究发表证明',{published:'已正式发表，核对一项代表成果',pending:'尚在撰写、投稿或同行评审中',thesis:'仅学位论文',exception:'尚未发表，核对澳洲大学例外',none:'没有符合条件的发表证明'})
 const pub=p=>p.vet_published==='published',exception=p=>p.vet_published==='exception'
 field('pubDate','正式发表日','date',pub)
 field('pubType','发表形式',{journal:'期刊论文',book:'学术书籍',conference:'会议出版物',other:'其他或待核'},pub)
 field('pubProof','已备发表清单，核实研究原创性、学术认可、同行评审及与学位和任教或研究方向的相关性',null,pub)
 field('auRank','已在获认可澳洲大学任职 Level A 或以上，具备正式职级与职位证明',null,exception)
 field('auTerm','聘用条件',{fixed:'有期限合约',ongoing:'持续聘用',other:'其他'},exception)
}
export function academicIssues(slug,p){
 const issues=[]
 if(slug===teacher){
  if(p.vet_voc==='extra'){
   if(!Object.hasOwn(levels,p.vet_teachLevel)||!Object.hasOwn(levels,p.vet_extraLevel))issues.push('待核授课和额外资格的 AQF 层级')
   else if(+p.vet_extraLevel<+p.vet_teachLevel)issues.push('额外资格低于授课层级')
   else issues.push('额外资格达到授课层级，仍须保留本科或以上资格并提交个案审查')
  }else if(!['same','adult'].includes(p.vet_voc))issues.push('请核实非技工任教领域、成人教育或职业教育资格')
 }
 if(slug!==lecturer)return issues
 if(p.vet_role==='research'){
  if(p.vet_faculty!=='yes')issues.push('须核实独立研究职责')
 }else if(['dual','session'].includes(p.vet_role)){
  if(p.vet_higher!=='course')issues.push(p.vet_higher==='diploma'?'仅教授 Diploma 不符合授课要求':'待核认可课程及授课科目、层级')
  if(p.vet_role==='session'&&p.vet_sessions!=='yes')issues.push('待核按学期聘任的持续带薪教学及研究每周至少 20 小时')
 }else issues.push(p.vet_role==='only'?'仅教学缺少学术研究职责':'待核大学教学或独立研究岗位')
 if(!['full','leave'].includes(p.vet_pay))issues.push('须核实全薪，生活津贴或助学金不能替代岗位报酬')
 if(p.vet_published==='exception'){
  issues.push(p.vet_auRank==='yes'&&['fixed','ongoing'].includes(p.vet_auTerm)?'澳洲大学未发表例外须个案审查':'待核认可澳洲大学 Level A 或以上职级、职位及合约')
 }else if(p.vet_published==='published'){
  const d=p.vet_submission,t=p.vet_pubDate
  if(dayIndex(d)===null||dayIndex(t)===null)issues.push('需要正式发表日及预计递交日核对近五年')
  else if(t>=d)issues.push('发表日须早于递交日，同日须另核时点')
  else if(t<String(+d.slice(0,4)-5)+d.slice(4))issues.push('研究成果超出递交前五年，需另核近期发表')
  if(!['journal','book','conference'].includes(p.vet_pubType)||p.vet_pubProof!=='yes')issues.push('待核发表形式、学术认可、相关性及发表清单')
 }else issues.push('需要近五年至少一项正式发表的研究成果，仅学位论文、投稿或在审稿件不足')
 return issues
}

export function publicationDates(lines){
 const dates=new Set()
 for(const line of lines){
  const m=line.match(/^(?:publication date|published on|正式發表日|正式发表日|出版日期)\s*[:：]?\s*((?:19|20)\d{2})[-./年](\d{1,2})[-./月](\d{1,2})日?$/i)
  if(!m)continue
  const d=m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0')
  if(dayIndex(d)!==null)dates.add(d)
 }
 return [...dates].sort()
}
