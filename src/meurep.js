// ---------- Repertórios próprios: criar, editar, importar, comparar com as partidas e memorizar por posição.
const mrTitle=()=>t('Criar e editar repertório|Crear y editar repertorio|Build and edit repertoire|Создать и править репертуар')
let mr=null,mrData=null,mrRun=0
async function mrLoad(){if(!mrData){let x=null;try{x=await metaStore('readonly',s=>s.get('meurep'))}catch{}mrData=mrOk(x)?mrUnique({cards:{},...x}):{reps:[],cards:{}}}return mrData}
// Só diz que salvou depois que o navegador confirmou.
async function mrSave(){try{await metaStore('readwrite',s=>s.put(mrData,'meurep'));return true}catch{toast(t('Não deu para salvar: o espaço do navegador pode estar cheio. Exporte o PGN para não perder.|No se pudo guardar: el espacio del navegador puede estar lleno. Exporta el PGN para no perderlo.|Could not save: browser storage may be full. Export the PGN so you do not lose it.|Не удалось сохранить: возможно, память браузера заполнена. Экспортируйте PGN.'));return false}}
const mrRep=id=>mrData.reps.find(r=>r.id===id),mrCk=(r,k)=>r.side+'|'+k,mrG=r=>r.id===mr?.gid&&mr.graph||(mr={...mr,gid:r.id,graph:mrGraph(r.tree,r.side)}).graph,mrStale=()=>{if(mr)mr.gid=null}
const mrMineKeys=r=>[...mrG(r).entries()].filter(([,x])=>x.mine&&x.moves.size).map(([k])=>k)
function mrGames(side){
let out=[];historyRows.forEach((r,row)=>{if(ownedSide(r)!==side)return;let tags=tagsOf(r.pgn),list=r.analyses?.[r.review]?.moves||Object.values(r.analyses||{})[0]?.moves;if(tags.FEN||!list?.length)return
let res=tags.Result;out.push({row,foe:side==='w'?tags.Black:tags.White,sans:list.slice(0,MR.game).map(m=>m.san),res:res==='1/2-1/2'?'d':res==='1-0'||res==='0-1'?(res==='1-0')===(side==='w')?'w':'l':'*'})});return out}
const mrCmp=r=>mr.cmp?.id===r.id&&mr.cmp.n===historyRows.length&&mr.gid===r.id?mr.cmp.x:(mrG(r),(mr.cmp={id:r.id,n:historyRows.length,x:mrCompare(mrG(r),mrGames(r.side))}).x)
function mrSeen(r){let n=new Map(),g=mrG(r);for(let gm of mrGames(r.side)){let c=new Chess();for(let s of gm.sans){let k=mrKey(c.fen());if(g.has(k))n.set(k,(n.get(k)||0)+1);try{c.move(s)}catch{break}}}return n}
const mrQueue=r=>mmQueue(mrData.cards,mrMineKeys(r).map(k=>mrCk(r,k)),new Map([...mrSeen(r)].map(([k,n])=>[mrCk(r,k),n])),dayKey())
const mrBtn=(a,n,o='')=>'<button data-mr="'+a+'"'+o+'>'+n+'</button>'
async function openMyReps(){
rtDrop();mrRun++;sheet('aberturas',mrTitle(),pupWait());await Promise.all([mrLoad(),linesOnce()]);if(!historyRows.length)await historyList();if(away('aberturas'))return
mr={...mr,id:null}
sheet('aberturas',mrTitle(),'<div class="begHome mrHome"><div class="row"><button data-rep="casa">← '+repTitle()+'</button></div>'+
(mrData.reps.length?mrData.reps.map(r=>{let n=mrLines(r.tree).length,due=mrQueue(r).length;return '<div class="openRow"><div class="sp"><b>'+esc(r.name)+'</b><small>'+colorWord(r.side)+' · '+n+' '+t('linhas|líneas|lines|вариантов')+' · '+t('para treinar hoje: |para entrenar hoy: |to practice today: |на сегодня: ')+due+'</small></div><div class="openActions">'+mrBtn('abre',t('Abrir|Abrir|Open|Открыть'),' class="main" data-id="'+r.id+'"')+mrBtn('edita',t('Editar|Editar|Edit|Править'),' data-id="'+r.id+'"')+'</div></div>'}).join(''):'<p>'+t('Monte o repertório que você quer jogar: jogue os lances no tabuleiro, comente e treine. Tudo fica só neste navegador.|Arma el repertorio que quieres jugar: mueve en el tablero, comenta y entrena. Todo queda solo en este navegador.|Build the repertoire you want to play: make the moves on the board, add notes and practice. Everything stays in this browser.|Соберите свой репертуар: делайте ходы на доске, пишите заметки и тренируйтесь. Всё хранится только в этом браузере.')+'</p>')+
mrReadyBox()+'<h4>'+t('Novo repertório|Nuevo repertorio|New repertoire|Новый репертуар')+'</h4><div class="mrNew"><label>'+t('Nome|Nombre|Name|Название')+'<input id="mrName" maxlength="'+MR.name+'" autocomplete="off"></label><label>'+t('Você joga de|Juegas con|You play|Вы играете')+'<select id="mrSide"><option value="w">'+colorWord('w')+'</option><option value="b">'+colorWord('b')+'</option></select></label></div><div class="row wrap">'+mrBtn('novo',t('Começar vazio|Empezar vacío|Start empty|Начать с нуля'),' class="main"')+mrBtn('jogos',t('Começar das minhas partidas|Empezar de mis partidas|Start from my games|Начать с моих партий'))+'</div>'+
'<h4>'+t('Importar|Importar|Import|Импорт')+'</h4><label>'+t('Cole um PGN, com variantes, ou o link de um estudo público do Lichess|Pega un PGN, con variantes, o el enlace de un estudio público de Lichess|Paste a PGN, with variations, or the link to a public Lichess study|Вставьте PGN с вариантами или ссылку на открытую студию Lichess')+'<textarea id="mrPgn" rows="4" spellcheck="false"></textarea></label><div class="row wrap">'+mrBtn('importa',t('Importar|Importar|Import|Импортировать'))+'<label class="btnFile">'+t('Escolher arquivo PGN|Elegir archivo PGN|Choose PGN file|Выбрать файл PGN')+'<input type="file" id="mrFile" accept=".pgn,text/plain"></label></div><p id="mrMsg" role="status"></p></div>')}
const mrSay=x=>{let e=$('#mrMsg');if(e)e.textContent=x}
async function mrCreate(name,side,tree){
if(mrData.reps.length>=MR.reps){mrSay(t('Limite de 40 repertórios.|Límite de 40 repertorios.|Limit of 40 repertoires.|Не больше 40 репертуаров.'));return null}
let r={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:(name||t('Sem nome|Sin nombre|Untitled|Без названия')).slice(0,MR.name),side,tree};mrData.reps.push(r);mrStale();return await mrSave()?r:(mrData.reps.pop(),null)}
async function mrImport(text){
let name=$('#mrName')?.value.trim(),side=$('#mrSide')?.value||'w',id=/lichess\.org\/study\/([A-Za-z0-9]{8})(?:\/([A-Za-z0-9]{8}))?/.exec(text)
if(id&&text.trim().length<200){
mrSay(t('Baixando do Lichess…|Descargando de Lichess…|Downloading from Lichess…|Загрузка с Lichess…'))
try{let r=await fetch('https://lichess.org/api/study/'+id[1]+(id[2]?'/'+id[2]:'')+'.pgn',{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(r.status);text=await r.text()}catch{return mrSay(t('Não deu para baixar. O estudo precisa ser público e ter ligação com a internet.|No se pudo descargar. El estudio debe ser público y hace falta internet.|Could not download. The study must be public and you need internet.|Не удалось загрузить. Студия должна быть открытой, и нужен интернет.'))}}
if(text.length>3e6)return mrSay(t('Arquivo grande demais (até 3 MB).|Archivo demasiado grande (hasta 3 MB).|File too large (up to 3 MB).|Слишком большой файл (до 3 МБ).'))
let x=mrRead(text),n=mrCount(x.tree);if(!n)return mrSay(x.bad?t('Só li partidas que não começam da posição inicial. O repertório parte sempre dela.|Solo leí partidas que no empiezan en la posición inicial. El repertorio parte siempre de ella.|I only found games that do not start from the initial position. A repertoire always starts there.|Найдены только партии не с начальной позиции. Репертуар всегда начинается с неё.'):t('Não achei lances nesse texto.|No encontré jugadas en ese texto.|I found no moves in that text.|В тексте не найдено ходов.'))
let o=/\[Orientation "(white|black)"\]/i.exec(text);if(o)side=o[1].toLowerCase()==='black'?'b':'w'
let r=await mrCreate(name||x.names[0],side,x.tree);if(!r)return
let left=[x.bad&&t('partidas puladas: |partidas omitidas: |games skipped: |пропущено партий: ')+x.bad,x.cut&&t('trechos cortados por lance ilegal ou longos demais: |tramos cortados por jugada ilegal o demasiado largos: |parts cut for illegal moves or length: |обрезано фрагментов: ')+x.cut].filter(Boolean).join(' · ')
toast(t('Importado: |Importado: |Imported: |Импортировано: ')+n+t(' lances| jugadas| moves| ходов')+(left?' · '+left:''));mrOpen(r.id)}
// Repertórios prontos (work/curso/repertorios.cjs): as linhas ficam num pacote e só baixam ao adicionar. Depois de adicionado, é um repertório comum, para editar à vontade.
const MR_READY=[
['brancas-e4','w','Brancas com 1. e4: Italiana e as defesas principais|Blancas con 1. e4: Italiana y las defensas principales|White with 1. e4: Italian and the main defenses|Белые с 1. e4: итальянская и основные защиты','Desenvolvimento rápido e centro com c3 e d4. Contra a Siciliana, a Alapin evita decorar muita teoria.|Desarrollo rápido y centro con c3 y d4. Contra la Siciliana, la Alapin evita memorizar mucha teoría.|Fast development and a center with c3 and d4. Against the Sicilian, the Alapin avoids heavy theory.|Быстрое развитие и центр с c3 и d4. Против сицилианской вариант Алапина избавляет от заучивания теории.'],
['brancas-londres','w','Brancas com 1. d4: Sistema Londres|Blancas con 1. d4: Sistema Londres|White with 1. d4: London System|Белые с 1. d4: лондонская система','O bispo sai cedo para f4 e a montagem quase não muda. Bom para quem tem pouco tempo de estudo.|El alfil sale pronto a f4 y el esquema casi no cambia. Bueno si tienes poco tiempo de estudio.|The bishop comes out early to f4 and the setup barely changes. Good if you have little study time.|Слон рано выходит на f4, а расстановка почти не меняется. Подходит, если мало времени на подготовку.'],
['pretas-carokann','b','Pretas: Caro-Kann e Eslava|Negras: Caro-Kann y Eslava|Black: Caro-Kann and Slav|Чёрные: Каро-Канн и славянская','As duas usam c6 e d5, então as ideias se repetem. Posição sólida, com o bispo das casas brancas solto.|Las dos usan c6 y d5, así que las ideas se repiten. Posición sólida, con el alfil de casillas blancas libre.|Both use c6 and d5, so the ideas repeat. A solid position with a free light-squared bishop.|Обе строятся на c6 и d5, поэтому идеи повторяются. Прочная позиция со свободным белопольным слоном.'],
['pretas-e5','b','Pretas: 1... e5 e Gambito da Dama Recusado|Negras: 1... e5 y Gambito de Dama Rehusado|Black: 1... e5 and Queen’s Gambit Declined|Чёрные: 1... e5 и отказанный ферзевый гамбит','O caminho clássico: ocupar o centro com peões e desenvolver as peças para casas naturais.|El camino clásico: ocupar el centro con peones y desarrollar las piezas a casillas naturales.|The classical way: occupy the center with pawns and develop to natural squares.|Классический путь: занять центр пешками и развить фигуры на естественные поля.']]
const mrReadyBox=()=>'<h4>'+t('Repertórios prontos|Repertorios listos|Ready-made repertoires|Готовые репертуары')+'</h4><p class="mut">'+t('Linhas próprias do Chesstelier, com os seus lances conferidos no Stockfish. Sem revisão de um jogador titulado. Depois de adicionar, edite como quiser.|Líneas propias de Chesstelier, con tus jugadas verificadas con Stockfish. Sin revisión de un jugador titulado. Después de añadirlo, edítalo como quieras.|Chesstelier’s own lines, with your moves checked by Stockfish. Not reviewed by a titled player. Once added, edit it as you like.|Собственные варианты Chesstelier, ваши ходы проверены Stockfish. Титулованный игрок их не проверял. После добавления меняйте как угодно.')+'</p>'+MR_READY.map(([id,side,name,about])=>{let have=mrData.reps.find(r=>name.split('|').some(n=>r.name===n.slice(0,MR.name)));return '<div class="openRow"><div class="sp"><b>'+t(name)+'</b><small>'+t(about)+'</small></div><div class="openActions">'+(have?mrBtn('abre',t('Abrir|Abrir|Open|Открыть'),' data-id="'+have.id+'"'):mrBtn('pronto',t('Adicionar|Añadir|Add|Добавить'),' data-pronto="'+id+'"'))+'</div></div>'}).join('')
async function mrReady(id,b){
let item=MR_READY.find(x=>x[0]===id);if(!item)return;let run=mrRun;b.disabled=true;mrSay(t('Baixando…|Descargando…|Downloading…|Загрузка…'))
let lines;try{lines=(await pack('repertorios')).itens.find(x=>x.id===id).linhas}catch{b.disabled=false;mrSay('');return toast(t('Não deu para baixar. Confira a internet e tente de novo.|No se pudo descargar. Revisa la conexión e inténtalo de nuevo.|Could not download. Check your connection and try again.|Не удалось загрузить. Проверьте интернет и повторите.'))}
if(run!==mrRun)return
let tree=mrNode('');for(let l of lines){let path=[];for(let s of l.split(' ')){if(!mrAdd(tree,path,s))break;path.push(s)}}
let r=await mrCreate(t(item[2]),item[1],tree);if(r)mrOpen(r.id);else b.disabled=false}
async function mrFromGames(){
let side=$('#mrSide').value,tree=mrNode(''),root=repTree(repGames(side),[],dayKey())
// Só o que já aconteceu duas vezes; seu lance mais jogado em cada posição.
let go=(x,path)=>{let kids=repKids(x).filter(k=>k.n>=2);if(!kids.length)return;let mine=(x.ply%2===0)===(side==='w');for(let k of mine?kids.slice(0,1):kids){if(mrAdd(tree,path,k.san))go(k,[...path,k.san])}};go(root,[])
if(!mrCount(tree))return mrSay(t('Ainda não há lances repetidos em duas partidas suas desse lado.|Aún no hay jugadas repetidas en dos partidas tuyas de ese lado.|No moves repeat across two of your games on that side yet.|Пока нет ходов, повторённых в двух ваших партиях этим цветом.'))
let r=await mrCreate($('#mrName').value.trim()||t('Das minhas partidas|De mis partidas|From my games|Из моих партий'),side,tree);if(r)mrOpen(r.id)}
const mrGo=(r,path,say)=>'<div class="openRow"><div class="sp"><b>'+(path.length?repText(path):t('Posição inicial|Posición inicial|Starting position|Начальная позиция'))+'</b><small>'+say+'</small></div>',mrCap=4
async function mrOpen(id){
mrRun++;let run=mrRun,r=mrRep(id);if(!r)return openMyReps();mr={...mr,id};sheet('aberturas',esc(r.name),pupWait());await new Promise(ok=>setTimeout(ok));if(run!==mrRun||away('aberturas'))return
let g=mrG(r),cmp=mrCmp(r),q=mrQueue(r),tr=mrTranspositions(g).filter(x=>x.fen.split(' ')[1]===r.side&&g.get(mrKey(x.fen)).moves.size),{next}=openingBook(),gaps=mrGaps(g,p=>[...next.get(p.join(' '))||[]],cmp.his),seen=mrSeen(r),keys=mrMineKeys(r),weak=keys.map(k=>({k,c:mrData.cards[mrCk(r,k)]})).filter(x=>!x.c||x.c.lapses>1).sort((a,b)=>(b.c?.lapses||0)-(a.c?.lapses||0)||(seen.get(b.k)||0)-(seen.get(a.k)||0)),n=keys.filter(k=>mrData.cards[mrCk(r,k)]?.s>=21).length
let gm=x=>'<div class="openActions"><button data-history="'+x.games[0].row+'" data-ply="'+(x.path.length+1)+'">'+t('Ver partida|Ver partida|See game|Партия')+'</button>'+mrBtn('ir',t('No tabuleiro|En el tablero|On the board|На доске'),' data-caminho="'+esc(x.path.join(' '))+'"')+'</div></div>'
let part=(title,list,f,none)=>'<h4>'+title+'</h4>'+(list.length?list.slice(0,mrCap).map(f).join('')+(list.length>mrCap?'<details class="how"><summary>'+t('Mais |Más |More |Ещё ')+(list.length-mrCap)+'</summary>'+list.slice(mrCap,24).map(f).join('')+'</details>':''):'<p class="mut">'+none+'</p>')
sheet('aberturas',esc(r.name),'<div class="begHome mrHome"><div class="row wrap">'+mrBtn('casa','← '+mrTitle())+'</div><p class="mut">'+colorWord(r.side)+' · '+t('suas decisões: |tus decisiones: |your decisions: |ваших решений: ')+keys.length+' · '+t('firmes na memória: |firmes en la memoria: |solid in memory: |прочно в памяти: ')+n+'</p>'+
'<div class="row wrap">'+mrBtn('treina',t('Treinar hoje (|Entrenar hoy (|Practice today (|Тренировать сегодня (')+q.length+')',' class="main"'+(q.length?'':' disabled'))+mrBtn('linhas',t('Completar linhas|Completar líneas|Complete lines|Проигрывать варианты'),keys.length?'':' disabled')+(tr.length?mrBtn('transp',t('Transposições (|Transposiciones (|Transpositions (|Перестановки (')+tr.length+')'):'')+(cmp.his.length?mrBtn('surpresa',t('Respostas inesperadas (|Respuestas inesperadas (|Unexpected replies (|Неожиданные ответы (')+cmp.his.length+')'):'')+mrBtn('prova',t('Prova|Prueba|Exam|Экзамен'),keys.length>=5?'':' disabled')+'</div><div class="row wrap">'+mrBtn('edita',t('Editar|Editar|Edit|Править'),' data-id="'+r.id+'"')+mrBtn('exporta',t('Exportar PGN|Exportar PGN|Export PGN|Экспорт PGN'))+mrBtn('link',t('Copiar link|Copiar enlace|Copy link|Скопировать ссылку'))+mrBtn('nome',t('Renomear|Renombrar|Rename|Переименовать'))+mrBtn('apaga',t('Apagar repertório|Borrar repertorio|Delete repertoire|Удалить'))+'</div><p id="mrMsg" role="status"></p>'+
'<h4>'+t('Plano e partidas|Plan y partidas|Plan and games|План и партии')+'</h4><p>'+(cmp.used?t('De |De |Of |Из ')+cmp.games+t(' partidas deste lado, | partidas de este lado, | games on this side, | партий этим цветом ')+cmp.used+t(' entraram no repertório e seguiram o plano por | entraron en el repertorio y siguieron el plan durante | entered the repertoire and followed the plan for | вошли в репертуар и шли по плану ')+decN(cmp.depth,1)+t(' lances (dos dois lados) em média.| jugadas (de ambos lados) de media.| plies on average.| полуходов в среднем.'):t('Nenhuma partida sua deste lado passou por aqui ainda.|Ninguna partida tuya de este lado pasó por aquí todavía.|None of your games on this side went through here yet.|Ваших партий этим цветом здесь пока не было.'))+'</p>'+
part(t('Onde você saiu do plano|Dónde saliste del plan|Where you left the plan|Где вы отошли от плана'),cmp.mine,x=>mrGo(r,[...x.path,x.san],x.n+'× · '+t('o plano era |el plan era |the plan was |по плану ')+x.plan.map(s=>formatMove(s,r.side)).join(' / '))+gm(x),t('Nenhum desvio seu encontrado.|No se encontró ningún desvío tuyo.|No deviation of yours found.|Ваших отклонений не найдено.'))+
part(t('Lacunas|Lagunas|Gaps|Пробелы'),gaps,x=>mrGo(r,[...x.path,x.san],(x.n?x.n+'× '+t('nas suas partidas|en tus partidas|in your games|в ваших партиях'):t('resposta conhecida da base de aberturas|respuesta conocida de la base de aperturas|known reply in the opening base|известный ответ из базы')))+'<div class="openActions">'+mrBtn('cobre',t('Preparar|Preparar|Prepare|Подготовить'),' data-caminho="'+esc([...x.path,x.san].join(' '))+'"')+'</div></div>',t('Nenhuma resposta conhecida ficou de fora.|Ninguna respuesta conocida quedó fuera.|No known reply is missing.|Известных пробелов нет.'))+
part(t('Quando a teoria acaba|Cuando acaba la teoría|When theory ends|Когда теория кончается'),cmp.end.length?cmp.end:mrLines(r.tree).slice(0,8).map(p=>({path:p,n:0})),x=>mrGo(r,x.path,x.n?x.n+'× · '+t('você chegou aqui em partida|llegaste aquí en partida|you reached this in a game|вы пришли сюда в партии'):t('fim de uma linha sua|fin de una línea tuya|end of one of your lines|конец вашего варианта'))+'<div class="openActions">'+mrBtn('eagora',t('E agora?|¿Y ahora?|What now?|Что дальше?'),' data-caminho="'+esc(x.path.join(' '))+'"')+mrBtn('joga',t('Jogar daqui|Jugar desde aquí|Play from here|Играть отсюда'),' data-caminho="'+esc(x.path.join(' '))+'"')+'</div></div>',t('Adicione lances primeiro.|Añade jugadas primero.|Add moves first.|Сначала добавьте ходы.'))+
part(t('Pouco estudadas ou esquecidas|Poco estudiadas u olvidadas|Little studied or forgotten|Мало изучено или забыто'),weak,x=>{let p=g.get(x.k).paths[0];return mrGo(r,p,(x.c?t('esquecida |olvidada |forgotten |забыто ')+x.c.lapses+'×':t('nunca treinada|nunca entrenada|never practiced|не тренировалось'))+(seen.get(x.k)?' · '+seen.get(x.k)+'× '+t('nas suas partidas|en tus partidas|in your games|в ваших партиях'):''))+'<div class="openActions">'+mrBtn('ir',t('No tabuleiro|En el tablero|On the board|На доске'),' data-caminho="'+esc(p.join(' '))+'"')+'</div></div>'},t('Tudo treinado e sem esquecimento repetido.|Todo entrenado y sin olvidos repetidos.|Everything practiced, nothing forgotten twice.|Всё изучено и не забывалось.'))+'</div>')}
// ---------- Repertório recebido por link: vai tudo no endereço, nada passa por servidor. O PGN é relido lance por lance.
let mrGift=null
async function mrFromLink(code){
visit('aberturas');await mrLoad();rtDrop();let run=++mrRun,x=null,name,side;mr??={}
try{let text=await mcUnpack(code);x=mrRead(text);name=mcText(x.names[0],MR.name);side=/\[Orientation "black"\]/i.test(text)?'b':'w'}catch{}
if(run!==mrRun)return
let back=mrBtn('casa','← '+mrTitle())
if(!x||!mrCount(x.tree)){mrGift=null;return sheet('aberturas',mrTitle(),'<p id="mrMsg" role="alert">'+t('Este link de repertório está incompleto ou estragado. Peça de novo a quem mandou.|Este enlace de repertorio está incompleto o dañado. Pídelo de nuevo a quien lo envió.|This repertoire link is incomplete or damaged. Ask the sender for it again.|Ссылка на репертуар неполная или повреждена. Попросите отправить её ещё раз.')+'</p>'+back)}
mrGift={name,side,tree:x.tree};let list=mrLines(x.tree)
sheet('aberturas',t('Repertório recebido|Repertorio recibido|Repertoire received|Полученный репертуар'),'<div class="begHome mrHome"><h4>'+esc(name||t('Sem nome|Sin nombre|Untitled|Без названия'))+'</h4><p>'+colorWord(side)+' · '+list.length+' '+t('linhas|líneas|lines|вариантов')+' · '+mrCount(x.tree)+t(' lances| jugadas| moves| ходов')+'</p>'+list.slice(0,3).map(l=>'<p>'+esc(repText(l))+'</p>').join('')+'<p class="mut">'+t('Feito por outra pessoa. O Chesstelier conferiu se os lances são legais, não se são bons.|Hecho por otra persona. Chesstelier comprobó que las jugadas sean legales, no que sean buenas.|Made by someone else. Chesstelier checked that the moves are legal, not that they are good.|Создан другим человеком. Chesstelier проверил только, что ходы возможны, а не что они хороши.')+'</p><div class="row wrap">'+mrBtn('aceita',t('Guardar nos meus repertórios|Guardar en mis repertorios|Save to my repertoires|Сохранить в мои репертуары'),' class="main"')+back+'</div><p id="mrMsg" role="status"></p></div>')}
// ---------- Editor
function mrEdit(id,path=[]){
let r=mrRep(id);if(!r)return openMyReps();mrRun++;mr={...mr,id,path,mode:'edita'};begBoard(esc(r.name),'volta','aberturas','mr');$('#begActs').insertAdjacentHTML('afterend','<div id="mrBox"></div>');mrEditDraw()}
function mrEditDraw(){
let r=mrRep(mr.id),path=mr.path,x=mrAt(r.tree,path);if(!x){mr.path=[];return mrEditDraw()}
let c=rtMoves(path),last=c.history({verbose:true}).at(-1),mine=c.turn()===r.side;mr.c=c
begDraw({c,me:r.side,free:!c.isGameOver(),last:last&&[last.from,last.to],play:mrPlay,arrows:x.kids.slice(0,4).map(k=>new Chess(c.fen()).move(k.san)).map(m=>m.from+m.to)})
$('#begCount').textContent=mrLines(r.tree).length+' '+t('linhas|líneas|lines|вариантов')
begText('#begSay',c.isGameOver()?t('A partida termina aqui.|La partida termina aquí.|The game ends here.|Партия здесь заканчивается.'):x.kids.length?mine?t('Seu lance. Jogue outro para criar uma variante.|Tu jugada. Juega otra para crear una variante.|Your move. Play another to add a variation.|Ваш ход. Сделайте другой, чтобы добавить вариант.'):t('Respostas do rival já preparadas. Jogue outra para acrescentar.|Respuestas rivales ya preparadas. Juega otra para añadir.|Opponent replies already covered. Play another to add it.|Ответы соперника уже есть. Сделайте другой, чтобы добавить.'):t('Fim da linha. Jogue no tabuleiro para continuar.|Fin de la línea. Juega en el tablero para seguir.|End of the line. Play on the board to continue.|Конец варианта. Ходите на доске, чтобы продолжить.'))
let name=repFam(path),others=mrG(r).get(mrKey(c.fen()))?.paths.filter(p=>p.join()!==path.join())||[]
html('#mrBox','<div class="mrPath">'+mrBtn('pula',t('Início|Inicio|Start|Начало'),' data-n="0"'+(path.length?'':' aria-current="true"'))+path.map((s,i)=>mrBtn('pula',(i%2?'':i/2+1+'. ')+formatMove(s,i%2?'b':'w'),' data-n="'+(i+1)+'"'+(i+1===path.length?' aria-current="true"':''))).join('')+'</div>'+(name?'<p class="mut">'+esc(translateOpening(name))+'</p>':'')+
(others.length?'<p class="mut">'+t('Mesma posição por outra ordem: |Misma posición por otro orden: |Same position by another order: |Та же позиция другим порядком: ')+repText(others[0])+'</p>':'')+
(x.kids.length?'<div class="mrKids">'+x.kids.map((k,i)=>'<div>'+mrBtn('entra',formatMove(k.san,c.turn())+(k.g?' '+k.g:''),' data-san="'+esc(k.san)+'"')+'<small>'+(i?t('secundária|secundaria|sideline|побочный'):t('principal|principal|main line|главный'))+(k.fav?' ★':'')+'</small>'+(i?mrBtn('sobe',t('Tornar principal|Hacer principal|Make main|Сделать главным'),' data-san="'+esc(k.san)+'"'):'')+'</div>').join('')+'</div>':'')+
(path.length?'<div class="mrNote"><label>'+t('Avaliação do lance|Evaluación de la jugada|Move assessment|Оценка хода')+'<select id="mrMark"><option value="">—</option>'+MR_MARKS.map(m=>'<option'+(x.g===m?' selected':'')+'>'+m+'</option>').join('')+'</select></label><label>'+t('Comentário|Comentario|Comment|Комментарий')+'<textarea id="mrNote" rows="2" maxlength="'+MR.note+'">'+esc(x.c||'')+'</textarea></label></div><div class="row wrap">'+mrBtn('atras','← '+t('Voltar um lance|Volver una jugada|Back one move|Назад на ход'))+'<button data-mr="fav" aria-pressed="'+!!x.fav+'">'+(x.fav?'★ ':'☆ ')+t('Favorita|Favorita|Favorite|Избранное')+'</button>'+mrBtn('corta',t('Apagar daqui em diante|Borrar desde aquí|Delete from here|Удалить отсюда'))+'</div>':'')+(!x.kids.length&&path.length&&!c.isGameOver()?'<div class="row wrap">'+mrBtn('eagora',t('E agora?|¿Y ahora?|What now?|Что дальше?'),' data-caminho="'+esc(path.join(' '))+'"')+'</div>':''))}
async function mrPlay(a,b){let r=mrRep(mr.id),m=mr.c.move(uciMove(queenIt(mr.c,a,b))),had=mrCount(r.tree);if(had>=MR.nodes){toast(t('Este repertório chegou ao limite de lances.|Este repertorio llegó al límite de jugadas.|This repertoire reached its move limit.|Достигнут предел ходов.'));return mrEditDraw()}
if(!mrAdd(r.tree,mr.path,m.san))return mrEditDraw();mr.path=[...mr.path,m.san];if(mrCount(r.tree)!==had){mrStale();await mrSave()}mrEditDraw()}
// ---------- Fim da teoria: só fatos da posição e as escolhas do motor.
async function mrNow(path){
let c=rtMoves(path),fen=c.fen(),r=mrRep(mr.id),me=r.side,f=[],idle=undeveloped(c,me),king=c.findPiece({type:'k',color:me})[0],rights=fen.split(' ')[2]
if(idle.length)f.push(t('Peças ainda na casa inicial: |Piezas aún en su casilla inicial: |Pieces still on their starting squares: |Фигуры на начальных полях: ')+idle.join(', ')+'.')
if(/^e[18]$/.test(king||''))f.push((me==='w'?/[KQ]/:/[kq]/).test(rights)?t('Seu rei está no centro e ainda pode rocar.|Tu rey está en el centro y aún puede enrocar.|Your king is in the center and can still castle.|Король в центре и ещё может рокировать.'):t('Seu rei está no centro e não pode mais rocar.|Tu rey está en el centro y ya no puede enrocar.|Your king is in the center and can no longer castle.|Король в центре и рокировать уже не может.'))
let open=[...'abcdefgh'].filter(x=>![2,3,4,5,6,7].some(y=>c.get(x+y)?.type==='p'));if(open.length)f.push(t('Colunas abertas para as torres: |Columnas abiertas para las torres: |Open files for the rooks: |Открытые линии для ладей: ')+open.join(', ')+'.')
let run=++mrRun;detail(t('E agora?|¿Y ahora?|What now?|Что дальше?'),'<div class="mrNow"><div class="mapBoard">'+miniBoard(fen.split(' ')[0],repText(path).replace(/<[^>]+>/g,'')).split('<small>')[0]+'</div><div><p>'+colorWord(c.turn())+t(' jogam.| juegan.| to move.| ходят.')+'</p><ul>'+f.map(x=>'<li>'+x+'</li>').join('')+'</ul><div id="mrEng" role="status"><p>'+t('O motor está olhando…|El motor está mirando…|The engine is looking…|Движок смотрит…')+'</p></div></div></div>',true)
let l;try{l=await askEngine(fen,{depth:14,multi:3})}catch{l=null}
if(run!==mrRun||!$('#mrEng'))return
html('#mrEng',l?.length?'<p><b>'+t('Lances que o motor considera|Jugadas que considera el motor|Moves the engine considers|Ходы, которые рассматривает движок')+'</b></p><ol>'+l.map(x=>{let m=follow(fen,x.pv)[0],why='';try{why=joined(purposes(m,x.pv.slice(1)))}catch{}return '<li>'+formatMove(m)+(why?': '+why:'')+'.</li>'}).join('')+'</ol><p class="mut">'+t('A ideia de cada lance vem do tabuleiro, não de um livro.|La idea de cada jugada sale del tablero, no de un libro.|Each idea is read from the board, not from a book.|Идея каждого хода взята с доски, а не из книги.')+'</p>':'<p>'+t('O motor não respondeu. Tente de novo.|El motor no respondió. Inténtalo de nuevo.|The engine did not answer. Try again.|Движок не ответил. Попробуйте ещё раз.')+'</p>')}
function mrPlayOn(path){let r=mrRep(mr.id),c=rtMoves(path),line=c.history({verbose:true}).map(m=>m.lan);if(c.isGameOver())return toast(t('A partida já terminou nesta posição.|La partida ya terminó en esta posición.|The game is already over here.|Партия здесь уже закончена.'));closePage();openFree({line,side:r.side});startMatch({level:[3,8,14][rtLevel()],side:r.side})}
// ---------- Treino. Cada item é uma posição; "linhas" encadeia as posições de uma linha inteira.
function mrTrain(kind){
let r=mrRep(mr.id),g=mrG(r),pos=k=>({k,path:g.get(k).paths[0]}),items=[]
if(kind==='treina')items=mrQueue(r).map(k=>pos(k.slice(2)))
if(kind==='prova')items=prShuffle(mrMineKeys(r)).slice(0,10).map(pos)
// A ordem menos comum é a que engana.
if(kind==='transp')items=mrTranspositions(g).filter(x=>x.fen.split(' ')[1]===r.side&&g.get(mrKey(x.fen)).moves.size).map(x=>({k:mrKey(x.fen),path:x.paths.at(-1)})).slice(0,20)
if(kind==='surpresa')items=mrCmp(r).his.slice(0,10).map(x=>({fen:x.fen,path:[...x.path,x.san],free:true,n:x.n}))
if(kind==='linhas')items=prShuffle(mrLines(r.tree)).sort((a,b)=>mrLineDue(r,b)-mrLineDue(r,a)).slice(0,5).map(p=>({line:p}))
if(!items.length)return mrOpen(r.id)
mrRun++;mr={...mr,mode:kind,items,at:0,ok:0,bad:[],run:mrRun};begBoard(esc(r.name),'volta','aberturas','mr');mrAsk()}
const mrLineDue=(r,p)=>{let n=0,today=dayKey(),c=new Chess();for(let s of p){if(c.turn()===r.side){let x=mrData.cards[mrCk(r,mrKey(c.fen()))];if(!x||x.due<=today)n++}c.move(s)}return n}
const mrGone=run=>run!==mrRun||away('aberturas')||!$('#begSay')
function mrAsk(){
let r=mrRep(mr.id),it=mr.items[mr.at];if(!it)return mrEnd()
mr.tries=0;mr.miss=false;mr.t0=window.performance.now();html('#begActs','');begText('#begMsg','');$('#begCount').textContent=(mr.at+1)+' / '+mr.items.length
if(it.line){mr.path=[];mr.c=new Chess();begText('#begSay',t('Jogue a linha inteira.|Juega la línea entera.|Play the whole line.|Сыграйте весь вариант.'));return mrFlow()}
mr.path=it.path;mr.c=rtMoves(it.path);let h=mr.c.history({verbose:true}).at(-1)
begText('#begSay',it.free?t('O rival saiu do seu plano. O que você joga?|El rival salió de tu plan. ¿Qué juegas?|The opponent left your plan. What do you play?|Соперник отошёл от вашего плана. Как сыграете?'):mr.mode==='transp'?t('Outra ordem, mesma posição. Qual é o seu lance?|Otro orden, misma posición. ¿Cuál es tu jugada?|Different order, same position. What is your move?|Другой порядок, та же позиция. Ваш ход?'):t('Qual é o seu lance aqui?|¿Cuál es tu jugada aquí?|What is your move here?|Какой ваш ход здесь?'))
mrBoard(h&&[h.from,h.to])}
const mrBoard=(last,free=true,arrows)=>begDraw({c:mr.c,me:mrRep(mr.id).side,free:free&&!mr.c.isGameOver(),last,play:mrAnswer,arrows})
// Numa linha, o rival responde sozinho até ser a sua vez.
function mrFlow(){
let r=mrRep(mr.id),it=mr.items[mr.at],run=mr.run,i=mr.path.length;if(i>=it.line.length){if(!mr.miss)mr.ok++;else mr.bad.push(it.line);begText('#begMsg',mr.miss?t('Linha completa, com erro.|Línea completa, con error.|Line complete, with a mistake.|Вариант пройден с ошибкой.'):t('Linha completa, sem erro.|Línea completa, sin errores.|Line complete, no mistakes.|Вариант пройден без ошибок.'),mr.miss?'':'ok');return html('#begActs',mrBtn('proximo',nextWord(),' class="main"'))}
let h=mr.c.history({verbose:true}).at(-1);mrBoard(h&&[h.from,h.to],mr.c.turn()===r.side)
if(mr.c.turn()!==r.side)setTimeout(()=>{if(mrGone(run)||mr.path.length!==i)return;mr.c.move(it.line[i]);mr.path=[...mr.path,it.line[i]];mr.t0=window.performance.now();mrFlow()},calm()?30:350)}
async function mrMark(k,ok,ms){let key=mrCk(mrRep(mr.id),k);if(mr.mode==='prova')ms=null;mrData.cards[key]=mmNext(mrData.cards[key],ok,ms,dayKey());logTry('aberturas',key.slice(0,120),ok,ms,'outro',k+' 0 1');await mrSave()}
async function mrAnswer(a,b){
let r=mrRep(mr.id),it=mr.items[mr.at],run=mr.run,fen=mr.c.fen(),k=mrKey(fen),ms=window.performance.now()-mr.t0,m=mr.c.move(uciMove(queenIt(mr.c,a,b))),x=mrG(r).get(k)
if(it.free)return mrJudge(m,fen,run)
let good=it.line?m.san===it.line[mr.path.length]||x.moves.has(m.san):x.moves.has(m.san)
if(good){
if(!mr.tries)mrMark(k,true,ms)
if(it.line){
// Outra variante sua na mesma posição também vale: segue por ela.
if(m.san!==it.line[mr.path.length]){let p=[...mr.path,m.san],to=mrLines(r.tree).find(l=>p.every((s,i)=>l[i]===s));if(to)it.line=to;else it.line=p}
mr.path=[...mr.path,m.san];mr.tries=0;begText('#begMsg',t('Certo.|Correcto.|Right.|Верно.'),'ok');return mrFlow()}
if(!mr.miss)mr.ok++;mrBoard([a,b],false);let note=x.moves.get(m.san).nodes.find(n=>n.c)?.c
begText('#begMsg',t('Certo. |Correcto. |Right. |Верно. ')+(note||''),'ok');return mr.mode==='prova'?html('#begActs',mrBtn('proximo',nextWord(),' class="main"')):mrWhy(m)}
mr.c.undo();if(!mr.tries){mrMark(k,false,ms);if(!mr.miss)mr.bad.push(mr.path);mr.miss=true}mr.tries++
if(mr.mode==='prova'){let w=[...x.moves.keys()];mrBoard(undefined,false,w.map(s=>new Chess(fen).move(s)).map(z=>z.from+z.to));html('#begMsg',t('O seu plano é |Tu plan es |Your plan is |По вашему плану ')+w.map(s=>formatMove(s,r.side)).join(' / '));$('#begMsg').className='no';return html('#begActs',mrBtn('proximo',nextWord(),' class="main"'))}
let show=mr.tries>1,w=it.line?[it.line[mr.path.length]]:[...x.moves.keys()];mrBoard(undefined,true,show?w.map(s=>new Chess(fen).move(s)).map(z=>z.from+z.to):[])
begText('#begMsg',show?t('Siga a seta.|Sigue la flecha.|Follow the arrow.|Следуйте стрелке.'):t('Não é o lance do seu repertório. Tente de novo.|No es la jugada de tu repertorio. Inténtalo otra vez.|Not your repertoire move. Try again.|Это не ход из вашего репертуара. Ещё раз.'),'no')}
// Depois do acerto: para que serve o lance? Só pergunta quando há três ideias diferentes e verificáveis.
function mrWhy(m){
let right='',opts=[];try{right=purposes(m)[0];let c=new Chess(m.before);for(let z of prShuffle(c.moves({verbose:true}))){let p=purposes(z)[0];if(p&&!purposes(m).some(y=>y.k===p.k||y.s===p.s)&&!opts.some(y=>y.k===p.k)&&opts.length<2)opts.push(p)}}catch{}
let next=mrBtn('proximo',nextWord(),' class="main"');if(!right||opts.length<2)return html('#begActs',next)
html('#begActs','<div class="mrWhy"><b>'+t('O que esse lance faz?|¿Qué hace esa jugada?|What does that move do?|Что делает этот ход?')+'</b>'+prShuffle([right,...opts]).map(o=>'<button data-mr="porque" data-certo="'+(o===right?1:0)+'">'+capital(o.s)+'</button>').join('')+'</div>'+next)}
async function mrJudge(m,fen,run){
mrBoard([m.from,m.to],false);begText('#begMsg',t('Conferindo com o motor…|Comprobando con el motor…|Checking with the engine…|Проверка движком…'));let l,x;try{l=await askEngine(fen,{depth:14,multi:3});x=l.find(i=>i.pv[0]===m.lan);if(!x)x=(await askEngine(fen,{depth:14,moves:[m.lan]}))[0]}catch{}
if(mrGone(run))return
let sc=y=>y.mate!=null?Math.sign(y.mate)*(C.mateBase-Math.abs(y.mate)):y.cp,next=mrBtn('proximo',nextWord(),' class="main"')
if(!l?.length||!x){begText('#begMsg',t('O motor não respondeu.|El motor no respondió.|The engine did not answer.|Движок не ответил.'),'no');return html('#begActs',next)}
let lost=win(sc(l[0]))-win(sc(x)),ok=lost<=5,best=follow(fen,l[0].pv)[0];if(ok)mr.ok++;else mr.bad.push(mr.path)
html('#begMsg',(ok?t('Boa resposta.|Buena respuesta.|Good reply.|Хороший ответ.'):t('Dá para melhorar: |Se puede mejorar: |There is better: |Есть сильнее: ')+formatMove(best)+', '+t('que |que |which |который ')+joined(purposes(best,l[0].pv.slice(1)))+'.')+' '+t('Chance de vitória: |Probabilidad de victoria: |Winning chances: |Шансы на победу: ')+Math.round(win(sc(x)))+'%.');$('#begMsg').className=ok?'ok':'no'
html('#begActs',mrBtn('guarda',t('Guardar no repertório|Guardar en el repertorio|Add to repertoire|Добавить в репертуар'),' data-caminho="'+esc([...mr.path,ok?m.san:best.san].join(' '))+'"')+next)}
function mrEnd(){
let r=mrRep(mr.id),n=mr.items.length,ok=mr.ok,exam=mr.mode==='prova',bad=mr.bad.slice(0,8),kind=mr.mode;mrRun++
sheet('aberturas',esc(r.name),'<div class="drillEnd"><p><b>'+ok+' / '+n+'</b></p><p>'+(exam?ok>=Math.ceil(n*.9)?t('Repertório dominado hoje.|Repertorio dominado hoy.|You know this repertoire today.|Сегодня репертуар усвоен.'):t('Para passar são |Para aprobar hacen falta |You need |Чтобы сдать, нужно ')+Math.ceil(n*.9)+t(' certos.| aciertos.| right to pass.| верных.'):t('As erradas voltam amanhã; as certas, cada vez mais tarde.|Las falladas vuelven mañana; las acertadas, cada vez más tarde.|Misses come back tomorrow; right ones, later each time.|Ошибки вернутся завтра, верные ответы всё позже.'))+'</p>'+(bad.length?'<h4>'+t('Para rever|Para repasar|To review|Повторить')+'</h4>'+bad.map(p=>'<p>'+repText(p)+'</p>').join(''):'')+'<div class="row wrap">'+mrBtn(kind,t('De novo|Otra vez|Again|Ещё раз'))+mrBtn('volta',t('Voltar ao repertório|Volver al repertorio|Back to repertoire|К репертуару'),' class="main"')+'</div></div>')}
// ---------- Cliques
document.addEventListener('click',async e=>{
let b=e.target.closest('[data-mr]');if(!b||b.disabled)return
let a=b.dataset.mr,d=b.dataset,way=d.caminho?d.caminho.split(' '):[];if(a==='abrir'||a==='casa')return openMyReps()
if(a==='pronto')return mrReady(d.pronto,b)
await mrLoad();mr??={};let r=mrRep(d.id||mr.id)
if(a==='abre')return mrOpen(d.id)
if(a==='edita')return mrEdit(d.id)
if(a==='volta')return r?mrOpen(r.id):openMyReps()
if(a==='novo'){let x=await mrCreate($('#mrName').value.trim(),$('#mrSide').value,mrNode(''));if(x)mrEdit(x.id);return}
if(a==='jogos')return mrFromGames()
if(a==='aceita'){let x=mrGift;if(!x)return;mrGift=null;let made=await mrCreate(x.name,x.side,x.tree);if(made)mrOpen(made.id);else mrGift=x;return}
if(a==='importa')return mrImport($('#mrPgn').value)
if(!r)return
if(['treina','linhas','transp','surpresa','prova'].includes(a))return mrTrain(a)
if(a==='proximo'){mr.at++;return mrAsk()}
if(a==='porque'){let ok=d.certo==='1';for(let x of b.parentNode.querySelectorAll('button')){x.disabled=true;if(x.dataset.certo==='1')x.classList.add('certo')}b.classList.add(ok?'certo':'errado');return $('[data-mr=proximo]')?.focus({preventScroll:true})}
if(a==='exporta')return download(mrWrite(r),(r.name.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'repertorio')+'.pgn')
if(a==='link'){let code;try{code=await mcPack(mrWrite(r))}catch{}if(!code||code.length>MC.link)return mrSay(t('Repertório grande demais para um link. Exporte o PGN e mande o arquivo.|Repertorio demasiado grande para un enlace. Exporta el PGN y envía el archivo.|The repertoire is too large for a link. Export the PGN and send the file.|Репертуар слишком большой для ссылки. Экспортируйте PGN и отправьте файл.'))
let url=location.origin+location.pathname+'#rep='+code;try{await navigator.clipboard.writeText(url);mrSay(t('Link copiado, com os lances e os seus comentários dentro. O seu progresso e as suas partidas não vão.|Enlace copiado, con las jugadas y tus comentarios dentro. Tu progreso y tus partidas no van.|Link copied, with the moves and your comments inside. Your progress and games are not included.|Ссылка скопирована: внутри ходы и ваши комментарии. Прогресс и партии не передаются.'))}catch{html('#mrMsg','<label>'+t('Copie o link|Copia el enlace|Copy the link|Скопируйте ссылку')+' <input type="text" readonly value="'+esc(url)+'"></label>')}return}
if(a==='nome'){let n=prompt(t('Novo nome|Nuevo nombre|New name|Новое название'),r.name)?.trim();if(n){r.name=n.slice(0,MR.name);await mrSave();mrOpen(r.id)}return}
if(a==='apaga'){if(!confirm(t('Apagar este repertório e as suas linhas? Exporte o PGN antes, se quiser guardar.|¿Borrar este repertorio y sus líneas? Exporta antes el PGN si quieres guardarlo.|Delete this repertoire and its lines? Export the PGN first if you want to keep it.|Удалить репертуар и его варианты? Сначала экспортируйте PGN, если хотите сохранить.')))return;mrData.reps=mrData.reps.filter(x=>x!==r);mrStale();await mrSave();return openMyReps()}
if(a==='ir')return mrEdit(r.id,mrDeep(r,way))
if(a==='cobre'){mrAdd(r.tree,way.slice(0,-1),way.at(-1));mrStale();await mrSave();return mrEdit(r.id,way)}
if(a==='guarda'){let p=[];for(let s of way){mrAdd(r.tree,p,s);p.push(s)}mrStale();b.disabled=true;if(await mrSave())toast(t('Guardado no repertório.|Guardado en el repertorio.|Added to your repertoire.|Добавлено в репертуар.'));return}
if(a==='eagora')return mrNow(way)
if(a==='joga')return mrPlayOn(way)
if(mr.mode!=='edita')return
let at=mrAt(r.tree,mr.path)
if(a==='pula'){mr.path=mr.path.slice(0,+d.n);return mrEditDraw()}
if(a==='atras'){mr.path=mr.path.slice(0,-1);return mrEditDraw()}
if(a==='entra'){mr.path=[...mr.path,d.san];return mrEditDraw()}
if(a==='sobe'){let i=at.kids.findIndex(k=>k.san===d.san);at.kids.unshift(...at.kids.splice(i,1))}
if(a==='fav'){if(at.fav)delete at.fav;else at.fav=true}
if(a==='corta'){let up=mrAt(r.tree,mr.path.slice(0,-1)),san=mr.path.at(-1);if(at.kids.length&&!confirm(t('Apagar este lance e tudo o que vem depois?|¿Borrar esta jugada y todo lo que sigue?|Delete this move and everything after it?|Удалить этот ход и всё после него?')))return;up.kids=up.kids.filter(k=>k.san!==san);mr.path=mr.path.slice(0,-1)}
mrStale();await mrSave();mrEditDraw()})
// Só até onde o repertório tem lances: o resto do caminho da partida não existe na árvore.
const mrDeep=(r,path)=>{let p=[];for(let s of path){if(!mrAt(r.tree,[...p,s]))break;p.push(s)}return p}
document.addEventListener('change',async e=>{
let id=e.target.id;if(id==='mrFile'){let f=e.target.files[0];if(f){await mrLoad();mr??={};if(f.size>3e6)return mrSay(t('Arquivo grande demais (até 3 MB).|Archivo demasiado grande (hasta 3 MB).|File too large (up to 3 MB).|Слишком большой файл (до 3 МБ).'));mrImport(await f.text())}return}
if(!['mrMark','mrNote'].includes(id)||mr?.mode!=='edita')return
let x=mrAt(mrRep(mr.id).tree,mr.path);if(id==='mrMark'){if(e.target.value)x.g=e.target.value;else delete x.g}else{let v=e.target.value.trim().slice(0,MR.note);if(v)x.c=v;else delete x.c}
await mrSave()})
