import assert from 'node:assert/strict'

// curl --include can prefix the origin response with a proxy or informational block.
export function splitResponse(raw,route){
  let offset=0
  for(;;){
    const end=raw.indexOf('\n\n',offset)
    assert.ok(end>offset,'Missing response headers: '+route)
    const headers=raw.slice(offset,end)
    const status=headers.split('\n',1)[0]
    offset=end+2
    if(/^HTTP\/[\d.]+ (?:1\d\d\b|200 Connection established)/i.test(status))continue
    assert.match(status,/^HTTP\/[\d.]+ 200\b/,route+' '+status)
    return {body:raw.slice(offset),headers}
  }
}

// These bilingual data downloads are also opened directly in spreadsheet software.
export function checkCsvDownload(body,headers,path){
  assert.ok(body.startsWith('\uFEFF"ANZSCO",'),path+' missing UTF-8 BOM or ANZSCO header')
  assert.ok(!body.includes('\uFFFD')&&!body.includes('\r'),path+' invalid text or stray carriage return')
  if(headers){
    const types=headers.split('\n').filter(h=>/^content-type:/i.test(h))
    assert.equal(types.length,1,path+' expected one Content-Type')
    assert.match(types[0],/^content-type:\s*text\/csv\s*;\s*charset\s*=\s*(?:utf-8|"utf-8")\s*$/i,path+' unexpected CSV encoding')
  }
}

// Flag changes to the site's deliberately open public crawl policy for review.
export function checkCrawlPolicy(text){
  const rules=text.split('\n').map(line=>line.split('#')[0].trim().toLowerCase()).filter(Boolean)
  assert.ok(rules.some(line=>/^user-agent:\s*\*$/.test(line)),'Missing wildcard crawler group')
  const restrictions=rules.filter(line=>/^disallow:\s*\S/.test(line))
  assert.deepEqual(restrictions,[],'Review new robots.txt exclusions against public URLs')
}

export function checkIndexPolicy(html,headers,url,hidden){
  const tags=html.querySelectorAll('meta[name]').map(tag=>[
    tag.getAttribute('name').toLowerCase().trim(),tag.getAttribute('content')||''
  ])
  const blocks=/\b(noindex|none)\b/i
  const general=tags.filter(([name])=>name==='robots')
  assert.equal(general.some(([,value])=>blocks.test(value)),hidden,url+' unexpected robots directive')
  if(hidden)return
  const rules=tags.filter(([name])=>/^(robots|googlebot(?:-news)?|bingbot|baiduspider|bytespider|oai-searchbot|chatgpt-user|sogou spider|360spider)$/.test(name))
  for(const [,value] of headers.matchAll(/^x-robots-tag:[ \t]*(.*)$/gim))rules.push(['X-Robots-Tag',value])
  for(const [name,value] of rules){
    assert.ok(!blocks.test(value)&&!/\b(nosnippet|unavailable_after)\b|max-snippet:\s*0\b/i.test(value),
      url+' review '+name+': '+value)
  }
}
