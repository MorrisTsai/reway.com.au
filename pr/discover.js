import {translated} from '../i18n/i18n.js'
const fields=[
 ['计算机与通信',/^(26|313|135|3424|3423|6212|2252)|\bICT\b|Web |Data (Analyst|Scientist)|Cyber /i],
 ['医学与护理',/^(25|4111|4112|4114|3112|1342)|Medical|Health|Nurs|Pharma|Therap/i],
 ['建筑与工程',/^(23[23]|312|33|1331|1332)|Engineer|Construction|Building|Architect|Plumber/i],
 ['财会与金融',/^(22[12]|1322)|Accountant|Financ|Taxation|Insurance/i],
 ['教育与培训',/^(24|134[134]|421)|Teach|Education|School|Child Care|Tutor|Trainer/i],
 ['设计与传媒',/^(21|232[345]|3995)|Media|Design|Content Creator|Author|Writer|Photograph/i],
 ['商业与营销',/^(13|14|224|225|511|61|62)|Marketing|Sales|Advertising|Business|Manag|Supply|Human Resource/i],
 ['社会服务与法律',/^(27|4117|272|599)|Legal|Community|Welfare|Counsell|Lawyer|Social Worker/i],
 ['餐饮与旅游',/^(35|141|451)|Chef|Cook|Restaurant|Hotel|Accommodation|Tour|Travel|Baker/i],
 ['机械与技工',/^(3[234]|39)|Mechanic|Technician|Repair|Technologist|Electrician/i],
 ['农业与自然科学',/^(12|234|36|311)|Scientist|Agricult|Farm|Animal|Grower|Biolog|Chemist/i],
 ['交通与物流',/^(231|1494)|Transport|Ship|Flight|Driver|Pilot|Fleet|Logistics/i],
 ['体育与休闲',/^(45)|Sport|Coach|Fitness|Recreation/i]
]
const aliases={'做帳':'做账','記帳':'记账','軟體開發':'软件开发','資料庫':'数据库','網頁開發':'网页开发','行銷企劃':'营销策划','軟體':'软件','程式設計':'程序设计','程式開發':'软件开发','行銷':'营销','資料分析':'数据分析','資料科學':'数据科学','網路':'网络','護理師':'护士','幼兒教育':'幼教','資訊科技':'信息技术','寫程式':'写代码','寫代碼':'写代码','寫程式碼':'写代码','會計':'会计','資訊安全':'信息安全','數據':'数据','網頁':'网页','伺服器':'服务器','人工智慧':'人工智能','照顧老人':'老年护理','照顾老人':'老年护理','做菜':'烹饪','编程':'写代码','程式設計師':'程序员','教師':'教师','老師':'教师','报表制作':'数据报表','程式員':'程序员','幼兒園':'幼儿园','設計':'设计','工程師':'工程师','護理':'护理','財務':'财务','管理':'管理'}
export function norm(s){
 let v=s.normalize('NFKC').toLowerCase()
 for(const k of Object.keys(aliases).sort((a,b)=>b.length-a.length))v=v.replaceAll(k,aliases[k])
 return v.replace(/[^a-z0-9\u3400-\u9fff]+/g,' ').trim()
}
const broad=new Set('and the for with other nec general data work service services australia australian manager engineering development software business support professional technician'.split(' '))
export function enrich(x,l,i){
 const code=x.codes['2013']||x.codes['2022']
 const groups=fields.filter(([,pattern])=>pattern.test(code+' '+x.name)).map(([name])=>name)
 if(!groups.length)groups.push('其他领域')
 const words=new Set(norm(l.text+' '+l.tw+' '+x.name).split(' ').filter(w=>w.length>=2&&!broad.has(w)))
 const cn=translated?x.name:l.text.split(' ')[0] // other languages use the official ANZSCO name
 const kind=x.conflict?'代码待核':x.pages.length?'VETASSESS 条件':x.authorities.includes('TRA')?'TRA · MSA':x.authorities.includes('ACS')&&!/^Data (Analyst|Scientist)/.test(x.name)?'ACS · IT':'人工核对'
 return {...x,i,code,cn,kind,groups,urls:l.urls,words:[...words],terms:norm([l.text,l.tw,x.name,...Object.values(x.codes),...x.authorities,...groups].join(' '))}
}
export function matches(row,text,documents=false){
 if(!text)return []
 const found=[]
 const padded=' '+text+' '
 if(padded.includes(' '+norm(row.name)+' '))found.push(row.name)
 for(const w of row.words){
  if(/^[a-z0-9]+$/.test(w)){
   if(documents&&(w.length<3||['program','school','project','system','systems','medical','research','specialist','registered','health','technology','information','assistant','officer','senior','engineer','analyst','design','science','technical','marketing','management','consultant','security','education','digital','university'].includes(w)))continue
   if(padded.includes(' '+w+' '))found.push(w)
  }else if(text.includes(w))found.push(w)
 }
 if(Object.values(row.codes).some(c=>padded.includes(' '+c+' ')))found.push(row.code)
 return [...new Set(found)]
}
export function rank(rows,query,docs=false){
 const text=norm(query)
 return rows.map(row=>{
  const hits=matches(row,text,docs)
  const exact=text&&[norm(row.cn),norm(row.name),...Object.values(row.codes)].includes(text)
  const direct=!docs&&text&&text.split(' ').every(w=>row.terms.includes(w))
  const score=exact?1000:direct?500:hits.reduce((n,h)=>n+(h===row.name?100:Math.min(h.length,10)),0)
  return {row,hits,score}
 }).filter(m=>!text||m.score).sort((a,b)=>b.score-a.score||a.row.i-b.row.i)
}
// DA 26/06/00293 uses the occupation codes attached to 189/190/491.
export function interimRows(row,stats){
 // The snapshot labels Osteopath only as 2022. Both code and title were
 // checked against DA 26/06/00293 pp. 19, 25 (repeat pp. 38, 43).
 const verified=stats.interim?.release==='DA 26/06/00293'&&row.name==='Osteopath'&&row.codes['2022']==='252112'
 const code=row.codes['2013']||(verified?'252112':'')
 if(row.conflict||!code)return []
 return Object.entries(stats.interim?.grants[code]||{}).map(([visa,r])=>({code,visa,...r}))
}
// Separate from annual PR. Two listings expose only the 2022 code but
// match both code and occupation title in the 491 table of this release.
export function regionalRows(row,stats){
 const data=stats.regional
 if(row.conflict||!data)return []
 const code=row.codes['2013']||row.codes['2022']
 if(!row.codes['2013']&&(data.release!=='DA 25/10/00483'||
   !(['252112 Osteopath','311214 Operating Theatre Technician'].includes(code+' '+row.name))))return []
 const record=data.grants[code]
 return record?[{code,visa:'491',...record}]:[]
}
export function grantNumbers(row,stats,sort){
 if(sort==='491')return regionalRows(row,stats).map(r=>r.values.at(-1))
 if(sort.endsWith('-partial'))return interimRows(row,stats).filter(r=>r.visa===sort.slice(0,3)).map(r=>r.value)
 return grantRows(row,stats).filter(r=>r.visa===sort).map(r=>r.values.at(-1))
}
export function grantRows(row,stats){
 if(row.conflict)return []
 const keys=[...new Set(Object.values(row.codes))]
 return keys.flatMap(code=>Object.entries(stats.grants[code]||{}).map(([visa,record])=>({code,visa,...record})))
}
