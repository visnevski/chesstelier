const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f)),html=read('index.html').toString()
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
let icon=html.match(/<header><a[^>]*>(<svg.*?<\/svg>)/)[1].replace('<svg class="mark" aria-hidden="true" ','<svg xmlns="http://www.w3.org/2000/svg" ')
files.set('favicon.svg',icon)
let sizes=[192,512],icons=sizes.map(px=>({src:'/paw-'+px+'.png',sizes:px+'x'+px,type:'image/png'}))
files.set('manifest.webmanifest',JSON.stringify({id:'/',name,short_name:name,start_url:'/',scope:'/',display:'standalone',background_color:'#101318',theme_color:'#161a20',icons}))
let image='share-'+version+'.png',title=escape(name)+' · Beta',desc='Revise partidas de xadrez com Stockfish e treine seus erros com o Pibble. Grátis, direto no navegador.'
let meta='<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/paw-180.png"><meta name="theme-color" content="#161a20"><meta name="apple-mobile-web-app-capable" content="yes"><title>'+title+'</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="description" content="'+desc+'"><meta property="og:type" content="website"><meta property="og:title" content="'+title+'"><meta property="og:description" content="'+desc+'"><meta property="og:image" content="'+url+'/'+image+'"><meta property="og:url" content="'+url+'/"><meta name="twitter:card" content="summary_large_image">'
let pub=html.replace(/<link rel="icon".*?<\/title>/,()=>meta).replace('const WEB_RELEASE = null;',()=> 'const WEB_RELEASE = '+JSON.stringify(release)+';')
if(!pub.includes(release.engine)||!pub.includes('noindex')||/\b[A-Z]:[\\/]|BEGIN [A-Z ]*PRIVATE KEY|CLOUDFLARE_API_TOKEN/i.test(pub))throw Error('Verifique dist antes de publicar')
files.set('index.html',pub)
// Leitor de PDF, em pasta própria.
let reader=path.join(root,'leitor'),walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[path.join(d,x.name)])
for(let f of walk(reader))files.set('leitor/'+path.relative(reader,f).replaceAll('\\','/'),fs.readFileSync(f))
files.set('robots.txt','User-agent: *\nDisallow: /\n')
files.set('_routes.json',JSON.stringify({version:1,include:['/api/*'],exclude:[]}))
files.set('_headers',`/*
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: require-corp
  X-Content-Type-Options: nosniff
  X-Robots-Tag: noindex, nofollow
  Referrer-Policy: no-referrer
/
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache
/${base}*
  Cache-Control: public, max-age=31536000, immutable
`)
let b=await chrome().launch({channel:'chrome'})
try{let p=await b.newPage({viewport:{width:1200,height:630}})
await p.goto(require('node:url').pathToFileURL(path.join(root,'index.html')).href)
let dog=await p.evaluate(()=>{document.querySelector('#settings')?.close();return null})
await p.setContent('<style>body{margin:0;background:#121215;color:#fafafa;font:600 38px Segoe UI;overflow:hidden}main{padding:84px 80px;position:relative}h1{font-size:88px;letter-spacing:-5px;margin:45px 0 20px}span{color:#72dfbc}svg{vertical-align:middle;width:76px;height:76px}aside{position:absolute;right:-30px;top:0;display:grid;grid-template-columns:repeat(5,112px);transform:rotate(-14deg);opacity:.21}i{height:112px}</style><aside>'+Array.from({length:40},(_,i)=>'<i style="background:'+(i%2?'#72dfbc':'transparent')+'"></i>').join('')+'</aside><main>'+icon+' '+escape(name)+' &nbsp; <span style="font-size:23px">BETA</span><h1>Reveja a partida.<br><span>Treine seus erros.</span></h1>Stockfish 19 &nbsp; · &nbsp; PT &nbsp; ES &nbsp; EN</main>')
files.set(image,await p.screenshot())
await p.setContent('<style>body{margin:0;background:#101318;display:grid;place-items:center;height:100vh}svg{width:72vw;height:72vw}</style>'+icon)
for(let px of [180,...sizes]){
await p.setViewportSize({width:px,height:px})
files.set('paw-'+px+'.png',await p.screenshot())}}finally{await b.close()}
fs.mkdirSync(dist,{recursive:true})
if(fs.lstatSync(dist).isSymbolicLink())throw Error('dist inválida')
for(let f of fs.readdirSync(dist))if(/^share-[\w.-]+\.png$/.test(f)&&!files.has(f))fs.unlinkSync(path.join(dist,f))
let old=walk(dist).map(f=>path.relative(dist,f).replaceAll('\\','/'));for(let f of old)if(f.startsWith('leitor/')&&!files.has(f))fs.unlinkSync(path.join(dist,f));else if(!files.has(f))throw Error('Arquivo fora da lista de publicação: '+f)
for(let [f,data] of files){let target=path.join(dist,f);if(fs.existsSync(target)&&!fs.lstatSync(target).isFile())throw Error(f)
if(Buffer.byteLength(data)>25*1024*1024)throw Error('Arquivo maior que 25 MiB: '+f)
fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data);console.log(f,Buffer.byteLength(data))}
console.log(url)}
module.exports={tools,root,dist,name,slug,url,version,chrome,build}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1})
