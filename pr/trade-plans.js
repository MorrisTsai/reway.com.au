// Unit-count plans from the versioned qualification PDFs in tra-units.js.
export function buildPlans(plan,one){
// Required codes occupy their own slots. A restricted optional slot may
// accept a vetted outside unit, subject to the qualification-wide limit.
const must=(key,codes)=>codes?codes.split(' ').map(code=>[key,1,code]):[]
const open=(keys,n)=>[keys,n,null,true]
const quota=(keys,n)=>n?[[keys,n]]:[]
const stream=(name,g,n,codes='',rest=[])=>{
 const fixed=must(g,codes)
 return [name,...fixed,...quota(g,n-fixed.length),...rest]
}
const screen=(name,g,n,codes)=>stream(name,g,n,codes,quota('ABCD',7-n))
const live=(name,codes)=>[...stream(name,'B',5,codes),['A',1],['ABD',1],['ABCD',3],open('ABD',2)]
const printPath=(name,a,b='')=>{
 const needA=must('A',a),needB=must('B',b)
 const base=b?6:4
 return [name,...needA,...needB,...quota('A',base-needA.length),...quota('AB',10-base-needB.length)]
}
const digital='ICPPRN3840 ICPPRN3920 ICPPRN4960'
const relief='ICPPRN2880 ICPPRN3930 ICPPRN3940 ICPPRN4510'
const flexo='ICPPRN2140 ICPPRN3130 ICPPRN3140 ICPPRN4130'
const telecom=(name,g,n,codes)=>stream(name,g,n,codes,[...quota('BCDE',7-n),['ABCDE',1],open('BCDE',4)])
const cabinet=(title,g,n)=>[title,...quota(g,n),...quota('ABCDEF',8-n),['G',3],['H',1],open('ABCDEFGH',1),open('ABCDEFG',4)]
const glass=[['A',1],['BCDE',8],open('BCDEF',6)]
const area=(title,g,n)=>[title,[g,n]]
const fibre=(name,codes,extra=[])=>[name,...must('ABCD',codes),...extra]
const baseTech='ACDEFHIJ'
const tech=(title,g,n,codes)=>stream(title,g,n,codes,[['A',1],open('B',1),open(baseTech+'B',1),open(baseTech+'G',2),...(n<5?[open(baseTech,5-n)]:[])])
const process=(name,key,mandatory,alternative)=>[name,...must(key,mandatory),...(alternative?[[key,1,alternative]]:[]),['H',6]]
const polymer=[['A',1,'MEM13015|MSMWHS200'],['A',1,'MEM16006|MSMSUP210'],['B',5]]
const selection49={
 MEA40618:plan(null,0,['飞机维修',['A',13]],['部件维修车间',['B',1],['C',3]]),
 MEA40718:plan(null,0,['飞机维修',['A',13]],['部件维修车间',['B',3],['BC',3]]),
 MEA41322:one(5,0,['A',1,'MEAMEC0054|MEASTR0002'],['A',4]),
 AMP30815:one(7,0,['A',1],['B',1],['C',1],['CD',4]),
 PMA30120:plan(16,2,['通用'],
  process('海上原油上游','A','PMAOPS246 PMAOPS322 PMAOPS357 PMAOPS363','PMAOPS336|PMAOPS334'),
  process('天然气及液化天然气上游','B','PMAOPS322 PMAOPS363 PMAOPS370','PMAOPS336|PMAOPS334'),
  ['天然气及液化天然气下游',['C',5],['H',6]],['公用工程',['D',10],['H',6]],
  process('煤层气处理厂','E','PMAOPS246 PMAOPS205 PMAOPS223 PMAOPS280 PMAOPS306 PMAOPS314','PMAOPS201|PMAOPS222'),
  process('煤层气井','F','PMAOPS223 PMAOPS280 PMAOPS233 PMAOPS318 PMAOPS339','PMAOPS201|PMAOPS222'),
  ['煤层气管线',['G',7],['H',6]]),
 PMB40121:plan(27,3,['通用',...polymer],
  ...['吹塑','复合材料','输送带维护与维修','挤出','塑料加工','注塑','聚氨酯','滚塑'].map((name,i)=>[name,['CDEFGHIJ'[i],[10,10,8,7,11,9,8,8][i]],...polymer])),
 UEP30322:plan(null,4,['运行与系统运行',['A',3],['B',3],['C',12],open('C',4)],['运行',['A',3],['C',12],open('C',4)],['系统运行',['B',3],['C',12],open('C',4)]),
 UET30521:plan(2,1),
 UET30821:one(5,1,['A',3]),
 MST30222:one(13,9,['A',4]),
 MST30416:plan(14,5,['通用',['A',6]],
  ['制鞋',['A',5,'MSTFP3001|MSTFP3002|MSTFP3003|MSTFP3006|MSTGN3016|MSTLG3005'],['A',1]],
  ['修鞋',['A',5,'MSTFR3001|MSTFR3003|MSTGN3013|MSTGN3014|MSTGN3003'],['A',1]]),
 MST30519:one(15,5,['A',4]),
 MST31022:one(12,6,['A',6]),
 MST40222:plan(12,3,['通用',['ABC',9]],...['服装制作','设计与打版','商业'].map((name,i)=>[name,['ABC'[i],4],['ABC',5]])),
 MST50122:plan(16,7,['通用',['A',1],['BC',8],open('BCD',7)],
  ...['设计与产品开发','商业'].map((name,i)=>[name,['A',1],['BC'[i],5],['BC',3],open('BCD',7)])),
 '22704VIC':one(10,0,['A',1],['B',2]),
 ACM40818:plan(0,0),
 AHC30722:plan(6,3),
 AHC30824:plan(9,2,...[['攀树',3],['起重机',4],['高空作业平台',4],['环境树艺',4],['作业协调',3]].map(([name,n],i)=>[name,['ABCDE'[i],n],['ABCDEF',7-n],open('ABCDEF',2)])),
 AHC30921:one(7,3,['A',1],['B',3]),
 AHC31124:plan(7,3,['通用'],area('苗圃生产','A',4),area('苗圃零售','B',4)),
 AHC31324:plan(5,2),
 AHC41325:plan(1,1),
 BSB50520:one(12,2,['A',7],['B',1],['C',2]),
 CPP30821:one(10,4,['A',4],['AB',2],open('AB',2),open('A',2)),
 CUA31020:one(8,2,['A',3],['AB',3]),
 CUA40425:plan(12,2,['通用',['A',1],['ABD',6],['ABCD',3],open('ABD',2)],
  live('音响','CUASOU421 CUASOU412 CUASOU413'),live('视觉','CUAVSS312 CUAVSS401'),
  live('服装','CUACOS411 CUACOS412 CUACOS413'),live('灯光','CUALGT411 CUALGT412 CUALGT413'),
  live('布景及道具','CUAPRP411 CUAPRP412 CUAPRP413 CUASCE411'),live('现场制作管理','CUAPPM432 CUAPPM433 CUAPPM431'),
  live('舞台管理','CUASMT412 CUASMT413'),live('舞台搭建','RIIWHS204E CUASTA412 CUASTA413')),
 CUA41225:plan(9,2,area('通用','ABCD',7),screen('动画与视觉效果','A',5),screen('特效化妆','B',4,'CUAMUP411 CUAMUP413'),
  screen('广播与播客','C',4,'CUAAIR411 CUAPPM414 CUAWRT415'),screen('新闻','C',5,'CUAAIR411 CUAWRT301'),
  screen('内容制作','C',5,'CUAPPR311 CUAPOS411 CUAWRT404'),screen('影视制作','C',5,'CUAPPM312 CUAPOS411 CUACAM311'),
  screen('广播技术','D',7,'CUABRT401')),
 FWP31021:plan(19,2,...['A','B'].map(g=>[g==='A'?'服务作业':'维护工程',[g,4],['C',8],open('CD',7)])),
 FWP31121:one(19,2,['A',8],['B',4]),
 HLT47825:plan(3,1),HLT55118:plan(4,1),HLT65015:plan(1,1),
 ICP31220:plan(16,6,['通用',['A',4],['AB',6]],
  printPath('凹版','ICPPRN2220 ICPPRN3210 ICPPRN3220 ICPPRN4210'),
  printPath('平版','ICPPRN2320 ICPPRN3310 ICPPRN3320 ICPPRN4310'),printPath('凸版',relief),
  printPath('数码',digital),printPath('移印','ICPPRN2420 ICPPRN3410 ICPPRN3420 ICPPRN4410'),printPath('柔版',flexo),
  printPath('丝网','ICPSCP2820 ICPSCP3830')),
 ICP31320:plan(16,6,['通用',['A',6],['AB',4]],printPath('数码','',digital),printPath('柔版','',flexo),
  printPath('三维打印','ICPPTD301 ICPPTD302 ICPPTD303 ICPPTD304','BSBIPR401'),printPath('凸版','',relief)),
 ICP31420:one(16,6,['A',6],['AB',4]),
 ICT30419:plan(8,2,['通用',['ABC',1],['ABCD',5],open('ABC',2)],
  fibre('铜缆接续','ICTCBL254 ICTCBL319 ICTCBL326 ICTCBL332 ICTCBL336 ICTTEN312'),
  fibre('光纤熔接','ICTBWN302 ICTBWN307 ICTBWN308 ICTCBL316 ICTCBL330 ICTTEN318'),
  fibre('光纤技术','ICTBWN307 ICTBWN308 ICTCBL322 ICTTEN310 ICTTEN318 ICTTEN409 ICTTEN416'),
  fibre('混合光纤同轴','ICTBWN306 ICTCBL248 ICTCBL333 ICTTEN312',[['D',1,'ICTWHS201|RIIWHS204D'],['ABCD',1],open('ABC',2)]),
  fibre('客户服务与混合光纤同轴','ICTBWN306 ICTCBL251 ICTCBL303 ICTCBL306 ICTDRE308 ICTDRE314 ICTTEN207 ICTTEN312')),
 ICT30524:plan(10,3,tech('通用','A',0),tech('光网络','F',5,'ICTBWN302 ICTBWN303 ICTBWN307 ICTBWN308 ICTBWN309'),
  tech('无线电通信','H',4),tech('电信布线','C',4,'ICTCBL247 ICTCBL301 ICTCBL303 ICTCBL322'),
  ['电信网络',...must('A','ICTTEN312 ICTTEN313 ICTTEN322'),open('B',1),open(baseTech+'B',1),open(baseTech+'G',2),open(baseTech,3)],
  tech('电信架设','J',3,'CPCCLDG3001 CPCCLRG3001 ICTTCR203'),tech('无线网络','H',3,'ICTRFN301 ICTRFN305 ICTRFN407')),
 ICT40120:plan(13,4,['通用'],area('数据库开发','A',5),area('数据库维护','B',5),area('游戏开发','C',6),
  area('网络','D',7),area('编程','E',5),area('系统管理支持','F',6),area('网站开发','G',7)),
 ICT41219:plan(12,4,telecom('通用','BCDE',0),telecom('网络工程','D',7),telecom('光网络','B',3,'ICTOPN403 ICTOPN404 ICTOPN405'),
  telecom('无线电通信','DE',5,'ICTRFN301 ICTRFN304 ICTRFN402 ICTRFN407 ICTTEN312'),
  telecom('智能设备安装','BCE',6,'ICTDRE302 ICTEDU301 ICTICT428 ICTRFN407 ICTTEN415 ICTTEN425'),
  telecom('混合光纤同轴（另核两门核心）','BDE',4,'ICTRFN406 ICTRFN407 ICTTEN312 ICTTEN409')),
 MSF30122:plan(14,4,['通用'],area('法式抛光','A',7),area('聚氨酯涂装','B',6),area('抛光与涂装双专长','AB',10)),
 MSF30322:plan(17,5,cabinet('通用','ABCDEF',0),cabinet('家具','A',5),cabinet('厨卫','B',5),cabinet('船用橱柜','C',5),
  cabinet('木工机械','D',7),cabinet('制桶','E',4),cabinet('绘图','F',4)),
 MSF30422:plan(15,6,['通用',...glass],
  ['玻璃加工',['A',1],['B',1],...must('C','MSFGG2012 MSFGG3031 MSFGG3040'),['C',3],['BCDE',1],open('BCDEF',6)],
  ['玻璃安装',['A',1],['B',1],...must('D','MSFGG2011 MSFGG3029 MSFGG3033|MSFGG3034|MSFGG3035|MSFGG3036|MSFGG3037'),['D',3],['BCDE',1],open('BCDEF',6)],
  ['艺术玻璃',['A',1],...must('E','MSFDG2001'),['E',2],['BCDE',5],open('BCDEF',6)]),
 MSF30518:plan(7,2),
 MSF30722:plan(13,7,...[['通用',['A',2]],['生产',...must('A','MSFUP2009 MSFUP3022')]].map(path=>[...path,['B',4],open('AB',2),open('B',5)])),
 MSF30822:plan(12,6,area('通用','ABCDE',6),area('地毯','A',6),area('弹性地板','B',6),area('树脂','C',7),area('木地板','D',8),area('抛光混凝土','E',6)),
 RGR30518:plan(7,2),RGR40221:plan(3,2),SFL30115:plan(5,2),TAE40122:one(6,2,['A',3])
}

return selection49
}

export const placement={
 ACM40818:[120,'工作实习（ACMFAR405）','Work placement hours'],
 BSB50520:[70,'工作实习（仅适用于 ALIA 图书馆技术员认证）','Work placement hours'],
 HLT47825:[100,'配镜临床直接接触客户（HLTOPD007 与 HLTOPD008 可合计）','Clinical direct client contact hours'],
 HLT65015:[240,'义齿修复师临床实践','Dental prosthetist clinical practice hours']
}
const icp='外部最多 6 门，其中 3 个名额限 ICP 同级或上下一级，其余 3 个名额'
export const notes={
 MEA40618:'共同核心 12 门。飞机维修共 25 门，部件维修车间共 16 门。仅维护三轴自动驾驶系统时以 MEAAVI0014 替代 MEA225 和 MEA230，仅维护自动驾驶系统时以 MEAAVI0015 替代 MEA231。须另核维护范围。',
 MEA40718:'共同核心 8 门。飞机维修共 21 门，部件维修车间共 14 门。涉及 CASA 孔探授权时，MEAMEC0053 建议搭配 MEA313、MEA322、MEAMEC0013 或 MEAMEC0067。',
 MEA41322:'14 门核心及 5 门选修。按选课栏的二选一说明，试算预留 MEAMEC0054 或 MEASTR0002 一门。请核对实际发证组合。',
 AMP30815:'第一阶段选 A 组 1 门，第二阶段选 B 组 1 门，第三阶段选 C 组 1 门及 C 或 D 组另外 4 门。',
 PMA30120:'通用方向至少 14 门选修来自目录。专门方向须包含 H 组全部 6 门及方向指定单元。PMAOPS222 的先修为 PMAOPS221 或 PMAOPS324。',
 PMB40121:'A 组两对课程各取 1 门，MEM13015 与 MSMWHS200 互斥，MEM16006 与 MSMSUP210 互斥。B 组另选 5 门，专门方向要求该组全部课程。跨组只分配一次，表外最多 3 门。',
 UEP30322:'共同核心 9 门。双方向共 31 门，单方向各 28 门。每个方向的 16 门一般选修中，最多 4 门可用相关外部课程替代。先修须额外满足，跨组单元只分配一次。',
 UET30521:'17 门核心及 2 门选修。先修须额外满足，替代选修须核对职业相关性及先修。',
 UET30821:'18 门核心及 5 门选修，至少 3 门来自 A 组。先修须额外满足，替代选修须核对职业相关性及先修。',
 MST30222:'A 组至少 4 门。先修须计入总门数，表外先修另核。',
 MST30416:'A 组总计至少 6 门，制鞋或修鞋方向须在其中同一方向至少 5 门。MSTGN2022 重列只计一次。先修计入总门数，表外限二至四级相关且不重复的单元。',
 MST30519:'A 组至少 4 门。先修计入总门数，表外限二至四级相关且不重复的单元。',
 MST31022:'A 组至少 6 门。先修须计入总门数，表外单元须相关且不重复。',
 MST40222:'A、B、C 组合计至少 9 门。申请专门方向时，其中至少 4 门来自对应组。表外须相关且不重复。',
 MST50122:'安全类 A 组只计 1 门。B、C 组合计至少 8 门，专门方向其中至少 5 门来自对应组。其余 7 门从 B、C、D 组或获认可的相关课程选取。',
 MEM30919:'船艇服务按单元门数核对，外部最多 4 门，须适用于三级证书及船艇服务职业。',
 '22704VIC':'维州课程版本 1，认可期 2026 至 2030 年。仅核对三级证书，四级另计。',
 AHC30824:'低于 AQF 3 的选修最多 3 门，须核实实际层级。G 组仅供先修需要，单独核对，不抵 A 至 F 组门数。',
 AHC31124:'外部选修限二至四级证书课程。双方向须另核组合。',
 BSB50520:'70 小时用于 ALIA 图书馆技术员认证，单独核对。外部选修限四级证书、文凭或高级文凭。',
 CPP30821:'B 组上限 4 门。外部选修须为 CPP、CPC 或 UEE 现行三至四级消防相关单元。',
 CUA31020:'外部选修须为二级证书或以上。',
 CUA40425:'入学另核现场技术制作作品、工作要求和至少一类技术制作趋势与传统知识。C 组上限 3 门。',
 CUA41225:'外部选修须为三级证书或以上。',
 FWP31021:'A 与 B 整组择一，余下选修限 C、D 或经核准的外部课程。',
 HLT65015:'入学须持 HLT55115 或 HLT55118 牙科技工文凭，另核授予记录。',
 ICP31220:icp+'限三级或四级证书。',
 ICP31320:icp+'限三级或四级证书。',
 ICP31420:icp+'可来自认可培训或课程。',
 ICT30419:'D 组最多 5 门，外部课程限 AQF 3 或 4。不得重复 ICT 已列课程。',
 ICT30524:'B 组及 G 组各最多 2 门。外部限 AQF 3 或 4。数字接收方向列出 ICTDRE301、ICTDRE303、ICTDRE401、ICTRFN407，但表内缺 ICTDRE401 且 ICTRFN407 在 H 组，该方向暂不试算。',
 ICT40120:'外部课程限 AQF 3 至 5，不得与 ICT 已列课程重复。各专长分别核对。',
 ICT41219:'A 组最多 1 门，外部限 AQF 4 及以上。混合光纤同轴方向另列 ICTTEN208 和 ICTTEN410 为选修，两者已属核心，只计一次，须核实方向。入学途径择一：ICT 或 ICT10 电信、UEE 电工二至三级资格加同期或之后认证相关经验 700 小时。澳洲现行无限制电工执照。ICT 电信二至三级资格加本课程学徒或培训计划或同期 ICT 行业就业。ACMA 开放布线注册加客户场所布线或运营商工作认证 2,100 小时。',
 MSF30122:'外部课程低于 AQF 3 的最多 1 门。双专长的共用单元只计一次。',
 MSF30322:'A 至 F 组合计 8 至 13 门，G 组 3 至 8 门，H 组 1 至 2 门。外部不得选 MSFFP，低于 AQF 3 最多 1 门。多方向组合另核行业需求。',
 MSF30422:'A 组仅 1 门。若从其他培训包引入单元，须核实至少 4 门达到 AQF 3 或更高。安装方向须包含指定安装单元。',
 MSF30722:'A 组 2 至 4 门，B 组 4 至 11 门，外部低于 AQF 3 最多 1 门。',
 MSF30822:'其他培训包引入课程须首次列入三级证书或更高资格，不能重复本资格已有单元。',
 RGR40221:'入学另核 RGR30518 或同等的纯血马骑乘及照护能力与经验。',
 TAE40122:'入学须具备拟授课及评估领域的行业经验与能力。外部单元须来自三级证书及以上，三级最多 1 门。'
}
