// Search evidence only. The words below are related study and practice areas,
// not accredited programs or automatic equivalence decisions.
const subjectFamilies=`
1111 1112 executive leadership|corporate governance|strategic management|高管|企业战略
1113 legislative drafting|parliamentary procedure|立法
1211 aquaculture|fish farming|水产养殖
1212 1214 1216 agronomy|crop science|horticulture|agricultural production|园艺|农学
1213 animal husbandry|livestock|beekeeping|animal production|畜牧
1311 2251 marketing|advertising|market research|consumer behaviour|brand management|市场营销|广告
1321 5121 business administration|office administration|行政管理
1322 financial management|financial accounting|finance|财务管理
1323 2231 human resources|industrial relations|recruitment|人力资源
1324 public policy|policy analysis|公共政策
1325 research management|research methods|研发管理
1331 construction management|project scheduling|施工管理
1332 engineering management|engineering design|工程管理
1333 international trade|customs|进出口
1334 1335 manufacturing|production planning|生产管理
1336 procurement|supply chain|logistics|供应链|采购
1341 4211 early childhood|child care|child development|childcare|幼儿教育|托育
1342 5122 health administration|health management|卫生管理
1343 1344 educational leadership|education management|教育管理
1351 information systems management|it governance|ict strategy|it management|信息系统管理
1391 1392 4411 military science|defence studies|军事
1399 administration|management studies|行政
1411 restaurant management|food and beverage|catering|餐饮管理
1412 1413 1414 1419 4314 hospitality management|hotel management|accommodation services|酒店管理
1421 6392 retail management|merchandising|零售
1491 leisure management|recreation management|休闲管理
1492 5411 customer service|contact centre|call centre|客服
1493 event management|conference planning|会展
1494 fleet management|transport logistics|运输管理
1499 operations management|运营管理
2111 performing arts|acting|dance|表演
2112 music|musical composition|音乐
2113 photography|摄影
2114 fine arts|visual arts|sculpture|美术
2121 2123 film production|screen production|cinematography|broadcasting|theatre|影视
2122 creative writing|publishing|出版
2124 journalism|news reporting|copywriting|新闻
2211 accounting|accountancy|financial reporting|bookkeeping|tax law|会计|财务报表
2212 auditing|assurance|corporate governance|treasury|审计
2221 2222 2223 financial markets|securities|portfolio management|investment|金融|投资
2232 ict training|computer education|信息技术教学
2233 instructional design|workplace training|adult learning|职业培训
2241 statistics|actuarial|data science|data analysis|quantitative methods|统计|数据分析
2242 records management|archival studies|档案
2243 economics|econometrics|经济学
2244 intelligence analysis|情报分析
2245 land economics|property valuation|地产估价
2246 library science|librarianship|图书馆
2247 management consulting|organisational change|business processes|管理咨询
2249 information management|信息管理
2252 technology sales|ict sales|技术销售
2253 public relations|strategic communication|公共关系
2254 sales management|technical sales|销售管理
2311 aviation|flight training|aeronautics|航空
2312 maritime|navigation|marine engineering|nautical|航海
2321 3121 architecture|architectural design|建筑设计
2322 surveying|geodesy|cartography|gis|hydrography|测绘
2323 fashion design|industrial design|textile design|工业设计|服装设计
2324 visual communication|graphic design|interactive design|game design|animation|multimedia|平面设计|动画|多媒体
2325 interior design|室内设计
2326 urban planning|town planning|regional planning|城市规划
2331 chemical engineering|process engineering|化工
2332 3122 civil engineering|structural engineering|geotechnical|quantity surveying|土木工程|工程造价
2333 3123 electrical engineering|power systems|电气工程
2334 3124 electronics|electronic engineering|电子工程
2335 3125 mechanical engineering|mechatronics|industrial engineering|机械工程
2336 mining engineering|petroleum engineering|采矿
2339 engineering design|biomedical engineering|aeronautical engineering|工程设计
2341 3111 agricultural science|agronomy|forestry|农学
2342 chemistry|food science|化学
2343 environmental science|ecology|conservation|环境科学
2344 geology|geophysics|earth science|地质
2345 biology|biochemistry|molecular biology|microbiology|生物
2346 medical laboratory|pathology|laboratory medicine|医学检验
2347 3613 veterinary|animal health|兽医
2349 physics|natural science|物理
2411 early childhood|preschool|幼教|幼儿教育
2412 primary education|primary teaching|小学教育
2413 middle school|middle years|中学教育
2414 secondary education|secondary teaching|中学教育
2415 special education|inclusive education|special needs|特殊教育
2421 higher education|university teaching|高等教育
2422 vocational education|vocational training|职业教育
2491 education policy|curriculum|教育政策
2492 pedagogy|tuition|教学法
2493 tesol|applied linguistics|english language teaching|英语教学
2511 dietetics|nutrition|营养
2512 diagnostic imaging|medical radiation|radiography|sonography|医学影像
2513 occupational health|environmental health|职业健康
2514 optometry|vision science|验光
2515 pharmacy|pharmacology|药学
2519 health promotion|public health|公共卫生
2521 chiropractic|osteopathy|脊医
2522 chinese medicine|acupuncture|中医|针灸
2523 4112 dentistry|dental|oral health|牙科|口腔
2524 occupational therapy|作业治疗
2525 physiotherapy|physical therapy|物理治疗
2526 podiatry|足病
2527 audiology|speech pathology|speech therapy|听力学|言语治疗
2531 general practice|clinical medicine|全科医学
2532 anaesthesia|anesthesia|麻醉
2533 internal medicine|specialist medicine|内科
2534 psychiatry|精神医学
2535 surgery|surgical|外科
2539 medicine|clinical practice|医学
2541 midwifery|助产
2542 2543 2544 4114 nursing|clinical care|patient care|护理
2611 business analysis|systems analysis|requirements engineering|系统分析
2612 web development|multimedia|interactive media|网页开发|多媒体
2613 programming|software engineering|application development|computer science|程序设计|软件工程
2621 network security|cyber security|information security|database management|network administration|信息安全|数据库
2631 computer networks|network engineering|computer networking|data communications|计算机网络
2632 software testing|quality assurance|technical support|system validation|系统测试
2633 telecommunications|communications engineering|电信
2711 2712 2713 law|legal studies|litigation|法律
2721 counselling|counseling|心理咨询
2722 theology|religious studies|神学
2723 psychology|心理学
2724 archaeology|social science|anthropology|考古
2725 social work|社会工作
2726 community development|community arts|社区发展
3112 medical technology|clinical laboratory|医学技术
3113 inspection|quality inspection|检验
3114 laboratory science|laboratory techniques|实验室
3126 occupational safety|workplace safety|安全检查
3129 engineering technology|工程技术
3131 information technology|technical support|computer hardware|技术支持
3132 telecommunications|radio communications|电信
3211 automotive electrical|automotive electronics|汽车电气
3212 automotive mechanics|automotive technology|diesel engines|汽车维修
3221 blacksmithing|forging|锻造
3222 3223 sheet metal|metal fabrication|welding|焊接
3231 aircraft maintenance|avionics|飞机维修
3232 fitting and turning|machining|mechanical fitting|机械加工
3233 engraving|precision engineering|雕刻
3234 patternmaking|toolmaking|模具
3241 3242 3243 vehicle body repair|automotive refinishing|panel beating|车身维修
3311 bricklaying|masonry|砌筑
3312 carpentry|joinery|木工
3321 flooring|floor finishing|地板施工
3322 painting and decorating|涂装
3331 glazing|玻璃安装
3332 plastering|抹灰
3333 3334 tiling|roofing|铺砖
3341 plumbing|drainage|gas fitting|管道安装
3411 electrical installation|electrotechnology|wiring|电工
3421 refrigeration|air conditioning|制冷
3422 power distribution|electricity supply|输配电
3423 electronics repair|equipment maintenance|电子维修
3424 telecommunications cabling|布线
3511 baking|patisserie|pastry|bakery|烘焙
3512 butchery|meat processing|肉类加工
3513 3514 commercial cookery|culinary arts|kitchen management|food preparation|烹饪
3611 animal training|animal care|动物护理
3612 shearing|羊毛
3621 floristry|花艺
3622 3623 3624 3625 3627 horticulture|landscaping|arboriculture|irrigation|园艺
3911 hairdressing|美发
3921 3922 3923 printing|prepress|印刷
3931 3932 3933 textiles|fashion technology|upholstery|纺织
3941 3942 cabinet making|furniture making|woodworking|家具
3991 boat building|船舶制造
3992 plant operations|chemical processing|化工操作
3993 museum studies|gallery operations|博物馆
3994 jewellery|goldsmithing|珠宝
3995 broadcasting|transmission systems|广播
3996 signwriting|signage|标牌
3999 specialist trades|专业技工
4111 paramedicine|emergency medical|急救
4113 diversional therapy|recreation therapy|康乐治疗
4115 indigenous health|aboriginal health|原住民健康
4116 massage therapy|按摩
4117 community services|youth work|social welfare|社区服务
4412 emergency services|firefighting|消防
4413 investigation|policing|刑侦
4422 security management|安保
4511 beauty therapy|美容
4512 driver education|驾驶培训
4513 funeral services|殡葬
4514 tour guiding|导游
4516 tourism|travel services|旅游
4517 cabin crew|客舱服务
4518 first aid|急救培训
4523 4524 sports coaching|physical education|体育
5111 contract management|project administration|合同管理
5211 executive support|秘书
5212 legal administration|法律秘书
5991 conveyancing|property law|产权转让
5992 court administration|法庭
5996 insurance investigation|claims management|保险调查
5999 clinical coding|health information|临床编码
6111 auctioneering|拍卖
6112 insurance|保险
6121 business brokerage|商业经纪
6392 purchasing|采购
`
export const topics={}
for(const line of subjectFamilies.trim().split('\n')){
 const [,ids,words]=line.match(/^((?:\d{4} )+)(.*)$/)
 for(const id of ids.trim().split(' '))topics[id]=words.split('|')
}

