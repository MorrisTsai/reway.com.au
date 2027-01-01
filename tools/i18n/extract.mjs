// Collects every Chinese string the site can show. Used by build.mjs and check.mjs.
// Text built with + or `...${x}` becomes one entry with {0}, {1}… so translators see whole sentences.
import fs from 'node:fs'
import path from 'node:path'
import {parse} from 'acorn'
import {ancestor} from 'acorn-walk'
import {parse as html} from 'node-html-parser'
export const site=path.resolve(import.meta.dirname,'../..')
export const cjk=/[\u3400-\u9fff]/
const ATTR='aria-label|title|placeholder|alt|data-drop-label'
export const attrs=ATTR.split('|')
// Which language file each part of the site goes to.
export const groups={
 site:{html:['index.html','visa/index.html','study/index.html','graduate/index.html','contact/index.html','anzsco/index.html','anzsco/261312-vs-261313/index.html','anzsco/511112/index.html','anzsco/511111/index.html','anzsco/241111/index.html','190-grants/index.html','190-grants/2025-26/index.html','491-grants/2025-26/index.html','189-grants/2025-26/index.html','points/index.html','faq/index.html','privacy.html','terms.html'],js:['script.js']},
 pte:{html:['pte/index.html','pte/guide/index.html','pte/exam/index.html'],js:['pte/guide.js']},
 account:{html:['account/index.html','account/report.html'],js:['account/account.js','account/client.js','account/report.js']},
 pr:{html:['pr/index.html'],dir:'pr'},
 library:{html:['migration/index.html'],dir:'migration'}
}
// Word lists for matching what people type or upload. Only the labels listed for a file are shown.
const matchingOnly=JSON.parse(fs.readFileSync(new URL('matching-only.json',import.meta.url),'utf8'))
const logicCalls=new Set(['includes','startsWith','endsWith','indexOf','lastIndexOf','test','match','matchAll','split','replace','replaceAll','has','querySelector','querySelectorAll','closest','RegExp'])
// Alternatives such as 'a|b|c' are search patterns, not sentences.
const wordList=s=>s.split('|').length>2||/[\u3400-\u9fff]{120}/.test(s)||s.split(' ').length>30&&!/[，。]/.test(s)&&cjk.test(s.split(' ')[25])||/\\[bsdw(]|\(\?[:!=<]/.test(s)
export const tidy=s=>s.replace(/\s+/g,' ').trim()
function pieces(text){
 // Runtime works on text nodes and attributes, so markup is cut away here too.
 const out=[]
 if(/<\/?[a-z][^>]*>?/i.test(text)){
  for(const m of text.matchAll(new RegExp('(?:'+ATTR+')="([^"]*)"','g')))out.push(m[1])
  text=text.replace(/<!--[\s\S]*?-->/g,'\u0000').replace(/<\/?[a-z][^<>]*(>|$)/gi,'\u0000').replace(/^[^<>\u0000]*">/,'\u0000')
  out.push(...text.split('\u0000'))
 }else out.push(text)
 return out.filter(s=>cjk.test(s)).map(s=>{
  const seen=new Map()
  s=s.replace(/&nbsp;/g,'\u00a0').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'")
  return tidy(s.replace(/\{(\d+)\}/g,(_,n)=>{if(!seen.has(n))seen.set(n,seen.size);return '{'+seen.get(n)+'}'}))
 })
}
export function fromJs(file){
 const code=fs.readFileSync(path.join(site,file),'utf8'),out=[]
 const ast=parse(code,{ecmaVersion:'latest',sourceType:'module'})
 const isPlus=n=>n?.type==='BinaryExpression'&&n.operator==='+'
 const flat=n=>isPlus(n)?[...flat(n.left),...flat(n.right)]:n.type==='TemplateLiteral'?n.quasis.flatMap((q,i)=>[{lit:q.value.cooked},...(n.expressions[i]?flat(n.expressions[i]):[])]):n.type==='Literal'&&typeof n.value==='string'?[{lit:n.value}]:[{hole:n}]
 const add=(node,parents)=>{
  const up=parents.at(-2)
  if(isPlus(up))return
  if(node.type==='TemplateLiteral'&&up?.type==='TaggedTemplateExpression')return
  // A nested template or string inside a bigger one was already flattened into it.
  if(up?.type==='TemplateLiteral')return
  let logic=false
  if(up?.type==='CallExpression'&&up.arguments.includes(node)){
   const c=up.callee,name=c.type==='MemberExpression'?c.property.name:c.name
   if(logicCalls.has(name)&&!(/^replace/.test(name)&&up.arguments[1]===node))logic=true
  }
  if(up?.type==='NewExpression'&&up.callee.name==='RegExp')logic=true
  if(up?.type==='BinaryExpression'&&/^[!=]==?$/.test(up.operator))logic=true
  if(up?.type==='SwitchCase'&&up.test===node)logic=true
  if(logic)return
  let k=0
  const text=flat(node).map(p=>'lit' in p?p.lit:'{'+k+++'}').join('')
  if(cjk.test(text))for(const s of pieces(text))out.push(s)
 }
 ancestor(ast,{Literal(n,_,p){if(typeof n.value==='string')add(n,p)},TemplateLiteral(n,_,p){add(n,p)},BinaryExpression(n,_,p){if(isPlus(n))add(n,p)},
  Property(n){const key=n.key.type==='Identifier'?n.key.name:n.key.value;if(!n.computed&&typeof key==='string'&&cjk.test(key))out.push(...pieces(key))}})
 return out
}
export function units(root,visit){
 const walk=node=>{
  for(const a of attrs)if(node.attributes?.[a]&&cjk.test(node.attributes[a]))visit('attr',node,a)
  if(['SCRIPT','STYLE'].includes(node.tagName)||node.hasAttribute?.('data-language'))return
  for(const c of node.childNodes)if(c.nodeType===3){if(cjk.test(c.text))visit('text',c)}else if(c.nodeType===1)walk(c)
 }
 walk(root)
}
export const htmlOptions={comment:true,blockTextElements:{script:true,style:true}}
// Build-time bilingual sections have their own data sources, not dictionary keys.
export function sourceTemplate(html){
 return html.replace(/<!-- (trends|directory|leaders|occupation-grants|other-grants|chart-download):start -->[\s\S]*?<!-- \1:end -->/g,'<!-- $1:start --><!-- $1:end -->')
  .replace(/<!-- schema:start -->[\s\S]*?<!-- schema:end -->\r?\n/,'')
  .replace(/^[ \t]*<meta (?:property="og:image:(?:type|width|height|alt)"|name="twitter:(?:card|image|image:alt)")[^>]*>\r?\n/gm,'')
}
// 404.html is a single hand-authored bilingual document, verified in seo-check.mjs.
export function fromHtml(file){
 // Question explanations have separate language-specific versions in build.mjs.
 const source=sourceTemplate(fs.readFileSync(path.join(site,file),'utf8'))
 const root=html(file==='pte/guide/index.html'?source.replace(/<!-- tip:[\w-]+ -->[\s\S]*?<!-- endtip -->/g,''):source,htmlOptions),out=[]
 units(root,(kind,node,a)=>{const own=kind==='text'&&node.parentNode.closest?.('[data-text]');out.push((own?own.getAttribute('data-text')+':':'')+tidy(kind==='attr'?node.getAttribute(a):node.text).replace(/^· (?=\d{4}–\d{2} 财年)/,''))})
 for(const m of root.querySelectorAll('meta[content]'))if(cjk.test(m.getAttribute('content')))out.push(tidy(m.getAttribute('content')))
 for(const o of root.querySelectorAll('datalist option[value]'))if(cjk.test(o.getAttribute('value')))out.push(o.getAttribute('value'))
 return out
}
// Text kept in data files. Occupation names are not here: other languages use the official ANZSCO name.
const read=f=>JSON.parse(fs.readFileSync(path.join(site,f),'utf8'))
function fromData(files){
 const out=[]
 const walk=o=>{if(typeof o==='string'){if(cjk.test(o))out.push([tidy(o),files.now])}else if(o&&typeof o==='object')for(const v of Object.values(o))walk(v)}
 for(const f of files){files.now=f;walk(read(f))}
 return out
}
// Messages sent by our own services. Their code sits next to this repository, so it is read only when present.
function fromServices(){
 const out=[],base=path.resolve(site,'..')
 const cs=path.join(base,'member-api/Program.cs')
 if(fs.existsSync(cs))for(const m of fs.readFileSync(cs,'utf8').matchAll(/\$?"((?:[^"\\]|\\.)*)"/g))if(cjk.test(m[1])&&!m[1].includes('\\n')&&!/验证码：|^Reway |^你的邮箱/.test(m[1])){let n=0;out.push([tidy(m[1].replace(/\{[^}]+\}/g,()=>'{'+n+++'}')),'member-api'])}
 for(const f of ['law-agent.js','visa-search.js','server.mjs']){const p=path.join(base,'law-search',f);if(fs.existsSync(p))for(const s of fromJs('../law-search/'+f))out.push([s,'law-search'])}
 return out
}
// Phrases that only exist once the page joins several pieces of text.
const phrases=JSON.parse(fs.readFileSync(new URL('phrases.json',import.meta.url),'utf8'))
export function extract(){
 const result={}
 for(const [name,g] of Object.entries(groups)){
  const map=new Map(),add=(list,file)=>{for(const s of list)if(cjk.test(s)&&!wordList(s)&&!map.has(s))map.set(s,file)}
  for(const f of g.html)add(fromHtml(f),f)
  const js=g.js||fs.readdirSync(path.join(site,g.dir)).filter(f=>f.endsWith('.js')).map(f=>g.dir+'/'+f)
  for(const f of js)add(matchingOnly[f]||fromJs(f),f)
  result[name]=map
 }
 const lists={data:fromData(['pr/evidence.json','pr/catalog.json','migration/data/catalog.json','migration/data/visa-catalogue.json']),cases:fromData(['migration/data/cases.json']),services:fromServices()}
 for(const [name,list] of Object.entries(lists)){
  result[name]=new Map()
  for(const [s,f] of list)if(!wordList(s)&&!result[name].has(s))result[name].set(s,f)
 }
 for(const [name,list] of Object.entries(phrases))for(const s of list)if(!result[name].has(s))result[name].set(s,'phrases.json')
 return result
}
