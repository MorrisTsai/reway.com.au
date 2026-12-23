// National register packaging rules. External units need individual validation
// and share the specified group ceiling. These are course weights, not visa points.
const rule=(core,total,external,...groups)=>({core,total,external,groups:groups.map(([min,max],i)=>({key:'ABCDE'[i],min,max}))})
const engineering=(minimum=false)=>({...rule(33,63,8,[40,minimum?70:63],[0,23]),minimum,externalGroup:'B'})
export const weights={
 MEM30619:engineering(true),
 MEM30719:engineering(),
 MEM30819:engineering(true),
 MEM31019:engineering(),
 MEM31519:{...rule(82,26,8,[8,26],[0,18]),externalGroup:'B'},
 MEM31719:engineering(),
 MEM31822:{...rule(33,63,8,[12,70],[0,70],[0,23]),minimum:true,externalGroup:'C'},
 MEM40119:{...rule(33,99,14,[12,99],[0,87]),externalGroup:'B'},
 UEE30125:rule(700,360,160,[0,160],[200,360]),
 UEE30225:rule(560,500,150,[0,150],[350,500]),
 UEE30425:rule(700,360,100,[0,100],[260,360]),
 UEE30820:rule(990,120,40,[0,120]),
 UEE30920:rule(680,380,180,[0,380]),
 UEE31225:rule(920,140,60,[0,60],[80,140]),
 UEE32225:rule(1070,140,30,[0,60],[80,140]),
 UEE40720:rule(720,560,220,[0,220],[0,360],[200,560]),
 UEE41120:rule(360,80,20,[0,20],[0,20],[40,80]),
 UEE42220:rule(1080,200,60,[0,60],[0,100],[100,200]),
 UEE50520:rule(140,1460,270,[0,270],[0,920],[260,580],[280,1200]),
 UEE62220:rule(840,480,220,[0,220],[0,60],[0,100],[0,60],[260,480])
}

// For each reachable subtotal keep one deterministic selection of whole units.
function subtotals(rows,limit){
 const options=new Map([[0,[]]])
 for(const {id,points} of rows){
  for(const [prior,ids] of [...options]){
   const p=prior+points
   if(p<=limit&&!options.has(p))options.set(p,[...ids,id])
  }
 }
 return options
}
// For a minimum, overshooting by less than one unit may be unavoidable.
function ceiling(policy,rows){
 return policy.total+(policy.minimum?Math.max(1,...rows.map(r=>r.points))-1:0)
}
function combine(policy,buckets){
 const {groups,total,minimum}=policy
 const limit=ceiling(policy,Object.values(buckets).flat())
 // Reserve unmet minima before adding other groups. At equal reserved weight,
 // the combination with more actual evidence dominates any later extension.
 let previous=new Map([[0,{value:0,parts:[]}]])
 for(const {key,min,max} of groups){
  const next=new Map()
  const options=subtotals(buckets[key],max)
  for(const [used,{value,parts}] of previous)for(const [points,units] of options){
   const capacity=used+Math.max(points,min)
   if(capacity>limit||next.get(capacity)?.value>=value+points)continue
   next.set(capacity,{value:value+points,parts:[...parts,{key,min,max,points,units,missing:Math.max(0,min-points)}]})
  }
  previous=next
 }
 return [...previous].filter(([n,r])=>n<=total||minimum&&n===r.value)
  .sort(([a,x],[b,y])=>Math.min(total,y.value)-Math.min(total,x.value)||a-b)[0]
}
export function allocateWeight(id,rows,policy=weights[id]){
 const buckets=Object.fromEntries(policy.groups.map(g=>[g.key,[]]))
 const shared=[]
 const ordered=[...new Map(rows.map(v=>[v.id,v])).values()].sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0)
 for(const row of ordered){
  const keys=Object.keys(row.groups).filter(k=>k in buckets)
  if(keys.length>1)shared.push({keys,row})
  else if(keys.length)buckets[keys[0]].push(row)
 }
 // At most three shared codes in the pinned qualifications.
 let best
 function visit(i){
  if(i===shared.length){
   const [reserved,result]=combine(policy,buckets)
   if(!best||result.value>best.value||result.value===best.value&&reserved<best.reserved)best={...result,reserved}
   return
  }
  const {keys,row}=shared[i]
  for(const k of keys){
   buckets[k].push(row)
   visit(i+1)
   buckets[k].pop()
  }
 }
 visit(0)
 const used=new Set(best.parts.flatMap(g=>g.units))
 const outside=ordered.filter(v=>!used.has(v.id)).map(v=>v.id)
 const short=Math.max(0,policy.total-best.value)
 return {total:policy.total,allocated:best.value,groups:best.parts,short,need:best.reserved-best.value,outside}
}

export function weightReference(box,id,make){
 const {core,total,external,groups,minimum,externalGroup='A'}=weights[id]
 make(box,'p',(minimum?'课程至少 ':'课程总计 ')+(core+total)+' 点 · 核心 '+core+' 点 · 选修 '+(minimum?'至少 ':'')+total+' 点。')
 make(box,'p',groups.map(g=>g.key+' 组 '+(minimum&&g.key!==externalGroup?(g.min?'至少 '+g.min+' 点':'可补足余下点数'):g.min+' 至 '+g.max+' 点')).join('、')+'。核准的外部课程最多 '+external+' 点，计入 '+externalGroup+' 组额度，须另核相关性与点值。')
 if(id==='MEM40119')make(box,'p','三级证书进阶途径 · 持 '+[...priorEngineering].join('、')+' 或相当资格另核。A 组至少 12 点，配合 B 组新增至少 36 点。MEM31519 持有人新增 24 点。须分开提供已获三级证书的完整单元记录及四级成绩单，已用单元不得重复。')
 if(id.startsWith('MEM'))make(box,'small','外部单元须核实职业相关性、适用等级及行业核定点值。'+(id==='MEM40119'?'按三级或四级资格核对。':'按三级资格核对。'))
 if(id==='MEM31822')make(box,'small','A 与 B 组须合计至少 40 点。')
 if(['UEE41120','UEE62220'].includes(id))make(box,'p','入学另核 UEE30820，或澳洲州及领地签发的现行无限制电工执照或同等执照。')
}
export function weightView(box,pack,{make,section}){
 const w=pack.weight
 weightReference(box,pack.id,make)
 for(const v of pack.upgrades||[]){
  const d=section(box,'进阶试算 · '+v.id+' → MEM40119 · 新增 '+v.plan.allocated+' / '+v.plan.total+' 点')
  make(d,'p','按学历材料 '+v.index+' 的三级途径试算，已排除所列各三级证书中的单元。须另核授予状态、完整性、同等资格及先修条件。')
  make(d,'p','A 组 '+v.plan.groups[0].points+' 点（至少 12 点） · B 组 '+v.plan.groups[1].points+' 点 · 新增点数尚差 '+v.plan.short+' 点')
  if(v.duplicates.length)make(d,'small','已在三级记录出现，未重复分配 · '+v.duplicates.join('、'))
  if(v.plan.outside.length)make(d,'small','未分配 · '+v.plan.outside.join('、'))
  for(const g of v.plan.groups)if(g.units.length)make(d,'small',g.key+' 组 · '+g.units.join('、'))
 }
 make(box,'p','可分配选修 '+w.allocated+(weights[pack.id].minimum?' 点 · 最低 ':' / ')+w.total+' 点 · 尚差 '+w.short+' 点'+(w.need?'，其中指定组最低要求还差 '+w.need+' 点':''))
 make(box,'small','按完整单元分配，先预留各组最低点数。重复或跨组单元只计一次。差额是点数下限，先修、外部选修和实际发证组合须另核。')
 for(const g of w.groups){
  const d=section(box,g.key+' 组 · 已分配 '+g.points+' 点'+(g.missing?' · 至少还缺 '+g.missing+' 点':''))
  make(d,'small',g.units.join('、')||'未分配单元')
 }
 if(w.example){
  const e=w.example
  const d=section(box,'表内选修组合示例 · 还需 '+(e.points-e.credit)+' 点')
  make(d,'small','只演示分组与完整点数，不代表获准选课。以下单元的先修、实操及开课情况需另核。')
  if(e.credit<w.allocated&&!weights[pack.id].minimum)make(d,'p','按完整单元凑足总分时，最多能保留已通过的 '+e.credit+' 点。部分选修需要替换。')
  for(const g of e.allocation)if(g.points){
   const needed=g.units.filter(k=>e.missing.includes(k))
   make(d,'p',g.key+' 组 · '+g.points+' 点'+(needed.length?' · 待补 '+needed.join('、'):''))
   const held=g.units.filter(k=>e.used.includes(k))
   if(held.length)make(d,'small','已列通过 · '+held.join('、'))
  }
 }
 if(w.outside.length)make(box,'small','当前组合未计入 · '+w.outside.join('、'))
}


// A numerical deficit need not be reachable by adding whole units. Search the
// full catalogue for an exact completion retaining as much passed credit as possible.
export function completeWeight(id,catalogue,passed){
 const {groups,total}=weights[id]
 const limit=ceiling(weights[id],Object.values(catalogue).filter(v=>!v.groups.core))
 const buckets=Object.fromEntries(groups.map(g=>[g.key,[]]))
 const shared=[]
 for(const code of Object.keys(catalogue).sort()){
  const {points,groups:membership}=catalogue[code]
  if(membership.core)continue
  const row={code,points,credit:passed.has(code)?points:0,keys:Object.keys(membership)}
  if(row.keys.length>1)shared.push(row)
  else buckets[row.keys[0]].push(row)
 }
 function keep(map,p,value){
  const prior=map.get(p)
  if(!prior||prior.credit<value.credit||prior.credit===value.credit&&prior.missing.length>value.missing.length)map.set(p,value)
 }
 function options({key,min,max}){
  const map=new Map([[0,{credit:0,missing:[],used:[]}]])
  for(const {code,points,credit} of buckets[key])for(const [prior,r] of [...map]){
   const amount=prior+points
   if(amount<=max)keep(map,amount,{credit:r.credit+credit,missing:credit?r.missing:[...r.missing,code],used:credit?[...r.used,code]:r.used})
  }
  for(const p of map.keys())if(p<min)map.delete(p)
  return map
 }
 const fixed=new Map(groups.filter(g=>!shared.some(r=>r.keys.includes(g.key))).map(g=>[g.key,options(g)]))
 const best=new Map()
 function walk(i){
  if(i<shared.length){
   const r=shared[i]
   for(const key of r.keys){
    buckets[key].push(r)
    walk(i+1)
    buckets[key].pop()
   }
   return
  }
  let prior=new Map([[0,{credit:0,missing:[],used:[],allocation:[]}]])
  for(const g of groups){
   const possible=fixed.get(g.key)||options(g)
   const next=new Map()
   for(const [a,left] of prior)for(const [b,right] of possible){
    if(a+b>limit)continue
    keep(next,a+b,{credit:left.credit+right.credit,missing:left.missing.concat(right.missing),used:left.used.concat(right.used),allocation:[...left.allocation,{key:g.key,points:b,units:right.used.concat(right.missing)}]})
   }
   prior=next
  }
  for(const [n,r] of prior)if(n>=total)keep(best,n,{...r,points:n})
 }
 walk(0)
 return [...best.values()].sort((a,b)=>(a.points-a.credit)-(b.points-b.credit)||a.points-b.points)[0]||null
}

export const priorEngineering=new Set('MEM30219 MEM30619 MEM30719 MEM30819 MEM30919 MEM31019 MEM31119 MEM31219 MEM31322 MEM31419 MEM31519 MEM31719 MEM31925'.split(' '))
export function upgradeTrial(pack,prior){
 const limit=prior.id==='MEM31519'?24:36
 const minimum=limit===36
 const policy={...rule(0,limit,0,[12,minimum?47:24],[0,minimum?47:12]),minimum}
 const rows=pack.rows.filter(r=>r.status==='passed'&&!r.groups.core)
 const duplicates=rows.filter(v=>prior.units.has(v.id)).map(v=>v.id).sort()
 const fresh=rows.filter(v=>!prior.units.has(v.id))
 const plan=allocateWeight('MEM40119',fresh,policy)
 return {id:prior.id,index:prior.index,duplicates,plan}
}
