import fs from 'node:fs'
import path from 'node:path'
import {types,groups,sections} from '../../pte/practice/model.mjs'
import {examples} from './pte-examples.mjs'

const root='/pte/practice/',origin='https://reway.com.au'
const skills=groups.map(x=>x.toLowerCase())
const plan=[
 ['把听懂和说清楚分开练','先用 RA 朗读热身，录下第一遍。再选 RS，听完再开口。最后用 DI 练习连续表达，回听时只记录一处最影响理解的停顿。','如果长句容易掉词，从 RS 开始。想练习整理多人观点，选择 SGD。需要练习请求和协商，选择 RTS。'],
 ['从一句话到一篇文章','用 SWT 练习压缩信息。先圈出作者的结论，再保留一个必要条件。转到 WE 后，把同一个观点展开成理由和例子。','经常写出不完整的句子，先练 SWT。容易偏题，先给 WE 的每一段写一句提纲，再对照题目逐段检查。'],
 ['在段落里找线索','先用下拉填空检查词性，再练拖拽填空辨别搭配。做段落排序时把代词和它指向的对象连起来，最后做一道阅读单选。','选词犹豫时练两类填空。读懂单句却抓不到上下文时选 RO。容易混淆作者观点和例子时选阅读单选或多选。'],
 ['先听细节，再听整段','先做一次 WFD，按意群写下听到的内容。再做听力填空，检查词尾。最后听一段 SST，只记主题、转折和结论。','听得懂却拼不对时选 WFD 或听力填空。需要跟读文本时选 HIW。想练习归纳主旨时选 SST 或 HCS。']
]
const subject=i=>root+skills[i]+'/'
const route=t=>subject(t.section)+examples[t.code][0]+'/'
const link=(url,label)=>'<a href="'+url+'">'+label+'</a>'
const hubs=skills.map((k,i)=>({url:subject(i),key:k,label:sections[i],name:'PTE '+sections[i]+'免费练习',en:groups[i],i}))
const mock={url:root+'mock-test/',key:'mock',label:'模拟考试',name:'PTE Academic 免费模拟考试',en:'Mock Test',i:4}
export const tasks=types.map(t=>({url:route(t),key:t.code,label:t.cn,name:'PTE '+t.code+' '+t.cn+'练习',en:t.name,i:t.section,t}))
export const pages=[...hubs,mock,...tasks]
const chart='<figure><figcaption>Bicycle arrivals · campus gate</figcaption>'+[18,42,30].map((n,i)=>'<div class="barline">'+(8+i)+':00 <span style="width:'+n*1.5+'%"></span> '+n+'</div>').join('')+'</figure>'
const cards=rows=>'<div class="task-cards">'+rows.map(x=>link(x.url,'<small>'+x.key+' ↗</small><strong>'+x.label+'</strong>'+x.en)).join('')+'</div>'
const all=[...hubs,mock]
export function buildPractice(site){
 const studio=fs.readFileSync(path.join(site,root,'index.html'),'utf8').replaceAll('\r\n','\n')
 const header=studio.match(/<header[\s\S]*?<\/header>/)[0],footer=studio.match(/<footer[\s\S]*?<\/footer>/)[0]
 for(const p of pages){
  const {i,t,name,url,key,en}=p
  const part=tasks.filter(x=>x.i===i&&x!==p)
  let intro,body,aside
  if(t){
   const [,topic,strategy,prompt,audio,tip]=examples[key]
   intro=strategy
   body='<h2>试一题</h2><p>Reway 原创短练习 · '+(audio?'请先听示范，再作答。':'尝试独立作答后再看提示。')+'</p>'+
    '<div lang="en" class="prompt">'+prompt+'</div>'+(key==='DI'?chart:'')+
    (audio?'<button type="button" id="play" hidden>▶ 播放英语示范</button><span role="status" id="voice"></span><details><summary>查看听力原文</summary><p lang="en">'+audio+'</p></details>':'')+
    '<details><summary>自查提示</summary><p>'+tip+'</p></details>'
   aside='<h2>题库作答要求</h2><p lang="en">'+t.task+'</p>'+link('/pte/guide/#'+skills[i]+'-topic-'+topic,'查看'+t.cn+'答题指南 →')
  }else if(p===mock){
   intro='选择短卷熟悉四科题型，或用全长卷练习时间分配。也可以自选题型，集中练习最容易超时的部分。'
   body='<h2>哪一套适合今天？</h2><h3>全题型体验</h3><p>每种题型各练一题。第一次使用时，重点熟悉录音、选项和换题操作。</p><h3>全长演练</h3><p>预留一段不受打扰的时间。阅读和听力要分配整组时间，遇到难题时先看剩余时间再决定是否继续。</p><h3>自选组卷</h3><p>选择想加强的题型和题数。例如把听力填空和听写放在一起，观察自己在连续输入时是否容易漏掉词尾。</p>'
   aside='<h2>开考前</h2><p>接好耳机，检查麦克风权限，关闭其他播放声音的页面。访客交卷后没有分数，需要批改请在开始前登录。</p>'+link('/pte/exam/','阅读考试指南 →')
  }else{
   const [title,steps,choice]=plan[i]
   intro=choice
   body='<h2>'+title+'</h2><p>'+steps+'</p>'
   aside='<h2>练完怎么复盘？</h2><p>'+['回听两遍，第一遍听是否表达完整，第二遍再听停顿和重音。','把每句话的主语和谓语标出来，再检查论点是否直接回答问题。','标出支持选项的原句，找出误导你的近义词或范围变化。','对照听力原文，把没听清、没记住和拼错的词分开记录。'][i]+'</p>'+link('/pte/guide/#'+skills[i],'查看'+sections[i]+'答题指南 →')
  }
  const title=name+' | '+en+' | Reway',desc=intro+' 免登录在线练习，登录后可批改和保存记录。'
  const crumbs=[['PTE Academic',root],...(t?[[sections[i],subject(i)]]:[]),[p.label,url]]
  const data={'@context':'https://schema.org','@graph':[{'@type':'WebPage',name:title,url:origin+url,description:desc,inLanguage:'zh-CN'},{'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,path],j)=>({'@type':'ListItem',position:j+1,name,item:origin+path}))}]}
  const html=`<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${origin+url}">
<meta property="og:type" content="website"><meta property="og:url" content="${origin+url}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:image" content="${origin}/assets/paper/coach-share.jpg">
<script type="application/ld+json">${JSON.stringify(data)}</script>
<link rel="icon" href="/assets/favicon.png"><link rel="stylesheet" href="${root}studio.css?v=paper9">
<link rel="stylesheet" href="/paper.css?v=paper2"><link rel="stylesheet" href="${root}topics.css?v=1">
<script defer src="/nav.js?v=2"></script><script defer src="${root}topics.js?v=1"></script>
<script defer src="/public-count.js?v=2"></script></head>
<body id="top">${header}
<main class="topic topic-${i}">
<nav aria-label="面包屑">${crumbs.map(([n,u])=>u===url?n:link(u,n)).join(' / ')}</nav>
<div class="intro"><div><strong lang="en">${en}</strong><h1>${name}</h1><p>${intro}</p></div>
<div><a class="begin" href="${root}#${key}">${t?'进入 '+key+' 题库':p===mock?'选择模拟试卷':'开始'+p.label+'练习'} →</a>
<p>免费作答 · 免登录<br>访客刷新后记录清除。需要批改和保存，请先登录。</p></div></div>
<div class="lesson"><article>${body}</article><aside>${aside}</aside></div>
${part.length?'<h2>'+sections[i]+(t?'其他题型':'全部题型')+'</h2>'+cards(part):''}
<h2>四科练习与模考</h2>${cards(all.filter(x=>x!==p))}
</main>${footer}</body></html>\n`
  fs.mkdirSync(path.join(site,url),{recursive:true})
  fs.writeFileSync(path.join(site,url,'index.html'),html)
 }
}
