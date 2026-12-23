import {evidenceDate} from './acs-days.js'

// Only labelled records are removed from job-date scanning. Preserve the
// original line positions for evidence, and never infer leave from a gap.
const excluded=/^(?:unpaid(?: (?:parental|annual|sick|maternity|paternity|long service))? leave|leave without pay|lwop|(?:half[ -]pay|part(?:ial)?(?:ly)?[ -]paid|half[ -]paid) leave|[無无]薪(?:休假|假)|留[職职]停薪|半薪(?:休假|假)|部分[帶带]薪(?:休假|假)|[無无][給给]薪假)/i
const full=/^(?:fully[ -]paid leave|leave (?:on|with) full pay|full[ -]pay leave|全薪(?:休假|假))/i
const unclear=/^(?:(?:paid|annual|parental|maternity|paternity|sick|long service) leave|leave of absence|休假|[帶带]薪假|年假|[產产]假|育[嬰婴]假)/i
const specific=/^(?:(?:(?:fully |partially |half[- ])?paid |unpaid |long[- ]term unpaid |extended unpaid )?(?:study|parental|maternity|paternity|professional development|annual|sick|personal|carer['’]?s?|long service) leave|(?:extended|long[- ]term) unpaid leave|(?:全薪|[帶带]薪|[無无]薪|半薪|部分[帶带]薪)?(?:[進进]修假|[學学][習习]假|育[兒儿嬰婴]假|[產产]假|陪[產产]假|年假|病假|事假)|[長长]期[無无]薪(?:休假|假))/i
const label=value=>specific.exec(value)||excluded.exec(value)||full.exec(value)||unclear.exec(value)
const clean=s=>s.trim().replace(/^[•*–—-]\s*/,'').replace(/[.。;；]$/,'').trim()
const separator=/^(?:\s*[:：,，-]?\s*)(?:(?:from|on)\s+|[從从自])?/i
function dates(s,date){
 const pair=new RegExp('^('+date+')(?:\\s*(?:-|–|—|~|～|to|through|until|至|到)\\s*('+date+'))?$','i').exec(s)
 if(!pair)return ''
 const a=evidenceDate(pair[1]),b=pair[2]?evidenceDate(pair[2]):a
 return a&&b&&a<=b?a+(a===b?'':' 至 '+b):''
}
function read(s,date){
 s=s.replace(/\s*\(([^()]+)\)$/, (raw,inner)=>label(inner)?.[0]===inner?' '+inner:raw)
 let m=label(s),rest
 if(m){
  rest=s.slice(m[0].length).replace(separator,'')
  if(rest&&!/^(?:\d|\[号码\]|[a-z]{3,9} \d)/i.test(rest))return null
 }else{
  const suffix=new RegExp('^('+date+'(?:\\s*(?:-|–|—|~|～|to|through|until|至|到)\\s*'+date+')?)\\s*[:：,，]?\\s+(.+)$','i').exec(s)
  if(!suffix)return null
  m=label(suffix[2])
  if(!m||m[0].length!==suffix[2].length)return null
  rest=suffix[1]
 }
 if(rest&&!/\d{4}|\[号码\]/.test(rest))return null
 const tag=m[0]
 const extended=/^(?:(?:extended|long[- ]term) unpaid|[長长]期[無无]薪)/i.test(tag)
 const kind=excluded.test(tag)||extended||/^(?:unpaid |partially paid |half[- ]paid |[無无]薪|半薪|部分[帶带]薪)/i.test(tag)?'exclude':full.test(tag)||/^(?:fully paid |全薪)/i.test(tag)?'full':'review'
 const pay=kind==='full'?'paid':extended||/^(?:unpaid|leave without pay|lwop|[無无]|留[職职])/i.test(tag)?'unpaid':/^(?:paid |[帶带]薪)/i.test(tag)?'paid':kind==='exclude'?'partial':'unknown'
 const category=/study|[進进]修|[學学][習习]/i.test(tag)?'study':/parental|maternity|paternity|育[兒儿嬰婴]|[產产]假/i.test(tag)?'parental':extended?'extended':/annual|年假/i.test(tag)?'annual':'other'
 return {kind,pay,category,value:dates(rest,date),heading:!rest}
}
export function splitLeave(lines,date){
 const work=[...lines],items=[]
 for(let i=0;i<lines.length;i++){
  if(!/\bleave\b|\blwop\b|假|停薪/i.test(lines[i]))continue
  const s=clean(lines[i])
  let row=read(s,date),head=''
  if(!row){
   // A second range following an explicit separator belongs to this job.
   for(const split of s.matchAll(/[;；|,，(（]\s*/g)){
    const before=s.slice(0,split.index).trim()
    if(!/\d{4}/.test(before))continue
    const part=read(s.slice(split.index+split[0].length).replace(/[)）]$/,'').trim(),date)
    if(!part||part.heading)continue
    row=part;head=before;break
   }
  }
  if(!row)continue
  if(row.heading){
   const following=clean(lines[i+1]||'')
   if(!following||!new RegExp('^'+date+'(?:\\s*(?:-|–|—|~|～|to|through|until|至|到)\\s*'+date+')?$','i').test(following))continue
   work[i++]=''
   row.value=dates(following,date)
  }
  work[i]=head
  items.push({index:i,kind:row.kind,pay:row.pay,category:row.category,value:row.value,inline:!!head})
 }
 return {work,items}
}
export function bindLeave(items,jobs,lines,warnings,offset){
 for(const {index,kind,pay,category,value,inline} of items){
  const source=index+1
  const role=jobs.findLast(j=>j.source<=source)
  if(!role||role.detached||source-role.source>=16||inline&&role.source!==source||
     lines.slice(role.source,source-1).some(s=>/^(?:education|references|skills|qualifications|教育背景|学历|學歷|技能)[:：]?$/i.test(s))){
   warnings.push('工作记录第 '+(source+offset)+' 行休假未能归属，请自行核对岗位及期间')
   continue
  }
  const status=kind==='full'?'full':kind==='exclude'&&value?'exclude':'review'
  role.leaveRows??=[]
  role.leaveRows.push({source:source+offset,status,value,pay,category})
 }
 for(const j of jobs)if(j.leaveRows){
  j.leaveDraft=j.leaveRows.filter(r=>r.status!=='full').map(r=>r.status==='exclude'?r.value:'待核 · 第 '+r.source+' 行').join('\n')
 }
}


// TRA requires paid service. Only explicit unpaid leave is prefilled for
// exclusion. A partial-pay entry needs a local decision about its treatment.
export function tradeLeaveDraft(job,jrp=false){
 return (job.leaveRows||[]).flatMap(r=>{
  if(r.pay==='paid'&&r.status==='full'&&!jrp)return []
  if(r.value&&r.pay==='unpaid')return [(jrp?'无薪 ':'')+r.value]
  if(jrp&&r.value&&r.pay==='paid')return ['带薪 '+r.value]
  return ['待核 · 第 '+r.source+' 行'+(r.value?' · '+r.value:'')]
 }).join('\n')
}

export function roleLeaveDraft(job,medical=false){
 return (job.leaveRows||[]).flatMap(r=>{
  const pending='待核 · 第 '+r.source+' 行'+(r.value?' · '+r.value:'')
  if(!r.value)return [pending]
  if(medical||['study','parental','extended'].includes(r.category))return [r.value]
  if(r.status==='full')return []
  return [pending]
 }).join('\n')
}
export function roleLeaveSources(parent,job,make){
 for(const r of job.leaveRows||[]){
  const type={study:'学习假',parental:'育儿或产假',extended:'长期无薪假',annual:'年假',other:'休假'}[r.category]
  const pay={paid:'带薪',unpaid:'无薪',partial:'部分带薪',unknown:'薪资性质待核'}[r.pay]
  make(parent,'small','工作记录第 '+r.source+' 行 · '+type+' · '+pay+' · '+(r.value||'日期待核'))
 }
}
