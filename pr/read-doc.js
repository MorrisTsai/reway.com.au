import {pageText,edgeNumbers} from './pdf-lines.js'
import {openOCR,imageText} from './ocr.js'
// A selectable footer or scanner watermark can sit above a full-page image.
// Ignore small logos. Keep the text layer for native text and searchable scans.
const pagination=/^(?:(?:page|p\.?)\s*)?\d{1,4}(?:\s*(?:of|\/)\s*\d{1,4})?$|^第\s*\d+\s*[頁页](?:\s*共\s*\d+\s*[頁页])?$/i
export async function needsScan(page,ops,text){
 if(!text.trim())return true
 const body=text.trim().split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!pagination.test(s))
 if(body.join('').length>180||body.length>4)return false
 const {fnArray,argsArray}=await page.getOperatorList()
 return fnArray.some((op,i)=>{
  const args=argsArray[i]
  const [w,h]=op===ops.paintImageXObject?[args?.[1],args?.[2]]:
   op===ops.paintInlineImageXObject?[args?.[0]?.width,args?.[0]?.height]:[0,0]
  return w>=400&&h>=400&&w*h>=400000
 })
}
export function scanText(text){
 return text.split(/\r?\n/).filter(line=>!pagination.test(line.trim())||/^\d+$/.test(line.trim())).join('\n')
}
export async function extract(file,language='eng',status=()=>{},onEdge=()=>{},onPage=()=>{}){
 const ext=file.name.toLowerCase().split('.').pop()
 if(file.size>12*1024*1024)throw Error('文件超过 12 MB')
 let text=''
 if(['png','jpg','jpeg'].includes(ext))text=await imageText(file,language,status)
 else if(ext==='txt')text=await file.text()
 else if(ext==='docx'){
  const {unzipSync}=await import('./vendor/zip.js')
  const entries=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>f.name==='word/document.xml'&&f.originalSize<12000000})
  if(!entries['word/document.xml'])throw Error('未找到可读正文')
  const xml=new DOMParser().parseFromString(new TextDecoder().decode(entries['word/document.xml']),'application/xml')
  text=Array.from(xml.getElementsByTagNameNS('*','p'),p=>p.textContent).join('\n')
 }else if(ext==='pdf'){
  const pdf=await import('./vendor/pdf.js')
  pdf.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.js',import.meta.url).href
  let ocr
  const task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true,stopAtErrors:true})
  try{
   const d=await task.promise
   if(d.numPages>60)throw Error('超过 60 页，请拆分文件')

   for(let i=1;i<=d.numPages;i++){
    const page=await d.getPage(i)
    const content=await page.getTextContent()
    let s=pageText(content.items)
    if(await needsScan(page,pdf.OPS,s)){
     status('本机识别第 '+i+' / '+d.numPages+' 页')
     ocr??=await openOCR(language)
     const {width,height}=page.getViewport({scale:1})
     const viewport=page.getViewport({scale:Math.min(3,2600/Math.max(width,height))})
     const canvas=document.createElement('canvas')
     canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
     await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
     try{s=scanText(await ocr.read(canvas,status));if(!s.trim())throw Error('扫描页未读到正文，请检查原件')}catch(e){throw Error('第 '+i+' 页 · '+e.message)}finally{canvas.width=canvas.height=0}
    }
    else{
     const edges=edgeNumbers(content.items,page.view)
     if(edges.length)onEdge({page:i,edges})
    }
    onPage(i,s)
    text+=s+'\n'
    page.cleanup()
   }
  }finally{await task.destroy();await ocr?.close()}
 }else throw Error('仅支持 PDF、DOCX、TXT、PNG 和 JPG')
 if(!text.trim()||text.includes('\uFFFD'))throw Error('无法可靠读取，请粘贴文字')
 if(text.length>150000)throw Error('文字过长，请拆分')
 return text
}
