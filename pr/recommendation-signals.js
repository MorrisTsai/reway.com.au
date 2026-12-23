// Submission-only policy. A field of study or sector does not establish a
// specialisation. The independent occupation directory still accepts broad terms.
const broad=new Set(('nurse nurses aged primary secondary retail industry administrative general assistant agricultural agriculture livestock crops farmer farming farm health healthcare medical science scientific education hospital nursing marketing advertising communication communications relations manufacturing public information building construction research social sales clinical human transport financial finance community care security training administration administrative technology industrial engineering environment business economics accounting management commerce software data computer computers food mining service services support travel school management enterprise design manager analyst assistant officer specialist technician professional worker associate coordinator consultant supervisor director staff employee senior junior registered general national australian international customer clients client industry team field professional studies degree bachelor masters diploma teacher teaching laboratory legal project engineer systems hospital engineering technician professional technical delivery coordinator student patients patient graduate development qualifications qualification '+ 
 '信息技术 资讯科技 資訊科技 注册护士 註冊護士 护理 护士 医疗 醫療 農業 農場 會計 護理 護士 健康 学历 市场营销 市場營銷 行销 市场行销 营销 設計 會計學 健康 医院 临床 教育 学校 老师 工程 技术 设计 农业 科学 商业 商务 管理 管理人员 经济 销售 研究 电脑 信息 计算机 软件 计算机科学 数据 工业 市场 金融 运输 社区 会计 建筑 企业 服务 运营 培训 物流 助理 员工 人员 经理 主管 专员 专家 顾问 技术员').split(/\s+/))
const prompts=[
 [/\b(?:agricultur\w*|livestock|farm(?:ing)?|crops?|horticultur\w*)\b|[农農][业業场場]|畜牧|种植|種植/,'请补充作物或牲畜种类，以及你实际负责的种植、繁育、试验或经营工作。'],
 [/\b(?:health\w*|medical|nurs\w*|hospital|clinical|patient\w*|care)\b|健康|医疗|醫療|護理|護士|护理|护士|医院|临床/,'请补充实际岗位、所在科室、服务对象和日常职责。还没有工作经验时，可补充专业方向和实习内容。'],
 [/\b(?:comput\w*|data|software|cyber|security|information technology|ict)\b|软件|数据|电脑|计算机|信息技术/,'请说明做过的项目、使用的工具和个人负责的部分，例如开发接口、调试程序或分析数据。'],
 [/\b(?:finance|financial|accounting|commerce|banking)\b|金融|会计|财务/,'请说明实际处理的账务、报表、税务、审计或投资工作，以及承担的责任。'],
 [/\b(?:marketing|advertising|sales|public relations)\b|营销|销售|公关|广告/,'请说明主要工作是客户销售、广告投放、市场调研还是品牌策划，以及具体负责的任务。'],
 [/\b(?:education|teacher|teaching|school)\b|教学|学校|教育/,'请补充所教学科、学生年龄和实际授课或实习内容。'],
 [/\b(?:engineer\w*|construction|building|manufacturing)\b|工程|建筑|制造/,'请补充工程专业、项目类型和实际负责的设计、施工、检测或维护工作。']
]
export function suggestionPrompt(text){
 return prompts.find(([re])=>re.test(text))?.[1]||'请补充实际职位、做过的具体任务或所学专业的核心课程。'
}
export function weakTerm(term,row){
 if(term.weight===160)return false
 const word=term.word
 if(broad.has(word))return true
 // Latin fragments automatically derived from a title are not duties.
 return term.weight===35&&/^[a-z]+$/.test(word)&&row.name.toLowerCase().split(/[^a-z]+/).includes(word)
}

