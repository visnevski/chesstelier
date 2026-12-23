// ---------- Conversa com o treinador (opcional, usa a IA escolhida pela pessoa).
// Ela só recebe fatos do app: linhas do motor, lances jogados, classes e o texto do autor. A conversa fica neste aparelho.
const CHAT={guarda:30,conversas:40,envia:6,compartilhado:2},chatTitle=()=>fischerCoach()?t('Conversar sobre o lance|Conversar sobre la jugada|Chat about the move|Обсудить ход'):t('Conversar com |Conversar con |Chat with ')+coachName()
// O texto da IA nunca aparece assinado com o nome de uma pessoa real.
const chatVoice=()=>fischerCoach()?t('Treinador (IA)|Entrenador (IA)|Coach (AI)|Тренер (ИИ)'):coachName()
const deepLabel=()=>t('Explicar a fundo com IA|Explicar a fondo con IA|Explain in depth with AI|Подробный разбор с ИИ')
const deepAsk=()=>t('Explique este lance a fundo: o que ele tenta, o que ele permite ao adversário, por que a primeira linha do motor é melhor ou igual, e o que devo lembrar em posições parecidas.|Explica esta jugada a fondo: qué intenta, qué le permite al rival, por qué la primera línea del motor es mejor o igual, y qué debo recordar en posiciones parecidas.|Explain this move in depth: what it tries to do, what it allows the opponent, why the first engine line is better or equal, and what I should remember in similar positions.|Подробно объясните этот ход: что он пытается сделать, что позволяет сопернику, почему первая линия движка лучше или равна, и что запомнить для похожих позиций.')
const deepButton=()=>training||drill||hide()||!cur().m?'':'<div class="bkActs"><button id="askDeep">'+ico('bulb')+deepLabel()+'</button></div>'
let chat=null
const chatKey=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('')
const chatNote=x=>Math.abs(x)>C.mateThreshold?'#'+(x<0?'-':'')+Math.max(1,Math.round(C.mateBase-Math.abs(x))):(x<0?'-':'+')+Math.abs(x/100).toFixed(2)
// Lances escritos na pergunta, na notação da pessoa ou em inglês, só se forem legais na posição.
const CHAT_PIECES=[{R:'K',D:'Q',T:'R',B:'B',C:'N'},{R:'K',D:'Q',T:'R',A:'B',C:'N'},{},{'Кр':'K','Ф':'Q','Л':'R','С':'B','К':'N'}]
function askedMoves(s,fen){
let legal=new Chess(fen).moves({verbose:true}),out=[],plain=x=>x.replace(/[+#=x]/g,'')
for(let m of s.match(/(?<![\p{L}\d])(?:[O0]-[O0](?:-[O0])?|(?:Кр|\p{Lu})?[a-h]?[1-8]?[x:]?[a-h][1-8](?:=?\p{Lu})?)(?![\p{L}\d])/gu)||[]){
let tidy=m.replace(/0/g,'O').replace(':','x'),map=CHAT_PIECES[lang]||{},own=tidy.replace(/Кр|\p{Lu}/gu,c=>map[c]||c),hit=null
if(/^O/.test(tidy))own=tidy
for(let w of [own,tidy])hit||=legal.find(x=>plain(x.san)===plain(w))
if(hit&&!out.includes(hit.lan))out.push(hit.lan)}
return out.slice(0,2)}
const asLine=(fen,l)=>({nota:chatNote(l.v),lances:sanLine(fen,l.seq)})
// Posição aberta na análise ou no tabuleiro livre.
function boardFacts(deep){
let p=cur(),g=branch.length?p.grade:stats[idx],a=branch.length?p.parentEval:pair(idx)[0],b=branch.length?p:pair(idx)[1],m=p.m,fen=m.before
let linhas=(a?.lines||[]).filter(l=>l.seq?.length).slice(0,deep?3:2).map(l=>asLine(fen,l))
if(linhas.length&&b?.lines&&!linhas.some(l=>l.lances[0]===m.san))linhas.push({nota:chatNote(v(b)),lances:[m.san,...sanLine(m.after,b.lines[0]?.seq||[],7)]})
let fatos=[];if(g)fatos.push('Class of the move in the app: '+labels()[g.k])
if(!free&&opening)fatos.push(('Opening: '+opening).slice(0,160))
if(me)fatos.push('The user plays '+(me==='w'?'White':'Black'))
// A fundo: chance antes e depois e o que o lance deixa capturar, tudo do Stockfish e do app.
if(deep&&g){fatos.push('Winning chance of the player who moved: '+Math.round(g.before*100)+'% before, '+Math.round(g.after*100)+'% after');if(g.k>=6&&g.trade?.hit?.san)fatos.push('After the move the opponent can play '+g.trade.hit.san)}
if(!free&&!deep)stats.map((s,i)=>({s,i})).filter(({s,i})=>s&&[7,8,9].includes(s.k)&&game[i]?.m&&(!me||game[i].m.color===me)).sort((x,y)=>y.s.peLoss-x.s.peLoss).slice(0,4).forEach(({s,i})=>{let z=game[i].m,best=pair(i)[0]?.lines?.[0]?.seq[0],n=+z.before.split(' ')[5];fatos.push(('Weak move of the game: '+n+(z.color==='w'?'. ':'... ')+z.san+' ('+labels()[s.k]+')'+(best?', engine preferred '+new Chess(z.before).move(best).san:'')).slice(0,160))})
let antes=[...(branch.length?game.slice(1,idx+1).map(x=>x.m?.san):game.slice(1,idx).map(x=>x.m?.san)),...branch.slice(0,-1).map(x=>x.m.san)].filter(Boolean).slice(-24)
return {fen,lance:m.san,depois:m.after,linhas,fatos,partida:antes}}
async function chatFromBoard(deep){
let p=cur();if(!p.m||training||drill||hide())return
let f=boardFacts(deep===true),k='p'+await chatKey(free?f.fen:[h.White,h.Black,h.Date,h.UTCTime,...game.slice(1,60).map(x=>x.m?.san)].join('|'));await openChat({k,rotulo:moveNo(f.fen,true)+formatMove(p.m),f,fundo:deep===true});if(deep===true&&chat?.f===f&&$('#chatForm'))sendChat(deepAsk())}
function chatFromBook(){
let me=bk,n=me.P.nos[me.no];if(!n||me.fora.length)return
let fen=beforeFen(me.P,me.no),san=new Chess(fen).move(n.uci).san,pages=chapterPages(me.P,n.i||0)[0],livro=[n.com||'',pages?.texto||''].filter(Boolean).join(' ').replace(/\s+/g,' ').slice(0,IA_LIMITES.livro)
me.volta=true;openChat({k:'l'+me.id,rotulo:moveNo(fen,true)+formatMove(san,fen.split(' ')[1]),f:{fen,lance:san,depois:n.fen,linhas:[],fatos:pages?['The book text comes from page '+pages.n]:[],livro}})}
async function openChat(c){
let cfg=await aiSettings();if(cfg.modo==='off')return openAI()
c.m=(await aiStore('conversas',c.k).catch(()=>null))?.m||[];chat=c
detail(c.geral?talkTitle():chatTitle(),'<div class="chat"><p class="mut">'+(c.geral?t('Pergunte o que quiser sobre xadrez. Vai junto um resumo dos seus erros e treinos, sem nomes.|Pregunta lo que quieras sobre ajedrez. Se envía un resumen de tus errores y entrenamientos, sin nombres.|Ask anything about chess. A summary of your mistakes and practice is sent along, without names.|Спрашивайте о шахматах что угодно. Вместе уходит сводка ошибок и тренировок, без имён.'):t('Sobre o lance |Sobre la jugada |About the move ')+'<b>'+c.rotulo+'</b>')+'</p><div id="chatLog" role="log" aria-live="polite"></div><div class="bkActs" id="chatTips">'+(c.geral?talkTips():(c.f.livro?[t('O que o autor quer mostrar aqui?|¿Qué quiere mostrar el autor aquí?|What is the author showing here?')]:[t('O que eu deveria treinar depois desta partida?|¿Qué debería entrenar después de esta partida?|What should I practice after this game?')]).concat(t('Qual é a ideia deste lance?|¿Cuál es la idea de esta jugada?|What is the idea of this move?'),t('Qual era o melhor plano?|¿Cuál era el mejor plan?|What was the best plan?'))).map(s=>'<button data-ask>'+s+'</button>').join('')+'</div><form id="chatForm"><label for="chatText" class="sr">'+t('Sua pergunta|Tu pregunta|Your question')+'</label><input id="chatText" maxlength="'+IA_LIMITES.pergunta+'" autocomplete="off" placeholder="'+(c.geral?t('Sua dúvida de xadrez|Tu duda de ajedrez|Your chess question|Ваш вопрос о шахматах'):t('Pergunte sobre esta posição|Pregunta sobre esta posición|Ask about this position'))+'"><button class="main">'+t('Enviar|Enviar|Send')+'</button></form><small>'+aiWarning()+'</small><div class="bkActs"><button id="aiSetup">'+t('Opções da IA|Opciones de IA|AI options')+'</button>'+(c.geral?'':'<button data-talk>'+t('Conversa geral|Conversación general|General chat|Общий разговор')+'</button>')+'<button id="chatClear"'+(c.m.length?'':' hidden')+'>'+t('Apagar conversa|Borrar conversación|Delete chat')+'</button></div></div>')
drawChat()}
function drawChat(wait){
let el=$('#chatLog');if(!el)return
el.innerHTML=chat.m.map(x=>'<div class="say '+(x.quem==='u'?'mine':'')+'"><small>'+(x.quem==='u'?t('Você|Tú|You')+(x.sobre?' · '+esc(x.sobre):''):chatVoice())+'</small><p>'+(x.quem==='u'?esc(x.texto):aiMoves(x.texto))+'</p>'+(x.linhas?.length?factLines(x.fen,x.linhas):'')+'</div>').join('')+(wait?aiWait():'')+(chat.m.some(x=>x.quem==='t')?aiLabel():'')
$('#chatClear').hidden=!chat.m.length;$('#chatTips').style.display=chat.m.length?'none':'';el.lastElementChild?.scrollIntoView({block:'nearest'})}
async function chatLines(c,q){
if(c.fundo&&!c.pronto&&c.f.depois&&!new Chess(c.f.depois).isGameOver()){c.pronto=1
for(let x of await askEngine(c.f.depois,{depth:16,multi:2})){let l=[c.f.lance,...sanLine(c.f.depois,x.pv,9)];if(l[1]&&c.f.linhas.length<IA_LIMITES.linhas&&!c.f.linhas.some(o=>o.lances[0]===l[0]&&o.lances[1]===l[1]))c.f.linhas.push({nota:aiNote(x,c.f.depois),lances:l})}}
let f=c.f,linhas=f.linhas.length?[...f.linhas]:await engineFacts(f.fen,new Chess(f.fen).move(f.lance).lan)
for(let u of askedMoves(q,f.fen)){if(linhas.some(l=>l.lances[0]===sanLine(f.fen,[u])[0]))continue;let [x]=await askEngine(f.fen,{depth:15,moves:[u]});if(x)linhas.push({nota:aiNote(x,f.fen),lances:sanLine(f.fen,x.pv)})}
// Também vale perguntar sobre a resposta ao lance.
if(linhas.length===(f.linhas.length||linhas.length)&&f.depois)for(let u of askedMoves(q,f.depois)){let [x]=await askEngine(f.depois,{depth:15,moves:[u]});if(x)linhas.push({nota:aiNote(x,f.depois),lances:[f.lance,...sanLine(f.depois,x.pv,7)]})}
return linhas.filter(l=>l.lances.length).slice(0,IA_LIMITES.linhas)}
async function sendChat(q){
let c=chat;q=q.trim().slice(0,IA_LIMITES.pergunta);if(!q||!c||c.busy)return
aiCut=false;c.busy=true;let old=c.m.slice(-(aiCfg.modo==='todos'?CHAT.compartilhado:CHAT.envia)).map(x=>({quem:x.quem,texto:x.texto.slice(0,IA_LIMITES.fala)})),mine={quem:'u',texto:q,sobre:c.rotulo.replace(/<[^>]*>/g,'')};c.m.push(mine);drawChat(true);$('#chatText').value=''
try{
let f=c.f,linhas=c.geral?[]:await chatLines(c,q),r=await askAI(c.geral?'geral':'conversa',c.geral?{fatos:f.fatos,pergunta:q,historico:old}:{fen:f.fen,lance:f.lance,linhas,fatos:f.fatos,...(f.partida?.length?{partida:f.partida}:{}),...(f.livro?{livro:f.livro}:{}),pergunta:q,historico:old})
c.m.push({quem:'t',texto:r.texto,fen:f.fen,linhas});c.m=c.m.slice(-CHAT.guarda);saveChat(c);if(chat===c)drawChat()
}catch(e){c.m=c.m.filter(x=>x!==mine);if(chat===c&&$('#chatLog')){drawChat();$('#chatLog').insertAdjacentHTML('beforeend','<p class="bkAlert" role="alert">'+aiTrouble(e)+'</p>');$('#chatText').value||=q}}
c.busy=false;if(spot!=='livros')closeBookEngine()}
async function saveChat(c){try{await aiStore('conversas',c.k,{m:c.m,em:Date.now()});let d=await aiDb,s=d.transaction('conversas','readwrite').objectStore('conversas'),all=[];s.openCursor().onsuccess=e=>{let z=e.target.result;if(z){all.push([z.value.em,z.key]);return z.continue()}all.sort((a,b)=>b[0]-a[0]).slice(CHAT.conversas).forEach(([,k])=>s.delete(k))}}catch{bookError()}}
BOOK_ACTS.iaConversa=chatFromBook
document.addEventListener('submit',e=>{if(e.target.id==='chatForm'){e.preventDefault();sendChat($('#chatText').value)}})
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return
if(b.id==='askCoach')chatFromBoard()
if(b.id==='askDeep')chatFromBoard(true)
if(b.dataset.ask!=null)sendChat(b.textContent)
if(b.id==='chatClear'){aiStore('conversas',chat.k,null).catch(bookError);chat.m=[];drawChat()}})
