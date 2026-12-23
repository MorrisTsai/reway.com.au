import {splitCQV,cqvRowFields} from './vet-region.js'
import {materialCheck,materialField} from './materials.js'

export function mountCQV(host,fields,make){
 const panel=make(host,'div')
 panel.dataset.cqv=''
 panel.hidden=true
 make(panel,'p','请逐份填写中国大陆学历，包括本次验证所需的前置学历。只填年月，不输入姓名、学校或证件号。编号仅用于本页关联。')
 const body=make(panel,'div')
 const add=make(panel,'button','＋ 添加大陆学历','quiet')
 add.type='button'
 let next=1
 const cards=new Map()
 const refresh=()=>panel.dispatchEvent(new Event('input',{bubbles:true}))
 const clear=input=>{
  input.value=''
  input.syncMaterial?.()
 }
 function resetLinks(id){
  for(const c of cards.values()){
   const source=c.links.get(id)
   if(source?.checked){
    source.checked=false
    clear(c.inputs.Previous)
    clear(c.inputs.Outcome)
   }
   for(const key of ['BA','MA']){
    const ref=c.inputs[key]
    if(ref.value!==id)continue
    clear(ref)
    for(const name of ['Bachelor','Doctor','Outcome'])clear(c.inputs[name])
   }
  }
 }
 function relink(){
  for(const [id,c] of cards)for(const name of ['BA','MA']){
   const s=c.inputs[name],value=s.value
   s.replaceChildren(new Option('请选择前置学历',''))
   for(const n of cards.keys())if(n!==id)s.add(new Option('学历 #'+n,n))
   s.value=cards.has(value)?value:''
  }
  for(const [id,c] of cards){
   c.remove.disabled=cards.size<=2
   for(const [n,s] of c.links)if(!cards.has(n)){
    s.parentElement.remove()
    c.links.delete(n)
   }
   for(const n of cards.keys())if(n!==id&&!c.links.has(n)){
    const label=make(c.source,'label','学分来自学历 #'+n)
    const s=make(label,'input')
    s.name='cqv'+id+'_'+'from'+n
    s.type='checkbox'
    s.value='yes'
    s.oninput=()=>{clear(c.inputs.Previous);clear(c.inputs.Outcome)}
    c.links.set(n,s)
   }
  }
 }
 function append(){
  const id=String(next++),k='cqv'+id+'_'
  const box=make(body,'fieldset')
  box.dataset.cqvId=id
  make(box,'legend','大陆学历 #'+id)
  const inputs={}
  const month=make(make(box,'label','学历颁发年月'),'input')
  month.name=k+'Month'
  month.type='month'
  month.placeholder='YYYY-MM'
  const rows=cqvRowFields(fields,id,[...cards.keys(),id])
  for(const row of rows){
   const name=row.key.slice(k.length)
   const label=make(box,materialField(row)?'div':'label',row.label)
   label.dataset.key=row.key
   label.applies=row.when
   const s=inputs[name]=make(label,'select')
   s.name=row.key
   s.add(new Option('待确认',''))
   for(const [val,title] of Object.entries(row.values||{yes:'已核实',no:'缺件'}))s.add(new Option(title,val))
   if(materialField(row)){
    materialCheck(label,s,row.label)
    s.programEvidence=true
   }
  }
  function revoke(){
   for(const input of Object.values(inputs))if(input.syncMaterial)clear(input)
   resetLinks(id)
  }
  month.addEventListener('input',()=>{
   revoke()
   for(const s of Object.values(inputs))clear(s)
  })
  inputs.Type.addEventListener('input',()=>{
   revoke()
   clear(inputs.BA)
   clear(inputs.MA)
  })
  inputs.Status.addEventListener('input',revoke)
  for(const key of ['BA','MA','Transfer'])inputs[key].addEventListener('input',()=>{
   for(const name of key==='Transfer'?['Previous','Outcome']:['Bachelor','Doctor','Outcome'])clear(inputs[name])
  })
  const source=make(box,'div')
  make(source,'p','请选择全部转学分来源。若缺少对应学历，请先添加。')
  const remove=make(box,'button','移除学历 #'+id,'quiet')
  remove.type='button'
  cards.set(id,{inputs,remove,links:new Map(),source})
  remove.onclick=()=>{
   if(cards.size<=2)return
   resetLinks(id)
   cards.delete(id)
   box.remove()
   relink()
   refresh()
  }
  relink()
 }
 add.onclick=()=>{append();refresh()}
 panel.updateCQV=p=>{
  panel.hidden=!splitCQV(p)
  if(panel.hidden){
   if(cards.size){body.replaceChildren();cards.clear();next=1}
  }else if(!cards.size){append();append()}
  for(const c of cards.values()){
   c.source.hidden=c.inputs.Transfer.value!=='yes'
   if(c.source.hidden)for(const s of c.links.values())s.checked=false
  }
 }
}

