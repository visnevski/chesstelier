const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f)),full=read('index.html').toString(),liteAt=full.match(/^const LITE_JS=(".*"),LITE_WASM="([^"]+)";$/m)
if(!liteAt)throw Error('Motor leve não encontrado no index')
// No site o motor leve é um arquivo à parte: a página abre com metade do peso.
const html=full.replace(liteAt[0],()=>'const LITE_JS="",LITE_WASM="";')
const name=JSON.parse(html.match(/const APP_NAME = (".*?");/)[1]),version=html.match(/version:"([.\w-]+)"/)[1]
const slug=name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,45),url='https://'+slug+'.pages.dev'
if(!/^[a-z][a-z0-9-]+$/.test(slug))throw Error('APP_NAME inválido')
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const dist=path.join(root,'dist')
// ferramentas: work na cópia do autor, src em uma cópia do repositório
const tools=['work','src'].map(d=>path.join(root,'..',d,'node_modules')).find(d=>fs.existsSync(d))||path.join(root,'../src/node_modules')
function chrome(){return require(path.join(tools,'playwright-core')).chromium}
async function build(){
let files=new Map(),wasm=read('stockfish-19.wasm'),js=read('stockfish-19.js')
let sha=crypto.createHash('sha256').update(wasm).digest('hex'),base='stockfish-19.0.2-'+sha.slice(0,10)
let release={sha,size:wasm.length,engine:base+'.js',parts:[],sounds:[]}
const partSize=24*1024*1024
for(let i=0;i<wasm.length;i+=partSize){let file=base+'-'+release.parts.length+'.bin';release.parts.push(file);files.set(file,wasm.subarray(i,i+partSize))}
files.set(release.engine,js)
let liteWasm=Buffer.from(liteAt[2],'base64');release.lite='stockfish-19.0.2-lite-'+crypto.createHash('sha256').update(liteWasm).digest('hex').slice(0,10)+'.js'
files.set(release.lite,Buffer.from(JSON.parse(liteAt[1])));files.set(release.lite.replace(/js$/,'wasm'),liteWasm)
let icon=fs.readFileSync(path.join(root,'../src/marca/icone.svg'),'utf8').trim(),square=icon.replace(' rx="112"',''),logo=fs.readFileSync(path.join(root,'../src/marca/logo.svg'),'utf8').trim()
files.set('favicon.svg',icon)
let sizes=[192,512],icons=['any','maskable'].flatMap(purpose=>sizes.map(px=>({src:'/icone-'+(purpose==='any'?'':'cheio-')+px+'.png',sizes:px+'x'+px,type:'image/png',purpose})))
files.set('manifest.webmanifest',JSON.stringify({id:'/',name,short_name:name,start_url:'/',scope:'/',display:'standalone',background_color:'#F1EEE7',theme_color:'#F1EEE7',icons}))
let image='share-'+version+'.png',title='Chesstelier: aprenda, treine e analise xadrez de graça',desc='Analise suas partidas, treine seus erros, resolva problemas e jogue contra o computador. Grátis, sem conta e sem anúncios.'
// Verificação do Google Search Console, pedida pelo Eduardo em 23/12/2026: não remover.
const GOOGLE='<meta name="google-site-verification" content="TULrFOFJS0A1_62tn6bZG-1bo4ehvEpFVOqAprWIBeM" />'
let meta=GOOGLE+'<link rel="canonical" href="'+url+'/"><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icone-180.png"><meta name="theme-color" content="#F1EEE7"><meta name="apple-mobile-web-app-capable" content="yes"><title>'+title+'</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="description" content="'+desc+'"><meta property="og:type" content="website"><meta property="og:title" content="'+title+'"><meta property="og:description" content="'+desc+'"><meta property="og:image" content="'+url+'/'+image+'"><meta property="og:url" content="'+url+'/"><meta name="twitter:card" content="summary_large_image">'
let pub=html.replace(/<link rel="icon".*?<\/title>/,()=>meta).replace('const WEB_RELEASE = null;',()=> 'const WEB_RELEASE = '+JSON.stringify(release)+';')
// O Google só aceita a tag dentro de um <head> escrito por extenso, antes do <body>.
let head=pub.match(/^<!doctype html><html[^>]*><head>([\s\S]*?)<\/head>\s*<body[\s>]/i)?.[1]||''
if(!head.includes(GOOGLE)||!head.includes('rel="canonical"')||!/<\/body><\/html>\s*$/.test(pub)||!pub.includes(release.engine)||pub.includes('noindex')||!pub.includes('rel="canonical" href="https://chesstelier.pages.dev/"')||/\b[A-Z]:[\\/]|BEGIN [A-Z ]*PRIVATE KEY|CLOUDFLARE_API_TOKEN/i.test(pub))throw Error('Verifique dist antes de publicar')
// Um único script embutido, liberado pelo próprio resumo: qualquer outro script na página é recusado pelo navegador.
let inline=[...pub.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+crypto.createHash('sha256').update(m[1]).digest('base64')+"'")
if(inline.length!==1)throw Error('Esperado um script embutido, achei '+inline.length)
let csp=["default-src 'self'","script-src 'self' 'wasm-unsafe-eval' blob: https://challenges.cloudflare.com "+inline[0],"worker-src 'self' blob:","style-src 'self' 'unsafe-inline'","img-src 'self' data: blob:","media-src 'self' data: blob:","font-src 'self' data:","connect-src 'self' data: blob: https://api.chess.com https://lichess.org https://tablebase.lichess.ovh https://generativelanguage.googleapis.com https://challenges.cloudflare.com","frame-src https://challenges.cloudflare.com","object-src 'none'","base-uri 'none'","form-action 'self'","frame-ancestors 'none'"].join('; ')
let facts={'@context':'https://schema.org','@type':'WebApplication',name,url:url+'/',description:desc,applicationCategory:'GameApplication',operatingSystem:'Any',browserRequirements:'JavaScript, WebAssembly',inLanguage:['pt-BR','es','en','ru'],isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},license:'https://www.gnu.org/licenses/gpl-3.0.html',author:{'@type':'Person',name:'Eduardo Visnevski'}}
pub=pub.replace('<meta property="og:type"',()=>'<script type="application/ld+json">'+JSON.stringify(facts).replaceAll('<','\\u003c')+'</script><meta property="og:type"')
files.set('index.html',pub)
// Leitor de PDF, em pasta própria.
let reader=path.join(root,'leitor'),walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[path.join(d,x.name)])
for(let f of walk(reader))files.set('leitor/'+path.relative(reader,f).replaceAll('\\','/'),fs.readFileSync(f))
for(let f of walk(path.join(root,'fontes')))files.set('fontes/'+path.basename(f),fs.readFileSync(f))
files.set('robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: '+url+'/sitemap.xml\n')
let about=require('../../src/sobre.cjs'),faces=[...html.matchAll(/@font-face\{font-family:"(Paw (?:Archivo|Inter))";([^}]*?)src:url\(data:font\/woff2;base64,([^)]+)\)[^}]*?(;unicode-range:[^}]+)?\}/g)].map(m=>[m[1],m[2]+(m[4]?m[4].slice(1)+';':''),m[3]])
if(!faces.length)throw Error('Fontes da página sobre não encontradas')
for(let [f,data] of about.sobre({url,logo,fonts:faces}))files.set(f,data)
files.set('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/',...about.LANG.map(([,d])=>'/sobre'+d)].map(f=>'<url><loc>'+url+f+'</loc></url>').join('')+'</urlset>\n')
files.set('_routes.json',JSON.stringify({version:1,include:['/api/*'],exclude:[]}))
files.set('_headers',`/*
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: require-corp
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), geolocation=(), payment=(), usb=()
  Content-Security-Policy: ${csp}
/
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache
/${base}*
  Cache-Control: public, max-age=31536000, immutable
/${release.lite.slice(0,-3)}*
  Cache-Control: public, max-age=31536000, immutable
/leitor/pacotes/*
  Cache-Control: public, max-age=31536000, immutable
`)
let b=await chrome().launch({channel:'chrome'})
try{let p=await b.newPage({viewport:{width:1200,height:630}})
await p.goto(require('node:url').pathToFileURL(path.join(root,'index.html')).href)
let dog=await p.evaluate(()=>{document.querySelector('#settings')?.close();return null})
let fonts=(html.match(/@font-face\{font-family:"Paw (?:Archivo|Inter)"[^}]*\}/g)||[]).join('')
await p.setContent('<style>'+fonts+'body{margin:0;background:#F1EEE7;color:#111;font:500 27px "Paw Inter"}main{box-sizing:border-box;width:1200px;height:630px;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between}main>svg{width:560px;height:auto;margin:-16px 0 0 -10px}h1{font:800 104px/.94 "Paw Archivo";font-stretch:80%;letter-spacing:-.04em;margin:0}p{margin:0;border-top:3px solid #111;padding-top:20px;display:flex;justify-content:space-between}i{width:20px;height:20px;background:#E0321C;align-self:center}</style><main>'+logo+'<h1>Aprenda. Treine.<br>Analise.</h1><p><span>Xadrez de graça · PT ES EN RU</span><i></i></p></main>')
await p.evaluate(()=>document.fonts.ready)
files.set(image,await p.screenshot())
for(let [file,px,art] of [['icone-180',180,square],...sizes.flatMap(px=>[['icone-'+px,px,icon],['icone-cheio-'+px,px,square]])]){
await p.setViewportSize({width:px,height:px})
await p.setContent('<style>body{margin:0;background:transparent}svg{display:block;width:100vw;height:100vh}</style>'+art)
files.set(file+'.png',await p.screenshot({omitBackground:art===icon}))}}finally{await b.close()}
fs.mkdirSync(dist,{recursive:true})
if(fs.lstatSync(dist).isSymbolicLink())throw Error('dist inválida')
for(let f of fs.readdirSync(dist))if(/^share-[\w.-]+\.png$/.test(f)&&!files.has(f)||/^paw-\d+\.png$/.test(f))fs.unlinkSync(path.join(dist,f))
let old=walk(dist).map(f=>path.relative(dist,f).replaceAll('\\','/'));for(let f of old)if(/^(leitor|sobre)\//.test(f)&&!files.has(f))fs.unlinkSync(path.join(dist,f));else if(!files.has(f))throw Error('Arquivo fora da lista de publicação: '+f)
for(let [f,data] of files){let target=path.join(dist,f);if(fs.existsSync(target)&&!fs.lstatSync(target).isFile())throw Error(f)
if(Buffer.byteLength(data)>25*1024*1024)throw Error('Arquivo maior que 25 MiB: '+f)
fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data);console.log(f,Buffer.byteLength(data))}
console.log(url)}
module.exports={tools,root,dist,name,slug,url,version,chrome,build}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1})
