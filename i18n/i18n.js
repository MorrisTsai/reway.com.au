// Shows the page in the language of its address (/en/… is English, no prefix is the source language).
// Site code keeps working with its own text; translation happens when text reaches the page, so
// assessment rules never depend on the reader's language. See README.md.
import {languages,pages} from './languages.js'
import {translator,spaced,inline,cjk} from './translate.js'
const source=languages[0]
const language=languages.find(l=>l.path&&(location.pathname+'/').startsWith(l.path+'/'))||source
export const lang=language.code
export const translated=language!==source
export const locale=lang==='en'?'en-AU':lang
// Sync before translation requests so opening a language link in a new tab keeps the section.
function readingRoomHash(hash){
 const [path,query]=hash.split('?')
 if(/^#\/(?:library|about|bookmarks|find|ask|cases|guide|textbook)$/.test(path))return path
 if(/^#\/(?:guide|textbook|case|book)\/[\w.-]+$/.test(path))return path
 if(!/^#\/(?:read|chapter|lookup|visa)\/[\w.-]+\/[\w.-]+$/.test(path))return ''
 // Only carry section navigation, never search text or callback parameters.
 const params=new URLSearchParams()
 for(const [key,value] of new URLSearchParams(query)){
  if((key==='mode'&&value==='chapter')||(key==='focus'&&value==='section')||
    (['block','sub'].includes(key)&&/^[\w.()-]+$/.test(value)))params.set(key,value)
 }
 return params.size?path+'?'+params:path
}
function syncLanguageSection(){
 const hash=pagePath==='/migration/'?readingRoomHash(location.hash):location.hash
 for(const a of document.querySelectorAll('a[data-language]')){
  if(a.hash!==hash)a.hash=hash
 }
}
const pagePath=location.pathname.slice(language.path.length)
if(pagePath==='/migration/' || translated && pages.includes(pagePath) && /^\/(?:$|pte\/|faq\/|points\/|anzsco\/)/.test(pagePath)){
 syncLanguageSection()
 window.addEventListener('hashchange',syncLanguageSection)
 window.addEventListener('pageshow',syncLanguageSection)
 document.addEventListener('click',e=>{if(e.target.closest?.('a[data-language]'))syncLanguageSection()})
}else{
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[data-language]');if(a&&location.hash)a.hash=location.hash})
}
const attributes=['aria-label','title','placeholder','alt','data-drop-label','label']
let run=s=>s
if(translated){
 document.documentElement.lang=lang
 const names=(document.querySelector('meta[name="i18n"]')?.content||'site').split(' ')
 const files=await Promise.all(names.map(n=>fetch(new URL(lang+'/'+n+'.json',import.meta.url),{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}))))
 run=translator(Object.assign({},...files),lang)
}
// One string. In the source language it comes back unchanged.
export const t=s=>translated&&typeof s==='string'?run(s):s
// Every string inside data that is about to be searched or turned into links.
export const localize=o=>!translated?o:typeof o==='string'?run(o):Array.isArray(o)?o.map(localize):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,localize(v)])):o
// Law data carries the official English next to a Chinese translation. Other languages show the official text.
export function official(o){
 if(!translated||!o||typeof o!=='object')return o
 if(Array.isArray(o)){o.forEach(official);return o}
 for(const [chinese,english] of [['titleZh','title'],['contextZh','context'],['documentZh','document'],['zh','en' in o?'en':'title']])if(typeof o[chinese]==='string'&&typeof o[english]==='string')o[chinese]=o[english]
 Object.values(o).forEach(official)
 return o
}
// The same page address in the current language.
export function localUrl(href){
 if(!translated||!href?.startsWith('/')||href.startsWith('//')||href.startsWith(language.path+'/'))return href
 return pages.includes(href.replace(/[?#].*/,'').replace(/index\.html$/,''))?language.path+href:href
}
// What the site's own code called a text node before it was translated.
const original=new WeakMap()
export const sourceText=node=>{const n=node?.nodeType===3?node:node?.firstChild;return n&&original.get(n)?.now===n.data?original.get(n).source:node?.textContent}
const near=node=>node&&(node.nodeType===3?node.data:node.nodeType===1&&inline.has(node.tagName)?node.textContent:'')
const beside=(node,side)=>node[side]||(inline.has(node.parentElement.tagName)?node.parentElement[side]:null)
function text(node){
 const parent=node.parentElement
 if(!(cjk.test(node.data)||/[、，。；：（）「」]/.test(node.data))||!parent||/^(SCRIPT|STYLE|TEXTAREA)$/.test(parent.tagName)||parent.closest('[translate="no"]'))return
 const was=node.data
 // An option without a value uses its text as the value, so keep the value the code expects.
 if(parent.tagName==='OPTION'&&!parent.hasAttribute('value'))parent.setAttribute('value',parent.text)
 const context=parent.closest('[data-text]')?.dataset.text
 const key=context&&context+':'+was.trim(),own=key&&run(key)
 const result=own&&!cjk.test(own)?own:run(was)
 if(cjk.test(result)&&!parent.closest('[data-language]'))(window.untranslated??=new Set).add(was.trim())
 const now=spaced(was,result,near(beside(node,'previousSibling')),near(beside(node,'nextSibling')))
 if(now===was)return
 original.set(node,{source:was,now})
 node.data=now
}
function element(e){
 for(const a of attributes){const v=e.getAttribute(a);if(v&&cjk.test(v)){const r=run(v);if(r!==v)e.setAttribute(a,r)}}
 if(e.localName==='a'&&!e.hasAttribute('data-language')){const h=e.getAttribute('href'),r=localUrl(h);if(r!==h)e.setAttribute('href',r)}
}
function walk(root){
 if(root.nodeType===3)return text(root)
 if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return
 if(root.nodeType===1)element(root)
 const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT)
 while(w.nextNode())w.currentNode.nodeType===3?text(w.currentNode):element(w.currentNode)
}
if(translated){
 new MutationObserver(list=>{
  for(const m of list)if(m.type==='childList'){for(const n of m.addedNodes)if(n.isConnected)walk(n)}
   else if(m.type==='characterData')text(m.target)
   else element(m.target)
 }).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:[...attributes,'href']})
 walk(document)
 document.title=run(document.title)
 const ask=window.confirm.bind(window),tell=window.alert.bind(window)
 window.confirm=s=>ask(run(String(s)));window.alert=s=>tell(run(String(s)))
}
