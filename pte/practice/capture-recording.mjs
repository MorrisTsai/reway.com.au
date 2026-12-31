// Only accept a completed recording after a requested stop. A failed
// capture can deliver partial chunks before its error or final stop event.
export function captureRecording(rec,timeout=5000){
 const chunks=[]
 let settle,stopping=false,finished=false,watch
 const done=new Promise(resolve=>{settle=resolve})
 function finish(blob){
  if(finished)return
  finished=true
  clearTimeout(watch)
  rec.ondataavailable=rec.onstop=rec.onerror=null
  settle(blob)
 }
 rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)}
 rec.onerror=()=>finish(null)
 rec.onstop=()=>finish(stopping&&chunks.length?new Blob(chunks,{type:rec.mimeType||'audio/webm'}):null)
 try{rec.start(300)}catch(err){finish(null);throw err}
 return {
  done,
  get state(){return finished?'inactive':stopping?'stopping':'recording'},
  stop(){
   if(finished||stopping)return
   if(rec.state==='inactive')return finish(null)
   stopping=true
   watch=setTimeout(()=>finish(null),timeout)
   try{rec.stop()}catch{finish(null)}
  }
 }
}
