// Modo compartilhado da IA. Sem os segredos no Cloudflare, responde "desligado" e o site segue normal.
// Segredos e ligações (só no painel do Cloudflare): GEMINI_API_KEY, TURNSTILE_SECRET, TURNSTILE_SITE, IA_KV (KV).
// Opcionais: IA_LIMITE_DIA (todos juntos), IA_LIMITE_PESSOA, IA_MODELO. Nada é registrado em log.
import {iaDados,iaPedido,iaResposta,iaTexto} from '../../../src/ia-regras.js'
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')
const resumo=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))
export async function onRequest({request,env,waitUntil}){
const sai=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}})
if(request.headers.get('sec-fetch-site')!=='same-origin')return new Response(null,{status:403})
const ligado=!!(env.GEMINI_API_KEY&&env.TURNSTILE_SECRET&&env.TURNSTILE_SITE&&env.IA_KV)
if(request.method==='GET')return sai(ligado?{ligado,site:env.TURNSTILE_SITE}:{ligado})
if(request.method!=='POST')return new Response(null,{status:405})
if(!ligado)return sai({erro:'desligado',mensagem:'modo compartilhado desligado'},503)
let tarefa,dados,prova
try{
if(+request.headers.get('content-length')>9000)throw 0
const s=await request.text();if(s.length>9000)throw 0
const x=JSON.parse(s);tarefa=x.tarefa;if(tarefa!=='explica'&&tarefa!=='conversa')throw 0
dados=iaDados(tarefa,x.dados);prova=typeof x.prova==='string'&&x.prova.length<3000?x.prova:''
}catch{return sai({erro:'pedido'},400)}
// Mesma posição, mesmo lance, mesma resposta: não gasta cota.
const chave=new Request(new URL('/api/ia-cache/'+await resumo(tarefa+JSON.stringify(dados)),request.url)),cache=globalThis.caches?.default
if(tarefa==='explica'){const c=await cache?.match(chave);if(c)return sai({...await c.json(),repetida:true})}
const ip=request.headers.get('CF-Connecting-IP')||''
try{
const corpo=new FormData();corpo.append('secret',env.TURNSTILE_SECRET);corpo.append('response',prova);if(ip)corpo.append('remoteip',ip)
const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:corpo,signal:AbortSignal.timeout(8000)})
if(!(await r.json()).success)return sai({erro:'robo'},403)
}catch{return sai({erro:'rede'},502)}
// Contas do dia. O IP não é guardado: entra só um resumo dele, misturado ao segredo e ao dia.
const dia=new Date().toISOString().slice(0,10),quem='p:'+dia+':'+(await resumo(dia+ip+env.TURNSTILE_SECRET)).slice(0,24),todos='t:'+dia
try{
const [a,b]=(await Promise.all([env.IA_KV.get(quem),env.IA_KV.get(todos)])).map(Number)
if(b>=(+env.IA_LIMITE_DIA||200))return sai({erro:'cota-dia'},429)
// Conversa gasta dois pedidos da pessoa.
const custo=tarefa==='conversa'?2:1
if(a+custo>(+env.IA_LIMITE_PESSOA||10))return sai({erro:'cota-pessoa'},429)
const vence={expirationTtl:172800};await Promise.all([env.IA_KV.put(quem,String(a+custo),vence),env.IA_KV.put(todos,String(b+1),vence)])
}catch{return sai({erro:'ocupado'},503)}
let erro=''
for(let vez=0;vez<2;vez++){
let r;try{r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+(/^[\w.-]+$/.test(env.IA_MODELO||'')?env.IA_MODELO:'gemini-3.5-flash-lite')+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':env.GEMINI_API_KEY},body:JSON.stringify(iaPedido(tarefa,dados,erro)),signal:AbortSignal.timeout(25000)})}catch{return sai({erro:'rede'},502)}
if(r.status===429)return sai({erro:'cota'},429)
if(!r.ok)return sai({erro:'rede'},502)
try{
const v=iaResposta(tarefa,dados,iaTexto(await r.json()))
if(tarefa==='explica'&&cache)waitUntil(cache.put(chave,new Response(JSON.stringify(v),{headers:{'Content-Type':'application/json','Cache-Control':'max-age=2592000'}})))
return sai(v)
}catch(e){erro=e?.message||'invalid'}}
return sai({erro:'saida'},502)}
