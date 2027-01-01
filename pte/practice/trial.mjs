export const items=[
 {kind:'阅读填空',task:'选择最适合空格的动词。',
 passage:'To determine whether street trees cool the air, researchers placed sensors in shaded and unshaded locations. They took every reading at the same height to ___ the influence of this variable.',
 options:['predict','minimise','illustrate','estimate'],answer:1,
 why:'研究人员让传感器保持同一高度，是为了尽量减少高度对读数的影响。minimise 表示“尽量减少”。estimate 则是估算影响大小，需要比较不同高度。'},
 {kind:'阅读单选',task:'Which conclusion is supported by the study?',
 passage:'A library extended its opening hours during the exam period. Evening visits doubled, but the total number of visits per day remained unchanged. The library did not track individual visitors.',
 options:['A larger share of visits took place in the evening.','Twice as many students used the library.','Each visitor stayed longer.','More books were borrowed each day.'],answer:0,
 why:'晚间到访次数翻倍，全天总次数不变，所以晚间占比上升。visits 是到访次数，同一个人可能到访多次。原文没有记录人数、停留时间或借书量。'},
 {kind:'段落排序',task:'按上下文选择句子的正确顺序。',
 passage:'A. This difference disappeared when both groups received the same amount of water.\nB. A biologist grew two groups of seedlings in identical soil.\nC. After a week, the group watered daily was taller than the group watered twice a week.',
 options:['A → C → B','C → B → A','B → A → C','B → C → A'],answer:3,
 why:'B 首次引入两组幼苗，C 描述两组的高度差异，A 的 This difference 指代 C 中的差异，因此放在最后。'},
 {kind:'阅读填空',task:'选择能准确连接两句话的词语。',
 passage:'The new bus service reduced the average journey time by ten minutes. ___, passenger numbers fell because the last bus now left before the evening shift ended.',
 options:['For instance','Consequently','Nevertheless','Similarly'],answer:2,
 why:'行程缩短通常对乘客有利，实际客流却下降了。Nevertheless 表示转折。Consequently 表示因果，但原文说明客流下降的原因是末班车提前。'}
]
const labels='ABCD'
export function start(root){
 const panel=root.querySelector('.trial-body')
 panel.querySelector("[data-retry]").hidden=false
 let index=0,answers=[]
 function render(){
  const q=items[index],done=answers.length===items.length&&!q
  const score=answers.filter((v,i)=>items[i].answer===v).length
  if(done){
   document.dispatchEvent(new Event('reway-trial-finish'))
   panel.innerHTML=`<h3 tabindex="-1">答对 ${score} / ${items.length} 题</h3>
   <p>这是本次练习的正确题数，不能换算为 PTE 官方分数。</p>
   ${items.map((item,i)=>`<details><summary>第 ${i+1} 题 · ${item.kind} · ${item.answer===answers[i]?'答对':'复习'}</summary><p lang="en">${item.passage}</p><p>你的答案：${item.options[answers[i]]}。正确答案：${item.options[item.answer]}。</p><p>${item.why}</p></details>`).join('')}
   <div class="trial-actions"><button type="button" data-retry>再练一次</button><a href="/account/?next=practice&amp;from=reading-trial#register">注册会员，练习四科 →</a></div>`
  }else{
   panel.innerHTML=`<div class="trial-meter" aria-hidden="true">${items.map((it,i)=>`<span class="${i<=index?'filled':''}"></span>`).join('')}</div>
   <h3 tabindex="-1">第 ${index+1} / ${items.length} 题 · ${q.kind}</h3>
   <p class="trial-copy" lang="en">${q.passage}</p>
   <form><fieldset><legend>${q.task}</legend>
   ${q.options.map((opt,j)=>`<label><input required type="radio" name="pick" value="${j}"><b>${labels[j]}</b><span lang="en">${opt}</span></label>`).join('')}
   </fieldset><div role="status"></div><button type="submit">检查答案</button></form>`
   const form=panel.querySelector('form')
   form.onsubmit=e=>{
    e.preventDefault()
    if(answers.length>index){index++;render();return}
    const picked=Number(form.elements.pick.value)
    answers.push(picked)
    form.querySelector('fieldset').disabled=true
    const result=form.querySelector('[role=status]')
    result.innerHTML=`<strong>${picked===q.answer?'答对了':'再看一下'} · 正确答案 ${labels[q.answer]}　${q.options[q.answer]}</strong><p>${q.why}</p>`
    form.querySelector('button').textContent=index===items.length-1?'查看结果':'下一题 →'
   }
  }
  panel.querySelector('h3').focus()
 }
 root.addEventListener('click',e=>{
  if(e.target.closest('[data-retry]')){index=0;answers=[];render()}
 })
}
if(typeof document!=='undefined')start(document.querySelector('#free-reading'))
