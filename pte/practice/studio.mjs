import {submissionJournal,recordedSubmission,expiredSlots,visibleSource,resolveSubmission,matchesGradeSource,objectiveSource} from './submission-journal.mjs?v=11'
import {captureRecording} from './capture-recording.mjs?v=1'
import {distinctQuestions,assemblePaper} from './paper.mjs?v=1'
import {practiceId} from './practice-identity.mjs?v=1'
import {selectionSummary,listeningContexts,alignedListeningKey} from './selection-advice.mjs?v=1'
import {gapAdvice,gapReason} from './reading-gap-advice.mjs?v=2'
import {listeningAdvice} from './listening-gap-advice.mjs?v=1'
import {orderCues,linkHint} from './order-advice.mjs?v=2'
import {dictationCues} from './dictation-advice.mjs?v=4'
import {formatPreview,writingTarget,writingSummary} from './writing-preview.mjs?v=6'
import {types,byType as scoredTypes,sections,groups,shuffle,grade,words,practiceRate,practiceSection,raBreakdown,readingTotals,scoreReview,writingCount,strategy,form,formatBands,hiwWords,isChoice} from './model.mjs?v=30'
import {readingReview,readingScope} from './reading-review.mjs?v=17'
import {guest,asGuest,own,member,account,open as openMember,list as loadList,find,question as loadQuestion,answer as loadAnswer,sample,grader,online,known,launch,outdated,ahead,installedVersion,pack,score as sendScore} from './member.mjs?v=guest1'
import {priorComparison,firstByMaterial,meanPracticePercent} from './skill-coverage.mjs?v=43'
import {desk} from './desk.mjs?v=58'
import {submittedPractice} from './notebook.mjs?v=4'
import {practiceFocus,validTraitScale} from './practice-focus.mjs?v=38'
import {mockScorePanel,skillLabels} from './mock-score.mjs?v=4'
import {reportAttempts,scoreCsv,objectiveTotals,withheldMaxima,attemptStatus} from './score-export.mjs?v=27'
import {countedAttempt,hasAnswer,scoringView,dictationSource,traitLimits} from './model.mjs?v=30'
import {updateDictation} from './dictation-history.mjs?v=12'
import {repeatSource,staleAlignment,readingNumberNote,shortAnswerReview,shortSource,revisedShort,staleShort} from './repeat-source.mjs?v=6'
import {readingSource,readingNote,readingHistoryNote} from './reading-source.mjs?v=14'
import {displayEstimate} from './retell-advice.mjs?v=2'
import {writingDisplay} from './writing-display.mjs?v=10'
const recordedSource=q=>q.type==='ASQ'?shortSource(q):q.type==='RS'||q.type==='RA'?repeatSource(q):readingSource(dictationSource(q))
function sourceWarning(q){
 const note=readingNote(q)
 return note?'<p class="readingNote">'+escape(note)+'</p>':''
}
import {sync as connect} from './sync.mjs?v=6'
import {repeatUpgradeText,repeatUpgradeMatches,regradeDrafts,matchesRegrade,validGrade,gradeHistory,retainedGrade} from './regrade-draft.mjs?v=16'
import {shortDisplay,staleList,guardTypedList,recordedShort} from './asq-display.mjs?v=4'
import {asqRecognitionConflict} from './asq-recognition.mjs?v=3'
import {reviewAttempts,reviewDue,dismissReview,applyReviewResult,updateReviewAttempt} from './review-state.mjs?v=25'
const $=s=>document.querySelector(s), app=$('#app'),panel=$('#panel')
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 paper:'M6 3h12a2 2 0 0 1 2 2v16H4V5a2 2 0 0 1 2-2M9 2v4h6V2M8 11h8m-8 5h6',
 chart:'M4 20V4m0 16h17M8 15l4-5 3 2 5-7',
 book:'M12 6Q6 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14',
 mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8',
 pen:'M4 16L17 3l4 4-13 13-5 1z M14 6l4 4',
 phones:'M3 16v-4a9 9 0 0 1 18 0v4M3 14q0-2 2-2h2v8H5q-2 0-2-2zM21 14q0-2-2-2h-2v8h2q2 0 2-2z',
 wave:'M2 10v4m4-7v10m4-14v18m4-15v12m4-10v8m4-6v4',
 list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
 image:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M16 8h.1',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 chat:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 4v-4H3V6q0-2 2-2M7 9h10m-10 5h6',
 settings:'M3 7h3m4 0h11M3 17h11m4 0h3M6 5h4v4H6zM14 15h4v4h-4z',
 play:'M7 4l13 8-13 8z',right:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',
 star:'M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',flag:'M5 22V4c5-5 9 4 15 0v10c-6 4-10-5-15 0',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 close:'M5 5l14 14M5 19 19 5',tick:'M4 13l5 5L20 6',target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5m0 5L22 2m-5 1v4h4',
 sync:'M4 10a8 8 0 0 1 14-4l2 3m0-5v5h-5M20 14a8 8 0 0 1-14 4l-2-3m0 5v-5h5',up:'M6 14l6-6 6 6',down:'M6 10l6 6 6-6'}
const icon=(k,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const btn=(a,s,c='',attr='')=>'<button class="'+c+'" data-act="'+escape(a)+'" '+attr+'>'+s+'</button>'
const fmt=n=>[Math.floor(Math.max(0,n)/60),Math.max(0,n)%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':')
const day=date=>new Date(date).toLocaleDateString('sv-SE')
const dateTime=time=>new Date(time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
const empty=s=>'<div class="empty">'+s+'</div>'
let msgTimer
function notify(s){const el=$('#notice');el.textContent=s;el.hidden=false;clearTimeout(msgTimer);msgTimer=setTimeout(()=>el.hidden=true,3200)}
function modal(title,body){
 panel.innerHTML='<div class="spread"><h2>'+escape(title)+'</h2>'+btn('close',icon('close'),'icon','aria-label="关闭"')+'</div>'+body
 if(!panel.open)panel.showModal()
}
function move(html){app.innerHTML=html;window.scrollTo(0,0)}
let db,bank=[],lookup,historyList=[],latest={},practised=new Set(),state={},session,section=0,view='home',filter='all',listType='WFD',listPage=0,search='',report,urls=[],clip='',recording,mic,recordPromise,activeAudio,timer,epoch=0,ending=false,version=0,drag=null,selected=null,testing,recordStart,answerStart
const DEFAULTS=()=>({goal:15,star:[],review:[],vocab:[],rate:1,mastered:[],plan:[],known:[],spelled:[],notes:{},target:['','','','',''],exam:'',scores:[],flash:[],templates:{},folders:[]})
Object.assign(state,DEFAULTS())
// Members who share a browser each have their own copy. The author's page without a member service uses the plain names.

// Guest recordings and UI state stay in memory, outside the member sync and import paths.
const guestDrafts=new Map(),visits=[]
const temporary=new Map()
const memoryStorage={getItem:k=>temporary.get(k)??null,setItem:(k,v)=>temporary.set(k,v),removeItem:k=>temporary.delete(k)}
const storage=()=>guest?memoryStorage:window.localStorage
const named=name=>member?name+':'+member:name
const runKey=()=>named('pte:run')
const record={history:historyList,next:0,state,base:DEFAULTS(),version:0,defaults:DEFAULTS()},unsent=new Set(),recorded=new Set()
let cloud,saved={waiting:0,error:''}
const keepState=()=>storage().setItem(named('pte:preferences'),JSON.stringify(member?{state,base:record.base,version:record.version}:state))
const save=()=>{keepState();cloud?.soon()}
// Every change of an answer goes through here. The answers are kept together with the place reached in the account's list.
const keepLog=()=>store('put',named('log'),member?{next:record.next,attempts:historyList,conflicts:record.conflicts}:historyList)
async function log(...changed){if(cloud)await cloud.touch(...changed);await keepLog();cloud?.soon()}
const store=(action,key,value)=>guest?Promise.resolve(action==='get'?guestDrafts.get(key):action==='put'?guestDrafts.set(key,value):action==='delete'?guestDrafts.delete(key):[...guestDrafts.keys()]):new Promise((resolve,reject)=>{
 const tx=db.transaction('local',action==='get'?'readonly':'readwrite')
 const obj=tx.objectStore('local')
 const req=action==='put'?obj.put(value,key):obj[action](key)
 tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error)
})
const regrades=regradeDrafts(store,named)
const submissions=submissionJournal(store,named)
const urlFor=blob=>{const url=URL.createObjectURL(blob);urls.push(url);return url}
// lookup holds what the list shows. asked: questions opened in this visit. solved: the same with their answers.
const asked=new Map(),solved=new Map()
let openedAt=Date.now()
async function ask(id){
 const q=lookup[id]
 if(!asked.has(id))asked.set(id,id==='intro'||q.original&&!q.audio?q:recordedSource({...q,...await loadQuestion(id)}))
 return asked.get(id)
}
async function solve(id){
 if(guest)throw Error('请先登录会员查看答案')
 if(!solved.has(id))solved.set(id,lookup[id].original?await ask(id):recordedSource({...lookup[id],...await loadAnswer(id)}))
 return solved.get(id)
}
const gaps=q=>q.prompt.split('{}').length-1
const current=()=>{const id=session.ids[session.i];return asked.get(id)||lookup[id]}
const exercise=h=>h.id!=='intro'&&Object.hasOwn(scoredTypes,h.type)
const reportRows=()=>reportAttempts(historyList.filter(exercise))
const today=()=>historyList.filter(h=>day(h.time)===day(Date.now()))
let reviewIndex=new Map()
const sharedTimes=new Set()
const isDue=id=>reviewDue(state,reviewIndex,id)
const hasAudio=q=>q.audio||state.audio?.[q.id]
const textOnly=q=>byType[q.type].voice&&!hasAudio(q)&&q.type!=='RTS'&&!!(q.text||q.transcript)
const playable=q=>q.state!=='review'&&(ready(q)||textOnly(q))
const ready=q=>q.state!=='review'&&(!byType[q.type].voice||hasAudio(q)||q.type==='RTS')
const intact=q=>q.intact!==false
const pool=(k,voice=false)=>bank.filter(q=>q.type===k&&playable(q)&&(!voice||intact(q)&&(!byType[k].voice||hasAudio(q)))).sort((a,b)=>Number(!!hasAudio(b))-Number(!!hasAudio(a)))
const my=desk({$,state,save,move,btn,icon,escape,notify,empty,bank:()=>bank,history:()=>historyList.filter(exercise),latest:()=>latest,isDue,playable,complete:h=>complete(h),solve,start,unfinished:()=>JSON.parse(storage().getItem(runKey())||'null'),redraw(to,skill){
 if(to==='rows')return rows()
 if(to==='list')return library()
 if(skill!=null)section=skill
 view=to;draw()
}})
const iconSet=['mic','wave','image','phones','chat','chat','mic','paper','pen','list','tick','list','book','tick','pen','tick','pen','paper','tick','wave','flag','phones']
// Claim guest attempts and their local-only regrade choices together. Two
// accounts opening in different tabs cannot both take the same guest log.
function claimGuestLog(){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('local','readwrite'),local=tx.objectStore('local')
  let result
  tx.oncomplete=()=>resolve(result)
  tx.onabort=()=>reject(tx.error)
  const existing=local.get(named('log'))
  existing.onsuccess=()=>{
   if(existing.result){result=existing.result;return}
   const guest=local.get('log')
   guest.onsuccess=()=>{
    const attempts=guest.result
    if(!Array.isArray(attempts)||!attempts.length)return
    storage().setItem(named('pte:tell'),'1')
    result={next:0,attempts}
    local.put(result,named('log'))
    local.delete('log')
    for(const h of attempts){
     local.put(1,'unsent:'+member+':'+h.time)
     if(!h.audio)continue
     const key='pte:regrade:'+h.time,draft=local.get(key)
     draft.onsuccess=()=>{
      if(!draft.result||draft.result.id!==h.id)return
      const own=local.get(named(key))
      own.onsuccess=()=>{
       if(own.result)return
       local.put(draft.result,named(key))
       local.delete(key)
      }
     }
    }
   }
  }
 })
}
// Move an unfinished guest run only if this account has no run of
// its own. The local packet stays outside the synced practice history.
async function claimGuestRun(){
 const raw=storage().getItem('pte:run')
 if(!raw||storage().getItem(runKey()))return
 const s=JSON.parse(raw)
 if(!Number.isSafeInteger(s?.run)||!Array.isArray(s.ids))return
 const from='pte:submitted:'+s.run
 await new Promise((resolve,reject)=>{
  const tx=db.transaction('local','readwrite'),local=tx.objectStore('local')
  let moved=false
  tx.oncomplete=resolve
  tx.onabort=()=>{
   // localStorage is not part of the IndexedDB transaction. Restore its
   // pointer too if the packet copy failed, for example on quota errors.
   if(moved&&storage().getItem(runKey())===raw&&!storage().getItem('pte:run')){
    storage().removeItem(runKey())
    storage().setItem('pte:run',raw)
   }
   reject(tx.error)
  }
  const guest=local.get(from),own=local.get(named(from))
  own.onsuccess=()=>{
   if(storage().getItem('pte:run')!==raw||storage().getItem(runKey())||own.result)return
   const p=guest.result
   if(!p&&s.phase==='submitting')return
   if(p){
    if(p.run!==s.run||p.mode!==s.mode||p.slot!==s.i||p.id!==s.ids[s.i])return
    local.put(p,named(from))
    local.delete(from)
   }
   storage().setItem(runKey(),raw)
   storage().removeItem('pte:run')
   moved=true
  }
 })
}
// Reads this browser's copy. Records from before they belonged to an account go to the member who opens the page first.
async function restore(){
 const read=name=>JSON.parse(storage().getItem(name)||'null')
 let prefs=read(named('pte:preferences')),log=await store('get',named('log')),first=false
 if(member){
  const guestPrefs=prefs?null:read('pte:preferences')
  if(!prefs)await claimGuestRun()
  if(guestPrefs){prefs={state:guestPrefs};first=true}
  if(!log)log=await claimGuestLog()
  record.conflicts=Array.isArray(log?.conflicts)?log.conflicts.filter(Number.isSafeInteger):[]
  record.next=log?.next||0;record.version=prefs?.version||0;record.base=prefs?.base||DEFAULTS()
  historyList.push(...log?.attempts||[])
  Object.assign(state,prefs?.state)
 }else{historyList.push(...log||[]);Object.assign(state,prefs)}
 const keys=await store('getAllKeys')
 await regrades.restore(historyList,keys)
 for(const k of keys){
  if(String(k).startsWith('rec:'))recorded.add(+k.slice(4))
  if(member&&String(k).startsWith('unsent:'+member+':'))unsent.add(+String(k).split(':').at(-1))
 }
 if(!member)return
 const unsentKey=time=>'unsent:'+member+':'+time
 cloud=connect({record,unsent,call:account,busy:h=>queue.has(h.time)||recorded.has(h.time)&&!!regrades.get(h),mark:time=>store('put',unsentKey(time),1),unmark:time=>store('delete',unsentKey(time)),keepLog,keepState,
  changed(updated=[]){
   refresh()
   if(!bank.length||session)return
   // Detail and report pages retain the parent view. Never navigate back
   // to history on a sync while someone is editing a transcript.
   if($('.result')){
    refreshPrior(updated)
    const current=updated.find(h=>document.getElementById('assess-'+h.time))
    if(current)scoreUI(current,true)
    return
   }
   if($('.reportStats')){
    if(updated.some(h=>h.run===report))refreshReport()
    return
   }
   if(!panel.open&&['home','history'].includes(view)&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)){
    const top=window.scrollY;draw();window.scrollTo(0,top)
   }else refreshScorePanels()
  },
  status(v){saved=v;const el=$('#saved');if(el)el.innerHTML=savedText()}})
 if(first){
  keepState()
  storage().removeItem('pte:preferences')
  storage().setItem(named('pte:tell'),'1')
 }
 // The page used to say that answers stay on this computer, so older ones are only sent after the member has read this.
 if(storage().getItem(named('pte:tell')))cloud.hold(true)
}
function tell(){
 modal('练习记录改为保存到会员账号',`<p>作答、分数、批改结果、计划、单词、收藏和考试成绩会保存到你的账号，换电脑登录也能看到。这个浏览器里以前的记录也会一起保存。</p><p>录音保存在你作答的电脑上；使用在线批改时会上传，批完即删。详情见<a class="lk" href="/privacy.html#members">隐私政策</a>。</p><div class="row">${btn('close','知道了','primary')}</div>`)
 panel.addEventListener('close',()=>{storage().removeItem(named('pte:tell'));cloud.hold(false)},{once:true})
}
function savedText(){
 if(!cloud)return ''
 const conflict=saved.conflicts?'有 '+saved.conflicts+' 个作答时间与其他记录冲突，已暂停同步这些作答。请先备份本机记录，保留原设备上的录音。':''
 if(storage().getItem(named('pte:tell')))return conflict+'以前的记录还没有保存到会员账号。'+btn('tell','查看说明','link')
 if(saved.waiting)return conflict+'有 '+saved.waiting+' 项正在保存到会员账号'+(saved.error?'：'+escape(saved.error)+' '+btn('saveNow','重试','link'):'…')
 if(saved.error)return conflict+'暂时读不到账号里的记录：'+escape(saved.error)+' '+btn('saveNow','重试','link')
 return conflict||'已保存到会员账号'
}
async function init(){
 if(!await openMember())asGuest()
 if(!guest)db=await new Promise((resolve,reject)=>{const r=indexedDB.open('rewayAcademic',1);r.onupgradeneeded=()=>r.result.createObjectStore('local');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
 const [{questions}]=await Promise.all([loadList(),guest?null:restore()])
 bank=questions.map(recordedSource)
 lookup=Object.fromEntries(bank.map(q=>[q.id,q]))
 lookup.intro=intro
 if(cloud)await cloud.run(true)
 refresh()
 for(const h of [...historyList].reverse()){
  if(!lookup[h.id]||sharedTimes.has(h.time))continue
  if(['SWT','WE','SST','RA','RS','ASQ','DI','RL','SGD','RTS'].includes(h.type))h.manual=true
  if(!eligible(h)){h.pending=false;continue}
  if(h.failed&&h.invalidGrade&&!h.pending)continue
  if(regrades.get(h)||h.pending||!h.estimate||staleAlignment(h)||staleShort(h)||(h.format&&h.estimate.version!==3)||
     (oralV1.includes(h.type)&&h.estimate.version!==4)||
     (['RA','RL'].includes(h.type)&&h.audio&&h.estimate.version!==(h.type==='RA'?22:13))){
   enqueue(h)
  }
 }
 $('#settings').innerHTML=icon('settings')
 $('#subbar').hidden=false
 if(!guest)showPack()
 draw()
 if(storage().getItem(named('pte:tell'))&&location.hash!=='#pack')tell()
 if(location.hash==='#pack'&&guest)return signInForMarking()
 if(location.hash==='#pack'&&!own){history.replaceState(null,'',location.pathname);packPanel()}
 const asked=location.hash.slice(1)
 if(byType[asked])openList(asked)
 else if(skills.includes(asked)){section=skills.indexOf(asked);draw()}
 else if(my.views[asked]||['mock','review','history'].includes(asked)){view=asked;draw()}
 else if(asked==='stars')openList('','stars')
}
const guestLinks='<a class="go" href="/account/?next=practice#login">登录批改</a> <a class="lk" href="/account/?next=practice&amp;from=reading-trial#register">注册会员</a>'
const guestBanner='<aside class="guest-note"><span><b>访客练习</b>　四科和模拟考试均可直接作答。需要批改和保存记录，请先登录再练习。</span><div class="row">'+guestLinks+'</div></aside>'
function signInForMarking(){
 modal('登录后使用批改和解析','<p>访客可以练习和模考。需要批改时，请先登录再作答。当前作答不会随登录转移。</p><div class="row">'+guestLinks+'</div>')
}
function guestHistory(){
 move(heading('本次练习','仅记录本页练过的题号，刷新或离开后清除。访客作答不批改。')+
  '<section class="sheet">'+(visits.length?visits.slice().reverse().map(id=>'<div class="item"><b class="grow">'+escape(id)+'</b>'+btn('retry:'+id,'再练一次','soft')+'</div>').join(''):empty('还没有完成练习'))+
  '<div class="row">'+guestLinks+'</div></section>')
}
const needs='需要 Windows 电脑、8 GB 以上显存的 NVIDIA 显卡，以及约 30 GB 硬盘空间。'
let packState
// Keeps the header label current and grades saved answers once the pack is reachable.
async function showPack(fresh=false){
 if(own)return 'ready'
 packState=await grader(fresh)
 const el=$('#pack')
 el.hidden=false;el.className=packState==='ready'||packState==='online'?'on':''
 el.textContent=packState==='ready'?(outdated()?'批改程序可更新':'批改程序已连接'):packState==='online'?'在线批改':packState==='setup'?'批改程序未装完':'连接批改程序'
 if(packState==='ready'||packState==='online')for(const h of historyList)if(h.offline&&lookup[h.id])enqueue(h)
 return packState
}
// Submitting an answer opens the installed program; the answer is graded as soon as it responds.
let launched=0
async function wake(){
 if(!known()||packState==='setup'||Date.now()-launched<60000)return
 launched=Date.now();launch()
 for(let i=0;i<15;i++){
  await new Promise(resolve=>setTimeout(resolve,2000))
  if(await showPack(true)!=='offline')return
 }
}
function packPanel(){
 const ways=online?'<section class="box"><h3>在线批改（测试版）</h3><p>不用安装，免费使用，需要排队。作答和录音会传到 Reway 的批改电脑，批完即删。</p><h3>装在自己的电脑上</h3><p>不用排队，录音不会离开你的电脑。程序启动后会优先使用。</p></section>':''
 const size=pack?Math.max(.1,pack.bytes/1048576).toFixed(1)+' MB':''
 modal('批改程序',ways+'<p id="packStatus" role="status">正在检测…</p><p id="packVersion"></p><p>'+btn('packCheck','重新检测','soft')+btn('packLaunch','启动批改程序','primary')+'</p><section id="packInstall" hidden><h3 id="packTitle"></h3><ol class="steps"><li><b>下载安装程序</b><p>'+needs+'</p>'+(pack?'<a class="soft" href="'+escape(pack.path)+'">下载安装程序 · '+size+'</a>':'<p>安装程序正在准备，暂时无法下载。</p>')+'</li><li><b>运行安装</b><p>选好位置后点“安装”，程序会下载约 23 GB 的批改模型和运行环境。中途可以关闭，下次接着下载。</p></li><li><b>允许连接</b><p>浏览器询问是否打开 Reway PTE、是否允许访问本机设备时，请选择允许。</p></li></ol></section>')
 checkPack()
}
let packTimer
async function checkPack(retries=15){
 clearTimeout(packTimer)
 const el=$('#packStatus')
 if(!el||!panel.open)return
 const button=panel.querySelector('[data-act="packCheck"]')
 if(button.disabled)return
 button.disabled=true
 const state=await showPack(true)
 if(!el.isConnected)return
 button.disabled=false
 if(!panel.open)return
 $('#packVersion').hidden=state==='online'
 panel.querySelector('[data-act="packLaunch"]').className=state==='online'?'soft':'primary'
 $('#packVersion').textContent='本机版本 '+(installedVersion()||'未知')+' · 下载版本 '+(pack?.version||'暂无')
 $('#packInstall').hidden=ahead()
 $('#packTitle').textContent=outdated()?'更新批改程序':state==='offline'||state==='online'?'还没有安装？':'重新安装'
 el.className=state==='ready'||state==='online'?'ok':'miss'
 el.textContent=state==='ready'?(outdated()?'已连接，但有新版本，请下载新的安装程序并运行。':'已连接。口语和写作会在这台电脑上批改。'):state==='online'?'在线批改已连接。口语和写作会排队批改。':state==='setup'?'批改程序已启动，但模型文件还没装完。请右键屏幕右下角的程序图标，选择“修复安装”。':'还没有连接到批改程序。启动后这里会自动更新。'
 if(ahead())el.textContent+=' 本机版本较新，无需下载旧版。'
 if(state!=='ready'&&state!=='online'&&retries>0)packTimer=setTimeout(()=>{if(el.isConnected)checkPack(retries-1)},4000)
 else if(state==='offline')el.textContent='尚未连接。启动程序后请点“重新检测”。'
}
function refresh(){
 sharedTimes.clear()
 const seenTimes=new Set()
 for(const {time} of historyList){
  if(seenTimes.has(time))sharedTimes.add(time)
  seenTimes.add(time)
 }
 const revised=[]
 for(const h of historyList){
  if(h.type==='WFD'&&h.gradeSource===undefined&&lookup&&updateDictation(h,lookup[h.id]))revised.push(h)
  if(staleAlignment(h)||staleShort(h))h.estimate={...h.estimate,needsRubricReview:true}
  if(h.type==='ASQ'&&h.estimate)h.estimate=guardTypedList(h)
 }
 if(revised.length)log(...revised).catch(()=>notify('听写记录更新保存失败，下次打开时将重试'))
 latest=Object.fromEntries(historyList.map(h=>[h.id,h]))
 practised=new Set(historyList.map(h=>practiceId(h.id)))
 reviewIndex=reviewAttempts(historyList)
}
function nav(){
 $('#nav').innerHTML=[['home','练习中心','home'],['mock','模拟考试','paper'],['plan','每日计划','target'],['review','错题复习','book'],['history','学习记录','chart']].map(([v,t,ic])=>btn('go:'+v,icon(ic,18)+t,(view===v||v==='home'&&(view==='list'||my.views[view]&&view!=='plan'))?'active':'')).join('')
}
function draw(){
 nav()
 if(view==='home')home()
 if(view==='list')library()
 if(view==='mock')mock()
 if(view==='review')review()
 if(view==='history')guest?guestHistory():historyPage()
 my.views[view]?.()
}
const heading=(title,sub='')=>'<div class="heading"><h1>'+title+'</h1><p>'+sub+'</p></div>'
const skills=['speaking','writing','reading','listening']
function home(){
 const daily=today().filter(exercise),last=historyList.findLast(h=>exercise(h)&&lookup[h.id]?.state!=='review'),next=last?.type,goal=state.goal
 const resumed=storage().getItem(runKey())
 const line=resumed?'继续未完成的练习':last?'继续练习 · '+byType[next].cn:''
 const planned=my.progress(day(Date.now())),count=k=>planned.reduce((s,p)=>s+p[k],0),left=my.until(),due=count('n')-count('done')
 const done=guest?visits.length:daily.filter(submittedPractice).length,rest=Math.min(100,done/goal*100),minutes=Math.round(daily.reduce((s,h)=>s+h.elapsed,0)/60)
 move(`${scene('今天练哪一科？',true)}
 ${guest?guestBanner:""}
 <section class="sheet" id="types" aria-labelledby="skill-${section}">
 <div class="spread above">${!resumed&&due>0?btn('planAll',icon('play',17)+'按今天的计划练 · 还剩 '+due+' 题','primary'):line?btn(resumed?'resume':'quick:'+next,icon('play',17)+line,'primary'):btn('go:mock','先做一套模拟考试 '+icon('right',17),'lk')}${btn('search',icon('search',17)+' 搜索题库','lk')}</div>
 <div class="types">${types.filter(t=>t.section===section).map(t=>{
 const all=distinctQuestions(bank.filter(q=>q.type===t.code&&q.state!=='review'),practiceId),n=all.filter(q=>practised.has(practiceId(q.id))).length
 return `<button data-act="list:${t.code}"><b>${t.cn}</b><small>${t.name}</small><span>${n?'<i>已练 '+n+'</i>':''}${all.length} 题</span></button>`
 }).join('')}</div></section>
 <section class="ps wv fsky today"><div class="bg" aria-hidden="true"><i></i></div>
 <div class="spread"><h2>今天 ${done} / ${goal} 题</h2>${btn('settings','调整目标','lk')}</div>
 <div class="flight" style="--done:${rest}%" aria-hidden="true"><img src="/assets/paper/plane.webp" alt=""><b>${goal}</b></div>
 <div class="spread ends"><div class="tools">${[['go:review','待复习',reviewable().length],['stars','收藏题目',state.star.length],['go:words','单词本',state.vocab.length],['go:flash','快速过题',''],['go:goals','目标与成绩',''],['go:templates','我的模板',''],['guide','答题指南','']].map(([a,label,n])=>btn(a,label+(n===''?'':' '+n),'lk')).join('')}</div>
 <div class="week" aria-label="最近七天">${Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return '<span>'+('日一二三四五六'[d.getDay()])+'<i class="'+(historyList.some(h=>day(h.time)===day(d))?'done':i===6?'now':'')+'">'+d.getDate()+'</i></span>'}).join('')}</div></div>
 ${planned.length||minutes||left>=0?'<p>'+[planned.length?btn('go:plan','今日计划 '+count('done')+' / '+count('n')+' 题','lk'):'',minutes?'今天已经练了 '+minutes+' 分钟':'',left>0?'距离考试 '+left+' 天':left===0?'今天考试':''].filter(Boolean).join('　')+'</p>':''}</section>`)
}
// The four paper objects on the quay. Members pick a skill with them; for guests they are only the picture.
function scene(title,pick=false){
 const x=[14.4,35.4,58.5,84.8],art=['speak','write','read','listen']
 return `<section class="ps quay"><div class="bg" aria-hidden="true"><i></i></div><h1>${title}</h1><div class="spots"${pick?' role="group" aria-label="科目"':''}>${sections.map((s,i)=>{
  const inner=`<img src="/assets/paper/${art[i]}.webp" width="560" height="560" alt=""><b>${s}</b>`,at=`style="--x:${x[i]};--b:40.6"`
  return pick?`<button ${at} data-act="tab:${i}" id="skill-${i}" aria-controls="types" aria-pressed="${i===section}">${inner}</button>`:`<div ${at}>${inner}</div>`}).join('')}</div></section>`
}
function openList(k,mode='all'){view='list';listType=k;filter=mode;listPage=0;search='';found=new Set();my.openFolders();draw()}
function library(){
 const t=byType[listType]
 move('<section class="typehead"'+(t?' data-skill="'+skills[t.section]+'"':'')+'>'+btn('go:home',icon('back',16)+' 练习中心','link')+heading(t?t.cn+' <em>'+t.code+'</em>':filter==='stars'?'我的收藏':'全部题库',t?t.name:'搜索英文关键词、原题编号或中文标题')+'</section>'+
 `<section class="box"><div class="row filters"><label class="search">${icon('search',18)}<input id="query" type="search" placeholder="搜索题号或关键词" value="${escape(search)}"></label>
 <select aria-label="题型" id="category"><option value="">全部题型</option>${types.map(v=>'<option value="'+v.code+'" '+(v===t?'selected':'')+'>'+v.code+' · '+v.cn+'</option>').join('')}</select>
 <select aria-label="筛选" id="filter">${Object.entries({all:'全部',audio:'有声题',new:'未练习',done:'已练习',wrong:'待复习',stars:'已收藏',review:'待核对'}).map(([k,v])=>'<option value="'+k+'" '+(filter===k?'selected':'')+'>'+v+'</option>').join('')}</select>
 ${btn('random','随机练习','soft')}${btn('mini','限时小测','primary')}</div>${filter==='stars'?my.folderBar():''}<div id="rows"></div></section>`)
 rows()
}
// Question text is searched where the bank is; numbers and titles are matched here at once.
let found=new Set(),searching
function lookFor(text){
 search=text;found=new Set();listPage=0;clearTimeout(searching);rows()
 if(text.trim().length>1)searching=setTimeout(async()=>{
  try{
   const ids=await find(text.trim().replace(/^#/,''))
   if(search===text&&$('#rows')){found=new Set(ids);rows()}
  }catch(err){if(search===text)notify(err.status?err.message:'暂时只能搜索题号和标题')}
 },300)
}
function matches(){
 const q=search.trim().toLowerCase().replace(/^#/,'')
 const a=bank.filter(x=>(!listType||listType===x.type)&&(!q||[x.id,x.title,x.prompt,x.transcript].join(' ').toLowerCase().includes(q)||found.has(x.id))&&
 (filter==='review'?x.state==='review':x.state!=='review'&&({all:true,audio:hasAudio(x),new:!practised.has(practiceId(x.id)),done:practised.has(practiceId(x.id)),wrong:isDue(x.id)&&playable(x),stars:state.star.includes(x.id)&&my.inFolder(x.id)})[filter]))
 return a.sort((a,b)=>Number(!!hasAudio(b))-Number(!!hasAudio(a)))
}
const star=q=>btn('star:'+q.id,icon('star'),state.star.includes(q.id)?'icon starred':'icon','aria-label="收藏题目" aria-pressed="'+state.star.includes(q.id)+'"')
// The title of a question with sound is its sentence or topic, which the exam never shows. Searching needs it.
let titles=false
const veiled=q=>byType[q.type].voice&&!titles&&!search.trim()
function rows(){
 const a=matches(),pages=Math.ceil(a.length/15)
 listPage=Math.max(0,Math.min(listPage,pages-1))
 $('#rows').innerHTML=`<div class="spread rowlabel"><span>共 ${a.length} 题 · ${a.filter(x=>ready(x)).length} 题可直接作答${a.some(textOnly)?' · 其余可练速记':''}</span><span class="row">${a.some(q=>byType[q.type].voice)&&!search.trim()?btn('titles',titles?'隐藏题目内容':'显示题目内容','link'):''}${btn('quick:all','顺序练习 '+icon('right',16),'link')}</span></div>`+
 a.slice(15*listPage,15*listPage+15).map(q=>`<div class="item">${star(q)}<div class="grow"><b>${q.type}　#${escape(q.id.slice(q.type.length+1))} ${q.reconstructed?' · 重建版':q.original?' · 自编':''}</b>
 ${veiled(q)?'':'<p>'+escape(q.title)+'</p>'}<small class="muted">${[byType[q.type].voice?(hasAudio(q)?'有声练习':q.state==='review'?'资料待核对':'文字资料 · 未配音'):'',latest[q.id]?'已练习':practised.has(practiceId(q.id))?'已练过同题其他编号':''].filter(Boolean).join(' · ')}</small></div>
 ${filter==='stars'?my.folderPick(q.id):''}${byType[q.type].voice&&!hasAudio(q)?btn('import:'+q.id,'配音','link'):''}${btn('ref:'+q.id,guest?'登录看解析':'资料','link')}${playable(q)?btn('start:'+q.id,textOnly(q)?'速记':'练习','soft'):''}</div>`).join('')+
 (pages>1?'<div class="row center">'+btn('prev','上一页','soft',listPage?'':'disabled')+(listPage+1)+' / '+pages+btn('nextpage','下一页','soft',listPage+1>=pages?'disabled':'')+'</div>':a.length?'':empty('没有符合条件的题目'))
}
const paper=(short,random=false)=>assemblePaper(types,code=>{
 const group=pool(code,true)
 return random?shuffle(group):group
},short)
const shortage=p=>p.gaps.length?'按可用的不同材料出题，以下题型数量不足：'+p.gaps.map(g=>g.type+' '+g.count+'/'+g.target).join('、')+'。':''
function mock(){
 const short=paper(true),long=paper(false)
 move(heading('模拟考试',guest?'免登录计时演练，不批改、不生成分数。需要批改请先登录。':'客观题即时批改，口语与写作在本机后台估分，交卷后统一查看。')+
 `<div class="mockgrid">${[['short',short.ids.length+' 题',short.gaps.length?'短卷体验':'全题型体验',shortage(short)||'每种题型 1 道，听力材料不重复。'],['long',long.ids.length+' 题',long.gaps.length?'缩短流程演练':'全长流程演练',shortage(long)||'按 37 / 16 / 17 配题，同卷避开重复材料。'],['custom','自选','专项小测',guest?'自由选择题型与数量。':'自由选择题型与数量，提交整组后查看解析。']].map(([k,n,t,s])=>'<section class="box"><h2>'+t+'</h2><b>'+n+'</b><p>'+s+'</p>'+btn('setup:'+k,'设置考试 '+icon('right',17),'primary')+'</section>').join('')}</div>
 <section class="box"><h3>考前说明</h3><p>模拟考试以英文显示题目，单次播放、录音和提交。全长演练使用阅读 26 分钟、听力 34 分钟的分部计时，口语与写作逐题计时。短卷按题计时。</p><p>题数不含自我介绍。${guest?"访客作答和录音不会上传，离开页面即清除。":"完整全长卷评完后显示练习指数，不代表官方成绩。"}</p></section>`+
 (storage().getItem(runKey())?btn('resume','继续未完成的练习','primary'):''))
}
function setup(kind){
 const custom=kind==='custom',preview=custom?null:paper(kind==='short')
 modal('考前检查',`<p>请使用耳机，在安静环境下测试设备。检查录音不会保存。</p><div class="row">${btn('speaker',icon('phones')+' 测试耳机','soft')}${btn('testmic',icon('mic')+' 测试麦克风','soft')}</div><div id="equipment"></div>
 ${custom?'<label>选择题型<select id="customType">'+types.map(t=>'<option '+(listType===t.code?'selected':'')+' value="'+t.code+'">'+t.code+' · '+t.cn+'</option>').join('')+'</select></label><label>题数上限<input id="quantity" type="number" value="5" min="1" max="50"></label>':'<p>先完成不计分的自我介绍，准备 25 秒，作答 30 秒。</p>'}
 ${custom?'<p>只选材料不同的完整题目，可用题数不足时按实际数量出题。</p>':'<p>共 '+preview.ids.length+' 题，不含自我介绍。'+shortage(preview)+'</p>'}
 <label class="check"><input type="checkbox" id="silent"> 不录音，仅演练流程</label>
 ${btn('begin:'+kind,'开始考试','primary wide')}`)
}

function settings(){
 modal('练习设置',`<label>每日目标（题）<input id="goal" type="number" min="1" max="500" value="${state.goal}"></label>
 <label>练习音频速度<select id="rate">${[.75,.9,1,1.1,1.25,1.5].map(n=>'<option '+(state.rate===n?'selected':'')+' value="'+n+'">'+n+' ×</option>').join('')}</select></label>
 <p>练习题库 · ${bank.length} 条记录，含 ${bank.filter(q=>q.state==='review').length} 条待核对资料。${guest?'访客只在当前页面暂存练习进度，刷新后清除。':own?'记录和录音仅保存在当前浏览器，清理网站数据会移除记录。':'练习记录、计划和单词保存在会员账号。录音只在这个浏览器，清理网站数据会移除录音。'}</p>
 <div class="row">${btn('export','导出学习记录','soft')}${btn('apply','保存设置','primary')}</div>`)
}
async function reference(id){
 const q=await solve(id),r=q.ref||{text:q.transcript||q.prompt}
 modal(q.type+' · '+q.id,(q.page?'<p>来源 PDF 第 '+q.page+' 页 · 仅供本机核对</p>':'<p>Reway 自编</p>')+'<h3>'+escape(q.title)+'</h3>'+sourceWarning(q)+(r.images||[]).map(src=>'<img class="reference" loading="lazy" src="'+escape(src)+'" alt="资料配图">').join('')+'<div class="reference">'+escape(r.text)+'</div>'+(!q.original?'':keyView(q)+escape(q.explanation)))
}
const reviewable=()=>bank.filter(q=>isDue(q.id)&&playable(q))
function review(refreshOnly=false){
 const ids=reviewable()
 const html=heading('错题复习','自动错题按最近一次计分作答整理，已核实的同题不同编号合并查看。选项不同的版本和手动标记仍按原题保留。未计分练习不改变错题状态。')+
 '<div class="row tools">'+btn('stars',icon('star')+' 收藏 '+state.star.length,'soft')+btn('go:words',icon('book')+' 单词本 '+state.vocab.length,'soft')+btn('retryAll','复习 '+ids.length+' 题','primary',ids.length?'':'disabled')+'</div><section class="box">'+(ids.length?ids.map(q=>'<div class="item">'+star(q)+'<div class="grow"><b>'+q.id+'</b><p>'+byType[q.type].cn+' · '+resultText(reviewIndex.get(q.id)??latest[q.id])+'</p></div>'+btn('master:'+q.id,'移出','link')+btn('retry:'+q.id,'重练','soft')+'</div>').join(''):empty('目前没有待复习的题目。'))+'</section>'
 if(!refreshOnly)return move(html)
 const active=app.contains(document.activeElement)?document.activeElement.dataset.act:null
 app.innerHTML=html
 if(active)app.querySelector('[data-act="'+CSS.escape(active)+'"]')?.focus({preventScroll:true})
}
const traitLabels={content:'内容',clarity:'发音',fluency:'口语流利度',form:'格式',grammar:'语法',vocabulary:'词汇',organisation:'结构与论证',range:'语言表达范围',spelling:'拼写'}
const queue=new Set()
let grading=Promise.resolve()
const oralV1=['RS','ASQ','DI','SGD','RTS']
const oralHint={
 RS:'内容 3 分 · 全对 3 分，说对一半以上 2 分，不足一半 1 分。发音和流利度另外评分。复述得越完整、越连贯，整句声音通常越接近原句，这两项也往往更高，所以拿到 2 分后仍要尽量多说。',
 ASQ:'答案 1 分 · 按题意作答，要求列举时要答全。等义表达也可得分，无需凑字数。录音优先于输入的文字。',
 DI:'内容 6 分 · 描述主要特征和具体细节，说明趋势、位置或各部分之间的关系。',
 SGD:'内容 6 分 · 用自己的话概括各方观点和理由，说明观点之间的联系或分歧。',
 RTS:'内容 6 分 · 直接对情境中的人说话，用恰当的语气完成沟通目标。'
}
const eligible=h=>!h.self&&exercise(h)&&lookup?.[h.id]?.state!=='review'&&h.manual&&!h.rehearsal&&!h.error&&!h.skipped&&(h.audio||String(h.answer||'').trim())
const complete=h=>!h.self&&exercise(h)&&countedAttempt(h)
function readingLabel(h){
 if(h.type!=='RA'||!h.estimate?.delivery||h.skipped||h.failed||h.pending)return ''
 const d=h.estimate
 const {scope,limited}=d.readingScope??readingScope(solved.get(h.id)?.prompt||asked.get(h.id)?.prompt,d)
 if(scope==='short')return '短录音估分'
 if(scope==='partial')return '部分句子估分'
 if(limited||d.delivery.unaligned?.length)return '估分待核对'
 return scope==='excerpt'?'选段估分':''
}
function readingCount(rows){
 const n=rows.filter(readingLabel).length
 return n?' · 含 '+n+' 次短录音、选段或待核对估分':''
}
function resultText(h){
 if(!h)return '未作答'

 if(elsewhere(h)&&(h.failed||h.pending)&&!h.skipped)return '需在原设备核对 · 未计分'
 const status=attemptStatus(h)
 if(status)return status+(h.skipped&&complete(h)&&!status.includes('待核对')?' · 计 0 分':'')
 h=scoringView(h)
 if(!h.estimate&&elsewhere(h))return '录音在另一台电脑'
 if(scoreReview(h))return '待核对 · 未计分'
 if(!h.max)return '无有效作答'
 if(!complete(h))return '未计分'
 const d=h.estimate,mark=d?.transcript!==d?.recognized?' · 校正':''
 if(d?.gate&&(['RA','RL'].includes(h.type)||oralV1.includes(h.type)))return '本题计 0 分'+mark
 const full=readingTotals(h)
 if(full?.timed)return '全文估分 '+full.score+' / '+full.total+mark
 if(Number.isFinite(d?.prediction))return (readingLabel(h)||'预测')+' '+d.prediction+' / 90'+mark
 return (d?.delivery?'估分 '+Math.round(practiceRate(h)*100)+'%':(h.manual?'估分 ':'')+h.score+' / '+h.max)+mark
}
function refreshScorePanels(){
 if($('#skillCoverage'))my.refreshGoals()
 if($('[data-act="retryAll"]'))review(true)
 const due=app.querySelector('[data-act="go:review"].lk')
 if(due)due.textContent='待复习 '+reviewable().length
 if($('#rows')&&filter==='wrong')rows()
}
function refreshReport(){
 const top=window.scrollY
 const active=app.contains(document.activeElement)?document.activeElement.dataset.act:null
 const expanded=new Set([...app.querySelectorAll('[data-mock][open]')].map(el=>el.dataset.mock))
 showReport(report)
 for(const el of app.querySelectorAll('[data-mock]'))el.open=expanded.has(el.dataset.mock)
 if(active)app.querySelector('[data-act="'+CSS.escape(active)+'"]')?.focus({preventScroll:true})
 window.scrollTo(0,top)
}
function priorText(h){
 const {prior,reason}=priorComparison(historyList,h)
 if(reason)return reason
 return prior?'上次：'+resultText(prior)+'　'+dateTime(prior.time):''
}
function refreshPrior(updated){
 const el=$('.result [data-prior-to]')
 if(!el)return
 const time=Number(el.dataset.priorTo)
 if(!updated.some(h=>h.time<=time))return
 const current=historyList.find(h=>h.time===time)
 if(!current||!updated.some(h=>h.id===current.id&&h.time<=time))return
 el.textContent=priorText(current)
 el.hidden=!el.textContent
}
function scoreUI(h,remote=false){
 if(sharedTimes.has(h.time))return
 if(!remote)refreshPrior([h])
 refreshScorePanels()
 const stats=$('#historyStats')
 if(stats){
  const expanded=stats.querySelector('#moreFocus')?.open
  stats.innerHTML=historyStats()
  if(expanded)stats.querySelector('#moreFocus')?.setAttribute('open','')
 }
 const target=$('#assess-'+h.time)
 if(target){
  if(h.sourceChanged||target.dataset.source!==(h.gradeSource??'')){void detail(h);return}
  const edit=remote&&target.querySelector('#corrected')
  const dirty=edit&&edit.value!==edit.defaultValue
  const focused=edit===document.activeElement
  const expanded=edit&&edit.closest('details').open
  target.innerHTML=feedback(solved.get(h.id),h)
  $('.result .score').textContent=resultText(h)
  if(edit){
   const next=target.querySelector('#corrected')
   if(next)next.closest('details').open=expanded
   if(dirty){
    // A remote mark may replace the entire transcript, including on a
    // failed retry. Never present a local draft as the text just scored.
    const hint=document.createElement('p')
    hint.className='muted'
    hint.textContent='已同步其他设备的批改结果。下方保留本页未提交的校正稿，尚未用于这次批改。'
    if(next){
     next.value=edit.value
     next.setSelectionRange(edit.selectionStart,edit.selectionEnd)
     next.before(hint)
    }else{
     const draft=edit.closest('details')
     if(elsewhere(h)||!h.audio)draft.querySelectorAll('button').forEach(b=>b.remove())
     draft.open=true
     edit.before(hint)
     target.append(draft)
    }
   }
   if(focused)(next||edit).focus({preventScroll:true})
  }
 }
 if($('.reportStats')&&h.run===report)refreshReport()
 for(const el of document.querySelectorAll('[data-score-time="'+h.time+'"]'))el.textContent=resultText(h)
}
// Only the computer that recorded an answer can grade it.
const elsewhere=h=>!!h.audio&&!recorded.has(h.time)
function updateRepeat(h){
 const text=h&&repeatUpgradeText(h)
 if(!text||elsewhere(h)||sharedTimes.has(h.time)||queue.has(h.time)||regrades.get(h))
  return notify('请用保存原录音的设备核对这条记录。')
 const edit=$('#corrected')
 if(edit&&edit.value!==edit.defaultValue)return notify('校正稿尚未提交，请先确认校正稿，或还原后再更新。')
 queue.add(h.time)
 const original=h.estimate
 const button=$('[data-act="updateRepeat:'+h.time+'"]')
 if(button){button.disabled=true;button.textContent='正在核对内容…'}
 grading=grading.then(async()=>{
 try{
  const question=await solve(h.id)
  if(!await matchesGradeSource(question,h))return notify('原题版本无法核对，已保留原成绩。')
  const blob=await store('get','rec:'+h.time)
  if(!blob)return notify('找不到原录音，已保留原成绩。')
  const audio=await recordingData(blob)
  const res=await sendScore(question,{answer:h.answer||'',audio,correction:text})
  const data=res.ok?await res.json():null
  if(!historyList.includes(h)||h.estimate!==original||sharedTimes.has(h.time)||!repeatUpgradeMatches(h,data))
   return notify('未能确认新版内容结果。请核对批改程序版本，原成绩和文字稿已保留。')
  const {score,max,traits,alignment,gate,comment,rubricRevision}=data
  const estimate={...original,score,max,traits,alignment,gate,comment,rubricRevision}
  const next={...h,estimate,score,max}
  if(!countedAttempt(next)||scoreReview(next))return notify('新结果待核对，已保留原成绩。')
  const priorEstimates=gradeHistory(h,estimate)
  const old={estimate:h.estimate,score:h.score,max:h.max,priorEstimates:h.priorEstimates}
  Object.assign(h,{estimate,score,max,priorEstimates})
  try{await log(h)}catch(err){Object.assign(h,old);throw err}
  updateReviewAttempt(reviewIndex,historyList,h)
  refreshPrior([h])
  scoreUI(h,true)
  notify('已按新版核对内容。旧记录保留，不重复计分。')
 }catch{notify('内容更新未完成，请检查批改程序和本机存储。')}
 finally{
  queue.delete(h.time)
  if(button){button.disabled=false;button.textContent='用原文字稿核对内容'}
 }
 }).catch(()=>notify('请重新打开复盘页核对记录。'))
}
function recordingData(blob){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result.split(',')[1])
  reader.onerror=reject;reader.readAsDataURL(blob)
 })
}
// What the member reads while an answer is in the online queue. Kept out of the saved record.
const places=new Map()
function queued(h,job){
 const minutes=Math.max(1,Math.round(job.seconds/60))
 const text=!job.open?'在线批改暂时中断，作答已保存，恢复后会继续。':job.state==='full'?'现在排队的人较多，正在等待空位，请保持页面打开。':job.state==='working'?'正在在线批改，可以继续下一题。':'在线批改排队中，前面还有 '+job.ahead+' 题，约 '+minutes+' 分钟。可以继续下一题，结果会自动保存。'
 places.set(h.time,text)
 for(const el of document.querySelectorAll('[data-place="'+h.time+'"]'))if(el.textContent!==text)el.textContent=text
}
function enqueue(h,request){
 if(sharedTimes.has(h.time))return
 if(!eligible(h)||queue.has(h.time))return
 if(elsewhere(h)){
  if(h.pending){h.pending=false;h.failed=true;updateReviewAttempt(reviewIndex,historyList,h)}
  return
 }
 h.pending=true;h.failed=false;h.offline=false;h.unclearAudio=false;delete h.invalidGrade;queue.add(h.time)
 const savedDraft=request&&h.audio?regrades.save(h,request.text).then(()=>true,()=>false):null
 updateReviewAttempt(reviewIndex,historyList,h)
 scoreUI(h)
 grading=grading.then(async()=>{
  try{
   if(savedDraft&&!await savedDraft)notify('校正选择只保留在本页，刷新前请确认批改结果。')
   const correction=regrades.correction(h)
   let audio
   if(h.audio){
    const blob=await store('get','rec:'+h.time)
    if(!blob)throw Error('missing')
    audio=await recordingData(blob)
   }
   const question=await solve(h.id)
   if(!await matchesGradeSource(question,h)){
    h.sourceChanged=true
    h.error='题目版本已变更，已保留原作答并暂停重评。'
    asked.delete(h.id);solved.delete(h.id)
    return
   }
   const res=await sendScore(question,{answer:h.answer||'',audio,correction},job=>queued(h,job))
   if(res.status===422)h.unclearAudio=(await res.json()).error==='unclear-audio'
   if(!res.ok)throw Error('grader')
   const data=await res.json().catch(err=>{
    if(err instanceof SyntaxError)return null
    throw err
   })
   const limits=traitLimits[h.type]
   const submittedForm=limits?.form?form(h.type,(h.answer||'').trim()):undefined
   if(!matchesRegrade(data,correction,regrades.get(h)?.text===null)||!validGrade(h.type,data,limits,submittedForm?.value)){
    h.invalidGrade=true
    throw Error('malformed')
   }
   if(revisedShort(h))data.correctedShortKey=true
   if(h.type==='ASQ'){
    // Only an explicit local regrade can confirm a transcript. A service
    // response by itself is not evidence that the learner checked it.
    delete data.transcriptConfirmed
    if(h.audio&&correction?.trim()&&data.transcript===correction.trim())data.transcriptConfirmed=true
   }
   if(h.type==='RA')data.readingScope=readingScope(question.prompt,data)
   const next={estimate:data,score:data.score,max:data.max}
   if(submittedForm&&data.rubricRevision>=2)next.format=submittedForm
   const candidate={...h,...next,pending:false}
   const full=readingTotals(candidate)
   if(full?.timed){next.score=full.score;next.max=full.total}
   const checked={...candidate,...next}
   if(scoringView(checked).estimate?.needsRubricReview){
    h.invalidGrade=true
    throw Error('inconsistent grade')
   }
   if(h.type==='ASQ')checked.estimate=next.estimate=guardTypedList(checked)
   if(scoreReview(checked))next.score=null
   const history=gradeHistory(h,data,staleShort(h)||staleAlignment(h))
   if(history)next.priorEstimates=history
   Object.assign(h,next)
  }catch(err){h.failed=true;h.offline=!!err.offline;if(h.offline)showPack().then(wake)}
  finally{
   h.pending=false
   try{
    updateReviewAttempt(reviewIndex,historyList,h)
    if(applyReviewResult(state,reviewIndex,h)){
     try{save()}catch{notify('复习清单未能保存，请检查浏览器空间。')}
    }
    await log(h)
    if(!h.failed&&!h.sourceChanged)await regrades.clear(h)
   }catch{notify('无法保存评分或清除重评草稿，请检查浏览器空间')}
   finally{queue.delete(h.time);places.delete(h.time)}
   scoreUI(h)
  }
 }).catch(()=>notify('请在复盘页重试批改'))
}
// Recordings store sounds as dictionary codes. Show a spelling with an everyday word.
const soundWords={AA:'o（hot）',AE:'a（cat）',AH:'u（cup）',AO:'aw（saw）',AW:'ow（now）',AY:'i（my）',B:'b',CH:'ch',D:'d',DH:'th（this）',EH:'e（bed）',ER:'er（her）',EY:'ay（day）',F:'f',G:'g',HH:'h',IH:'i（sit）',IY:'ee（see）',JH:'j',K:'k',L:'l',M:'m',N:'n',NG:'ng（sing）',OW:'o（go）',OY:'oy（boy）',P:'p',R:'r',S:'s',SH:'sh',T:'t',TH:'th（think）',UH:'oo（book）',UW:'oo（too）',V:'v',W:'w',Y:'y（yes）',Z:'z',ZH:'s（vision）'}
const soundName=code=>soundWords[code.replace(/\d$/,'')]??code.toLowerCase()
const validPart=n=>Number.isFinite(n)&&n>=0&&n<=1
function acousticFeedback(d,h){
 const words=d.words
 if(!Array.isArray(words)||words.some(w=>typeof w?.word!=='string'||!Number.isFinite(w.score))||
    !Array.isArray(d.gaps)||!d.gaps.every(Number.isFinite)||!Number.isFinite(d.wpm)||
    !Array.isArray(d.unaligned)||d.articulation!=null&&!Number.isFinite(d.articulation))
  return '<p class="muted">这条记录的语音明细不完整，暂不显示逐词发音和节奏分析。请用原录音核对。</p>'
 const gaps=d.gaps.length?d.gaps.length+' 次 · 最长 '+Math.max(...d.gaps)+' 秒':'未检测到明显停顿'
 const rate=d.blindPace?'初次识别约 '+d.wpm+' 词 / 分 · 复核约 '+Math.round(60*d.blindPace.count/d.seconds)+' 词 / 分':'每分钟约 '+d.wpm+' 词'
 let s='<h3>口语节奏</h3><p>'+rate+' · 录音中停顿 '+gaps+'</p>'
 if(d.articulation)s+='<p>'+(d.blindPace?'初次识别约 '+d.articulation.toFixed(1)+' 音节 / 秒 · 复核约 '+(d.articulation*d.blindPace.syllables/d.syllables).toFixed(1):'发音速度约 '+d.articulation.toFixed(1))+' 音节 / 秒 · 句中静音占比 '+Math.round(d.quietFraction*100)+'%</p>'
 s+='<p class="muted">流利度综合语速、停顿分布、节奏、音量和音高变化估算。</p>'
 s+='<h3>逐词发音</h3><p>点击单词，看里面每个音读得怎么样，满分 5 分。'+(h.audio&&!elsewhere(h)?'可同时回听录音。':'')+'单个音的分数不另计入总分。</p>'
 s+='<div class="row" lang="en">'+words.map((p,i)=>btn('phone:'+h.time+':'+i,escape(p.word)+' · '+p.score.toFixed(1),'soft')).join('')+'</div>'
 s+='<p id="phoneDetail-'+h.time+'" role="status"></p>'
 if(d.unaligned.length)s+='<p>词典未收录，未计入发音分的词有 '+escape(d.unaligned.join('、'))+'。</p>'
 return s+'<p class="muted">发音以美式读音为参考，口音、连读和识别错误都可能影响估分。校正文字不改变发音和流利度。</p>'
}
function priorGradeNote(h){
 if(staleAlignment(h)||staleShort(h)||h.self||h.skipped)return ''
 const waiting=h.pending||h.failed
 const prior=waiting?retainedGrade(h):Array.isArray(h.priorEstimates)?h.priorEstimates.findLast(p=>p?.kind==='prior-grade'):null
 if(!prior||!Number.isFinite(prior.rate)||prior.rate<0||prior.rate>1)return ''
 return '<p class="muted">上次有效练习得分率 '+Math.round(prior.rate*100)+'% · '+
  (waiting?'重评尚未完成，旧分暂不计入统计。':'仅供对照，不重复计分。')+'</p>'
}
function modelFeedback(q,h){
 const priorNote=priorGradeNote(h)
 h=scoringView(h)
 const conflict=h.estimate?.evidenceConflict
 const shown=conflict?{needsRubricReview:true,transcript:h.estimate.transcript,recognized:h.estimate.recognized}:displayEstimate(h)
 const incompatible=['SWT','SST','WE'].includes(h.type)&&Object.entries(shown?.maxima||{}).some(
  ([key,max])=>!validTraitScale(h.type,key,shown.traits?.[key],max))
 const d=conflict?shown:h.type==='ASQ'?shortDisplay(q,h,shown):incompatible?{...shown,revision:undefined,languageAdvice:'',comment:'旧记录的分项量表与当前题型不一致。请先核对原作答，再使用当前版本重评。'}:writingDisplay(h,shown)
 const draft=regrades.get(h)
 const formatNote=writingSummary(h)
 const summary=priorNote+(formatNote?'<p>'+escape(formatNote)+'</p>':draft&&h.failed?
  (draft.text?'<p>重试将使用这台设备保留的校正稿。</p><p class="reference">'+escape(draft.text)+'</p>'+btn('original:'+h.time,'改用原录音重评','link'):'<p>重试将重新识别原录音。</p>'):'')
 if(lookup?.[h.id]?.state==='review')return '<p>题目资料待核对，原作答保留，暂停批改。</p>'
 if(!eligible(h))return '<p>本题未取得有效作答。</p>'
 if(elsewhere(h)&&(h.failed||h.pending||!d))return summary+'<p role="status">这台设备没有原录音。本次结果尚未确认，暂不计分。请在保存录音的设备上核对批改状态或重试。</p>'
 if(h.pending)return summary+'<p role="status" data-place="'+h.time+'">'+escape(places.get(h.time)||(packState==='online'?'正在上传作答，可以继续下一题。结果将自动保存到学习记录。':'本机批改中，可以继续下一题。结果将自动保存到学习记录。'))+'</p>'
 if(h.failed&&h.invalidGrade)return summary+'<p role="status">返回的作答或评分分项不一致，未采用这次结果。作答已保留，请核对批改程序版本后重试。</p>'+(own?'':btn('pack','核对批改程序版本','soft'))+btn('evaluate:'+h.time,'重新批改','soft')
 if(h.failed&&h.unclearAudio)return summary+'<p role="status">录音未能可靠识别，已保留原音，本次不计分。请回听录音，检查音量后重新录制。</p>'+btn('evaluate:'+h.time,'重试识别','soft')
 if(h.offline)return summary+'<p role="status">作答和录音已保存。连接本机批改程序后会自动批改。</p>'+btn('pack','连接批改程序','primary')
 if(!d||h.failed)return summary+'<p>'+(h.failed?'批改暂不可用，作答已保留。':'这条记录尚未估分。')+'</p>'+btn('evaluate:'+h.time,'重新批改','soft')
 const delivery=h.type==='ASQ'?null:d.delivery,a=d.alignment,full=readingTotals(h),review=staleShort(h)?'本题的参考答案已修订，旧分数已暂停使用。请用原作答重新批改。':staleAlignment(h)?'这次记录使用了含额外提示词的旧题目，已暂停计分。请在有原录音的设备重新批改。':staleList(h)&&!recordedShort(h)?'列举题的输入答案与原内容分不符，请重新批改。':scoreReview(h)
 const canReplay=h.audio&&!elsewhere(h)
 const asqDifference=asqRecognitionConflict(h)
 const clip=(action,label)=>canReplay?btn(action,icon('play',14)+' '+label,'soft'):'<span>'+label+'</span>'
 const replayTip=canReplay?'点按回听。':''
 const reading=h.type==='RA'&&delivery?.engine?readingReview(q.prompt,d):null
 let s=summary+'<div class="traitGrid">'+Object.entries(d.maxima||{}).map(([k,m])=>{
  if(review&&h.type==='ASQ')return '<div><span>答案</span><b>待核对</b></div>'
  const n=full&&k==='content'?full.credit:d.traits?.[k]
  if(full&&k==='content')m=full.max
  const label=full&&k==='content'?'全文内容':k==='content'&&h.type==='ASQ'?'答案':traitLabels[k]
  if(!validTraitScale(h.type,k,n,m))return '<div><span>'+escape(label)+'</span><b>分项待核对</b></div>'
  return '<div><span>'+label+'</span><b>'+(n==null?'未评':n+' / '+m)+'</b><progress max="'+m+'" value="'+(n||0)+'"></progress></div>'
 }).join('')+'</div>'
 if(full){
  if([full.omitted,full.replaced,full.inserted].every(Number.isFinite))s+='<p>全文漏词 '+full.omitted+' · 换词 '+full.replaced+' · 加词 '+full.inserted+'。每处只计一次，覆盖率和起读位置不另扣分。</p>'
  s+=full.score===null?'<p>识别结果有分歧，保留各分项供回听，暂不推算全文总分。</p>':'<p>全文估分 '+full.score+' / '+full.total+'。'+(!full.credit?'按课堂规则，全文内容为零时全文练习计零，发音和流利度仅供参考。':'')+'请回听核实文字稿。</p>'
 }else if(!review&&!d.gate&&d.comment)s+='<p>'+escape(d.comment)+'</p>'
 if(review)s='<p class="gradeReason"><b>待核对 · 本次不计入统计</b>　'+escape(review)+'</p>'+s
 if(Number.isFinite(d.prediction)){
  if(a)s+='<h3>选段练习估分</h3><p>已识别词的匹配率 '+Math.round(100*a.correct/Math.max(1,a.spoken??a.compared))+'%。只分析读出的片段，不代表全文分或正式考分。</p>'
  if(d.combination&&!d.gate){
   const m=d.combination
   s+='<p>发音和流利度只依据录音及原始文字稿评估。校正文字可改变内容分和预测总分。</p>'
   s+='<p>'+(reading?.limited?'<strong>证据有限 · '+(reading.scope==='full'?'估分待核对':'片段估分')+'</strong> ':'预测总分 ')+d.prediction+' ≈ 起点 10 + 内容 '+m.content+' + '+(a?'结合原文匹配情况的口语表现':'口语表现')+' '+m.joint+'。</p>'
  }
  if(d.lecture){
   const l=d.lecture
   s+='<h3>讲座内容分析</h3><p>内容按 0–6 分整体估算，考察主旨、细节、观点联系以及能否用自己的话清楚复述。</p>'
   if(l.verified){
    const quotes=l.facts?.length?l.facts:[l.evidence]
    s+='<p>作答摘录</p>'+quotes.map(t=>'<blockquote class="reference" lang="en">'+escape(t)+'</blockquote>').join('')
   }
   if(l.incorrect?.length)s+='<p>这些说法与讲座不符或缺乏依据，请回听核对。</p>'+l.incorrect.map(t=>'<blockquote class="reference" lang="en">'+escape(t)+'</blockquote>').join('')
   if(l.kind==='subject')s+='<p>已识别主题。请再说明具体事实，以及它们之间的联系。</p>'
   s+='<p class="muted">发音和流利度按原始录音分析。</p>'
  }
  if(!d.gate&&!review)s+='<p class="muted">'+(full?.timed?'本次模考仅按全文估分统计，选段估分不计入。':full?'自由练习按选段估分统计。':'本机单题预测范围为 10–90 分。')+'本次统计为 '+Math.round(100*practiceRate(h))+'%。</p>'
 }else if(delivery&&!d.gate&&!review&&h.type==='RA'){
  const b=raBreakdown(d),pct=x=>Math.round(x*100)+'%'
  s+='<p>练习估分 '+pct(b.rate)+' · 朗读准确率 '+pct(b.content)+'、发音 '+pct(b.clarity)+'、流利度 '+pct(b.fluency)+'，三项取平均。</p>'
 }else if(d.scoringModel==='oral-v1'){
  if(delivery&&!d.gate&&!review)s+='<p>分项合计 '+h.score+' / '+h.max+' · 练习估分 '+Math.round(100*practiceRate(h))+'%。'+(d.repeatMatch?'发音和流利度已按和原句的吻合度调整。':'发音和流利度独立计分。')+'</p>'
  if(h.type==='RS'&&!d.gate&&!review&&validPart(d.repeatMatch?.share)&&d.repeatMatch.before){
   const {share,before}=d.repeatMatch
   s+='<h3>和原句的吻合度 · '+Math.round(100*share)+'%</h3><p>'+(share<1?
    '录音里只听到一部分原句，发音由 '+before.clarity+' 调整为 '+d.traits.clarity+'，流利度由 '+before.fluency+' 调整为 '+d.traits.fluency+'。':
    '录音里听到了完整的原句，发音和流利度没有扣减。')+'</p><p class="muted">逐段比对你和原句的声音，不比语速和长短。这是练习估分，官方没有公布具体算法。</p>'
  }
  if(d.review?.check)s+='<h3>内容核对</h3><p>'+escape(d.review.check)+'</p>'
  if(d.review?.quote)s+='<p class="muted">作答片段</p><p class="reference" lang="en">'+escape(d.review.quote)+'</p>'
  if(h.type==='ASQ')s+='<p>按答案意思计分，不另评发音或流利度。</p>'
 }else if(delivery&&!d.gate&&!review){
  const factor=a?a.coverage:Math.round(100*d.traits.content/d.maxima.content)
  s+='<p>练习估分 '+Math.round(practiceRate(h)*100)+'% · 原始分项合计 '+h.score+' / '+h.max+'。发音与流利度按'+(a?'原文命中率':'内容得分率')+' '+factor+'% 计入。</p>'
 }
 if(reading){
  if(delivery.unaligned?.length)s+='<p>部分词缺少词典读音，发音估分和停顿判断可能受影响。请对照原音，没有分数的词不代表读错。</p>'
  const {notes,clips}=reading
  if(notes.length)s+='<h3>朗读片段核对</h3>'+notes.map(note=>'<p>'+escape(note)+'</p>').join('')
  if(canReplay&&clips.length)s+='<div class="row">'+clips.map(p=>btn('gapAudio:'+h.time+':'+p.start+':'+p.end,icon('play',14)+' '+escape(p.label),'soft')).join('')+'</div>'
 }
 if(d.gate&&!review){
  const hurdle=d.traits?.form===0?'格式为 0 分。':d.traits?.content===0?'内容为 0 分。':''
  const reason=d.reason||(!hurdle&&d.comment)||''
  s='<p class="gradeReason"><b>本题计 0 分</b>　'+hurdle+escape(reason)+' 其他分项仅供练习参考，不累加。</p>'+s
  if(d.comment&&d.comment!==reason)s+='<p>'+(d.comment===h.estimate.comment?'原评分反馈':'复习提示')+' · '+escape(d.comment)+'</p>'
 }
 if(d.gate&&d.restart&&!review)s+='<p>'+escape(d.restart)+'</p>'
 const advice=(d.languageAdvice||'').split(/[;；\n]/).map(v=>v.trim()).filter(v=>{
  const [before,after]=v.split(/\s*(?:→|->)\s*/)
  return v&&(!after||before!==after.replace(/\s*[(（](?:no error|correct|无误|正确)[)）]\.?\s*$/i,'').trim())
 })
 if(h.format&&/[,，]\s*$/.test(h.answer))advice.push('最后一句以逗号结尾，请补全主句并用句号收尾。')
 if(advice.length)s+='<h3>修改建议 · 不额外扣分</h3><ul>'+advice.map(t=>'<li>'+escape(t)+'</li>').join('')+'</ul>'
 if(h.type==='WE'&&!d.gate&&!incompatible&&Number.isFinite(d.traits?.range)){
  const excerpt=d.rangeEvidence?.quote
  s+='<h3>表达范围 · '+d.traits.range+' / 6</h3><p>看整篇能否清楚、灵活地表达复杂观点。段落数、长词和连接词的数量不单独计分。</p>'
  if(excerpt&&h.answer?.includes(excerpt))s+='<blockquote class="reference" lang="en">'+escape(excerpt)+'</blockquote><p class="muted">这是原文片段。重读这一段，检查条件、转折或因果关系是否清楚。</p>'
 }
 if(d.revision)s+='<h3>改写示例 · 单句</h3><p class="reference" lang="en">'+escape(d.revision)+'</p>'
 if(d.transcript){
  const corrected=d.transcript!==d.recognized
  s+='<h3>'+(corrected?(conflict?'校正稿 · 待核对':'校正稿 · 已重新估分'):'录音文字稿')+'</h3><p class="reference">'+escape(d.transcript)+'</p>'
  if(corrected)s+='<p>原始文字稿　'+escape(d.recognized)+'</p>'
  if(d.asr){
   s+='<p class="muted">内容分'+(d.asr.content==='fusion'?'对照两份文字稿得出':'根据一份文字稿得出')+(delivery?'。发音和流利度直接根据录音评估。':'。')+'</p>'
   if(d.asr.content==='small'&&d.asr.fallback)s+='<p class="warn">本次只有备用文字稿可用。请回听核对漏词、换词和数字，再参考内容分。识别来源本身不扣分。</p>'
   if(d.asr.content==='fusion'||asqDifference){
    if(d.asr.repeatRestored)s+='<p>两次识别都听到重复的短语，已保留重复作答。</p>'
    if(asqDifference)s+='<p class="warn">请核对'+asqDifference+'。'+(canReplay?'回听后按实际说出的内容确认或校正，勿照抄参考答案。':'请在保留原录音的设备上核对。')+'</p>'
    s+='<details'+(asqDifference?' open':'')+'><summary>查看两份独立文字稿</summary><strong>第一份</strong><p lang="en">'+escape(d.asr.whisper)+'</p><strong>第二份</strong><p lang="en">'+escape(d.asr.qwen)+'</p>'
    if(d.asr.changes?.length)s+='<p>以下差异已对照录音里的发音核对。'+replayTip+'</p><div class="row">'+d.asr.changes.map((p,i)=>clip('fusionAudio:'+h.time+':'+i,escape(p.heard||'—')+' → '+escape(p.candidate||'—'))).join('')+'</div>'
    s+='</details>'
   }
  }
  if(d.asr?.guided?.length){
   s+='<h3>朗读内容核对</h3><p>以下词已对照两份文字稿和录音里的发音。仅用于内容估计，发音和流利度仍按原始录音计算。'+replayTip+'</p>'
   s+='<div class="row" lang="en">'+d.asr.guided.map((p,i)=>clip('guidedAudio:'+h.time+':'+i,escape(p.heard)+' → '+escape(p.candidate))).join('')+'</div>'
  }
  if(d.asr?.blind&&d.asr.blind!==d.recognized)s+='<details><summary>查看题文核对前的文字稿</summary><p lang="en">'+escape(d.asr.blind)+'</p></details>'
  if(d.asr?.spans?.length){
   s+='<h3>识别差异'+(canReplay?' · 回听原音':'')+'</h3><p class="muted">左侧用于内容评分，右侧用于发音评分。'+replayTip+'差异可能来自词典或识别，不单独扣分。</p>'
   s+='<div class="row" lang="en">'+d.asr.spans.map((p,i)=>clip('compareAudio:'+h.time+':'+i,escape(p.content||'—')+' / '+escape(p.acoustic||'—'))).join('')+'</div>'
  }
  if(d.originalRecognition)s+='<details><summary>查看发音评分用的文字稿</summary><p>'+escape(d.originalRecognition)+'</p></details>'
  if(h.type==='ASQ'&&d.transcriptConfirmed===true)s+='<p class="muted">已按回听后确认的文字稿重评。</p>'
  if(h.audio&&!elsewhere(h))s+='<details'+(asqDifference?' open':'')+'><summary>'+(asqDifference?'确认或校正文字稿':'识别有误？校正后重评内容')+'</summary><textarea id="corrected" maxlength="4000">'+escape(d.transcript)+'</textarea>'+btn('correct:'+h.time,asqDifference?'确认这份文字稿并重评':'按校正稿重评','soft')+btn('original:'+h.time,'恢复录音估分','link')+'</details>'
  else s+='<p class="muted">这台设备没有原录音。校正重评需要使用保存录音的设备。</p>'
 }
 if(a?.compared!=null&&[a.coverage,a.unread,a.miss,a.changed,a.insertions].every(Number.isFinite))s+='<p>全文覆盖率（仅供参考） '+a.coverage+'% · 片段外 '+a.unread+' 词（灰色）</p><p>片段内未识别 '+a.miss+' · 换词 '+a.changed+' · 插词 '+a.insertions+'</p>'
 else if(a&&[a.correct,a.total,a.coverage,a.miss,a.changed,a.insertions].every(Number.isFinite))s+='<p>顺序命中 '+a.correct+' / '+a.total+' 词 · 覆盖 '+a.coverage+'% · 漏读 '+a.miss+' · 换词 '+a.changed+' · 插词 '+a.insertions+'</p>'
 if(Array.isArray(a?.marks))s+='<div class="diff">'+a.marks.map(([k,v,w])=>'<span class="'+(k==='replace'?'miss':k)+'">'+escape(k==='extra'?'+ '+v:k==='miss'?'− '+v:k==='replace'?w+' → '+v:v)+'</span>').join(' ')+'</div>'
 if(delivery?.engine)s+=acousticFeedback(delivery,h)
 else if(delivery&&Array.isArray(delivery.uncertain)&&[delivery.wpm,delivery.pauses,delivery.longest,delivery.repeats].every(Number.isFinite))s+='<p>每分钟 '+delivery.wpm+' 词 · 0.8 秒以上停顿 '+delivery.pauses+' 次 · 最长 '+delivery.longest+' 秒 · 连续重复 '+delivery.repeats+' 次</p><p class="muted">发音分按整段录音估计，无法指出单个音的问题。'+(delivery.uncertain.length?'建议回听 '+escape(delivery.uncertain.join('、')):'')+'</p>'
 if(canReplay&&!review&&repeatUpgradeText(h)&&!draft)s+='<p class="muted">旧版复述可能把部分拼法或犹豫音算作内容错误。更新批改程序后，可用已保存的文字稿和原录音核对，不改发音和流利度。</p>'+btn('updateRepeat:'+h.time,'用原文字稿核对内容','soft')
 if(d.needsRubricReview){if(!elsewhere(h))s+=btn('rubric:'+h.time,'用本机版本重评','soft')}
 else if(!elsewhere(h)&&(h.format||h.type==='ASQ')&&!d.rubricRevision)s+='<p class="muted">这次使用旧版评分规则。更新本机批改程序后可重评。</p>'+btn('rubric:'+h.time,'用本机版本重评','soft')
 return s+'<p class="muted">由本机自动批改。</p>'
}
function reviewCount(rows){
 const pending=rows.filter(h=>!h.pending&&!h.failed&&(h.reviewConflict||scoreReview(h)))
 if(!pending.length)return ''
 const parts=types.map(({code})=>[code,pending.filter(h=>h.type===code).length]).filter(([,n])=>n)
 return ' · 待核对未计分 '+parts.map(([type,n])=>type+' '+n+' 题').join('、')
}
function reportBreakdown(a){
 const by=sections.map((label,i)=>{
  const all=a.filter(h=>practiceSection(h.type)===i&&!h.rehearsal&&!h.error&&!h.focused&&!h.textOnly)
  const done=all.filter(complete)
  if(!all.length)return ''
  const avg=meanPracticePercent(done)
  return '<div><span>'+label+' · 已计 '+done.length+' / '+all.length+' 题'+readingCount(done)+reviewCount(all)+'</span><b>'+(avg==null?'—':avg+'%')+'</b><progress max="100" value="'+(avg||0)+'"></progress></div>'
 }).join('')
 return by?'<section class="box"><h3>分区练习表现</h3><div class="traitGrid">'+by+'</div><p class="muted">练习率不等于考试分数。</p></section>':''
}
function historyStats(attempts=reportRows()){
 const focus=practiceFocus(historyList,Date.now(),types.length)
 const fresh=my.freshExamples(focus.map(g=>g.type))
 const cards=focus.map(g=>
  '<div class="item"><div class="grow"><b>'+escape(g.title)+'</b><p>'+g.total+' 题中有 '+g.count+' 题可复习。'+(g.total===2&&!g.target?'目前只练了两道不同题，建议再用新题验证。':'')+escape(g.tip)+'</p></div>'+
  '<div class="row">'+(lookup[g.id]?(sharedTimes.has(g.exampleTime)?btn('savedAttempt:'+g.exampleTime+':'+g.id,'核对记录','link'):btn('reviewExample:'+g.exampleTime,'查看作答','link'))+
   (!g.target&&playable(lookup[g.id])?btn('retry:'+g.id,'重练 '+escape(g.type),'soft'):''):'')+
   (g.target?my.targetButton(g):fresh.has(g.type)?btn('focusNew:'+g.type,'练新题 '+escape(g.type),'soft'):'')+'</div></div>')
 const tips=cards.length?'<h3>下一次练什么</h3>'+
  cards.slice(0,3).join('')+(cards.length>3?'<details class="strategy" id="moreFocus"><summary>查看其余 '+(cards.length-3)+' 个题型的建议</summary>'+cards.slice(3).join('')+'</details>':'')+'<h3>各题型练习记录</h3>':''
 return tips+types.map(t=>{
  const rows=attempts.filter(h=>h.type===t.code),first=firstByMaterial(rows)
  return rows.length?'<div class="item"><b class="grow">'+t.code+' · '+t.cn+'</b><span>练习 '+rows.length+' 次'+reviewCount(rows)+'</span><span>'+(first.length?'首答 '+meanPracticePercent(first)+'%'+readingCount(first):'暂无得分')+'</span></div>':''
 }).join('')
}
function historyPage(){
 const attempts=reportRows(),total=attempts.length,stats=historyStats(attempts)
 const runs=[...new Set(attempts.filter(h=>h.mode!=='free'&&h.run!=null).map(h=>h.run))].reverse()
 move(heading('学习记录','完成 '+total+' 次作答 · '+new Set(attempts.map(h=>practiceId(h.id))).size+' 道不同题目')+(cloud?'<p id="saved">'+savedText()+'</p>':'')+
 my.week()+'<section class="box" id="historyStats">'+(stats||empty('完成练习后，这里会显示各题型表现。'))+'</section>'+
 (runs.length?'<section class="box"><h3>限时练习与模考</h3>'+runs.map(run=>{const a=attempts.filter(h=>h.run===run);return '<div class="item"><b class="grow">'+dateTime(a[0].time)+' · '+a.length+' 题</b>'+btn('report:'+run,'查看报告','soft')+'</div>'}).join('')+'</section>':'')+
 '<section class="box"><div class="spread"><h3>作答详情</h3><div class="row">'+btn('exportScores','导出成绩 CSV','link')+btn('export','备份记录','link')+'</div></div>'+
 '<p class="muted">备份不含录音。</p>'+
 '<div class="scroll">'+attempts.slice().reverse().map(h=>'<div class="item"><div class="grow"><b>'+h.id+'</b><p>'+dateTime(h.time)+' · '+fmt(h.elapsed)+'</p></div><span data-score-time="'+h.time+'">'+resultText(h)+'</span>'+detailButton(h,'复盘')+'</div>').join('')+'</div></section>')
}
// Adding a word while looking at a result. The word book itself is a page of its own.
function vocab(){
 modal('加入单词本',`<div class="row"><input class="grow" id="newWord" maxlength="70" placeholder="单词或固定搭配" aria-label="单词或固定搭配">${btn('addword','添加','primary')}</div><p>${state.vocab.slice(0,12).map(escape).join(' · ')||'还没有单词。'}</p>`)
}
function keyView(q){
 const short=shortAnswerReview(q)
 if(short)return '<p class="asq-key">'+escape(short.text)+'</p>'+(short.note?'<p class="muted">'+escape(short.note)+'</p>':'')
 const numberNote=readingNumberNote(q)
 if(numberNote)return '<p>'+escape(q.prompt)+'</p><p class="muted">'+escape(numberNote)+'</p>'
 if(q.type==='RO')return '<ol>'+q.answer.map(id=>'<li>'+escape(q.cards[id])+'</li>').join('')+'</ol>'
 if(q.type==='HIW'){
  const heard=hiwWords(q.transcript),shown=hiwWords(q.prompt)
  if(!alignedListeningKey(shown,heard,q.answer))return '<p>'+escape(q.prompt)+'</p>'
  return '<p>'+shown.map((v,i)=>q.answer.includes(i)?'<del>'+escape(v)+'</del> <mark>'+escape(heard[i])+'</mark>':escape(v)).join(' ')+'</p>'
 }
 if(q.type.startsWith('FIB'))return '<p>'+q.prompt.split('{}').map((v,i)=>escape(v)+(q.answer[i]?'<mark>'+escape(q.answer[i])+'</mark>':'')).join('')+'</p>'
 if(q.options?.length)return '<p>'+[q.answer].flat().map(i=>escape(q.options[i])).join(' · ')+'</p>'
 return '<p>'+escape(q.answer?[q.answer].flat().join(' / '):(q.transcript||q.prompt||'请对照原图和参考答案。').replace(/\bStandford\b/g,'Stanford'))+'</p>'
}
const intro={id:'intro',type:'INTRO',prompt:'Introduce yourself. You may talk about your interests, studies or future plans.'}
const byType={...scoredTypes}
byType.INTRO={code:'INTRO',name:'Personal Introduction',cn:'自我介绍',task:'This recording is not scored.',limit:30,prep:25,section:0}
function persist(){
 if(!session)return
 session.changed=Date.now()
 storage().setItem(runKey(),JSON.stringify(session))
}
const timed=()=>session.mode!=='free'
async function getMic(token=epoch){
 if(mic?.active)return mic
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('当前环境无法录音，请使用本机地址或 HTTPS。')
 const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}})
 if(token!==epoch){stream.getTracks().forEach(track=>track.stop());throw Error('录音请求已取消')}
 mic=stream
 return mic
}
function releaseMic(){mic?.getTracks().forEach(t=>t.stop());mic=null}
function stopAudio(){if(activeAudio){activeAudio.onended=null;activeAudio.pause();activeAudio=null}}
function cleanup(){
 ++epoch;clearInterval(timer);clearInterval(memoryTimer);stopAudio()
 if(recording?.state==='recording')recording.stop()
 urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
 selected=null;drag=null;recording=null;recordPromise=null
}
async function start(ids,mode='free',silent=false,planIds){
 if(ids.some(id=>lookup[id]?.state==='review'))return notify('题目资料待核对，暂不计分。可查看原资料。')
 if(!ids.length)return notify('当前筛选没有可作答的题目')
 const previousRun=!session&&JSON.parse(storage().getItem(runKey())||'null')
 if(previousRun&&!confirm(previousRun.phase==='submitting'?'上次练习有尚未完成的提交。开始新练习将放弃该作答及录音。':'已有未完成的练习，开始新练习会替换原进度。已提交的记录会保留。'))return
 if(mode!=='free'&&!silent&&ids.some(id=>byType[lookup[id]?.type]?.section===0||id==='intro')){
  try{await getMic()}catch{notify('未取得麦克风权限，可选择不录音演练');return}
 }
 if(previousRun){
  try{
   await store('delete','draft:'+previousRun.run)
   await submissions.clear(previousRun)
  }catch{releaseMic();notify('未能清除旧练习，请检查浏览器存储后重试。');return}
 }
 panel.close();cleanup()
 // The picture and sound addresses inside last at least 12 hours.
 if(Date.now()-openedAt>6*3600000){asked.clear();solved.clear();openedAt=Date.now()}
 if(guest)document.dispatchEvent(new Event('reway-trial-start'))
 session={ids,mode,silent,planIds,i:0,run:Date.now(),items:[],start:Date.now(),back:view,phase:'new'}
 await question()
}
function setTimer(seconds,onend,until){
 clearInterval(timer)
 const token=epoch
 const end=until||Date.now()+1000*seconds
 const update=()=>{
  if(token!==epoch)return
  const left=Math.max(0,Math.ceil((end-Date.now())/1000))
  if($('#time')){$('#time').textContent=fmt(left);$('#time').classList.toggle('urgent',left<=10)}
  if($('#zoomtime'))$('#zoomtime').textContent=fmt(left)
  if($('#meter'))$('#meter').style.width=Math.min(100,Math.max(0,100-100*left/seconds))+'%'
  if(left<=0){clearInterval(timer);onend()}
 }
 timer=setInterval(update,200);update()
}
function timerFor(t){
 const full=session.mode==='long'
 const shared=full&&(t.section===2||t.section===3)
 if(shared&&!session.ends?.[t.section]){
  session.ends??={};session.ends[t.section]=Date.now()+(t.section===2?26:34)*60000
 }
 const deadline=shared?session.ends[t.section]:session.started+t.limit*1000
 return {deadline:t.code==='SST'?Math.min(deadline,session.started+600000):deadline,shared}
}
const audioSrc=async q=>q.audio||urlFor(await store('get','media:'+q.id))
function questionImages(q){return q.type==='DI'&&q.images?.length?q.images:q.image?[q.image]:[]}
function referenceImages(q){return questionImages(q).map(path=>'<img class="reference" src="'+escape(path)+'" alt="Question image">').join('')}
function imageView(q){return questionImages(q).map((path,i)=>'<button class="picture" data-act="zoom"><img src="'+escape(path)+'" alt="Question image '+(i+1)+'"><span>＋ 放大</span></button>').join('')}
function blanks(q,a){
 return '<p class="passage">'+q.prompt.split('{}').map((v,i)=>{
  let tag=''
  if(i<gaps(q)){
   if(session.locked?.[i])return escape(v)+'<mark>'+escape(a[i])+'</mark>'
   const attrs=' aria-label="Blank '+(i+1)+'" data-gap="'+i+'"'
   if(q.type==='FIB-D')tag='<select'+attrs+'><option value=""></option>'+[...new Set(q.options[i])].map(x=>'<option value="'+escape(x)+'" '+(x===a[i]?'selected':'')+'>'+escape(x)+'</option>').join('')+'</select>'
   if(q.type==='FIB-L')tag='<input autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" class="gap" '+attrs+' value="'+escape(a[i])+'">'
   if(q.type==='FIB-W')tag=btn('gap:'+i,(a[i]?escape(a[i]):'&nbsp;'),'gap '+(a[i]?'filled':''),attrs+' draggable="'+!!a[i]+'"')
  }
  return escape(v)+tag
 }).join('')+'</p>'
}
function widgets(q){
 const k=q.type,a=session.answer
 if(k==='RO'){
  const left=session.order.filter(i=>!a.includes(i))
  function card(i,inList,j){
   return '<div class="card '+(selected===i?'selected':'')+'" draggable="true" data-card="'+i+'" data-pos="'+(inList?j:-1)+'">'+btn('card:'+i,escape(q.cards[i]),'cardtext')+'<div>'+ (inList?btn('up:'+j,icon('up',16),'icon','aria-label="Move up" '+(j?'':'disabled'))+btn('down:'+j,icon('down',16),'icon','aria-label="Move down" '+(j<a.length-1?'':'disabled')):'')+btn('card:'+i,icon(inList?'back':'right',17),'icon','aria-label="Transfer"')+'</div></div>'
  }
  return '<div class="columns"><div data-zone="source"><b>Source</b>'+left.map((i,j)=>card(i,false,j)).join('')+'</div><div data-zone="target"><b>Target · '+a.length+' / '+q.cards.length+'</b>'+a.map((i,j)=>card(i,true,j)).join('')+'<div class="drop">Drop here</div></div></div>'
 }
 if(k.startsWith('FIB')){
  let s=blanks(q,a)
  if(k==='FIB-W'){
   const used=a.slice()
   s+='<div class="pool" data-zone="pool">'+session.order.map(i=>{
    const v=q.options[i],j=used.indexOf(v)
    if(j>=0)used.splice(j,1)
    return btn('word:'+i,escape(v),selected===i?'selected':'','draggable="true" data-word="'+i+'" '+(j>=0?'disabled':''))
   }).join('')+'</div>'
  }
  return s
 }
 if(k==='HIW')return '<div class="passage hiw">'+hiwWords(q.prompt).map((v,i)=>btn('pick:'+i,escape(v),a.includes(i)?'selected':'','aria-pressed="'+a.includes(i)+'"')).join(' ')+'</div>'
 if(q.options?.length)return '<h3>'+escape(q.question)+'</h3><div class="options">'+q.options.map((v,i)=>{
 const multi=k.startsWith('MCMA'),check=multi?a.includes(i):a===i
 const prefix=isChoice(k)?String.fromCharCode(65+i)+'. ':''
 return '<label class="'+(check?'chosen':'')+'"><input type="'+(multi?'checkbox':'radio')+'" name="pick" data-choice="'+i+'" '+(check?'checked':'')+'>'+prefix+escape(v)+'</label>'
 }).join('')+'</div>'
 return ''
}
const initial=q=>q.type==='RO'||q.type==='HIW'||q.type.startsWith('MCMA')?[]:q.type.startsWith('FIB')?Array(gaps(q)).fill(''):q.options?.length?null:''
function editor(k){
 const target=writingTarget(k),practice=target&&!timed()&&!guest
 return `<div class="editor"><div class="spread"><b>Your response</b><div class="row mini">${['Cut','Copy','Paste'].map(v=>btn('edit:'+v,v,'link')).join('')}</div></div><textarea spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" id="answer" rows="${k==='WE'?13:k==='WFD'?4:7}" placeholder="Type your answer here…">${escape(session.answer)}</textarea><div class="spread"><span id="wc">Total Word Count: ${target?writingCount(session.answer):words(session.answer).length}</span><span>${practice?'':target}</span></div>${practice?'<details class="aids"><summary>格式分预估</summary><div id="formatPreview" aria-live="polite" aria-atomic="true">'+formatPreview(k,session.answer)+'</div></details>':''}</div>`
}
let memoryTimer
function memory(q){
 return '<div class="memory"><div class="spread"><b>文字速记 · 无配音</b><span id="memoryTime"></span></div><p>看完文字后将自动遮盖。可自行提前收起，再凭记忆作答。本题不计入听力成绩。</p><div id="memoryText" hidden class="reference">'+escape(q.transcript)+'</div>'+btn('reveal','显示文字','soft')+'</div>'
}
let audioContext
function visualizer(stream){
 try{
  audioContext??=new AudioContext()
  audioContext.resume()
  const input=audioContext.createMediaStreamSource(stream)
  const analyser=audioContext.createAnalyser();analyser.fftSize=512;input.connect(analyser)
  const data=new Uint8Array(analyser.frequencyBinCount)
  const el=$('#signal')
  el.hidden=false
  const bands=Array.from(el.children)
  function render(){
    if(!el.isConnected||recording?.state!=='recording'){input.disconnect();analyser.disconnect();return}
    analyser.getByteFrequencyData(data)
    bands.forEach((s,i)=>{s.style.height=3+data[i+1]*.13+'px'})
    requestAnimationFrame(render)
  }
  render()
 }catch{ /* the recorder still works without a visualizer */ }
}
// What the exam does not show stays folded until the member opens it.
function speakingAids(k){
 return '<details class="aids"'+(k==='ASQ'&&session.answer?' open':'')+'><summary>评分说明与其他作答方式</summary>'+
 (oralHint[k]?'<p>'+oralHint[k]+(k==='ASQ'?'':' 发音和流利度各 5 分。内容为 0 时整题计 0 分。')+'</p>':'')+
 (k==='ASQ'?'<label>不录音，改为输入答案<input id="answer" value="'+escape(session.answer)+'"></label>':'')+
 btn('importAudio','导入本机录音','soft')+'<input type="file" id="spokenFile" hidden accept="audio/*"></details>'
}
function recorder(){
 return '<div class="recorder"><div class="spread"><strong id="stage">Ready</strong><span id="recTime">00:00</span></div><div id="signal" hidden>'+('<i></i>'.repeat(50))+'</div><div class="track"><i id="meter" style="width:0"></i></div><div class="row" id="recordButtons">'+(timed()?'':btn('record',icon('mic',18)+' 开始录音','primary'))+'</div><div id="playback"></div></div>'
}
// The next question could not be fetched. The run is kept, so it can go on from here or later.
function stuck(err,again){
 console.error(err)
 document.body.classList.add('working')
 move('<section class="box"><h2>题目暂时无法打开</h2><p role="alert">'+escape(err.message)+'</p><div class="row">'+btn(again,icon('sync',16)+' 重试','primary')+btn('exit','结束练习','link')+'</div></section>')
}
async function question(resume=false){
 cleanup();ending=false;const token=epoch
 if(session.phase==='new')resume=false
 if(!resume)session.phase='new'
 try{await ask(session.ids[session.i])}
 catch(err){if(token===epoch){persist();stuck(err,resume?'resume':'restart')}return}
 if(token!==epoch)return
 const q=current(),t=byType[q.type],k=q.type,isTimed=timed(),voice=hasAudio(q),oral=t.section===0
 const stamp=await visibleSource(q)
 if(token!==epoch)return
 if(resume&&session.sourceStamp!==undefined&&session.sourceStamp!==stamp){
  if(!isTimed)return stuck(Error('题目版本已更新，原作答无法套用。重试会从新题开始。'),'restart')
  // A stale key can still match the old prompt after the question changed.
  session.sourceStamp=null
  move('<section class="box"><p>题目已更新，正在保留原作答。本题不计分。</p></section>')
  return submit(true)
 }
 session.sourceStamp=stamp
 if(!resume){
  session.locked=null;session.answer=initial(q);session.started=Date.now();session.error='';session.phase='answer';session.played=0;session.recorded=false
  session.order=shuffle((q.cards||q.options||[]).map((_,i)=>i))
  if(k==='RO'&&session.order.every((v,i)=>v===i))session.order.push(session.order.shift())
 }
 persist();answerStart=session.started
 const limit=timerFor(t);persist()
 document.body.classList.add('working')
 const source=voice?await audioSrc(q):''
 if(token!==epoch)return
 move(`<div class="spread runhead">${btn('exit',icon('back',17)+(isTimed?'Exit':'退出练习'),'link')}<span>${isTimed?'PTE ACADEMIC':'专项练习'}　${session.i+1} / ${session.ids.length}</span><b class="row">${icon('clock',17)}<span id="time">00:00</span></b></div><div class="track"><i style="width:${(session.i+1)/session.ids.length*100}%"></i></div>
 <section class="box question kind-${k}"><div class="spread"><div class="eyebrow">${isTimed?'PART '+[1,1,2,3][t.section]+' / '+k:q.id}${q.reconstructed?' · 重建版':''}</div>${isTimed?'':star(q)}</div>
 <h1>${t.name}</h1><p class="task">${t.task}</p>
 ${voice?'<div class="player">'+(isTimed?icon('phones',24):btn('listen',icon('play',21),'listen','aria-label="播放或暂停题目音频"'))+'<div class="grow"><div class="spread"><b>'+(isTimed?'Audio':'题目音频')+'</b><span id="soundStatus">Ready</span></div><input id="seek" type="range" aria-label="播放进度" min="0" max="1000" value="0" '+(isTimed?'disabled':'')+'></div><audio id="prompt" preload="auto" src="'+source+'"></audio><div id="playButtons">'+(isTimed?'':'<select id="speed" aria-label="播放速度">'+[.75,.9,1,1.1,1.25,1.5].map(n=>'<option value="'+n+'" '+(n===state.rate?'selected':'')+'>'+n+'×</option>').join('')+'</select>')+'</div></div>':''}
 ${textOnly(q)?memory(q):''}${imageView(q)}
 <div class="workspace">
 ${q.prompt&&!k.startsWith('FIB')&&k!=='HIW'?'<div class="passage">'+escape(q.prompt)+'</div>':''}
 ${oral?recorder()+(isTimed?'':speakingAids(k)):['SWT','WE','SST','WFD'].includes(k)?editor(k):'<div id="widget">'+widgets(q)+'</div>'}
 </div>
 ${isTimed?'':my.templateFor(k)}
 <div class="spread bottom">${isTimed?'<span>Answers cannot be changed after submission.</span>':btn('restart',icon('sync',16)+' 重新练习','link')}
 <div class="row">${guest&&!isTimed?btn("marking","登录批改","link"):""}${!isTimed?btn('skip','跳过','link'):''}${btn('submit',(isTimed?'Next':guest?(session.i+1===session.ids.length?'完成练习':'完成并下一题'):'提交答案')+icon('right',17),'primary','id="submit"')}</div></div></section>`)
 if(!isTimed)timer=setInterval(()=>{if($('#time'))$('#time').textContent=fmt((Date.now()-answerStart)/1000)},500)
 if(isTimed&&!oral){
  setTimer(t.limit,()=>submit(true),limit.deadline)
  if(ending)return
 }
 if(voice){
  activeAudio=$('#prompt');activeAudio.playbackRate=isTimed?1:state.rate
  const player=activeAudio
  player.onplay=()=>{
   if(token!==epoch)return
   if(!isTimed)$('[data-act="listen"]').innerHTML='Ⅱ'
   session.played++;persist();$('#soundStatus').textContent='Playing'
  }
  player.onpause=()=>{if(token===epoch&&!isTimed)$('[data-act="listen"]').innerHTML=icon('play',21)}
  player.onloadedmetadata=()=>{if(token===epoch)$('#soundStatus').textContent='00:00 / '+fmt(Math.ceil(player.duration))}
  player.ontimeupdate=()=>{if(token===epoch&&$('#soundStatus')){$('#soundStatus').textContent=fmt(player.currentTime)+' / '+fmt(Math.ceil(player.duration||0));$('#seek').value=(player.currentTime/(player.duration||1))*1000}}
  player.onended=()=>{if(token!==epoch)return;$('#soundStatus').textContent='Completed';if(isTimed&&oral)prepare(t)}
  player.onerror=()=>{if(token===epoch&&$('#soundStatus')){$('#soundStatus').textContent='Audio unavailable';session.error='音频不可用';$('#submit').disabled=false}}
  if(isTimed){
   if(resume&&session.played){session.error='中断后未重播';if(oral)prepare(t)}
   else{if(oral)$('#submit').disabled=true;try{await player.play()}catch{if(token===epoch&&$('#playButtons'))$('#playButtons').innerHTML=btn('allow','Play audio','primary')}}
  }
 }else if(isTimed&&oral)prepare(t)
 if(resume&&session.recorded&&!isTimed){const blob=await store('get','draft:'+session.run);if(blob&&token===epoch)showRecording(blob)}
}
function prepare(t){
 $('#submit').disabled=true
 const seconds=t.prep
 $('#stage').textContent='Preparation'
 const record=()=>beginRecording(t)
 if(seconds)setTimer(seconds,record)
 else record()
}
function showRecording(blob){
 if($('[data-act="listen"]'))$('[data-act="listen"]').disabled=false
 $('#signal').hidden=true
 $('#stage').textContent='Completed'
 $('#playback').innerHTML='<audio controls src="'+urlFor(blob)+'"></audio>'
 $('#recordButtons').innerHTML=btn('record',icon('mic')+' 重新录音','soft')
}
let requestingMic
async function beginRecording(t){
 const token=epoch
 if(requestingMic===token||recording&&recording.state!=='inactive'||ending)return
 requestingMic=token
 const previous=recordPromise
 const free=!timed()
 function failed(){
  if(token!==epoch)return
  releaseMic()
  if(free){
   clearInterval(timer)
   if($('[data-act="listen"]'))$('[data-act="listen"]').disabled=false
   $('#signal').hidden=true
   $('#recordButtons').innerHTML=btn('record',icon('mic')+' 重新录音','soft')
   recordPromise=previous
  }else session.error||='未取得有效录音'
  $('#stage').textContent='录音失败，请检查麦克风。'+(free?(session.recorded?'保留了上次录音，请回听后再提交。':'请重新录音。'):'本题不计分。')
  $('#submit').disabled=free&&!session.recorded&&current().type!=='ASQ'
 }
 if(!timed()){activeAudio?.pause();if($('#memoryText')&&!$('#memoryText').hidden)$('[data-act="reveal"]').click();if($('[data-act="listen"]'))$('[data-act="listen"]').disabled=true}
 try{
  if(!session.silent){
   const stream=await getMic()
   if(token!==epoch)return
   const take=recording=captureRecording(new MediaRecorder(stream))
   recordPromise=take.done.then(async blob=>{
    if(token!==epoch||recording!==take)return null
    if(!blob){
     if(free&&session.recorded){
      const last=await (previous||store('get','draft:'+session.run)).catch(()=>null)
      if(token!==epoch||recording!==take)return null
      if(last?.size)showRecording(last)
      else session.recorded=false
     }
     failed()
     return null
    }
    session.recorded=true
    try{persist()}catch{notify('无法保存练习进度，请检查浏览器空间')}
    if(free){
     releaseMic();showRecording(blob)
     await store('put','draft:'+session.run,blob).catch(()=>notify('浏览器存储已满，请导出记录'))
    }
    return blob
   })
   visualizer(stream)
  }
  $('#stage').textContent=session.silent?'Speaking practice · no recording':'● Recording'
  $('#recordButtons').innerHTML=timed()?'':btn('stop','结束录音','danger')
  $('#playback').innerHTML=''
  recordStart=Date.now()
  $('#submit').disabled=false
  setTimer(t.limit,()=>timed()?submit(true):stopRec())
  const clock=setInterval(()=>{
   if(token!==epoch||(!session?.silent&&recording?.state!=='recording')||!$('#recTime'))return clearInterval(clock)
   $('#recTime').textContent=fmt((Date.now()-recordStart)/1000)
  },200)
 }catch{
  if(token!==epoch)return
  failed()
  if(!free)setTimer(t.limit,()=>submit(true))
 }finally{if(requestingMic===token)requestingMic=undefined}
}
async function stopRec(){
 if(recording?.state==='recording'){recording.stop();clearInterval(timer)}
 return recordPromise?await recordPromise:undefined
}

function answered(q,a){
 return hasAnswer(q,a,session.recorded||recording?.state==='recording')
}
async function submit(auto=false){
 if(ending||!session||session.phase!=='answer')return
 const q=current(),a=structuredClone(session.answer),ist=timed(),submittedAt=Date.now()
 if(!auto&&!answered(q,a)&&!session.error&&!session.silent&&!confirm(ist?'Submit without an answer?':'尚未作答，仍要提交吗？'))return
 ending=true;clearInterval(timer);stopAudio();panel.close()
 if($('#submit'))$('#submit').disabled=true
 let blob=await stopRec()
 if(blob===null&&!ist){ending=false;return}
 if(!blob&&!ist&&session.recorded)blob=await store('get','draft:'+session.run).catch(()=>null)
 if(session.recorded&&!blob?.size){
  if(ist)session.error||='未取得有效录音'
  else{ending=false;session.recorded=false;notify('找不到录音，请重新录音后再提交');return}
 }
 if(guest){
  if(q.id!=='intro'){
   visits.push(q.id)
   practised.add(practiceId(q.id))
   document.dispatchEvent(new Event('reway-trial-finish'))
  }
  guestDrafts.delete('draft:'+session.run)
  ending=false
  return advance()
 }
 if(q.id==='intro'){ending=false;return advance()}
 const packet={id:q.id,type:q.type,sourceStamp:session.sourceStamp,answer:a,elapsed:Math.max(0,Math.round((submittedAt-session.started)/1000)),
  time:Math.max(submittedAt,(historyList.at(-1)?.time??0)+1),textOnly:textOnly(q),focused:!!session.locked,
  run:session.run,slot:session.i,mode:session.mode,plays:session.played,rehearsal:!!session.silent&&byType[q.type].section===0,
  error:session.error,skipped:!answered(q,a),audio:!!blob?.size,blob}
 if(ist)return sendTimed(packet)
 return finalizeAttempt(packet)
}

function pendingSubmission(err,stored){
 ending=false
 releaseMic()
 document.body.classList.add('working')
 move('<section class="box"><h2>本题尚未完成提交</h2><p role="alert">'+escape(err.message)+'</p><p>'+
  (stored?'本次作答已保存在这台设备。重试会使用原作答和提交时间，不需要重新作答。':'请勿刷新或关闭页面。请检查设备存储空间后重试。')+
  '</p><div class="row">'+btn('retrySubmission','重试提交','primary')+btn('exit','结束练习','link')+'</div></section>')
}
async function sendTimed(packet){
 ending=true
 session.phase='submitting'
 document.body.classList.add('working')
 move('<section class="box" role="status">正在保存本次作答…</section>')
 let stored=false
 try{
  packet??=await submissions.read(session)
  if(!packet)throw Error('找不到本次作答，请检查浏览器存储。')
  if(!recordedSubmission(historyList,packet))await submissions.stage(session,packet)
  stored=true
  persist()
 }catch(err){pendingSubmission(err,stored);return}
 return finalizeAttempt(packet)
}
async function finalizeAttempt(packet){
 const {blob,answer,sourceStamp,...meta}=packet
 const ist=timed()
 let h,added=false
 try{
  h=ist?recordedSubmission(historyList,packet):undefined
  if(!h){
   const full=await solve(meta.id)
   // Card indexes belong to the displayed order until the original key arrives.
   const resolved=await resolveSubmission(full,packet)
   h=resolved?{...meta,...resolved,...grade(full,resolved.answer)}:
    {...meta,answer,sourceChanged:true,error:'题目版本或选项顺序与作答时不符。已保留原作答，本题不计分。'}
   if(session.planIds?.[session.i]!=null)h.planId=session.planIds[session.i]
   if(blob?.size){await store('put','rec:'+h.time,blob);recorded.add(h.time)}
   if(resolved&&!h.manual){
    // Same bank key, different proper-name and regional spelling decisions.
    if(h.type==='WFD'||h.type==='FIB-L')h.spellingRevision=28
    const source=await objectiveSource(full)
    if(source)h.gradeSource=source
   }
   if(eligible(h)){
    if(sourceStamp)h.gradeSource='v1:'+sourceStamp
    h.pending=true
   }
   historyList.push(h);added=true
   await log(h)
  }
 }catch(err){
  if(added){const at=historyList.indexOf(h);if(at>=0)historyList.splice(at,1)}
  if(ist)return pendingSubmission(err,true)
  ending=false;if($('#submit'))$('#submit').disabled=false
  notify('尚未提交：'+err.message);return
 }
 refresh()
 if(h.sourceChanged){asked.delete(h.id);solved.delete(h.id)}
 if(!session.items.includes(h.time))session.items.push(h.time)
 session.phase='result'
 try{persist()}catch(err){
  if(ist){session.phase='submitting';return pendingSubmission(err,true)}
  notify('进度保存失败，请检查浏览器空间')
 }
 applyReviewResult(state,reviewIndex,h)
 if(h.type==='WFD'&&h.marks)for(const [kind,w] of h.marks)if(kind==='miss'&&!state.vocab.includes(w))state.vocab.push(w)
 try{save()}catch{notify('复习进度未能保存，请检查浏览器空间')}
 try{
  if(ist)await submissions.clear(session)
  else await store('delete','draft:'+session.run)
 }catch{notify('本机作答草稿未能清除')}
 ending=false
 if(h.pending)enqueue(h)
 if(ist)return advance()
 releaseMic();await detail(h)
}
let advancing
async function advance(){
 if(!session||advancing===epoch)return
 const active=advancing=epoch
 try{return await advanceOnce()}finally{if(advancing===active)advancing=undefined}
}
async function advanceOnce(){
 const token=epoch
 let next=session.i+1
 if(next>=session.ids.length)return finish()
 const typeOf=i=>byType[lookup[session.ids[i]].type]
 if(!timed()||typeOf(next).section>0)releaseMic()
 if(session.mode==='long'&&next<session.ids.length&&session.ends?.[typeOf(next).section]<=Date.now()){
  // Questions left when a section's time is over count as not answered.
  while(next<session.ids.length&&session.ends?.[typeOf(next).section]<=Date.now())next++
  if(!guest){
   const missing=[]
   try{
    const {saved,remaining}=expiredSlots(session,historyList,next)
    const missed=await Promise.all(remaining.map(({id})=>solve(id)))
    if(token!==epoch||!session)return
    for(const [i,q] of missed.entries()){
     const answer=initial(q)
     const h={id:q.id,type:q.type,answer,elapsed:0,time:Math.max(Date.now(),(historyList.at(-1)?.time??0)+1),
      run:session.run,slot:remaining[i].slot,mode:session.mode,skipped:true,...grade(q,answer)}
     historyList.push(h);missing.push(h)
    }
    if(missing.length)await log(...missing)
    if(token!==epoch||!session)return
    for(const time of [...saved,...missing.map(h=>h.time)])if(!session.items.includes(time))session.items.push(time)
   }catch(err){
    for(const h of missing){
     const at=historyList.indexOf(h)
     if(at>=0)historyList.splice(at,1)
    }
    if(token===epoch)stuck(err,'advance')
    return
   }
   refresh()
   if(missing.map(h=>applyReviewResult(state,reviewIndex,h)).some(Boolean))save()
  }
 }
 if(next===session.ids.length)return finish()
 session.i=next
 return question()
}
function finish(){
 if(guest)guestDrafts.delete('draft:'+session.run)
 const run=session.run,back=session.back,ist=timed()
 cleanup();releaseMic();session=null;storage().removeItem(runKey())
 document.body.classList.remove('working');view=ist?'history':back;nav()
 if(historyList.some(h=>h.run===run))showReport(run)
 else draw()
}
function showReport(run){
 report=run
 const a=reportRows().filter(h=>h.run===run)
 if(!a.length)return notify('本组没有计分题型。')
 const panel=mockScorePanel(a)
 const held=withheldMaxima(a),totals=new Map()
 for(const h of a)totals.set(h.type,(totals.get(h.type)||0)+1)
 const full=types.every(t=>totals.get(t.code)>=t.count),all=types.every(t=>totals.has(t.code))
 move(heading('练习报告',dateTime(a[0].time)+'　·　'+({'long':full?'全长流程演练':'部分流程演练','short':all?'全题型体验':'短卷体验','free':'自由练习','mini':'专项小测'}[a[0].mode]))+
 '<div class="reportStats">'+[['作答题数',a.filter(h=>!h.skipped&&!h.reviewConflict).length+' / '+a.length],['客观题原始分',objectiveTotals(a)],['批改中 / 待重试',a.filter(h=>h.pending).length+' / '+a.filter(h=>h.failed).length],['累计用时',fmt(a.reduce((v,r)=>v+r.elapsed,0))]].map(([k,v])=>'<div class="box"><p>'+k+'</p><h2>'+v+'</h2></div>').join('')+'</div>'+
 panel+(panel?'<details data-mock="legacy"><summary>分区练习率（不参与模考指数）</summary>'+reportBreakdown(a)+'</details>':reportBreakdown(a))+(held?'<p class="muted">'+held+' 道限时未答的客观题满分待核对，原始分合计暂不纳入。</p>':'')+'<section class="box"><div class="spread"><h3>逐题复盘</h3>'+btn('repeatRun','再练一组','soft')+'</div>'+a.map(h=>'<div class="item"><div class="grow"><b>'+h.id+'</b><p>'+byType[h.type].cn+' · '+skillLabels(h.type)+' · '+fmt(h.elapsed)+'</p></div><span data-score-time="'+h.time+'">'+resultText(h)+'</span>'+detailButton(h,'查看')+'</div>').join('')+'</section>'+btn('go:home','返回练习中心','primary'))
}
function choiceFeedback(q,h){
 const multi=q.type.startsWith('MCMA'),r=grade(q,h.answer)
 const summary=multi?selectionSummary(r,h):
  (r.selected===null?'未作答':r.score?'选对':'选错')+' · 单选题答错不倒扣'
 const rows=q.options.map((option,i)=>{
  const picked=multi?r.hits.includes(i)||r.errors.includes(i):r.selected===i
  const right=multi?q.answer.includes(i):q.answer===i
  const label=right?(picked?'选对 +1':multi?'漏选 0':'正确答案'):picked?(multi?'误选 −1':'误选 0'):'未选'
  const detail=q.choiceNotes?.[i]
  return '<div class="item"><div class="grow"><b class="'+(right?'ok':picked?'extra':'')+'">'+String.fromCharCode(65+i)+' · '+label+'</b>　'+escape(option)+(detail?'<p>'+escape(detail)+'</p>':'')+'</div></div>'
 }).join('')
 const ending=q.type==='SMW'&&q.transcript?'<p>补全末句：'+escape(q.transcript.trim().split(/(?<=[.!?])\s+/).at(-1))+' <mark>'+escape(q.options[q.answer])+'</mark>.</p>':''
 const hint=multi&&(r.bad||r.misses.length)?'<p class="muted">'+(q.type==='MCMA-L'?'再听一遍，核对转折或否定后的意思，确认选项回答了题目。':'回到原文找同义表达，逐项核对是否回答了题目。')+'</p>':''
 return '<p>'+escape(q.question)+'</p><p>'+summary+'</p>'+hint+rows+ending
}
function readingGapFeedback(q,h){
 const historyNotice=readingHistoryNote(q,h)
 const parts=q.prompt.split('{}')
 if(!Array.isArray(h.checks)||!Array.isArray(h.answer)||h.checks.length>q.answer.length||
    h.checks.length>=parts.length)return '<p>原记录的空格无法对应当前题文，请对照参考答案重新练习。</p>'
 const labels={empty:'未填',wrong:'选词有误',misplaced:'词放错了空格',reused:'词卡已用完',unavailable:'不在词库中',correct:'正确 +1'}
 return (historyNotice?'<p class="readingHistory">'+escape(historyNotice)+'</p>':'')+h.checks.map((ok,i)=>{
  const before=parts[i].trim().split(/\s+/).slice(-6).join(' ')
  const after=parts[i+1].trim().split(/\s+/).slice(0,6).join(' ')
  const label=labels[gapReason(h,i)]||(h.answer[i]?'选词有误':'未填')
  const tip=gapAdvice(q,h,i,parts)
  const correction=ok?'':h.answer[i]===q.answer[i]?'参考词卡　':escape(h.answer[i]||'—')+' → '
  return '<div class="item"><div class="grow"><b class="'+(ok?'ok':'extra')+'">'+(i+1)+' · '+label+'</b>　'+correction+escape(q.answer[i])+'<p>'+escape(before)+' <mark>'+escape(q.answer[i])+'</mark> '+escape(after)+'</p>'+(tip?'<p class="muted">复习提示 · '+escape(tip)+'</p>':'')+'</div></div>'
 }).join('')
}
function orderFeedback(q,h){
 if(!Array.isArray(h.answer)||new Set(h.answer).size!==h.answer.length||
    h.answer.some(id=>!q.answer.includes(id)))
  return '<p class="gradeReason">原记录的段落编号缺失、重复或无法对应当前题目，请对照参考顺序重新练习。</p>'
 const answer=h.answer
 const r=grade(q,answer)
 const previous=!h.skipped&&(h.score!==r.score||h.max!==r.max)
 const notice=previous?'<p class="gradeReason">原记录与当前答案的配对结果不同。以下按当前参考顺序复习，未改写历史得分。</p>':''
 const pos=id=>q.answer.indexOf(id)+1
 const missing=r.missingPairs.map(([a,b])=>pos(a)+' → '+pos(b)).join('、')
 const cues=orderCues({type:'RO',answer,...r})
 const review=cues.map(({label,tip,links})=>{
  const [a,b]=links[0]
  return '<details><summary>'+label+' · '+links.map(([x,y])=>pos(x)+' → '+pos(y)).join('、')+'</summary>'+
   '<p>'+tip+' 以 '+pos(a)+' → '+pos(b)+' 为例，'+linkHint(q.cards[b])+'</p>'+
   [a,b].map(x=>'<p lang="en"><b>'+pos(x)+'</b>　'+escape(q.cards[x])+'</p>').join('')+'</details>'
 }).join('')
 const rows=answer.map((id,i)=>{
  const pair=i<r.pairs.length?'<b class="'+(r.pairs[i]?'ok':'extra')+'">'+(r.pairs[i]?' ✓ 与下一段相邻 +1':' ✕ 与下一段不相邻或方向错误 0')+'</b>':''
  return '<li>〔参考第 '+pos(id)+' 段〕'+escape(q.cards[id])+pair+'</li>'
 }).join('')
 return notice+'<p>正确相邻 '+r.score+' / '+r.max+' 对。'+(missing?'缺少的衔接（按参考顺序编号）：'+missing:'')+'</p>'+(rows?'<ol>'+rows+'</ol>':'<p>未放入任何段落</p>')+(review?'<h3>衔接练习 · 不另计分</h3>'+review:'')
}
function feedback(q,h){
 if(h.sourceChanged)return '<p class="gradeReason">原作答无法与当前版本可靠对照，请重新练习。</p>'+
  (typeof h.answer==='string'&&h.answer&&!h.manual?'<p class="reference">'+escape(h.answer)+'</p>':'')
 if(h.skipped&&scoreReview(h))return '<p class="gradeReason">'+escape(scoreReview(h))+'</p>'
 if(h.self)return '<p>这是自评记录，保留原作答，不计入成绩和复习建议。</p>'
 if(!h.manual&&scoringView(h).estimate?.objectiveConflict)
  return '<p class="gradeReason"><b>待核对 · 本次不计入统计</b>　'+escape(scoreReview(h))+'</p>'
 if(isChoice(q.type))return choiceFeedback(q,h)
 if(q.type==='RO')return orderFeedback(q,h)
 if(q.type==='FIB-D'||q.type==='FIB-W')return readingGapFeedback(q,h)
 if(q.type==='HIW'){
  const shown=hiwWords(q.prompt),heard=hiwWords(q.transcript)
  if(!alignedListeningKey(shown,heard,q.answer))return '<p>录音稿或答案不完整，暂不逐词对照。</p>'
  const r=grade(q,h.answer),{hits,errors,misses}=r
  const contexts=listeningContexts(shown)
  const rows=(indices,label,css)=>indices.map(i=>{
   const {before,after,occurrence}=contexts[i]
   const correction=css==='extra'?'（与录音一致）':' → '+escape(heard[i])
   return '<div class="item"><div class="grow"><b>'+ (i+1) +'</b> <span class="'+css+'">'+label+'</span> '+escape(shown[i])+correction+' '+occurrence+'<p>'+escape(before)+' <mark>'+escape(shown[i])+'</mark> '+escape(after)+'</p></div></div>'
  }).join('')
  return '<p>'+selectionSummary(r,h)+'</p><p>词序号 · 文本用词 → 录音用词</p>'+
   rows(errors,'误选 −1','extra')+rows(misses,'漏选 0','miss')+rows(hits,'选对 +1','ok')
 }
 if(q.type==='FIB-L'&&h.reasons){
  const labels={empty:'未填',multiple:'每空只填一个词',case:'检查首字母大写',spelling:'核对用词、拼写和词形',correct:'✓',variant:'✓ 接受的地区拼法'}
  const parts=String(q.prompt??'').split('{}')
  if(!Array.isArray(h.checks)||!Array.isArray(h.answer)||!Array.isArray(q.answer)||
     h.checks.length!==q.answer.length||h.answer.length!==q.answer.length||parts.length!==q.answer.length+1)
   return '<p>原记录的空格明细不完整，请对照参考答案复习。</p>'
  return h.checks.map((ok,i)=>{
   const cue=listeningAdvice(q,h,i,parts)
   const before=parts[i].trim().split(/\s+/).slice(-4).join(' ')
   const after=parts[i+1].trim().split(/\s+/).slice(0,4).join(' ')
   return '<div class="item"><div class="grow"><b>'+(i+1)+'</b>　<span class="'+(ok?'ok':'extra')+'">'+escape(String(h.answer[i]??'').trim()||'—')+'</span>'+(ok?'':' → '+escape(q.answer[i]))+'　'+(labels[gapReason(h,i)]||'请核对原作答')+
    (cue||!ok?'<p lang="en">'+escape(before)+' <mark>'+escape(q.answer[i])+'</mark> '+escape(after)+'</p>':'')+
    (cue?'<p class="muted">复习提示 · 不另计分　'+escape(cue)+'</p>':'')+'</div></div>'
  }).join('')
 }
 if(q.type==='WFD'){
  const cues=dictationCues(h)
  if(!Array.isArray(h.marks))return '<p>原记录缺少逐词明细，请对照原句复习。</p>'
  return (h.textOnly?'<p>文字速记结果 · 非听力成绩</p>':'')+'<p>练习命中 '+h.score+' / '+h.max+' 词 · 漏写 '+(h.max-h.score)+' · 额外 '+h.extra+' · 顺序匹配 '+h.ordered+' 词（仅提示）</p><div class="diff">'+h.marks.map(([k,w])=>'<span class="'+k+'">'+(k==='extra'?'+ ':k==='miss'?'− ':'')+escape(w)+'</span>').join(' ')+'</div><p>本练习按原句词频计分，多写不倒扣。绿色为命中，橙色为漏词，红色为多写或拼错。Pearson 建议按原顺序只写听到的词，练习满分不保证考试满分。</p>'+(h.exact?'<p>原词和顺序都正确。</p>':h.score===h.max?'<p>单词已全部命中，下一轮试试按原句顺序还原且不加词。</p>':'') +
   (cues.length?'<h3>复习提示 · 不另计分</h3>'+cues.map(c=>'<p><b>'+escape(c.label)+'</b>　'+escape(c.tip)+'</p>').join(''):'')
 }
 if(h.manual)return modelFeedback(q,h)
 if(h.checks)return h.checks.map((v,i)=>'<div class="item"><b>'+(i+1)+'</b><span class="'+(v?'ok':'extra')+'">'+escape(h.answer[i]||'未填')+'</span>'+(v?'✓':' → '+escape(q.answer[i]))+'</div>').join('')
 const selections=[h.answer].flat().filter(i=>i!=null).map(i=>q.options[i])
 return '<p>你的选择：'+escape(selections.join(' · ')||'未选择')+'</p>'+(h.bad!=null?'<p>正确 +'+h.good+'　误选 −'+h.bad+'　漏选 '+(h.max-h.good)+'　最低 0 分</p>':'')
}
function recordedAudio(h,rec){
 return rec?'<h3>我的录音</h3><audio id="rec-'+h.time+'" controls src="'+urlFor(rec)+'"></audio>'+btn('download:'+h.time,'保存录音','link'):h.audio?'<p>录音在作答时的那台电脑上。</p>':''
}
function heldAnswer(h){
 const values=Array.isArray(h.answer)?h.answer:[h.answer]
 if(!values.length||values.every(v=>v==null||v===''))return ''
 if(h.type.startsWith('FIB-'))return values.map((v,i)=>(i+1)+'. '+(v||'（空）')).join('\n')
 if(isChoice(h.type)&&values.every(i=>Number.isInteger(i)&&i>=0&&i<26))
  return '原选项：'+values.map(i=>String.fromCharCode(65+i)).join('、')
 if(h.type==='HIW'&&values.every(i=>Number.isSafeInteger(i)&&i>=0))
  return '原文词序：'+values.map(i=>i+1).join('、')
 if(h.type==='RO')return '原卡片顺序已保存，无法与新版卡片对照。'
 return values.join(' · ')
}
// Recordings and correction drafts use the timestamp alone. When multiple
// attempts own that key, show only their separately identifiable text.
function savedAttempt(time,id){
 const rows=historyList.filter(h=>h.time===time&&h.id===id)
 if(!rows.length)return notify('记录已更新，请重新打开学习记录。')
 const h=rows[0]
 const answer=rows.every(row=>row.type===h.type&&JSON.stringify(row.answer)===JSON.stringify(h.answer))?heldAnswer(h):''
 cleanup()
 return move('<div class="spread runhead">'+btn(report?'report:'+report:'go:history','返回记录','link')+'</div>'+
  '<section class="box result"><p>'+escape(h.id)+'</p><h1>原作答待核对</h1>'+
  '<p>多条记录的作答时间相同，无法确认录音与批改结果属于哪一次。已保留记录，暂停录音播放和重评。</p>'+
  (answer?'<h3>我的作答</h3><p class="reference">'+escape(answer)+'</p>':'')+
  (lookup[id]&&playable(lookup[id])?btn('retry:'+id,'重练本题','soft'):'')+'</section>')
}
function detailButton(h,label){
 if(h.reviewConflict)return btn('retry:'+h.id,'重练','soft')
 if(sharedTimes.has(h.time))return btn('savedAttempt:'+h.time+':'+h.id,'核对记录','soft')
 return btn('detail:'+h.time,label,'soft')
}
async function detail(h){
 if(!h||sharedTimes.has(h.time))return notify('记录已更新，请到学习记录核对原作答。')
 if(h.type==='INTRO'||h.id==='intro')return notify('自我介绍仅用于熟悉设备，不计分。')
 cleanup();const token=epoch
 // A replacement question's key, media and hints do not belong to this attempt.
 let q
 if(!h.sourceChanged){
  try{q=await solve(h.id)}
  catch(err){
   if(token!==epoch)return
   if(!session)throw err
   return stuck(err,'detail:'+h.time)
  }
 }
 if(h.sourceChanged||h.gradeSource!==undefined&&!await matchesGradeSource(q,h)){
  if(token!==epoch)return
  asked.delete(h.id);solved.delete(h.id)
  const rec=h.audio?await store('get','rec:'+h.time).catch(()=>null):null
  if(token!==epoch)return
  const answer=heldAnswer(h)
  const status=h.sourceChanged?'题目版本待核对 · 未计分':resultText(h)
  const reason=h.sourceChanged?'原作答无法与当前题目可靠对照，未纳入成绩和复习建议。':'题目版本已更新。保留原记录，不展示新版参考资料。'
  return move('<div class="spread runhead">'+(session?btn('exit','结束练习','link'):btn(report?'report:'+report:'go:history','返回记录','link'))+'</div>'+
   '<section class="box result"><p>'+escape(h.id)+'</p><h1>'+escape(status)+'</h1><p>'+reason+'</p>'+
   (answer?'<h3>我的作答</h3><p class="reference">'+escape(answer)+'</p>':'')+recordedAudio(h,rec)+
   '<div class="spread bottom">'+btn(session?'restart':'retry:'+h.id,'重新作答','soft')+
   (session?btn('advance',session.i===session.ids.length-1?'查看报告':'下一题','primary'):'')+'</div></section>')
 }
 // Results saved under an older dictation rule.
 if(updateDictation(h,q)){
  refresh()
  await log(h).catch(()=>notify('听写记录更新保存失败，下次打开时将重试'))
 }
 const src=hasAudio(q)?await audioSrc(q):null
 const rec=h.audio?await store('get','rec:'+h.time):null
 if(token!==epoch)return
 const prior=priorText(h)
 move(`<div class="spread runhead">${session?btn('exit',icon('back',16)+' 结束练习','link'):btn(report?'report:'+report:'go:history',icon('back',16)+' 返回记录','link')}${star(q)}</div>
 <div class="box result"><div class="spread"><div><div class="eyebrow">${q.id} · ${fmt(h.elapsed)}${q.reconstructed?' · 重建版':''}</div><h1>${byType[q.type].cn}复盘</h1></div><strong class="score">${resultText(h)}</strong></div>
 ${q.reconstructed?'<p>'+(q.type.endsWith('-R')?'重建版：文字不是考试原文，答案供练习参考。'+escape(q.basis||''):'本题英文讲座依据现有资料重建，措辞和细节可能与原录音不同。')+'</p>':''}
 <p data-prior-to="${h.time}"${prior?'':' hidden'}>${escape(prior)}</p>
 ${h.error?'<p class="extra">'+escape(h.error)+'</p>':''}
 ${src?'<h3>题目音频</h3><audio controls src="'+src+'"></audio>':''}
 ${recordedAudio(h,rec)}
 ${h.manual&&h.answer?'<h3>我的作答</h3><p class="reference">'+escape(h.answer)+'</p>':''}
 <h3>批改详情</h3><div id="assess-${h.time}" data-source="${escape(h.gradeSource??'')}" aria-live="polite">${feedback(q,h)}</div>
 <details class="strategy"><summary>本题得分技巧</summary><p>${escape(strategy[q.type])}</p></details>
 <h3>${h.manual?'题目与参考资料':'参考答案'}</h3>
 ${referenceImages(q)}
 ${keyView(q)}${sourceWarning(q)}
 ${q.explanation?'<p>'+escape(q.explanation)+'</p>':''}
 <div class="row tools">${h.checks?.some(x=>!x)?btn('fix:'+h.time,'只练错空','soft'):''}${btn('ref:'+q.id,'查看完整资料','link')}${btn('mark:'+q.id,state.review.includes(q.id)?'取消标记':'标记复习','link')}${btn('vocab','加入单词本','link')}</div>
 ${h.note?'<details><summary>之前的笔记</summary><p class="reference">'+escape(h.note)+'</p></details>':''}
 <div class="spread bottom">${btn(session?'restart':'retry:'+q.id,icon('sync')+' 重新作答','soft')}${session?btn('advance',session.i===session.ids.length-1?'查看报告':'下一题 '+icon('right'),'primary'):''}</div></div>`)
}
function repaint(){
 $('#widget').innerHTML=widgets(current());persist()
}
function toggle(list,v){const i=list.indexOf(v);if(i<0)list.push(v);else list.splice(i,1)}
function dropWord(i,origin){
 const a=session.answer
 if(session.locked?.[i]||session.locked?.[origin])return
 if(origin!=null){[a[i],a[origin]]=[a[origin],a[i]]}
 else if(selected===null)a[i]=''
 else a[i]=current().options[selected]
 selected=null;repaint()
}
function dropCard(id,pos){
 const a=session.answer
 const old=a.indexOf(id)
 if(old>=0)a.splice(old,1)
 if(pos!==-1)a.splice(pos??a.length,0,id)
 repaint()
}
function handleInput(e){
 const el=e.target
 if(el.id==='speed'){activeAudio.playbackRate=state.rate=+el.value;save();return}
 if(el.id==='seek'&&!timed()&&Number.isFinite(activeAudio.duration)){activeAudio.currentTime=activeAudio.duration*(+el.value/1000);return}
 if(el.id==='query'){lookFor(el.value);return}
 if(el.id==='category'){listType=el.value;listPage=0;library();return}
 if(el.id==='filter'){filter=el.value;listPage=0;library();return}
 if(my.input(el))return
 if(!session)return
 if(el.id==='answer'){
  session.answer=el.value
  if($('#wc'))$('#wc').textContent='Total Word Count: '+(formatBands[current().type]?writingCount(el.value):words(el.value).length)
  const preview=$('#formatPreview')
  if(!guest&&preview){const html=formatPreview(current().type,el.value);if(preview.innerHTML!==html)preview.innerHTML=html}
 }else if(el.dataset.gap!=null)session.answer[+el.dataset.gap]=el.value
 else if(el.dataset.choice!=null){
  if(el.type==='radio')session.answer=+el.dataset.choice
  else toggle(session.answer,+el.dataset.choice)
  document.querySelectorAll('.options label').forEach(l=>l.classList.toggle('chosen',l.querySelector('input').checked))
 }
 persist()
}
document.addEventListener('input',handleInput)
document.addEventListener('dragstart',e=>{
 const el=e.target.closest('[draggable="true"]')
 if(el&&!el.disabled){drag={...el.dataset};e.dataTransfer.setData('text/plain',el.textContent)}
})
document.addEventListener('dragover',e=>{if(drag&&e.target.closest('[data-zone],[data-gap]'))e.preventDefault()})
document.addEventListener('drop',e=>{
 const el=e.target.closest('[data-zone],[data-gap]')
 if(!drag||!el)return
 e.preventDefault()
 if(drag.card!=null)dropCard(+drag.card,el.dataset.zone==='source'?-1:Number(e.target.closest('[data-pos]')?.dataset.pos??session.answer.length))
 else if(el.dataset.gap!=null){selected=drag.word==null?null:+drag.word;dropWord(+el.dataset.gap,drag.gap==null?null:+drag.gap)}
 else if(drag.gap!=null&&el.dataset.zone==='pool'){session.answer[+drag.gap]='';selected=null;repaint()}
 drag=null
})
document.addEventListener('dragend',()=>drag=null)
function exportFile(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
panel.addEventListener('close',()=>{panel.querySelectorAll('audio').forEach(p=>p.pause());if(testing){testing.stop();testing=null;releaseMic()}})
document.addEventListener('keydown',e=>{
 if(!session||panel.open||e.isComposing)return
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('#submit:not(:disabled)')?.click()}
})
// sendTimed persists the submitting phase only after its local packet
// commits. A reload during that transaction can still recover from answer.
window.addEventListener('beforeunload',()=>{if(session&&session.phase!=='submitting')persist()})

async function action(el){
 const [a,v,w,clipEnd]=el.dataset.act.split(':')
 if(guest&&['marking','pack','packCheck','packLaunch','ref','flashAnswer','saveNow','tell','evaluate','correct','rubric','original','retrySubmission'].includes(a))return signInForMarking()
 if(a==='savedAttempt')return savedAttempt(+v,w)
 if(sharedTimes.has(+v)&&['detail','reviewExample','evaluate','correct','rubric','original','fix','download','gapAudio','fusionAudio','guidedAudio','compareAudio','phone'].includes(a))
  return notify('作答时间相同，请到学习记录核对原作答。')
 if(my.has(a))return my.run(a,v,el)
 switch(a){
 case 'close':panel.close();return
 case 'tell':return tell()
 case 'saveNow':return cloud.run(true)
 case 'go':cleanup();report=null;my.leave();view=v;draw();return
 case 'tab':{const pos=window.scrollY;section=+v;home();window.scrollTo(0,pos);$('#skill-'+v).focus({preventScroll:true});return}
 case 'pack':packPanel();return
 case 'packCheck':checkPack();return
  case 'packLaunch':launch();return
  case 'settings':settings();return
 case 'apply':if(!$('#goal').checkValidity()||!+$('#goal').value)return notify('请输入 1–500 的整数');state.goal=+$('#goal').value;state.rate=+$('#rate').value;save();panel.close();if(view==='home')draw();return
 case 'search':openList('');$('#query').focus();return
 case 'list':section=byType[v].section;openList(v);return
 case 'stars':openList('','stars');return
 case 'guide':location.href='/pte/guide/';return
 case 'titles':titles=!titles;rows();return
 case 'prev':case 'nextpage':listPage+=a==='prev'?-1:1;rows();window.scrollTo(0,0);return
 case 'star':
  toggle(state.star,v);if(!state.star.includes(v))my.unfile(v);save();el.classList.toggle('starred',state.star.includes(v));el.setAttribute('aria-pressed',String(state.star.includes(v)))
  if(view==='list'&&filter==='stars'&&$('#rows'))rows()
  return
 case 'mark':toggle(state.review,v);save();el.textContent=state.review.includes(v)?'取消标记':'标记复习';return
 case 'master':dismissReview(state,reviewIndex,v);save();review();return
 case 'ref':return reference(v)
 case 'vocab':vocab();return
 case 'addword':{const word=$('#newWord').value.trim();if(word&&!state.vocab.includes(word)){state.vocab.unshift(word);save();vocab()}return}
 case 'import':{
  const text=(guest?await ask(v):await solve(v)).transcript
  modal('为 '+v+' 添加本机音频','<p>选择与该题原文一致的音频。仅保存在当前浏览器。</p><input id="file" type="file" accept="audio/*"><p class="reference">'+escape(text||'此题仅有参考资料，无法直接加入作答队列。')+'</p>')
  $('#file').onchange=async e=>{
   const f=e.target.files[0];if(!f)return
   const p=new Audio(urlFor(f))
   p.onerror=()=>notify('无法解码该音频')
   p.onloadedmetadata=async()=>{await store('put','media:'+v,f);state.audio??={};state.audio[v]=true;save();panel.close();rows();notify('已添加本机配音')}
  };return
 }
 case 'exportScores':exportFile(new Blob([scoreCsv(historyList)],{type:'text/csv;charset=utf-8'}),'Reway-PTE-scores-'+day(Date.now())+'.csv');return
 case 'export':exportFile(new Blob([JSON.stringify({attempts:historyList,settings:state},null,2)],{type:'application/json'}),'Reway-PTE-'+day(Date.now())+'.json');return
 case 'gapAudio':
 case 'fusionAudio':
 case 'guidedAudio':
 case 'compareAudio':
 case 'phone':{
  const estimate=historyList.find(x=>x.time===+v)?.estimate
  const p=a==='gapAudio'?{start:+w,end:+clipEnd}:a==='phone'?estimate?.delivery?.words[+w]:a==='fusionAudio'?estimate?.asr?.changes?.[+w]:a==='guidedAudio'?estimate?.asr?.guided?.[+w]:estimate?.asr?.spans?.[+w]
  const player=$('#rec-'+v)
  if(!p)return
  if(a==='phone'&&$('#phoneDetail-'+v)){
   const phones=Array.isArray(p.phones)?p.phones.filter(pair=>Array.isArray(pair)&&typeof pair[0]==='string'&&Number.isFinite(pair[1])):[]
   $('#phoneDetail-'+v).textContent=p.word+'　'+(phones.map(([ph,n])=>soundName(ph)+' '+n.toFixed(1)).join(' · ')||'没有每个音的分数。')
  }
  if(!player)return
  if(!Number.isFinite(p.start)||!Number.isFinite(p.end)||p.end<=p.start)return notify('没有可用的片段时间，请使用上方录音播放器回听。')
  player.ontimeupdate=null
  player.currentTime=Math.max(0,p.start-.16)
  player.ontimeupdate=()=>{if(player.currentTime>=p.end+.18)player.pause()}
  player.onpause=()=>{player.ontimeupdate=null}
  return player.play().catch(()=>notify('请使用上方录音播放器回听'))
 }
 case 'importAudio':{
  const input=$('#spokenFile'),token=epoch
  if(!input||timed())return
  input.value=''
  input.onchange=async()=>{
   const file=input.files[0]
   if(!file||token!==epoch)return
   if(!file.size||file.size>9500000)return notify('请选择小于 9.5 MB 的录音文件')
   const ctx=new AudioContext()
   try{
    const decoded=await ctx.decodeAudioData(await file.arrayBuffer())
    if(token!==epoch||ending||recording?.state==='recording')return
    if(decoded.duration>130)return notify('录音时长不能超过 130 秒')
    const blob=file.slice(0,file.size,file.type)
    await store('put','draft:'+session.run,blob)
    if(token!==epoch||ending)return
    activeAudio?.pause()
    recordPromise=Promise.resolve(blob)
    session.recorded=true;persist()
    showRecording(blob)
    $('#stage').textContent='已导入录音'
    $('#recTime').textContent=fmt(decoded.duration)
   }catch{notify('无法读取或保存录音，请检查文件格式和存储空间')}
   finally{ctx.close()}
  }
  input.click();return
 }
 case 'download':{const blob=await store('get','rec:'+v);if(blob)exportFile(blob,'PTE-'+v+(({'audio/mp4':'.m4a','audio/wav':'.wav','audio/x-wav':'.wav','audio/mpeg':'.mp3','audio/ogg':'.ogg','audio/flac':'.flac'})[blob.type.split(';')[0]]||'.webm'));return}
 case 'quick':{const group=v==='all'?matches().filter(q=>playable(q)):pool(v);return start(distinctQuestions(group.slice().sort((a,b)=>Number(practised.has(practiceId(a.id)))-Number(practised.has(practiceId(b.id))))).slice(0,15).map(q=>q.id))}
 case 'random':return start(distinctQuestions(shuffle(matches().filter(q=>playable(q)))).slice(0,15).map(q=>q.id))
 case 'start':{const group=matches().filter(q=>playable(q));return start(distinctQuestions(group.slice(group.findIndex(q=>q.id===v))).slice(0,15).map(q=>q.id))}
 case 'mini':return start(distinctQuestions(shuffle(matches().filter(q=>intact(q)&&ready(q)&&(!byType[q.type].voice||hasAudio(q))))).slice(0,10).map(q=>q.id),'mini')
 case 'fix':{
  const h=historyList.find(x=>x.time===+v)
  if(!h||h.sourceChanged||!h.type.startsWith('FIB-')||!Array.isArray(h.checks)||!Array.isArray(h.answer))return notify('原作答无法核对，请重新练习。')
  const token=epoch,full=await solve(h.id),stamp=await visibleSource(full,true)
  const resolved=await resolveSubmission(full,{id:h.id,type:h.type,answer:h.answer,sourceStamp:stamp})
  const checks=resolved&&grade(full,resolved.answer).checks
  const matches=await matchesGradeSource(full,h)
  if(token!==epoch)return
  if(!matches||!checks||checks.length!==h.checks.length||checks.some((ok,i)=>ok!==h.checks[i]))return notify('空格或答案有更新，不能沿用之前的作答。请重新练习。')
  if(!session)await start([h.id]);else await question()
  if(!session||session.phase!=='answer'||current().id!==h.id||!$('#widget'))return
  if(session.sourceStamp!==stamp){
   session.locked=[]
   persist()
   return notify('题目已更新，本次仅作练习，不固定旧答案，也不计分。')
  }
  session.locked=checks
  session.answer=checks.map((correct,i)=>correct?resolved.answer[i]:'')
  repaint();notify('已固定上次答对的空格');return
 }
 case 'retry':return start([v])
 case 'retryAll':return start(reviewable().map(q=>q.id))
 case 'repeatRun':return start(reportRows().filter(h=>h.run===report).map(h=>h.id))
 case 'retrySubmission':if(!ending&&session?.phase==='submitting')return sendTimed();return
 case 'resume':{
  if(ending)return
  session=JSON.parse(storage().getItem(runKey()))
  if(!session||session.ids.some(id=>!lookup[id])){storage().removeItem(runKey());session=null;notify('题库已变化，已保留已交记录');return home()}
  if(session.ids.slice(session.i).some(id=>lookup[id].state==='review'||(session.mode!=='free'&&!intact(lookup[id])))){
   session=null
   return notify('剩余题目含待核对或不完整资料。已保留进度，请另开练习。')
  }
  if(timed()&&session.phase==='submitting')return sendTimed()
  if(timed()&&session.phase==='answer'){
   ending=true
   try{
    const pending=await submissions.read(session)
    if(pending)return sendTimed(pending)
   }catch(err){return pendingSubmission(err,false)}
   ending=false
  }
  if(session.phase==='result'){document.body.classList.add('working');return timed()?advance():detail(historyList.find(h=>h.time===session.items.at(-1)))}
  return question(true)
 }
 case 'exit':
  if(ending)return
  if(session.phase==='submitting'){
   if(!confirm('结束练习会放弃本题尚未完成的提交，已提交的记录会保留。'))return
   submissions.clear(session).catch(()=>notify('未能清除本机草稿'))
   return finish()
  }
  if(!confirm(guest?'结束练习？本题作答不会保存。':timed()?'End this session? Submitted answers will be kept.':'结束本组练习？未提交的本题将不保存。'))return
  return finish()
 case 'setup':setup(v);return
 case 'speaker':if(guest){const q=await loadQuestion('RS-021001');if(!q.audio)return notify('测试音频暂不可用');$('#equipment').innerHTML='<audio controls autoplay src="'+escape(q.audio)+'"></audio>';return}$('#equipment').innerHTML='<audio controls autoplay src="'+escape(sample)+'"></audio>';return
 case 'testmic':{
  try{
   const stream=await getMic()
   const rec=testing=new MediaRecorder(stream),chunks=[]
   rec.ondataavailable=e=>chunks.push(e.data)
   rec.onstop=()=>{
    releaseMic();testing=null;el.disabled=false
    if($('#equipment'))$('#equipment').innerHTML='<p>请播放并确认声音清晰。</p><audio controls src="'+urlFor(new Blob(chunks,{type:rec.mimeType}))+'"></audio>'
   }
   el.disabled=true;$('#equipment').textContent='正在录制 4 秒，请说一句话…';rec.start();setTimeout(()=>{if(rec.state==='recording')rec.stop()},4000)
  }catch{notify('无法录音，请检查浏览器权限')}
  return
 }
 case 'begin':{
  if(testing)return notify('请先完成录音测试')
  const silent=$('#silent').checked
  if(v==='custom'){
   if(!$('#quantity').checkValidity()||!+$('#quantity').value)return notify('请输入 1–50 的整数')
   return start(distinctQuestions(shuffle(pool($('#customType').value,true))).slice(0,+$('#quantity').value).map(q=>q.id),'mini',silent)
  }
  const {ids}=paper(v==='short',true)
  if(!ids.length)return notify('暂无完整题目，请先检查题库和配音。')
  return start(['intro',...ids],v,silent)
 }
 case 'zoom':modal('Describe Image',referenceImages(current())+'<p id="zoomtime"></p>');return
 case 'allow':await activeAudio.play();el.remove();return
 case 'listen':if(activeAudio.paused)await activeAudio.play();else activeAudio.pause();return
 case 'reveal':{
  clearInterval(memoryTimer)
  const text=$('#memoryText'),clock=$('#memoryTime')
  const hide=()=>{clearInterval(memoryTimer);text.hidden=true;el.textContent='再次显示';clock.textContent='已遮盖'}
  if(!text.hidden){hide();return}
  let n=Math.min(180,Math.max(4,Math.ceil(words(current().transcript).length/2.8)))
  text.hidden=false;el.textContent='立即遮盖';clock.textContent=n+' 秒'
  memoryTimer=setInterval(()=>{clock.textContent=--n+' 秒';if(n<=0)hide()},1000)
  return
 }
 case 'record':return beginRecording(byType[current().type])
 case 'stop':return stopRec()
 case 'pick':{
  toggle(session.answer,+v)
  const active=session.answer.includes(+v)
  el.classList.toggle('selected',active)
  el.setAttribute('aria-pressed',String(active))
  persist();return
 }
 case 'word':selected=selected===+v?null:+v;repaint();return
 case 'gap':dropWord(+v);return
 case 'card':dropCard(+v,session.answer.includes(+v)?-1:null);return
 case 'up':case 'down':dropCard(session.answer[+v],+v+(a==='up'?-1:1));return
 case 'edit':{
  const x=$('#answer'),s=x.selectionStart,e=x.selectionEnd
  if(v==='Paste'){x.setRangeText(clip,s,e,'end')}
  else if(e>s){clip=x.value.slice(s,e);if(v==='Cut')x.setRangeText('',s,e,'end')}
  x.focus();handleInput({target:x});return
 }
 case 'skip':case 'advance':if(!ending)return advance();return
 case 'restart':return question()
 case 'submit':return submit()
 case 'report':return showReport(+v)
 case 'detail':return detail(historyList.find(h=>h.time===+v))
 case 'reviewExample':{
  const h=historyList.find(row=>row.time===+v)
  if(!h||!countedAttempt(h))return notify('记录已经更新，请重新查看复习建议。')
  return detail(h)
 }
 case 'updateRepeat':return updateRepeat(historyList.find(h=>h.time===+v))
 case 'evaluate':case 'correct':case 'rubric':case 'original':{
  const h=historyList.find(h=>h.time===+v)
  const text=a==='correct'?$('#corrected').value.trim():undefined
  if(a==='correct'&&!text)return notify('请填写校正后的内容')
  if(elsewhere(h))return notify('录音在作答时的那台电脑上，请在那台电脑批改')
  enqueue(h,a==='correct'||a==='original'?{text}:null);return
 }

 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(el)action(el).catch(err=>{console.error(err);notify(err.status?err.message:'操作未完成，请检查设备或本机数据')})
})
// Coming back from starting the pack is enough to connect.
let checked=Date.now()
addEventListener('focus',()=>{if(cloud&&!session&&Date.now()-checked>60000){checked=Date.now();cloud.run(true)}})
addEventListener('online',()=>cloud?.run(true))
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cloud?.waiting())cloud.run(false)})
addEventListener('focus',()=>{if(packState&&packState!=='ready')showPack(true)})
init().catch(err=>{console.error(err);app.innerHTML=empty(''+(own?'未连接本机题库。请使用本机 PTE 启动程序打开。':escape(err.status?err.message:'练习题库暂时无法加载，请刷新重试。')))})

