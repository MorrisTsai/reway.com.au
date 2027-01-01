const menu=document.querySelector('.menu-toggle')
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(document.querySelector('.site-nav').classList.toggle('is-open'))))
const play=document.querySelector('#play')
if(play&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
 const synth=window.speechSynthesis,statusText=document.querySelector('#voice')
 let current
 function stop(){
  current=null
  synth.cancel()
  play.textContent='▶ 播放英语示范'
 }
 play.hidden=false
 play.onclick=()=>{
  if(current)return stop()
  const speech=new SpeechSynthesisUtterance(document.querySelector('article details p').textContent)
  current=speech
  speech.lang='en-AU'
  speech.rate=.95
  speech.onend=()=>{if(current===speech)stop()}
  speech.onerror=()=>{
   if(current!==speech)return
   stop()
   statusText.textContent=' 设备无法朗读，请展开听力原文。'
  }
  statusText.textContent=''
  play.textContent='■ 停止播放'
  synth.speak(speech)
 }
 window.addEventListener('pagehide',()=>{if(current)stop()})
}
