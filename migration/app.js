import {escapeHtml as esc,routeFor,referenceHref,linkify,setReferenceIndex,getReferenceIndex} from './references.js';
import {guideVisaLink,renderVisaGuide,renderVisaMandatoryConditions} from './visa-guide.js';
import {renderTextbook,textbookEntry} from './textbook.js';
import {readingNotes as chineseNotes} from './reading-notes.js';
import {mergeSummaries,renderPageSummary,buildPageSummary} from './chapter-summaries.js';
import {chapterSections,isReadable} from './reading-layout.js';
import {bindChapterMenu,chapterScope} from './chapter-menu.js';
import {caseLibraryHtml,bindCaseLibrary,casesCompanion,caseDetailHtml,caseDetailCompanion,bindCaseDetail,relatedCasesHtml} from './cases.js';
import {renderLawFinder,unmountLawFinder,lawFinderEntry} from './law-finder.js';
import {initializeCloudAuth,renderCloudAsk,unmountCloudAsk,cloudLibraryEntry} from './cloud-ask.js';
import {translated as foreign,localize,official,locale} from '../i18n/i18n.js';
const readingNotes=localize(chineseNotes);
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const STORAGE='migration-reading-room:v1';
const defaults={version:1,bookmarks:[],progress:{},last:null,prefs:{fontSize:19,lineHeight:1.95,theme:'dark',language:'both',mode:'chapter',parallel:false}};
let state;try{state={...defaults,...JSON.parse(localStorage.getItem(STORAGE)||'{}')};state.prefs={...defaults.prefs,...state.prefs};if(!Array.isArray(state.bookmarks))state.bookmarks=[];}catch{state=structuredClone(defaults);}
let catalog=[],currentDoc=null,currentSections=[],currentRoute={},renderToken=0,progressTimer,toastTimer,hoverTimer,hoverToken=0,observer,referenceTrail=null;
let caseRecords=[];
let reviewed={},chapterSummaries={};const cache=new Map();
state.navigation ||= {toc:{},books:{}};
state.navigation.toc ||= {};
state.navigation.books ||= {};
state.navigation.chapterMenus ||= {};
state.navigation.cases ||= {query:'',category:'',source:'',top:0};
state.prefs.mode='chapter';
if(state.readingAppearanceRevision!==3){state.prefs.theme='dark';state.readingAppearanceRevision=3;}
let cleanupChapterMenu=()=>{};
let captureTocState=()=>{},captureBookState=()=>{},navigationSaveTimer;
let syncTocSelection=()=>{},syncBookSelection=()=>{},pendingSelection=null;
function selectionPath(section){return section?.path||[];}
function selectedScope(section){const path=selectionPath(section),visa=path.findIndex(part=>/^Subclass\s+\d+/.test(part));return visa>=0?path.slice(0,visa):section.isHeading?path.slice(0,-1):path;}
function prepareSelectedRoute(doc,section){const memory=state.navigation.toc[doc.id] ||= {path:null,views:{}};memory.path=[...selectedScope(section)];memory.selectedPath=[...selectionPath(section)];memory.selectedSection=section.id;const key=JSON.stringify(memory.path);(memory.views[key] ||= {query:'',scrolls:{}}).query='';}
function captureNavigation(){captureTocState();captureBookState();if(currentRoute.type==='case'){(state.navigation.cases.reading ||= {})[currentRoute.doc]=window.scrollY;state.navigation.cases.lastCase=currentRoute.doc;}save();}
function persistNavigationSoon(){clearTimeout(navigationSaveTimer);navigationSaveTimer=setTimeout(save,120);}
function restoreScroll(element,top){if(element)element.scrollTop=Math.max(0,Number(top)||0);}
const categories=[['core','核心法規','01'],['professional','代理人執業','02'],['competency','能力與評核','03'],['related','公民與行政覆核','04'],['policy','指示與政策','05'],['history','修法與歷史','06']];
const descriptions={
 'migration-act':'申請是否有效、簽證批准與取消、品格審查及覆核的法律架構。',
 'migration-regulations':'按附表與簽證類別閱讀申請要求、批准條件、公共利益準則及簽證條件。',
 'agent-code':'委託、誠信、費用、客戶款項、紀錄保存及利益衝突。',
 'agents-regulations':'代理人的註冊、資格、持續進修及執業要求。',
 'competency-standards':'從客戶訪談到結案：註冊移民代理人需要展示的專業能力。',
 'citizenship-act':'澳洲公民身分的取得、資格及相關決策。',
 'citizenship-regulations':'公民法的具體程序、要求與配套規定。',
 'art-act':'行政覆核的管轄、程序及裁決架構。',
 'art-rules':'行政覆核的具體程序及配套規則。',
 'direction-123':'依官方文件閱讀品格相關決策的考量及權衡。',
 'regulations-endnotes':'追查規例的修法文件、生效時間與逐條修訂沿革。'
};
function categoryOf(d){if(d.id==='competency-standards')return'competency';if(/^citizenship|^art-/.test(d.id))return'related';if(d.id==='direction-123')return'policy';if(d.id==='regulations-endnotes')return'history';return d.category==='core'?'core':d.category==='professional'?'professional':d.category;}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch{toast('瀏覽器無法保存紀錄，請匯出書籤備份。');}$('#bookmark-count').textContent=state.bookmarks.length;}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3000);}
function meta(id){return catalog.find(d=>d.id===id);}
function translated(doc,key,fallback=''){return reviewed[doc.id]?.items?.[key] || doc.zh?.items?.[key] || fallback;}
function zhTitle(doc,s){const t=translated(doc,s.id+'::title',s.titleZh||s.title);const note=readingNotes[doc.id]?.[s.number];return note&&t.trim()===s.number?s.number+' · '+note.label:t;}
function zhBlock(doc,b){return translated(doc,b.id,b.zh||'');}
function isReviewed(doc,s){return reviewed[doc.id]?.reviewedSections?.includes(s.id);}
function short(d){return d?.titleZh||d?.shortTitle||d?.title||'';}
function date(v){return v?String(v).replace(/-/g,' / '):'來源文件版本';}
function pct(id){const p=state.progress[id];return p?Math.round(p.percent||0):0;}
function applyPrefs(){const p=state.prefs;document.documentElement.style.setProperty('--font-size',p.fontSize+'px');document.documentElement.style.setProperty('--line-height',p.lineHeight);document.body.classList.remove('theme-warm','theme-dark');if(p.theme!=='paper')document.body.classList.add('theme-'+p.theme);$('#font-size').value=p.fontSize;$('#font-size-value').value=p.fontSize+' px';$('#line-height').value=p.lineHeight;$('#line-height-value').value=p.lineHeight;$$('[data-theme]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.theme===p.theme)));}
const assetVersion=new URL(import.meta.url).searchParams.get('v');
function assetUrl(file){const url=new URL(file,import.meta.url);if(assetVersion)url.searchParams.set('v',assetVersion);return url;}
async function fetchJson(file,optional=false){const r=await fetch(assetUrl(file));if(!r.ok){if(optional)return{};throw Error(`讀取失敗 (${r.status})：${file}`);}return official(await r.json());}
// Pages in other languages show the official English law only, so the Chinese translations and summaries are not loaded.
const fetchChinese=file=>foreign?{}:fetchJson(file,true);
let guideCatalogue;
function fetchGuideCatalogue(){return guideCatalogue ||= fetchJson('data/visa-catalogue.json').catch(error=>{guideCatalogue=null;throw error;});}
// Load links and chapter previews alongside the first document that needs them.
let readerData;
function ensureReaderData(){
 return readerData ||= Promise.all([
  fetchJson('data/reference-index.json',true),
  ...['summaries-visas','summaries-supporting','summaries-transitions','summaries-core'].map(f=>fetchChinese('data/'+f+'.json'))
 ]).then(([index,...collections])=>{
  setReferenceIndex(index);
  chapterSummaries=mergeSummaries(collections);
 }).catch(error=>{readerData=null;throw error;});
}
async function loadDoc(id){if(cache.has(id))return cache.get(id);const d=meta(id);if(!d)throw Error('找不到這份文件。');const pending=Promise.all([fetchJson('data/'+(d.file||id+'.json').replace(/^data\//,'')),fetchChinese('data/zh/'+id+'.json'),ensureReaderData()]).then(([doc,zh])=>{doc.zh=zh;for(const section of doc.sections){const stack=[];section.scopes={};for(const block of section.blocks){const marker=block.en.match(/^\s*\(([^)]+)\)/);if(marker){const depth=Number(block.indent)||0;stack[depth]=marker[1];stack.length=depth+1;}section.scopes[block.id]=[...stack];}}return doc;});cache.set(id,pending);try{return await pending;}catch(e){cache.delete(id);throw e;}}
function renderNav(){const active=currentRoute.doc;$('#library-nav').innerHTML=`<div class="sidebar-heading">READING COLLECTION</div><a class="nav-document ${['guide','textbook'].includes(currentRoute.type)?'active':''}" href="#/textbook"><span class="doc-glyph">TEXT</span><span>移民規例課本<small>章節・案例・練習</small></span></a><a class="nav-document ${['cases','case'].includes(currentRoute.type)?'active':''}" href="#/cases"><span class="doc-glyph">CASE</span><span>案例<small>移民實務・判例研讀</small></span></a>`+categories.map(([id,title,n])=>{const docs=catalog.filter(d=>categoryOf(d)===id);return docs.length?`<div class="category-label"><span>${title}</span><span>${n}</span></div>${docs.map(d=>`<a class="nav-document ${d.id===active?'active':''}" href="#/book/${d.id}"><span class="doc-glyph">${d.id==='migration-act'?'ACT':d.id==='migration-regulations'?'REG':d.kind==='direction'?'DIR':'DOC'}</span><span>${esc(short(d))}<small>${esc(d.title)}</small></span></a>`).join('')}`:'';}).join('');$$('.topnav a').forEach(a=>a.classList.toggle('active',a.id===('nav-'+(currentRoute.type==='bookmarks'?'bookmarks':currentRoute.type==='about'?'about':['guide','textbook'].includes(currentRoute.type)?'textbook':currentRoute.type==='find'?'find':currentRoute.type==='ask'?'ask':['cases','case'].includes(currentRoute.type)?'cases':'library'))));}
function companionHome(){return`<div class="aside-label">建議閱讀路徑</div><h3>從架構，讀到個案</h3><div class="reading-path"><div class="path-step"><div><strong>先理解專業責任</strong><span>行為守則與能力標準</span></div></div><div class="path-step"><div><strong>建立法律架構</strong><span>Act：申請、批准、取消、覆核</span></div></div><div class="path-step"><div><strong>查簽證的具體條件</strong><span>Regulations：附表 1、2、4、8</span></div></div><div class="path-step"><div><strong>接上相關文書與政策</strong><span>LIN、部長指示、程序指引</span></div></div></div><hr class="side-rule"><h3>接續我們的討論</h3><a class="aside-link" href="#/visa/migration-regulations/155">155 · Resident Return Visa<small>居民返澳簽證</small></a><a class="aside-link" href="#/lookup/migration-regulations/8503">8503 · No Further Stay<small>不得進一步停留條件</small></a><a class="aside-link" href="#/lookup/migration-act/46">s 46 · 有效簽證申請<small>Valid visa application</small></a><hr class="side-rule"><p>每份文件都標示版本。中文供學習對照，正式法律文字請核對官方英文。</p>`;}
function lastResume(){const last=state.last;if(!last||!meta(last.doc))return`<div class="resume-card"><div><div class="eyebrow">A PLACE TO BEGIN</div><h3>先從行為守則，建立代理人的工作方式。</h3><p>按章節研讀，隨時展開本章目錄跳轉；讀到哪裡，這裡替你記住。</p></div><a class="primary" href="#/book/agent-code">開始閱讀 →</a></div>`;return`<div class="resume-card"><div><div class="eyebrow">CONTINUE READING · 上次閱讀</div><h3>${esc(last.title||short(meta(last.doc)))}</h3><p>${esc(short(meta(last.doc)))} · ${esc(last.number||'')} · ${esc(last.blockLabel||'已記錄段落位置')}</p></div><a class="primary" href="${routeFor(last.doc,last.section,last.block)}">接著讀 →</a></div>`;}
function caseLibraryTeaser(){return '<a class="case-library-entry" href="#/cases"><div><span class="eyebrow">CASE STUDIES</span><h3>案例庫 · '+caseRecords.length+' 案</h3><p>查看移民實務個案與法律研究指南判例。每案附時間線、原始來源與研讀解說。</p></div><span>進入案例庫 →</span></a>';}
function renderCases(){currentDoc=null;currentSections=[];$('#main').innerHTML=caseLibraryHtml(caseRecords);$('#companion').innerHTML=casesCompanion(caseRecords);bindCaseLibrary($('#main'),caseRecords,state.navigation.cases,persistNavigationSoon,currentRoute.doc);}
function renderCase(id){const record=caseRecords.find(c=>c.id===id);if(!record)throw Error('找不到此案例，請從案例庫重新選擇。');currentDoc=null;currentSections=[];$('#main').innerHTML=caseDetailHtml(record);$('#companion').innerHTML=caseDetailCompanion(record);bindCaseDetail($('#companion'));const readingTop=state.navigation.cases.reading?.[id]||0;requestAnimationFrame(()=>{if(currentRoute.type==='case'&&currentRoute.doc===id)window.scrollTo(0,readingTop);});}
// Keep the server-rendered heading and description in place on first paint.
// Reuse the same translated node when returning from a book or a search.
const libraryIntro=document.querySelector('#main > .library-intro')
const initialLoading=document.querySelector('#main > .loading')
if(initialLoading)initialLoading.hidden=false
function renderLibrary(){
 currentDoc=null
 $('#companion').innerHTML=companionHome()
 const main=$('#main')
 if(libraryIntro.parentNode===main){while(libraryIntro.nextSibling)libraryIntro.nextSibling.remove()}
 else main.replaceChildren(libraryIntro)
 main.insertAdjacentHTML('beforeend',`<div class="section-title"><h2>研讀工具與案例</h2></div>${textbookEntry()}${lastResume()}${lawFinderEntry()}${caseLibraryTeaser()}<div class="section-title"><h2>核心法規</h2><small>01 / 法律與具體要求</small></div><div class="book-grid">${catalog.filter(d=>categoryOf(d)==='core').map((d,i)=>`<a class="book-card" href="#/book/${d.id}"><div class="book-number">${i===0?'I':'II'}</div><h3>${esc(short(d))}</h3><div class="english-name">${esc(d.title)}</div><p>${esc(descriptions[d.id]||'')}</p><footer><span>版本 ${date(d.version)} · ${d.sectionCount.toLocaleString()} 個章節／條目</span><span class="card-arrow">↗</span></footer></a>`).join('')}</div>${categories.filter(c=>c[0]!=='core').map(([id,title,n])=>`<div class="section-title"><h2>${title}</h2><small>${n}</small></div><div class="document-list">${catalog.filter(d=>categoryOf(d)===id).map(d=>`<a class="document-row" href="#/book/${d.id}"><div><h3>${esc(short(d))}</h3><small>${esc(d.title)}<br>${esc(descriptions[d.id]||'')} · 版本 ${date(d.version)}</small></div><span class="tag">${d.blockCount?.toLocaleString()} 段／區塊 ↗</span></a>`).join('')}${id==='policy'?resourceRows():id==='competency'?`<a class="document-row" href="https://legaltrainingaustralia.com/media/Capstone-SampleAssessment.pdf" target="_blank" rel="noopener"><div><h3>Capstone 公開案例與評核範例 ↗</h3><small>Legal Training Australia · 外部原始文件；未重製全文</small></div><span class="tag">原始 PDF</span></a>`:''}</div>`).join('')}<p class="source-note">${catalog.length} 份已匯入文件 · ${catalog.reduce((n,d)=>n+d.blockCount,0).toLocaleString()} 個原文段落與表格區塊。<br>中文為非官方翻譯，機器翻譯與另行核對的條文分別標示。<a href="#/about">來源、版本與閱讀說明 →</a></p>`)
}
function resourceRows(){return`<a class="document-row" href="https://immi.homeaffairs.gov.au/help-support/tools/legendcom" target="_blank" rel="noopener"><div><h3>LIN、指定文書與其他部長指示 ↗</h3><small>按個案查詢指定職業、英語、表格與申請方式；本書庫未收錄所有文書</small></div><span class="tag">官方資料庫</span></a><a class="document-row" href="https://immi.homeaffairs.gov.au/help-support/tools/legendcom" target="_blank" rel="noopener"><div><h3>程序指引 · PAM3 / Processing Guides ↗</h3><small>LEGENDcom 訂閱資料；本書庫提供入口，未冒稱已取得受限全文</small></div><span class="tag">需訂閱／登入</span></a>`;}
function docHeader(doc,detail=''){return`<div class="breadcrumb"><a href="#/library">書庫</a><span>›</span><a href="#/book/${doc.id}">${esc(short(doc))}</a>${detail?'<span>›</span><span>'+esc(detail)+'</span>':''}</div><header class="document-header"><span class="eyebrow">${esc(categories.find(c=>c[0]===categoryOf(doc))?.[1]||'法律文件')}</span><h1>${esc(short(doc))}</h1>${short(doc)===doc.title?'':`<div class="en-title">${esc(doc.title)}</div>`}<div class="meta-line"><span>版本 ${date(doc.version)}</span><span>•</span><span>${doc.sections.length.toLocaleString()} 個章節／條目</span><a href="${esc(doc.sourceUrl)}" target="_blank" rel="noopener">官方原文 ↗</a>${doc.sourcePdf?`<a href="${esc(doc.sourcePdf)}" target="_blank" rel="noopener">PDF ↗</a>`:''}</div></header>`;}
function sectionLink(doc,s){return s.isHeading?`#/chapter/${doc.id}/${s.id}`:routeFor(doc.id,s.id)+'?focus=section';}
function tocGroup(s){return s.path?.slice(1).find(p=>/^Subclass/.test(p))||s.path?.filter(p=>!/^Volume/.test(p)).at(-1)||'本文';}
function pathDisplay(doc,s){return(s.path||[]).map(p=>{const match=doc.sections.find(t=>t.title===p&&t.isHeading);return match?zhTitle(doc,match):p.replace(/^Volume (\d+)/,'第 $1 卷');}).join(' / ');}
function visaGroups(doc){const groups=new Map();for(const s of doc.sections){const visa=s.path?.find(p=>/^Subclass\s+\d+/.test(p)) || (/^Subclass\s+\d+/.test(s.title)?s.title:null);if(!visa)continue;const n=visa.match(/^Subclass\s+(\d+)/)?.[1];if(!n)continue;if(!groups.has(n))groups.set(n,{number:n,title:visa,heading:s.isHeading?s:null,sections:[]});groups.get(n).sections.push(s);}return[...groups.values()];}
function sectionItem(doc,s){return `<a class="section-item" href="${sectionLink(doc,s)}"><span class="number">${esc(s.number||'§')}</span><span><strong>${esc(zhTitle(doc,s))}</strong><small>${esc(s.title)}</small></span></a>`;}
function documentTree(doc,chaptersOnly=false){
  const root={children:new Map(),sections:[]};
  for(const s of doc.sections){
    const paths=(s.path||[]).filter(Boolean);let node=root;
    for(const p of paths){if(!node.children.has(p))node.children.set(p,{title:p,children:new Map(),sections:[]});node=node.children.get(p);}
    if(isReadable(s))node.sections.push(s);
  }
  const count=n=>n.sections.length+[...n.children.values()].reduce((sum,c)=>sum+count(c),0);
  function render(node,depth=0,parents=[]){
    const leaves=chaptersOnly?'':node.sections.map(s=>sectionItem(doc,s)).join('');
    return leaves+[...node.children.values()].map(n=>{
      const branch=[...parents,n.title];
      const h=doc.sections.find(s=>s.isHeading&&s.title===n.title&&s.path?.length===branch.length&&branch.every((part,i)=>s.path[i]===part));
      const title=h?zhTitle(doc,h):n.title.replace(/^Volume (\d+)/,'第 $1 卷');
      const first=n.sections[0]||doc.sections.find(s=>isReadable(s)&&branch.every((part,i)=>s.path?.[i]===part));
      const href=h?`#/chapter/${doc.id}/${h.id}`:first?routeFor(doc.id,first.id)+'?mode=chapter':'';
      return `<details class="document-tree" data-tree-key="${esc(JSON.stringify(branch))}" ${depth===0&&root.children.size===1?'open':''}><summary><span>${esc(title)}</span><small>${count(n)} 條／項</small></summary><div class="tree-content">${href?`<a class="chapter-read-link" href="${href}">按章節連續閱讀 →</a>`:''}${render(n,depth+1,branch)}</div></details>`;
    }).join('');
  }
  return `<div class="section-list">${render(root)}</div>`;
}
function renderBook(doc){
 currentDoc=doc;
 const memory=state.navigation.books[doc.id] ||= {tab:'contents',query:'',expanded:{},views:{}};
 $('#main').innerHTML=docHeader(doc)+`<p class="notice">${esc(descriptions[doc.id]||'')}<br>展開章節找法條，或直接選一種簽證。每條規定都有獨立頁面。</p>${doc.id==='migration-regulations'?textbookEntry():''}<div class="overview-tabs"><button class="active" data-overview="contents">章節與法條</button>${doc.id==='migration-regulations'?'<button data-overview="visas">簽證類別</button>':''}<button data-overview="chapters">長文閱讀</button></div><input class="overview-search" id="overview-search" placeholder="在目錄中找編號或中英文名稱…" aria-label="篩選本文件目錄"><div id="book-contents"></div><p class="source-note">每個法條與簽證都有可分享的獨立網址。書籤和閱讀位置只儲存在此瀏覽器。</p>`;
 const ownerRoot=$('#book-contents');
 syncBookSelection=(path,{scroll=true}={})=>{
  if($('#book-contents')!==ownerRoot)return;
  const details=[...ownerRoot.querySelectorAll('details[data-tree-key]')];
  const target=details.find(detail=>detail.dataset.treeKey===JSON.stringify(path));
  if(!target)return;
  for(const detail of details){const branch=JSON.parse(detail.dataset.treeKey);if(branch.length<=path.length&&branch.every((part,i)=>path[i]===part)){detail.open=true;memory.expanded[detail.dataset.treeKey]=true;}detail.classList.toggle('catalog-selected',detail===target);}
  if(scroll)target.querySelector(':scope > summary')?.scrollIntoView({block:'center'});
  captureBookState();persistNavigationSoon();
 };
 let tab=memory.tab==='visas'&&doc.id!=='migration-regulations'?'contents':memory.tab||'contents';
 let renderedView=null,restoration=0;
 $('#overview-search').value=memory.query||'';
 captureBookState=()=>{
  if($('#book-contents')!==ownerRoot||!renderedView)return;
  memory.tab=tab;memory.query=$('#overview-search').value;
  memory.views[renderedView]={top:window.scrollY};
  for(const detail of $$('#book-contents details[data-tree-key]'))memory.expanded[detail.dataset.treeKey]=detail.open;
 };
 const render=()=>{
  captureBookState();
  const revision=++restoration;
  const q=$('#overview-search').value.toLowerCase().trim();let html='';
  if(tab==='visas'){
   const visas=visaGroups(doc).filter(v=>(v.title+' '+(v.heading?zhTitle(doc,v.heading):'')).toLowerCase().includes(q));
   html=`<div class="visa-grid">${visas.map(v=>`<a class="visa-card" href="#/visa/${doc.id}/${v.number}"><b>${v.number}</b><span>${esc(v.heading?zhTitle(doc,v.heading):v.title)}</span><small>${v.sections.filter(s=>!s.isHeading).length} 條規定 →</small></a>`).join('')}</div>`;
  }else if(q){
   const sections=doc.sections.filter(s=>(tab==='chapters'?s.isHeading:!s.isHeading)&&(s.number+' '+s.title+' '+zhTitle(doc,s)).toLowerCase().includes(q));
   html=sections.length?`<p class="toc-meta">${sections.length} 個符合項目</p>`+sections.map(s=>sectionItem(doc,s)).join(''):'<p class="empty">找不到符合的章節或法條。</p>';
  }else html=documentTree(doc,tab==='chapters');
  $('#book-contents').innerHTML=html;
  renderedView=JSON.stringify([tab,q]);memory.tab=tab;memory.query=q;
  $$('[data-overview]').forEach(b=>b.classList.toggle('active',b.dataset.overview===tab));
  for(const detail of $$('#book-contents details[data-tree-key]')){
   if(Object.hasOwn(memory.expanded,detail.dataset.treeKey))detail.open=memory.expanded[detail.dataset.treeKey];
  }
  const top=memory.views[renderedView]?.top||0;
  requestAnimationFrame(()=>{if(revision===restoration&&$('#book-contents')===ownerRoot)window.scrollTo(0,top);});
  persistNavigationSoon();
 };
 $$('[data-overview]').forEach(b=>b.onclick=()=>{tab=b.dataset.overview;$$('[data-overview]').forEach(x=>x.classList.toggle('active',x===b));render();});
 $('#overview-search').oninput=render;
 $('#book-contents').addEventListener('toggle',event=>{
  const detail=event.target;if(!detail.matches('details[data-tree-key]'))return;
  memory.expanded[detail.dataset.treeKey]=detail.open;persistNavigationSoon();
 },true);
 $('#book-contents').addEventListener('click',event=>{
  const summary=event.target.closest('summary');if(!summary)return;
  const detail=summary.parentElement;if(!detail.matches('details[data-tree-key]')||detail.open)return;
  const path=JSON.parse(detail.dataset.treeKey);
  syncTocSelection(path);
  for(const item of ownerRoot.querySelectorAll('.catalog-selected'))item.classList.remove('catalog-selected');
  detail.classList.add('catalog-selected');
 });
 render();$('#book-contents').insertAdjacentHTML('afterend',relatedCasesHtml(caseRecords,{doc:doc.id,book:true}));renderToc(doc);
}
function renderVisa(doc,number,guideData){const visa=visaGroups(doc).find(v=>v.number===number);if(!visa)throw Error(`本版本找不到 Subclass ${number}。`);currentDoc=doc;const title=visa.heading?zhTitle(doc,visa.heading):visa.title;$('#main').innerHTML=docHeader(doc,'Subclass '+number)+`<div class="chapter-label">簽證專頁 / VISA DIRECTORY</div><h1>${esc(title)}</h1>${guideVisaLink(number)}<p class="notice">這一頁整理本版本 Schedule 2 中屬於 Subclass ${esc(number)} 的條文。有效申請要求仍須一併核對 Schedule 1，以及條文引用的其他附表或文書。</p>${guideData ? renderVisaMandatoryConditions(number,guideData,getReferenceIndex()) : ""}<div class="resume-card"><div><div class="eyebrow">READ THIS VISA</div><h3>逐條查閱，或按段落連續讀。</h3><p>${visa.sections.filter(s=>!s.isHeading).length} 條規定 · ${date(doc.version)}</p></div><a class="primary" href="${routeFor(doc.id,visa.sections.find(s=>!s.isHeading)?.id||visa.sections[0].id)}?mode=chapter">連續閱讀 →</a></div><div class="section-list">${visa.sections.map(s=>s.isHeading?`<h2 class="contents-heading">${esc(zhTitle(doc,s))}</h2>`:`<a class="section-item" href="${routeFor(doc.id,s.id)}"><span class="number">${esc(s.number)}</span><span><strong>${esc(zhTitle(doc,s))}</strong><small>${esc(s.title)}</small></span></a>`).join('')}</div>`;$('#main .section-list').insertAdjacentHTML('beforebegin',relatedCasesHtml(caseRecords,{doc:doc.id,visa:number}));renderToc(doc,visa.sections);}
function toolbar(){const p=state.prefs;return`<div class="toolbar"><div class="segmented" aria-label="顯示語言" ${foreign?'hidden':''}><button data-language="both" class="${p.language==='both'?'active':''}">中英</button><button data-language="zh" class="${p.language==='zh'?'active':''}">中文</button><button data-language="en" class="${p.language==='en'?'active':''}">EN</button></div><span class="spacer"></span><button class="small-button" id="chapter-menu-open" aria-expanded="false" aria-haspopup="dialog" aria-controls="chapter-menu">本章目錄 ▾</button><button class="small-button parallel-button" id="parallel-toggle" title="切換上下／左右對照" ${foreign?'hidden':''}>${p.parallel?'上下對照':'左右對照'}</button><button class="small-button" id="settings-open">Aa 設定</button><button class="small-button" id="focus-toggle" title="隱藏側欄，專心閱讀">${document.body.classList.contains('focus-reading')?'退出專注':'專注'}</button><div id="chapter-menu" class="chapter-menu" role="dialog" aria-label="本章目錄" hidden></div></div>`;}
function blockHtml(doc,s,b){const zh=foreign?'':zhBlock(doc,b);const ctx={docId:doc.id,sectionId:s.id,number:s.number,path:s.path,ancestors:s.scopes?.[b.id],sourceUrl:s.sourceUrl};const bm=state.bookmarks.some(x=>x.doc===doc.id&&x.block===b.id);return`<div class="line-pair ${b.type==='note'?'note':''} ${bm?'is-bookmarked':''}" id="${esc(b.id)}" data-block="${esc(b.id)}" data-section="${esc(s.id)}" style="--paragraph-indent:${Number(b.indent)||0}"><div class="line-tools"><button class="line-save" data-save-block="${esc(b.id)}" data-save-section="${esc(s.id)}" aria-label="${bm?'移除':'加入'}此段書籤" title="${bm?'移除書籤':'記住這一段'}">${bm?'▰':'▱'}</button></div>${foreign?'':`<div class="paragraph-text zh" lang="zh-Hant">${zh?linkify(zh,ctx):'<span class="muted">此段中文尚未匯入，請先對照英文原文。</span>'}</div>`}<div class="paragraph-text en" lang="en">${linkify(b.en,ctx)}</div></div>`;}
function renderRead(doc,s,params){currentDoc=doc;state.prefs.mode='chapter';const all=doc.sections.filter(x=>isReadable(x)&&x.blocks.length);let readingRoot=doc.sections.find(section=>section.id===params.get('chapter'))||s;let group=chapterSections(doc,readingRoot);readingRoot=chapterScope(doc,group,readingRoot);const size=10;let page=Math.max(0,Number(params.get('page')||0));if(!params.has('page')&&group.length>size)page=Math.floor(Math.max(0,group.findIndex(x=>x.id===s.id))/size);page=Math.min(page,Math.max(0,Math.ceil(group.length/size)-1));currentSections=group.slice(page*size,(page+1)*size);if(!currentSections.length)currentSections=[s];const firstIndex=all.findIndex(x=>x.id===currentSections[0]?.id),lastIndex=all.findIndex(x=>x.id===currentSections.at(-1)?.id),prev=all[firstIndex-1],next=all[lastIndex+1];const prevUrl=state.prefs.mode==='chapter'&&page>0?routeFor(doc.id,readingRoot.id)+`?page=${page-1}`:prev?routeFor(doc.id,prev.id):'';const nextUrl=state.prefs.mode==='chapter'&&(page+1)*size<group.length?routeFor(doc.id,readingRoot.id)+`?page=${page+1}`:next?routeFor(doc.id,next.id):'';
$('#main').innerHTML=docHeader(doc,s.number||zhTitle(doc,s))+toolbar()+(referenceTrail?.destination===location.hash?`<div class="back-reference"><span>你正從另一條引用查閱這裡</span><a href="${esc(referenceTrail.url)}" id="back-to-origin">← 返回 ${esc(referenceTrail.label)}</a></div>`:'')+(state.prefs.mode==='chapter'&&!foreign?renderPageSummary(doc,currentSections,chapterSummaries,s,section=>zhTitle(doc,section)):'')+`<div class="chapter-label">${esc(pathDisplay(doc,s))}${state.prefs.mode==='chapter'?`<br>本章 ${group.length} 條 · 第 ${page+1} / ${Math.max(1,Math.ceil(group.length/size))} 頁，每頁最多 ${size} 條`:''}</div><div id="reading-content" class="lang-${foreign?'en':state.prefs.language} ${state.prefs.parallel?'layout-parallel':''}">${currentSections.map(section=>`<article class="provision" id="section-${esc(section.id)}"><h2>${esc(zhTitle(doc,section))}</h2>${foreign?'':`<div class="provision-english">${esc(section.title)}</div>`}<div class="provision-actions"><span>${foreign?'':isReviewed(doc,section)?'另行核對的非官方中文翻譯':'機器翻譯 · 未逐條人工校對'}</span><a href="${esc(section.sourceUrl)}" target="_blank" rel="noopener">核對這一條的官方原文 ↗</a></div>${section.blocks.map(b=>blockHtml(doc,section,b)).join('')}${!section.blocks.length?'<p class="muted">此項為結構標題，請從目錄選擇下屬條文。</p>':''}</article>`).join('')}</div><nav class="reader-footer" aria-label="前後條文">${prevUrl?`<a href="${prevUrl}"><small>← ${state.prefs.mode==='chapter'&&page>0?'本章上一頁':'上一條'}</small>${esc(prev?zhTitle(doc,prev):'返回前頁')}</a>`:''}${nextUrl?`<a href="${nextUrl}"><small>${state.prefs.mode==='chapter'&&(page+1)*size<group.length?'本章下一頁':'下一條'} →</small>${esc(next?zhTitle(doc,next):'繼續本章')}</a>`:''}</nav><p class="source-note">${foreign?'法律判斷應核對適用版本及過渡規定。':'中文為學習用非官方翻譯；法律判斷應核對英文、適用版本及過渡規定。'}<a href="#/about">來源與翻譯說明</a></p>`;
$('#reading-content').insertAdjacentHTML('afterend',relatedCasesHtml(caseRecords,{doc:doc.id,sections:currentSections}));addReadingNotes(doc);bindReader(doc,s,group,readingRoot);renderToc(doc);setupProgress(doc,s);save();const block=params.get('block'),sub=params.get('sub');if(block)requestAnimationFrame(()=>jumpBlock(block));else if(sub)requestAnimationFrame(()=>jumpSub(doc,s,sub));else if(params.get('focus')==='section'||(state.prefs.mode==='chapter'&&referenceTrail?.destination===location.hash))requestAnimationFrame(()=>$('#section-'+CSS.escape(s.id))?.scrollIntoView({block:'start'}));}
function addReadingNotes(doc){for(const s of currentSections){const note=readingNotes[doc.id]?.[s.number];if(note)$('#section-'+CSS.escape(s.id))?.querySelector('.provision-actions')?.insertAdjacentHTML('afterend',`<div class="reading-explanation"><strong>研讀提示 · 編輯說明，非條文原文</strong>${esc(note.text)}</div>`);}}
function jumpBlock(id){const el=document.getElementById(id);if(el){el.scrollIntoView({block:'start'});el.classList.add('target');setTimeout(()=>el.classList.remove('target'),2500);}}
function jumpSub(doc,s,suffix){const tokens=[...suffix.matchAll(/\(([^)]+)\)/g)].map(m=>m[1]);let start=0,found=null;for(const token of tokens){let index=s.blocks.findIndex((b,i)=>i>=start&&new RegExp('^\\s*\\('+token+'\\)').test(b.en));if(index<0)break;found=s.blocks[index];start=index+1;}if(found)jumpBlock(found.id);}
function bindReader(doc,s,group,root){cleanupChapterMenu();cleanupChapterMenu=bindChapterMenu({doc,sections:group,root,titleFor:section=>zhTitle(doc,section),memory:state.navigation.chapterMenus,onChange:persistNavigationSoon})||(()=>{});$$('button[data-language]').forEach(b=>b.onclick=()=>{state.prefs.language=b.dataset.language;save();$('#reading-content').className=`lang-${foreign?'en':state.prefs.language} ${state.prefs.parallel?'layout-parallel':''}`;$$('button[data-language]').forEach(x=>x.classList.toggle('active',x===b));});$('#parallel-toggle').onclick=()=>{state.prefs.parallel=!state.prefs.parallel;save();$('#reading-content').classList.toggle('layout-parallel',state.prefs.parallel);$('#parallel-toggle').textContent=state.prefs.parallel?'上下對照':'左右對照';};$('#settings-open').onclick=()=>$('#settings-dialog').showModal();$('#focus-toggle').onclick=()=>{document.body.classList.toggle('focus-reading');$('#focus-toggle').textContent=document.body.classList.contains('focus-reading')?'退出專注':'專注';};$$('[data-save-block]').forEach(b=>b.onclick=()=>toggleBookmark(doc,b.dataset.saveSection,b.dataset.saveBlock));$('#back-to-origin')?.addEventListener('click',()=>{referenceTrail=null;});}
function toggleBookmark(doc,sectionId,blockId){const pos=state.bookmarks.findIndex(b=>b.doc===doc.id&&b.block===blockId);if(pos>=0){state.bookmarks.splice(pos,1);toast('已移除此段書籤');}else{const s=doc.sections.find(x=>x.id===sectionId),b=s?.blocks.find(x=>x.id===blockId);state.bookmarks.unshift({id:crypto.randomUUID(),doc:doc.id,section:sectionId,block:blockId,title:s?zhTitle(doc,s):'',number:s?.number,quote:b?zhBlock(doc,b)||b.en:'',createdAt:new Date().toISOString(),note:''});toast('已記住這一段，下次可從「我的書籤」接著讀');}save();const el=document.getElementById(blockId);if(el){const exists=state.bookmarks.some(x=>x.doc===doc.id&&x.block===blockId);el.classList.toggle('is-bookmarked',exists);el.querySelector('button').textContent=exists?'▰':'▱';el.querySelector('button').setAttribute('aria-label',(exists?'移除':'加入')+'此段書籤');}}
function setupProgress(doc,s){observer?.disconnect();const nodes=$$('.line-pair');let visible=new Map();observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.set(e.target.id,e.target);else visible.delete(e.target.id);}clearTimeout(progressTimer);progressTimer=setTimeout(()=>{const first=[...visible.values()].sort((a,b)=>Math.abs(a.getBoundingClientRect().top-170)-Math.abs(b.getBoundingClientRect().top-170))[0];if(!first)return;const sec=doc.sections.find(x=>x.id===first.dataset.section)||s;const sectionIndex=doc.sections.findIndex(x=>x.id===sec.id),bi=sec.blocks.findIndex(x=>x.id===first.id);const record={doc:doc.id,section:sec.id,block:first.id,title:zhTitle(doc,sec),number:sec.number,blockLabel:`第 ${bi+1} 段`,percent:100*(sectionIndex+bi/Math.max(1,sec.blocks.length))/Math.max(1,doc.sections.length),updatedAt:new Date().toISOString()};state.progress[doc.id]=record;state.last=record;save();},500);},{rootMargin:'-150px 0px -45% 0px',threshold:0});nodes.forEach(n=>observer.observe(n));}
function renderToc(doc,limited=null,initialPath=null){
 captureTocState();
 const memory=state.navigation.toc[doc.id] ||= {path:null,views:{}};
 const focus=doc.sections.find(s=>s.id===currentRoute.section)||limited?.find(s=>!s.isHeading);
 const visaIndex=focus?.path?.findIndex(p=>/^Subclass/.test(p));
 let scopePath=initialPath?[...initialPath]:focus?.path?[...focus.path]:[];
 if(initialPath===null&&visaIndex>=0)scopePath=scopePath.slice(0,visaIndex+1);
 const prefix=(path,scope)=>scope.every((p,i)=>path?.[i]===p);
 if(initialPath===null&&Array.isArray(memory.path)&&doc.sections.some(s=>prefix(s.path,memory.path)))scopePath=[...memory.path];
 let renderedPath=null,renderedQuery='',restoration=0;
 const labelFor=(name,path)=>{const h=doc.sections.find(s=>s.isHeading&&s.title===name&&prefix(s.path,path));return h?zhTitle(doc,h):name.replace(/^Volume (\d+)/,'第 $1 卷');};
 $('#companion').innerHTML='<div class="aside-label">ON THIS DOCUMENT</div><h3>章節目錄</h3><input class="toc-search" id="toc-search" aria-label="搜尋章節目錄" placeholder="找法條編號或名稱"><div class="toc-hierarchy" id="toc-hierarchy"></div><div class="toc-scroll" id="toc-list" tabindex="0" role="navigation" aria-label="章節條目"></div><div class="toc-meta">'+doc.sections.length.toLocaleString()+' 個章節／條目 · 版本 '+date(doc.version)+'</div><a class="aside-link" href="#/book/'+doc.id+'">開啟本文件完整目錄 →</a><div class="progress-track"><div class="progress-fill" style="width:'+pct(doc.id)+'%"></div></div><p style="margin-top:10px">閱讀位置會自動保存；點段落旁的 ▱ 可另加書籤。</p>';
 const ownerList=$('#toc-list');
 captureTocState=()=>{
  if(renderedPath===null||$('#toc-list')!==ownerList)return;
  const view=memory.views[renderedPath] ||= {query:'',scrolls:{}};
  view.query=$('#toc-search').value;
  view.scrolls[renderedQuery]={list:$('#toc-list').scrollTop,pane:$('#companion').scrollTop};
  memory.path=[...scopePath];
 };
 const moveTo=path=>{
  const mainTop=window.scrollY;captureTocState();scopePath=[...path];
  $('#toc-search').value=memory.views[JSON.stringify(scopePath)]?.query||'';
  render(false);
  window.scrollTo(0,mainTop);requestAnimationFrame(()=>window.scrollTo(0,mainTop));
 };
 syncTocSelection=(path,{section=null}={})=>{
  if($('#toc-list')!==ownerList)return;
  captureTocState();memory.selectedPath=[...path];memory.selectedSection=section?.id||null;
  scopePath=section?[...selectedScope(section)]:[...path];
  $('#toc-search').value='';render(false);
  requestAnimationFrame(()=>{if($('#toc-list')!==ownerList)return;const active=ownerList.querySelector('.active');if(!active)return;const item=active.getBoundingClientRect(),list=ownerList.getBoundingClientRect();if(item.top<list.top)ownerList.scrollTop-=list.top-item.top;else if(item.bottom>list.bottom)ownerList.scrollTop+=item.bottom-list.bottom;});
 };
 const render=(capture=true)=>{
  if(capture)captureTocState();
  const revision=++restoration;
  const q=$('#toc-search').value.trim().toLowerCase();
  $('#toc-hierarchy').innerHTML=(scopePath.length?'<button class="toc-up" id="toc-up">← 上一層目錄</button>':'')+'<div class="toc-crumbs"><button data-toc-depth="0">本文件</button>'+scopePath.map((p,i)=>'<span>›</span><button data-toc-depth="'+(i+1)+'">'+esc(labelFor(p,scopePath.slice(0,i+1)))+'</button>').join('')+'</div>';
  $('#toc-up')?.addEventListener('click',()=>moveTo(scopePath.slice(0,-1)));
  $$('[data-toc-depth]').forEach(b=>b.onclick=()=>moveTo(scopePath.slice(0,Number(b.dataset.tocDepth))));
  let list;
  if(q){list=doc.sections.filter(s=>isReadable(s)&&(s.number+' '+s.title+' '+zhTitle(doc,s)).toLowerCase().includes(q));}
  else list=doc.sections.filter(s=>isReadable(s)&&prefix(s.path,scopePath));
  const folders=new Map(),direct=[];
  for(const section of list){if(!q&&(section.path?.length||0)>scopePath.length){const name=section.path[scopePath.length];if(!folders.has(name))folders.set(name,0);folders.set(name,folders.get(name)+1);}else direct.push(section);}
  const folderHtml=[...folders].map(([name,count],i)=>{const path=[...scopePath,name],active=memory.selectedPath?.length>=path.length&&prefix(memory.selectedPath,path);return '<button class="toc-folder '+(active?'active':'')+'" data-toc-folder="'+i+'"'+(active?' aria-current="true"':'')+'><span>▸ '+esc(labelFor(name,path))+'</span><small>'+count+' 條／項</small></button>';}).join('');
  $('#toc-list').innerHTML=folderHtml+direct.map(section=>'<a class="toc-link '+(section.id===(memory.selectedSection||currentRoute.section)?'active':'')+'" href="'+routeFor(doc.id,section.id)+'?focus=section"><strong>'+esc(section.number)+'</strong> '+esc(zhTitle(doc,section))+'</a>').join('')||'<p class="muted">找不到符合的條目。</p>';
  const folderNames=[...folders.keys()];
  $$('[data-toc-folder]').forEach(b=>b.onclick=()=>{
   const path=[...scopePath,folderNames[Number(b.dataset.tocFolder)]];
   const heading=doc.sections.find(s=>s.isHeading&&s.title===path.at(-1)&&s.path?.length===path.length&&prefix(s.path,path));
   const structural=heading&&/^(?:Volume\s+\d+|Schedule\s+\d+\b)/.test(heading.title)&&!heading.blocks?.length;
   const readable=(!structural&&heading)||doc.sections.find(s=>!s.isHeading&&s.title===path.at(-1)&&prefix(s.path,path));
   captureTocState();memory.selectedPath=[...path];memory.selectedSection=readable?.id||null;
   syncBookSelection(path,{scroll:!readable});
   if(readable){const destination=heading?'#/chapter/'+doc.id+'/'+heading.id:routeFor(doc.id,readable.id);if(location.hash===destination)route();else location.hash=destination;}else moveTo(path);
  });
  renderedPath=JSON.stringify(scopePath);renderedQuery=q;memory.path=[...scopePath];
  const view=memory.views[renderedPath] ||= {query:q,scrolls:{}};view.query=q;
  const scroll=view.scrolls[q]||{list:0,pane:0};
  const restore=()=>{if(revision===restoration&&$('#toc-list')===ownerList){restoreScroll($('#toc-list'),scroll.list);restoreScroll($('#companion'),scroll.pane);}};
  restore();requestAnimationFrame(restore);persistNavigationSoon();
 };
 $('#toc-search').value=memory.views[JSON.stringify(scopePath)]?.query||'';
 $('#toc-search').oninput=render;
 $('#toc-list').addEventListener('scroll',()=>{captureTocState();persistNavigationSoon();},{passive:true});
 $('#companion').onscroll=()=>{captureTocState();persistNavigationSoon();};
 render();
}

function renderBookmarks(){currentDoc=null;$('#companion').innerHTML=`<div class="aside-label">LOCAL READING RECORDS</div><h3>你的閱讀紀錄</h3><p>書籤、段落位置與顯示偏好保存在此瀏覽器的 localStorage。</p><p>清除網站資料或換裝置時不會自動同步。你可以匯出備份，再於另一個瀏覽器匯入。</p><hr class="side-rule"><button class="small-button" id="export-records">匯出書籤與進度 ↓</button><br><br><button class="small-button" id="import-records">匯入備份 ↑</button>`;$('#main').innerHTML=`<div class="library-intro"><span class="eyebrow">YOUR PERSONAL MARGINS</span><h1>我的書籤</h1><p>留住想再讀一次的段落。${state.bookmarks.length} 個書籤，僅你目前的瀏覽器可見。</p></div><div class="mobile-backup"><button class="small-button" data-export>匯出備份 ↓</button> <button class="small-button" data-import>匯入備份 ↑</button></div>${lastResume()}${state.bookmarks.length?state.bookmarks.map(b=>`<article class="bookmark-card"><header><div><span class="eyebrow">${esc(short(meta(b.doc)))}</span><h3><a href="${routeFor(b.doc,b.section,b.block)}">${esc(b.title)}</a></h3></div><button class="icon-button" data-delete-bookmark="${esc(b.id)}" aria-label="移除此書籤">×</button></header><p>${esc(b.quote.slice(0,220))}${b.quote.length>220?'…':''}</p><label class="muted">我的筆記 <input data-note="${esc(b.id)}" value="${esc(b.note||'')}" placeholder="留一句提醒自己的話" style="width:100%;font-size:12px;margin:8px 0 16px"></label><footer><span>${new Date(b.createdAt).toLocaleDateString('zh-TW')}</span><a href="${routeFor(b.doc,b.section,b.block)}">回到這一段 →</a></footer></article>`).join(''):'<div class="empty">還沒有書籤。<br>閱讀時點段落左側的 ▱，就能把這一段留在這裡。</div>'}`;$$('[data-delete-bookmark]').forEach(b=>b.onclick=()=>{state.bookmarks=state.bookmarks.filter(x=>x.id!==b.dataset.deleteBookmark);save();renderBookmarks();});$$('[data-note]').forEach(i=>i.onchange=()=>{const b=state.bookmarks.find(x=>x.id===i.dataset.note);if(b)b.note=i.value;save();});$('#export-records').onclick=exportRecords;$('#import-records').onclick=()=>$('#import-file').click();$('[data-export]').onclick=exportRecords;$('[data-import]').onclick=()=>$('#import-file').click();}
function exportRecords(){const url=URL.createObjectURL(new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='migration-reading-bookmarks-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('已匯出書籤、筆記與閱讀進度');}
function renderAbout(){currentDoc=null;$('#companion').innerHTML=companionHome();$('#main').innerHTML=`<div class="library-intro"><span class="eyebrow">A NOTE ON THIS READING ROOM</span><h1>好好讀，也知道讀的是什麼。</h1></div><div class="about-prose"><h2>兩種閱讀方式</h2><p>所有內容統一採長文閱讀，將同一章、節或簽證的條文按順序排列，每頁最多十條。工具列的「本章目錄」可展開子章節並直接跳轉。每種簽證有自己的總覽頁，條文仍各有獨立網址。</p><h2>先看白話總結，再讀條文</h2><p>長文頁的導讀依章節及本頁條文整理，選列主要要求、限制與例外，並附對照連結。部分技術條目採來源濃縮；摘要仍須與完整英文核對，不替代全部法律要求。</p><h2>逐段對照，不把排版換行當成法條</h2><p>中文與英文依官方法定段落、分項和表格區塊對齊；(1)、(a)、(i) 等編號保留。文字會依螢幕重新換行，因此比照 PDF 的物理行數更適合逐段研讀。表格會保留原始儲存格順序，以「 | 」分隔；複雜表格請同時開啟官方原文核對。</p><h2>來源與版本</h2><p>法律原文來自澳洲 Federal Register of Legislation；能力標準及部長指示來自 OMARA／Home Affairs。每份文件標明版本與官方連結，匯入時保存來源及 SHA-256。<strong>版本日期不是「保證今天最新」的標章。</strong>處理案件時須再核對後續修法、適用及過渡規定。</p><h2>中文翻譯</h2><p>一般正文由 Google Translate 批次產生繁體中文；修法沿革表的部分區塊依官方縮寫表作中文展開，全部數字及文書編號保留。正文並標示「機器翻譯・未逐條人工校對」。特別核對的重點條文另作標示；這些仍是非官方翻譯。法規沒有個別標題時，部分條文另加研讀短名；短名與「研讀提示」均是編輯說明。中文不具有官方英文的法律地位，尤其應逐一核對 and／or、unless、時點與期限。閱讀時可隨時切換純英文。</p><h2>引用預覽與跳轉</h2><p>將游標移至帶點線的法條引用，或以 Tab 聚焦，即可預覽目標的標題、中文與原文。游標可移入浮窗繼續閱讀，按 Esc 關閉。點擊引用會跳至對應法條；帶有分款的引用會盡量定位到該款。未匯入或無法唯一辨認的引用會清楚標示，並連至來源頁，不憑空補寫內容。</p><h2>書籤與隱私</h2><p>書庫公開，不需註冊。書籤、筆記、最近閱讀位置、目錄層級、捲動與展開狀態，以及文字設定，只儲存在目前瀏覽器，不傳送至伺服器。字型由 Google Fonts 提供；所有已匯入的中文翻譯都隨網站載入，不會把你的筆記送去翻譯。可在「我的書籤」匯出及匯入 JSON 備份。</p><h2>申請實務案例</h2><p>案例庫以公開的官方調查、紀律決定、法律援助及承辦機構個案紀錄為來源。原案事實、移民局結果、後續處理與研讀分析分列。機構自述不冒稱官方裁決；未公開的附件、時點及結果不補寫。每案都列原始來源與資料缺口。</p><h2>哪些材料只有入口？</h2><p>LIN 文件隨簽證及個案而不同，本書庫沒有宣稱收齊所有指定文書。LEGENDcom 的訂閱政策資料只提供官方入口。LTA Capstone 範例保留原始文件連結，沒有重製完整考題。</p><h2>閱讀樣式的依據</h2><ul><li><a href="https://design-system.service.gov.uk/styles/layout/" target="_blank" rel="noopener">GOV.UK Layout</a>：控制長文行寬、適應不同螢幕。</li><li><a href="https://design-system.service.gov.uk/styles/type-scale/" target="_blank" rel="noopener">GOV.UK Type scale</a>：一致的字級及行距層級。</li><li><a href="https://www.legislation.gov.uk/help" target="_blank" rel="noopener">Legislation.gov.uk</a>：章節導覽、原始與修訂版本、修法狀態的區分。</li><li><a href="https://www.w3.org/WAI/WCAG21/Understanding/content-on-hover-or-focus.html" target="_blank" rel="noopener">W3C 1.4.13</a>：浮窗可關閉、可移入、保留足夠閱讀時間。</li><li><a href="https://www.w3.org/WAI/WCAG21/Understanding/text-spacing.html" target="_blank" rel="noopener">W3C 1.4.12</a>：文字間距可調整，內容仍可閱讀操作。</li></ul><h2>文件清單</h2>${catalog.map(d=>`<p style="font-size:12px"><a href="${esc(d.sourceUrl)}" target="_blank" rel="noopener">${esc(d.title)}</a><br>版本 ${esc(d.version)} · ${d.blockCount} 段／區塊</p>`).join('')}<p class="muted">能力標準：© Commonwealth of Australia，依原文件 Creative Commons Attribution 3.0 Australia 授權使用。中文翻譯及重新排版為本閱讀室的衍生內容。</p></div>`;}
async function route(){unmountLawFinder();unmountCloudAsk();cleanupChapterMenu();cleanupChapterMenu=()=>{};captureNavigation();captureTocState=()=>{};captureBookState=()=>{};syncTocSelection=()=>{};syncBookSelection=()=>{};const explicitSelection=pendingSelection?.href===location.hash;pendingSelection=null;const token=++renderToken;observer?.disconnect();clearTimeout(progressTimer);hidePreview();const raw=location.hash.slice(1)||'/library';const [path,query='']=raw.split('?');const parts=path.split('/').filter(Boolean).map(decodeURIComponent);const type=parts[0]||'library';currentRoute={type,doc:parts[1],section:parts[2]};renderNav();$('#sidebar').classList.remove('open');if(type!=='read'&&type!=='chapter')document.body.classList.remove('focus-reading');window.scrollTo(0,0);try{if(['ask','case','cases'].includes(type)){await ensureReaderData();if(token!==renderToken)return;}if(type==='library')renderLibrary();else if(type==='bookmarks')renderBookmarks();else if(type==='about')renderAbout();else if(type==='find'){currentDoc=null;renderLawFinder({main:$('#main'),companion:$('#companion')});}else if(type==='ask'){currentDoc=null;renderCloudAsk({main:$('#main'),companion:$('#companion'),index:getReferenceIndex(),loadDoc,fetchJson});}else if(type==='textbook'||type==='guide'&&!parts[1]){currentDoc=null;currentSections=[];renderTextbook({main:$('#main'),companion:$('#companion'),slug:parts[1]});}else if(type==='guide'){currentDoc=null;currentSections=[];const [data]=await Promise.all([fetchGuideCatalogue(),ensureReaderData()]);if(token!==renderToken)return;renderVisaGuide({main:$('#main'),companion:$('#companion'),slug:parts[1],data,index:getReferenceIndex(),summaries:chapterSummaries['migration-regulations']});}else if(type==='cases')renderCases();else if(type==='case')renderCase(parts[1]);else{const id=parts[1];$('#main').innerHTML='<div class="loading"><span class="spinner"></span>正在開啟原文與中文對照…</div>';const doc=await loadDoc(id);if(token!==renderToken)return;if(explicitSelection){const selected=doc.sections.find(section=>section.id===parts[2]||type==='visa'&&section.isHeading&&/^Subclass\s+/.test(section.title)&&section.title.match(/^Subclass\s+(\d+)/)?.[1]===parts[2]);if(selected)prepareSelectedRoute(doc,selected);pendingSelection=null;}if(type==='book')renderBook(doc);else if(type==='visa'){const guideData=id==='migration-regulations'?await fetchGuideCatalogue().catch(()=>null):null;if(token!==renderToken)return;renderVisa(doc,parts[2],guideData);}else if(type==='lookup'){const s=doc.sections.find(s=>s.number===parts[2]);if(!s)throw Error('本版本找不到這個法條編號。');location.replace(routeFor(id,s.id));return;}else{const s=doc.sections.find(s=>s.id===parts[2]);if(!s)throw Error('找不到這條規定，請從文件目錄重新選擇。');renderRead(doc,s,new URLSearchParams(query));}}$('#main').focus({preventScroll:true});}catch(e){if(token!==renderToken)return;$('#main').innerHTML=`<div class="error"><h2>這一頁暫時無法開啟</h2><p>${esc(e.message)}</p><a href="#/library">返回書庫 →</a></div>`;console.error(e);}}
let searchWorker,searchCounter=0;
function setupSearch(){searchWorker=new Worker(assetUrl('search-worker.js'),{type:'module'});searchWorker.onmessage=e=>{const {id,results,total,error}=e.data;if(id!==searchCounter)return;if(error){$('#search-status').textContent=error;return;}const caseQuery=$('#global-search').value.trim().toLowerCase(),caseHits=caseRecords.filter(record=>([record.title,record.summary,record.citation,record.studyTopic].join(' ')+' '+(record.visas||[]).join(' ')+' '+record.timeline.map(item=>item.text).join(' ')).toLowerCase().includes(caseQuery));$('#search-status').textContent=`找到 ${total} 個符合的條目${total>60?'，顯示前 60 個':''}`;$('#search-results').innerHTML=results.map(r=>`<a class="search-result" href="${routeFor(r.doc,r.id,r.block||'')}"><span class="eyebrow">${esc(short(meta(r.doc)))} · ${esc(r.number||'')}</span><strong>${esc(r.zh||r.title)}</strong><small>${esc(r.snippet||r.title)}</small></a>`).join('')||'<p class="empty">沒有找到。可試試完整編號，例如 155.212。</p>';if(caseHits.length){if(!results.length)$('#search-results').innerHTML='';$('#search-results').insertAdjacentHTML('afterbegin',caseHits.slice(0,6).map(record=>`<a class="search-result" href="#/case/${record.id}"><span class="eyebrow">${record.recordKind==='judgment'?'法院判例':'申請實務案例'} · ${esc(record.period)}</span><strong>${esc(record.title)}</strong><small>${esc(record.departmentResult||record.citation)}</small></a>`).join(''));$('#search-status').textContent+=` · 另有 ${caseHits.length} 個案例（最多顯示 6 案）`;}$$('#search-results a').forEach(a=>a.onclick=()=>$('#search-dialog').close());};let timer;$('#global-search').oninput=()=>{clearTimeout(timer);const q=$('#global-search').value.trim();if(q.length<2){$('#search-status').textContent='請輸入至少兩個字元';$('#search-results').innerHTML='';return;}$('#search-status').textContent='正在搜尋全文…';timer=setTimeout(()=>searchWorker.postMessage({id:++searchCounter,q,english:foreign}),180);};$('#search-open').onclick=()=>{$('#search-dialog').showModal();$('#global-search').focus();};}
function hidePreview(){clearTimeout(hoverTimer);hoverToken++;$('#ref-preview').hidden=true;}
async function showPreview(link){const token=++hoverToken;const box=$('#ref-preview');box.dataset.originBlock=link.closest('.line-pair')?.id||'';box.dataset.originSection=link.closest('.line-pair')?.dataset.section||'';box.innerHTML=`<div class="eyebrow">REFERENCE PREVIEW</div><button class="icon-button preview-close" aria-label="關閉引用預覽">×</button><h3>${esc(link.dataset.refLabel||'引用')}</h3><p class="muted">正在查閱來源…</p>`;box.hidden=false;positionPreview(link);box.querySelector('.preview-close').onclick=hidePreview;try{const id=link.dataset.refDoc;let html;if(link.dataset.refExternal){html=`<p>此引用未匯入，或目前無法唯一辨認其目標。請開啟官方來源，以引用編號核對相應條文。</p><footer><a href="${esc(link.href)}" target="_blank" rel="noopener">開啟來源原文 ↗</a><span class="muted">未補寫條文內容</span></footer>`;}else{const doc=await loadDoc(id);if(token!==hoverToken)return;const s=doc.sections.find(s=>s.id===link.dataset.refSection);if(link.dataset.refVisa){const v=visaGroups(doc).find(v=>v.number===link.dataset.refVisa);const guide=v?buildPageSummary(doc,v.sections,chapterSummaries,v.heading,section=>zhTitle(doc,section)):null;html=`<h3>${esc(v?.heading?zhTitle(doc,v.heading):'Subclass '+link.dataset.refVisa)}</h3>${guide?.overview?`<p>${esc(guide.overview)}</p><p class="muted">編輯摘要 · 非條文原文</p>`:''}<p>${v?.sections.filter(s=>!s.isHeading).length||0} 條簽證規定；詳見此版本的資格、例外與附加條件。</p><footer><a href="${esc(link.getAttribute('href'))}">開啟簽證專頁 →</a><span class="muted">${date(doc.version)}</span></footer>`;}else if(!s){html=`<h3>${esc(short(doc))}</h3><p>${esc(descriptions[doc.id]||'')}</p><footer><a href="#/book/${doc.id}">開啟文件目錄 →</a><span class="muted">${date(doc.version)}</span></footer>`;}else{const sub=link.dataset.refSub||'';let start=0;if(sub){const tokens=[...sub.matchAll(/\(([^)]+)\)/g)].map(m=>m[1]);for(const t of tokens){const found=s.blocks.findIndex((b,i)=>i>=start&&new RegExp('^\\s*\\('+t+'\\)').test(b.en));if(found>=0)start=found;}}const sample=s.blocks.slice(start,start+3);html=`<h3>${esc(zhTitle(doc,s))}</h3><p class="preview-en">${esc(s.title)}</p><div class="preview-quote">${sample.map(b=>`<p>${esc(zhBlock(doc,b)||b.en)}</p><p class="preview-en">${esc(b.en)}</p>`).join('')||'<p>此項為章節標題，點擊可閱讀下屬條文。</p>'}</div><p class="muted">以上為${sub?'引用分款起的':'條文開頭的'}原文及對照節錄。${isReviewed(doc,s)?'非官方中文已另行核對。':'機器翻譯，請核對英文。'}</p><footer><a href="${esc(link.getAttribute('href'))}">跳至 ${esc(link.dataset.refLabel)} →</a><a href="${esc(s.sourceUrl)}" target="_blank" rel="noopener">官方原文 ↗</a></footer>`;}}if(token!==hoverToken)return;box.innerHTML=`<div class="eyebrow">${esc(meta(id)?.shortTitle||'REFERENCE')} · 引用預覽</div><button class="icon-button preview-close" aria-label="關閉引用預覽">×</button>`+html;box.querySelector('.preview-close').onclick=hidePreview;positionPreview(link);}catch(e){if(token===hoverToken)box.innerHTML='<p>無法載入引用預覽。點擊原引用可直接開啟來源。</p>';}}
function positionPreview(link){const box=$('#ref-preview'),r=link.getBoundingClientRect();const s=getReferenceIndex()?.docs?.[link.dataset.refDoc]?.sections.find(s=>s.id===link.dataset.refSection);const note=s?readingNotes[link.dataset.refDoc]?.[s.number]:null;if(note&&box.querySelector('.preview-quote')&&!box.querySelector('.reading-explanation'))box.querySelector('.preview-quote').insertAdjacentHTML('beforebegin',`<div class="reading-explanation"><strong>研讀提示 · 編輯說明</strong>${esc(note.text)}</div>`);const above=r.bottom+240>innerHeight&&r.top>innerHeight-r.bottom;const room=above?r.top-20:innerHeight-r.bottom-20;box.style.maxHeight=Math.max(80,Math.min(500,room))+'px';const left=Math.max(12,Math.min(r.left,innerWidth-box.offsetWidth-12));const top=above?Math.max(8,r.top-box.offsetHeight-8):r.bottom+8;box.style.left=left+'px';box.style.top=top+'px';}
function scheduleHide(){clearTimeout(hoverTimer);hoverTimer=setTimeout(hidePreview,250);}
document.addEventListener('mouseover',e=>{const a=e.target.closest('.ref-link');if(a){clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>showPreview(a),250);}});document.addEventListener('mouseout',e=>{if(e.target.closest('.ref-link')&&!e.relatedTarget?.closest('#ref-preview'))scheduleHide();});document.addEventListener('focusin',e=>{if(e.target.closest('.ref-link'))showPreview(e.target.closest('.ref-link'));});$('#ref-preview').onmouseenter=()=>clearTimeout(hoverTimer);$('#ref-preview').onmouseleave=scheduleHide;
document.addEventListener('click',e=>{const selected=e.target.closest('.toc-link');if(selected&&selected.getAttribute('href')===location.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();jumpBlock('section-'+currentRoute.section);return;}const jump=e.target.closest('[data-summary-jump]');if(jump&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&document.getElementById('section-'+jump.dataset.summaryJump)){e.preventDefault();hidePreview();jumpBlock('section-'+jump.dataset.summaryJump);return;}const a=e.target.closest('a.ref-link, #ref-preview a');if(a&&a.getAttribute('href')?.startsWith('#/')){if(currentDoc&&currentRoute.section){const line=e.target.closest('.line-pair');const block=line?.id||$('#ref-preview').dataset.originBlock;const sec=line?.dataset.section||$('#ref-preview').dataset.originSection||currentRoute.section;referenceTrail={destination:a.getAttribute('href'),url:routeFor(currentDoc.id,sec,block),label:currentDoc.sections.find(s=>s.id===sec)?.number||'原條文'};}hidePreview();}if(!e.target.closest('#sidebar,#mobile-menu'))$('#sidebar').classList.remove('open');});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search-dialog').showModal();$('#global-search').focus();}if(e.key==='Escape'){hidePreview();$('#sidebar').classList.remove('open');}});$$('[data-close]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.close).close());$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));$('#mobile-menu').onclick=()=>$('#sidebar').classList.toggle('open');$('#font-size').oninput=e=>{state.prefs.fontSize=Number(e.target.value);applyPrefs();save();};$('#line-height').oninput=e=>{state.prefs.lineHeight=Number(e.target.value);applyPrefs();save();};$$('[data-theme]').forEach(b=>b.onclick=()=>{state.prefs.theme=b.dataset.theme;applyPrefs();save();});$('#import-file').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;const imported=JSON.parse(await file.text());if(imported.version!==1||!Array.isArray(imported.bookmarks)||imported.bookmarks.some(b=>!b.doc||!b.section||!b.block||typeof b.quote!=='string'))throw Error('這不是有效的閱讀室備份。');const keys=new Set(state.bookmarks.map(b=>b.doc+'/'+b.block));for(const b of imported.bookmarks)if(!keys.has(b.doc+'/'+b.block)){state.bookmarks.push({...b,id:b.id||crypto.randomUUID(),note:String(b.note||'')});keys.add(b.doc+'/'+b.block);}if(imported.progress&&typeof imported.progress==='object')state.progress={...state.progress,...imported.progress};if(imported.last)state.last=imported.last;save();toast('備份已匯入，現有書籤也已保留');if(currentRoute.type==='bookmarks')renderBookmarks();}catch(err){toast(err.message);}e.target.value='';};
document.addEventListener('click',event=>{
 if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const link=event.target.closest('a.section-item,a.chapter-read-link,a.visa-card,a.toc-link,a[data-chapter-section],a[data-summary-jump],a.ref-link');
 const href=link?.getAttribute('href');if(!href?.startsWith('#/'))return;
 const [path]=href.slice(1).split('?'),parts=path.split('/').filter(Boolean).map(decodeURIComponent);
 const inPage=(link.matches('[data-chapter-section],[data-summary-jump]')&&document.getElementById('section-'+parts[2]));
 pendingSelection=href===location.hash||inPage?null:{href};
 if(currentDoc?.id===parts[1]){
  const section=currentDoc.sections.find(section=>section.id===parts[2]||parts[0]==='visa'&&section.isHeading&&section.title.match(/^Subclass\s+(\d+)/)?.[1]===parts[2]);
  if(section){syncTocSelection(selectionPath(section),{section});if(parts[0]==='visa')prepareSelectedRoute(currentDoc,section);}
 }
},true);
window.addEventListener('hashchange',route);window.addEventListener('pagehide',captureNavigation);window.addEventListener('scroll',()=>{if(currentRoute.type==='book'){captureBookState();persistNavigationSoon();}else if(currentRoute.type==='cases'){state.navigation.cases.top=window.scrollY;persistNavigationSoon();}else if(currentRoute.type==='case'){(state.navigation.cases.reading ||= {})[currentRoute.doc]=window.scrollY;state.navigation.cases.lastCase=currentRoute.doc;persistNavigationSoon();}},{passive:true});applyPrefs();
try{await initializeCloudAuth();const [documents,translations,headings,cases]=await Promise.all([fetchJson('data/catalog.json'),fetchChinese('data/reviewed-translations.json'),fetchChinese('data/heading-overrides.json'),fetchJson('data/cases.json')]);catalog=documents;caseRecords=localize(cases.cases||[]);reviewed=translations;for(const [id,entry] of Object.entries(headings))reviewed[id]={...reviewed[id],items:{...entry.items,...reviewed[id]?.items}};renderNav();save();setupSearch();await route();}catch(e){$('#main').innerHTML=`<div class="error"><h2>書庫載入失敗</h2><p>${esc(e.message)}</p><button onclick="location.reload()">重新載入</button></div>`;if(libraryIntro){$('#main').prepend(libraryIntro);libraryIntro.querySelector('details').open=true}}
