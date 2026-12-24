// Gera dist, publica no Cloudflare Pages e confere o site. --testar para antes do Cloudflare.
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path')
const {tools,root,slug,url,version,build}=require('./build.cjs')
const bin=path.join(tools,'wrangler/bin/wrangler.js')
const env={...process.env,WRANGLER_SEND_METRICS:'false'}
function wrangler(args,capture=false){
const r=spawnSync(process.execPath,[bin,...args],{cwd:root,env,encoding:'utf8',stdio:capture?['ignore','pipe','pipe']:'inherit'})
if(r.error)throw r.error
return {ok:r.status===0,text:(r.stdout||'')+(r.stderr||'')}}
const OLD='pawchess' // endereço antigo: recebe a página fechada, só com o aviso e a exportação
// O endereço antigo fica fechado por ordem do dono (23/12/2026): só aviso, link e exportação. Nenhuma versão pode desbloqueá-lo.
const oldPage=html=>{
let out=html.replace('<html lang="pt-BR">','<html lang="pt-BR" class="mudou">').replace(/<link rel="manifest"[^>]*>/,'').replace(/(<body[^>]*>)/,'$1<section id="moved"><h1>PawChess → Chesstelier</h1><p class="movedLink"><a href="https://chesstelier.pages.dev">chesstelier.pages.dev</a></p></section>')
if(!closed(out))throw Error('A trava do endereço antigo sumiu. Nada foi publicado.')
return out}
const closed=h=>h.startsWith('<!doctype html><html lang="pt-BR" class="mudou">')&&h.includes('html.mudou body>:not(#moved){display:none!important}')&&/pawchess\\\.pages\\\.dev\$/.test(h)&&/classList\.add\(["'`]mudou["'`]\)/.test(h)&&h.includes('id="movedSave"')&&!h.includes('rel="manifest"')
// A base inteira de problemas (../banco, gerada por src/banco.cjs) entra só na publicação do endereço novo, por atalho de arquivo, sem copiar.
const BANK=path.resolve(root,'../banco'),PACKS=path.join(root,'dist/leitor/problemas')
function bankIn(){
const src=fs.readFileSync(path.join(root,'../src/problemas.js'),'utf8'),read=k=>Function('return '+src.match(new RegExp('^const '+k+'=(.*)$','m'))[1])(),now=read('PZ_BLOCKS'),miss=[]
const files=fs.existsSync(BANK)?fs.readdirSync(BANK):[]
for(const f of files)if(!fs.existsSync(path.join(PACKS,f)))fs.linkSync(path.join(BANK,f),path.join(PACKS,f));else throw Error('Pacote repetido: '+f)
for(const k in now)now[k].forEach((n,b)=>{for(let i=0;i<n;i++){const f=k+'-'+b+(i?'-'+i:'')+'.txt';if(!fs.existsSync(path.join(PACKS,f)))miss.push(f)}})
if(miss.length)throw Error('Faltam '+miss.length+' pacotes de problemas ('+miss[0]+'). Rode src/banco.cjs.')
const count=d=>fs.readdirSync(d,{withFileTypes:true}).reduce((s,x)=>s+(x.isDirectory()?count(path.join(d,x.name)):1),0),all=count(path.join(root,'dist'))
if(all>19000)throw Error('Arquivos demais para o plano grátis: '+all);console.log('Arquivos: '+all);return files}
const bankOut=files=>{for(const f of files)fs.rmSync(path.join(PACKS,f),{force:true})}
async function verify(url){
for(let i=0;i<12;i++){
try{
const r=await fetch(url,{cache:'no-store'}),h=n=>r.headers.get(n)||'',body=await r.text()
const checks={'HTTP 200':r.status===200,'COOP same-origin':h('cross-origin-opener-policy')==='same-origin','COEP require-corp':h('cross-origin-embedder-policy')==='require-corp','aberto ao Google':!h('x-robots-tag').includes('noindex')&&!body.includes('noindex'),'canonical':body.includes('rel="canonical" href="https://chesstelier.pages.dev/"'),['versão '+version]:body.includes('version: "'+version+'"')||body.includes('version:"'+version+'"')}
checks[url.includes(OLD)?'endereço antigo fechado':'endereço novo aberto']=url.includes(OLD)?closed(body):!body.includes('class="mudou"')
if(Object.values(checks).every(Boolean)){for(const k in checks)console.log('  OK',k);return}
if(i===11)throw Error('Conferência falhou: '+Object.keys(checks).filter(k=>!checks[k]).join(', '))
}catch(e){if(i===11)throw e}
await new Promise(r=>setTimeout(r,5000))}}
async function main(){
if(!fs.existsSync(bin))throw Error('Faltam as ferramentas. Na pasta "src", rode: npm install')
console.log('1/4 Gerando a pasta dist...');await build()
const page=path.join(root,'dist/index.html'),open=fs.readFileSync(page,'utf8'),old=oldPage(open)
if(process.argv.includes('--antigo'))fs.writeFileSync(process.argv[process.argv.indexOf('--antigo')+1],old)
if(process.argv.includes('--testar')){console.log('\nTeste concluído. Nada foi publicado.');return}
console.log('\n2/4 Conferindo o login no Cloudflare...')
const logged=()=>{const r=wrangler(['whoami'],true);return r.ok&&!/not authenticated/i.test(r.text)}
if(!logged()){console.log('Clique em Permitir na página que vai abrir no navegador.');if(!wrangler(['login','--scopes','account:read','user:read','pages:write']).ok||!logged())throw Error('Login não concluído')}
const rows=()=>{const list=wrangler(['pages','project','list'],true);if(!list.ok)throw Error('Não foi possível listar os projetos:\n'+list.text);return list.text.split('\n').map(l=>l.split('│').map(c=>c.trim()))}
const find=()=>rows().find(r=>r.includes(slug))
if(!find()&&!wrangler(['pages','project','create',slug,'--production-branch','main','--compatibility-date','2026-12-01']).ok)throw Error('Não foi possível criar o projeto '+slug)
const host=new URL(url).host,row=find()
if(!row||!row.some(c=>c.split(/[,\s]+/).includes(host)))throw Error('O Cloudflare não deu o endereço '+host+' a este projeto: '+(row||[]).filter(Boolean).join(' · '))
console.log('\n3/4 Publicando...')
const t0=Date.now(),packs=bankIn();let sent;try{sent=wrangler(['pages','deploy','dist','--project-name',slug,'--branch','main','--commit-dirty=true']).ok}finally{bankOut(packs)}
if(!sent)throw Error('A publicação falhou')
console.log('Tempo de envio: '+Math.round((Date.now()-t0)/1000)+' s')
// O endereço antigo não recebe a página /sobre: lá só existe o aviso.
const hidden=['sobre','sobre.html','llms.txt'].map(f=>path.join(root,'dist',f)),away=path.join(root,'fora-do-antigo')
let done;try{fs.rmSync(away,{recursive:true,force:true});fs.mkdirSync(away);for(const f of hidden)fs.renameSync(f,path.join(away,path.basename(f)));fs.writeFileSync(page,old);done=wrangler(['pages','deploy','dist','--project-name',OLD,'--branch','main','--commit-dirty=true']).ok}finally{fs.writeFileSync(page,open);for(const f of hidden){const g=path.join(away,path.basename(f));if(fs.existsSync(g))fs.renameSync(g,f)}fs.rmSync(away,{recursive:true,force:true})}
if(!done)throw Error('A publicação no endereço antigo falhou')
console.log('\n4/4 Conferindo os sites...');await verify(url);await verify('https://'+OLD+'.pages.dev')
console.log('\nPublicado: '+url)}
main().catch(e=>{console.error('\nERRO: '+e.message);process.exitCode=1})
