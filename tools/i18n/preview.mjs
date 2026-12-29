import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {Resvg} from '@resvg/resvg-js'

const photos={
 'share.jpg':[1200,600,'纸雕悉尼歌剧院、海港大桥和白色纸飞机','Papercraft Sydney Opera House, Harbour Bridge and a white paper plane'],
 'jobs-share.jpg':[1200,600,'纸雕街道上各行各业的人','People in different jobs on a papercraft street'],
 'coach-share.jpg':[1200,600,'纸雕场景：老师和戴耳麦的学员在海港边练习口语','A papercraft teacher and a student with a headset practise speaking by the harbour'],
 'law-share.jpg':[1200,600,'纸雕法律书籍、天平和台灯','Papercraft law books, scales and a lamp']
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
