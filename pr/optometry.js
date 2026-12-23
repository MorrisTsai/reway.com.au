// OCANZ ASSESS2, Nov 2026, Appendix B pp. 9–15. Dates refer to awards.
// Unknown starts, discontinued awards and inconsistent ranges stay flagged.
const awards={b:'BOptom',s:'BSc Optometry',h:'BSc (Hons) Optometry',o:'BSc Ophthalmic Optics',oh:'BSc (Hons) Ophthalmic Optics',m:'MOptom',mh:'MOptom (Hons)',ms:'MSc Optometry',d:'OD',t:'BTech Optometry',dip:'Diploma in Optometry',c:'Bachelor of Clinical Optometry',ot:'BSc Optometry & Ophthalmic Techniques',v:'BSc (Hons) Vision Science (Optometry)',orth:'BSc (Hons) Optometry & Orthoptics',so:'BSc Optometry (Ophthalmic Optics)',ho:'BSc (Hons) Optometry (Ophthalmic Optics)'}
const schools={
 UK:{
 'Anglia Ruskin':'b2000',
 Aston:'h1995 o1965-1994 oh1965-1994 s1995-2023 m?',
 Bradford:'so1982 ho1982 oh1968-1984 o1968-1984 h?',
 Cardiff:'h1995-1995 s1995-2023 m?',
 'Wales College of Cardiff':'h1993-1994 s1993-1994 oh1989-1992 o1989-1992',
 'Wales Institute of Science and Technology':'o1966-1988 oh1966-1988',
 'City University London':'h1986 s1986 oh1965-1985 o1965-1985 h1985-2023 mh?',
 'Glasgow Caledonian':'h1990 s1990 oh1971-1989 o1971-1989',
 Plymouth:'h2014-2023 mh?',
 'Central Lancashire':'m2023',Hertfordshire:'m2015',Huddersfield:'h2023',
 Ulster:'h1998-2023 m?',Manchester:'s1993 h1993 oh1967-1995 o1967-1995 s1995-2026 ms2028',
 'West of England':'s2018'},
 Ireland:{'Dublin Institute of Technology':'h1998'},
 Canada:{Montréal:'d1966',Waterloo:'d1966'},
 USA:{
 'Ferris State':'d1966',Indiana:'d1966','Illinois College':'d1966','Inter American Puerto Rico':'d1985',
 MCPHS:'d2023','Midwestern Arizona':'d2013','Midwestern Chicago':'d?','New England College':'d?',
 'Northeastern State Oklahoma':'d1966','Nova Southeastern':'d1966','Ohio State':'d1966','Pacific University':'d1966',
 'Pennsylvania College':'d1966','Southern California College':'d1966','Southern College Memphis':'d1966',
 SUNY:'d1966','Alabama Birmingham':'d1966','UC Berkeley':'d1966',Houston:'d1966',
 'Missouri St Louis':'d1966','Incarnate Word':'d2013','Pikeville Kentucky':'d?','Western University of Health Sciences':'d2013'},
 'South Africa':{'Rand Afrikaans':'b1967-2004',Johannesburg:'b2005 t2005','Technikon Witwatersrand':'dip1980-2005','Durban-Westville':'b1980-2004','KwaZulu Natal':'b2004','Free State':'b2005'},
 India:{Alagappa:'s2010',Amity:'c2018','BITS / Bausch & Lomb':'s2000','Bharati Vidyapeeth':'c2002-2026',Bharathiar:'s2016','Hari Joyt':'b2018','Indira Sandhi National Open':'ot2011','Kerala University of Health Sciences':'b2010','Manipal College of Health Science':'s2006-2015 c2016-2019 b2020','Maulana Abul Kalam Azad':'b2016','Nagar / Gujarat':'s2017','Rajiv Ghandhi University of Health Sciences':'s2016','West Bengal University of Technology':'b2007-2014'},
 'Hong Kong':{'Hong Kong Polytechnic':'h1994'},
 Philippines:{'Centro Escolar':'d1998'},
 Nigeria:{'Abia State':'d1997','Imo State':'d2009',Benin:'d1993'},
 Pakistan:{'King Edward Medical':'v2010',Faisalabad:'d2017','Health Sciences Lahore':'orth2013'},
 Nepal:{Tribhuvan:'b2007'}
}
export const appendix=Object.entries(schools).flatMap(([region,orgs])=>Object.entries(orgs).map(([name,codes])=>({
 region,name,id:region+' · '+name,programs:codes.split(' ').map(token=>{
  const [,key,start,end]=/^([a-z]+)([0-9]+|[?])(?:-([0-9]+))?$/.exec(token)
  return {key,award:awards[key],from:+start||null,until:+end||null}
 })
})))
const prefix='gate_OCANZ_'
export function optometryFields({field,is}){
 const on=p=>is('route','other')(p)&&is('plan','yes')(p)
 const opt=(k,label,props={},when=on)=>field(k,label,{branchOnly:true,...props},when)
 opt('plan','另核 COE 报考资格（选填）',{values:{yes:'按 2026 年 11 月附录 B 和课程标准核对',no:'已有报考或通过结果'}},is('route','other'))
 opt('school','附录 B 院校（仅在本机选择）',{values:{...Object.fromEntries(appendix.map(s=>[s.id,s.id])),other:'未列出或不确定'}})
 opt('awardName','验光学位或文凭',{values:{...awards,other:'其他或待核'}})
 opt('gradYear','授予年份',{unit:'年',max:2100})
 opt('uk','已核 GOC 认可、注册前年度及 College of Optometrists 专业考试',{},p=>on(p)&&p[prefix+'school']?.startsWith('UK · '))
 opt('acoe','已核毕业时 ACOE 认可状态',{},p=>on(p)&&/^(USA|Canada) · /.test(p[prefix+'school']))
 opt('years','全日制验光学习年数',{unit:'年',step:0.01,max:50})
 opt('supervised','三年课程后的督导临床实践',{unit:'个月',max:960},p=>on(p)&&+p[prefix+'years']<4)
 opt('origin','当地注册要求的专业考试',{values:{none:'不要求',passed:'已通过',no:'未完成或待核'}})
 const review=p=>on(p)&&!optometryReport(p)?.listed
 opt('formal','正式授课总时数',{unit:'小时',max:60000,step:0.01},review)
 opt('clinicalStudy','课程内督导临床训练（全日制等值学年）',{unit:'年',max:50,step:0.01},review)
 opt('quality','已核院校和资格层级、基础及生物医学、光学、视科学和眼病课程',{},review)
 opt('patientsStudy','主要直接接触多类患者，多数时间自主决策并由资深临床教师复核',{},review)
 opt('local','已核原资格能否取得当地独立执业注册',{},review)
}
export function optometryReport(p){
 const get=k=>p[prefix+k]
 if(get('route')!=='other'||get('plan')!=='yes')return null
 const school=appendix.find(s=>s.id===get('school')),key=get('awardName'),year=+get('gradYear')
 const issues=[],matches=school?.programs.filter(v=>v.key===key)||[]
 const validYear=Number.isInteger(year)&&year>=1900&&year<=2100
 const found=validYear&&matches.some(v=>v.from&&v.from<=year&&(!v.until||year<=v.until))
 const uncertain=matches.some(v=>!v.from)||matches.length>1||school?.region==='South Africa'&&year<1980
 const listed=found&&!uncertain
 if(!validYear)issues.push('请核实授予年份')
 if(uncertain)issues.push('附录年份缺失、重叠或与地区限制冲突，请向 OCANZ 核实')
 if(school?.region==='UK'&&get('uk')!=='yes')issues.push('须核英国认可、注册前年度及专业考试')
 if(['USA','Canada'].includes(school?.region)&&get('acoe')!=='yes')issues.push('须核 ACOE 认可')
 if(!['none','passed'].includes(get('origin')))issues.push('须核当地专业考试')
 const years=+get('years')
 if(!(years>=4&&years<=50||years===3&&+get('supervised')>=12&&+get('supervised')<=960))issues.push('核对至少四年学习或三年学习后一年督导临床实践')
 if(!listed){
  if(!(+get('formal')>=2000&&+get('formal')<=60000))issues.push('正式授课未核足 2000 小时')
  if(!(+get('clinicalStudy')>=1&&+get('clinicalStudy')<=50))issues.push('课程内临床训练未核足一个全日制等值学年')
  for(const [k,l] of [['quality','院校、层级及课程内容'],['patientsStudy','临床训练内容与督导'],['local','原资格独立注册范围']])if(get(k)!=='yes')issues.push('待核 · '+l)
 }
 return {listed,issues,programs:school?.programs||[]}
}
export function optometryView(parent,r,{make,section}){
 const box=section(parent,'OCANZ · COE 报考资格参考',true)
 make(box,'p',r.listed?'院校、学历及年份与附录条目相符，仍需核对原件和附加要求。':'未确认附录直接对应，请核实原表及 Form 3 个别评估。')
 for(const v of r.programs)make(box,'p',v.award+' · '+(v.from?v.from+(v.until?' – '+v.until:' 年起'):'起始年份待核'))
 for(const issue of r.issues)make(box,'p',issue,'warn')
 make(box,'small','这里只检查报考条件。取得移民评估另需澳洲注册或完整 COE 通过结果。')
}
