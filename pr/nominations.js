// Only compare the published scope listed below. Missing rows never establish eligibility.
export const lists={
 nsw:'https://www.nsw.gov.au/visas-and-migration/skilled-visas/nsw-skills-lists',
 qld:'https://www.migration.qld.gov.au/occupation-lists/queensland-onshore-skilled-occupation-list',
 qldoff:'https://www.migration.qld.gov.au/occupation-lists/queensland-skilled-occupation-lists-qsol',
 sa:'https://migration.sa.gov.au/before-applying/work-in-sa/occupation-lists/occupations-list',
 nt4:'https://australiasnorthernterritory.com.au/move/migrate-to-work/nt-government-visa-nomination/nt-offshore-migration-occupation-list',
 act2:'https://www.act.gov.au/migration/skilled-migrants/act-nominated-migration-program-occupation-list'
}
const text=v=>v?.startsWith('both')?'190、491':v?.startsWith('491')?'491':'未匹配'
export function stateLookup(data,region,row){
 const c=row.codes['2013']
 if(!c||row.conflict)return []
 const entries=[]
 const add=(key,t)=>entries.push([lists[key],t])
 if(region==='NSW')add('nsw',data.nsw[c.slice(0,4)]?'190 清单列出了你所属的职业组（'+c.slice(0,4)+'）。还需要确认你的具体职业（'+c+'）是否适用。该清单不用于判断 491。':'在已收录的 190 清单中没有找到你所属的职业组。491 需要单独判断。')
 if(region==='ACT')add('act2',data.act2[c]==='491'?'列明仅限 491':data.act2[c]?'你的职业在清单上，还需确认签证类别和剩余名额。':'在已收录的清单中没有找到你的职业。')
 if(region==='NT')add('nt4','海外优先职业路径 · '+(data.nt4[c]?'你的职业在海外申请人清单上，可进一步了解 491'+(data.nt4[c]==='licence'?'，并确认职业注册或执照要求':''):'未匹配'))
 if(region==='QLD')for(const k of ['qld','qldoff']){
  const entry=data[k][c]
  add(k,(k==='qld'?'境内':'境外')+' · '+text(entry)+(entry?.endsWith('*')?' · 另查附加栏':''))
 }
 if(region==='SA'){
  const streams={'South Australian Graduates':'南澳毕业生','Skilled Employment in South Australia':'南澳技术就业','Outer Regional Skilled Employment':'外围区域就业',Offshore:'海外'}
  const rows=Object.entries(data.sa).filter(([id])=>id.split(' ')[0]===c)
  for(const [id,group] of rows)add('sa',(id.length>6?id.slice(7)+' · ':'')+Object.entries(group).map(([n,v])=>streams[n]+'：'+(v?'清单列出 '+text(v):'清单未列出适用签证')).join(' / '))
  if(!rows.length)add('sa','在已收录的清单中没有找到你的职业。')
 }
 return entries
}
export const stateFields={
 VIC:[['vicHome','190 · 当前居住地',{vic:'维州',other:'澳洲其他州',off:'境外'}],['vicROI','190 · 已承诺在维州工作生活且 ROI 获选',{yes:'是',no:'否或尚未获选'}]],
 TAS:[['tasBranch','190 · TSE 途径',{regular:'优先清单一般岗位',priority:'符合短期条件的学校教学或医疗相关岗位',long:'长期就业'}],['tasMonths','紧接申请前符合该途径的工作月数'],['tasHours','以上期间平均每周小时数']],
 WA:[['waBranch','核实过的西澳路径',{one:'General · Schedule 1',two:'General · Schedule 2',grad:'Graduate',def:'Defence Industry · Schedule 3'}],['waWork','Schedule 1 · 单独按澳洲或海外口径计算的符合条件经验月数'],['waContract','190 · 申请时符合要求的西澳全职合同剩余月数']],
 NSW:[['nswLocation','190 · 当前所在地',{nsw:'新州',off:'境外',other:'澳洲其他州'}],['nswMonths','在上述地点连续居住月数']],
 ACT:[['actMatrix','Canberra Matrix',{ready:'已提交',no:'尚未提交'}]],
 NT:[['ntType','北领地路径',{resident:'当地居民',graduate:'本地毕业生',overseas:'境外优先职业路径'}]]
}
export function stateChecks(p,x){
 const result=[]
 const has=k=>x.visas.includes(k)
 const check=(k,min,label)=>result.push(label+' · '+(!p[k]?'待填':+p[k]<min?'尚差 '+(min-p[k]):'达到此项数字门槛')+'（参考 '+min+'）')
 if(p.state==='VIC'&&has('190')){
  if(!['vic','off'].includes(p.vicHome))result.push('190 · 核对居住在维州或境外的要求')
  if(p.vicROI!=='yes')result.push('190 · 待核实居住工作承诺与 ROI 获选')
 }
 if(p.state==='NSW'&&has('190')){
  if(['nsw','off'].includes(p.nswLocation))check('nswMonths',6,'190 · 连续居住月数（仅居住分支）')
  else result.push('190 · 居住分支未确认，须另查适用的工作条件')
 }
 if(p.state==='TAS'&&has('190')&&p.tasBranch){
  check('tasMonths',({regular:9,priority:6,long:15})[p.tasBranch],'190 · 合资格工作月数')
  check('tasHours',20,'190 · 平均周工时')
  result.push('另核所在地、职业关联、优先清单、职业限制、薪资和自雇条件。')
 }
 if(p.state==='WA'){
  if(p.waBranch==='one')check('waWork',12,'Schedule 1 · 合资格工作月数')
  if(has('190')&&['one','two','def'].includes(p.waBranch))check('waContract',6,'190 · 全职合同剩余月数，另查豁免')
  if(p.waBranch==='grad')result.push('核对认可西澳课程、Certificate III 或以上及学习要求')
  if(p.waBranch==='def')result.push('国防工业路径仅核对 190，须查专项就业要求。')
 }
 if(p.state==='ACT'&&p.actMatrix!=='ready')result.push('请确认适用的 Canberra Matrix 路径和提交状态')
 if(p.state==='NT'&&p.ntType&&p.ntType!=='overseas')result.push('请按在地条件核对，勿用海外优先清单排除本地路径。')
 return result
}
