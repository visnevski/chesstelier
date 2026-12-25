// ---------- Início: abas Plano do dia e Partidas, lista de partidas, sequência e perfil. Tudo local.
let homeTab=kept('paw.homeTab')||'plano',listTab='recentes',proView=kept('paw.pro')==='1'
const planTitle=()=>t('Plano do dia|Plan del día|Today’s plan'),gamesTitle=()=>t('Partidas|Partidas|Games')
const ownNicks=site=>[...accounts].filter(([k,v])=>v==='yes'&&k.startsWith(site+':')).map(([k])=>k.slice(3))
function setHomeTab(k){homeTab=k;keep('paw.homeTab',k);drawHomeTabs();if(k==='plano')drawPlan();else autoGuide()}
function drawHomeTabs(){
$('#home').dataset.tab=homeTab;installInvite()
html('#homeTabs',homeTab==='partidas'?'<h1>'+gamesTitle()+'</h1>'+boardLinks():'');begInvite();visitTip();markMenu()}

// ---------- Partidas
function pickList(k){
listTab=k;$('#results').hidden=!['recentes','lichess'].includes(k);$('#historyList').hidden=k!=='analisadas'
html('#listTabs',[['recentes',t('Recentes|Recientes|Recent')],['analisadas',t('Analisadas|Analizadas|Analyzed')+(historyRows.length?' ('+historyRows.length+')':'')],...(liRows?.length?[['lichess','Lichess ('+liRows.length+')']]:[])].map(([i,n])=>'<button role="tab" data-list="'+i+'" aria-selected="'+(i===k)+'" class="'+(i===k?'active':'')+'">'+n+'</button>').join(''))}
const folderKey=pgn=>'paw.library.v1.'+histID(pgn)
function gameFolder(pgn){
try{let value=JSON.parse(kept(folderKey(pgn)))
if(typeof value?.folder==='string'&&Array.isArray(value.tags)&&value.tags.every(x=>typeof x==='string'))return value}catch{}
return {folder:'',tags:[]}}
function folderOptions(){
return [...new Set(historyRows.map(r=>gameFolder(r.pgn).folder).filter(Boolean))].sort((a,b)=>a.localeCompare(b,locale())).map(f=>'<option value="'+esc(f)+'">'+esc(f)+'</option>').join('')}
function updateFolders(){
let el=$('#gameFolder')
if(!el)return
let before=el.value,options=folderOptions()
el.innerHTML='<option value="">'+t('Todas as pastas|Todas las carpetas|All folders|Все папки')+'</option>'+options
el.hidden=!options
if([...el.options].some(o=>o.value===before))el.value=before}
function listHeader(){
shownGames=30
let pick=(id,title,keys,label)=>'<select id="'+id+'" aria-label="'+t(title)+'"><option value="">'+t(title)+': '+t('todos|todos|all')+'</option>'+keys.map(k=>'<option value="'+k+'">'+label(k)+'</option>').join('')+'</select>',foe=t('Jogador, abertura ou ECO|Jugador, apertura o ECO|Player, opening or ECO|Игрок, дебют или ECO')
html('#filters','<input type="search" id="foe" autocomplete="off" spellcheck="false" aria-label="'+foe+'" placeholder="'+foe+'">'+pick('rate','Ritmo|Ritmo|Time control',['bullet','blitz','rapid','daily'],speedName)+pick('outcome','Resultado|Resultado|Result',['w','d','l'],outcomeName)+pick('gameColor','Minha cor|Mi color|My color|Мой цвет',['w','b'],colorWord)+pick('myMistake','Meus erros|Mis errores|My mistakes|Мои ошибки',[6,7,8,9],k=>labels()[k])+'<select hidden id="gameFolder" aria-label="'+t('Pasta|Carpeta|Folder|Папка')+'"></select><details id="gameDates"><summary>'+t('Período e ordem|Período y orden|Date range and order|Период и порядок')+'</summary><div><label>'+t('De|Desde|From|С')+'<input type="date" id="fromGame"></label><label>'+t('Até|Hasta|Through|По')+'<input type="date" id="toGame"></label><select id="sortGame" aria-label="'+t('Ordem|Orden|Order|Порядок')+'"><option value="">'+t('Mais recentes|Más recientes|Newest first|Сначала новые')+'</option><option value="asc">'+t('Mais antigas|Más antiguas|Oldest first|Сначала старые')+'</option></select></div><small id="dateWarning" role="status"></small></details><button id="clearGames">'+t('Limpar filtros|Limpiar filtros|Clear filters|Сбросить фильтры')+'</button><button id="proView" aria-pressed="'+proView+'" class="'+(proView?'on':'')+'">'+t('Visão avançada|Vista avanzada|Advanced view')+'</button><button id="refresh">'+ico('refresh')+t('Atualizar|Actualizar|Refresh')+'</button>')
updateFolders()
$('#clearGames').onclick=()=>{
for(let el of document.querySelectorAll('#filters input,#filters select'))el.value=''
$('#foe').oninput();$('#foe').focus()}
$('#sortGame').onchange=$('#fromGame').onchange=$('#toGame').onchange=$('#myMistake').onchange=$('#gameFolder').onchange=$('#gameColor').onchange=$('#foe').oninput=$('#rate').onchange=$('#outcome').onchange=()=>{shownGames=30;drawLists()}}
// Partida sem nomes: 'Brancas' e 'Pretas' ficaram gravados no idioma da época. Só traduz quando os dois são o nome padrão.
const SIDE_NAMES={w:['Brancas','Blancas','White','Белые'],b:['Pretas','Negras','Black','Чёрные']}
const sideTags=h=>(!h.White||SIDE_NAMES.w.includes(h.White))&&(!h.Black||SIDE_NAMES.b.includes(h.Black))?{...h,White:colorWord('w'),Black:colorWord('b')}:h
const paceText=g=>!g.rate||g.rate==='?'?t('Ritmo não informado|Ritmo no indicado|No time control given|Контроль не указан'):g.rate==='-'?t('Sem relógio|Sin reloj|No clock|Без часов'):speedName(g.speed)+' '+tcText(g.rate)
const factCache=new Map()
// Abertura e número de lances lidos direto do texto, sem refazer a partida.
function pgnFacts(pgn){
let x=factCache.get(pgn);if(x)return x
let sans=pgn.replace(/^\[.*\]\s*$/gm,'').replace(/\{[^}]*\}/g,' ').replace(/\([^)]*\)/g,' ').split(/\s+/).map(s=>s.replace(/^\d+\.+/,'').replace(/[!?]+$/,'')).filter(s=>/^[A-Za-z]/.test(s)),seq='',op=''
if(!/^\[FEN /m.test(pgn))for(let s of sans.slice(0,C.bookPlies)){seq+=(seq?' ':'')+s;if(!prefixes.has(seq))break;op=eco[seq]||op}
x={moves:Math.ceil(sans.length/2),op};factCache.set(pgn,x);return x}
// Só apresentação da precisão já calculada.
const levelOf=a=>a>=90?['l3',t('afiada|afilada|sharp')]:a>=80?['l2',t('firme|firme|solid')]:a>=70?['l1',t('mediana|media|average')]:['l0',t('difícil|difícil|rough')]
function accOf(r){let s=r?.analyses?.[r.review]?.appSummary;return ['white','black'].map(k=>Number.isFinite(s?.[k]?.accuracy)?s[k].accuracy:null)}
function gameRow(g){
let f=pgnFacts(g.pgn),[w,b]=accOf(g.row),mine=g.side==='b'?b:w,foe=g.side==='b'?w:b,d=new Date(g.when),op=f.op.replace(/^[A-E]\d\d · /,''),right
if(!g.row)right='<span class="gmGo">'+t('Analisar|Analizar|Analyze')+'</span>'
else if(g.row.analyses?.[g.row.review]?.partial)right='<span class="gmAcc half"><b>'+(g.side&&mine!=null?decN(mine,1)+'%':w!=null?decN(w,1)+' / '+decN(b,1):'—')+'</b><i>'+t('conferência interrompida|verificación interrumpida|check interrupted|проверка прервана')+'</i><i class="go">'+t('Continuar|Continuar|Continue|Продолжить')+' ›</i></span>'
else if(g.side&&mine!=null){let [k,n]=levelOf(mine);right='<span class="gmAcc"><b>'+decN(mine,1)+'%</b><i class="'+k+'" data-lv="'+k+'" title="'+levelSays(k)+'">'+n+'</i></span>'}
else right='<span class="gmAcc"><b>'+(w!=null?decN(w,1)+' / '+decN(b,1):'—')+'</b><i>'+t('analisada|analizada|analyzed')+'</i></span>'
let meta=[paceText(g),f.moves+t(' lances| jugadas| moves'),op&&translateOpening(op)].filter(Boolean)
let group=g.row&&gameFolder(g.pgn)
if(group?.folder)meta.push('▸ '+group.folder)
if(group?.tags.length)meta.push(group.tags.map(x=>'#'+x).join(' '))
let more=proView?[g.when&&d.toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'}),f.op.slice(0,3),g.side&&g.elo2&&t('seu rating |tu rating |your rating ')+g.elo2,g.side&&foe!=null&&t('adversário |rival |opponent ')+foe.toFixed(1)+'%'].filter(Boolean):[]
let name=g.side?'<i class="dotSide '+g.side+'" title="'+colorWord(g.side)+'"></i><b>'+esc(g.opp||'—')+'</b>'+(g.elo?' <small>'+esc(g.elo)+'</small>':''):'<b>'+esc(g.both)+'</b>'
return '<div class="gm r-'+(g.side&&g.result!=='*'?g.result:'n')+'"><button class="gmMain" '+g.attr+'><span class="gmFace" aria-hidden="true">'+esc((g.side?g.opp:g.both)?.[0]?.toUpperCase()||'?')+'</span><span class="gmText"><span class="gmName">'+name+'</span><small>'+(g.side?'<b>'+outcomeName(openKind(g.result,g.pgn))+'</b> · ':'')+esc(meta.join(' · '))+'</small>'+(more.length?'<small>'+esc(more.join(' · '))+'</small>':'')+'</span>'+right+'</button>'+(g.row?'<button class="gmMore" data-more="'+g.at+'" aria-label="'+t('Opções da partida|Opciones de la partida|Game options')+'">⋯</button>':'')+'</div>'}
const filtered=list=>{
let words=plain($('#foe')?.value.trim()||'').split(/\s+/).filter(Boolean),r=$('#rate')?.value,o=$('#outcome')?.value,color=$('#gameColor')?.value,folder=$('#gameFolder')?.value,mistake=$('#myMistake')?.value
let start=$('#fromGame')?.value,end=$('#toGame')?.value,warning=$('#dateWarning')
if(warning){
warning.textContent=start&&end&&end<start?t('Datas invertidas|Fechas invertidas|End precedes start|Конец раньше начала'):''
$('#gameDates').classList.toggle('active',!!(start||end||$('#sortGame').value))}
let found=list.filter(g=>{
if(start||end){
if(!g.when)return false
let key=dayKey(g.when)
if(start&&key<start||end&&key>end)return false}
if(color&&color!==g.side||r&&g.speed!==r||o&&(!g.side||g.result!==o))return false
if(mistake){
let game=g.row,data=game?.analyses?.[game.review]||Object.values(game?.analyses||{})[0],side=game&&ownedSide(game)
if(!side||!data?.moves?.some(m=>m.color===side&&labelSets.some(labels=>labels[+mistake]===m.classification)))return false}
let group=(folder||words.length)&&g.row?gameFolder(g.pgn):null
if(folder&&group?.folder!==folder)return false
if(!words.length)return true
let h=tagsOf(g.pgn),op=pgnFacts(g.pgn).op
let terms=plain([group?.folder,...(group?.tags||[]).map(x=>'#'+x),g.both,g.opp,h.White,h.Black,h.Opening,h.Variation,h.ECO,op,op&&translateOpening(op.replace(/^[A-E]\d\d · /,''))].filter(Boolean).join(' '))
return words.every(word=>terms.includes(word))
})
let sign=$('#sortGame')?.value==='asc'?1:-1
return found.sort((a,b)=>!a.when||!b.when?Number(!!b.when)-Number(!!a.when):sign*(a.when-b.when))}
// Placar do dia por extenso; o que é zero não aparece.
function dayScore(s){
let one=(n,a,b,ru)=>n?lang===3?ru+' '+n:n+' '+t(n===1?a:b):''
return [one(s.w,'vitória|victoria|win','vitórias|victorias|wins','победы'),one(s.l,'derrota|derrota|loss','derrotas|derrotas|losses','поражения'),one(s.d,'empate|tablas|draw','empates|tablas|draws','ничьи')].filter(Boolean).join(' · ')}
function dayList(list){
if(!list.length)return ''
let exportLabel=t('Exportar PGN|Exportar PGN|Export PGN|Экспорт PGN')
let out='<button data-export-games>'+exportLabel+' ('+list.length+')</button>',day='',keyOf=g=>g.when?new Date(g.when).toDateString():'?',score={},today=new Date().toDateString(),yesterday=new Date(Date.now()-864e5).toDateString()
for(let g of list)if(g.side){let k=openKind(g.result,g.pgn);if(k==='*')continue;let s=score[keyOf(g)]??={w:0,d:0,l:0,x:0};s[k]++}
for(let g of list.slice(0,shownGames)){
let key=keyOf(g),s=score[key]
if(key!==day){day=key;out+='<h3 class="day"><span>'+(key===today?t('Hoje|Hoy|Today'):key===yesterday?t('Ontem|Ayer|Yesterday'):g.when?new Date(g.when).toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'—')+'</span>'+(s?'<b>'+dayScore(s)+(s.x?(s.w+s.l+s.d?' · ':'')+s.x+' '+(s.x===1?t('cancelada|cancelada|aborted|отменена'):t('canceladas|canceladas|aborted|отменено')):'')+'</b>':'')+'</h3>'}
out+=gameRow(g)}
if(list.length>shownGames)out+='<button id="moreGames">'+t('Mostrar mais|Mostrar más|Show more')+' ('+(list.length-shownGames)+')</button>'
return out}
const none=()=>pupSays(6,t('Nenhuma partida com esses filtros.|Ninguna partida con esos filtros.|No games match these filters.'))
function recentMatches(){
let known=new Map(historyRows.map((r,i)=>[histID(r.pgn),i])),list=filtered(remote.map((g,i)=>{let at=known.get(histID(g.pgn)),h=tagsOf(g.pgn);return {...g,at,row:historyRows[at],elo2:g.side==='w'?h.WhiteElo:h.BlackElo,attr:'data-game="'+i+'"'}}))
return list}
function showList(){
if(!remote.length)return html('#results',pupSays(13,t('Busque pelo seu nick para ver as partidas aqui.|Busca por tu usuario para ver las partidas aquí.|Search your username to see games here.')))
let list=recentMatches()
html('#results',(recentAt?'<small class="mut">'+t('Atualizado |Actualizado |Updated ')+new Date(recentAt).toLocaleString(locale(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</small>'+(remote.length&&!recentKept(activeSite,nick(activeSite))?'<small class="mut" id="onlyLooking">'+t('Você está só vendo este jogador: a lista some ao recarregar.|Solo estás mirando a este jugador: la lista desaparece al recargar.|You are just watching this player: the list goes away on reload.|Вы просто смотрите этого игрока: после перезагрузки список исчезнет.')+'</small>':''):'')+(dayList(list)||none()))}
function historyHtml(){
if(!historyRows.length)return '<p class="mut">'+t('Nenhuma partida analisada ainda.|Aún no hay partidas analizadas.|No analyzed games yet.')+'</p>'
return dayList(historyMatches())||none()}
function historyMatches(){
let list=historyRows.map((r,i)=>{let h=sideTags(tagsOf(r.pgn)),side=ownedSide(r),x=remoteRow(r.pgn,h,side!=='b');return {...x,when:x.when||r.time,side,both:[h.White||colorWord('w'),h.Black||colorWord('b')].join(' × '),elo2:side==='w'?h.WhiteElo:h.BlackElo,row:r,at:i,attr:'data-history="'+i+'"'}}).sort((a,b)=>b.when-a.when)
return filtered(list)}
document.addEventListener('click',e=>{
let button=e.target.closest('[data-export-games]')
if(!button)return
let list=button.closest('#historyList')?historyMatches():recentMatches()
if(list.length)download(list.map(g=>g.pgn.trim()).join('\n\n')+'\n','Chesstelier-'+list.length+'.pgn')
})
function drawLists(){showList();html('#historyList',historyHtml())}
function gameMenu(i){
let r=historyRows[i];if(!r)return
let h=sideTags(tagsOf(r.pgn)),title=ownedSide(r)?t('Minha partida|Mi partida|My game'):ownership(r)==='ask'?t('Você jogou? Indique o lado|¿Jugaste? Elige tu color|Did you play? Choose a side'):otherGame()
detail(esc([h.White||'—',h.Black||'—'].join(' × ')),'<div class="gameMenu"><button class="main" data-history="'+i+'">'+(r.analyses?.[r.review]?.partial?t('Continuar a análise|Continuar el análisis|Continue the analysis|Продолжить анализ'):t('Abrir análise|Abrir análisis|Open analysis'))+'</button><button data-edit-owner="'+i+'">'+title+' · '+t('Trocar|Cambiar|Change')+'</button>'+(r.analyses?.[r.review]?.appSummary?'<button data-precision="'+i+'">'+t('Precisão|Precisión|Accuracy')+'</button>':'')+'<button id="organizeGame">'+t('Pasta e etiquetas|Carpeta y etiquetas|Folder and tags|Папка и метки')+'</button><button data-remove-game="'+i+'">'+t('Apagar|Borrar|Delete')+'</button></div>')
$('#organizeGame').onclick=()=>organizeGame(r)}
function organizeGame(r){
let key=folderKey(r.pgn),before=kept(key),group=gameFolder(r.pgn)
detail(t('Organizar partida|Organizar partida|Organize game|Организовать партию'),'<div class="gameMenu"><label>'+t('Pasta|Carpeta|Folder|Папка')+'<input id="folderName" maxlength="80" list="existingFolders"></label><datalist id="existingFolders">'+folderOptions()+'</datalist><label>'+t('Etiquetas separadas por vírgula|Etiquetas separadas por comas|Comma-separated tags|Метки через запятую')+'<input id="gameTags" maxlength="240"></label><button id="saveGroup">'+t('Salvar|Guardar|Save|Сохранить')+'</button><small id="groupMsg" role="status"></small></div>')
$('#folderName').value=group.folder;$('#gameTags').value=group.tags.join(', ')
$('#saveGroup').onclick=()=>{
let value=JSON.stringify({folder:$('#folderName').value.trim(),tags:[...new Set($('#gameTags').value.split(',').map(v=>v.trim().replace(/^#+/,'')).filter(Boolean))]})
if(kept(key)!==before){$('#groupMsg').textContent=t('A partida mudou. Reabra as opções.|La partida cambió. Vuelve a abrir las opciones.|Game changed. Reopen the options.|Партия изменилась. Откройте настройки заново.');return}
keep(key,value)
if(kept(key)!==value){$('#groupMsg').textContent=t('Erro ao salvar|Error al guardar|Could not save|Ошибка сохранения');return}
$('#details').close();updateFolders();drawLists()}}
// O campo começa com a conta da pessoa, não com o último nick pesquisado.
function fillOwnNick(){for(let s of ['cc','li']){let own=ownNicks(s);if(own.length&&!own.includes(nick(s)))keep('paw.'+s,own[0])}}
function nickChips(){
let own=ownNicks(activeSite);if(!$('#nickChips'))return
html('#nickChips',own.length&&fonte!=='pgn'?'<small>'+t('Suas contas|Tus cuentas|Your accounts')+'</small>'+own.map(u=>'<button data-nick="'+esc(u)+'" aria-pressed="'+(u===nick(activeSite))+'" class="'+(u===nick(activeSite)?'on':'')+'">'+esc(u)+'</button>').join(''):famousRow());$('#liOpen')?.remove();if(activeSite==='li'&&fonte!=='pgn'&&liCan())$('#nickChips').insertAdjacentHTML('afterend','<button class="sublinha" id="liOpen">'+(liSaved()?t('Conexão com o Lichess|Conexión con Lichess|Lichess connection|Подключение к Lichess'):liTitle())+'</button>')}
function useNick(u){
keep('paw.'+activeSite,u);$('#nick'+activeSite).value=u;nickChips();storedRecent()
if(remote.length){listHeader();drawLists();pickList('recentes')}else search(false,null,true)}

// ---------- Plano do dia
let planRun=0
// Lê as partidas aos poucos para não travar a tela, principalmente no celular.
async function warmGames(stale){
for(let [i,r] of historyRows.filter(ownedSide).slice(0,150).entries()){
let x=digest(r),row=historyRows.indexOf(r);if(row<0)return false
if(x&&x.acc!=null&&!x.cards)cardsOf(Object.assign(x,{row}))
if(i%2)await new Promise(ok=>setTimeout(ok));if(stale())return false}
return true}
const minutes=x=>x.k==='loss'?5:x.k==='lines'?4:Math.max(1,Math.round((x.k==='round'?x.n:x.ids.length)*25/60))
function planSteps(){
let names=themes(),done=new Set(diary()[dayKey()]?.done||[]),n=x=>x.k==='round'?x.n:x.ids?.length||0
let list=walk().map((x,i)=>({...x,i,title:x.k==='round'?roundName():x.k==='theme'?capital(names[x.why]):x.k==='opening'?esc(openingFamily(x.op)):t('Rever a última derrota|Revisar la última derrota|Review your last loss'),
what:x.k==='round'?t('Posições dos seus erros para rever|Posiciones de tus errores para repasar|Positions from your mistakes to review'):x.k==='theme'?t('Seu erro mais comum ultimamente|Tu error más común últimamente|Your most common mistake lately'):x.k==='opening'?t('Onde você mais erra no começo|Donde más fallas al inicio|Where you slip most early on'):t('Contra |Contra |Against ')+esc(x.foe||'—'),n:n(x)}))
let mine=planOpening();if(mine)list.push({k:'lines',title:openingsTitle(),what:esc(translateOpening(mine.fam))+(mine.due?' · '+t('para rever: |para repasar: |due: |к повторению: ')+mine.due:''),side:mine.side,fam:mine.fam,n:DEEP[mine.fam]?LESSON.deepRound:LESSON.perRound})
return list.map(x=>({...x,ok:done.has(x.k),min:minutes(x)}))}
function greeting(){let h=new Date().getHours(),who=me1().name;return (h>=5&&h<12?t('Bom dia|Buenos días|Good morning'):h>=12&&h<18?t('Boa tarde|Buenas tardes|Good afternoon'):t('Boa noite|Buenas noches|Good evening'))+(who?', '+esc(who):'')+'!'}
async function drawPlan(){
let run=++planRun,stale=()=>run!==planRun||!home||homeTab!=='plano',margin=text=>'<div class="margem">'+(custom.pibble===false||fischerCoach()&&!fiSpeaks(text)?'':'<button class="pet" aria-label="'+coachName()+'">'+dog(13,true)+'</button>')+'<p>'+text+'</p></div>'
if(!$('#plan').children.length)html('#plan','<p class="mut">'+t('Preparando o seu plano…|Preparando tu plan…|Preparing your plan…')+'</p>')
if(!historyRows.length)await historyList()
if(stale())return
let story=latestStory(),top=story?storyHero(story):newHero()
if(!historyRows.some(ownedSide)){
// Quem já treinou sem trazer partida continua vendo a sequência de dias.
await loadYard();if(stale())return
let kept1=streak()>0||dayCount(diary()[dayKey()])>0
html('#plan',top+'<section id="wkHome" hidden></section><section id="umLance" hidden></section>'+(kept1?'<div class="hojeTopo"><h2>'+t('Sua sequência|Tu racha|Your streak|Ваша серия')+'</h2><button id="streakCard" data-go="quintal"></button></div>':'')+lastGames()+margin(greeting()+' '+tone('hi')+t('Analise uma partida sua e eu monto um treino com os seus próprios erros.|Analiza una partida tuya y te preparo un entrenamiento con tus propios errores.|Analyze one of your games and I will build practice from your own mistakes.')))
if(kept1)drawStreak()
drawWeek().catch(()=>{})
drawOne();autoPreview()
return}
if(!await warmGames(stale))return
await loadYard();await loadLines();if(stale())return
let steps=planSteps(),next=steps.find(x=>!x.ok),ok=steps.filter(x=>x.ok).length,n=streak(),today=dayCount(diary()[dayKey()]),left=steps.reduce((a,x)=>a+(x.ok?0:x.min),0)
html('#plan',top+'<section id="hoje"><div class="hojeTopo"><h2>'+(next?t('Hoje, |Hoy, |Today, |Сегодня, ')+left+' '+(left===1?t('minuto|minuto|minute|минута'):t('minutos|minutos|minutes|мин')):t('Hoje, tudo feito|Hoy, todo hecho|All done today|На сегодня всё'))+'</h2><button id="streakCard" data-go="quintal"></button></div>'+
'<div class="planSet">'+steps.map((x,i)=>'<button data-plan="'+i+'" class="'+(x.ok?'done':x===next?'main big':'')+'"><small class="planMin">'+(x.ok?'✓ ':'')+x.min+' min'+(x.n?' · '+x.n+' '+(x.k==='lines'?t('linhas|líneas|lines'):x.n===1?t('posição|posición|position'):t('posições|posiciones|positions')):'')+'</small><b>'+x.title+'</b><small>'+x.what+'</small></button>').join('')+'</div>'+'<p class="stHome">'+stLink()+'</p>'+
'<div class="mut regra"><dl class="contas"><div><dt>'+t('Plano de hoje|Plan de hoy|Today’s plan|План на сегодня')+'</dt><dd>'+ok+t(' de | de | of | из ')+steps.length+' '+t('tarefas feitas|tareas hechas|tasks done|заданий выполнено')+'</dd></div><div><dt>'+t('Sequência de dias|Racha de días|Daily streak|Серия дней')+'</dt><dd>'+(today>=3?'✓ '+t('garantida hoje|asegurada hoy|safe for today|на сегодня сохранена'):t('jogue mais |juega |play |сыграйте ещё ')+(3-today)+' '+(lang===3?ruForm(3-today)===0?'позицию':'позиции':3-today===1?t('posição|posición más|more position'):t('posições|posiciones más|more positions'))+t(' para manter| para mantenerla| to keep it|, чтобы сохранить'))+'</dd></div></dl><small>'+streakRule()+'</small>'+(next?'':'<button class="sublinha" data-go="quintal">'+t('Treinar mais|Entrenar más|Practice more')+'</button>')+'</div></section>'+'<section id="wkHome" hidden></section>'+'<section id="umLance" hidden></section>'+'<section id="dica">'+margin(greeting()+' '+pupLine(!next))+'<div class="row wrap" id="dicaActs"></div></section>'+lastGames())
drawStreak();drawWeek().catch(()=>{});drawTip().catch(()=>{});drawOne();autoPreview()}
async function startPlan(i){
let x=planSteps()[i];if(!x)return
if(x.k==='lines')return startLesson(x.side,x.fam);startStep(x.i)}
const daysWord=n=>lang===3?['день подряд','дня подряд','дней подряд'][ruForm(n)]:n===1?t('dia seguido|día seguido|day in a row'):t('dias seguidos|días seguidos|days in a row')
function drawStreak(){
if(!$('#streakCard'))return
let n=streak(),log=diary(),now=new Date(),first=addDays(dayKey(),-(now.getDay()+6)%7)
html('#streakCard','<span>'+flame(n)+'<b>'+n+'</b> <small>'+daysWord(n)+'</small></span><span class="weekDots">'+Array.from({length:7},(_,i)=>{let k=addDays(first,i);return '<i class="'+(activeDay(log[k])?'hit':'')+(k===dayKey()?' now':'')+'">'+new Date(k+'T12:00:00').toLocaleDateString(locale(),{weekday:'narrow'})+'</i>'}).join('')+'</span>')}

// ---------- Perfil: nome e foto só neste aparelho; entram no backup.
const photoOk=s=>typeof s==='string'&&/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(s)&&s.length<200000
function me1(){try{let x=JSON.parse(kept('paw.me'))||{};return {name:String(x.name||'').slice(0,30),photo:photoOk(x.photo)?x.photo:''}}catch{return {name:'',photo:''}}}
const myName=()=>me1().name||ownNicks('cc')[0]||ownNicks('li')[0]||''
// “I-Fulano” vira IF, não “I-”. Sem letras nem números, fica o ícone.
function initials(name){let parts=String(name||'').split(/[^\p{L}\p{N}]+/u).filter(Boolean);return (parts.length>1?[...parts[0]][0]+[...parts[1]][0]:[...(parts[0]||'')].slice(0,2).join('')).toUpperCase()}
function face(){let {photo}=me1(),name=myName();return photo?'<img class="face" alt="" src="'+photo+'">':'<span class="face" aria-hidden="true">'+(esc(initials(name))||ico('user'))+'</span>'}
const profileTitle=()=>t('Seu perfil|Tu perfil|Your profile')
function drawFace(){for(let q of ['#meMenu'])if($(q)){html(q,face()+'<span class="cut">'+esc(myName()||profileTitle())+'</span>');$(q).title=profileTitle();$(q).setAttribute('aria-label',profileTitle())}}
function saveMe(x){keep('paw.me',JSON.stringify({...me1(),...x}));drawFace()}
function openProfile(){
detail(profileTitle(),'<div class="profileTop">'+face()+'<div><button id="pickPhoto">'+t('Escolher foto|Elegir foto|Choose photo')+'</button><button id="dropPhoto" '+(me1().photo?'':'disabled')+'>'+t('Usar iniciais|Usar iniciales|Use initials')+'</button></div></div><label>'+t('Como quer ser chamado?|¿Cómo quieres que te llame?|What should I call you?')+'<input type="text" id="myName" maxlength="30" autocomplete="off" value="'+esc(me1().name)+'"></label><p class="mut">'+t('Nome e foto ficam só neste aparelho e entram no backup.|El nombre y la foto quedan solo en este dispositivo y entran en la copia de seguridad.|Your name and photo stay on this device and are included in backups.')+'</p><div class="gameMenu"><button data-go="config">'+ico('gear')+settingsTitle()+'</button><button data-mydata="1">'+t('Backup|Copia de seguridad|Backup')+'</button><button data-mydata="1">'+eraseTitle()+'</button></div>')
$('#myName').oninput=e=>saveMe({name:e.target.value.trim()})}
async function takePhoto(file){
try{
let url=URL.createObjectURL(file),im=new Image();im.src=url;await im.decode()
let c=document.createElement('canvas'),s=Math.min(im.naturalWidth,im.naturalHeight);c.width=c.height=160
let x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,160,160);x.drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,160,160);URL.revokeObjectURL(url)
saveMe({photo:c.toDataURL('image/jpeg',.85)});openProfile()
}catch{toast(t('Não consegui abrir esta imagem.|No pude abrir esta imagen.|Could not open this image.'))}}
$('#photoFile').onchange=e=>{let f=e.target.files[0];e.target.value='';if(f)takePhoto(f)}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset
if(d.home)setHomeTab(d.home)
if(d.list)pickList(d.list)
if(d.nick)useNick(d.nick)
if(d.more!=null)gameMenu(+d.more)
if(d.plan!=null)startPlan(+d.plan)
if(b.id==='proView'){proView=!proView;keep('paw.pro',proView?'1':'0');b.classList.toggle('on',proView);b.setAttribute('aria-pressed',proView);drawLists()}
if(b.id==='meMenu')openProfile()
if(b.id==='pickPhoto')pressIt($('#photoFile'))
if(b.id==='dropPhoto'){saveMe({photo:''});openProfile()}
if(d.mydata){arrive('config');$('.localData').scrollIntoView({block:'start'})}})
