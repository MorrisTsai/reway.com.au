import {buildPlans,notes} from './trade-plans.js'
// Each constraint consumes distinct electives. A single unit can have several
// allowable groups but may fill only one slot per specialisation.
const plan=(total,external,...paths)=>({total,external,paths:paths.length?paths:[['通用选修']]})
const one=(total,external,...groups)=>plan(total,external,['选修',...groups])
const plumbing=[['A',8],['B',4],['C',3]]
const roof=['D',4], mechanical=[['E',7],['F',8]]
export const selection={
 ...buildPlans(plan,one),
 MEM30919:plan(13,4),
 CPC20720:plan(5,1),
 CPC30216:plan(9,3),
 CPC30326:one(7,2,['A',5]),
 CPC30620:plan(3,1),
 CPC30820:plan(3,1),
 CPC31020:plan(5,1),
 CPC31220:plan(7,2),
 CPC31320:plan(3,1),
 CPC31920:one(11,6,['A',5]),
 CPC32320:plan(9,2,['古迹修复',['A',8]],['现代建筑',['B',7]],['纪念碑',['C',5]],['台面',['D',4]]),
 CPC32420:{...plan(null,4,['普通管道',...plumbing],['管道与屋面',...plumbing,roof],['管道与机械',...plumbing,...mechanical],['管道、屋面及机械',...plumbing,roof,...mechanical]),replacement:true},
 CPC32620:plan(3,1),
 CPC32720:plan(5,2),
 CPC33020:plan(8,2),
 SIT30821:one(5,0,['AB',3]),
 SIT40521:one(6,3,['A',3]),
 SIT30921:one(10,0,['AB',6]),
 SIT31021:one(6,0,['AB',4]),
 SIT31121:one(7,0,['A',4],['AB',2]),
 SIT40721:one(6,3,['AB',3]),
 SIT40821:one(7,2,['A',3],['ABC',2]),
 // Bread Baking allows at most one B and two C. Extra A may replace either.
 FBP30421:one(5,0,['A',2],['AB',1],['AC',2]),
 FBP30521:one(4,0,['A',2],['AC',1],['ABC',1]),
 SHB30221:one(7,3,['A',1],['B',3]),
 SHB30416:plan(7,0,['综合美发',['A',3],['C',4]],['男士美发',['B',3],['C',4]]),
 AUR30320:plan(11,6),
 AUR30620:plan(16,6),
 AUR30720:plan(21,6),
 AUR30820:plan(13,6),
 AUR31120:one(14,6,['AB',1]),
 AUR31220:plan(27,6,['移动机械',['A',13]],['叉车',['B',9]],['高空作业平台',['C',11]]),
 AUR32126:plan(14,5,['车身维修',['A',8]],['车身修复',['B',8]],['重型车身及底盘维修',['C',8]]),
 AUR32320:plan(18,5),
 AUR32420:plan(12,5),
 AUM30226:plan(17,5)
}
function assign(electives,[title,...required],total,external,replacement,priority){
 const groups=required.map(([keys,count,code,free])=>({keys,count,code,free,units:[]}))
 const fixed=required.reduce((n,[,count])=>n+count,0)
 total??=fixed
 const rest=total-fixed
 if(rest>0)groups.push({keys:'*',free:true,count:rest,units:[]})
 const slots=groups.flatMap((g,i)=>Array(g.count).fill(i))
 const candidates=slots.map(i=>electives.filter(v=>groups[i].keys==='*'||(!groups[i].code||groups[i].code.split('|').includes(v.id))&&[...groups[i].keys].some(k=>Object.hasOwn(v.groups,k))).map(v=>v.id).sort(priority))
 // Reassign earlier flexible choices whenever that frees a slot for this unit.
 const owner=new Map()
 function fill(slot,visited){
  for(const id of candidates[slot]){
   if(visited.has(id))continue
   visited.add(id)
   if(!owner.has(id)||fill(owner.get(id),visited)){
    owner.set(id,slot)
    return true
   }
  }
  return false
 }
 for(let i=0;i<slots.length;i++)fill(i,new Set())
 for(const [id,slot] of owner)groups[slots[slot]].units.push(id)
 for(const g of groups){
  g.units.sort()
  g.missing=g.count-g.units.length
 }
 const short=total-owner.size
 const open=groups.reduce((n,g)=>n+(g.free?g.missing:0),0)
 const outside=electives.filter(v=>!owner.has(v.id)).map(v=>v.id).sort()
 const replaceable=replacement?Math.min(short,external):0
 return {title,total,groups,short,allocated:owner.size,outside,need:short-open,replaceable,localNeed:short-Math.min(open,external)-replaceable}
}
// In each aircraft stream each exclusion pair is within one slot type.
// Split disconnected conflicts and compare both possibilities for a pivot.
function aircraftAllocation(electives,path,total){
 const keys=new Set(path.slice(1).flatMap(([keys])=>[...keys]))
 const pool=electives.filter(v=>Object.keys(v.groups).some(g=>keys.has(g)))
 const graph=new Map(pool.map(v=>[v.id,new Set()]))
 for(const v of pool)for(const c of v.excludes||[])if(graph.has(c)){
  graph.get(v.id).add(c)
  graph.get(c).add(v.id)
 }
 function solve(ids){
  if(ids.length<2)return ids
  const allowed=new Set(ids),component=new Set([ids[0]])
  for(const k of component)for(const c of graph.get(k))if(allowed.has(c))component.add(c)
  if(component.size<ids.length)return [...solve(ids.filter(k=>component.has(k))),...solve(ids.filter(k=>!component.has(k)))]
  const first=ids[0],rest=ids.slice(1)
  const include=[first,...solve(rest.filter(k=>!graph.get(first).has(k)))]
  const omit=solve(rest)
  return include.length>=omit.length?include:omit
 }
 const ids=[...graph.keys()].sort()
 const keep=new Set(solve(ids))
 const r=assign(pool.filter(v=>keep.has(v.id)),path,total,0,false)
 const used=new Set(r.groups.flatMap(g=>g.units))
 r.outside=electives.map(v=>v.id).filter(k=>!used.has(k)).sort()
 r.conflicts=ids.flatMap(k=>[...graph.get(k)].filter(c=>k<c).sort().map(c=>[k,c]))
 return r
}
export function selectElectives(id,electives,priority){
 const {total,external,paths,replacement}=selection[id]
 if(id.startsWith('MEA'))return paths.map(path=>aircraftAllocation(electives,path,total))
 if(id==='PMB40121'){
  // No third or fourth A unit may fill a free slot.
  const available=new Set(electives.map(v=>v.id))
  const chosen=new Set([['MEM13015','MSMWHS200'],['MEM16006','MSMSUP210']].map(pair=>pair.find(c=>available.has(c))))
  const allowed=electives.filter(v=>!v.groups.A||chosen.has(v.id))
  const excluded=electives.filter(v=>v.groups.A&&!chosen.has(v.id)).map(v=>v.id).sort()
  return paths.map(path=>{
   const result=assign(allowed,path,total,external,replacement,priority)
   result.outside.push(...excluded)
   result.excluded=excluded
   return result
  })
 }
 return paths.map(path=>assign(electives,path,total,external,replacement,priority))
}
// A separate example only uses passed, listed prerequisites in this award.
// Try prerequisite units first. Group limits may leave one outside the plan,
// in which case remove the dependent unit and reassign until closed.
export function textileExample(id,items,electives,core){
 const required=new Set(electives.flatMap(v=>items[v.id].requires||[]))
 if(!required.size)return
 const order=(a,b)=>Number(required.has(b))-Number(required.has(a))||(a<b?-1:a>b?1:0)
 const closed=(unit,available)=>(items[unit].requires||[]).every(k=>available.has(k))
 return selection[id].paths.map(path=>{
  const {total,external}=selection[id]
  let pool=electives
  for(;;){
   const available=new Set([...core,...pool.map(v=>v.id)])
   const eligible=pool.filter(v=>closed(v.id,available))
   const stream=assign(eligible,path,total,external,false,order)
   const used=stream.groups.flatMap(g=>g.units).sort()
   const included=new Set([...core,...used])
   const invalid=new Set(used.filter(k=>!closed(k,included)))
   if(!invalid.size)return {title:stream.title,used,short:stream.short,held:electives.filter(v=>!closed(v.id,included)).map(v=>v.id).sort()}
   pool=eligible.filter(v=>!invalid.has(v.id))
  }
 })
}
export function groupTitle(keys,code,free){
 if(code)return code.replaceAll('|',' 或 ')
 if(keys==='*')return '其他可用选修'
 return (keys.length>3?keys.split('').join(' / '):[...keys].join(' 或 '))+' 组'+(free?'（可申请外部替代）':'')
}
export function groupView(box,pack,{make,section}){
 const {external,total,paths}=selection[pack.id]
 const qualifier=pack.id.startsWith('AU')?'须另核二级证书或以上层级及相关性':'须另核现行认可课程及适用性'
 if(notes[pack.id])make(box,'small',notes[pack.id])
 if(total===0){make(box,'small','全部为核心单元，无选修要求。');return}
 if(pack.id.startsWith('MEA'))make(box,'small','按各方向分别分配。互斥单元不同时计入，先修及适用范围另核。')
 else if(pack.id==='UEP30322')make(box,'small','三种组合分别核对，未自动计入表外课程。')
 else if(total==null)make(box,'small','按四个方向分别核对原定组合。最多 4 门可改选其他组或符合要求的外部课程，合计上限 4 门。须核实职业相关性与替代资格，未自动计入。')
 else make(box,'small','选修共 '+total+' 门。'+(paths.length>1?'各方向独立试算。':'')+'同一单元不重复分配。'+(external?'允许最多 '+external+' 门外部选修，'+qualifier+'，未自动计入。':''))
 if(pack.id.startsWith('FBP'))make(box,'small','至少 2 门来自 A 组，B 组最多 1 门，C 组最多 2 门。其余名额可用 A 组补齐。')
 if(pack.streams[0]?.excluded?.length)make(box,'p','A 组互斥，以下单元未分配 · '+pack.streams[0].excluded.join('、'),'warn')
 if(pack.examples){
  const detail=section(box,'同时计入先修的选修组合示例')
  make(detail,'small','只用本份成绩单已通过的表内单元。下方常规分组仅核门数。示例要求先修也在核心或所选课程中，表外先修须另核。实际组合可能不同。')
  for(const v of pack.examples){
   make(detail,'p',v.title+' · 可列入 '+v.used.length+' / '+total+' 门 · 此组合尚差 '+v.short+' 门')
   if(v.used.length)make(detail,'small',v.used.join('、'))
   if(v.held.length)make(detail,'small','先修未纳入，暂不计入 · '+v.held.join('、'))
  }
 }
 for(const stream of pack.streams){
  make(box,'p',stream.title+(total?'':' · 合计至少 '+(pack.required+stream.total)+' 门')+' · 已分配 '+stream.allocated+' / '+stream.total+' 门 · 尚差 '+stream.short+' 门'+(stream.need&&stream.need!==stream.short?' · 指定组缺 '+stream.need+' 门':'')+(external&&stream.localNeed?' · 其中至少 '+stream.localNeed+' 门须来自表内':''))
  if(stream.conflicts?.length)make(box,'small','已通过但不可同时选入 · '+stream.conflicts.map(pair=>pair.join(' / ')).join('、'))
  const gap=stream.groups.filter(g=>g.code&&g.missing).map(g=>g.count>1?'以下单元还需 '+g.missing+' 门（'+g.code.split('|').filter(k=>!g.units.includes(k)).join('、')+'）':g.code.replaceAll('|',' 或 '))
  if(gap.length)make(box,'small','指定课程待补 · '+gap.join('、'))
  if(stream.replaceable)make(box,'small','缺口中最多 '+stream.replaceable+' 门可申请替代，须另核。')
  const detail=section(box,'查看'+stream.title+'分配与缺口')
  for(const g of stream.groups){
   const title=groupTitle(g.keys,g.code,g.free)
   make(detail,'p',title+' · '+g.units.length+' / '+g.count+' 门'+(g.missing?' · 缺 '+g.missing+' 门':''))
   if(g.units.length)make(detail,'small',g.units.join('、'))
  }
  if(stream.outside.length)make(detail,'small','未分配 · '+stream.outside.join('、'))
 }
}
