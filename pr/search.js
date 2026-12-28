import {majorIndex,fieldKey} from './vet-study.js'
import {weakTerm} from './recommendation-signals.js'
import {communityTitles} from './community.js'
import {imlTitles,imlDuties} from './management.js'
import {activities} from './activities.js'
import {norm} from './discover.js'

const vocabulary=new Map(activities.trim().split(/\r?\n/).map(line=>{
 const [code,...words]=line.split(' ')
 return [code,words]
}))
const common=new Set('the for and with from this that other general nec aus new zealand their about within into work working responsible team using manage managing daily help including also between through assisting staff clients various'.split(' '))
const parts=s=>s.split(' ').filter(w=>w.length>1&&!common.has(w))
const titles='职业名称',alias='ABS 别名或细分职业',task='ABS 职责词',vet='VETASSESS 职责词',hint='工作线索',family='职业组线索'
const traditional={"與":"与","專":"专","業":"业","絲":"丝","喪":"丧","個":"个","臨":"临","為":"为","義":"义","樂":"乐","習":"习","鄉":"乡","書":"书","買":"买","雲":"云","產":"产","僅":"仅","從":"从","倉":"仓","儀":"仪","價":"价","優":"优","會":"会","傳":"传","體":"体","偵":"侦","儲":"储","兒":"儿","關":"关","養":"养","獸":"兽","內":"内","冊":"册","寫":"写","軍":"军","農":"农","劃":"划","創":"创","劑":"剂","劇":"剧","辦":"办","務":"务","動":"动","勞":"劳","勢":"势","區":"区","醫":"医","協":"协","單":"单","賣":"卖","衛":"卫","廠":"厂","廳":"厅","歷":"历","壓":"压","廚":"厨","發":"发","臺":"台","後":"后","聽":"听","員":"员","諮":"咨","響":"响","噴":"喷","團":"团","園":"园","圍":"围","國":"国","圖":"图","場":"场","堅":"坚","牆":"墙","聲":"声","處":"处","備":"备","復":"复","頭":"头","妝":"妆","婦":"妇","娛":"娱","嬰":"婴","學":"学","寶":"宝","實":"实","寵":"宠","審":"审","對":"对","導":"导","爾":"尔","屬":"属","島":"岛","巖":"岩","峽":"峡","師":"师","帶":"带","幫":"帮","廣":"广","庫":"库","應":"应","開":"开","強":"强","錄":"录","態":"态","總":"总","戲":"戏","戰":"战","戶":"户","執":"执","拋":"抛","護":"护","報":"报","揮":"挥","換":"换","據":"据","攝":"摄","數":"数","斷":"断","無":"无","時":"时","術":"术","機":"机","權":"权","構":"构","槍":"枪","櫃":"柜","棧":"栈","樹":"树","樣":"样","檔":"档","橋":"桥","檢":"检","櫥":"橱","殘":"残","殯":"殡","氣":"气","汙":"污","測":"测","濟":"济","塗":"涂","漁":"渔","滲":"渗","遊":"游","灣":"湾","溼":"湿","潛":"潜","燈":"灯","點":"点","燒":"烧","燙":"烫","獵":"猎","豬":"猪","環":"环","現":"现","電":"电","畫":"画","療":"疗","監":"监","矯":"矫","礦":"矿","碼":"码","磚":"砖","礎":"础","礙":"碍","禮":"礼","種":"种","稅":"税","筆":"笔","築":"筑","類":"类","緊":"紧","纖":"纤","約":"约","級":"级","紀":"纪","納":"纳","紡":"纺","線":"线","練":"练","組":"组","細":"细","織":"织","經":"经","結":"结","繪":"绘","給":"给","絡":"络","統":"统","續":"续","維":"维","綜":"综","綠":"绿","纜":"缆","緩":"缓","編":"编","縫":"缝","網":"网","職":"职","聯":"联","膚":"肤","腎":"肾","腫":"肿","膠":"胶","髒":"脏","腦":"脑","腳":"脚","臉":"脸","艙":"舱","藝":"艺","節":"节","範":"范","藥":"药","營":"营","蟲":"虫","蝦":"虾","裝":"装","見":"见","觀":"观","規":"规","視":"视","覽":"览","覺":"觉","計":"计","訂":"订","訓":"训","議":"议","記":"记","講":"讲","設":"设","訪":"访","證":"证","評":"评","識":"识","診":"诊","譯":"译","試":"试","詢":"询","語":"语","說":"说","課":"课","調":"调","談":"谈","譜":"谱","負":"负","財":"财","責":"责","賬":"账","貨":"货","質":"质","購":"购","貼":"贴","貸":"贷","貿":"贸","費":"费","賃":"赁","資":"资","賠":"赔","賴":"赖","賽":"赛","車":"车","輪":"轮","軟":"软","輔":"辅","輯":"辑","輸":"输","辯":"辩","過":"过","運":"运","進":"进","選":"选","郵":"邮","釀":"酿","採":"采","釋":"释","針":"针","鍾":"钟","鈑":"钣","鉗":"钳","鐵":"铁","鑄":"铸","鋪":"铺","鏈":"链","銷":"销","鎖":"锁","鋸":"锯","鍛":"锻","鍍":"镀","鏡":"镜","長":"长","門":"门","問":"问","間":"间","聞":"闻","隊":"队","階":"阶","際":"际","險":"险","頁":"页","頂":"顶","項":"项","順":"顺","顧":"顾","預":"预","頻":"频","風":"风","飛":"飞","飪":"饪","飯":"饭","飲":"饮","飾":"饰","飼":"饲","館":"馆","馬":"马","馴":"驯","駛":"驶","駕":"驾","驗":"验","騎":"骑","魚":"鱼","齒":"齿"}
export const clean=s=>norm(norm(s).replace(/[\u3400-\u9fff]/g,c=>traditional[c]||c)).replace(/([a-z0-9]) ([\u3400-\u9fff])|([\u3400-\u9fff]) ([a-z0-9])/g,'$1$2$3$4')
// Context clues for resumes only. Occupational aliases still remain searchable verbatim.
export const maritimeTitles={
 '231212':['chief engineer unlimited','second engineer','engineer watchkeeper','engine room watch','marine engineer','轮机值班','轮机长','大管轮'],
 '231213':['ship master','master mariner','ship captain','远洋船长'],
 '231214':['chief mate','first mate','chief officer deck','watchkeeper deck','deck watchkeeper','officer of the watch','oicnw','大副','二副','三副','航行值班'],
 '231215':['marine surveyor','ship surveyor','船舶检验师','验船师']
}
export const professionalStudies={
 '272311':['clinical psychology','clinical neuropsychology','临床心理学','临床神经心理学'],
 '272312':['educational psychology','educational and developmental psychology','school psychology','教育心理学','教育与发展心理学'],
 '272313':['organisational psychology','organizational psychology','industrial psychology','occupational psychology','组织心理学','工业心理学'],
 '272399':['counselling psychology','counseling psychology','sport psychology','community psychology','咨询心理学','运动心理学'],
 '262115':['cyber security assessment','cybersecurity assessment','ict security assessment','网络安全评估'],
 '252211':['acupuncture','moxibustion','针灸学','经络腧穴学'],
 '252214':['chinese herbal medicine','chinese materia medica','chinese herbal formulae','中药学','中医方剂学'],
 '252611':['podiatry','podiatric medicine','podiatric biomechanics','足病学','足部生物力学'],
 '251111':['medical nutrition therapy','clinical dietitian','dietetic practice','clinical dietician','营养治疗','临床营养师'],
 '234711':['doctor of veterinary medicine','bachelor of veterinary science','veterinary surgery','clinical veterinarian','兽医学士','兽医临床','動物診療'],
 '252111':['chiropractic','chiropractic techniques','脊椎矫正学','脊医临床'],
 '252112':['osteopathy','osteopathic medicine','osteopathic manipulative treatment','整骨医学','整骨疗法'],
 '251411':['optometry','clinical optometry','ocular therapeutics','视光学','眼视光学'],
 '271111':['trial advocacy','court advocacy','criminal law and procedure','civil procedure','legal ethics','法庭辩护','庭审技巧'],
 '271311':['legal ethics','administrative law','civil procedure','property law','real property','personal property','company law','法律伦理','民事诉讼法','公司法']
}
export const phrases={
 '252211':['acupuncture treatment','施针治疗','针灸治疗'],
 '252214':['dispensed chinese herbs','prescribed chinese herbal medicine','中药调剂','中药处方'],
 '252611':['diabetic foot assessment','podiatric assessment','糖尿病足评估'],
 '252111':['chiropractic adjustments','脊椎矫正治疗'],
 '252112':['osteopathic treatment','整骨治疗'],
 '251411':['optometric examinations','prescribed corrective lenses','屈光检查'],
 '271111':['appeared as counsel','cross examined witnesses','出庭辩护','交叉询问证人'],
 '271311':['drafted legal agreements','advised clients on contracts','起草法律协议','提供法律意见'],
 '261211':['game developer','game programmer','gameplay programmer','game development','interactive multimedia','games development','game mechanics','游戏开发','游戏程序'],
 '261312':['application development','implemented game logic','developed software','debugged code','coding applications','backend development','backend developer','unity3d','gameplay programmer','游戏编程'],
 '261313':['software architecture','software design','designed software','software development lifecycle','systems architecture'],
 '261314':['test automation','regression testing','unit testing','test cases','software testing'],
 '232413':['game designer','game design','digital design','interactive design','interaction design','游戏设计'],
 '224114':['data cleaning','cleaned datasets','built dashboards','created dashboards','data visualisation','data visualization','analysed datasets','analyzed datasets','sql queries'],
 '221112':['cost allocation','variance analysis','cost accounting','budget variance'],
 '221113':['tax returns','tax compliance','tax planning','gst returns'],
 '225112':['consumer surveys','market segmentation','consumer insights','market sizing'],
 '254415':['emergency nursing','critical care nursing','intensive care nursing','triaged patients'],
 '254422':['mental health nursing','psychiatric nursing'],
 '254425':['paediatric nursing','pediatric nursing'],
 '254423':['perioperative nursing','scrub nurse','theatre nursing'],
 '254424':['surgical nursing','postoperative nursing'],
 '225113':['marketing strategy','market research','product marketing','customer segmentation','brand strategy'],
 '225111':['advertising campaigns','advertising agency','media buying'],
 '221111':['financial statements','general ledger','bank reconciliation'],
 '351311':['menu planning','kitchen management','food costs'],
 '254412':['aged care','residential nursing','elderly patients']
}
const generic=new Set('first last payslip payslips employment employer registration verification assessment assessments practice company real total hours hour weekly paid unpaid chief per shift shifts duties salary employment contract month months years full time part week weeks day days year working position held annual grade grades transcript credits student study current present promotion implementation development execution experience high quality technical detail environment environments teams manager functional creative art designer lead supervise leadership requirements ensure coordinate management product project organisation business activities operations products services planning analysis design system professional direction activities support strategic resources communication'.split(' '))
const english=/^[a-z0-9 ]+$/

export function buildFinder(rows,index,evidence,run) {
 const steps=buildFinderSteps(rows,index,evidence)
 if(run)return run(steps)
 let step
 do { step=steps.next() } while(!step.done)
 return step.value
}
function* buildFinderSteps(rows,index,evidence){
 const majors=majorIndex(rows,evidence)
 if(rows.length!==index.length)throw Error('Index size mismatch')
 const frequency=new Map()
 const profiles=[]
 for(const [i,row] of rows.entries()){
  if(i && i%16===0)yield
  const entry=index[i]
  if(row.codes[entry.year]!==entry.code&&!Object.values(row.codes).includes(entry.code))throw Error('Index mismatch '+row.name)
  const terms=new Map()
  function add(word,weight,source){
   if(word.length<2||common.has(word)||terms.get(word)?.weight>=weight)return
   terms.set(word,{word,weight,source,latin:english.test(word)})
  }
  for(const name of [row.name,row.cn,...Object.values(row.codes)])add(clean(name),160,titles)
  if(entry.code==='272412')for(const w of ['口譯','口译','interpreting','simultaneous interpreting','consecutive interpreting','auslan interpreting'])add(clean(w),70,hint)
  if(entry.code==='272413')for(const w of ['筆譯','笔译','written translation','translation revision'])add(clean(w),70,hint)
  for(const word of row.words)add(clean(word),35,hint)
  for(const word of [...row.authorities,...row.groups])add(clean(word),25,'领域或机构')
  if(entry.code==='251912')for(const name of ['orthotist','prosthetist','prosthetics and orthotics','orthotics and prosthetics','義肢師','义肢师','假肢师','矫形器师','矯形器師'])add(clean(name),95,alias)
  if(entry.code==='252411')for(const name of ['occupational therapy','occupational therapy practice','職能治療師','职能治疗师','作業治療師','作业治疗师'])add(clean(name),95,alias)
  if(entry.code==='252712')for(const name of ['speech language pathologist','speech language therapy','speech and language therapist','speech and language therapy','dysphagia management','語言治療師','语言治疗师','言語治療師','言语治疗师'])add(clean(name),95,alias)
  if(entry.code==='232212')for(const name of ['land surveyor','hydrographic surveyor','cadastral surveyor','geodetic surveyor','mine surveyor','测量师','測量師','土地測量師','土地测量师','水文測量師','水文测量师','地籍測量師','地籍测量师'])add(clean(name),95,alias)
  if(entry.code==='233213')for(const name of ['quantity surveyor','construction cost consultant','construction cost planner','building economist','工程造价师','工程造價師','工料測量師','工料测量师'])add(clean(name),95,alias)
  if(entry.code==='252511')for(const name of ['physiotherapist','physical therapist','物理治療師','物理治疗师'])add(clean(name),95,alias)
  if(entry.code==='234914')for(const name of ['medical physicist','radiation oncology medical physicist','nuclear medicine physicist','醫學物理師','医学物理师'])add(clean(name),95,'医学物理 · ACPSEM')
  for(const name of communityTitles[entry.code]||[])add(clean(name),95,'CWA 职称线索')
  for(const name of imlTitles[entry.code]||[])add(clean(name),95,alias)
  for(const name of maritimeTitles[entry.code]||[])add(clean(name),95,alias)
  for(const name of entry.aliases){
   const full=clean(name)
   add(full,95,alias)
   for(const word of parts(full))if(word.length>=4)add(word,14,alias)
  }
  for(const word of entry.abs)add(word,12,task)
  for(const word of entry.vet)add(word,9,vet)
  for(const word of vocabulary.get(entry.code.slice(0,4))||[])add(clean(word),28,family)
  for(const word of vocabulary.get(entry.code)||[])add(clean(word),70,hint)
  const root=clean(row.cn).replace(/^其他/,'').replace(/(?:专业人员|技术人员|技术员|工作人员|工程师|工作者|管理人员|专员|技工|经理|医生|人员|师|员|工)$/,'')
  if(root.length>=2)add(root,30,titles)
  for(const word of terms.keys())frequency.set(word,(frequency.get(word)||0)+1)
  const context=[...(imlDuties[entry.code]||[]),...(phrases[entry.code]||[]),...(professionalStudies[entry.code]||[])].map(word=>({word,weight:68,source:hint,latin:english.test(word)}))
  profiles.push({row,terms:[...terms.values()],context})
 }
 return (query,documentMode=false,submitted=false,includeMajors=true)=>{
  const fieldSearch=includeMajors&&!documentMode&&majors.get(fieldKey(query.slice(0,512),true))
  const majorResult=(row,{term,exploratory})=>({row,score:exploratory?1400:1200,hits:[term],reason:exploratory?'专业方向探索 · 仅供找职业，未判定资格或工作经历':'VETASSESS 专业示例 · 另核学历及工作要求'})
  if(fieldSearch&&fieldKey(query.slice(0,512)))return [...fieldSearch].map(([row,term])=>majorResult(row,term))
  let text=clean(query).slice(0,documentMode?Infinity:512)
  // A domain modifying a translation assignment is not an independent job.
  // Preserve separate occurrences, including a second occupation in the same CV.
  if(documentMode)text=text
   .replace(/\b(?:medical|healthcare|clinical|legal|court|hospital) (translat(?:ion|or|ing)|interpret(?:er|ing|ation))\b/g,'$1')
   .replace(/\b(translat(?:ion|or|ing|ed)|interpret(?:er|ing|ation|ed)) (?:in|for|at) (?:a |the )?(?:medical|healthcare|clinical|legal|court|hospital) (?:settings?|contexts?|assignments?)\b/g,'$1')
   .replace(/(?:\u533b\u7597|\u533b\u5b66|\u6cd5\u5f8b|\u6cd5\u5ead|\u533b\u9662|\u4e34\u5e8a)(?:\u573a\u5408|\u9886\u57df|\u6587\u4ef6)?(?:\u7684)?([\u53e3\u7b14]\u8bd1)/g,'$1')
  if(!text)return documentMode?[]:rows.map(row=>({row,hits:[],score:0}))
  const padded=' '+text.replace(/([a-z0-9])(?=[\u3400-\u9fff])|([\u3400-\u9fff])(?=[a-z0-9])/g,'$1$2 ')+' '
  const tokens=documentMode?new Set(padded.split(' ')):null
  const svContext=documentMode&&/\b(?:hydrographic|land|cadastral|mine|geodetic|engineering) surveyors?\b|(?:土地|水文|地籍)[测測]量[师師]/.test(text)
  const qsContext=documentMode&&/\bquantity surveyors?\b|工料[测測]量[师師]|工程造[价價][师師]/.test(text)
  const ptContext=documentMode&&/\b(?:physical therapist|physiotherapist)s?\b|物理治[疗療][师師]/.test(text)
  const mpContext=documentMode&&/\bmedical physicists?\b|医学物理师|醫學物理師/.test(text)
  const opContext=documentMode&&/\b(?:orthotist|prosthetist|prosthetics and orthotics|orthotics and prosthetics)\b|(?:[义義]肢|假肢|[矫矯]形器)[师師]/.test(text)
  const otContext=documentMode&&/\boccupational therap(?:ist|y)\b|[职職]能治[疗療]|作[业業]治[疗療]/.test(text)
  const speechContext=documentMode&&/\bspeech(?: language| and language)? (?:patholog(?:y|ist)|therap(?:y|ist))\b|言[语語](?:病理|治[疗療])|[语語]言治[疗療]/.test(text)
  const dietContext=documentMode&&/\b(?:dietitian|dietician|dietetics|medical nutrition therapy)\b|临床营养师|营养治疗/.test(text)
  const vetContext=documentMode&&/\b(?:veterinarian|doctor of veterinary medicine|bachelor of veterinary science)\b|兽医(?:师|学士|临床)/.test(text)
  const archContext=documentMode&&/\b(?:master of architecture|architectural design|architectural drawings)\b|建筑设计/.test(text)
  const nuclearContext=documentMode&&/\bnuclear medicine technolog(?:ist|y)\b|核医学技师/.test(text)
  const pilotContext=documentMode&&/\b(?:helicopter|aeroplane|airplane|fixed wing) pilot\b|直升机驾驶员|飞机驾驶员/.test(text)
  const dentistContext=documentMode&&/\bdentist\b|\bdental specialist\b|\borthodontist\b|\u7259\u533b|\u7259\u79d1\u533b\u751f/.test(text)
  const pharmacyContext=documentMode&&(/\bpharmacist\b|药剂师|药师/.test(text))
  const result=[]
  const longer=new Set()
  const candidates=[]
  for(const {row,terms,context} of profiles){
   const matches=[]
   for(const term of documentMode?[...terms,...context]:terms){
    const {word,weight,latin}=term
    if(documentMode&&latin&&(!tokens.has(word.split(' ')[0])||(!word.includes(' ')&&word.length<3)))continue
    if(latin?!padded.includes(' '+word+' '):!text.includes(word))continue
    if(documentMode&&generic.has(word)&&weight<95)continue
    if(documentMode&&word==='product manager'&&/\b(?:tech[a-z]*|digital|software|platform|engineering|it|ict) product manager\b|\b(?:developer|programmer|software|programming|developer tools|game design)\b/.test(text)&&!/(marketing|branding|pricing|market research)/.test(text))continue
    const rarity=Math.log2(1+rows.length/(frequency.get(word)||1))
    const exact=word===text
    const points=weight*(1+rarity/12)+(exact?(weight===160?10000:weight===95?2000:80):0)
    if(!latin&&word.length>2)longer.add(word)
    matches.push({...term,points})
   }
   if(!matches.length){
    if(!documentMode&&text.length>=2&&(!english.test(text)||!frequency.has(text))&&row.terms.includes(text))result.push({row,hits:[text],score:1,reason:'部分文字'})
    continue
   }
   candidates.push({row,matches})
  }
  // Avoid matching 木工 inside 土木工程. Keep a short term if it occurs independently.
  const blocked=new Set()
  for(const phrase of longer){
   for(let i=0;i<phrase.length-1;i++){
    const pair=phrase.slice(i,i+2)
    if(!text.replaceAll(phrase,' ').includes(pair))blocked.add(pair)
   }
  }
  // A title like "Marine Surveyor" should not suggest every other surveyor.
  if(documentMode){
   // Suppress embedded Chinese fragments only if every occurrence is inside a longer title.
   const covered=new Uint32Array(text.length)
   for(const {matches} of candidates)for(const {latin,word,weight} of matches){
    if(latin||weight<95||word.length<3)continue
    for(let i=text.indexOf(word);i!==-1;i=text.indexOf(word,i+1)){
     for(let n=i;n<i+word.length;n++)covered[n]=Math.max(covered[n],word.length)
    }
   }
   for(const {matches} of candidates)for(const {latin,word} of matches){
    if(latin)continue
    let independent=false
    for(let i=text.indexOf(word);i!==-1;i=text.indexOf(word,i+1)){
     if(covered[i]<=word.length||covered[i+word.length-1]<=word.length){independent=true;break}
    }
    if(!independent)blocked.add(word)
   }
   if(submitted){
    // Suppress complete sub-titles only where a longer title explains every occurrence.
    const embedded=new Map()
    for(const {matches} of candidates)for(const {word,weight,latin} of matches){
     if(!latin||weight<95||!word.includes(' '))continue
     for(let pos=padded.indexOf(' '+word+' ');pos!==-1;pos=padded.indexOf(' '+word+' ',pos+1)){
      const end=pos+word.length+1
      for(let p=pos;p<end;p=padded.indexOf(' ',p+1))embedded.set(p,Math.max(embedded.get(p)||0,end))
     }
    }
    for(const {matches} of candidates)for(const {word,weight,latin} of matches){
     if(!latin||weight<95||!word.includes(' '))continue
     let pos=padded.indexOf(' '+word+' ')
     while(pos!==-1&&((embedded.get(pos)||0)>pos+word.length+1||(embedded.get(padded.lastIndexOf(' ',pos-1))||0)>=pos+word.length+1&&pos>0)){
      pos=padded.indexOf(' '+word+' ',pos+1)
     }
     if(pos===-1)blocked.add(word)
    }
   }
   const spans=new Map()
   for(const {matches} of candidates)for(const {latin,word,weight} of matches){
    if(!latin||weight<68||!word.includes(' '))continue
    for(let i=padded.indexOf(' '+word+' ');i!==-1;i=padded.indexOf(' '+word+' ',i+1)){
     for(const token of word.matchAll(/[^ ]+/g)){
      if(!spans.has(token[0]))spans.set(token[0],new Set())
      spans.get(token[0]).add(i+token.index)
     }
    }
   }
   for(const [token,hits] of spans){
    let i=padded.indexOf(' '+token+' ')
    while(i!==-1&&hits.has(i))i=padded.indexOf(' '+token+' ',i+1)
    if(i===-1)blocked.add(token)
   }
  }
  for(const {row,matches} of candidates){
   matches.sort((a,b)=>b.points-a.points||b.word.length-a.word.length)
   const best=[]
   for(const m of matches){
    if(blocked.has(m.word))continue
    if(best.some(x=>x.word.includes(m.word)||m.word.includes(x.word)))continue
    best.push(m)
    if(best.length===6)break
   }
   if(!best.length)continue
   if(submitted){
    const specific=best.filter(term=>!weakTerm(term,row))
    if(!specific.some(t=>t.weight>=28)&&specific.filter(t=>(frequency.get(t.word)||1)<16).length<3)continue
    // A care setting alone cannot identify a nursing role.
    if(index[row.i].code==='254412'&&!best.some(t=>t.weight>=95)&&!/(?:\b(?:rn|nurse|nursing|nurses)\b|护士|護理師|护理师)/i.test(text))continue
    best.splice(0,best.length,...specific)
   }
   if(svContext&&index[row.i].code!=='232212'&&best.every(m=>['data','research','science','studies','statistics','methods','project','outside','industry','professional','technology','safety','workshop','positioning','signals','placement','political','ethics','australia'].includes(m.word))&&!matches.some(m=>m.weight>=95&&!blocked.has(m.word)))continue
   if(qsContext&&best.every(m=>['claims','cost','estimating','quantities','quantity','surveying'].includes(m.word))&&(/^(Insurance |Retail Buyer|Surveying or Spatial)/.test(row.name))&&!matches.some(m=>m.weight>=95&&!blocked.has(m.word)))continue
   if(ptContext&&index[row.i].code!=='252511'&&best.every(m=>['clinical','human','paediatrics','physical','methods','research','rehabilitation','therapy','practice','outside'].includes(m.word)))continue
   if(mpContext&&index[row.i].code!=='234914'&&best.every(m=>['medical','radiation','imaging','nuclear','medicine','oncology','treatment','protection','outside'].includes(m.word)))continue
   if(opContext&&index[row.i].code!=='251912'&&best.every(m=>['prosthetist','clinical','casting','rehabilitation','human','fitting','orthotics','prosthetics'].includes(m.word)))continue
   if(opContext&&index[row.i].code==='251912'&&/dental prosthetist/.test(text)&&!/(?:orthotist|prosthetist|prosthetics and orthotics|orthotics and prosthetics)/.test(text.replaceAll('dental prosthetist',' '))&&best.every(m=>['prosthetist','clinical','prosthetics'].includes(m.word)))continue
   if(otContext&&index[row.i].code!=='252411'&&best.every(m=>['master','methods','occupational','therapy','health','mental','hand','child','intervention','university','academic','research','care','technology','development'].includes(m.word)))continue
   if(speechContext&&index[row.i].code!=='252712'&&best.every(m=>['language','pathology','clinical','disorders','motor','speech','intervention','therapy'].includes(m.word)))continue
   if(dietContext&&row.name!=='Dietitian'&&best.every(m=>['community','health','public','counselling','care','medical','clinical','service','outside','human','food','research','chemistry','therapy','nutrition'].includes(m.word)))continue
   if(vetContext&&row.name!=='Veterinarian'&&best.every(m=>['welfare','health','pathology','clinical','public','veterinary','animal','veterinarian','examination','university','prescribed','academic','medicine','internal','doctor','anatomy','animals','surgery','pharmacology','treatment','diagnosis'].includes(m.word)))continue
   if(archContext&&row.name!=='Architect'&&best.every(m=>['architect','visual','documentation','construction','environmental','architectural','master'].includes(m.word)))continue
   if(nuclearContext&&row.name!=='Nuclear Medicine Technologist'&&best.every(m=>['medicine','therapy','pet','imaging','nuclear','radiation','molecular','technology','camera','protection','science','clinical'].includes(m.word)))continue
   if(pilotContext&&best.every(m=>['air','flight','instrument','pilot','ground','systems','instructor','helicopter','aircraft','aeroplane','airplane','law','engine'].includes(m.word)))continue
   if(dentistContext&&row.name!=='Dentist'&&best.every(m=>['dental','dentist','牙医','oral','surgery','anatomy','biochemistry','physiology','pathology','paediatric'].includes(m.word)))continue
   if(pharmacyContext&&best.every(m=>['health','patient','patients','medicines','medication','review'].includes(m.word)))continue
   if(pharmacyContext&&index[row.i].code==='399913'&&best.every(m=>m.word==='dispensing')&&!/\b(?:optical|optician|eyewear|spectacles|lenses)\b/.test(text))continue
   if(documentMode&&!best.some(m=>m.weight>=28)&&best.filter(m=>(frequency.get(m.word)||1)<16).length<3)continue
   const score=best.reduce((sum,m)=>sum+m.points,0)
   result.push({row,...(documentMode?{titles:matches.filter(m=>m.weight>=95&&!blocked.has(m.word)).map(m=>m.word)}:{}),hits:best.map(m=>m.word),score,reason:best[0].source,examples:(vocabulary.get(index[row.i].code)||[]).filter(w=>!text.includes(clean(w))).slice(0,3)})
  }
  // A complete title or specialisation should not return a list of unrelated single tokens.
  // Explicit study fields are lookups only. Never expose a degree as a
  // job title, inferred duty or proof of skilled employment.
  if(fieldSearch)for(const [row,term] of fieldSearch){
   const existing=result.find(m=>m.row===row)
   if(existing?.score>=2000)continue
   const item=majorResult(row,term)
   if(existing)Object.assign(existing,item)
   else result.push(item)
  }
  const exactTitle=!documentMode&&result.some(r=>r.score>=2000)
  return result.filter(r=>!exactTitle||r.score>=2000||r.hits.includes(text)||fieldSearch&&fieldSearch.has(r.row)).sort((a,b)=>b.score-a.score||a.row.i-b.row.i)
 }
}
