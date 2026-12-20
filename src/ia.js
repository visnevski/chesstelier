// ---------- IA opcional: desligada até a pessoa escolher. O app inteiro funciona sem ela.
// A chave fica num banco próprio deste aparelho. Não entra no backup, em endereço, em registro nem no servidor do site.
const aiDb=new Promise(ok=>{try{let r=indexedDB.open('pawchess-ia',1);r.onupgradeneeded=()=>{for(let n of ['ajustes','respostas','conversas'])r.result.createObjectStore(n)};r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result)};r.onerror=r.onblocked=()=>ok(null)}catch{ok(null)}})
async function aiStore(n,k,v){let d=await aiDb;if(!d)return;return new Promise((ok,no)=>{let o=d.transaction(n,v===undefined?'readonly':'readwrite').objectStore(n),r=v===undefined?o.get(k):v===null?o.delete(k):o.put(v,k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function aiErase(){let d=await aiDb;if(!d)return;return new Promise(ok=>{let x=d.transaction([...d.objectStoreNames],'readwrite');for(let n of d.objectStoreNames)x.objectStore(n).clear();x.oncomplete=x.onabort=()=>ok()})}
let aiCfg=null,aiShared=null
async function aiSettings(){
aiCfg??=await aiStore('ajustes','cfg').catch(()=>null)||{modo:'off',modelo:''}
return aiCfg}
const saveAi=d=>aiStore('ajustes','cfg',Object.assign(aiCfg,d)).catch(bookError)
const aiMask=k=>'••••'+k.slice(-4)
const aiWarning=()=>t('Uso por sua conta e risco. O texto enviado vai para o Google, que pode usá-lo e revisá-lo. Não envie dados pessoais.|Uso bajo tu propio riesgo. El texto enviado va a Google, que puede usarlo y revisarlo. No envíes datos personales.|Use at your own risk. The text you send goes to Google, which may use and review it. Do not send personal data.')
const aiTrouble=e=>({
cancelada:t('Cancelado.|Cancelado.|Cancelled.|Отменено.'),
off:t('A IA está desligada.|La IA está desactivada.|AI is off.'),
chave:t('O Google recusou a chave. Confira se copiou inteira. Uma chave nova pode levar um minuto para valer.|Google rechazó la clave. Revisa que la copiaste completa. Una clave nueva puede tardar un minuto en activarse.|Google refused the key. Check that you copied all of it. A new key can take a minute to work.'),
cota:t('A cota grátis do Google acabou por agora. Tente mais tarde.|La cuota gratuita de Google se agotó por ahora. Inténtalo más tarde.|Google’s free quota is used up for now. Try again later.'),
'cota-pessoa':t('Você usou os pedidos de hoje do modo compartilhado. Amanhã tem mais, ou use a sua chave.|Usaste las consultas de hoy del modo compartido. Mañana hay más, o usa tu clave.|You have used today’s shared requests. More tomorrow, or use your own key.'),
'cota-dia':t('Os pedidos de hoje do modo compartilhado acabaram. Amanhã tem mais, ou use a sua chave.|Las consultas de hoy del modo compartido se agotaron. Mañana hay más, o usa tu clave.|Today’s shared requests are used up. More tomorrow, or use your own key.'),
desligado:t('O modo compartilhado está desligado.|El modo compartido está desactivado.|Shared mode is off.'),
robo:t('A verificação contra robôs falhou. Tente de novo.|La verificación contra robots falló. Inténtalo de nuevo.|The robot check failed. Try again.'),
saida:t('A resposta da IA trouxe algo que não está nos fatos, então não foi mostrada.|La respuesta de la IA traía algo que no está en los hechos, así que no se mostró.|The AI answer contained something that is not in the facts, so it was not shown.')
})[e?.message]||t('IA indisponível agora. O resto do PawChess funciona normal.|IA no disponible ahora. El resto de PawChess funciona normal.|AI is unavailable right now. The rest of PawChess works as usual.')

// ---------- Chamadas
let aiStop=null,aiCut=false
const aiSignal=ms=>{let c=aiStop=new AbortController();setTimeout(()=>c.abort(),ms);return c.signal},aiWait=()=>'<p class="aiWait" role="status">'+t('Pensando…|Pensando…|Thinking…')+' <button type="button" data-ai-stop>'+t('Cancelar|Cancelar|Cancel')+'</button></p>'
const aiBroke=()=>Error(aiCut?'cancelada':'rede')
async function askGoogle(path,chave,body){
if(aiCut)throw aiBroke()
let r;try{r=await fetch('https://generativelanguage.googleapis.com/v1beta/models'+path,{method:body?'POST':'GET',headers:{'x-goog-api-key':chave,...(body?{'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:aiSignal(30000)})}catch{throw aiBroke()}
if(r.ok)return r.json()
let s=await r.text().catch(()=>'');throw Error(r.status===429?'cota':r.status===401||r.status===403||/API_KEY_INVALID/.test(s)?'chave':r.status===404?'modelo':'rede')}
async function findModel(chave){let r=await askGoogle('?pageSize=1000',chave),m=iaModelo((r.models||[]).filter(x=>!x.supportedGenerationMethods||x.supportedGenerationMethods.includes('generateContent')).map(x=>x.name||''));if(!m)throw Error('modelo');return m}
async function askOwn(tarefa,d){
if(!aiCfg.chave)throw Error('chave')
let erro=''
for(let vez=0;vez<2;vez++){
if(!aiCfg.modelo)await saveAi({modelo:await findModel(aiCfg.chave)})
let r;try{r=await askGoogle('/'+aiCfg.modelo+':generateContent',aiCfg.chave,iaPedido(tarefa,d,erro))}catch(e){if(e.message!=='modelo'||vez)throw e;await saveAi({modelo:''});continue}
try{return iaResposta(tarefa,d,iaTexto(r))}catch(e){erro=e.message}}
throw Error('saida')}
async function sharedState(){try{let r=await fetch('/api/ia',{cache:'no-store'});aiShared=r.ok?await r.json():{ligado:false}}catch{aiShared={ligado:false}}return aiShared}
// Verificação do Cloudflare: o script só é baixado por quem usa o modo compartilhado.
let robotReady
async function robotProof(){
robotReady??=new Promise((ok,no)=>{let s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.crossOrigin='anonymous';s.onload=()=>ok();s.onerror=()=>{robotReady=null;no(Error('robo'))};document.head.append(s)})
await robotReady
return new Promise((ok,no)=>{let el=document.createElement('div');el.className='aiRobot';(document.querySelector('dialog[open]')||document.body).append(el);let end=(f,v)=>{clearTimeout(clock);try{turnstile.remove(id)}catch{}el.remove();f(v)},clock=setTimeout(()=>end(no,Error('robo')),60000),id=turnstile.render(el,{sitekey:aiShared.site,callback:x=>end(ok,x),'error-callback':()=>end(no,Error('robo'))})})}
async function askShared(tarefa,d){
if(tarefa==='resumo')throw Error('desligado')
if(!(aiShared||await sharedState()).ligado)throw Error('desligado')
let prova=await robotProof(),r;if(aiCut)throw aiBroke();try{r=await fetch('/api/ia',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tarefa,dados:d,prova}),signal:aiSignal(60000)})}catch{throw aiBroke()}
let j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.erro||'rede')
return iaResposta(tarefa,d,JSON.stringify(j))}
async function askAI(tarefa,dados){
let cfg=await aiSettings();if(cfg.modo==='off')throw Error('off')
let d=iaDados(tarefa,{idioma:lang,...dados}),k=tarefa==='conversa'?'':tarefa+JSON.stringify(d),old=k&&await aiStore('respostas',k).catch(()=>null);if(old)return old
let v=await(cfg.modo==='minha'?askOwn:askShared)(tarefa,d)
if(k)aiStore('respostas',k,v).catch(()=>{})
return v}

// ---------- Fatos do motor para a IA, e o texto dela com os lances na notação da pessoa
const aiNote=(l,fen)=>{let w=fen.split(' ')[1]==='w'?1:-1;return l.mate!=null?'#'+l.mate*w:(l.cp*w<0?'-':'+')+Math.abs(l.cp/100).toFixed(2)}
const sanLine=(fen,pv,n=8)=>{let c=new Chess(fen),o=[];for(let u of pv.slice(0,n))try{o.push(c.move(u).san)}catch{break}return o}
async function engineFacts(fen,extra){
let l=await askEngine(fen,{depth:15,multi:2}),out=l.map(x=>({nota:aiNote(x,fen),lances:sanLine(fen,x.pv)}))
if(extra&&!l.some(x=>x.pv[0]===extra)){let [x]=await askEngine(fen,{depth:15,moves:[extra]});if(x)out.push({nota:aiNote(x,fen),lances:sanLine(fen,x.pv)})}
return out.filter(x=>x.lances.length).slice(0,3)}
const aiMoves=s=>esc(s).replace(/(?<![\p{L}\d])(?:O-O(?:-O)?|[KQRBN][a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?|[a-h]x[a-h][1-8](?:=[QRBN])?)[+#]?(?![\p{L}\d])/gu,m=>formatMove(m,'w'))
const factLines=(fen,linhas)=>'<details class="bkPick"><summary>'+t('Linhas do motor usadas|Líneas del motor usadas|Engine lines used')+'</summary>'+linhas.map(l=>'<p class="bkP"><b>'+(l.nota[0]==='#'?t('mate |mate |mate ')+l.nota:l.nota.replace('-','−'))+'</b> '+l.lances.map((s,i)=>{let b=fen.split(' ')[1]==='b',n=+fen.split(' ')[5]+Math.floor((i+(b?1:0))/2),w=(i%2===0)!==b;return (w?n+'. ':i?'':n+'… ')+formatMove(s,w?'w':'b')}).join(' ')+'</p>').join('')+'</details>'
const aiLabel=()=>'<small class="aiTag">'+t('Gerada por IA. Pode errar; confira com o motor e o livro.|Generada por IA. Puede fallar; compárala con el motor y el libro.|Generated by AI. It can be wrong; check it against the engine and the book.')+'</small>'
// Botão "Explicar com IA": se ainda está desligada, leva para a tela de escolha.
async function aiRun(box,work){
let cfg=await aiSettings();if(cfg.modo==='off')return openAI()
if(box.dataset.busy)return
aiCut=false;box.dataset.busy=1;box.innerHTML='<div class="aiBox">'+aiWait()+'</div>'
try{let s=await work();if(box.isConnected)box.innerHTML='<div class="aiBox">'+s+'</div>'}
catch(e){if(box.isConnected)box.innerHTML='<div class="aiBox"><p>'+aiTrouble(e)+'</p><button id="aiSetup">'+t('Opções da IA|Opciones de IA|AI options')+'</button></div>'}
delete box.dataset.busy}
const aiButton=(act,label)=>'<button data-bk="'+act+'">'+ico('bulb')+(label||t('Explicar com IA|Explicar con IA|Explain with AI'))+'</button>'
async function explainFacts(fen,uci,livro,solucao){
let san=uci&&new Chess(fen).move(uci).san,linhas=await engineFacts(fen,uci),r=await askAI('explica',{fen,...(san?{lance:san}:{}),linhas,...(livro?{livro:livro.replace(/\s+/g,' ').slice(0,IA_LIMITES.livro)}:{}),...(solucao?.length?{solucao:solucao.slice(0,IA_LIMITES.lances)}:{})})
return '<p>'+aiMoves(r.texto)+'</p>'+factLines(fen,linhas)+aiLabel()}
// A resposta entra no próprio texto: abaixo do parágrafo do lance, ou no começo, quando é o resumo.
function aiPlace(top){
$('#bkAi')?.remove();let el=document.createElement('div'),chip=!top&&document.querySelector('.bkText .bkM.on');el.id='bkAi';el.setAttribute('aria-live','polite')
chip?(chip.closest('p,h4,.bkLine,.bkVar')||chip).after(el):$('.bkText').prepend(el)
setTimeout(()=>el.scrollIntoView({block:top?'center':'nearest',behavior:calm()?'auto':'smooth'}),60);return el}
function chapterPages(P,at=0){
// Só um trecho curto: até 4.000 letras a partir da página em que a leitura está.
let m=P.marcas||[],k=Math.max(0,m.findLastIndex(([i])=>i<=at)),ini=m[k]?.[0]||0,out=[],resta=IA_LIMITES.resumo,first=m[k]?.[1]||bk.b.caps[bk.cap].pag||1
for(let i=k;resta>200&&out.length<12;i++){let a=i===k?ini:m[i]?.[0];if(a==null)break;let z=m[i+1]?.[0]??P.txt.length,s=P.txt.slice(a,z).replace(/\s+/g,' ').trim().slice(0,resta);if(s.length>20)out.push({n:m[i]?.[1]||first,texto:s});resta-=s.length}
return out}
function quizBox(r,paginas){
let pg=n=>' <small class="bkPg">'+ +n+'</small>';return '<h4>'+t('Resumo das páginas |Resumen de las páginas |Summary of pages ')+paginas[0].n+'–'+paginas.at(-1).n+'</h4><ul>'+r.pontos.map(x=>'<li>'+esc(x.texto)+pg(x.pagina)+'</li>').join('')+'</ul>'+(r.perguntas.length?'<h4>'+t('Perguntas|Preguntas|Questions')+'</h4>'+r.perguntas.map(x=>'<details class="bkPick"><summary>'+esc(x.pergunta)+'</summary><p>'+esc(x.resposta)+pg(x.pagina)+'</p></details>').join(''):'')+aiLabel()}
Object.assign(BOOK_ACTS,{
iaLance(){let me=bk,n=me.P.nos[me.no];if(!n||me.fora.length)return;aiRun(aiPlace(),()=>explainFacts(beforeFen(me.P,me.no),n.uci,n.com))},
iaEx(){let P=bk.P,k=P.main[0];aiRun($('#bkAi'),()=>explainFacts(P.fen,P.nos[k].uci,P.motor?'':P.ex.texto,P.motor?[]:P.main.map(i=>P.nos[i].san)))},
iaCartao(){let x=bk.P.x,s=x.texto.replace(/\s+/g,' ').slice(0,IA_LIMITES.livro);aiRun($('#bkAi'),async()=>'<ul>'+(await askAI('resumo',{paginas:[{n:+x.pag,texto:s}]})).pontos.map(p=>'<li>'+aiMoves(p.texto)+'</li>').join('')+'</ul>'+aiLabel())},
iaResumo(){let me=bk,pg=chapterPages(me.P,me.P.nos[me.no]?.i||0);if(pg.length)aiRun(aiPlace(true),async()=>quizBox(await askAI('resumo',{paginas:pg}),pg))}})

// ---------- Tela da IA
async function openAI(msg=''){
let cfg=await aiSettings();if(bkOpen('ler')||bkOpen('confere'))bk.volta=true
let on=k=>cfg.modo===k,opt=(k,a,b,off)=>'<label class="aiMode'+(off?' off':'')+'"><input type="radio" name="aiMode" value="'+k+'"'+(on(k)?' checked':'')+(off?' disabled':'')+'><span><b>'+a+'</b><small>'+b+'</small></span></label>'
let steps=[t('Abra a página de chaves do Google AI Studio e entre com a sua conta Google.|Abre la página de claves de Google AI Studio y entra con tu cuenta de Google.|Open the Google AI Studio keys page and sign in with your Google account.'),t('Aceite os termos, se aparecerem. Para quem é novo, o Google já cria um projeto e uma chave.|Acepta los términos, si aparecen. Para quien es nuevo, Google ya crea un proyecto y una clave.|Accept the terms if they appear. For new users, Google creates a project and a key.'),t('Se não houver chave, crie uma. Não ative cobrança: a cota grátis basta para isto.|Si no hay clave, crea una. No actives la facturación: la cuota gratuita alcanza para esto.|If there is no key, create one. Do not turn on billing: the free quota is enough for this.'),t('Copie a chave inteira, cole aqui embaixo e use “Testar chave”.|Copia la clave completa, pégala aquí abajo y usa “Probar clave”.|Copy the whole key, paste it below and use “Test key”.')]
detail(t('IA (opcional)|IA (opcional)|AI (optional)'),'<div class="aiPanel"><p>'+t('A IA explica em palavras o que o Stockfish e o livro já mostram. Ela não escolhe lances nem dá notas. Sem ela, tudo continua funcionando.|La IA explica con palabras lo que Stockfish y el libro ya muestran. No elige jugadas ni da notas. Sin ella, todo sigue funcionando.|AI puts into words what Stockfish and the book already show. It does not choose moves or give scores. Without it, everything still works.')+'</p><p class="bkAlert">'+aiWarning()+'</p>'+
'<div role="radiogroup" aria-label="'+t('Modo da IA|Modo de IA|AI mode')+'">'+opt('off',t('Desligada|Desactivada|Off'),t('Nada é enviado.|No se envía nada.|Nothing is sent.'))+opt('minha',t('Minha chave|Mi clave|My key'),t('Os pedidos vão do seu navegador direto para o Google, na sua conta.|Las consultas van de tu navegador directo a Google, en tu cuenta.|Requests go from your browser straight to Google, on your account.'))+opt('todos',t('Compartilhado|Compartido|Shared'),'<span id="aiSharedNote">'+t('Vendo se está ligado…|Comprobando si está activo…|Checking whether it is on…')+'</span>',true)+'</div>'+
'<section id="aiOwn"'+(on('minha')?'':' hidden')+'><h3>'+t('Por que preciso de uma chave?|¿Por qué necesito una clave?|Why do I need a key?')+'</h3><p>'+t('O PawChess é grátis e não paga servidor de IA. Com a chave, o Google sabe que o pedido é seu e usa a sua cota grátis. Se você ativar cobrança no Google, o uso pode ser cobrado na sua conta; o PawChess não cobra nada.|PawChess es gratis y no paga un servidor de IA. Con la clave, Google sabe que la consulta es tuya y usa tu cuota gratuita. Si activas la facturación en Google, el uso puede cobrarse en tu cuenta; PawChess no cobra nada.|PawChess is free and does not pay for an AI server. With the key, Google knows the request is yours and uses your free quota. If you turn on billing at Google, usage may be charged to your account; PawChess charges nothing.')+'</p><p>'+t('A chave fica só neste aparelho. Não entra no backup e não passa pelo servidor do PawChess.|La clave queda solo en este dispositivo. No entra en la copia y no pasa por el servidor de PawChess.|The key stays on this device only. It is not in the backup and never goes through the PawChess server.')+'</p><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol><p><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">aistudio.google.com/apikey</a></p><small>'+t('Passos conforme a documentação do Google de dezembro de 2026. Se a tela estiver diferente, siga o que o Google mostrar.|Pasos según la documentación de Google de diciembre de 2026. Si la pantalla es distinta, sigue lo que muestre Google.|Steps from Google’s documentation, December 2026. If the screen looks different, follow what Google shows.')+'</small>'+
'<form id="aiForm" autocomplete="off"><label>'+t('Sua chave|Tu clave|Your key')+'<input type="password" id="aiKey" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="400" placeholder="'+(cfg.chave?aiMask(cfg.chave):'')+'"></label><div class="bkActs"><button class="main" id="aiTest">'+t('Testar chave|Probar clave|Test key')+'</button>'+(cfg.chave?'<button type="button" id="aiForget">'+t('Apagar chave|Borrar clave|Delete key')+'</button>':'')+'</div></form></section><p id="aiSay" role="status">'+msg+'</p></div>')
let s=await sharedState(),note=$('#aiSharedNote');if(!note)return
note.textContent=s.ligado?t('Poucos pedidos por dia, divididos entre todos. Usa a verificação contra robôs do Cloudflare.|Pocas consultas al día, repartidas entre todos. Usa la verificación contra robots de Cloudflare.|A few requests a day, shared by everyone. Uses Cloudflare’s robot check.'):t('Desligado no momento.|Desactivado por ahora.|Off at the moment.')
if(s.ligado){let i=document.querySelector('[name=aiMode][value=todos]');i.disabled=false;i.closest('label').classList.remove('off')}}
document.addEventListener('change',async e=>{if(e.target.name!=='aiMode')return;let v=e.target.value;await aiSettings();await saveAi({modo:v});$('#aiOwn').hidden=v!=='minha';$('#aiSay').textContent=v==='minha'&&!aiCfg.chave?t('Cole a chave e teste.|Pega la clave y pruébala.|Paste the key and test it.'):t('Salvo.|Guardado.|Saved.')})
document.addEventListener('submit',async e=>{if(e.target.id!=='aiForm')return
e.preventDefault();let k=$('#aiKey').value.trim()||aiCfg.chave||'',say=$('#aiSay'),b=$('#aiTest')
if(!/^[\x21-\x7e]{20,400}$/.test(k)){say.textContent=t('Isto não parece uma chave completa.|Esto no parece una clave completa.|This does not look like a full key.');return}
aiCut=false;b.disabled=true;say.textContent=t('Testando…|Probando…|Testing…')
try{let modelo=await findModel(k);await saveAi({chave:k,modelo,modo:'minha'});openAI(t('Chave funcionando. Modelo: |Clave funcionando. Modelo: |Key works. Model: ')+esc(modelo))}
catch(x){if(say.isConnected){say.textContent=x.message==='modelo'?t('A chave vale, mas não achei um modelo Flash-Lite nela.|La clave vale, pero no encontré un modelo Flash-Lite en ella.|The key works, but no Flash-Lite model was found for it.'):aiTrouble(x);b.disabled=false}}})
document.addEventListener('click',async e=>{let b=e.target.closest('button');if(!b)return
if(b.dataset.aiStop!=null){aiCut=true;aiStop?.abort();b.disabled=true}
if(b.id==='aiSetup'||b.id==='aiOpen')openAI()
if(b.id==='aiForget'){delete aiCfg.chave;await saveAi({modo:'off',modelo:''});openAI(t('Chave apagada deste aparelho.|Clave borrada de este dispositivo.|Key deleted from this device.'))}})
