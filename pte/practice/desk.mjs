// The member's own pages: daily plan, week figures, word book, goals and results, quick review, own templates.
import {types,byType,sections,shuffle,practiceSection,sourceReviewReason} from './model.mjs?v=29'
import {requiresAsqList} from './asq-list.mjs?v=1'
import {dictationTarget} from './dictation-target.mjs?v=2'
import {skillEvidence} from './practice-focus.mjs?v=37'
import {practiceId} from './practice-identity.mjs?v=1'
import {recentPractice,skillPractice} from './skill-coverage.mjs?v=42'
import {dayKey,addDays,daysBetween,weekday,planOn,planProgress,submittedPractice,monday,weekTable,commonWords,exampleFor,sameWord,validScore,scoreOverview,scoreDate} from './notebook.mjs?v=4'
const FROM={all:'全部题目',new:'未练习',wrong:'待复习',stars:'已收藏'}
const SPAN={one:'只这一天',7:'连续 7 天',15:'连续 15 天',20:'连续 20 天',every:'每天'}
const TEMPLATES=['DI','RL','SGD','RTS','SWT','WE','SST']
const FLASH=['WFD','RS','ASQ']
export function desk({$,state,save,move,btn,icon,escape,notify,empty,bank,history,latest,isDue,playable,complete,solve,start,redraw}){
 const today=()=>dayKey(Date.now())
 const short=key=>+key.slice(5,7)+' 月 '+ +key.slice(8)+' 日'
 const head=(title,sub='',back=true)=>`<div class="heading">${!back?'':btn('go:home',icon('back',16)+' 练习中心','link')}<h1>${title}</h1>${sub?'<p>'+sub+'</p>':''}</div>`
 const option=(v,label,on)=>`<option value="${escape(v)}"${on?' selected':''}>${escape(label)}</option>`
 const chips=(act,list,on)=>'<div class="chips" role="group">'+list.map(([v,label])=>btn(act+':'+v,label,'',`aria-pressed="${v===on}"`)).join('')+'</div>'

 // Daily plan
 let planDay=today()
 const candidates=(p,submitted)=>bank().filter(q=>q.type===p.type&&fullPractice(q)&&(p.from==='new'?!submitted.has(practiceId(q.id)):p.from==='wrong'?isDue(q.id):p.from==='stars'?state.star.includes(q.id):true))
 const progress=date=>planProgress(state.plan,date,history())
 const sum=(rows,k)=>rows.reduce((s,p)=>s+p[k],0)
 function plan(){
  if(planDay<today())planDay=today()
  const rows=progress(planDay),now=planDay===today(),n=sum(rows,'n'),done=sum(rows,'done')
  move(head('每日计划',now?(n?`今天 ${done} / ${n} 题${done>=n?'，已完成':''}`:'选好题型和题数，每天照着练。'):short(planDay)+(n?` · 共 ${n} 题`:''),false)+
  `<p class="muted">每天每道题只记一次。跳过、设备异常、文字速记、无录音演练和错空重练不占计划题数。已提交的完整作答可先记进度，分数另行核对。</p><div class="days">${Array.from({length:7},(_,i)=>{const d=addDays(today(),i);return btn('planDay:'+d,`<small>${i?'周'+weekday(d):'今天'}</small><b>${+d.slice(8)}</b><i${planOn(state.plan,d).length?' class="on"':''}></i>`,'',`aria-pressed="${d===planDay}" aria-label="${short(d)}"`)}).join('')}</div>
  <section class="box">${rows.length?rows.map(p=>`<div class="item"><div class="grow"><b>${byType[p.type].cn}　${p.type}</b><p>${[FROM[p.from],p.end===''?'每天':p.start===p.end?'只这一天':'到 '+short(p.end)].join(' · ')}</p></div><span>${now?p.done+' / ':''}${p.n} 题</span>${now&&p.done<p.n?btn('planStart:'+p.id,'开始','soft'):now?'<span class="ok">完成</span>':''}${btn('planDrop:'+p.id,'移除','link')}</div>`).join(''):empty('这一天还没有计划。')}
  ${now&&rows.filter(p=>p.done<p.n).length>1?'<div class="row end">'+btn('planAll',icon('play',17)+'按计划开始','primary')+'</div>':''}</section>
  <section class="box"><h3>加入计划</h3><div class="fields"><label>题型<select id="planType">${sections.map((s,i)=>`<optgroup label="${s}">${types.filter(t=>t.section===i).map(t=>option(t.code,t.cn+' '+t.code)).join('')}</optgroup>`).join('')}</select></label>
  <label>题数<input id="planN" type="number" min="1" max="50" value="5"></label>
  <label>从哪里选题<select id="planFrom">${Object.entries(FROM).map(([v,l])=>option(v,l)).join('')}</select></label>
  <label>持续<select id="planSpan">${['one','7','15','20','every'].map(v=>option(v,SPAN[v])).join('')}</select></label>${btn('planAdd','加入','primary')}</div></section>`)
 }
 function begin(rows){
  if(!rows.length)return notify('计划已经更新，请查看今天的进度。')
  const answered=history().filter(submittedPractice),submitted=new Set(answered.map(h=>practiceId(h.id))),date=today()
  const did=new Set(answered.filter(h=>dayKey(h.time)===date).map(h=>practiceId(h.id))),ids=[],planIds=[]
  // Reserve scarce choices (for example a single starred item) before
  // filling broader pools. Present questions in the learner's plan order.
  const choices=rows.map(p=>{
   const variants=new Map()
   for(const q of shuffle(candidates(p,submitted))){
    const key=practiceId(q.id)
    if(!did.has(key)&&!variants.has(key))variants.set(key,q.id)
   }
   const list=[...variants.keys()].sort((a,b)=>Number(submitted.has(a))-Number(submitted.has(b)))
   return {p,chosen:new Set(),variants,list}
  })
  const assigned=new Map()
  function reserve(slot,visited){
   if(visited.has(slot))return false
   visited.add(slot)
   // Move another row's assignment only when it can still be filled.
   const id=slot.list.find(id=>!assigned.has(id))??
    slot.list.find(id=>reserve(assigned.get(id),visited))
   if(id==null)return false
   assigned.get(id)?.chosen.delete(id)
   slot.chosen.add(id);assigned.set(id,slot)
   return true
  }
  for(const slot of [...choices].sort((a,b)=>a.list.length-b.list.length)){
   const {p,chosen}=slot
   while(chosen.size<p.n-p.done)if(!reserve(slot,new Set()))break
  }
  for(const {p,chosen,variants} of choices)for(const id of chosen){ids.push(variants.get(id));planIds.push(p.id)}
  return ids.length?start(ids,'free',false,planIds):notify('当前范围没有可补练的完整题目，请检查配音或更换选题范围。')
 }

 // Week figures, shown at the top of the study record
 let weekStart=monday(today())
 function week(){
  const w=weekTable(history(),weekStart,practiceSection),now=today(),cell=n=>n||'<span class="nil">0</span>'
  const column=i=>w.rows.reduce((s,r)=>s+r[i],0)
  return `<section class="box" id="week"><div class="spread"><h3>${weekStart===monday(now)?'本周':short(w.days[0])+' – '+short(w.days[6])}　${w.total} 次练习</h3><div class="row">${btn('week:-7','上一周','link')}${btn('week:7','下一周','link',weekStart===monday(now)?'disabled':'')}</div></div>
  <p>${w.different} 道不同题目 · ${w.minutes} 分钟</p>
  <p class="muted">这里统计练习次数，含重复练习、跳过和未计分记录。ASQ 归入听力，跨科题只记录一次。</p>
  <table class="weekTable"><thead><tr><th scope="col"><span class="vh">科目</span></th>${w.days.map(d=>`<th scope="col"${d===now?' class="now"':''}><small>周${weekday(d)}</small>${+d.slice(8)}</th>`).join('')}<th scope="col">合计</th></tr></thead>
  <tbody>${sections.map((s,i)=>`<tr><th scope="row">${s}</th>${w.rows[i].map(n=>'<td>'+cell(n)+'</td>').join('')}<td><b>${cell(w.rows[i].reduce((a,b)=>a+b,0))}</b></td></tr>`).join('')}</tbody>
  <tfoot><tr><th scope="row">合计</th>${w.days.map((_,i)=>'<td><b>'+cell(column(i))+'</b></td>').join('')}<td><b>${cell(w.total)}</b></td></tr></tfoot></table></section>`
 }

 // Word book
 let book='mine',drill,common,sentences,wordPage=0
 const lines=()=>sentences??=bank().filter(q=>q.type==='WFD'||q.type==='RS').map(q=>q.title)
 const dictated=()=>common??=commonWords(bank().filter(q=>q.type==='WFD').map(q=>q.title))
 const entries=()=>book==='mine'?state.vocab.map(word=>({word})):dictated()
 const say=text=>{const s=new SpeechSynthesisUtterance(text);s.lang='en-AU';speechSynthesis.cancel();speechSynthesis.speak(s)}
 const PAGE=40
 function words(){
  if(drill)return drilling()
  const all=entries(),known=all.filter(w=>state.known.includes(w.word)).length,spelled=all.filter(w=>state.spelled.includes(w.word)).length
  const pages=Math.ceil(all.length/PAGE);wordPage=Math.max(0,Math.min(wordPage,pages-1))
  move(head('单词本',book==='mine'?'自己加的单词，和听写时漏掉的词。':`WFD 题库原句里反复出现的 ${all.length} 个词，按出现次数排列。`)+
  chips('book',[['mine','我的单词 '+state.vocab.length],['wfd','WFD 常见词 '+dictated().length]],book)+
  `<section class="box">${all.length?`<div class="modes"><div><b>记忆</b><p>认识 ${known} / ${all.length}</p>${btn('drill:memory','看词认词','primary')}</div><div><b>听写</b><p>拼对 ${spelled} / ${all.length}</p>${btn('drill:spell','听音拼写','primary')}</div></div>`:''}
  ${book==='mine'?`<form class="row"><input class="grow" id="term" maxlength="70" placeholder="单词或固定搭配" aria-label="单词或固定搭配"><input class="grow" id="meaning" maxlength="100" placeholder="释义（可不填）" aria-label="释义">${btn('wordAdd','添加','primary','type="submit"')}</form>`:''}
  ${all.slice(PAGE*wordPage,PAGE*wordPage+PAGE).map((w,i)=>`<div class="item"><div class="grow"><b lang="en">${escape(w.word)}</b>${state.notes[w.word]?'<p>'+escape(state.notes[w.word])+'</p>':''}</div>${w.count?`<span class="muted0">${w.count} 句</span>`:''}${state.known.includes(w.word)?'<span class="ok">认识</span>':''}${btn('wordSay:'+(PAGE*wordPage+i),icon('wave'),'icon',`aria-label="朗读 ${escape(w.word)}"`)}${book==='mine'?btn('wordDrop:'+(PAGE*wordPage+i),'移除','link'):state.vocab.includes(w.word)?'<span class="muted0">已加入</span>':btn('wordKeep:'+(PAGE*wordPage+i),'加入我的单词','link')}</div>`).join('')||empty('还没有单词。听写时漏掉的词会自动加进来。')}
  ${pages>1?'<div class="row center">'+btn('wordPage:-1','上一页','soft',wordPage?'':'disabled')+(wordPage+1)+' / '+pages+btn('wordPage:1','下一页','soft',wordPage+1>=pages?'disabled':'')+'</div>':''}</section>`)
 }
 function begunDrill(mode){
  const learnt=mode==='memory'?state.known:state.spelled,all=entries().map(w=>w.word),rest=all.filter(w=>!learnt.includes(w))
  // Common words come in order of frequency, own words in any order. With everything learnt, the whole book is repeated.
  const list=(book==='mine'?shuffle(rest.length?rest:all):rest.length?rest:shuffle(all)).slice(0,20)
  drill={mode,list,i:0,shown:false,good:[]}
  words();if(mode==='spell')say(list[0])
 }
 function drilling(){
  const {mode,list,i,shown,good}=drill,memory=mode==='memory'
  if(i>=list.length){
   const missed=list.filter(w=>!good.includes(w))
   return move(head(memory?'看词认词':'听音拼写',`这一组 ${list.length} 个词，${memory?'认识':'拼对'} ${good.length} 个。`)+`<section class="box">${missed.length?'<h3>再看一遍</h3>'+missed.map(w=>`<div class="item"><b class="grow" lang="en">${escape(w)}</b><span>${escape(state.notes[w]||'')}</span></div>`).join(''):'<p>全部'+(memory?'认识':'拼对')+'。</p>'}<div class="row end">${btn('drill:'+mode,'再来一组','primary')}${btn('drillEnd','回到单词本','link')}</div></section>`)
  }
  const word=list[i],example=shown?exampleFor(word,lines()):'',note=state.notes[word]
  const right=!memory&&shown&&good.includes(word)
  move(`<div class="spread runhead">${btn('drillEnd',icon('back',17)+'结束','link')}<span>${i+1} / ${list.length}</span></div>
  <section class="box drill">${memory||shown?`<h1 lang="en">${escape(word)}</h1>`:'<h1>听音拼写</h1>'}${btn('drillSay',icon('wave')+' 朗读','link')}
  ${shown?`${memory?'':`<p class="${right?'ok':'miss'}">${right?'拼对了':'你写的是：'+escape(drill.typed||'（空）')}</p>`}${note?'<p>'+escape(note)+'</p>':''}${example?'<p lang="en" class="example">'+escape(example)+'</p>':''}`:''}
  ${memory&&!drill.missed?`<div class="row">${shown?'':btn('drillShow','看例句','soft')}${btn('drillMark:0','不认识','soft')}${btn('drillMark:1','认识','primary')}</div>`:
   shown?`<div class="row">${btn('drillNext','下一个','primary')}</div>`:`<form class="row"><input id="heard" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="写下听到的词">${btn('drillCheck','检查','primary','type="submit"')}</form>`}</section>`)
  $(drill.missed||shown&&!memory?'[data-act=drillNext]':'#heard')?.focus()
 }
 const advance=()=>{drill.i++;drill.shown=drill.missed=false;words();if(drill.mode==='spell'&&drill.i<drill.list.length)say(drill.list[drill.i])}

 // Goals and results. marks: overall, then the four skills in the order of `sections`.
 const NAMES=['总分',...sections]
 const until=()=>state.exam?daysBetween(today(),state.exam):-1
 const fullPractice=q=>playable(q)&&!sourceReviewReason(q.id)&&q.intact!==false&&
  (!byType[q.type]?.voice||q.type==='RTS'||q.audio||state.audio?.[q.id])
 function freshExamples(types){
  const needed=new Set(types),examples=new Map()
  if(!needed.size)return examples
  const seen=new Set(history().map(h=>practiceId(h.id)))
  for(const q of bank()){
   if(!needed.has(q.type)||seen.has(practiceId(q.id))||!fullPractice(q))continue
   examples.set(q.type,q.id)
   needed.delete(q.type)
   if(!needed.size)break
  }
  return examples
 }
 function targetChoice(type,target,listening,known){
  const rows=history()
  const evidence=()=>{
   const groups=skillEvidence(rows,Date.now())
   return (listening?groups.listening:groups.evidence).find(g=>g.type===type)
  }
  const need=known||evidence()
  if(!need||!target||need.target!==target)return null
  const seen=new Set(rows.map(h=>practiceId(h.id)))
  const usable=q=>q.type===type&&fullPractice(q)
  const fresh=bank().find(q=>usable(q)&&!seen.has(practiceId(q.id))&&
   (type==='ASQ'?requiresAsqList(q.id):dictationTarget(q,target)))
  if(fresh)return {kind:'new',id:fresh.id}
  const prior=need.targetIds?need:evidence()
  if(prior?.target!==target)return null
  const available=new Set(bank().filter(usable).map(q=>q.id))
  const id=prior.targetIds.find(item=>available.has(item))
  return id?{kind:'retry',id}:null
 }
 function targetButton(need){
  const {type,target,listening}=need
  const choice=targetChoice(type,target,listening,need)
  if(!choice)return '<span class="muted">暂无可用的完整'+(type==='ASQ'?'列举':'听写')+'题</span>'
  if(type==='ASQ')return btn('focusList:'+choice.kind,choice.kind==='new'?'练列举新题':'重练列举题','soft')
  const key=(listening?'listen':'write')+'-'+target+'-'+choice.kind
  return btn('focusDictation:'+key,choice.kind==='new'?'练同类新题 WFD':'重练同类题 WFD','soft')
 }
 function coveragePanel(coverage,practice){
  const fresh=freshExamples(practice.flat().map(g=>g.type))
  const available=new Set(bank().filter(fullPractice).map(q=>q.type))
  const labels=code=>code+' '+byType[code].cn
  const links=codes=>'<div class="row">'+codes.map(k=>available.has(k)?btn('coverageTry:'+k,labels(k),'soft'):
   '<span class="muted">'+labels(k)+'（暂无完整题目）</span>').join('')+'</div>'
  const coaching=items=>items.length?'<h4>下一步练习</h4>'+items.map(g=>
   '<div class="skillTip"><b>'+g.type+' · '+escape(g.title)+'</b><p>最近练过的 '+g.total+' 道不同题中，有 '+g.count+' 道在这一项未得满分。</p>'+
   (g.check?'<p>跨科题，单凭这项失分无法判断是哪一科的问题。'+escape(g.check)+'</p>':'')+
   '<p>'+escape(g.tip)+'</p>'+
   (g.target?targetButton(g):fresh.has(g.type)?btn('focusNew:'+g.type,'练新题 '+g.type,'soft'):available.has(g.type)?btn('coverageTry:'+g.type,'继续练 '+g.type,'soft'):'')+'</div>'
  ).join(''):''
  const rows=coverage.map(({skill,covered,remaining,total},i)=>
   '<details class="strategy"><summary>'+skill+' · 已练 '+covered.length+' / '+total+' 类 · 待补练 '+remaining.length+' 类</summary>'+coaching(practice[i])+
   (remaining.length?'<p>待补练</p>'+links(remaining):'<p>已覆盖全部相关题型。</p>')+
   (covered.length?'<p>已练习 · 可继续练习</p>'+links(covered):'')+'</details>'
  ).join('')
  return '<section class="box" id="skillCoverage"><h3>近 30 天各科题型覆盖</h3><p class="muted">按 Pearson 评分指南列出各科关联题型，只看有没有完成有效练习。跨科题会在两科出现，例如 RS 同时涉及听力和口语。覆盖数只计题型。练习建议看每道题最近一次有效作答，同一分项至少两道不同题未得满分才提示。建议不改变得分，不把发音分算入听力，也不推算考试分数。</p>'+rows+'</section>'
 }
 // Unsaved goals and exam recollections stay in this tab only. Do not
 // overwrite unchanged fields when a different device updates the account.
 const draftFields=new Map()
 const goalFields=['exam',...NAMES.map((_,i)=>'target'+i)]
 const resultFields=['scoreDay','recall',...NAMES.map((_,i)=>'score'+i)]
 function bindDrafts(ids,notice){
  // Static report rendering has no input controls.
  if(!$)return
  const note=$('#'+notice)
  const refresh=()=>{note.hidden=!ids.some(id=>draftFields.has(id))}
  for(const id of ids){
   const el=$('#'+id)
   if(draftFields.has(id)){
    if(el.value===draftFields.get(id))draftFields.delete(id)
    else el.value=draftFields.get(id)
   }
   el.addEventListener('input',()=>{
    if(el.value===el.defaultValue)draftFields.delete(id)
    else draftFields.set(id,el.value)
    refresh()
   })
  }
  refresh()
 }
 function savedFields(ids,notice){
  for(const id of ids){
   draftFields.delete(id)
   const el=$('#'+id)
   el.defaultValue=el.value
  }
  $('#'+notice).hidden=true
 }
 let chosenScore='',shownScores=[]
 const scoreLabel=s=>NAMES.map((n,i)=>s.marks[i]===''?'':n+' '+s.marks[i]).filter(Boolean).join(' · ')||'未填成绩'
 function comparison(rate){
  const {candidates,last,target,gap,priorities}=scoreOverview(state.scores,state.target,chosenScore)
  const pick=candidates.length>1?'<p>同一天有不同成绩，请选一份对照。本页不会合并多份成绩。</p>'+
   candidates.map(s=>btn('compareScore:'+s.key,scoreLabel(s),'soft','aria-pressed="'+(last===s)+'"')).join(' '):''
  const date=candidates.length?'<h3>成绩对照 · '+candidates[0].date+'</h3>':''
  const partial=last?.marks.slice(1).includes('')?'<p class="muted">只比较本次已填科目，空缺不从其他考试补入。</p>':''
  const tips=priorities.map(i=>'<div class="spread hint"><p>'+sections[i]+'距目标还差 '+gap[i+1]+' 分。</p>'+
   btn('goalPractise:'+i,'去练'+sections[i]+' '+icon('right',16),'primary')+'</div>').join('')
  return date+pick+partial+`<table class="goalTable"><thead><tr><th scope="col"><span class="vh">科目</span></th><th scope="col">目标</th><th scope="col">本次成绩</th><th scope="col">还差</th><th scope="col">近 30 天分区练习率</th></tr></thead><tbody>${NAMES.map((n,i)=>`<tr><th scope="row">${n}</th><td>${target[i]===''?'—':target[i]}</td><td>${last&&last.marks[i]!==''?last.marks[i]:'—'}</td><td>${gap[i]==null?'—':gap[i]>0?`<b class="far">${gap[i]} 分</b>`:'<span class="ok">已达到</span>'}</td><td>${i?rate(i-1):''}</td></tr>`).join('')}</tbody></table>`+tips
 }
 function examHistory(rows){
  shownScores=Array.isArray(state.scores)?state.scores.slice():[]
  return rows.length?`<section class="box"><h3>考试记录</h3>${rows.map(s=>`<div class="item"><div class="grow"><b>${escape(s.date)}${s.valid?'':' · 日期或分数待核对，未参与比较'}</b><p>${scoreLabel(s)}</p>${s.note?'<p class="reference">'+escape(s.note)+'</p>':''}</div>${btn('scoreDrop:'+s.i,'删除','link')}</div>`).join('')}</section>`:''
 }
 function goals(refreshOnly=false){
  const now=Date.now(),rowsNow=history(),{rates,coverage,distinct,paired,conflicts}=recentPractice(rowsNow,now),practice=skillPractice(rowsNow,now)
  const repeats=distinct.map(({count,retries,percent},i)=>retries?
   '<p><b>'+sections[i]+' · '+percent+'%</b>　'+count+' 道不同题，另有 '+retries+' 次重做</p>':'').join('')
  const modes={free:'自由练习',long:'长卷',short:'短卷',mini:'限时小测',mock:'模考',quick:'限时练习'}
  const changes=paired.length?'<details class="strategy" id="pairedPractice"><summary>同题重做与新题首答</summary>'+
   '<p class="fine">近 30 天，每题以最近一次有效作答为准，和同一编号、模式及评分版本下最早一次可比作答对照。题目版本不同、只有一次记录带版本信息、同一时间的记录有冲突或自由朗读选段时不做对照。两次都是旧记录时无法核实原题版本。简短问答的录音与文字输入分开比较，无法确认作答方式时不做对照。评分版本不同会分组显示。新题只看相同模式和评分版本下首次出现且只有一次有效作答的其他题目，题目难度可能不同。</p>'+
   paired.map(g=>'<div class="item"><div class="grow"><b>'+g.type+' · '+modes[g.mode]+(g.response==='audio'?' · 录音':g.response==='typed'?' · 文字输入':'')+(g.versionGroup?' · 评分版本分组 '+g.versionGroup:'')+' · '+g.pairs+' 道重做题</b>'+
    '<p>首次 '+g.first+'% → 最近 '+g.latest+'%</p><p>'+
    (g.newCount?'另有 '+g.newCount+' 道新题，首答 '+g.newPercent+'%。':'还没有可对照的新题。')+
    (g.pairs<3||g.newCount<3?'题数较少，建议再练不同题目。':'')+'</p></div></div>').join('')+'</details>':''
  const summary=()=>comparison(rate)+'<p class="fine">表中练习率按每次有效练习的得分率等权平均，重做也计入，不代表官方各科成绩。ASQ 仅计入听力练习，跨科题不重复计算。计时模式未答按零分计入练习率，不算已练习题型。自由练习跳过和待核对题均不计入。</p>'+
   (conflicts?'<p class="gradeReason">近 30 天有 '+conflicts+' 组同题同一时间的记录不一致，已从练习率和弱项分析中排除。请到学习记录核对原作答。</p>':'')+
   (repeats?'<div id="repeatSummary"><h3>近 30 天有重做的分区 · 每题只看最近一次</h3>'+repeats+
   '<p class="fine">每道题只取最近一次有效作答，再平均各题得分率。跳过、待核对和有争议的作答不计入。熟题表现不能预测新题成绩。</p>'+changes+'</div>':'')
  const rate=i=>rates[i].count?rates[i].percent+'%<br><small>'+rates[i].count+' 题'+(rates[i].skipped?'，含未答 '+rates[i].skipped+' 题':'')+'</small>':'—'
  if(refreshOnly){
   const panel=$('#skillCoverage')
   if(!panel)return
   // Keep unsaved target and exam edits, including keyboard focus.
   const compare=$('#scoreComparison'),html=summary()
   if(compare.innerHTML!==html){
    const active=compare.contains(document.activeElement)?document.activeElement.dataset.act:null
    const expanded=$('#pairedPractice')?.open
    compare.innerHTML=html
    if(expanded)$('#pairedPractice')?.setAttribute('open','')
    if(active)compare.querySelector('[data-act="'+CSS.escape(active)+'"]')?.focus({preventScroll:true})
   }
   if(JSON.stringify(shownScores)!==JSON.stringify(state.scores))
    $('#examHistory').innerHTML=examHistory(scoreOverview(state.scores,state.target).rows)
   const fresh=document.createElement('template')
   fresh.innerHTML=coveragePanel(coverage,practice)
   const next=fresh.content.querySelectorAll('details')
   panel.querySelectorAll('details').forEach((row,i)=>{
    if(row.innerHTML===next[i].innerHTML)return
    row.querySelector('summary').textContent=next[i].querySelector('summary').textContent
    while(row.children.length>1)row.lastElementChild.remove()
    row.append(...Array.from(next[i].children).slice(1))
   })
   return
  }
  const {rows,target}=scoreOverview(state.scores,state.target),left=until()
  const inputs=(id,values)=>NAMES.map((n,i)=>`<label>${n}<input type="number" min="10" max="90" id="${id+i}" value="${escape(values[i])}"></label>`).join('')
  move(head('目标与成绩',left>0?`距离考试还有 ${left} 天`:left===0?'今天考试':'')+
  `<section class="box"><div id="scoreComparison">${summary()}</div></section>
  ${coveragePanel(coverage,practice)}
  <section class="box"><h3>我的目标</h3><p hidden class="muted" id="goalDraft">尚未保存。练习后返回可继续填写，刷新或关闭页面会清除草稿。</p><div class="fields five">${inputs('target',target)}<label>考试日期<input type="date" id="exam" value="${escape(state.exam)}"></label>${btn('goalSave','保存目标','primary')}</div></section>
  <section class="box"><h3>记录一次考试</h3><p hidden class="muted" id="resultDraft">尚未保存。练习后返回可继续填写，刷新或关闭页面会清除草稿。</p><div class="fields five"><label>考试日期<input type="date" id="scoreDay" max="${today()}" value="${today()}"></label>${inputs('score',['','','','',''])}</div><label>考场回忆<textarea id="recall" rows="3" maxlength="3000" placeholder="记得的题目、题型和当时的情况"></textarea></label>${btn('scoreAdd','保存记录','primary')}</section>
  <div id="examHistory">${examHistory(rows)}</div>`)
  bindDrafts(goalFields,'goalDraft')
  bindDrafts(resultFields,'resultDraft')
 }

 // Quick review: sentences and short answers to read through, without answering
 let flashType='WFD',flashShow='rest',flashPage=0
 const flashAll=()=>bank().filter(q=>q.type===flashType&&q.state!=='review')
 function flash(){
  const all=flashAll(),have=new Set(state.flash),learnt=all.filter(q=>have.has(q.id)).length
  const list=flashShow==='all'?all:all.filter(q=>have.has(q.id)===(flashShow==='done')),pages=Math.ceil(list.length/30)
  flashPage=Math.max(0,Math.min(flashPage,pages-1))
  move(head('快速过题',`直接看原句，记住了就勾选。已掌握 <span id="learnt">${learnt}</span> / ${all.length}`)+chips('flashType',FLASH.map(k=>[k,byType[k].cn]),flashType)+
  `<section class="box"><div class="spread">${chips('flashShow',[['rest','未掌握'],['done','已掌握'],['all','全部']],flashShow)}<span>${list.length} 题</span></div>
  ${list.slice(flashPage*30,flashPage*30+30).map(q=>`<div class="item"><label class="tick grow"><input type="checkbox" data-flash="${escape(q.id)}"${have.has(q.id)?' checked':''}><span lang="en">${escape(q.title)}</span></label>${flashType==='ASQ'?btn('flashAnswer:'+q.id,'看答案','link'):''}${playable(q)?btn('retry:'+q.id,'练习','link'):''}</div>`).join('')||empty(flashShow==='rest'?'这个题型已经全部掌握。':'还没有勾选题目。')}
  ${pages>1?'<div class="row center">'+btn('flashPage:-1','上一页','soft',flashPage?'':'disabled')+(flashPage+1)+' / '+pages+btn('flashPage:1','下一页','soft',flashPage+1>=pages?'disabled':'')+'</div>':''}</section>`)
 }

 // Own templates
 let template='DI'
 function templates(){
  move(head('我的模板','写下自己的开头、连接句和结尾。自由练习时可以展开对照，模拟考试不显示。')+chips('template',TEMPLATES.map(k=>[k,byType[k].cn+(state.templates[k]?' ·':'')]),template)+
  `<section class="box"><h3>${byType[template].cn}</h3><p>内容分看的是有没有答到题目，模板只用来搭框架。</p><textarea id="templateText" lang="en" rows="10" maxlength="3000" spellcheck="true" aria-label="${byType[template].cn}模板">${escape(state.templates[template]||'')}</textarea><div class="row end">${btn('templateSave','保存模板','primary')}${btn('list:'+template,'练'+byType[template].cn,'link')}</div></section>`)
 }
 const templateFor=k=>state.templates[k]?`<details class="aids"><summary>我的模板</summary><p class="reference" lang="en">${escape(state.templates[k])}</p></details>`:''

 // Folders for favourites
 let folder=''
 const folderBar=()=>`<div class="spread folders">${chips('folder',[['','全部收藏'],...state.folders.map((f,i)=>[String(i),escape(f.name)])],folder)}<form class="row"><input id="folderName" maxlength="20" placeholder="新收藏夹名称" aria-label="新收藏夹名称">${btn('folderAdd','新建','soft','type="submit"')}${folder===''?'':btn('folderDrop','删除此收藏夹','link')}</form></div>`
 const inFolder=id=>folder===''||state.folders[folder]?.ids.includes(id)
 const folderPick=id=>state.folders.length?`<select data-file="${escape(id)}" aria-label="放入收藏夹"><option value="">未分类</option>${state.folders.map((f,i)=>option(i,f.name,f.ids.includes(id))).join('')}</select>`:''
 const unfile=id=>state.folders.forEach(f=>{f.ids=f.ids.filter(x=>x!==id)})

 const read=id=>$('#'+id).value.trim()
 const marks=id=>{const v=NAMES.map((_,i)=>read(id+i));return v.every((x,i)=>$('#'+id+i).validity.valid&&validScore(x))?v.map(x=>x===''?'':+x):notify('分数请填 10–90 的整数')}
 const views={plan,words,goals,flash,templates}
 const acts={
  planDay(v){planDay=v;plan()},
  planAdd(){
   const n=+read('planN'),span=read('planSpan')
   if(!Number.isInteger(n)||n<1||n>50)return notify('题数请填 1–50 的整数')
   state.plan.push({id:Date.now().toString(36),type:read('planType'),n,from:read('planFrom'),start:planDay,end:span==='every'?'':span==='one'?planDay:addDays(planDay,span-1)})
   save();plan()
  },
  planDrop(v){
   const p=state.plan.find(x=>x.id===v)
   if(p.start!==p.end&&!confirm('这项计划包含其他日期，会一起移除。'))return
   state.plan=state.plan.filter(x=>x!==p);save();plan()
  },
  planStart(v){return begin(progress(today()).filter(p=>String(p.id)===v&&p.done<p.n))},
  planAll(){return begin(progress(today()).filter(p=>p.done<p.n))},
  week(v){weekStart=addDays(weekStart,+v);$('#week').outerHTML=week()},
  book(v){book=v;wordPage=0;words()},
  wordPage(v){wordPage+=+v;words()},
  wordAdd(){
   const word=read('term'),note=read('meaning')
   if(!word)return notify('请先填写单词')
   if(!state.vocab.includes(word))state.vocab.unshift(word)
   if(note)state.notes[word]=note
   save();words();$('#term').focus()
  },
  wordSay(v){say(entries()[v].word)},
  wordKeep(v){state.vocab.unshift(entries()[v].word);save();words()},
  wordDrop(v){const [w]=state.vocab.splice(+v,1);delete state.notes[w];save();words()},
  drill(v){begunDrill(v)},
  drillEnd(){drill=null;words()},
  drillSay(){say(drill.list[drill.i])},
  drillShow(){drill.shown=true;words()},
  drillMark(v){
   const w=drill.list[drill.i],yes=v==='1'
   state.known=state.known.filter(x=>x!==w);if(yes){state.known.push(w);drill.good.push(w)}
   save();if(!yes&&!drill.shown){drill.shown=drill.missed=true;return words()}
   advance()
  },
  drillCheck(){
   const w=drill.list[drill.i];drill.typed=read('heard');drill.shown=true
   state.spelled=state.spelled.filter(x=>x!==w);if(sameWord(drill.typed,w)){state.spelled.push(w);drill.good.push(w)}
   save();words()
  },
  drillNext(){advance()},
  goalSave(){
   const v=marks('target')
   if(!v)return
   state.target=v;state.exam=read('exam');save()
   savedFields(goalFields,'goalDraft')
   const left=until()
   $('#app .heading').outerHTML=head('目标与成绩',left>0?`距离考试还有 ${left} 天`:left===0?'今天考试':'')
   goals(true);notify('目标已保存')
  },
  goalPractise(v){
   const row=$('#skillCoverage')?.querySelectorAll('details')[+v]
   if(!row)return
   row.open=true
   row.querySelector('summary').focus({preventScroll:true})
   row.scrollIntoView({block:'start'})
  },
  focusList(kind){
   const choice=targetChoice('ASQ','list',false)
   if(!choice||choice.kind!==kind)return notify('练习记录或题目已更新，请重新查看列举题建议。')
   return start([choice.id])
  },
  focusDictation(key){
   const [skill,target,kind]=key.split('-')
   const choice=targetChoice('WFD',target,skill==='listen')
   if(!choice||choice.kind!==kind)return notify('练习记录或题目已更新，请重新查看听写建议。')
   return start([choice.id])
  },
  focusNew(type){
   const id=freshExamples([type]).get(type)
   return id?start([id]):notify('暂无未练过的完整题目。请重新查看复习建议。')
  },
  coverageTry(type){
   const pool=candidates({type,from:'all'})
   const records=latest(),seen=new Map()
   // Even an unavailable edition may have exposed this passage already.
   // Never substitute a different ID for an explicit review request.
   for(const [id,h] of Object.entries(records)){
    const key=practiceId(id)
    if(Number.isSafeInteger(h.time))seen.set(key,Math.max(seen.get(key)??0,h.time))
   }
   const oldest=(list,time)=>list.reduce((best,q)=>!best||time(q.id)<time(best.id)?q:best,null)
   const next=oldest(pool.filter(q=>isDue(q.id)),id=>records[id]?.time??0)||
    oldest(pool,id=>seen.get(practiceId(id))??0)
   return next?start([next.id]):notify('暂时没有可用的完整练习，请先检查题目配音。')
  },
  compareScore(v){chosenScore=v;goals(true)},
  scoreAdd(){
   const v=marks('score'),date=read('scoreDay'),note=read('recall')
   if(!v)return
   if(!scoreDate(date))return notify('请填写今天或更早的有效考试日期')
   if(v.every(x=>x==='')&&!note)return notify('请填写分数或考场回忆')
   state.scores.push({date,marks:v,note});chosenScore='';save()
   $('#scoreDay').value=today();$('#recall').value=''
   NAMES.forEach((_,i)=>{$('#score'+i).value=''})
   savedFields(resultFields,'resultDraft')
   goals(true);notify('考试记录已保存')
  },
  scoreDrop(v){
   if(JSON.stringify(shownScores[v])!==JSON.stringify(state.scores[v]))return notify('考试记录已同步变更，请重新打开目标页核对。')
   if(confirm('删除这次考试记录？')){state.scores.splice(+v,1);save();goals(true)}
  },
  flashType(v){flashType=v;flashPage=0;flash()},
  flashShow(v){flashShow=v;flashPage=0;flash()},
  flashPage(v){flashPage+=+v;flash()},
  async flashAnswer(v,el){const q=await solve(v),p=document.createElement('b');p.lang='en';p.textContent=[q.answer].flat().join(' / ').replace(/^[-–\s]+/,'')||'—';el.replaceWith(p)},
  template(v){template=v;templates()},
  templateSave(){const v=read('templateText');if(v)state.templates[template]=v;else delete state.templates[template];save();templates();notify(v?'模板已保存':'模板已清空')},
  folder(v){folder=v;redraw('list')},
  folderAdd(){
   const name=read('folderName')
   if(!name)return notify('请填写收藏夹名称')
   if(state.folders.some(f=>f.name===name))return notify('已有同名收藏夹')
   state.folders.push({name,ids:[]});save();redraw('list')
  },
  folderDrop(){if(confirm('删除收藏夹？里面的题目仍保留在收藏里。')){state.folders.splice(+folder,1);folder='';save();redraw('list')}}
 }
 // Forms only exist so that Enter works; their button carries the action.
 document.addEventListener('submit',e=>e.preventDefault())
 return {
  views,week,progress,until,templateFor,folderBar,inFolder,folderPick,unfile,freshExamples,targetButton,
  refreshGoals:()=>goals(true),
  leave(){drill=null},
  openFolders(){folder=''},
  run:(name,value,el)=>acts[name](value,el),
  has:name=>Object.hasOwn(acts,name),
  input(el){
   if(el.dataset.flash){const id=el.dataset.flash;state.flash=state.flash.filter(x=>x!==id);if(el.checked)state.flash.push(id);save();$('#learnt').textContent=+$('#learnt').textContent+(el.checked?1:-1);return true}
   if(el.dataset.file){unfile(el.dataset.file);if(el.value!=='')state.folders[el.value].ids.push(el.dataset.file);save();if(folder!=='')redraw('rows');return true}
   return false
  }
 }
}
