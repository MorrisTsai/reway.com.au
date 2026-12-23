export const version='1.4.2'
export const catalogId='f2375a082b42e0abc5d67b65e3be91a3a4fd21b1a489d0d11b5c6893eaffc51f'
const evidenceId='55024ecb4126c0874962f3d7d1c43a85a4f39918886104dc3992650ec455635c'
export const verifyEvidence=data=>verifyData(data,evidenceId)
export const verifyCatalog=data=>verifyData(data,catalogId)
async function verifyData(data,expected){
 const bytes=new TextEncoder().encode(JSON.stringify(data))
 const digest=await crypto.subtle.digest('SHA-256',bytes)
 return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')===expected
}
export function expired(date,now){
 const age=now-Date.parse(date)
 return !Number.isFinite(age)||age>30*86400000||age< -86400000
}
export function normalizeProfile(input){
 const profile={}
 for(const key of Object.keys(input).sort()){
  const text=String(input[key]??'').trim()
  profile[key]=text&&['age','total','ten','recent','work','fte','currency'].includes(key)?String(Number(text)):text
 }
 return profile
}
export function msaChecks(p){
 if(p.msa!=='yes')return []
 const issues=[]
 if(!p.fte)issues.push('补充累计全职等值月数')
 else if(+p.fte<36)issues.push('累计全职等值经验不足')
 if(!p.currency)issues.push('补充近三年全职等值月数')
 else if(+p.currency<12)issues.push('近三年全职等值经验不足')
 return [{title:'仅限 MSA 项目',requirement:'直接相关带薪工作累计 36 个月全职等值，其中近三年需至少 12 个月。须另核资格证书、岗位及项目适用性。',issues}]
}
const priority=['189','190','186','491S','491F','482','494']
export {vetChecks} from './vet-policy.js'
export function acsChecks(p){
 const items=[]
 if(p.aus==='yes')items.push({title:'Post Australian Study',requirement:'澳洲本科或以上，IT 或数据科学主修与提名职业密切相关。核对毕业后 365 天相关经验或已完成 ACS Professional Year 的证明。',issues:['核对毕业日、课程内容与经验起算日']})
 if(!['Bachelor','Diploma'].includes(p.degree)||!p.ict||!p.field){
  items.push({title:'General Skills',requirement:'先确认本科或文凭等级、IT 主修或辅修，以及专业与职业的相关性。',issues:['未匹配常规 IT 学历分支，请查其他 ACS 途径']})
  return items
 }
 const major=p.ict==='major',bachelor=p.degree==='Bachelor',related=p.field==='related'
 if(!bachelor&&!major)return [...items,{title:'General Skills',requirement:'文凭级别且非 IT 主修。',issues:['当前规则未覆盖，需向 ACS 核对']}]
 const short=bachelor&&major
 const years=short?4:6,within=short?2:5
 const ok=(p.total!==''&&+p.total>=years*12)||(related&&p.ten!==''&&+p.ten>=within*12)
 items.push({title:'General Skills · IT',requirement:(related?'近十年 '+within+' 年，或':'')+'累计 '+years+' 年相关带薪经验。需核对 IT 课程占比及职责。',issues:ok?[]:[!p.total||(related&&!p.ten)?'补充工作月数后再核对':'相关工作经验未达到此分支年限']})
 return items
}
export const routes={
 '189':['189 · 独立技术移民','skilled-independent-189/points-tested'],
 '190':['190 · 州或领地提名','skilled-nominated-190'],
 '491S':['491 · 州或领地提名 → 191','skilled-work-regional-provisional-491/application'],
 '491F':['491 · 亲属担保 → 191','skilled-work-regional-provisional-491/application'],
 '186':['186 · 雇主提名直接入境','employer-nomination-scheme-186/direct-entry-stream'],
 '482':['482 · 核心技能 → 另查 186 TRT','skills-in-demand-visa-subclass-482/core-skills-stream'],
 '494':['494 · 偏远地区雇主担保 → 191','skilled-employer-sponsored-regional-494/employer-sponsored-stream']
}
export function pathway(x,p){
 return Object.keys(routes).filter(k=>x.visas.includes(k)).map(k=>{
  const regional=k.startsWith('491')||k==='494',job=['482','186','494'].includes(k)
  const notes=[],gaps=[]
  if(job){
   if(p.sponsor!=='yes')gaps.push('待落实雇主支持')
   // Migration Regulations 1994 Sch 2 cl 186.231, 494.223: under 45 at application, subject to exemptions.
   if(['186','494'].includes(k)&&p.age&&+p.age>=45)gaps.push('优先复核申请时年龄限制（未满 45 岁）及豁免')
   notes.push('核对提名职位、工作经验、薪资和评估要求或豁免')
  }else{
   notes.push('核对邀请时年龄、英语、职业评估、积分及 EOI 邀请')
   if(p.age&&+p.age>=45)gaps.push('优先复核邀请年龄限制')
   if(k==='190'||k==='491S')gaps.push(p.state?'核对 '+p.state+' 当期提名条件及开放情况':'待选择州或领地')
   if(k==='491F'&&p.family!=='yes')gaps.push('待核实合资格亲属')
  }
  if(regional){
   if(p.regional!=='yes')gaps.push(p.regional==='no'?'与地区偏好不符':'待确认地区意愿')
   notes.push('属临时路径，另查 191 居住、持签和合规条件')
  }
  if(k==='482')notes.push('临时工作签证，转永居须另核雇主提名和工作记录')
  if(x.caveat&&['186','482'].includes(k))gaps.push('职业清单有附加限制提示，需查适用条款')
  const ver=['186','482'].includes(k)?'2022':'2013'
  if(x.conflict||!x.codes[ver])gaps.push('职业代码版本需人工核对')
  return {k,code:x.conflict?'待核对':x.codes[ver],ver,notes,gaps}
 }).sort((a,b)=>a.gaps.length-b.gaps.length||priority.indexOf(a.k)-priority.indexOf(b.k))
}
