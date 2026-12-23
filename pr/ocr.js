import {packages} from './tra-units.js'
// Require a single named qualification and a unique catalogue unit. Keep
// every result marker unchanged, including CT, RPL and negative results.
const catalogueUnits=new Set(Object.values(packages).flatMap(p=>Object.keys(p.units)))
const variants=id=>{
 const options=new Set()
 for(const [i,char] of [...id].entries()){
  const digit=char==='O'?'0':char==='I'||char==='L'?'1':''
  if(!digit)continue
  const prefix=id.slice(0,i),tail=id.slice(i+1)
  if(!/^[A-Z]{2,10}\d*$/.test(prefix)||!/^\d*[A-Z]?$/.test(tail))continue
  options.add(prefix+digit+tail)
  if(tail.startsWith(digit))options.add(prefix+tail)
 }
 return options
}
export function scanUnitHints(text){
 const ids=new Set(text.toUpperCase().match(/\b(?:[A-Z]{3}\d{5}|\d{5}VIC)\b/g)?.filter(id=>Object.hasOwn(packages,id)))
 if(ids.size!==1)return []
 const [qualification]=ids,pack=packages[qualification]
 const lines=text.split(/\r?\n/).map(v=>v.trim())
 const counts=new Map(),suggestions=[]
 for(const line of lines){
  const m=/^([A-Z]{2,10}[A-Z0-9]{2,8})([\s:|,;-]+.+)$/i.exec(line)
  if(!m)continue
  const id=m[1].toUpperCase()
  if(catalogueUnits.has(id)){
   counts.set(id,(counts.get(id)||0)+1)
   continue
  }
  const candidates=[...variants(id)].filter(v=>Object.hasOwn(pack.units,v))
  for(const v of candidates)counts.set(v,(counts.get(v)||0)+1)
  if(candidates.length!==1)continue
  const [value]=candidates
  suggestions.push({kind:'unit',qualification,id,value,line,replacement:value+m[2]})
 }
 return suggestions.filter(h=>counts.get(h.value)===1)
}
export function applyUnitHint(text,hint){
 const selected=scanUnitHints(text).find(h=>h.line===hint.line&&h.qualification===hint.qualification&&h.value===hint.value)
 if(!selected)return text
 return text.split('\n').map(v=>v.trim()===selected.line?v.replace(selected.line,selected.replacement):v).join('\n')
}
// All assets are served from this site. No document or OCR text leaves the browser.
const root=new URL('./vendor/ocr/',import.meta.url)
// A bilingual scan may lose the digit immediately after a CJK title.
// A second local read can suggest a value. Never merge its free text.
const unit=/^([A-Z]{2,9}\d{2,6}[A-Z]?)\s+/i
const missing=/^([A-Z]{2,9}\d{2,6}[A-Z]?\s+.*[\p{Script=Han}])(\s+credits?\s+(HD|DN|CR|PS|PASS|FAIL|[A-FP][+-]?))$/iu
const number=/\s(\d{1,3}(?:\.\d{1,2})?)\s+credits?\s+(HD|DN|CR|PS|PASS|FAIL|[A-FP][+-]?)$/i
const rows=text=>text.split(/\r?\n/).map(line=>line.trim())
const code=s=>s.match(unit)?.[1]?.toUpperCase()
export function scanCreditHints(primary,secondary){
 const candidates=Object.groupBy(rows(secondary),code)
 const hints=[]
 for(const group of Object.values(Object.groupBy(rows(primary),code))){
  if(group.length!==1)continue
  const line=group[0],m=line.match(missing)
  if(!m)continue
  const id=code(line),alternate=candidates[id]||[]
  const n=alternate.length===1&&alternate[0].match(number)
  const value=n&&n[2].toUpperCase()===m[3].toUpperCase()&&+n[1]>0?n[1]:''
  hints.push({line,id,value,replacement:value?m[1]+' '+value+m[2]:''})
 }
 return hints
}
export function applyCreditHint(text,hint){
 const lines=text.split('\n')
 const matches=lines.filter(v=>code(v.trim())===hint.id)
 if(!hint.value||matches.length!==1||matches[0].trim()!==hint.line)return text
 return lines.map(v=>v.trim()===hint.line?hint.replacement:v).join('\n')
}
// Only strip decorative rules at page edges, before page/line mapping.
export function cleanScanPage(text){
 const lines=text.split(/\r?\n/)
 const first=lines.findIndex(s=>s.trim())
 const last=lines.findLastIndex(s=>s.trim())
 if(first<0)return text
 const rule=line=>{
  const s=line.replace(/\s/g,'')
  if(s.length<16||!/^[a-zA-Z.,=_~|—–-]+$/.test(s))return false
  if(!/[a-zA-Z]/.test(s))return true
  const letters=s.replace(/[^a-zA-Z]/g,'')
  return letters.length>=12&&new Set(letters).size<=3&&[...new Set(letters)].some(c=>letters.split(c).length-1>=letters.length*.65)
 }
 if(rule(lines[last]))lines[last]=''
 if(rule(lines[first]))lines[first]=''
 const header=lines.findIndex(s=>s.trim())
 if(header>=0)lines[header]=lines[header].replace(/^\s*\(=\)\s+(?=.*\b(?:University|College|Institute|School|Academy)\b)/i,'')
 return lines.join('\n').trim()
}
export async function openOCR(language){
 if(!['eng','chi_sim+eng','chi_tra+eng'].includes(language))throw Error('识别语言不支持')
 const {default:ocr}=await import('./vendor/ocr/tesseract.esm.min.js')
 const worker=await ocr.createWorker(language,1,{
  workerPath:new URL('worker.min.js',root).href,workerBlobURL:false,
  corePath:new URL('tesseract-core-lstm.wasm.js',root).href,
  langPath:root.href.slice(0,-1),cacheMethod:'none'
 })
 let secondary
 return {
  async read(canvas,status=()=>{}){
   const {data}=await worker.recognize(canvas)
   if(!data.text.trim()||data.confidence<35)throw Error('识别不清，请改用清晰扫描件或粘贴正文')
   const text=cleanScanPage(data.text).replace(/(?<=\p{Script=Han})[ \t]+(?=\p{Script=Han})/gu,'')
   if(language!=='eng'&&rows(text).some(v=>missing.test(v))){
    status('正在本机复核缺失的学分')
    let other=''
    try{
     secondary??=await openOCR('eng')
     other=await secondary.read(canvas)
    }catch{/* Retain the first read and request manual review. */}
    status('请对照成绩单复核学分',scanCreditHints(text,other))
   }
   return text
  },
  close:()=>Promise.all([worker.terminate(),secondary?.close()])
 }
}
export async function imageText(file,language,status){
 status('正在本机识别图片')
 const bitmap=await createImageBitmap(file)
 const canvas=document.createElement('canvas')
 try{
  const ratio=Math.min(1,2600/Math.max(bitmap.width,bitmap.height))
  canvas.width=Math.ceil(ratio*bitmap.width);canvas.height=Math.ceil(ratio*bitmap.height)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
  const worker=await openOCR(language)
  try{return await worker.read(canvas,status)}finally{await worker.close()}
 }finally{bitmap.close();canvas.width=canvas.height=0}
}
