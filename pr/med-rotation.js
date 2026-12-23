// Only read an explicit assignment or rotation, never infer it from the
// nominated occupation. A weekly hours figure does not specify an FTE base.
export const supervisionWeeks=47
export const coreRotations=[['medicine','内科',10],['surgery','外科',10],['emergency','急诊医疗',8]]
const areas={
 medicine:/^(?:(?:general |internal |general internal )?medicine|(?:一般|普通)?[内內]科)$/,
 surgery:/^(?:(?:general )?surgery|surgical|(?:一般|普通)?外科)$/,
 emergency:/^(?:emergency (?:medicine|medical care|care|department)|急[诊診](?:科|醫學|医学|醫療|医疗)?)$/,
 other:/^(?:other(?: approved)?(?: supervised practice)?|其他(?:获批|獲批)?(?:岗位|崗位)?)$/
}
const fraction=/^(?:fte|full[ -]time equivalent|全[职職](?:比例|占比|等值))\s*[:=]?\s*(\d+(?:\.\d+)?|\.\d+)\s*(%)?$/
const suffix=/^(\d+(?:\.\d+)?|\.\d+)\s*(%)?\s*(?:fte|full[ -]time equivalent|全[职職](?:比例|占比|等值))$/
const qualifiers=/\b(?:not|never|no|excluded|unapproved|proposed|expected|planned|pending|observer|observership|student|shadowing|future|anticipated|cancelled|approx(?:imately)?|estimated|up to|at least|maximum|minimum|vacancy|advertised|salary|remuneration)\b|未[获獲]|[计計][划畫]|不含|不[计計]|未完成|取消|薪[资資]|[预預][计計]|[约約]|旁[听聽]|[见見][习習]|待定/
function ratio(m){
 const digits=m[1].split('.')[1]?.length||0
 if(digits>(m[2]?2:4))return ''
 const units=Math.round(Number(m[1])*(m[2]?100:10000))
 return units>0&&units<=10000?String(units/100):''
}
function normal(v){
 return v.normalize('NFKC').toLowerCase().trim().replace(/[。.]$/,'').trim().replace(/\s+/g,' ')
}
export function medDraft(job){
 if(job.detached||!job.body)return {}
 const body=normal(job.body.replace(job.period||'',''))
 if(qualifiers.test(body))return {}
 const kinds=new Set(),rates=new Set(),matches=[]
 let kindConflict=false,rateConflict=/\d,\d+\s*(?:%\s*)?(?:fte\b|全[职職])|(?:fte|全[职職](?:比例|占比|等值))\s*[:=]?\s*\d+,\d/i.test(body)
 const chunks=body.replace(/(rotation|supervised practice|[轮輪][转轉])\s*(?=(?:\d+(?:\.\d+)?%?\s+fte\b|fte\s*[:=]|全[职職](?:比例|占比)))/g,'$1|').split(/[\n,;|·。()]/).map(normal).filter(Boolean)
 for(const text of chunks){
  const word=text.replace(/^(?:澳洲境[内內]|澳大利[亚亞]境[内內])\s*/,'').replace(/^(?:medical practitioner|resident medical officer|junior medical officer|doctor|rmo)\s+(?:in australia\s+)?(?:[-:]\s*)?/,'').replace(/\s+in australia$/,'').trim()
  const rateText=word.replace(/^(?:part[ -]time|兼[职職])\s+/,'')
  const m=rateText.match(fraction)||rateText.match(suffix)
  if(m){
   rates.add(ratio(m));matches.push(text)
   continue
  }
  if(/^(?:full[ -]time|全[职職])$/.test(word)){
   rates.add('100');matches.push(text)
   continue
  }
  if(/\bfte\b|full[ -]time equivalent|全[职職](?:比例|占比|等值)/.test(word))rateConflict=true
  const title=word.replace(/^(?:rotation|term|placement|[轮輪][转轉]|科[别別])\s*(?:in\s+|[:=]\s*)/,'')
   .replace(/\s*(?: rotation| term| placement|[轮輪][转轉])$/,'').trim()
  const type=Object.keys(areas).find(k=>areas[k].test(title))
  if(type&&(title!==word||!['medicine','surgical','other','其他'].includes(title))){
   kinds.add(type);matches.push(text)
  }else if(/^(?:supervised practice|[监監]督[执執][业業])$/.test(word)){
   kinds.add('supervised');matches.push(text)
  }else if(/^(?:(?:annual|sick|unpaid|paid|parental|personal|study) leave|年假|病假|[无無]薪假|[带帶]薪假)$/.test(word)){
   kinds.add('leave');matches.push(text)
  }else if(/\b(?:rotation|internal medicine|surgery|emergency medicine)\b|[轮輪][转轉]|[内內]科|外科|急[诊診]/.test(word))kindConflict=true
 }
 if(kinds.has('supervised')){
  kinds.delete('supervised')
  if(!kinds.size)kinds.add('other')
 }
 if(rates.has('100')&&/\bpart[ -]time\b|兼[职職]/.test(body))rateConflict=true
 const kind=!kindConflict&&kinds.size===1?[...kinds][0]:''
 const percent=!rateConflict&&rates.size===1&&kind!=='leave'?[...rates][0]:''
 if(!matches.length&&!kindConflict&&!rateConflict)return {}
 return {kind,percent,matches,kindConflict:kindConflict||kinds.size>1,rateConflict:rateConflict||rates.has('')||rates.size>1}
}
export function medProgress(timeline,core){
 const thresholds={total:supervisionWeeks}
 if(core)for(const [k,,n] of coreRotations)thresholds[k]=n
 const result={}
 for(const [k,minimum] of Object.entries(thresholds)){
  let units=0,date=''
  for(const t of timeline){
   if(!t.units||k!=='total'&&t.type!==k)continue
   units+=t.units
   if(!date&&units>=minimum*70000)date=t.date
  }
  const remaining=Math.max(0,minimum*70000-units)
  result[k]={minimum,date,remainingDays:remaining/10000}
 }
 return result
}

