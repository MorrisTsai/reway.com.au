// Department of Home Affairs DA 26/08/00483. Columns follow pages 1 and 19.
// Each pair is [onshore page, onshore values, offshore page, offshore values].
const source='https://www.homeaffairs.gov.au/foi/files/data-request-2026/da-260800483-document-released.PDF'
const lodged={
 511111:{
  190:[10,'6 - <5 - <5 - <5 - -',25,'- - <5 - - - - - -'],
  491:[18,'10 - 6 <5 14 - - - -',32,'- - <5 - - - - - -']
 },
 511112:{
  190:[10,'<5 - <5 - 5 <5 <5 - -',25,'- - <5 <5 - <5 - - -'],
  491:[18,'<5 <5 8 - 15 <5 <5 - -',32,'- - <5 - - - - - -']
 },
 261312:{
  190:[7,'<5 30 7 5 <5 7 58 <5 -',23,'- <5 <5 - - - 8 - -'],
  491:[15,'<5 9 <5 <5 17 <5 <5 6 -',29,'- 16 5 - - - - - -']
 },
 261313:{
  190:[7,'14 46 13 22 5 11 119 <5 -',23,'<5 7 <5 <5 - - 27 - -'],
  491:[15,'<5 17 <5 <5 25 5 <5 7 -',29,'- 31 10 - <5 - - - -']
 }
}
export function lodgementTables(codes,zh){
 const regions=['ACT','NSW','NT','QLD','SA','TAS','VIC','WA',zh?'未注明':'Not specified']
 const link=(page,label)=>'<a href="'+source+'#page='+page+'">'+label+' · PDF p. '+page+'</a>'
 const title=zh?'2025–26 财年，澳洲境内和境外分别递交了多少申请？':'How many applications were lodged onshore and offshore in 2025–26?'
 const example=codes.length===2
  ? (zh?'以维州担保的 190 为例，软件工程师在澳洲境内递交了 119 份申请，境外递交了 27 份。同期核签 325 人，其中可能包括更早递交的申请。':'For Victoria-sponsored 190 visas, Software Engineers lodged 119 applications onshore and 27 offshore. The 325 grants that year may include applications lodged in earlier years.')
  : codes[0]==='511111'
  ? (zh?'南澳担保的 491 合同管理员境内递交了 14 份申请。同一财年南澳担保的该职业有 10 人获批，但两组数据未必对应同一批人。':'For subclass 491, South Australia recorded 14 onshore lodgements for Contract Administrators. The 10 grants for this occupation and sponsor that year may cover different applicants.')
  : (zh?'新州担保的 491 项目管理员当年境内递交数少于五份，同期有 28 人获批。获批者可能在之前的财年递交，核签表也没有按境内外拆分。':'For NSW-sponsored 491 visas, Program or Project Administrators lodged fewer than five applications onshore. The 28 grants may include earlier applications and are not split by lodgement location.')
 const note=zh?'下表仅统计主申请人，按担保州或领地分行。境内和境外指递交时的位置。不能用同期核签数除以递交数计算获批率。&lt;5 表示少于五份，横线保留原表标记。491 未注明担保地区一栏指亲属担保申请。':'These tables count primary applications by sponsoring state or territory and location at lodgement. Dividing grants by same-year lodgements does not give an approval rate. &lt;5 means fewer than five. Dashes are shown as published. For 491 lodgements, “Not specified” denotes family sponsorship.'
 const tables=codes.flatMap(code=>[190,491].map(visa=>{
  const [p,a,q,b]=lodged[code][visa]
  const [on,off]=[a,b].map(row=>row.split(' ').map(value=>{
   if(!/^(?:<5|-|\d+)$/.test(value))throw Error('Invalid lodgement cell')
   return value==='<5'?'&lt;5':value
  }))
  if(on.length!==regions.length||off.length!==regions.length)throw Error('Incomplete lodgement row')
  const rows=regions.map((region,i)=>'<tr><th scope="row">'+region+'</th><td>'+on[i]+'</td><td>'+off[i]+'</td></tr>')
  const labels=zh?['担保地区','境内','境外']:['Sponsor','Onshore','Offshore']
  const name=code+' · '+visa+(zh?' 签证递交数':' visa lodgements')
  return '<details id="lodged-'+code+'-'+visa+'"><summary>'+name+'</summary><table style="width:100%;text-align:left;font-variant-numeric:tabular-nums"><caption>2025–26 · '+name+'</caption><thead><tr>'+labels.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+rows.join('\n')+'</tbody></table><p>'+link(p,labels[1])+' · '+link(q,labels[2])+'</p></details>'
 }))
 return '<h2 id="lodgements-2025-26">'+title+'</h2><p>'+example+'</p><p>'+note+'</p>'+tables.join('\n')+'<p>Department of Home Affairs · DA 26/08/00483 · '+link(32,zh?'统计说明':'Notes')+'</p>'
}
