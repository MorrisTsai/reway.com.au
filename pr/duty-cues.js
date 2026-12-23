import {clean} from './search.js'

// Retrieval features only. Each line describes a field and an independent
// activity. Require both in one job. Terms never change verified service.
const groups=[
 ['241111',/early childhood|preschool|pre school|kindergarten|eylf|children aged [2345]|幼儿园|学龄前|幼教/,/play based|through play|learning (?:activities|outcomes|programs)|plan(?:ning)? activities|child development|幼儿教学|游戏教学|幼儿发展|设计活动/],
 ['241411',/years? (?:7|8|9|10|11|12)\b|secondary school|high school|中学|高中|初中|国中/,/teach(?:ing)? (?:math(?:s|ematics)?|science|english|history|physics|chemistry)|lesson plans?|assess students?|grading exams?|编写教案|批改作业|教授数学|授课/],
 ['242111',/undergraduate|postgraduate|doctoral students?|university|大学|本科生|研究生/,/deliver(?:ing|ed)? lectures?|publish(?:ed|ing)? (?:academic )?research|supervis(?:e|ing) (?:research|theses)|教授课程|指导论文|发表论文|学术研究/],
 ['233211',/road (?:layouts?|design|alignments?|networks?)|highway design|civil infrastructure|bridge design|道路设计|设计道路|公路设计|桥梁设计|道路规划/,/stormwater|drainage|pavement|hydraulic calculations?|排水|路面结构|雨水管|水力计算/],
 ['312211',/civil (?:engineering )?drawings?|road (?:plans?|drawings?)|drainage drawings?|土木施工图|道路施工图|排水图/,/autocad|civil 3d|cad drafting|drafting|绘制|制图/],
 ['233512',/mechanical (?:components?|systems?|assemblies)|machine design|machinery|机械零件|机械部件|机械系统/,/thermal analysis|stress analysis|prototyp(?:e|ing)|finite element|mechanical design|热分析|应力分析|有限元|原型测试/],
 ['133111',/building projects?|construction (?:projects?|sites?|contracts?)|commercial construction|建筑项目|营建工程|建筑工程/,/manage (?:budgets?|contractors?)|coordinat(?:e|ing|ed) subcontractors?|construction schedules?|统筹施工|管理分包商|施工进度|管理预算/],
 ['232111',/architectural (?:drawings?|designs?|plans?)|building designs?|建筑设计|建筑图/,/planning applications?|building permits?|design briefs?|spatial planning|building designs?|空间规划|规划申请|建筑许可|设计方案/],
 ['351311',/menus?|menu planning|菜单|菜谱/,/kitchen (?:staff|stock|operations)|food preparation|costing dishes|food costs?|supervis(?:e|ing) cooks|食材成本|厨房管理|厨房库存|备料|烹饪/],
 ['331212',/timber|wooden beams?|lumber|木材|木料/,/roof frames?|wooden frames?|wall frames?|floor joists?|roof trusses|木框架|木结构|屋顶框架|屋架|木梁/],
 ['261313',/software architecture|system architecture|distributed systems?|microservices?|软件架构|系统架构|微服务|分布式系统/,/backend services?|code reviews?|review(?:ing|ed)? code|apis?|unit tests?|后端服务|代码审查|程式码审查|单元测试/],
 ['261312',/writ(?:e|ing) code|wrote code|programming|application code|编写代码|撰写程式码|撰写代码|开发程式|程序编码/,/debug(?:ging)?|maintain(?:ed|ing)? (?:web |mobile )?applications?|fix(?:ing|ed)? bugs?|维护应用|除错|调试|修复错误/],
 ['261111',/user requirements?|business requirements?|requirements gathering|用户需求|使用者需求|业务需求/,/functional specifications?|business processes|process (?:maps?|modelling)|user stories|业务流程|功能规格|流程建模|用户故事/],
 ['221111',/financial statements?|balance sheets?|general ledger|财务报表|总账|资产负债表/,/bank reconciliation|reconcil(?:e|ing|ed) (?:bank|accounts?)|journal entries|month end close|银行对账|银行对帐|会计分录|月结/],
 ['272511',/psychosocial assessments?|family violence|child protection|心理社会评估|儿童保护|家庭暴力/,/case management|community referrals?|family support|counselling|个案管理|社区转介|家庭支持/],
 ['252511',/musculoskeletal|movement assessment|assess movement|post operative mobility|肌肉骨骼|动作评估|运动功能评估/,/rehabilitation|exercise prescription|therapeutic exercises?|manual therapy|复健|康复训练|运动处方|徒手治疗/],
 ['253111',/family practice|general practice clinic|primary care clinic|家庭医学|家庭诊所|全科门诊/,/manag(?:e|ing|ed) chronic (?:diseases?|illness(?:es)?|conditions?)|diagnos(?:e|ing) and treat|prescrib(?:e|ing) medication|慢性病管理|诊断治疗|开具处方/],
 ['254412',/nursing care|nursing assessments?|nursing plans?|护理评估|护理计划|护理服务/,/aged care residents?|elderly patients?|nursing home residents?|养老院|长照机构|老年患者/],
 ['225113',/marketing campaigns?|marketing strategy|品牌营销|行销策略|营销活动/,/market research|consumer behaviour|competitor analysis|campaign performance|市场调研|市场调查|消费者行为|竞品分析/],
 ['261314',/test cases?|test automation|测试用例|自动化测试/,/software defects?|regression testing|bug reports?|回归测试|软件缺陷/],
 ['262112',/security incidents?|cyber threats?|网络威胁|资安事件/,/risk assessments?|incident response|security monitoring|事件响应|风险评估|安全监控/],
 ['261211',/interactive multimedia|multimedia content|互动多媒体|多媒体内容/,/animations?|interactive graphics|video editing|动画制作|互动图形/],
 ['233311',/power distribution|electrical power systems?|high voltage|电力系统|配电系统|高压电/,/load flow|protection relays?|substation design|继电保护|变电站设计|潮流计算/],
 ['233214',/steel structures?|reinforced concrete|structural frames?|钢结构|钢筋混凝土/,/structural analysis|load calculations?|seismic design|结构分析|荷载计算|抗震设计/],
 ['233212',/soil mechanics|soil investigation|geotechnical investigation|土力学|岩土勘察/,/foundation design|slope stability|bearing capacity|地基设计|边坡稳定|承载力/],
 ['351111',/bread dough|yeast dough|sourdough|面包面团|酸种面包/,/fermentation|proofing|bake bread|baking bread|发酵|烘烤/],
 ['351112',/pastries|pastry dough|cakes|蛋糕|西点/,/icing|decorating|chocolate work|pastry cream|裱花|奶油装饰/]
]
const exclude=/\b(?:not|never|no|without|training course|student (?:placement|internship|project)|internship|trainee|assisting|shadowing|assisted|volunteer|recruitment|vacancy|job description|job advertisement|job requirements|job wanted|seeking|coursework|course outline|responsibilities include working with|aspiring|hiring|worked with|work alongside|collaborat(?:e|ed|ing) with|support(?:ed|ing) (?:a|the) team|colleagues? who|my (?:supervisor|manager|colleague)|team responsible for|reporting to|unpaid)\b|同事负责|主管负责|他人负责|未曾|没有|并非|未负责|不负责|不涉及|未参与|协助|实习|课程|招聘|求职|无薪|志愿者/i
const extra={製:'制',帳:'账',銀:'银',錯:'错',單:'单',廚:'厨',碼:'码',層:'层',務:'务',學:'学',腳:'脚',個:'个',風:'风',項:'项',進:'进',財:'财',預:'预',程:'程',築:'筑',護:'护',後:'后',體:'体',課:'课',職:'职',擬:'拟',責:'责',寫:'写',險:'险'}
const rules=groups.map(([code,...fields])=>[code,...fields.map(re=>new RegExp('(?<![a-z0-9])(?:'+re.source+')(?![a-z0-9])','i'))])
export function dutySuggestions(entries,rows,matches){
 const eligible=new Map(rows.filter(x=>x.authorities.length&&!x.conflict).map(x=>[x.code,x]))
 for(const [i,job] of entries.entries()){
  if(job.invalid||job.detached||!job.body)continue
  const text=clean(job.body).replace(/[\u3400-\u9fff]/g,c=>extra[c]||c)
  if(exclude.test(text)||/\b(?:neither|excluding|excluded|except|course project|job advert|intern|voluntary|shadowed)\b|不曾|不包含|见习|观察同事/.test(text))continue
  for(const [code,field,activity] of rules){
   const row=eligible.get(code)
   if(!row||matches.get(row.i)?.dutyCue||matches.get(row.i)?.roleCue)continue
   const first=text.match(field)
   if(!first)continue
   const other=text.replace(field,' ').match(activity)
   if(!other||first[0]===other[0])continue
   const m=matches.get(row.i)||{row,titles:[],hits:[],score:0}
   m.dutyCue={job:job.undated?null:i+1,terms:[first[0],other[0]]}
   m.hits=[...new Set([...m.hits,...m.dutyCue.terms])]
   matches.set(row.i,m)
  }
 }
}
