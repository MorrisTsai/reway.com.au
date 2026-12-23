import {dateOnly} from './work-ledger.js'

// A PDF may store the whole date column after the job descriptions.
// Move only isolated ranges, only onto a unique aligned baseline.
// Do not reorder general text or transcript tables.
export function pageText(items){
 const original=items.map(o=>(o.str||'')+(o.hasEOL?'\n':' ')).join('')
 const lines=[]
 let row
 for(const token of items){
  if(!row){row={text:'',ref:null};lines.push(row)}
  if(token.str?.trim()&&!row.ref)row.ref=token
  row.text+=(token.str||'')+(token.hasEOL?'':' ')
  if(token.hasEOL)row=null
 }
 const dates=lines.filter(r=>dateOnly(r.text.trim()))
 if(dates.length<2)return original
 const horizontal=r=>r.ref?.transform&&Math.abs(r.ref.transform[1])<0.01&&r.ref.height>0
 // For a date rail spanning multiple work blocks, reconstruct reading order
 // even when multiple fragments (title, employer, location) share a line.
 const anchors=dates.filter(horizontal)
 if(anchors.length>=3&&anchors.length===dates.length&&
    lines.filter(r=>r.text.trim()).every(horizontal)&&
    anchors.slice(1).every((d,i)=>anchors[i].ref.transform[5]-d.ref.transform[5]>2*d.ref.height)&&
    Math.max(...anchors.map(d=>d.ref.transform[4]))-Math.min(...anchors.map(d=>d.ref.transform[4]))<5*anchors[0].ref.height){
  const sequence=lines.filter(r=>r.text.trim()).sort((a,b)=>b.ref.transform[5]-a.ref.transform[5])
  const output=[]
  for(const row of sequence){
   const last=output.at(-1)
   if(last&&Math.abs(last.y-row.ref.transform[5])<0.45*row.ref.height)last.parts.push(row)
   else output.push({y:row.ref.transform[5],parts:[row]})
  }
  return output.map(({parts})=>parts.sort((a,b)=>Number(dates.includes(b))-Number(dates.includes(a))||a.ref.transform[4]-b.ref.transform[4]).map(r=>r.text.trim()).join(' ')).join('\n')
 }
 const plans=new Map()
 for(const d of dates){
  if(!horizontal(d))continue
  const candidates=lines.filter(r=>!dates.includes(r)&&horizontal(r)&&r.text.trim().length>2&&
    Math.abs(r.ref.transform[5]-d.ref.transform[5])<=0.4*Math.min(d.ref.height,r.ref.height)&&
    Math.abs(r.ref.transform[4]-d.ref.transform[4])>2*d.ref.height)
  if(candidates.length===1)plans.set(d,candidates[0])
 }
 if(plans.size<2||new Set(plans.values()).size!==plans.size)return original
 const pairs=[...plans]
 if(pairs.some(([d,r],i)=>pairs.slice(i+1).some(([e,s])=>(lines.indexOf(r)-lines.indexOf(s))*(d.ref.transform[5]-e.ref.transform[5])>=0)))return original
 for(const [date,target] of plans){
  target.text=date.text.trim()+' '+target.text.trim()
  date.text=''
 }
 return lines.map(r=>r.text).join('\n')
}

// PDF text layers may end at the last visible glyph. Only flag numerical
// boundaries within one glyph of the crop box; don't guess missing digits.
export function edgeNumbers(items,view){
 if(!Array.isArray(view)||view.length!==4||!view.every(Number.isFinite))return []
 const [x0,y0,x1,y1]=view
 const lines=[]
 for(const token of items){
  const m=token.transform,t=String(token.str||'').trim()
  if(!m||!t||!(token.height>0&&token.width>0)||token.dir==='rtl')continue
  const [a,b,,,x,y]=m
  const len=Math.hypot(a,b)
  if(!len||Math.min(Math.abs(a),Math.abs(b))>len*.01)continue
  const margin=Math.min(12,token.height*.72)
  const start=Math.abs(a)>Math.abs(b)?a>0?x-x0:x1-x:b>0?y-y0:y1-y
  const end=(Math.abs(a)>Math.abs(b)?x1-x0:y1-y0)-start-token.width
  if(start+token.width<=0||end+token.width<=0)continue
  if((start<margin&&/^\d/.test(t))||(end<margin&&/\d[.,%]?$/.test(t))){
   lines.push({start:x,y,preview:t.length<=65?t:(start<margin?t.slice(0,60)+'…':'…'+t.slice(-60))})
  }
 }
 return lines
}
