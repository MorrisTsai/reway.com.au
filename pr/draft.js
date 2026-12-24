import {pack} from './semantic.js'
import {checkedSelection,fieldLabels,reviewPlan,combineEvidence,localDraft,planTransfer} from './intake-transfer.js'
import {boardLine} from './board-registration.js'
import {osteoLine} from './osteopathy.js'
import {chiroLine} from './chiro.js'
import {surveyLine} from './survey.js'
import {aopaLine} from './aopa.js'
import {speechLine} from './speech.js'
import {dietLine} from './dietetics.js'
import {jobDates} from './job-ready.js'
import {indexFor,readIndex} from './engineering.js'
import {outlines} from './outlines.js'
import {setEvidence} from './report-audit.js'
import {mask,maskFiles} from './mask.js'
import {reviewFlags} from './record-check.js'
// This panel works entirely in the browser and sends nothing.
export function setupDraft(getText,getParts=()=>[],onChange=()=>{},getBackground=()=>({})){
 const $=id=>document.getElementById(id)
 const preview=$('extractText'),notice=$('extractNotice'),draft=$('extractDraft')
 const labels={study:'学历与课程',duties:'工作记录',english:'英语成绩',visa:'签证与背景',other:'职业注册与证明'}
 const written=new Map(),edited=new Set()
 let reviewed=false,selectionNotes=[]
 const form=$('profile')
 form.addEventListener('input',e=>{
  if(!e.isTrusted||!Object.hasOwn(fieldLabels,e.target.name))return
  if(written.has(e.target)){written.delete(e.target);edited.add(e.target.name)}
  onChange()
 })
 form.addEventListener('reset',()=>{written.clear();edited.clear();onChange()})
 const splitFiles=()=>{
  const categories=[],parts=getParts(),normal=[],local=[],indexes=[],ready=[]
  for(const [i,masked] of maskFiles(getText(),$('maskTerms').value).entries()){
   const refs=readIndex(masked)
   if(jobDates([masked]).hits.length)ready.push(masked)
   else if(refs.values.length||refs.unread.length)indexes.push(masked)
   else if(outlines(masked).length)local.push(masked)
   else{normal.push(masked);categories.push(parts[i])}
  }
  return {normal,local,indexes,ready,categories}
 }
 function changed(){
  selectionNotes=[]
  setEvidence()
  draft.replaceChildren()
  notice.textContent=''
 }
 function clearWritten(all=false){for(const [input,v] of written){if(!all&&['outlines','gate_Engineers_matrix','gate_TRA_psaDate','gate_TRA_jreDate','gate_TRA_jrpStart','gate_TRA_milestone'].includes(input.name))continue;written.delete(input);if(input.value===v){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}))}}}
 function reset(){reviewed=false;onChange();for(const node of document.querySelectorAll('[data-ea-index] + p,[data-jrp-read] + p'))node.textContent='';$('outlineNotice').textContent='';clearWritten(true);preview.value='';changed()}
 $('profile').addEventListener('click',e=>{
  if(e.target.dataset.jrpRead){
   const form=$('profile'),note=e.target.nextElementSibling
   const files=getText().map(f=>mask(f,$('maskTerms').value))
   const {values,hits,unresolved}=jobDates(files)
   const names={psaDate:'PSA 结果日',jreDate:'JRE 申请日',jrpStart:'项目起算日',milestone:'JRFA 满十二个月日期'}
   const messages=[]
   for(const key of Object.keys(names)){
    const field=form.elements['gate_TRA_'+key]
    if(!field||field.disabled)continue
    if(unresolved.includes(key)){
     if(written.has(field)&&field.value===written.get(field)){field.value='';written.delete(field);field.dispatchEvent(new Event('input',{bubbles:true}))}
     messages.push(names[key]+'存在歧义、冲突或非有效结果，请核对原件')
     continue
    }
    if(!values[key])continue
    if(field.value&&field.value!==values[key]){messages.push(names[key]+'已保留原填日期，与文件不一致');continue}
    if(!field.value){field.value=values[key];written.set(field,field.value);field.dispatchEvent(new Event('input',{bubbles:true}))}
    const row=hits.find(r=>r.key===key)
    messages.push(names[key]+' '+values[key]+'（文件 '+row.file+' 第 '+row.line+' 行）')
   }
   note.textContent=messages.length?messages.join('。')+'。请核对原件，日期不代表已获审批。':'未发现明确的 PSA Outcome Date、JRE Application Date、JRP Start Date 或 JRFA 12-month Milestone Date。请核实后手动填写。'
   form.dispatchEvent(new Event('input',{bubbles:true}))
   return
  }
  const mode=e.target.dataset.eaIndex
  if(!mode)return
  const form=$('profile'),input=form.elements.gate_Engineers_matrix
  const note=e.target.nextElementSibling
  if(!input||input.disabled)return
  if(input.value.trim()&&written.get(input)!==input.value){note.textContent='已保留手动填写的索引。';return}
  const {value,message}=indexFor(splitFiles().indexes,mode==='em'?'em':form.elements.gate_Engineers_category?.value)
  note.textContent=message
  if(!value)return
  input.value=value;written.set(input,value)
  input.dispatchEvent(new Event('input',{bubbles:true}))
 })
 $('maskTerms').oninput=reset
 preview.oninput=()=>{reviewed=true;onChange();clearWritten();changed()}
 $('attachOutlines').onclick=()=>{
  const {local}=splitFiles(),input=$('profile').elements.outlines
  const data=local.join('\n===\n')
  const note=$('outlineNotice')
  if(!data){note.textContent='未找到带有明确代码的大纲。可在个人条件的补充资料中逐科填写 Unit code: ABC123 及课程内容。';return}
  if(input.value&&input.value!==written.get(input)){note.textContent='已保留手动填写的大纲，请在补充资料中核对。';return}
  if(data.length>input.maxLength){note.textContent='大纲超过本机栏位上限，请分批核对。';return}
  input.value=data;written.set(input,data)
  input.dispatchEvent(new Event('input',{bubbles:true}))
  note.textContent='已带入 '+local.length+' 份大纲文件。请在个人条件核实课程版本，系统不据此增添成绩或学分。'
 }
 $('extractPrepare').onclick=()=>{
  reviewed=true;onChange()
  clearWritten();changed()
  const {normal,local,indexes,ready}=splitFiles()
  const text=normal.join('\n').trim()
  if(local.length)$('outlineNotice').textContent='识别出 '+local.length+' 份含大纲的文件，整份留在本机，不在下方预览中。请使用本机大纲按钮。如果同一文件还包含成绩或工作，请在补充资料中核对。'
  if(indexes.length)$('outlineNotice').textContent=(local.length?$('outlineNotice').textContent:'')+' 含 CDR 编号的 '+indexes.length+' 份文件留在本机。请在工程评估的索引栏带入，混合文件请另外核对成绩和工作。'
  if(ready.length)$('outlineNotice').textContent=(local.length||indexes.length?$('outlineNotice').textContent:'')+' 含 JRP 日期标签的 '+ready.length+' 份文件仅在本机读取，去 JRP 条件核对日期。同份文件如含履历请单独核对。'
  preview.value=text.slice(0,15000)
  notice.textContent=!text?'请先上传文件或补充经历。':text.length>15000?'仅取前 15,000 字，请删减并核对。':notice.textContent
 }
 const review=()=>{
  const {normal,categories}=splitFiles()
  const none=!categories.includes('duties')
  const {source,local,values,edited:changedPreview}=reviewPlan(preview.value,normal,categories,none)
  setEvidence(preview.value,values)
  const p=document.createElement('p')
  draft.append(p)
  p.textContent='本机识别了 '+local+' 份成绩单、履历或职业证明。请核实分段，未识别的文件需另行补充。'
  if(changedPreview&&values.some(v=>v.key==='manual')){
   const warning=document.createElement('p')
   warning.className='warn'
   warning.textContent='部分修改后的文字无法对应原文件，请逐条选择归属。每条未关联的文字单独处理。如需保留同一份成绩单或履历的上下文，请在上传区修正原文。'
   draft.append(warning)
  }
  const selected=[]
  for(const msg of reviewFlags(preview.value,values)){
   const p=document.createElement('p');p.className='warn';p.textContent=msg;draft.append(p)
  }
  const title=(key,v)=>key==='other'&&boardLine(v)?'注册与学历资料':key==='other'&&osteoLine(v)?'AOAC 考核记录':key==='other'&&chiroLine(v)?'CCEA 考核记录':key==='other'&&surveyLine(v)?'测量进修记录':key==='other'&&aopaLine(v)?'AOPA 证据索引':key==='other'&&speechLine(v)?'言语病理案例索引':key==='other'&&dietLine(v)?'营养实习':labels[key]
  for(const key of Object.keys(labels)){
   const group=values.filter(o=>o.key===key&&preview.value.includes(o.text))
   if(group.length<2)continue
   const btn=document.createElement('button')
   btn.type='button';btn.className='quiet';btn.textContent='全选 / 取消 · '+(key==='other'&&group.some(o=>boardLine(o.text))?'注册与学历资料':key==='other'&&group.some(o=>osteoLine(o.text))?'职业注册与 AOAC 考核记录':key==='other'&&group.some(o=>chiroLine(o.text))?'职业注册与 CCEA 考核记录':key==='other'&&group.some(o=>surveyLine(o.text))?'职业注册与测量进修记录':key==='other'&&group.some(o=>aopaLine(o.text))?'职业注册与 AOPA 证据索引':key==='other'&&group.some(o=>speechLine(o.text))?'职业注册与案例索引':key==='other'&&group.some(o=>dietLine(o.text))?'职业注册与营养实习':labels[key])
   btn.onclick=()=>{const items=selected.filter(([k])=>k===key);const value=items.some(([, ,c])=>!c.checked);for(const [, ,c] of items)c.checked=value}
   draft.append(btn)
  }
  for(const {key,line:id,text:v} of values){
   if(key!=='manual'&&!Object.hasOwn(labels,key)||!Number.isInteger(id))continue
   const label=(key==='manual'?'待指定':'本地 · '+title(key,v))+' · 第 '+id+' 段'
   if(!v||typeof v!=='string'||!preview.value.includes(v))continue
   const line=document.createElement('label'),check=document.createElement('input')
   check.type='checkbox'
   line.append(check,' '+label+' · '+v)
   draft.append(line)
   const item=[key,v,check,id]
   selected.push(item)
   if(key==='manual'||['background','proof'].includes(categories[source[id-1]])){
    const edit=document.createElement('select')
    edit.setAttribute('aria-label','第 '+id+' 段填入位置')
    if(key==='manual')edit.add(new Option('请选择填入位置','manual'))
    for(const [k,name] of Object.entries(labels))if(k!=='duties'||!none)edit.add(new Option(name,k))
    edit.value=key
    edit.onchange=()=>{item[0]=edit.value;check.checked=edit.value!=='manual'}
    draft.append(edit)
   }
  }
  if(!selected.length){notice.textContent='没有可核实的原文摘录，请手动填写。';return}
  notice.textContent='请逐条核实，特别留意不同文件中的重复时段与冲突记录。勾选后只填入个人条件的空白补充栏，不会自动算分或提交匹配。'
  const use=document.createElement('button')
  use.type='button';use.textContent='确认并填入已选摘录'
  draft.append(use)
  use.onclick=()=>{
   let n=0
   onChange()
   const accepted=selected.filter(([,,c])=>c.checked).map(([key,text,,line])=>({key,text,line}))
   if(accepted.some(v=>v.key==='manual')){notice.textContent='请先为已勾选的文字指定填入位置。';return}
   clearWritten()
   const safe=checkedSelection(preview.value,source,accepted)
   selectionNotes=safe.notes
   setEvidence(preview.value,safe.values)
   const chosen=combineEvidence(safe.values,source)
   for(const key of Object.keys(labels)){
    const v=chosen[key]
    if(!v)continue
    const input=$('profile').elements[key]
    if(edited.has(key)||input.value.trim()||v.length>input.maxLength)continue
    input.value=v;written.set(input,v)
    input.dispatchEvent(new Event('input',{bubbles:true}))
    n++
   }
   notice.textContent=['已填入 '+n+' 个空白补充栏。',...safe.notes,'已有内容或超长摘录不会写入，请在个人条件中核对。'].join(' ')
  }
 }
 $('extractLocal').onclick=()=>{
  const {normal}=splitFiles()
  $('extractPrepare').click()
  if(!preview.value)return
  if(normal.join('\n').trim().length>15000){notice.textContent='资料超出 15,000 字，请分批整理。';return}
  review()
 }
 function transfer(approved){
  if(approved){
   clearWritten()
   reviewed=false
  }
  const background=getBackground()
  const profileNotes=[]
  for(const [key,value] of Object.entries(background)){
   const input=form.elements[key]
   if(!input||!value)continue
   if(input.value&&input.value!==value||edited.has(key)){
    if(input.value!==value)profileNotes.push('个人条件已有填写，保留原值，请核对'+({age:'年龄',visa:'签证及所在地',partner:'伴侣情况',regional:'偏远地区意向'}[key]||key)+'。')
    continue
   }
   if(!input.value){
    input.value=value
    written.set(input,input.value)
    input.dispatchEvent(new Event('input',{bubbles:true}))
   }
  }
  if(reviewed)return [...profileNotes,...selectionNotes,'保留预览及摘录选择。仅已确认填入或手动填写的资料进入个人条件。']
  const local=localDraft(splitFiles(),false)
  const read=prop=>Object.fromEntries(Object.keys(fieldLabels).map(k=>[k,form.elements[k][prop]]))
  if(approved)local.fields={...approved,...(local.fields.outlines?{outlines:local.fields.outlines}:{})}
  if(background.visa)delete local.fields.visa
  const plan=planTransfer(local.fields,read('value'),read('maxLength'),[...edited])
  const keys=Object.keys(plan.write)
  for(const key of keys){
   const input=form.elements[key]
   input.value=plan.write[key]
   written.set(input,input.value)
  }
  if(keys.length)form.elements[keys[0]].dispatchEvent(new Event('input',{bubbles:true}))
  if(approved)setEvidence()
  else setEvidence(local.text,local.records)
  const added=Object.keys(local.fields).filter(k=>form.elements[k].value===local.fields[k])
  const summary=added.length?'本机已带入'+added.map(k=>fieldLabels[k]).join('、')+'。请在个人条件中核对原文。':'未自动带入资料，请检查个人条件。'
  return [summary,...profileNotes,...plan.notes,...(approved?[]:local.notes)]
 }
 reset()
 function prepareAI(){
  const {normal,categories,local}=splitFiles()
  return {text:pack(normal,categories),outlines:local.join('\n===\n')}
 }
 return {reset,transfer,prepareAI,reviewed:()=>reviewed}
}
