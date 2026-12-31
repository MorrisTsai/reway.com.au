import {practiceId} from './practice-identity.mjs?v=1'

// The question list does not contain audio transcripts. Only avoid these
// passages within a set. Distinct tasks still have separate scoring and history.
const shared=new Map([
 ['MCSA-L-4028','MCSA-L-6445'],
 ['WFD-131056','RS-021535'],['WFD-131106','RS-021077'],['WFD-131180','RS-021548'],
 ['WFD-131364','RS-021030'],['WFD-131519','RS-021093'],['WFD-131559','RS-021453'],
 ['WFD-131708','RS-021415'],['WFD-131967','RS-021225'],['WFD-131978','RS-021561'],
 ['WFD-1311036','RS-021092'],['WFD-1311043','RS-021536'],['WFD-1311049','RS-021562'],
 ['WFD-1311061','RS-021278'],['WFD-1311062','RS-021508'],['WFD-1311072','RS-021348'],
 ['WFD-1311110','RS-021314'],['WFD-1311121','RS-021357'],['WFD-1311193','RS-021515']
])
export const materialId=id=>shared.get(id)??practiceId(id)

export function distinctQuestions(rows,identity=materialId){
 const seen=new Set()
 return rows.filter(q=>{
  const key=identity(q.id)
  if(seen.has(key))return false
  seen.add(key)
  return true
 })
}

// Fill one slot per type first. Relocate an earlier choice if a later type
// needs its passage and a replacement exists. Emit in the original exam order.
export function assemblePaper(types,available,short=false){
 const groups=types.map(t=>({type:t.code,target:short?1:t.count,
  choices:distinctQuestions(available(t.code)),picked:new Map()}))
 const owner=new Map()
 function add(group,visited){
  if(visited.has(group))return false
  visited.add(group)
  const free=q=>!owner.has(materialId(q.id))
  const item=group.choices.find(free)||group.choices.find(q=>add(owner.get(materialId(q.id)),visited))
  if(!item)return false
  const key=materialId(item.id)
  owner.get(key)?.picked.delete(key)
  owner.set(key,group)
  group.picked.set(key,item.id)
  return true
 }
 const order=groups.slice().sort((a,b)=>a.choices.length-b.choices.length)
 for(let n=0;n<Math.max(...groups.map(g=>g.target));n++){
  for(const g of order)if(n<g.target)add(g,new Set())
 }
 const ids=groups.flatMap(g=>[...g.picked.values()])
 const gaps=groups.filter(g=>g.picked.size<g.target).map(g=>({type:g.type,count:g.picked.size,target:g.target}))
 return {ids,gaps}
}
