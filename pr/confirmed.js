import {reviewFlags} from './record-check.js'
export function proposals(p){
 const study=p.study||'',duties=p.duties||''
 const values=[]
 const offer=(key,value,label,source)=>values.push({key,value,label,source})
 const degrees=[['Bachelor',/\b(?:master|bachelor|doctorate|phd)(?:'s)?\b|硕士|碩士|学士|學士|博士/i,'本科或以上'],['Diploma',/\b(?:advanced )?diploma\b/i,'Diploma'],['Certificate IV',/Certificate IV\b/i,'Certificate IV'],['Certificate III',/Certificate III\b/i,'Certificate III']]
 const degree=degrees.find(([,pattern])=>pattern.test(study))
 if(degree&&!/incomplete|partial transcript|缺页|缺頁|未完成|在读|在學/i.test(study))offer('degree',degree[0],'预估学历为'+degree[2]+'（请确认已取得及等值层级）',study.match(degree[1])[0])
 const hours=[...duties.matchAll(/(?:每[週周]\s*(\d+(?:\.\d+)?)\s*(?:小时|小時)|(\d+(?:\.\d+)?)\s*(?:paid\s+)?(?:hours?|hrs?)\s*(?:per\s+week|\/\s*week|weekly))/gi)]
 const h=hours.map(m=>m[1]||m[2])
 if(new Set(h).size===1&&+h[0]>0&&+h[0]<=168&&/paid|有薪|带薪|帶薪/i.test(duties)&&!/unpaid|不固定|未列每|无薪|無薪/i.test(duties))offer('gate_ACS_hours',h[0],'确认所有申报段最低带薪周工时为 '+h[0],hours[0][0])
 return values
}
export function offerFacts(form){
 const panel=document.getElementById('recordFacts')
 const p=Object.fromEntries(new FormData(form))
 panel.replaceChildren()
 panel.hidden=!p.duties&&!p.study
 if(panel.hidden)return
 const heading=document.createElement('strong')
 heading.textContent='已填资料 · 核对后采用'
 panel.append(heading)
 const note=document.createElement('p')
 note.textContent='仅按已填原文提示。未确认的学历、工作时间和成绩不会自动计入积分。'
 panel.append(note)
 for(const message of reviewFlags([p.study,p.duties,p.other].join('\n'),[{key:'duties',text:p.duties||''}])){
  const item=document.createElement('p');item.className='warn';item.textContent=message;panel.append(item)
 }
 for(const f of proposals(p)){
  const input=form.elements[f.key]
  if(!input||input.disabled||input.value)continue
  const btn=document.createElement('button')
  btn.type='button';btn.className='quiet';btn.textContent=f.label+' · 原文「'+f.source+'」'
  btn.onclick=()=>{
   input.value=f.value
   input.dispatchEvent(new Event('input',{bubbles:true}))
   input.scrollIntoView({block:'center'})
  }
  panel.append(btn)
 }
}
