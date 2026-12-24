import {backgroundImport} from './background-import.js'
import {backgroundFields} from './background.js'
import {showScan,sheet} from './scan-review.js'
import {scanUnitHints,applyUnitHint,applyCreditHint} from './ocr.js'
export const sections={background:'个人背景',study:'学历与成绩',duties:'个人履历',proof:'英语与职业资格'}
export function intakeState(records,noWork,backgroundReady){
 const active=records.filter(v=>!(noWork&&v.part==='duties'))
 const pending=active.some(v=>v.pending)
 const review=active.some(v=>v.review)
 const usable=active.filter(v=>v.text.trim()&&!v.pending&&!v.review)
 const filled=part=>part==='background'&&backgroundReady!==undefined?backgroundReady:part==='duties'&&noWork||usable.some(v=>v.part===part)
 const missing=['background','study'].filter(k=>!filled(k))
 return {pending,review,usable,missing,filled,ready:!pending&&!review&&!missing.length}
}

export function bindFileDrop(host,receive){
 const files=e=>Array.from(e.dataTransfer?.types||[]).includes('Files')||e.dataTransfer?.files?.length
 let depth=0
 const reset=()=>{depth=0;host.classList.remove('file-over')}
 host.addEventListener('dragenter',e=>{
  if(!files(e))return
  e.preventDefault();depth++;host.classList.add('file-over')
 })
 host.addEventListener('dragover',e=>{
  if(!files(e))return
  e.preventDefault();e.dataTransfer.dropEffect='copy';host.classList.add('file-over')
 })
 host.addEventListener('dragleave',()=>{if(--depth<=0)reset()})
 host.addEventListener('drop',e=>{
  if(!files(e))return
  e.preventDefault();reset();receive([...e.dataTransfer.files])
 })
 return reset
}
export async function sameUpload(a,b){
 if(a===b)return true
 if(a.size!==b.size)return false
 const [x,y]=await Promise.all([a,b].map(async f=>new Uint8Array(await f.arrayBuffer())))
 return x.every((byte,i)=>byte===y[i])
}
export function isTranscript(text){
 return /academic transcript|statement of results|成[績绩][單单]/i.test(text)&&sheet(text).filter(r=>r.values).length>=2
}
export function setupIntake({extract,el,button,changed,loaded}){
 const get=id=>document.getElementById(id)
 const sectionsUI=[...document.querySelectorAll('#readStatus .intake')]
 const notice=get('intakeNotice')
 const entries=new Map(sectionsUI.map(host=>[host,[]]))
 const background=backgroundFields(get('personalFields'),update)
 const state=()=>intakeState(sectionsUI.flatMap(host=>{
  const part=host.dataset.part,text=host.querySelector('.intake-text textarea')?.value||''
  return [...entries.get(host),{part,title:sections[part]+' · 补充说明',text}]
 }),false,background.ready())
 const all=()=>[...entries.values()].flat()
 const study=sectionsUI.find(h=>h.dataset.part==='study')
 const focus=node=>{node.scrollIntoView({block:'center'});node.focus({preventScroll:true})}
 function resolveNext(){
  const item=all().find(v=>v.review)
  if(item)return item.resolve()
  const pending=all().find(v=>v.pending)
  if(pending)return focus(pending.row)
  if(!background.ready())return focus(get('personalFields').querySelector(':invalid')||get('homeCountry'))
  if(!state().filled('study'))return focus(study.querySelector('textarea'))
  focus(notice)
 }
 function refresh(){
  const s=state()
  for(const host of sectionsUI){
   const part=host.dataset.part,ready=s.filled(part)
   host.dataset.ready=ready?'yes':'no'
   host.querySelector('.part-state').textContent=entries.get(host).some(v=>v.review)?'待核对':entries.get(host).some(v=>v.pending)?'读取中':ready?'已填写':['proof','duties'].includes(part)?'选填':'待填写'
  }
  get('intakeCount').textContent='必填 '+(2-s.missing.length)+' / 2'
  for(const id of ['extractPrepare','extractLocal'])get(id).disabled=s.review||s.pending
  notice.replaceChildren()
  notice.tabIndex=-1
  for(const v of all()){
   if(v.review)button(notice,v.title+' · '+(v.scanPending?'核对扫描结果':'核对页边数字')+' →',v.resolve)
   else if(v.pending)el(notice,'div',v.title+' · 正在读取，请稍候')
  }
  if(!background.ready())el(notice,'div',!get('homeCountry').value?'01 请选择现居国家或地区':'01 请检查出生年月或签证到期日')
  if(!s.filled('study')&&!entries.get(study).some(v=>v.review||v.pending))el(notice,'div','02 请填写学历信息或上传成绩单')
  if(s.ready)notice.textContent=loaded()?'资料已就绪，提交后再匹配职业。':'正在加载职业资料，请稍候。'
  const submit=get('suggest')
  submit.disabled=s.ready&&!loaded()
  submit.firstChild.nodeValue=(s.review?'去核对文件':s.pending?'查看读取进度':s.missing.length?'补全必填资料':!loaded()?'加载职业资料中':'提交匹配（智能版）· 3 个代币')+' '
 }
 function update(){changed();refresh()}
 let reading=Promise.resolve()
 function readFile(item,items,...args){
  const next=reading.then(()=>items.includes(item)?extract(...args):'')
  reading=next.catch(()=>{})
  return next
 }
 async function add(host,batch){
  if(!batch.length)return
  const part=host.dataset.part,items=entries.get(host),box=host.querySelector('.part-files')
  const total=[...entries.values()].reduce((n,v)=>n+v.length,0)
  if(total+batch.length>10){notice.textContent='各区合计最多 10 份文件，当前已选 '+total+' 份。请移除文件后重试。';return}
  const feedback=box.querySelector('.upload-feedback')||el(box,'div','','upload-feedback')
  feedback.replaceChildren()
  feedback.setAttribute('role','status')
  const queue=batch.map(file=>{
   const row=el(box,'div'),title=sections[part]+' · '+file.name
   row.tabIndex=-1
   const item={part,title,text:'',pending:true,file,row}
   const earlier=all().filter(v=>v.file.size===file.size&&!v.failed)
   items.push(item)
   const log=el(row,'p',file.name+' · 等待读取')
   const remove=button(row,'移除',()=>{const list=entries.get(item.host);if(!list.includes(item))return;list.splice(list.indexOf(item),1);row.remove();for(const note of document.querySelectorAll('.upload-feedback'))note.replaceChildren();update()})
   item.host=host
   remove.setAttribute('aria-label','移除'+title)
   return {file,item,row,log,earlier,remove}
  })
  update()
  const lang=get('ocrLang').value
  for(const {file,item,row,log,earlier,remove} of queue){
   let items=entries.get(host),part=host.dataset.part
   if(!items.includes(item))continue
   try{
    let duplicate
    for(const prior of earlier){
     if(all().includes(prior)&&!prior.failed&&await sameUpload(prior.file,file)&&all().includes(prior)){duplicate=prior;break}
    }
    if(!items.includes(item))continue
    if(duplicate){
     items.splice(items.indexOf(item),1);row.remove()
     el(feedback,'p',file.name+' 已在「'+sections[duplicate.part]+'」，已保留原有内容和核对进度。')
     button(feedback,'查看原文件位置',()=>focus(duplicate.row))
     update();continue
    }
    let ocr=false
    const hints=[],edgePages=[]
    let pages=[]
    log.textContent=file.name+' · 正在读取'
    const text=await readFile(item,items,file,lang,(msg,values=[])=>{if(part==='study')hints.push(...values);ocr=true;log.textContent=file.name+' · '+msg},page=>edgePages.push(page),(n,s)=>{for(const line of s.split('\n'))pages.push(n)})
    if(!items.includes(item))continue
    if(!text.trim())throw Error('没有可用文字')
    if(part!=='study'&&isTranscript(text)){
     items.splice(items.indexOf(item),1)
     items=entries.get(study);items.push(item)
     part=item.part='study';item.host=study
     item.title=sections.study+' · '+file.name
     remove.setAttribute('aria-label','移除'+item.title)
     study.querySelector('.part-files').append(row)
     el(feedback,'p',file.name+' 识别为成绩单，已移至「学历与成绩」。')
    }
    item.text=text
    log.textContent=file.name+' · 已读取 '+text.length+' 字符'+(ocr?' · 含 OCR，请展开核对':'')
    const d=el(row,'details');el(d,'summary','核对或修正识别文字')
    const area=el(d,'textarea');area.value=text;area.rows=6;area.maxLength=150000;area.setAttribute('aria-label',item.title+' 识别文字')
    let check
    if(edgePages.length){
     item.review=true
     const panel=el(row,'div','','edge-review')
     panel.dataset.edgeReview='true'
     el(panel,'strong','页边的数字可能被截断')
     el(panel,'p','请核对原件中的日期、时数和分数。如有遗漏，在下方修正或换一份完整文件。')
     for(const {page,edges} of edgePages){
      const line=el(panel,'p','第 '+page+' 页 · '+edges.length+' 处')
      for(const {preview} of edges.slice(0,3))el(line,'small',preview)
      if(edges.length>3)el(line,'small','另有 '+(edges.length-3)+' 处，请核对整页。')
     }
     const label=el(panel,'label')
     check=el(label,'input')
     check.type='checkbox'
     label.append('我已核对本文件的页边数字')
     check.onchange=()=>{item.review=!!item.scanPending||!check.checked;update()}
     d.before(panel)
     d.open=true
    }
    let reviewBtn
    if(ocr){
     item.scanPending=true;item.review=true
     const open=()=>showScan({file,text:area.value,part,pages,el,button,save:(value,map)=>{
      if(!items.includes(item))return
      pages=map;area.value=value;item.text=value
      item.scanPending=false;item.review=!!check&&!check.checked
      log.textContent=file.name+' · 已核对扫描结果'
      reviewBtn.textContent='重新核对扫描结果'
      for(const {block} of corrections)block.remove()
      update()
      queueMicrotask(offerNext)
     }})
     reviewBtn=button(row,'核对扫描结果',open)
     reviewBtn.type='button'
     item.offer=()=>{item.offer=null;open()}
    }
    item.resolve=()=>{item.offer=null;return item.scanPending?reviewBtn.click():focus(check)}
    if(ocr&&part==='study')hints.push(...scanUnitHints(text))
    const apply=(source,hint)=>hint.kind==='unit'?applyUnitHint(source,hint):applyCreditHint(source,hint)
    const corrections=[]
    area.oninput=()=>{
     if(check){check.checked=false;item.review=true}
     if(ocr){item.scanPending=true;item.review=true;reviewBtn.textContent='重新确认扫描结果';log.textContent=file.name+' · 已修改，请重新确认'}
     item.text=area.value
     const current=corrections.some(c=>c.hint.kind==='unit')?scanUnitHints(area.value):[]
     for(const {hint,block} of corrections){
      if(hint.kind==='unit'){
       if(!current.some(h=>h.line===hint.line&&h.qualification===hint.qualification&&h.value===hint.value))block.remove()
      }else if(!area.value.split('\n').some(v=>v.trim()===hint.line)||hint.value&&applyCreditHint(area.value,hint)===area.value)block.remove()
     }
     update()
    }
    for(const hint of hints){
     const block=el(row,'div')
     corrections.push({hint,block})
     if(hint.kind!=='unit'&&(!hint.value||applyCreditHint(text,hint)===text)){
      el(block,'p',hint.id+' 未读到学分，请展开识别文字，按原件补充。','warn')
      continue
     }
     const isUnit=hint.kind==='unit'
     el(block,'p',isUnit?hint.qualification+' · 扫描结果为 '+hint.id+'，课程表中有相近的单元 '+hint.value+'。请对照原件，确认前保留原文。':hint.id+' 首次未读到学分。英文复读为 '+hint.value+' 学分，确认前不会填入。','warn')
     button(block,isUnit?'已核对原件，改为 '+hint.value:'已核对原件，填入 '+hint.id+' 的 '+hint.value+' 学分',()=>{
      if(!items.includes(item))return
      const revised=apply(area.value,hint)
      if(revised===area.value)return
      area.value=revised
      area.dispatchEvent(new Event('input',{bubbles:true}))
     })
    }
   }catch(e){item.failed=true;log.textContent=file.name+' · 未纳入：'+e.message;log.className='warn'}
   if(items.includes(item)){item.pending=false;update()}
  }
  offerNext()
 }
 function offerNext(){
  if(document.querySelector('dialog[open]'))return
  const all=[...entries.values()].flat()
  if(all.some(i=>i.pending))return
  all.find(i=>i.offer)?.offer()
 }
 const clearDrop=[]
 const personal=get('personalFields')
 const importer=backgroundImport(personal,()=>get('homeCountry').dispatchEvent(new Event('input',{bubbles:true})))
 for(const host of sectionsUI){
  if(host.dataset.part==='background'){
   host.dataset.dropLabel='松开即可导入一份个人背景文件'
   clearDrop.push(bindFileDrop(host,importer.receive))
   continue
  }
  const input=host.querySelector('input[type=file]')
  host.dataset.dropLabel='松开即可加入「'+sections[host.dataset.part]+'」'
  input.onchange=()=>{const batch=[...input.files];input.value='';add(host,batch)}
  clearDrop.push(bindFileDrop(host,batch=>add(host,batch)))
  const text=host.querySelector('.intake-text textarea')
  if(text)text.oninput=update
 }

 const resetDrops=()=>clearDrop.forEach(reset=>reset())
 for(const type of ['drop','dragend','blur'])window.addEventListener(type,resetDrops)
 function clear(){
  resetDrops()
  for(const host of sectionsUI){
   entries.get(host).length=0
   if(host.dataset.part==='background'){importer.reset();background.clear();continue}
   host.querySelector('.part-files').replaceChildren()
   for(const input of host.querySelectorAll('textarea,input[type=file]'))input.value=''
  }

  update()
 }
 refresh()
 return {state,refresh,clear,resolveNext,background:background.read}
}
