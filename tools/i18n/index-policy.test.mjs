import test from 'node:test'
import assert from 'node:assert/strict'
import {parse} from 'node-html-parser'
import {checkCsvDownload,checkCrawlPolicy,checkIndexPolicy,splitResponse} from './index-policy.mjs'
const meta=(name,value)=>'<meta name="'+name+'" content="'+value+'">'
const page=meta('robots','index, follow, max-snippet:-1')
test('origin headers only, no redirects or body matches',()=>{
  const body='text\n\nX-Robots-Tag: noindex'
  const r=splitResponse('HTTP/1.1 200 Connection established\n\nHTTP/2 103\n\nHTTP/2 200\nContent-Type: text/html\n\n'+body,'/')
  assert.equal(r.body,body)
  checkIndexPolicy(parse(page),r.headers,'/',false)
  assert.throws(()=>splitResponse('HTTP/2 302\n\n'+body,'/'),/302/)
})
test('catch duplicate and crawler-specific exclusions while preserving private pages',()=>{
  for(const name of ['robots','Googlebot','bingbot','Baiduspider','Bytespider','OAI-SearchBot']){
    assert.throws(()=>checkIndexPolicy(parse(page+meta(name,'noindex, follow')),'','/',false),/noindex|robots/)
  }
  checkIndexPolicy(parse(meta('robots','noindex, follow')),'','/account/',true)
  assert.throws(()=>checkIndexPolicy(parse(page),'','/account/',true))
})
test('inspect all X-Robots-Tag lines and scoped rules',()=>{
  for(const rule of ['Bingbot: none','noindex','max-snippet: 0','nosnippet','unavailable_after: 2027-01-01']){
    assert.throws(()=>checkIndexPolicy(parse(page),'X-Robots-Tag: index\nx-robots-tag: '+rule,'/',false),/X-Robots-Tag/)
  }
})
test('review any new nonempty crawl exclusion',()=>{
  checkCrawlPolicy('User-agent: *\nAllow: /\nDisallow: # no path')
  assert.throws(()=>checkCrawlPolicy('User-agent: *\nUser-agent: Googlebot\nDisallow: /pr/'),/exclusions/)
})

test('Bilingual CSV downloads preserve readable headers and UTF-8',()=>{
 const body='\uFEFF"ANZSCO","Occupation_EN","Occupation_ZH"\n"351311","Chef","主厨"'
 const headers='HTTP/2 200\nContent-Type: text/csv; charset=utf-8'
 checkCsvDownload(body,headers,'/ok.csv')
 for(const text of [body.slice(1),body+'\r',body+'\uFFFD'])assert.throws(()=>checkCsvDownload(text,headers,'/bad.csv'))
 for(const value of ['text/html','text/csv; charset=gbk','text/csv; charset=utf-8\nContent-Type: text/html']){
  assert.throws(()=>checkCsvDownload(body,'Content-Type: '+value,'/bad.csv'))
 }
})
