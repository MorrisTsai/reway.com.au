// Local course retrieval vocabulary, not a prescribed list of accredited
// subjects. Never use these associations as titles, duties or competency IDs.
const areas={
 airframe:'飞行器结构|aircraft structures|airframe design|aeroelasticity|飛機結構|飞机结构|航空器结构|航空器結構',
 flight:'飞行与推进|flight mechanics|flight dynamics|aircraft propulsion|aerodynamics|飛行力學|飞行力学|空氣動力學|空气动力学',
 farm:'农业机械|agricultural machinery|farm machinery|precision agriculture engineering|農業機械|农业机械',
 irrigation:'灌溉与排水|irrigation engineering|irrigation system design|agricultural drainage|灌溉工程|灌溉系统设计|灌溉系統設計',
 devices:'医疗设备|biomedical instrumentation|medical device design|biomedical electronics|生醫儀器|生物医学仪器|醫療器材設計|医疗器械设计',
 bio:'生物力学与材料|biomechanics|biomaterials|tissue engineering|生物力學|生物力学|生醫材料|生物材料|組織工程|组织工程',
 testing:'工程检测|non destructive testing|nondestructive testing|engineering materials testing|材料試驗|材料试验|非破壞檢測|无损检测',
 instruments:'工程量测|engineering metrology|instrument calibration|engineering measurement systems|工程量測|工程测量技术|儀器校正|仪器校准',
 reactor:'化学反应工程|chemical reaction engineering|reactor design|reaction kinetics|化學反應工程|化学反应工程|反應器設計|反应器设计',
 process:'化工过程|chemical process design|separation processes|mass transfer|transport phenomena|傳送現象|传递现象|化工原理|分離程序|分离过程',
 structure:'结构分析与设计|structural engineering|structural analysis|structural mechanics|structural dynamics|reinforced concrete design|design of concrete structures|steel structures|bridge engineering|結構工程|结构工程|結構分析|结构分析|結構力學|结构力学|鋼結構|钢结构|桥梁工程|橋梁工程',
 geo:'岩土与基础|geotechnical engineering|soil mechanics|rock mechanics|foundation engineering|geomechanics|岩土工程|大地工程|土壤力學|土力学|基礎工程|基础工程|岩石力學|岩石力学',
 water:'水利与水文|water resources engineering|hydraulic engineering|engineering hydrology|hydrology and hydraulics|stormwater management|水利工程|工程水文|水力工程',
 roads:'道路与交通|transport engineering|transportation engineering|transport planning|transportation planning|traffic engineering|highway design|pavement design|road design|道路設計|道路设计|交通工程|運輸工程|运输工程|交通規劃|交通规划',
 civil:'土木工程设计|civil engineering design|civil engineering construction|civil infrastructure design|construction engineering|土木工程設計|土木工程设计|土木施工',
 civilcad:'土木制图|civil drafting|civil cad|civil engineering drawing|structural detailing|civil 3d|土木製圖|土木制图|結構製圖|结构制图',
 power:'电力系统|power systems|power system analysis|high voltage engineering|power transmission|power distribution|power electronics|電力系統|电力系统|高電壓工程|高电压工程|電力電子|电力电子',
 machines:'电机与驱动|electrical machines|electric machines|electric drives|motor control systems|電機機械|电机学|電力拖動|电力拖动',
 electriccad:'电气制图|electrical drafting|electrical schematic design|electrical drawing|wiring diagrams|電氣製圖|电气制图|配線圖|接线图',
 pcb:'电子制图与布板|electronics drafting|electronic schematic design|pcb design|printed circuit board design|pcb layout|電子製圖|电子制图|印刷電路板|印制电路板',
 circuits:'电子电路|analog electronics|analogue electronics|digital electronics|electronic circuit design|analog circuits|digital circuits|microelectronics|integrated circuit design|電子電路|电子电路|數位電路|数字电路|類比電路|模拟电路|微電子|微电子',
 embedded:'嵌入式系统|embedded systems|microprocessor systems|fpga design|嵌入式系統|嵌入式系统|微處理機|微处理器系统',
 leadership:'工程组织管理|engineering leadership|engineering management|engineering strategy|engineering governance|工程管理|工程領導|工程领导',
 delivery:'工程项目决策|engineering project management|engineering economics|engineering risk management|工程專案管理|工程项目管理|工程經濟|工程经济',
 integrated:'跨领域工程|systems engineering design|mechatronics engineering|robotics engineering|機電整合工程|机电一体化工程|機器人工程|机器人工程',
 applied:'工程技术实践|engineering technology|applied engineering design|engineering prototyping|工程技術實務|工程技术实践|工程原型設計|工程原型设计',
 environment:'环境与污染控制|environmental engineering|air pollution control|waste management engineering|environmental remediation|環境工程|环境工程|空氣污染防制|大气污染控制',
 waste:'水处理|water treatment|wastewater treatment|wastewater engineering|污水處理|污水处理|廢水處理|废水处理',
 ground:'地下工程|slope stability|ground improvement|earth retaining structures|tunnelling engineering|邊坡穩定|边坡稳定|地盤改良|地基处理',
 industrial:'工业系统优化|industrial engineering|operations research|production planning and control|manufacturing systems|作業研究|运筹学|工業工程|工业工程|生產計畫與控制|生产计划与控制',
 quality:'制造质量|statistical process control|quality engineering|reliability engineering|品質工程|质量工程|可靠度工程|可靠性工程',
 materials:'材料与冶金|materials science|materials engineering|physical metallurgy|metallurgical engineering|phase transformations|材料科學|材料科学|材料工程|物理冶金|冶金工程',
 polymers:'聚合物与复合材料|polymer engineering|composite materials|ceramic engineering|高分子工程|複合材料|复合材料|陶瓷工程',
 mechanics:'机械设计|mechanical design|machine design|mechanical systems design|mechanics of machines|mechanics of materials|機械設計|机械设计|機械原理|机械原理|材料力學|材料力学',
 thermal:'热流与能量|engineering thermodynamics|heat transfer|fluid mechanics|thermal systems design|工程熱力學|工程热力学|熱傳學|传热学|流體力學|流体力学',
 mechcad:'机械制图|mechanical drafting|mechanical cad|mechanical drawing|geometric dimensioning and tolerancing|機械製圖|机械制图|機械工程圖|机械工程图',
 mines:'采矿设计|mine planning|mine design|mining engineering|surface mining|underground mining|採礦工程|采矿工程|礦山設計|矿山设计',
 safety:'矿山通风与安全|mine ventilation|mine safety|礦井通風|矿井通风|礦山安全|矿山安全',
 naval:'船舶设计与稳性|naval architecture|ship design|ship stability|ship structures|造船工程|船舶設計|船舶设计|船舶穩性|船舶稳性',
 marine:'船舶流体与推进|ship hydrodynamics|marine propulsion|ship resistance and propulsion|船舶流體力學|船舶流体力学|船舶推進|船舶推进',
 reservoir:'油气储层|reservoir engineering|petroleum geology|reservoir simulation|油藏工程|油藏模擬|油藏模拟|石油地質|石油地质',
 wells:'油气钻采|drilling engineering|petroleum production engineering|well completion|鑽井工程|钻井工程|採油工程|采油工程',
 plant:'生产与设备|manufacturing processes|plant design|plant maintenance|production engineering|製造程序|制造工艺|生產工程|生产工程|工廠設計|工厂设计',
 finite:'结构计算|finite element analysis|finite element methods|earthquake engineering|seismic design|有限元素分析|有限元分析|耐震設計|抗震设计',
 radio:'无线与信号|wireless communications|radio frequency engineering|antenna design|digital communications|communication systems|無線通訊|无线通信|天線設計|天线设计|數位通訊|数字通信',
 optical:'光纤传输|optical communications|fibre optic communications|fiber optic communications|optical networks|光纖通訊|光纤通信|光網路|光网络',
 field:'通信现场与测试|telecommunications field testing|telecommunications commissioning|fibre optic testing|fiber optic testing|antenna installation|光纖測試|光纤测试|天線安裝|天线安装',
 network:'通信网络设计|telecommunications networks|telecommunication networks|telecommunications network design|mobile networks|network routing|通信網路設計|通信网络设计|行動通訊網路|移动通信网络',
 capacity:'通信网络规划|network capacity planning|telecommunications network planning|radio network planning|teletraffic engineering|通信網路規劃|通信网络规划|電信流量工程|电信流量工程',
 maintenance:'通信设备维护|telecommunications equipment maintenance|telecommunications installation|network fault diagnosis|通信設備維護|通信设备维护|網路故障診斷|网络故障诊断',
 rail:'交通系统与铁路|railway engineering|public transport planning|traffic modelling|traffic modeling|鐵路工程|铁路工程|交通模擬|交通仿真'
}
export const eaFields={
 233911:'airframe flight',233912:'farm irrigation',233913:'devices bio',312999:'testing instruments',
 233111:'reactor process',233211:'civil structure geo water roads',312211:'civilcad civil',
 233311:'power machines',312311:'electriccad power',312411:'pcb circuits',233411:'circuits embedded pcb',
 133211:'leadership delivery',233999:'integrated applied',233914:'applied instruments',
 233915:'environment waste water',233212:'geo ground',233511:'industrial quality',233112:'materials polymers testing',
 233512:'mechanics thermal',312511:'mechcad mechanics',233611:'mines safety geo',233916:'naval marine',
 233612:'reservoir wells',233513:'plant industrial quality',233214:'structure finite',
 263311:'radio optical',313212:'field maintenance',263312:'network optical capacity',
 313213:'capacity network',313214:'maintenance field',233215:'roads rail'
}

const normal=s=>' '+s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' '
const dictionary=Object.fromEntries(Object.entries(areas).map(([key,text])=>{
 const [label,...terms]=text.split('|')
 return [key,{label,terms:terms.map(term=>/[a-z]/.test(term)?normal(term):term)}]
}))
const denied=/\b(?:not|without|exclude[sd]?|excluding|except|unrelated|no coverage|no instruction|non engineering)\b|不含|不涉及|未涉及|不包括|未涵[盖蓋]|不涵[盖蓋]|未教授|不教授|排除|非工程/i
export function eaSubjects(code,rows){
 const topics=eaFields[code].split(' ').map(k=>dictionary[k])
 const courses=[]
 for(const row of rows){
  const {program,title,code:unit}=row
  const parts=[title,...(row.usedOutline?[row.outline.content]:[])].map(normal)
  if(parts.some(s=>denied.test(s))){
   courses.push({program,title,code:unit,include:false})
   continue
  }
  const hits=[]
  for(const {label,terms} of topics){
   for(const [i,s] of parts.entries()){
    const term=terms.find(t=>s.includes(t))
    if(term){hits.push(label+'（'+(i?'大纲':'课名')+' · '+term.trim()+'）');break}
   }
  }
  if(hits.length)courses.push({program,title,code:unit,hits})
 }
 return {courses}
}
