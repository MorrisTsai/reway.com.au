const items=[]
function add(type,title,prompt,question,options,answer,explanation){
 const id=type+'-RW0'+(items.filter(r=>r.type===type).length+1)
 items.push({id,type,title,question,options,answer,explanation,original:true,state:'ready',...(/-R$/.test(type)?{prompt}:{transcript:prompt})})
}
add('MCMA-R','Urban wetlands','An urban wetland in the north of the city was originally built to store stormwater. Three years later, surveyors found that several species of migratory birds were using it as a resting place. Residents asked for a walking track along the shore. The council instead installed a viewing platform at a distance, as its ecologists were concerned that walkers might disturb the birds. No additional storage capacity was created.','Which statements are supported by the passage?',['Flood management was an original aim.','Migratory birds were introduced by the council.','Visitors can watch the birds from a platform.','The wetland was enlarged after three years.'],[0,2],'蓄洪是最初目的。观景台兼顾观察与保护，文中没有说人工引入鸟类或扩建。')
add('MCMA-R','Community archives','Researchers digitising a collection of local newspapers asked volunteers to correct transcription errors. Software sorted the pages by estimated confidence, with the least certain pages sent to two readers each. The readers worked independently. When their versions differed, a librarian checked the scan. This approach cost more per difficult page but reduced the need to check clear pages manually.','Which two features belong to the project?',['Every page was reviewed twice.','Difficult pages were assigned independently.','Software resolved all disagreements.','Some manual checking was avoided.'],[1,3],'只有低置信度页面才会交给两人。出现分歧由馆员核对，清晰页面减少了人工检查。')
add('MCSA-R','Night buses','The trial night bus carried only half as many passengers as expected. Yet the hospital reported that fewer staff were late for early shifts, and local businesses said they could fill vacancies more easily. For the transport committee, these findings justified continuing the trial while the timetable was adjusted.','Why did the committee keep the service?',['Demand exceeded forecasts.','It had benefits beyond passenger numbers.','The hospital covered the operating cost.','It wanted to eliminate day buses.'],1,'Yet 后面说明了通勤和招聘的收益。客流未达预期。')
add('MCSA-R','Lake sediments','Pollen preserved in lake sediments offers clues about vegetation that once grew nearby. Wind, however, can carry pollen over considerable distances. To avoid mistaking a distant forest for a local one, the research team also examined larger plant fragments, which rarely travel far.','What is the purpose of examining larger fragments?',['To estimate wind speed','To date the formation of the lake','To verify which plants grew locally','To measure the height of trees'],2,'较大的碎片不易远距离移动，可用于核实植物是否来自本地。')
add('MCMA-L','Library hours',`When our library first considered extending its opening hours, we expected most of the demand to come from students preparing for examinations. To find out what actually happened, we kept one floor open until midnight for a term. A member of staff counted visitors every half hour. We also invited people to complete a brief anonymous survey as they left. The pattern was quite different from what we had predicted. Many of our late visitors worked during the day. They were using the computers to apply for jobs or complete professional training. A second group consisted of parents who could only study after their children had gone to bed. These findings had practical consequences. Originally we had planned to offer the longer hours only during examination weeks. We now intend to keep them throughout the teaching year. We will also retain access to the computer room. Some people have suggested opening the entire building overnight, but the additional cost would be difficult to justify. Almost everyone in the trial had left by eleven thirty. Before making a permanent decision we will repeat the survey in winter, when the last bus runs a little earlier. This should tell us whether transport affects the pattern of attendance.`,'What does the library now intend to do?',['Extend access beyond exam weeks','Open every floor overnight','Keep computers available in the evening','Cancel the winter survey'],[0,2],'注意 originally 和 now 的转折。整栋通宵开放只是建议。')
add('MCMA-L','School gardens',`A school garden is often described as an inexpensive way to teach children about science. In practice, the most expensive part of our first project was not the soil, the tools, or even the water. It was replacing the plants that died during the long summer holiday. In the second year, we asked families living close to the school to look after the garden for one week each. We also replaced a large section of lawn with native grasses and shrubs. These plants need less water once their roots are established. The new arrangement worked well, but it was important to keep records. Children measured water use at the same time each week and compared the figures with local rainfall. They discovered that a wet month did not always mean the garden needed less attention. Sometimes the rain fell in one heavy storm and much of it ran off the hard ground. We had thought about installing an automatic watering system. However, the teachers felt that doing so would remove an opportunity for the children to make decisions based on their observations. Instead, next year the class will investigate how a layer of leaves on the soil might reduce evaporation. The project is now part of both maths and science lessons.`,'Which changes were made in the second year?',['An automatic system was installed.','Families shared holiday care.','Water measurements were abandoned.','Some lawn was replaced with native plants.'],[1,3],'家庭轮值及改种本地植物都已实行。自动灌溉仅讨论过。')
function gaps(title,s){
 const answer=[...s.matchAll(/\[(.*?)\]/g)].map(m=>m[1])
 add('FIB-L',title,s.replace(/[\[\]]/g,''),'',[],answer,'逐空核对拼写、词尾与上下文。')
 items.at(-1).prompt=s.replace(/\[.*?\]/g,'{}')
}
gaps('Street trees','When researchers measure the cooling effect of street trees, they often focus on the [temperature] of the air. However, the most immediate benefit for a person walking along a busy road is usually the shade. By blocking direct sunlight, a broad canopy can reduce the amount of heat that reaches the [surface] of the pavement. The time of day matters too. A narrow street may already be shaded by tall [buildings] in the morning. Planting trees on the other side can make the walk considerably more [comfortable] during the afternoon.')
gaps('Coastal maps','The first maps of this section of the coast were produced by sailors who needed to find safe places to [anchor]. Their drawings included detailed notes about water depth but often left the land beyond the beach completely [blank]. A century later, surveyors were more interested in roads and property [boundaries]. Comparing the two sets of maps tells us something about physical changes along the shore. It also gives us an insight into the different [priorities] of the people who made them.')
add('HCS','Designing signs',`When we installed new signs at the station, we assumed that the shortest message would always be the easiest to understand. In a series of tests, however, travellers took longer to respond to a single arrow than to an arrow accompanied by a few words. The reason became clear when we interviewed them. At the entrance to an escalator, an upward arrow could mean either go straight ahead or go upstairs. Adding the name of the destination took up very little space and removed the ambiguity. The lesson for designers is that an effective sign provides enough context for people to make a decision quickly, even if that means including a little more information.`,'Select the best summary.',['Short signs always improve navigation.','A little context can make a symbol easier to interpret.','Written directions should replace all arrows.'],1,'例子说明少量文字能消除箭头的歧义，并未否定图形。')
add('HCS','Farm trials',`One of the difficulties with testing a new variety of wheat is that the results of a single season can be misleading. A variety that produces an excellent crop in a wet year may perform poorly during a drought. In our trials, we grew several varieties on farms across three regions and repeated the experiment for six seasons. The variety we eventually recommended never produced the largest crop at any one site. What made it attractive was its reliable performance across a wide range of conditions. For farmers who have to plan their spending months in advance, avoiding a very poor harvest can be more important than achieving an occasional record yield.`,'Select the best summary.',['Multiple trials favoured a reliable crop over an occasional top performer.','The most productive variety was always the safest choice.','The study recommended growing wheat only during wet seasons.'],0,'关注跨地区和跨季节的稳定性。')
add('MCSA-L','Bicycle parking','Our first plan was to build a new bicycle shelter next to the sports centre. Before placing the order, we asked students to mark their usual routes on a map. Most cyclists entered through the eastern gate and went directly to the laboratory. Very few of them used the road past the sports centre. So we changed the location of the shelter. The number of spaces and the cost of construction stayed exactly the same.','Why was the location changed?',['To reduce costs','To follow the routes students used','To increase capacity'],1,'地点由学生日常路线决定，成本和容量保持不变。')
add('MCSA-L','Museum lighting','The lights in the textile gallery may seem rather dim when you first enter. Please allow your eyes a few moments to adjust. Some of these fabrics were coloured with natural dyes that fade when they are exposed to bright light. Even a small amount of damage can accumulate over many years. We therefore limit both the brightness of the lamps and the length of time that each piece spends on display.','Why is the gallery dimly lit?',['To protect the colours of the exhibits','To reduce electricity bills','To highlight the gallery windows'],0,'染料长时间受到强光照射会褪色。')
add('SMW','Rainfall records','For decades, observers measured rainfall by hand each morning. When an electronic device replaced the old gauge, the team kept both instruments running side by side for a year. This allowed them to identify differences in the readings before combining the two sets of records. Without that comparison, a change in the equipment might have been mistaken for a change in the','What is missing at the end?',['budget','climate','staff'],1,'降雨测量变化容易被误认成气候变化。')
add('SMW','Town theatre','The town theatre used to offer its performances only on Friday nights. A survey showed that many residents wanted to attend but could not travel home after the final bus. The theatre could not change the local bus timetable, so the simplest solution was to start the performances','What is missing at the end?',['earlier','outdoors','again'],0,'赶上末班车需要提前开演。')
function hiw(title,s){
 const wrong=[], correct=[],answer=[]
 s.split(' ').forEach((v,i)=>{const [a,b]=v.split('/');correct.push(a);wrong.push(b||a);if(b)answer.push(i)})
 add('HIW',title,correct.join(' '),'',[],answer,'对照原文核查错误词所在的位置。')
 items.at(-1).prompt=wrong.join(' ')
}
hiw('Solar panels','The museum installed solar panels on the roof of its new/old workshop last spring. Visitors can follow/measure the amount of electricity produced each hour on a small screen near the entrance. The display also shows how much energy the building uses/saves during the day.')
hiw('Wildlife cameras','Researchers placed/removed a series of small cameras along the river to observe the movement of animals at night. The cameras are activated by motion/sound and can operate for several weeks without a change of batteries. Each image carries a precise record of the time/date and location.')
// Keep existing option indices stable for saved attempts.
const choiceNotes={
 'MCMA-R-RW01':[
  '最初用来储存雨水，对应防洪目的。',
  '调查员发现候鸟在此停歇，原文没有说市政部门引入了鸟类。',
  '居民想要步道，最终建成的是远处的观景台。',
  '三年后是调查时间，原文明确说没有增加蓄水容量。'
 ],
 'MCMA-R-RW02':[
  '只有软件把握最低的页面才交给两人核对，不能扩大为每一页。',
  '两名读者各自核对难以辨认的页面，符合独立分配的描述。',
  '软件负责分类，意见不一致时由图书馆员复查扫描件。',
  '清晰页面减少了人工复查，符合 some 限定的范围。'
 ],
 'MCSA-R-RW01':[
  '实际客流只有预期的一半。',
  'Yet 引出两个额外收益：员工迟到减少，企业更容易招人。这是委员会保留服务的理由。',
  '医院报告了出勤改善，没有提到承担费用。',
  '委员会决定调整时刻表，没有提出取消日间班车。'
 ],
 'MCSA-R-RW02':[
  '风能把花粉带到远处，研究人员没有据此测风速。',
  '研究目标是辨认当地植被，文中没有为湖泊测年。',
  '大块植物碎片很少被带到远处，能帮助核实植物是否生长在当地。',
  '碎片大小与传播距离有关，文中没有推算树高。'
 ],
 'MCMA-L-RW01':[
  '新计划覆盖整个教学年，超过了最初的考试周范围。',
  '通宵开放整栋楼只是建议，费用太高，试行期间多数人也早已离开。',
  '明确说会保留电脑室的晚间使用权。',
  '冬季还要再做一次调查，了解末班车的影响。'
 ],
 'MCMA-L-RW02':[
  '老师讨论过自动浇水，但担心学生失去自己判断的机会。',
  '第二年请附近家庭轮流照看花园，每家一周。',
  '学生继续用观测结果作决定，没有停止记录用水情况。',
  '部分草坪换成了需水较少的本地草种和灌木。'
 ],
 'MCSA-L-RW01':[
  '录音结尾说建造成本没有改变。',
  '路线图显示多数学生从东门直达实验室，很少经过原定地点。',
  '车位数量保持不变。',
  '体育中心旁是原计划选址，后来才改了地点。'
 ],
 'MCSA-L-RW02':[
  '天然染料长期受强光照射会褪色，因此要控制亮度和展出时间。',
  '录音没有提到节约电费。',
  '讲者讨论织物的保护，没有提及突出窗户。',
  '适应光线是给参观者的建议，题目问的是调暗灯光的原因。'
 ],
 'HCS-RW01':[
  '最短的标志最好懂是最初假设，实验结果推翻了它。',
  '补上目的地名称就能消除方向歧义，保留了实验结论。',
  '文字和箭头配合使用，讲者没有建议撤掉箭头。',
  '访谈揭示了箭头有两种解读，实验没有比较扶梯与楼梯的速度。'
 ],
 'HCS-RW02':[
  '跨三个地区、六个季节的试验表明，稳定收成比偶尔高产更重要。',
  '推荐品种在单个地点从未取得最高产量。',
  '湿润年份用于说明单季数据的局限，没有建议只在湿季种植。',
  '多地、多季试验正是为了避免由单季成绩作出判断。'
 ],
 'SMW-RW01':[
  '这里比较两种雨量计的读数，未提及经费。',
  '换仪器带来的读数差异可能被误认为气候发生变化。',
  '记录方式改变了，录音没有比较工作人员。'
 ],
 'SMW-RW02':[
  '末班车时间不能改，提前开演才能让观众及时回家。',
  '更换演出场地不能解决末班车的时间限制。',
  '再演一次没有说明如何让观众赶上末班车。'
 ]
}
const fourthOption={
 'MCSA-L-RW01':'To move the shelter closer to the sports centre',
 'MCSA-L-RW02':'To help visitors adjust to brighter light outside',
 'HCS-RW01':'Station tests showed that escalators moved passengers faster than stairs, so signs should direct travellers to them.',
 'HCS-RW02':'Farmers can choose a suitable wheat variety by comparing yields at a single farm during one wet season.'
}
for(const q of items){
 if(fourthOption[q.id])q.options.push(fourthOption[q.id])
 if(choiceNotes[q.id])q.choiceNotes=choiceNotes[q.id]
}
export default items
