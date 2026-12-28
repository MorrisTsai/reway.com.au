// Both languages ship fully rendered. Keep the link current even for open-in-new-tab.
const languageLink=document.querySelector('a[data-language]')
const peer=document.querySelector('a[data-peer]')
const periodLink=document.querySelector('a[data-period]')
function stateRanking(){
 const id=location.hash.slice(1)
 if(/^state-[A-Z]{2,3}$/.test(id))return document.querySelector('#by-state details#'+id)
}
function otherRow(){
 const id=location.hash.slice(1)
 if(!/^other-[0-9]{6}$/.test(id))return
 return document.querySelector('#compare-visas #'+id)
}
function syncLanguage(){
 const hash=location.hash
 const section=['#lookup','#top','#reuse','#compare-visas','#by-state','#grant-caption','#painter','#chef','#grants-vs-outcomes'].includes(hash)
 languageLink.hash=(selection(hash)||section||stateRanking()||otherRow())?hash:''
 if(periodLink){
  const shared=groups.has(hash)||selection(hash)&&document.getElementById(hash.slice(1))?.querySelector('.period-link')
  periodLink.hash=shared?hash:''
 }
 if(peer){
  const match=selection(hash)
  const shared=groups.has(hash)||stateRanking()||match&&document.getElementById(hash.slice(1))?.querySelector('.counterpart')
  peer.hash=shared?hash:''
 }
}
const query=document.getElementById('query')
// Keep the static table usable without indexing hundreds of names on page load.
let records,codes
function rows(){
 return records??=Array.from(document.querySelectorAll('#lookup .scroll-table tbody tr'),row=>({row,code:row.id.slice(5)}))
}
function knownCode(code){
 if(!/^[0-9]{6}$/.test(code))return false
 codes??=new Set(rows().map(record=>record.code))
 return codes.has(code)
}
const comparison=document.querySelector('#state-comparison')
const visaJump=document.querySelector('#lookup a[href="#compare-visas"]')
const visaIntro=document.querySelector('.legal-hero a[href="#compare-visas"]')
const lookupTable=document.querySelector('#lookup .scroll-table table')
let compact
function showSingle(row){
 // Link the published code only. A typed name can match several occupations.
 const hash=row?'#visas-'+row.id.slice(5):'#compare-visas'
 if(visaJump)visaJump.hash=hash
 if(visaIntro)visaIntro.hash=hash
 if(comparison||!lookupTable)return
 compact?.remove()
 if(!row)return
 // Transpose the original cells so suppression markers and PDF links survive unchanged.
 compact=document.createElement('table')
 compact.className='single-grant'
 const caption=compact.createCaption()
 const title=document.createElement('div')
 for(const child of row.cells[0].childNodes)title.append(child.cloneNode(true))
 caption.append(lookupTable.caption.textContent,title)
 const body=compact.createTBody()
 const labels=lookupTable.tHead.rows[0].cells
 for(let i=1;i<row.cells.length;i++){
  const tr=body.insertRow()
  const label=document.createElement('th')
  label.scope='row'
  label.textContent=labels[i].textContent
  tr.append(label,row.cells[i].cloneNode(true))
 }
 lookupTable.parentElement.before(compact)
}

function compareStates(row){
 if(!comparison)return
 comparison.hidden=!row
 if(!row)return
 const title=row.cells[0].querySelector('small').textContent
 const code=row.id.slice(5)
 comparison.querySelector('caption span').textContent=code+' · '+title
 const next=row.querySelector('.counterpart')
 const source=row.cells[10].querySelector('a')
 const paired=next?.dataset.values.split('|')
 const current=Number(comparison.dataset.visa)
 const table=comparison.querySelector('table')
 const missing=comparison.querySelector('.missing-label').textContent
 for(const [i,visa] of [190,491].entries()){
  Array.from(table.tBodies[0].rows).forEach((tr,j)=>{
   tr.cells[i+1].textContent=visa===current?row.cells[j+1].textContent:paired?.[j]??missing
  })
  const cell=table.tFoot.rows[0].cells[i+1]
  cell.replaceChildren()
  if(visa!==current&&!next){cell.textContent=missing;continue}
  const link=source.cloneNode(true)
  if(visa!==current){
   link.hash='page='+next.dataset.page
   link.textContent='p. '+next.dataset.page
  }
  cell.append(link)
 }
}
function filter(){
 syncLanguage()
 const terms=query.value.normalize('NFKC').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean)
 if(!terms.length&&!records)return
 const numeric=terms.every(term=>/^[0-9]+$/.test(term))
 let count=0,single
 for(const record of rows()){
  const {row,code}=record
  if(!numeric)record.name??=code+' '+row.cells[0].querySelector('small').textContent.toLowerCase()
  const byName=!terms.length||terms.some(term=>(numeric?code:record.name).includes(term))
  let alias=''
  if(!byName&&!numeric){
   record.aliases??=row.dataset.alias.split('|').filter(Boolean)
   alias=record.aliases.find(a=>terms.some(term=>a.toLowerCase().includes(term)))
  }
  if(alias&&!record.match){
   record.match=document.createElement('small')
   row.cells[0].append(record.match)
  }
  if(record.match&&record.match.textContent!==(alias||''))record.match.textContent=alias||''
  const hide=!byName&&!alias
  if(row.hidden!==hide)row.hidden=hide
  if(!hide){count++;single=row}
 }
 showSingle(count===1?single:null)
 compareStates(count===1?single:null)
 document.getElementById('count').textContent=count
 document.getElementById('empty').hidden=count>0
 document.querySelector('.scroll-table').scrollTop=0
}
// Only share known public occupation codes. Never serialize free text.
const groups=new Map([['#compare',document.getElementById('example').dataset?.pair||'511111, 511112'],['#software','261312, 261313']])

function selection(hash){
 if(groups.has(hash))return groups.get(hash)
 const code=hash.slice(6)
 return hash.startsWith('#code-')&&knownCode(code)?code:''
}
function applyQuery(){
 const term=query.value.normalize('NFKC').trim()
 const key=term.replace(/\s+/g,'').replace('，',',')
 let target=knownCode(term)?'#code-'+term:''
 for(const [hash,pair] of groups)if(pair.replace(' ','')===key)target=hash
 if(!target&&(selection(location.hash)||stateRanking()))target='#lookup'
 if(target&&target!==location.hash)history.replaceState(history.state,'',target)
 filter()
}
function restoreComparison(){
 const state=stateRanking()
 if(state){
  if(query.value){query.value='';filter()}
  state.open=true
  state.scrollIntoView({block:'start'})
  syncLanguage()
  return
 }
 const extra=otherRow()
 if(extra){
  extra.closest('details').open=true
  extra.scrollIntoView({block:'center'})
  syncLanguage()
  return
 }
 const value=selection(location.hash)
 if(value||location.hash==='#lookup'||location.hash===''||location.hash==='#top')query.value=value
 filter()
 if(value)document.getElementById('lookup').scrollIntoView({block:'start'})
}
window.addEventListener('hashchange',restoreComparison)
query.addEventListener('input',applyQuery)
for(const [id,value] of [['example',groups.get('#compare')],['software-pair',groups.get('#software')],['clear','']]){
 document.getElementById(id).onclick=()=>{query.value=value;applyQuery();query.focus()}
}
document.getElementById('filters').hidden=false
if(selection(location.hash)||stateRanking()||otherRow())restoreComparison()
else if(query.value)filter()
else syncLanguage()
