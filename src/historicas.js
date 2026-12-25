// ---------- Partidas históricas: assistir com avaliação pronta, adivinhar o lance e jogar daqui.
// Lances são fatos (fonte em CREDITOS.md). Textos próprios. Avaliações feitas uma vez pelo Stockfish do site, no Padrão.
const HIST=/*HIST*/[]
let famous=null,famousNext=null,hg=null,histFilter={}
const histTitle=()=>t('Partidas históricas|Partidas históricas|Famous games|Знаменитые партии')
const HIST_THEMES=()=>({ataque:t('Ataque ao rei|Ataque al rey|Attack on the king|Атака на короля'),estrategia:t('Estratégia|Estrategia|Strategy|Стратегия'),defesa:t('Defesa|Defensa|Defense|Защита'),final:t('Final|Final|Endgame|Эндшпиль'),tatica:t('Tática|Táctica|Tactics|Тактика'),desenvolvimento:t('Desenvolvimento|Desarrollo|Development|Развитие')})
const histLevels=()=>t('Fácil de seguir,Intermediária,Difícil|Fácil de seguir,Intermedia,Difícil|Easy to follow,Intermediate,Hard|Лёгкая,Средняя,Сложная').split(',')
const HIST_ERAS=[[0,1899],[1900,1945],[1946,1989],[1990,9999]],histEras=()=>[t('Até 1899|Hasta 1899|Up to 1899|До 1899'),'1900–1945','1946–1989',t('Desde 1990|Desde 1990|Since 1990|С 1990')]
// Quem desligou o Fischer em Ajustes também não vê as partidas dele aqui.
const histList=()=>HIST.filter(g=>fischerOn()||!/Fischer/.test(g.w+g.b)),histBy=id=>HIST.find(g=>g.id===id)
const histName=g=>(g.nome?t(g.nome)+' · ':'')+t(g.w)+' × '+t(g.b),histWhere=g=>t(g.site)+', '+g.y,histWinner=g=>g.res==='0-1'?'b':'w'
const histDone=()=>{try{return JSON.parse(kept('paw.hist')||'{}')}catch{return {}}}
function histSave(id,change){let all=histDone();all[id]={...all[id],...change};all.last=id;keep('paw.hist',JSON.stringify(all))}
const histOpenings=new Map()
function histOpening(g){
if(!histOpenings.has(g.id)){let seq='',name='';g.m.split(' ').slice(0,C.bookPlies).forEach((m,i)=>{seq+=(i?' ':'')+m;if(eco[seq])name=eco[seq]});histOpenings.set(g.id,name.replace(/^[A-E]\d\d\s*(·\s*)?/,'').split(/[:,]/)[0])}
return histOpenings.get(g.id)}
// Pacote enxuto → mesmo registro que o site guarda ao terminar uma análise.
function histUnpack(s){let [d,...l]=s.split(';');return {d:+d,done:true,lines:l.map(x=>{let [v,...seq]=x.split(' ');return {v:+v,seq}})}}
async function famousPack(){
if(!famous||review!==HIST_DEPTH)return null
let g;try{g=(await pack('historicas')).itens[famous.id]}catch{return null}
let fill=(x,i)=>game[i].end?snapshot(game[i]):histUnpack(x)
return {base:g.base.map(fill),deep:Object.fromEntries(Object.entries(g.deep).map(([i,x])=>[i,fill(x,+i)])),ids:g.ids}}
const HIST_DEPTH=14
const histPgn=g=>'[Event "'+t(g.site)+'"]\n[Site "'+t(g.site)+'"]\n[Date "'+g.y+'.??.??"]\n[White "'+t(g.w)+'"]\n[Black "'+t(g.b)+'"]\n[Result "'+g.res+'"]\n\n'+g.m.split(' ').map((m,i)=>(i%2?'':i/2+1+'. ')+m).join(' ')+' '+g.res+'\n'
function openFamous(id,ply){
let g=histBy(id);if(!g)return;hgDrop();closePage();identity={}
let at=ply??(histDone()[id]?.ply||0);if(at>=g.m.split(' ').length)at=0
famousNext=g;openAt=at||1;load(histPgn(g));flip=histWinner(g)==='b';render()}
// Chamado por load(): só vale para a partida que acabou de abrir.
function famousTake(){famous=famousNext;famousNext=null;if(famous)review=HIST_DEPTH;return !!famous}
const famousOn=()=>!!famous&&example&&!home
// Comentários próprios dos momentos críticos, por meio-lance; conferidos com o motor em work/hist/notas.cjs.
const HIST_NOTES=/*NOTAS*/{}
const histNote=()=>branch.length?'':HIST_NOTES[famous.id]?.[idx]||''
function histNext(){let l=Object.keys(HIST_NOTES[famous.id]||{}).map(Number).sort((a,b)=>a-b);return l.find(x=>x>idx)??0}
function famousBar(){
let on=famousOn()&&reviewing();document.body.classList.toggle('famous',on);if(!on)return
let done=histDone()[famous.id];if(done?.ply!==idx&&!branch.length)histSave(famous.id,{ply:idx,...(idx===moves.length?{seen:1}:{})})
$('#content').insertAdjacentHTML('afterbegin','<div id="histBar"'+(histNote()?' class="nota"':'')+'><p>'+t(histNote()||famous.txt)+'</p><div class="acts">'+(histNext()?'<button class="sublinha" data-hist="nota">'+t('Próximo comentário|Siguiente comentario|Next comment|Следующий комментарий')+'</button>':'')+(famous.q.length?'<button class="sublinha" data-hist="adivinhe" data-id="'+famous.id+'">'+t('Adivinhe o lance|Adivina la jugada|Guess the move|Угадай ход')+'</button>':'')+'<button class="sublinha" data-hist="daqui"'+(cur().end?' disabled':'')+'>'+t('Jogar daqui|Jugar desde aquí|Play from here|Играть отсюда')+'</button><button class="sublinha" data-hist="lista">'+t('Outras partidas|Otras partidas|Other games|Другие партии')+'</button></div></div>')}

// ---------- Lista com filtros
// Partidas ligadas ao que a pessoa joga: a mesma família de abertura, com o motivo escrito.
const histMine=()=>{let mine=new Map();for(let g of myOpenings()){let x=mine.get(g.fam)||{n:0,w:0,b:0};x.n+=g.n;x[g.side]+=g.n;mine.set(g.fam,x)}
let done=histDone();return histList().map(g=>[g,mine.get((histOpening(g)||'').split(': ')[0])]).filter(x=>x[1]).sort((a,b)=>!!done[a[0].id]?.seen-!!done[b[0].id]?.seen||b[1].n-a[1].n).slice(0,3)}
function histForYou(){
let l=histMine(),ch=wkPrefs().ch,weak=ch?.why==='erros'?histShow(ch.k).replace(/<h4>.*?<\/h4>/,'<h4>'+t('O tema que você mais erra: |El tema en que más fallas: |The theme you miss most: |Тема, где вы чаще ошибаетесь: ')+weakName(ch.k)+'</h4>'):'';if(!l.length)return weak
return weak+'<section class="histYou"><h4>'+t('Das aberturas que você joga|De las aperturas que juegas|From the openings you play|Из ваших дебютов')+'</h4>'+l.map(([g,x])=>'<button class="opRow link" data-hist="abre" data-id="'+g.id+'"><b>'+esc(histName(g))+'</b><span>'+esc(translateOpening((histOpening(g)||'').split(': ')[0]))+' · '+t('você jogou |jugaste |you played |вы играли ')+x.n+'×'+(x.w&&x.b?'':', '+(x.w?t('de brancas|con blancas|as White|белыми'):t('de pretas|con negras|as Black|чёрными')))+'</span></button>').join('')+'</section>'}
// O tema fraco da pessoa num lance conhecido: partida e meio-lance, sempre com comentário próprio.
const HIST_SHOW={mate:[['opera',31],['carlsen16',99]],garfo:[['petrosian',59],['levitsky',44]],pendurada:[['doisbispos',43],['reti',84]],cravada:[['opera',25],['tallarsen',73]],espeto:[['doisbispos',65]],descoberto:[['sempreviva',41],['zugzwang',40]]}
function histShow(k){
let l=(HIST_SHOW[k]||[]).filter(([id,n])=>histBy(id)&&HIST_NOTES[id]?.[n]);if(!l.length)return ''
return '<section class="histYou histSee"><h4>'+t('O mesmo tema em partidas famosas|El mismo tema en partidas famosas|The same theme in famous games|Та же тема в знаменитых партиях')+'</h4>'+l.map(([id,n])=>'<button class="opRow link" data-hist="abre" data-id="'+id+'" data-ply="'+n+'"><b>'+esc(histName(histBy(id)))+'</b><span>'+t(HIST_NOTES[id][n])+'</span></button>').join('')+'</section>'}
const histOfFamily=name=>histList().filter(g=>(histOpening(g)||'').split(': ')[0]===name)
function openHist(){
if(!historyRows.length)historyList().then(()=>{if(historyRows.length&&!away('historicas')&&!hg)html('#histYou',histForYou())}).catch(()=>{})
hgDrop();let all=histList(),done=histDone(),f=histFilter,T=HIST_THEMES(),last=all.find(g=>g.id===done.last&&done[g.id]?.ply&&!done[g.id].seen)
let uniq=l=>[...new Set(l)].filter(Boolean).sort((a,b)=>a.localeCompare(b,locale())),sel=(k,name,list)=>'<label>'+name+'<select data-histf="'+k+'"><option value="">'+t('Todas|Todas|All|Все')+'</option>'+list.map(([v,n])=>'<option value="'+esc(v)+'"'+(String(f[k]??'')===String(v)?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
let list=all.filter(g=>(f.era==null||f.era===''||g.y>=HIST_ERAS[f.era][0]&&g.y<=HIST_ERAS[f.era][1])&&(!f.tema||g.tema===f.tema)&&(!f.niv||g.niv==f.niv)&&(!f.quem||t(g.w)===f.quem||t(g.b)===f.quem)&&(!f.ab||histOpening(g)===f.ab)&&(!f.novas||!done[g.id]?.seen))
sheet('historicas',histTitle(),'<p class="mut">'+t('Partidas reais de mestres, já avaliadas pelo Stockfish. Funcionam sem internet.|Partidas reales de maestros, ya evaluadas por Stockfish. Funcionan sin internet.|Real master games, already evaluated by Stockfish. They work offline.|Реальные партии мастеров с готовой оценкой Stockfish. Работают без интернета.')+'</p>'+(last?'<button class="main" data-hist="abre" data-id="'+last.id+'">'+t('Continuar: |Continuar: |Continue: |Продолжить: ')+esc(t(last.w).split(' ').at(-1)+' × '+t(last.b).split(' ').at(-1))+', '+t('lance |jugada |move |ход ')+Math.ceil(done[last.id].ply/2)+'</button>':'')+
'<div id="histYou">'+histForYou()+'</div><p><button class="sublinha" data-hist="quem">'+histWhoTitle()+'</button></p><div class="histF">'+sel('era',t('Época|Época|Era|Эпоха'),histEras().map((n,i)=>[i,n]))+sel('tema',t('Ideia|Idea|Idea|Идея'),Object.entries(T).filter(([k])=>all.some(g=>g.tema===k)))+sel('niv',t('Dificuldade|Dificultad|Difficulty|Сложность'),histLevels().map((n,i)=>[i+1,n]))+sel('quem',t('Jogador|Jugador|Player|Игрок'),uniq(all.flatMap(g=>[t(g.w),t(g.b)])).map(x=>[x,x]))+sel('ab',t('Abertura|Apertura|Opening|Дебют'),uniq(all.map(histOpening)).map(x=>[x,translateOpening(x)]))+'<label class="histNew"><input type="checkbox" data-histf="novas"'+(f.novas?' checked':'')+'> '+t('Só as não vistas|Solo las no vistas|Unseen only|Только непросмотренные')+'</label></div>'+
'<p class="mut" role="status" id="histN">'+list.length+t(' de | de | of | из ')+all.length+'</p><div class="histL">'+(list.map(g=>'<article class="histG"><button data-hist="abre" data-id="'+g.id+'"><b>'+esc(histName(g))+'</b><span>'+esc(histWhere(g))+' · '+g.res+(done[g.id]?.seen?' · ✓ '+t('vista|vista|seen|просмотрена'):'')+'</span><p>'+t(g.txt)+'</p><small>'+[T[g.tema],histLevels()[g.niv-1],translateOpening(histOpening(g))].filter(Boolean).map(esc).join(' · ')+'</small></button>'+(g.q.length?'<button class="sublinha" data-hist="adivinhe" data-id="'+g.id+'">'+t('Adivinhe o lance|Adivina la jugada|Guess the move|Угадай ход')+(done[g.id]?.best!=null?' · '+done[g.id].best+' / '+g.q.length:'')+'</button>':'')+'</article>').join('')||'<p>'+t('Nenhuma partida com esses filtros.|Ninguna partida con esos filtros.|No games match these filters.|Нет партий с такими фильтрами.')+'</p>')+'</div><p class="mut"><small>'+t('Fonte dos lances: PGN Mentor. Textos e avaliações do Chesstelier.|Fuente de las jugadas: PGN Mentor. Textos y evaluaciones de Chesstelier.|Moves from PGN Mentor. Texts and evaluations by Chesstelier.|Ходы: PGN Mentor. Тексты и оценки Chesstelier.')+'</small></p>')}

// ---------- Quem é quem: fichas próprias (work/curso/jogadores.cjs), só com datas, títulos e resultados. Baixam ao abrir.
const histWhoTitle=()=>t('Quem é quem|Quién es quién|Who is who|Кто есть кто')
function openHistWho(){
hgDrop();sheet('historicas',histWhoTitle(),'<button data-hist="lista">← '+histTitle()+'</button><p class="mut">'+t('Jogadores e autores que aparecem em livros e partidas. Fichas próprias do Chesstelier.|Jugadores y autores que aparecen en libros y partidas. Fichas propias de Chesstelier.|Players and authors you meet in books and games. Chesstelier’s own notes.|Шахматисты и авторы, которых вы встретите в книгах и партиях. Справки Chesstelier.')+'</p><div class="histL" id="histWho"></div>')
packInto('jogadores','#histWho',x=>{let open=new Set(histList().map(g=>g.id));html('#histWho',x.itens.filter(j=>fischerOn()||!/Fischer/.test(j.n)).map(j=>{let n=j.g.filter(id=>open.has(id)).length;return '<article class="histG"><div class="histW"><b>'+esc(lang===3?j.ru:j.n)+'</b><span>'+(j.z?j.a+'–'+j.z:t('Nascimento: |Nacimiento: |Born: |Год рождения: ')+j.a)+'</span><p>'+t(j.txt)+'</p></div>'+(n?'<button class="sublinha" data-hist="lista" data-quem="'+esc(t(j.n))+'">'+t('Ver partidas|Ver partidas|See games|Смотреть партии')+' · '+n+'</button>':'')+'</article>'}).join(''))})}

// ---------- Adivinhe o lance: posições em que o lance do vencedor também é a primeira escolha do motor, com folga.
const hgDrop=()=>{hg=null;begDrop()}
function hgStart(id){
let g=histBy(id);if(!g?.q.length)return;hgDrop()
hg={g,at:0,ok:0,done:{},moves:g.m.split(' ')};begBoard(histName(g),'lista','historicas','hist');hgNext()}
function hgNext(){
let p=hg;if(!p.evals)return packInto('historicas','#begActs',x=>{if(hg!==p)return;p.evals=x.itens[p.g.id];hgNext()})
let ply=p.g.q[p.at],c=new Chess(),last=null;for(let m of p.moves.slice(0,ply))last=c.move(m)
Object.assign(p,{ply,c,fen:c.fen(),last:last&&[last.from,last.to],miss:0,over:false,since:window.performance.now(),lines:histUnpack(p.evals.deep[ply]||p.evals.base[ply]).lines})
begText('#begCount',(p.at+1)+' / '+p.g.q.length)
begText('#begSay',t('Lance |Jugada |Move |Ход ')+(Math.floor(ply/2)+1)+'. '+colorWord(c.turn())+t(' jogam. O que foi jogado?| juegan. ¿Qué se jugó?| to move. What was played?|: ход. Что было сыграно?'));begText('#begMsg','')
html('#begActs','<button data-hist="mostra">'+t('Mostrar|Mostrar|Show|Показать')+'</button>');hgDraw();srShow('historicas')}
function hgDraw(o={}){let p=hg;begDraw({c:p.c,me:histWinner(p.g),free:!p.over,play:hgPlay,last:p.last,...o})}
function hgPlay(a,b){
let p=hg;if(!p||p.over)return;let u=queenIt(p.c,a,b),want=p.lines[0].seq[0]
if(u===want)return hgEnd(p.miss===0)
p.miss++;hgDraw();if(p.miss>1)return hgEnd(false)
let sign=p.c.turn()==='w'?1:-1,pct=l=>Math.round(win(sign*l.v)),second=p.lines[1]?.seq[0]===u
begText('#begMsg',(second?t('É a segunda escolha do motor, com |Es la segunda opción del motor, con |That is the engine’s second choice, with |Это второй выбор движка: ')+pct(p.lines[1])+t('% de chance em vez de |% de probabilidad en vez de |% winning chances instead of |% шансов вместо ')+pct(p.lines[0])+'%. ':t('Não foi esse. |No fue esa. |Not that one. |Не этот ход. '))+t('Restou uma tentativa.|Queda un intento.|One try left.|Осталась одна попытка.'),'no')}
function hgEnd(ok){
let p=hg,c=new Chess(p.fen),m=c.move(p.moves[p.ply]),show=formatMove(m),rest=[],r=new Chess(p.fen);r.move(uciMove(p.lines[0].seq[0]));for(let u of p.lines[0].seq.slice(1,5))try{rest.push(formatMove(r.move(uciMove(u))))}catch{break}
p.over=true;p.c=c;if(srFirst(p)&&ok)p.ok++;if(srFirst(p))logTry('historicas',p.fen,ok,window.performance.now()-p.since,'outro')
html('#begMsg','<b>'+(ok?'✓ ':'')+show+'</b> · '+t('lance da partida e primeira escolha do motor. |jugada de la partida y primera opción del motor. |played in the game and the engine’s first choice. |ход из партии и первый выбор движка. ')+capital(joined(purposes(m)))+'. '+(rest.length?t('Continuação do motor: |Continuación del motor: |Engine continuation: |Продолжение движка: ')+rest.join(' ')+'.':''))
$('#begMsg').className=ok?'ok':'no';hgDraw({last:[m.from,m.to]})
html('#begActs','<button class="main" data-hist="mais">'+(p.at+1<p.g.q.length?nextWord():t('Concluir|Terminar|Finish'))+'</button><button data-hist="abre" data-id="'+p.g.id+'" data-ply="'+(p.ply+1)+'">'+t('Ver na análise|Ver en el análisis|See in analysis|Открыть в анализе')+'</button>');srDone('historicas',ok,{fen:p.c.fen(),me:histWinner(p.g)});$('#begActs .main').focus({preventScroll:true})}
function hgFinish(){
let {g,ok}=hg;srClear('historicas');histSave(g.id,{best:Math.max(ok,histDone()[g.id]?.best||0)});hgDrop()
sheet('historicas',histTitle(),'<div class="drillEnd"><h3>'+esc(histName(g))+'</h3><p><b>'+ok+t(' de | de | of | из ')+g.q.length+'</b> '+t('na primeira tentativa.|al primer intento.|on the first try.|с первой попытки.')+'</p><button class="main" data-hist="abre" data-id="'+g.id+'" data-ply="1">'+t('Ver a partida inteira|Ver la partida entera|Watch the whole game|Смотреть всю партию')+'</button><button data-hist="adivinhe" data-id="'+g.id+'">'+t('Outra vez|Otra vez|Again|Ещё раз')+'</button><button data-hist="lista">'+backWord()+'</button></div>')}
document.addEventListener('change',e=>{let k=e.target.dataset?.histf;if(!k)return;histFilter[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;openHist();$('[data-histf="'+k+'"]')?.focus()})
document.addEventListener('click',e=>{
let b=e.target.closest('[data-hist]');if(!b)return
if(b.dataset.hist==='nota'){let n=famous&&histNext();if(n){branch=[];go(n);$('#histBar [data-hist]')?.focus({preventScroll:true})}return}
let d=b.dataset
if(d.hist==='lista'){if(d.quem)histFilter={quem:d.quem};return visit('historicas')}
if(d.hist==='abre')return openFamous(d.id,d.ply&&+d.ply)
if(d.hist==='adivinhe'){if(spot!=='historicas')visit('historicas');return hgStart(d.id)}
if(d.hist==='quem'){if(spot!=='historicas')visit('historicas');return openHistWho()}
if(d.hist==='daqui')return chooseMatch()
if(d.hist==='mostra'&&hg&&!hg.over)return hgEnd(false)
if(d.hist==='mais'&&hg)return ++hg.at<hg.g.q.length?hgNext():hgFinish()})
