// Gera dist, publica no Cloudflare Pages e confere o site. --testar para antes do Cloudflare.
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path')
const {tools,root,slug,url,version,build}=require('./build.cjs')
const bin=path.join(tools,'wrangler/bin/wrangler.js')
const env={...process.env,WRANGLER_SEND_METRICS:'false'}
function wrangler(args,capture=false){
const r=spawnSync(process.execPath,[bin,...args],{cwd:root,env,encoding:'utf8',stdio:capture?['ignore','pipe','pipe']:'inherit'})
if(r.error)throw r.error
return {ok:r.status===0,text:(r.stdout||'')+(r.stderr||'')}}
const OLD='pawchess' // endereço antigo: recebe a mesma versão, com o aviso de mudança
async function verify(url){
for(let i=0;i<12;i++){
try{
const r=await fetch(url,{cache:'no-store'}),h=n=>r.headers.get(n)||'',body=await r.text()
const checks={'HTTP 200':r.status===200,'COOP same-origin':h('cross-origin-opener-policy')==='same-origin','COEP require-corp':h('cross-origin-embedder-policy')==='require-corp','aberto ao Google':!h('x-robots-tag').includes('noindex')&&!body.includes('noindex'),'canonical':body.includes('rel="canonical" href="https://chesstelier.pages.dev/"'),['versão '+version]:body.includes('version: "'+version+'"')||body.includes('version:"'+version+'"')}
if(Object.values(checks).every(Boolean)){for(const k in checks)console.log('  OK',k);return}
if(i===11)throw Error('Conferência falhou: '+Object.keys(checks).filter(k=>!checks[k]).join(', '))
}catch(e){if(i===11)throw e}
await new Promise(r=>setTimeout(r,5000))}}
async function main(){
if(!fs.existsSync(bin))throw Error('Faltam as ferramentas. Na pasta "src", rode: npm install')
console.log('1/4 Gerando a pasta dist...');await build()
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
if(!wrangler(['pages','deploy','dist','--project-name',slug,'--branch','main','--commit-dirty=true']).ok)throw Error('A publicação falhou')
if(!wrangler(['pages','deploy','dist','--project-name',OLD,'--branch','main','--commit-dirty=true']).ok)throw Error('A publicação no endereço antigo falhou')
console.log('\n4/4 Conferindo os sites...');await verify(url);await verify('https://'+OLD+'.pages.dev')
console.log('\nPublicado: '+url)}
main().catch(e=>{console.error('\nERRO: '+e.message);process.exitCode=1})
