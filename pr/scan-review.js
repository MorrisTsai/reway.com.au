import {tableHeading,tableRow,numericGrade} from './transcript-table.js'
const titles={code:'科号（选填）',title:'科目',credit:'学分',mark:'分数',grade:'等级',gpa:'GPA'}
const fields=Object.keys(titles)
export function sheet(text,pages=[]){
 let heading,page=1
 return text.split('\n').map((raw,i)=>{
  if(pages[i])page=pages[i]
  const line=raw.trim()
  const next=tableHeading(line)
  if(next)heading=next
  const values=next?null:tableRow(line,heading)
  if(values)return {page,i,raw,order:heading.order,values}
  return {i,page,raw}
 })
}
export function serialise(items){
 return items.map(r=>r.values&&r.changed?[r.values.code,r.values.title,...r.order.map(k=>r.values[k])].join(' ').trim():r.raw).join('\n')
}
export function warnings(items){
 const list=items.filter(r=>r.values)
 const credits=list.map(r=>+r.values.credit).filter(n=>n>0).sort((a,b)=>a-b)
 const median=credits[Math.floor(credits.length/2)]
 const flagged=new Set()
 for(const {values:v,i} of list){
  if(!v.title.trim()||!(+v.credit>0)||+v.credit>median*3||v.grade!=null&&!numericGrade(v.grade)&&!/^(?:HD|DN|D|CR|C|P|F|N|A|B|S|W|PASS|FAIL|H[123][AB]?)[+-]?$/i.test(v.grade)||v.gpa!=null&&!numericGrade(v.gpa)||v.mark!=null&&!numericGrade(v.mark))flagged.add(i)
 }
 const total=credits.reduce((n,x)=>n+x,0)
 const expected=[...serialise(items).matchAll(/(?:cumulative credits? earned|total credits earned|总学分|總學分)\s*[:：]?\s*(\d+(?:\.\d+)?)/ig)].at(-1)?.[1]
 return {flagged,total,expected,count:list.length}
}
export function showScan({file,text,part,pages,save,el,button}){
 const modal=el(document.body,'dialog','','scan-modal')
 const btn=(p,t,fn,style='quiet')=>{const b=button(p,t,fn,style);b.type='button';return b}
 const head=el(modal,'div','','scan-bar')
 const title=el(head,'h2','确认扫描结果')
 title.id='scan-heading';modal.setAttribute('aria-labelledby',title.id)
 btn(head,'稍后核对',()=>modal.close())
 const layout=el(modal,'div','','scan-layout'),left=el(layout,'div','','scan-left')
 const tools=el(left,'div','','scan-tools')
 const select=el(tools,'select');select.setAttribute('aria-label','原件页码')
 const view=el(left,'div','','scan-image')
 const image=el(view,'img');image.alt='本机原件预览'
 let scale=100,doc,objectURL,renderId=0
 function resize(n){scale=Math.min(300,Math.max(70,scale+n));image.style.width=scale+'%'}
 btn(tools,'放大',()=>resize(30));btn(tools,'缩小',()=>resize(-30))
 const pdf=/\.pdf$/i.test(file.name)
 const items=sheet(text,pages)
 if(part!=='study')for(const item of items)delete item.values
 for(let i=1;i<=(pages.at(-1)||1);i++)select.add(new Option('第 '+i+' 页',i))
 async function showPage(n){
  const id=++renderId
  select.value=String(n)
  if(!pdf){if(!objectURL)image.src=objectURL=URL.createObjectURL(file);return}
  try{
   if(!doc){
    const lib=await import('./vendor/pdf.js')
    doc=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise
   }
   const page=await (await doc).getPage(n)
   const canvas=document.createElement('canvas')
   const size=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(3,2200/Math.max(size.width,size.height))})
   canvas.width=viewport.width;canvas.height=viewport.height
   await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
   if(id===renderId){image.src=canvas.toDataURL('image/jpeg',.9);view.scrollTop=0}
   page.cleanup()
  }catch{image.alt='请在本机打开原文件核对第 '+n+' 页'}
 }
 select.onchange=()=>showPage(+select.value)
 const right=el(layout,'div','','scan-right')
 const summary=el(right,'p','','scan-stat')
 el(right,'small','橙色行请优先检查。点击单元格修改，选中行时左侧显示对应原件。文件只在本机处理。')
 const table=el(right,'table'),headrow=el(el(table,'thead'),'tr')
 const body=el(table,'tbody'),rows=new Map()
 const foot=el(modal,'div','','scan-bar')
 const confirmLabel=el(foot,'label'),check=el(confirmLabel,'input')
 check.type='checkbox';confirmLabel.append(' 我已对照原件核对整份文件')
 const submit=btn(foot,'确认并使用这份资料',()=>{
  if(!check.checked)return
  const revised=serialise(items)
  if(!revised.trim())return
  save(revised,items.flatMap(r=>r.raw.split('\n').map(()=>r.page)));modal.close()
 },'')
 submit.disabled=true
 check.onchange=()=>{submit.disabled=!check.checked}
 const structured=items.some(r=>r.values)
 const visible=fields.filter(k=>items.some(r=>k==='code'?r.values?.code:r.values?.[k]!==undefined))
 table.classList.toggle('no-code',!visible.includes('code'))
 for(const s of structured?['页',...visible.map(k=>titles[k])]:['页','识别文字'])el(headrow,'th',s)
 const extra=structured?el(right,'details'):null
 if(extra)el(extra,'summary','其余原文及未识别行 · 可逐行修正')
 const remainder=extra?el(el(extra,'table'),'tbody'):body
 function refresh(){
  const {count,total,expected,flagged}=warnings(items)
  summary.textContent=structured?count+' 门课 · '+Number(total.toFixed(3))+' 学分'+(expected?' / 原件标示 '+expected:'')+' · '+flagged.size+' 行待核对':file.name+' · 请逐行核对'
  summary.classList.toggle('warn',!!expected&&Math.abs(total-Number(expected))>.001)
  for(const [i,row] of rows)row.classList.toggle('scan-flag',flagged.has(i))
  check.checked=false;submit.disabled=true
 }
 for(const r of items){
  if(!r.raw.trim())continue
  const tr=el(r.values?body:remainder,'tr')
  rows.set(r.i,tr)
  el(tr,'td',String(r.page))
  const keys=r.values?visible:['raw']
  for(const key of keys){
   const td=el(tr,'td'),obj=r.values||r
   if(obj[key]===undefined){td.textContent='—';continue}
   const field=el(td,key==='raw'?'textarea':'input')
   field.value=obj[key];field.setAttribute('aria-label','第 '+r.page+' 页 第 '+(r.i+1)+' 行 '+(titles[key]||'原文'))
   field.onfocus=()=>{if(+select.value!==r.page)showPage(r.page)}
   field.oninput=()=>{obj[key]=field.value;r.changed=true;refresh()}
  }
 }
 refresh()
 modal.onclose=()=>{renderId++;if(objectURL)URL.revokeObjectURL(objectURL);doc?.then(d=>d.destroy()).catch(()=>{});modal.remove()}
 modal.showModal();showPage(1)
}
