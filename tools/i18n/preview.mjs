import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {Resvg} from '@resvg/resvg-js'

const photos={
 'sydney-harbour.webp':[1536,1024,'悉尼歌剧院与海港大桥','Sydney Opera House and Harbour Bridge'],
 'melbourne.webp':[1536,1024,'墨尔本街头的专业工作者','Professionals on a Melbourne street'],
 'pte-hero-coaching.webp':[1200,569,'学员戴着耳麦，在老师指导下练习 PTE 口语','A student wearing a headset practises PTE speaking with a teacher'],
 'migration-law-reading-room.jpg':[1536,1024,'法典与放大镜','A law code and a magnifying glass']
}

// Committed chart previews are reusable without fonts on other build machines.
export function previewPath(src,svg){
 const id=createHash('sha256').update(svg.replaceAll('\r','')).digest('hex').slice(0,12)
 return src.replace(/\.svg$/,'-'+id+'.png')
}
function chartPreview(site,src){
 const svg=fs.readFileSync(path.join(site,src),'utf8')
 const target=previewPath(src,svg)
 const file=path.join(site,target)
 if(!fs.existsSync(file)){
  const dir=process.env.REWAY_FONT_DIR||'C:/Windows/Fonts'
  const fontFiles=['arial.ttf','arialbd.ttf','msyh.ttc','msyhbd.ttc'].map(name=>path.join(dir,name))
  for(const f of fontFiles)if(!fs.existsSync(f))throw Error('Set REWAY_FONT_DIR for chart generation. Missing '+f)
  const renderer=new Resvg(svg,{font:{loadSystemFonts:false,fontFiles,sansSerifFamily:'Microsoft YaHei'},background:'white'})
  fs.writeFileSync(file,renderer.render().asPng())
 }
 return target
}
export function previewTags(root,site,origin,en){
 const chart=root.querySelector('img.grant-chart,img.points-chart')
 let url=root.querySelector('meta[property="og:image"]').getAttribute('content')
 let width,height,alt
 if(chart){
  url=origin+chartPreview(site,chart.getAttribute('src'))
  width=chart.getAttribute('width')
  height=chart.getAttribute('height')
  alt=chart.getAttribute('alt').replace(/，详见下表| Values follow (in the table|below)\./,'')
 }else{
  const photo=photos[path.basename(url)]
  if(!photo)throw Error('Missing image metadata for '+url)
  ;[width,height]=photo
  alt=photo[en?3:2]
 }
 const mime={webp:'image/webp',jpg:'image/jpeg',png:'image/png'}[path.extname(url).slice(1)]
 const fields={'og:image':url,'og:image:type':mime,'og:image:width':width,'og:image:height':height,'og:image:alt':alt,
  'twitter:card':'summary_large_image','twitter:image':url,'twitter:image:alt':alt}
 const tags=Object.entries(fields).map(([key,value])=>'<meta '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+String(value).replaceAll('&','&amp;').replaceAll('"','&quot;')+'">').join('\n    ')
 return {tags,url,alt}
}
