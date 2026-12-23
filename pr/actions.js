// Static shortfalls only. Rolling windows and equivalent employment can change.
export function nextActions(x,p,groups){
 const lines=[]
 const next=(months,what)=>{if(months>0)lines.push(what+' · 目前尚差 '+months+' 个月合资格经验。')}
 for(const g of groups){
  if(g.courseHold){lines.push(g.name+' · 请先核对课纲、学分及学历分支，再估算年资。');continue}
  const open=g.branches.filter(b=>!b.issues.length)
  if(open.length)lines.push(g.name+' · 先查 '+open.map(b=>b.title).join('、')+' 的材料和例外。基础数字相符不等于已获认可。')
  else if(g.branches.length){
   const first=g.branches.slice().sort((a,b)=>a.issues.length-b.issues.length)[0]
   lines.push(g.name+' · 待核项目较少的分支为 '+first.title+'。先处理「'+first.issues[0]+'」。')
  }
  if(g.name.split(' (')[0]==='TRA'&&p.traPath==='msa'&&p.fte&&p.currency)next(Math.max(36-p.fte,12-p.currency),'MSA')
  if(g.name==='ACS'&&p.acsPath==='general'&&p.total&&p.ten&&p.field&&p.ict&&['Bachelor','Diploma'].includes(p.degree)&&!/^Data /.test(x.name)){
   const short=p.degree==='Bachelor'&&p.ict==='major'
   if(p.degree==='Bachelor'||p.ict==='major')next(Math.min((short?48:72)-p.total,p.field==='related'?(short?24:60)-p.ten:Infinity),'General Skills')
  }
  if(g.issues.length)lines.push(g.name+' · '+g.issues[0])
 }
 return lines
}
