// Shortlist only. Both signals must be present in the same dated work record.
// No inference of accreditation, paid months or a residual "nec" classification.
const pairs=[
 ['261313',/\b(?:back[ -]?end|full[ -]?stack|software development|platform|server[ -]?side) engineer\b|[後后]端工程[師师]|全[棧栈]工程[師师]/i,/\b(?:apis?|microservices?|distributed systems?|software architecture|service architecture|server applications?)\b|微服[務务]|分[散布]式系[統统]|軟體架構|软件架构/i],
 ['261312',/\b(?:application|applications|web|app|mobile|front[ -]?end|back[ -]?end) developer\b|[應应]用(?:程式|程序)?[開开][發发](?:人[員员]|工程[師师])|程式設計師/i,/\b(?:cod(?:e|ing)|programming|applications?|websites?|debugging|web apps?)\b|程式[碼码]|代[碼码]|[編编]程|[維维][護护]網站|维护网站/i],
 ['261111',/\b(?:it business|business systems?|business process|functional) analyst\b|[資资]訊商[業业]分析[師师]|系[統统]需求分析[師师]/i,/\b(?:requirements?|process modelling|process mapping|user stories|functional specifications?)\b|需求|流程建模/i],
 ['233211',/\b(?:civil design|infrastructure|highway|roads?|drainage|water resources|design) engineer\b|(?:道路|排水|公路|土木設計|土木设计)工程[師师]/i,/\b(?:civil infrastructure|roads?|highways?|stormwater|bridges?|drainage|pavements?)\b|道路|橋梁|桥梁|排水|路面/i],
 ['312211',/\b(?:civil|structural) (?:cad )?(?:drafter|draftsman|draftsperson|cad technician)\b|土木(?:製圖|制图|繪圖|绘图)[師师員员]/i,/\b(?:drawings?|plans?|autocad|civil 3d|detailing)\b|施工[圖图]|[繪绘][圖图]/i],
 ['233512',/\b(?:mechanical design (?:engineer|specialist)|machine design engineer|mechanical systems engineer)\b|機械設計工程師|机械设计工程师/i,/\b(?:machine(?:ry)?|prototypes?|mechanisms?|mechanical components?|thermal systems?|hvac|rotating equipment)\b|機械零件|机械零件|原型|熱流|热流/i],
 ['133111',/\b(?:building project|construction delivery|construction projects?|site project) manager\b|(?:營建|建築|建筑|施工)(?:專案|项目)[經经]理/i,/\b(?:subcontractors?|construction (?:schedules?|budgets?)|building sites?|site works?|construction sites?)\b|分包商|施工[進进]度|工地/i],
 ['241411',/\b(?:high school|secondary|senior school)\b(?: [a-z]+){0,4} teacher\b|(?:高中|中學|中学|國中|初中)(?:.{0,6})?(?:老[師师]|教[師师])/i,/\b(?:lesson plans?|teaching|curriculum|assessments?|grading|years? (?:[7-9]|1[012]))\b|教案|[授教][課课]|批改|教學|教学/i],
 ['241111',/\b(?:kindergarten|pre[ -]?school|early childhood) (?:teacher|educator)\b|幼[兒儿][園园](?:老[師师]|教[師师])/i,/\b(?:teaching|curriculum|play|lesson plans?|child development)\b|教案|教學|教学|遊戲|游戏/i],
 ['242111',/\b(?:lecturer|university teaching fellow|assistant professor|associate professor)\b|大[學学](?:助理教授|副教授|講師|讲师)/i,/\b(?:undergraduates?|postgraduates?|university courses?|academic research|lectures?|research publications?)\b|本科生|研究生|[學学][術术]研究|[論论]文/i],
 ['253111',/\b(?:family doctor|family physician|family medicine physician|gp)\b|家庭[醫医][師师生]|家[醫医]科[醫医][師师]/i,/\b(?:primary care|chronic (?:disease|illness|condition)s?|preventive care|general practice|family practice)\b|基[層层][醫医][療疗]|慢性病|家庭[醫医][學学]/i],
 ['254412',/\b(?:aged care rn|rn|registered nurse)\b|[註注][冊册][護护][士理]|[護护]理[師师]/i,/\b(?:aged care|elderly residents?|geriatric nursing|nursing homes?)\b|長照|长照|老年[護护]理|養老院|养老院/i],
 ['272511',/\b(?:clinical social worker|hospital social worker|social work practitioner)\b|社工[師师]/i,/\b(?:psychosocial|case management|family support)\b|個案管理|个案管理|家庭[訪访][視视]/i],
 ['221111',/\b(?:financial|general ledger) accountant\b|財務會計|财务会计/i,/\b(?:financial statements?|reconciliations?|general ledger)\b|[財财][務务][報报]表|[銀银]行[對对][帳账]/i],
 ['232111',/\b(?:registered architect|architectural designer)\b|建[築筑][設设][計计][師师]/i,/\b(?:building plans?|architectural drawings?|building designs?)\b|建[築筑][圖图]|建[築筑]空[間间]/i],
 ['351311',/\b(?:sous[ -]chef|head chef|chef de partie)\b|副主[廚厨]/i,/\b(?:menus?|food preparation|kitchen staff|kitchen operations)\b|菜[單单]|[廚厨]房管理/i],
 ['331212',/\b(?:framing carpenter|finish carpenter|formworker)\b|木作[師师]傅/i,/\b(?:timber|roof frames?|formwork|framing)\b|木[結结][構构]|屋頂框架|屋顶框架/i],
 ['252511',/\bphysical therapist\b|物理治[療疗][師师]/i,/\b(?:rehabilitation|movement|therapeutic exercise)\b|復健|复健|康復|康复/i]
]
const excluded=/\b(?:not|never|assistant(?! professor)|student|intern|trainee|placement|recruiter|recruiting|recruitment|vacancy|seeking|aspiring|coursework|volunteer|shadowing|training to be|supervising a|managed a team of|supporting (?:a|the)|working with|reports? to|shadowed|under supervision of|assisting|helping|hiring|recruited|mentoring|supervisor of|training a|team of)\b|未曾|未[擔担]任|並非|并非|[實实][習习]|助理[醫医][師师]|招聘|招募|協助|协助|志願者|志愿者/i
export function roleSuggestions(entries,rows,matches){
 const byCode=new Map(rows.filter(x=>x.authorities.length&&!x.conflict).map(x=>[x.code,x]))
 for(const [index,j] of entries.entries()){
  if(j.invalid||j.detached||!j.title||!j.body||excluded.test(j.title)||!j.body.includes(j.title))continue
  for(const [code,title,task] of pairs){
   const row=byCode.get(code)
   if(!row||matches.get(row.i)?.roleCue)continue
   const hit=j.title.match(title)
   if(!hit||hit.index>60||/\b(?:manager of|managed|worked alongside|collaborated with|led|trained|taught|supported|supervised|supervising|for|alongside)\b|支援|輔導|辅导|管理|指導|指导/i.test(j.title.slice(0,hit.index)))continue
   const duties=j.body.replace(j.title,j.title.replace(title,' '))
   const activity=duties.split(/[·;；。]/).filter(s=>!excluded.test(s)).join(' ').match(task)
   if(!activity)continue
   const m=matches.get(row.i)||{row,hits:[],titles:[],score:0}
   m.roleCue={job:index+1,title:hit[0],activity:activity[0]}
   m.hits=[...new Set([...m.hits,hit[0],activity[0]])]
   matches.set(row.i,m)
  }
 }
}

export function specialtyQuestions(work,visible){
 const hints=[]
 const text=work.join('\n')
 const listed=authority=>visible.some(x=>x.authorities.includes(authority)&&!/\bnec$/i.test(x.name))
 if(!listed('ANMAC')&&/\b(?:registered nurse|rn)\b|[註注][冊册][護护]士|[護护]理[師师]/i.test(text))
  hints.push({query:'Registered Nurse',message:'请补充所在科室、服务对象和护理职责，例如老年护理或急诊。仅凭注册护士职称，无法判断应选哪个专科或其他类别。'})
 if(!listed('MedBA')&&/\b(?:medical doctor|medical practitioner|clinician|physician|doctor)\b|[醫医][生師师]/i.test(text))
  hints.push({query:'医生',message:'请补充执业注册类别、科室、培训阶段和具体诊疗职责。仅凭医生职称，无法判断应选哪个专科或其他类别。'})
 return hints
}
