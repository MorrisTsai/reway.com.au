// The member's own pages: daily plan, week figures, word book, goals and results, quick review, own templates.
import {types,byType,sections,practiceRate,shuffle} from './model.mjs?v=13'
import {dayKey,addDays,daysBetween,weekday,planOn,planProgress,monday,weekTable,commonWords,exampleFor,sameWord,validScore,latestScore} from './notebook.mjs?v=1'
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
 const candidates=p=>bank().filter(q=>q.type===p.type&&playable(q)&&(p.from==='new'?!latest()[q.id]:p.from==='wrong'?isDue(q.id):p.from==='stars'?state.star.includes(q.id):true))
 const progress=date=>planProgress(state.plan,date,history())
 const sum=(rows,k)=>rows.reduce((s,p)=>s+p[k],0)
 function plan(){
  if(planDay<today())planDay=today()
  const rows=progress(planDay),now=planDay===today(),n=sum(rows,'n'),done=sum(rows,'done')
  move(head('每日计划',now?(n?`今天 ${done} / ${n} 题${done>=n?'，已完成':''}`:'选好题型和题数，每天照着练。'):short(planDay)+(n?` · 共 ${n} 题`:''),false)+
  `<div class="days">${Array.from({length:7},(_,i)=>{const d=addDays(today(),i);return btn('planDay:'+d,`<small>${i?'周'+weekday(d):'今天'}</small><b>${+d.slice(8)}</b><i${planOn(state.plan,d).length?' class="on"':''}></i>`,'',`aria-pressed="${d===planDay}" aria-label="${short(d)}"`)}).join('')}</div>
  <section class="box">${rows.length?rows.map(p=>`<div class="item"><div class="grow"><b>${byType[p.type].cn}　${p.type}</b><p>${[FROM[p.from],p.end===''?'每天':p.start===p.end?'只这一天':'到 '+short(p.end)].join(' · ')}</p></div><span>${now?p.done+' / ':''}${p.n} 题</span>${now&&p.done<p.n?btn('planStart:'+state.plan.findIndex(x=>x.id===p.id),'开始','soft'):now?'<span class="ok">完成</span>':''}${btn('planDrop:'+p.id,'移除','link')}</div>`).join(''):empty('这一天还没有计划。')}
  ${now&&rows.filter(p=>p.done<p.n).length>1?'<div class="row end">'+btn('planAll',icon('play',17)+'按计划开始','primary')+'</div>':''}</section>
  <section class="box"><h3>加入计划</h3><div class="fields"><label>题型<select id="planType">${sections.map((s,i)=>`<optgroup label="${s}">${types.filter(t=>t.section===i).map(t=>option(t.code,t.cn+' '+t.code)).join('')}</optgroup>`).join('')}</select></label>
  <label>题数<input id="planN" type="number" min="1" max="50" value="5"></label>
  <label>从哪里选题<select id="planFrom">${Object.entries(FROM).map(([v,l])=>option(v,l)).join('')}</select></label>
  <label>持续<select id="planSpan">${['one','7','15','20','every'].map(v=>option(v,SPAN[v])).join('')}</select></label>${btn('planAdd','加入','primary')}</div></section>`)
 }
 function begin(rows){
  const did=new Set(history().filter(h=>dayKey(h.time)===today()).map(h=>h.id)),ids=[]
  for(const p of rows){
   const list=candidates(p).filter(q=>!did.has(q.id)&&!ids.includes(q.id)),fresh=q=>latest()[q.id]?1:0
   ids.push(...shuffle(list).sort((a,b)=>fresh(a)-fresh(b)).slice(0,p.n-p.done).map(q=>q.id))
  }
  return ids.length?start(ids):notify('“'+FROM[rows[0].from]+'”里没有可以练的题目了，可以换一个选题范围')
 }

 // Week figures, shown at the top of the study record
 let weekStart=monday(today())
 function week(){
  const w=weekTable(history(),weekStart,k=>byType[k]?.section),now=today(),cell=n=>n||'<span class="nil">0</span>'
  const column=i=>w.rows.reduce((s,r)=>s+r[i],0)
  return `<section class="box" id="week"><div class="spread"><h3>${weekStart===monday(now)?'本周':short(w.days[0])+' – '+short(w.days[6])}　${w.total} 次练习</h3><div class="row">${btn('week:-7','上一周','link')}${btn('week:7','下一周','link',weekStart===monday(now)?'disabled':'')}</div></div>
  <p>${w.different} 道不同题目 · ${w.minutes} 分钟</p>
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
 function rate(section){
  const since=Date.now()-30*86400000,rows=history().filter(h=>h.time>since&&byType[h.type]?.section===section&&complete(h))
  return rows.length?Math.round(100*rows.reduce((s,h)=>s+practiceRate(h),0)/rows.length)+'%':'—'
 }
 const until=()=>state.exam?daysBetween(today(),state.exam):-1
 function goals(){
  const last=latestScore(state.scores),target=state.target,left=until()
  const gap=NAMES.map((_,i)=>last&&target[i]!==''&&last.marks[i]!==''?target[i]-last.marks[i]:null)
  const worst=gap.slice(1).reduce((b,g,i)=>g>0&&(b<0||g>gap[b+1])?i:b,-1)
  const inputs=(id,values)=>NAMES.map((n,i)=>`<label>${n}<input type="number" min="10" max="90" id="${id+i}" value="${escape(values[i])}"></label>`).join('')
  move(head('目标与成绩',left>0?`距离考试还有 ${left} 天`:left===0?'今天考试':'')+
  `<section class="box"><table class="goalTable"><thead><tr><th scope="col"><span class="vh">科目</span></th><th scope="col">目标</th><th scope="col">最近成绩</th><th scope="col">还差</th><th scope="col">近 30 天练习得分率</th></tr></thead><tbody>${NAMES.map((n,i)=>`<tr><th scope="row">${n}</th><td>${target[i]===''?'—':target[i]}</td><td>${last&&last.marks[i]!==''?last.marks[i]:'—'}</td><td>${gap[i]==null?'—':gap[i]>0?`<b class="far">${gap[i]} 分</b>`:'<span class="ok">已达到</span>'}</td><td>${i?rate(i-1):''}</td></tr>`).join('')}</tbody></table>
  ${worst>=0?`<div class="spread hint"><p>${sections[worst]}离目标最远，还差 ${gap[worst+1]} 分。</p>${btn('goalPractise:'+worst,'去练'+sections[worst]+' '+icon('right',16),'primary')}</div>`:''}<p class="fine">练习得分率是本站各题得分占满分的平均，不等于考试分数。</p></section>
  <section class="box"><h3>我的目标</h3><div class="fields five">${inputs('target',target)}<label>考试日期<input type="date" id="exam" value="${escape(state.exam)}"></label>${btn('goalSave','保存目标','primary')}</div></section>
  <section class="box"><h3>记录一次考试</h3><div class="fields five"><label>考试日期<input type="date" id="scoreDay" max="${today()}" value="${today()}"></label>${inputs('score',['','','','',''])}</div><label>考场回忆<textarea id="recall" rows="3" maxlength="3000" placeholder="记得的题目、题型和当时的情况"></textarea></label>${btn('scoreAdd','保存记录','primary')}</section>
  ${state.scores.length?`<section class="box"><h3>考试记录</h3>${state.scores.map((s,i)=>({...s,i})).sort((a,b)=>b.date.localeCompare(a.date)).map(s=>`<div class="item"><div class="grow"><b>${s.date}</b><p>${NAMES.map((n,i)=>s.marks[i]===''?'':n+' '+s.marks[i]).filter(Boolean).join(' · ')||'未填成绩'}</p>${s.note?'<p class="reference">'+escape(s.note)+'</p>':''}</div>${btn('scoreDrop:'+s.i,'删除','link')}</div>`).join('')}</section>`:''}`)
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
  planStart(v){return begin(progress(today()).filter(p=>p.id===state.plan[v].id))},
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
  goalSave(){const v=marks('target');if(v){state.target=v;state.exam=read('exam');save();goals();notify('目标已保存')}},
  goalPractise(v){redraw('home',+v)},
  scoreAdd(){
   const v=marks('score'),date=read('scoreDay'),note=read('recall')
   if(!v)return
   if(!date)return notify('请选择考试日期')
   if(v.every(x=>x==='')&&!note)return notify('请填写分数或考场回忆')
   state.scores.push({date,marks:v,note});save();goals();notify('考试记录已保存')
  },
  scoreDrop(v){if(confirm('删除这次考试记录？')){state.scores.splice(+v,1);save();goals()}},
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
  views,week,progress,until,templateFor,folderBar,inFolder,folderPick,unfile,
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
