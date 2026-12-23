// ---------- Notícias: torneios e resultados do dia, da API pública de transmissões do Lichess. Só consulta quando a pessoa abre a página.
const nwTitle=()=>t('Notícias|Noticias|News|Новости')
const NW='https://lichess.org/api/broadcast/',nwKeep=new Map(),nwId=s=>/^[A-Za-z0-9]{8}$/.test(s||'')
let nwRun=0,nwNow=null
// Guarda na memória por 5 minutos (1 minuto na rodada), para não repetir pedido.
async function nwGet(path,ms=3e5,kind='json'){
let old=nwKeep.get(path);if(old&&Date.now()-old.at<ms)return old.v
let r;try{r=await fetch(NW+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)})}catch{throw Error(navigator.onLine===false?'offline':'rede')}
if(!r.ok)throw Error(r.status===429?'limite':'rede')
let v=await r[kind]();if(nwKeep.size>12)nwKeep.delete(nwKeep.keys().next().value);nwKeep.set(path,{at:Date.now(),v});return v}
const nwTrouble=e=>'<p role="alert">'+(e.message==='offline'?t('Sem internet. As notícias precisam de conexão.|Sin internet. Las noticias necesitan conexión.|No internet. News needs a connection.|Нет интернета. Для новостей нужно подключение.'):e.message==='limite'?t('O Lichess pediu uma pausa. Tente daqui a um minuto.|Lichess pidió una pausa. Inténtalo en un minuto.|Lichess asked for a pause. Try again in a minute.|Lichess просит подождать. Попробуйте через минуту.'):t('Não consegui falar com o Lichess agora.|No pude conectar con Lichess ahora.|Could not reach Lichess right now.|Сейчас не удалось связаться с Lichess.'))+'</p><button data-news="tudo">'+t('Tentar de novo|Reintentar|Try again|Повторить')+'</button>'
const nwWhen=ms=>Number.isFinite(ms)?new Date(ms).toLocaleString(locale(),{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''
const nwLink=(path,name)=>'<a href="https://lichess.org/'+path+'" target="_blank" rel="noopener noreferrer">'+name+'</a>'
const nwFrom=()=>'<p class="mut">'+t('Dados das transmissões do |Datos de las transmisiones de |Data from the broadcasts of |Данные трансляций ')+nwLink('broadcast','Lichess')+'. '+t('Horários no seu fuso.|Horarios en tu zona.|Times in your time zone.|Время по вашему поясу.')+'</p>'
async function openNews(){
let run=++nwRun;nwNow=null;if(away('noticias')||!$('#nwBox'))sheet('noticias',nwTitle(),'<div id="nwBox">'+pupWait()+'</div>');else html('#nwBox',pupWait())
let d;try{d=await nwGet('top?page=1')}catch(e){if(run===nwRun&&!away('noticias'))html('#nwBox',nwTrouble(e));return}
if(run!==nwRun||away('noticias')||!$('#nwBox'))return
let ok=l=>(Array.isArray(l)?l:[]).filter(x=>nwId(x?.tour?.id)&&x.round),active=ok(d.active),live=active.filter(x=>x.round.ongoing),next=[...active.filter(x=>!x.round.ongoing&&!x.round.finished),...ok(d.upcoming)].sort((a,b)=>(a.round.startsAt||0)-(b.round.startsAt||0)),done=[...active.filter(x=>x.round.finished),...ok(d.past?.currentPageResults)]
let row=(x,when)=>'<li><button data-news="torneio:'+x.tour.id+'"><b>'+esc(x.tour.name)+'</b><span>'+[x.round.name,x.tour.info?.location,when].filter(Boolean).map(esc).join(' · ')+'</span></button></li>'
let part=(name,l,n,when)=>l.length?'<section class="nwPart"><h3>'+name+'</h3><ul>'+l.slice(0,n).map(x=>row(x,when(x))).join('')+'</ul></section>':''
html('#nwBox',nwFrom()+'<div class="nwGrid">'+(part(t('Ao vivo|En vivo|Live now|Сейчас идут'),live,14,()=>'')+part(t('Em breve|Próximamente|Coming up|Скоро'),next,10,x=>nwWhen(x.round.startsAt))+part(t('Terminados|Terminados|Finished|Завершены'),done,12,x=>nwWhen(x.round.finishedAt||x.round.startsAt))||'<p>'+t('Nenhum torneio agora.|Ningún torneo ahora.|No tournaments right now.|Сейчас турниров нет.')+'</p>')+'</div><h3>'+t('Para ler|Para leer|Reading|Почитать')+'</h3><p class="nwRead">'+[['https://www.fide.com/news','FIDE'],['https://theweekinchess.com/','The Week in Chess'],['https://lichess.org/blog/community','Lichess']].map(([u,n])=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+n+' ↗</a>').join('')+'</p>')}
async function openTourney(id,round=''){
let run=++nwRun;if(!nwId(id)||away('noticias'))return;let back='<button class="sublinha" data-news="tudo">← '+t('Todos os torneios|Todos los torneos|All tournaments|Все турниры')+'</button>'
if(nwNow?.id!==id)html('#nwBox',back+pupWait())
let T,R;try{T=await nwGet(id);let l=(T.rounds||[]).filter(r=>nwId(r.id));round=nwId(round)?round:(l.findLast(r=>r.ongoing)||l.findLast(r=>r.finished)||l[0])?.id||'';R=round?await nwGet('-/-/'+round,6e4):{games:[]}}catch(e){if(run===nwRun&&!away('noticias'))html('#nwBox',back+nwTrouble(e));return}
if(run!==nwRun||away('noticias')||!$('#nwBox'))return
nwNow={id,round,games:(R.games||[]).filter(g=>nwId(g?.id)&&g.players?.length===2)}
let i=T.tour?.info||{},rounds=(T.rounds||[]).filter(r=>nwId(r.id)),at=rounds.find(r=>r.id===round)
html('#nwBox',back+'<h3 class="nwName">'+esc(T.tour?.name||'')+'</h3><p class="mut">'+[i.location,i.format,i.tc].filter(Boolean).map(esc).join(' · ')+'</p><div class="nwTools"><label>'+t('Rodada|Ronda|Round|Тур')+' <select id="nwRound">'+rounds.map(r=>'<option value="'+r.id+'"'+(r.id===round?' selected':'')+'>'+esc(r.name)+(r.ongoing?' · '+t('ao vivo|en vivo|live|идёт'):'')+'</option>').join('')+'</select></label><label>'+t('Jogador|Jugador|Player|Игрок')+' <input type="search" id="nwFind"></label></div><p class="mut" id="nwSay" role="status">'+(at&&!at.ongoing&&!at.finished?nwWhen(at.startsAt):'')+'</p><ol id="nwGames"></ol>'+nwFrom()+'<p>'+nwLink('broadcast/-/'+(round?'-/'+round:id),t('Ver no Lichess|Ver en Lichess|See on Lichess|Открыть на Lichess'))+' ↗</p>')
nwGames()}
function nwGames(){
let q=plainText($('#nwFind')?.value||''),l=nwNow.games.filter(g=>!q||g.players.some(p=>plainText(p.name||'').includes(q))),who=p=>'<span>'+(p.title?'<small>'+esc(p.title)+'</small> ':'')+esc(p.name||'?')+(p.rating?' <small>'+(+p.rating)+'</small>':'')+'</span>'
let res=g=>/^(?:1-0|0-1|½-½|1\/2-1\/2)$/.test(g.status)?g.status.replace('1/2-1/2','½-½'):g.lastMove?t('ao vivo|en vivo|live|идёт'):'–'
html('#nwGames',l.slice(0,120).map(g=>'<li><button data-news="partida:'+g.id+'"'+(g.lastMove?'':' disabled')+'>'+who(g.players[0])+'<b>'+res(g)+'</b>'+who(g.players[1])+'</button></li>').join('')||'<li>'+t('Nenhuma partida aqui.|Ninguna partida aquí.|No games here.|Партий нет.')+'</li>')}
async function openNewsGame(id){
let me=nwNow,say=$('#nwSay');if(!me||!nwId(id))return;say.textContent=t('Abrindo a partida…|Abriendo la partida…|Opening the game…|Открываю партию…')
try{let all=await nwGet('round/'+me.round+'.pgn',6e4,'text'),pgn=all.split(/\n\n(?=\[Event )/).find(x=>x.includes('/'+id+'"]'));if(!pgn)throw Error('rede')
if(nwNow!==me||away('noticias'))return
let v=tagsOf(pgn).Variant;if(v&&v!=='Standard'){say.textContent=t('Esta partida é de uma variante, que a análise não cobre.|Esta partida es de una variante que el análisis no cubre.|This game is a variant that the analysis does not cover.|Это вариант шахмат, который разбор не поддерживает.');return}
closePage();enterGame({pgn:pgn.trim()+'\n',item:null,site:'',pick:'none',checked:true})}
catch(e){if(say.isConnected)say.innerHTML=nwTrouble(e)}}
document.addEventListener('click',e=>{let b=e.target.closest('[data-news]');if(!b)return;let [k,id]=b.dataset.news.split(':');if(k==='tudo')openNews();if(k==='torneio')openTourney(id).then(()=>window.scrollTo(0,0));if(k==='partida')openNewsGame(id)})
document.addEventListener('change',e=>{if(e.target.id==='nwRound'&&nwNow)openTourney(nwNow.id,e.target.value)})
document.addEventListener('input',e=>{if(e.target.id==='nwFind'&&nwNow)nwGames()})
