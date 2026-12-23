export const assumed='默認有，不提供材料'
export const confirmed='符合（本人已核實）'
export const materialHint='材料默认假设可提供，无需上传。批量带入不会代勾。请逐项勾选，表示本人已核实该项符合要求，仅用于初筛。本站及 AI 未查验原件。'
export const isMaterial=label=>/证明|证据|凭证|证明信|雇主信|推荐信|证书|成绩单|学位证|原件|复印件|材料|文件|信函|声明书|薪资单|工资单|银行流水|税单|推荐人|注册信|合同|护照副本|工作样本|翻译件|课程大纲|評估信|评估信|签字|签名|有抬头|组织架构图|收据/.test(label)
export const materialField=f=>!f.unit&&!f.date&&!f.multiline&&!f.values&&isMaterial(f.label)
// The named select remains the single form value for existing branch,
// auto-fill and reset logic. An unchecked box never supplies a yes.
export function materialCheck(host,field,label){
 const wrap=document.createElement('div')
 wrap.className='material-check'
 const text=document.createElement('label'),box=document.createElement('input')
 box.type='checkbox'
 box.setAttribute('aria-label',label+' · 本人已核實')
 const status=document.createElement('span')
 text.append(box,status)
 const absent=document.createElement('button')
 absent.type='button';absent.className='quiet'
 absent.setAttribute('aria-label',label+' · 标记或取消缺件')
 const sync=()=>{
  box.checked=field.value==='yes'
  status.textContent=box.checked?confirmed:field.value==='no'?'缺件或不符合':assumed
  absent.textContent=field.value==='no'?'取消缺件':'缺件'
  box.disabled=absent.disabled=field.disabled
 }
 const set=value=>{
  field.value=value
  sync()
  field.dispatchEvent(new Event('input',{bubbles:true}))
  field.dispatchEvent(new Event('change',{bubbles:true}))
 }
 box.oninput=e=>e.stopPropagation()
 box.onchange=e=>{e.stopPropagation();set(box.checked?'yes':'')}
 absent.onclick=()=>set(field.value==='no'?'':'no')
 field.hidden=true
 field.programEvidence=/学历|学位|课程|成绩单|毕业|学分|实习|前置本科|专业方向|院校|校区|授课|论文|大纲|学习经历/.test(label)
 field.syncMaterial=sync
 field.addEventListener('change',sync)
 wrap.append(text,absent)
 host.insertBefore(wrap,field)
 sync()
}

// Evidence and relevance are separate assertions. Only a change to the
// underlying job should invalidate an earlier affirmative declaration.
export function bindJobConfirmations(decision,answers,periods,ongoing){
 const reset=key=>{
  const field=answers[key]
  if(!field||decision[key]!=='yes')return
  decision[key]=field.value=''
  field.syncMaterial?.()
 }
 for(const name of ['body','start','end','hours','paid','region','startDay','endDay','current']){
  const field=name==='current'?ongoing:periods[name]
  if(!field)continue
  // Capture runs before the normal input handler recalculates the ledger.
  field.addEventListener(field.type==='number'?'input':'change',()=>{
   reset('proof')
   if(name==='body')reset('relevant')
   if(name!=='region')reset('eligibility')
  },true)
 }
 return ()=>reset('proof')
}

// Only a direct response to a material question can assert or deny evidence.
// Bulk suggestions can still populate dates, counts and route selectors.
export function bulkAnswers(form,proposals){
 return Object.entries(proposals).filter(([key])=>{
  const field=form.elements[key]
  return field&&!field.syncMaterial&&!field.value
 })
}

// Resolve nested conditions against submitted answers. A hidden parent's
// previous selection must not keep a dependent field active.
export function reviewVisibility(rows,values,activeField){
 const p={...values}
 const visible=row=>!row.excluded&&activeField(row.key,p)&&(!row.when||row.when(p))
 const pending=rows.filter(row=>Object.hasOwn(p,row.key))
 for(;;){
  const inactive=pending.filter(row=>Object.hasOwn(p,row.key)&&!visible(row))
  if(!inactive.length)break
  for(const row of inactive)delete p[row.key]
 }
 for(const row of rows){
  const field=row.field
  row.hidden=!visible(row)
  field.disabled=row.hidden
  if(field.syncMaterial){
   if(row.hidden&&!row.excluded&&field.value==='yes')field.value=''
   field.syncMaterial()
  }
 }
 return p
}

export function materialRows(fields,p,active=()=>true){
 return fields.filter(f=>materialField(f)&&active(f.key,p)&&(!f.when||f.when(p))).map(f=>({
  key:f.key,label:f.label,state:p[f.key]==='yes'?'yes':p[f.key]==='no'?'no':'pending',
  scoped:!!f.branchOnly||f.key==='specialAward'
 }))
}
export function materialCounts(items){
 const counts={yes:0,no:0,pending:0}
 for(const item of items)counts[item.state]++
 return '本人已核實 '+counts.yes+' · 待核 '+counts.pending+' · 缺件或不符合 '+counts.no
}
