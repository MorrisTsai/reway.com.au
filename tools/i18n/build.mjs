// Writes /<language>/… pages from the source pages and the files in i18n/<language>/.
//   node tools/i18n/build.mjs
import fs from 'node:fs'
import path from 'node:path'
import {parse} from 'node-html-parser'
import {languages,pages} from '../../i18n/languages.js'
import {translator,spaced,inline,cjk} from '../../i18n/translate.js'
import {site,attrs,htmlOptions} from './extract.mjs'
const origin='https://reway.com.au'
const catalogs={'/':'site','/privacy.html':'site','/terms.html':'site','/account/':'site account services','/account/report.html':'site account pr data services','/pr/':'site pr data services','/migration/':'site library data cases services'}
const file=page=>page.endsWith('/')?page.slice(1)+'index.html':page.slice(1)
const load=code=>Object.assign({},...fs.readdirSync(path.join(site,'i18n',code)).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(site,'i18n',code,f),'utf8'))))
const block=(name,body)=>`<!-- ${name}:start -->${body}<!-- ${name}:end -->`
const between=name=>new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`)
const alternates=page=>block('languages-head',`<meta name="i18n" content="${catalogs[page]}">${page.includes('account')?'':languages.map(l=>`<link rel="alternate" hreflang="${l.code}" href="${origin+l.path+page}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${origin+page}">`}<script type="module" src="/i18n/i18n.js"></script>`)
const switcher=(page,current)=>block('languages',languages.filter(l=>l!==current).map(l=>`<a class="language-link" data-language href="${l.path+page}" hreflang="${l.code}" lang="${l.code}">${l.name}</a>`).join(''))
const mark=(html,page,l)=>{
 for(const name of ['languages-head','languages'])if(!between(name).test(html))throw Error(page+' needs <!-- '+name+':start --><!-- '+name+':end -->')
 return html.replace(between('languages-head'),()=>alternates(page)).replace(between('languages'),()=>switcher(page,l))
}
const enc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const marks=/[、，。；：（）「」]/
let missing=0
for(const page of pages){
 const source=path.join(site,file(page)),before=fs.readFileSync(source,'utf8')
 const text=mark(before,page,languages[0])
 if(text!==before)fs.writeFileSync(source,text)
 for(const l of languages.slice(1)){
  const entries=load(l.code),t=translator(entries,l.code),root=parse(mark(text,page,l),htmlOptions)
  const tr=s=>{const r=t(s);if(cjk.test(r)&&!entries[s.replace(/\s+/g,' ').trim()]){missing++;console.log(l.code+' '+page+' missing: '+s.trim().slice(0,90))}return r}
  const input=mark(text,page,l),edits=[]
  const near=n=>n&&(n.nodeType===3?n.text:n.tagName==='BR'?'x':n.nodeType===1&&inline.has(n.tagName)?n.text||'x':'')
  const side=(n,by)=>n.parentNode.childNodes[n.parentNode.childNodes.indexOf(n)+by]
  const url=v=>{
   if(!v||/^(#|[a-z]+:|\/\/)/i.test(v))return v
   const u=new URL(v,origin+page),p=u.pathname.replace(/index\.html$/,'')
   const own=path.join('i18n',l.code,path.basename(p))
   if(/\.txt$/.test(p)&&fs.existsSync(path.join(site,own)))return '/'+own.replaceAll('\\','/')
   return (pages.includes(p)?l.path+p:u.pathname)+u.search+u.hash
  }
  // Changes attributes inside one opening tag and leaves the rest of the page exactly as written.
  const change=(node,values)=>{
   const start=node.range[0],open=input.slice(start).match(/^<[^\s>]+(?:"[^"]*"|'[^']*'|[^'">])*>/)[0]
   let tag=open
   for(const [k,v] of Object.entries(values)){
    const q=enc(v).replace(/"/g,'&quot;'),re=new RegExp('(\\s'+k+'=)(?:"[^"]*"|\'[^\']*\')')
    tag=re.test(tag)?tag.replace(re,(_,x)=>x+'"'+q+'"'):tag.replace(/\s*\/?>$/,e=>' '+k+'="'+q+'"'+e)
   }
   if(tag!==open)edits.push([start,start+open.length,tag])
  }
  const inside=(node,s)=>{const [,open]=input.slice(node.range[0]).match(/^(<(?:"[^"]*"|[^">])*>)/),end=input.indexOf('</script>',node.range[0]);edits.push([node.range[0]+open.length,end,s])}
  const walk=(node,context='')=>{
   if(node.nodeType===3){if(cjk.test(node.text)||marks.test(node.text)){const own=entries[context+node.text.trim()];edits.push([...node.range,enc(spaced(node.text,context&&own||tr(node.text),near(side(node,-1)),near(side(node,1))))])}return}
   if(node.nodeType!==1)return
   if(node.tagName==='SCRIPT'){
    if(node.getAttribute('type')==='importmap')inside(node,node.text.replaceAll('"./','"'+page))
    if(node.getAttribute('type')==='application/ld+json')inside(node,JSON.stringify(JSON.parse(node.text),(k,v)=>typeof v==='string'&&cjk.test(v)?tr(v):v))
    if(node.hasAttribute('src'))change(node,{src:url(node.getAttribute('src'))})
    return
   }
   if(node.hasAttribute('data-language'))return
   const set={},get=k=>node.getAttribute(k)
   for(const a of [...attrs,...(node.tagName==='META'?['content']:[])])if(cjk.test(get(a)||''))set[a]=tr(get(a))
   if(node.tagName==='OPTION'){
    if(node.closest('datalist')&&cjk.test(get('value')||''))set.value=tr(get('value'))
    else if(!node.hasAttribute('value')&&cjk.test(node.text))set.value=node.text.trim()
   }
   if(get('rel')!=='alternate')for(const a of ['href','src','action'])if(node.hasAttribute(a)&&url(get(a))!==get(a))set[a]=url(get(a))
   if(node.tagName==='HTML')set.lang=l.code
   if(get('rel')==='canonical')set.href=origin+l.path+page
   if(get('property')==='og:url')set.content=origin+l.path+page
   if(get('property')==='og:locale')set.content=l.og
   change(node,set)
   const next=node.hasAttribute('data-text')?get('data-text')+':':context
   node.childNodes.forEach(n=>walk(n,next))
  }
  root.childNodes.forEach(n=>walk(n))
  let output=input
  for(const [from,to,s] of edits.sort((a,b)=>b[0]-a[0]))output=output.slice(0,from)+s+output.slice(to)
  const target=path.join(site,l.path.slice(1),file(page))
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.writeFileSync(target,output)
 }
}
const open=pages.filter(p=>!p.includes('account')&&!/privacy|terms/.test(p))
fs.writeFileSync(path.join(site,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${languages.flatMap(l=>open.map(p=>`  <url><loc>${origin+l.path+p}</loc></url>`)).join('\n')}
</urlset>
`)
console.log(`${pages.length} pages × ${languages.length-1} language(s), ${missing} missing`)
if(missing)process.exitCode=1
