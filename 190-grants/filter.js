const query=document.getElementById('query')
const records=Array.from(document.querySelectorAll('#lookup tbody tr'),row=>{
 const cell=row.cells[0],name=cell.textContent.toLowerCase()
 const match=document.createElement('small')
 cell.append(match)
 return [row,name,row.dataset.alias.split('|').filter(Boolean),match]
})
function filter(){
 const terms=query.value.toLowerCase().split(/[,，]/).map(s=>s.trim()).filter(Boolean)
 let count=0
 for(const [row,name,aliases,match] of records){
  const byName=!terms.length||terms.some(term=>name.includes(term))
  const alias=byName?'':aliases.find(a=>terms.some(term=>a.toLowerCase().includes(term)))
  if(match.textContent!==(alias||''))match.textContent=alias||''
  row.hidden=!byName&&!alias
  if(!row.hidden)count++
 }
 document.getElementById('count').textContent=count
 document.getElementById('empty').hidden=count>0
 document.querySelector('.scroll-table').scrollTop=0
}
query.addEventListener('input',filter)
for(const [id,value] of [['example','511111, 511112'],['clear','']]){
 document.getElementById(id).onclick=()=>{query.value=value;filter();query.focus()}
}
document.getElementById('filters').hidden=false
filter()
