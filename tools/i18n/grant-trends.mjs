const careers=[
 ['241111','幼儿教师','Early childhood teacher'],
 ['261313','软件工程师','Software engineer'],
 ['261312','开发程序员','Developer programmer'],
 ['351311','主厨','Chef'],
 ['221111','普通会计','Accountant (General)'],
 ['254418','注册护士（内科）','Registered nurse (Medical)'],
 ['332211','涂装技工','Painting trades worker']
]
export function trends(data,zh){
 const tr=(cn,en)=>zh?cn:en
 const years=data.years.slice(-2)
 if(years.join('/')!=='2023–24/2024–25'||data.regional.url!==data.url)throw Error('Review trend periods and source')
 const cards=careers.map(([code,cn,en],i)=>{
  const rows=[189,190,491].map(visa=>{
   const record=visa===491?data.regional.grants[code]:data.grants[code][visa]
   const pair=record.values.slice(-2)
   if(!pair.every(s=>/^\d+$/.test(s)))throw Error('Cannot compare suppressed counts for '+code)
   const [a,b]=pair.map(Number)
   return {visa,a,b,d:b-a,page:record.page}
  })
  const top=rows.reduce((x,y)=>Math.abs(y.d)>Math.abs(x.d)?y:x)
  const sign=n=>n>0?'+'+n:String(n).replace('-','−')
  const body=rows.map(({visa,a,b,d,page})=>`<tr><th scope="row"><a href="${data.url}#page=${page}" aria-label="${visa} · PDF p. ${page}">${visa} ↗</a></th><td>${a}</td><td>${b}</td><td><span class="delta">${sign(d)}</span></td></tr>`).join('')
  const change=top.d>0?tr('增加','more'):tr('减少','fewer')
  return `<details class="trend-item" id="trend-${code}"${i===0?' open':''}><summary>${tr(cn,en)} · ${code}</summary>
  <p>${tr('变化最大的是 '+top.visa+'，主申请人核签数从 '+top.a+' 变为 '+top.b+'，'+change+' '+Math.abs(top.d)+' 人。','Subclass '+top.visa+' changed most in absolute terms, with '+Math.abs(top.d)+' '+change+' primary grants ('+top.a+' to '+top.b+').')}</p>
  <table aria-label="${tr(cn,en)} ${tr('主申请人核签数','primary grants')}"><thead><tr><th scope="col">${tr('签证','Visa')}</th><th scope="col">${years[0]}</th><th scope="col">${years[1]}</th><th scope="col">${tr('增减','Change')}</th></tr></thead><tbody>${body}</tbody></table></details>`
 })
 return `<section id="trends"><h2>${tr('七个职业的核签数有哪些变化？','How did grants change across seven occupations?')}</h2>
 <p>${tr('对比 2023–24 和 2024–25 两个财年，同一职业在不同签证类别下的走势可能相反。幼儿教师的 189 核签数增加 191 人，190 却减少 161 人。软件工程师的 189 减少 400 人，491 增加 121 人。','From 2023–24 to 2024–25, early childhood teachers recorded 191 more subclass 189 grants but 161 fewer subclass 190 grants. Software engineers recorded 400 fewer subclass 189 grants and 121 more subclass 491 grants.')}</p>
 <p>${tr('展开职业查看明细，点击签证编号可查内政部原表页码。增减为后一年减前一年的人数差。','Expand an occupation and select a visa number to check the source PDF. Change is the later count minus the earlier count.')}</p>
 ${cards.join('\n')}
 <p>${tr('来源为澳洲内政部 DA 25/10/00483，仅统计主申请人获批数。选取的七个职业在两年均有明确数值，不代表全行业排名。核签数不能用于推算个人获批率、邀请机会或配额变化。','Source: Department of Home Affairs DA 25/10/00483, primary applicants only. The seven examples have exact counts in both years. They are not a sector ranking or a measure of individual approval chances, invitations or quotas.')}</p>
 <p><a href="#compare-visas">${tr('查其他职业的五年数据','Compare five years of data for other occupations')}</a></p></section>`
}
