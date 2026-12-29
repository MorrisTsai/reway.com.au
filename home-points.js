// Rough points total on the home page: every ticked line adds a strip of paper to the pile.
const items=document.querySelector('#score-items'),stack=document.querySelector('#score-stack')
const label=document.documentElement.lang.startsWith('zh')?'分':'points'
function draw(){
 const ticked=[...items.querySelectorAll(':checked')]
 stack.replaceChildren(...ticked.map((box,i)=>{
  const strip=document.createElement('i')
  strip.textContent=box.value
  strip.style.cssText=`--v:${box.value};--n:${i};background-color:${box.dataset.colour}`
  return strip
 }))
 const total=document.createElement('strong'),unit=document.createElement('small')
 total.textContent=ticked.reduce((sum,box)=>sum+Number(box.value),0)
 unit.textContent=' '+label;total.append(unit);stack.append(total)
}
items.addEventListener('change',draw);draw()
