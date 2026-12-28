import {createHash} from 'node:crypto'

// Only use published page content. File timestamps change on checkout and deployment.
export function revision(html,previous,today=new Date().toISOString().slice(0,10)){
 const all=(selector,attr)=>html.querySelectorAll(selector).map(n=>attr?n.getAttribute(attr):n.text.replace(/\s+/g,' ').trim())
 const content=[
  all('title'),all('meta[name="description"]','content'),
  all('main').length?all('main'):all('body'),
  all('a[href]','href'),all('img','alt'),all('img','src'),
  html.querySelectorAll('script[type="application/ld+json"]').map(n=>JSON.parse(n.rawText))
 ]
 const hash=createHash('sha256').update(JSON.stringify(content)).digest('hex')
 if(previous?.hash!==hash)return {date:today,hash}
 const {date}=previous
 if(!/^\d{4}-\d\d-\d\d$/.test(date)||date>today||new Date(date).toISOString().slice(0,10)!==date)
  throw Error('Invalid page revision date '+date)
 return previous
}
