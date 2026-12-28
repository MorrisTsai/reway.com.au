// Generate a static, shareable chart from the same cells as the accessible HTML table.
export function grantChart(table,label,english){
 const rows=table.querySelectorAll('tbody tr').map(tr=>tr.querySelectorAll('th,td').map(n=>n.text))
 if(rows.length!==5||rows.some(row=>row.length!==3||!/^20\d\d–\d\d$/.test(row[0])||row.slice(1).some(v=>!/^(?:\d+|<5)$/.test(v))))throw Error('Unexpected chart data')
 const max=Math.max(...rows.flatMap(row=>row.slice(1).map(v=>Number(v)||0)))
 const colors=['#176366','#c2572b']
 const series=label==='project'?['511112','511111']:label==='software'?['261312','261313']:english?['Lodgements','Grants']:['递交','获批']
 const heading=label==='software'||label==='project'?(english?'190 grants by occupation':'190 主申请人获批数'):(english?'Primary 190 applications':'190 主申请记录')+' · '+label
 const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720" font-family="Arial, sans-serif" fill="#142d46">',
 '<title>'+heading+'</title><rect width="1200" height="720" rx="26" fill="#f4f9fa"/>',
 '<text x="48" y="72" font-size="46" font-weight="700">'+heading+'</text>',
 '<text x="1152" y="70" text-anchor="end" font-weight="700" font-size="38">Reway</text>']
 for(const [i,name] of series.entries()){
  const x=50+i*400
  svg.push('<rect x="'+x+'" y="114" width="32" height="32" rx="6" fill="'+colors[i]+'"/><text font-size="36" x="'+(x+48)+'" y="143">'+name+'</text>')
 }
 for(const [i,row] of rows.entries()){
  const x=150+225*i
  for(const [j,value] of row.slice(1).entries()){
   const h=Math.round(330*Number(value)/max),center=x+(j?47:-47)
   // A withheld count is a label only. Do not invent a bar height.
   if(value!=='<5')svg.push('<rect x="'+(center-37)+'" y="'+(560-h)+'" width="74" height="'+h+'" fill="'+colors[j]+'"/>')
   svg.push('<text x="'+center+'" y="'+(544-(h||0))+'" text-anchor="middle" font-size="37" font-weight="700">'+value.replace('<','&lt;')+'</text>')
  }
  svg.push('<text x="'+x+'" y="616" text-anchor="middle" font-size="37">'+row[0]+'</text>')
 }
 svg.push('<path d="M40 560H1160" stroke="#70889a" stroke-width="2"/>',
 '<text x="48" y="683" fill="#425971" font-size="28">Department of Home Affairs · DA 25/10/00483</text></svg>')
 return svg.join('\n')+'\n'
}
