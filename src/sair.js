// ---------- Sair sem perder nada: aviso do navegador só quando algo se perderia, e partida guardada para retomar.
const OPEN_GAME='paw.aberta'
const matchLive=()=>!!match&&match.moves.length>0&&!match.resigned&&!match.c.isGameOver()
const wouldLose=()=>matchLive()||scanning||!!editing||!!pdfJob||dgBusy()
addEventListener('beforeunload',e=>{if(!wouldLose())return;saveMatch();e.preventDefault();e.returnValue=''})
// No iPhone o aviso pode não aparecer: a partida é gravada a cada lance.
function saveMatch(){
if(!match)return
if(!matchLive())return dropMatch()
let {side,level,bot,alvo,treino,trilha,estilo}=match,all=[...game.slice(1,idx+1),...branch].map(p=>p.m.lan),n=match.moves.length
keep(OPEN_GAME,JSON.stringify({v:1,fen:game[0].fen,base:all.slice(0,-n),moves:all.slice(-n),side,level,bot:bot||'',alvo:alvo||'',treino:!!treino,trilha:!!trilha,estilo:estilo||'',at:Date.now()}))}
function dropMatch(){try{localStorage.removeItem(OPEN_GAME)}catch{}}
function savedMatch(){
try{let x=JSON.parse(kept(OPEN_GAME));if(x?.v!==1||!Array.isArray(x.moves)||!x.moves.length||!Array.isArray(x.base)||!/^[wb]$/.test(x.side)||Date.now()-x.at>30*864e5)return null
let c=new Chess(x.fen);for(let u of [...x.base,...x.moves])c.move(uciMove(u));return c.isGameOver()?null:x}catch{return null}}
const savedMatchName=x=>x.alvo?t('Desafio contra o Stockfish|Desafío contra Stockfish|Stockfish challenge|Испытание со Stockfish'):x.bot==='clube'?clbName(x.level)+' · '+x.level+(x.estilo?' · '+clbStyleName(x.estilo):''):x.bot==='fischer'?t('Inspirado no Fischer|Inspirado en Fischer|Fischer-inspired|В духе Фишера'):'Stockfish'
function resumeMatch(){
let x=savedMatch();if(!x)return dropMatch()
closePage();openFree({fen:x.fen,line:x.base,side:x.side})
startMatch({side:x.side,level:x.level,bot:x.bot||undefined,alvo:x.alvo||undefined,treino:x.treino,trilha:x.trilha,estilo:x.estilo||'',solta:true,thinking:true})
for(let u of x.moves){let m=match.c.move(uciMove(u));match.moves.push(m);branch.push(point(match.c,m))}
match.thinking=false;render()}
document.addEventListener('click',e=>{let b=e.target.closest('[data-aberta]');if(!b)return;if(b.dataset.aberta==='x'){dropMatch();return drawWeek()}resumeMatch()})

// ---------- Partidas de jogadores famosos, para quem não sabe o próprio usuário. Só leitura: nunca viram a conta da pessoa.
const FAMOUS=[['MagnusCarlsen','Magnus Carlsen','MC'],['GothamChess','GothamChess','GC'],['Hikaru','Hikaru Nakamura','HN']]
const famousKey=u=>accountKey('cc',u)
function famousRow(from=fonte==='pgn'?'pgn':activeSite){
if(from!=='cc'||ownNicks('cc').length)return ''
return '<div class="famosos"><small>'+t('Ou veja as partidas de|O mira las partidas de|Or look at games by|Или посмотрите партии:')+'</small>'+FAMOUS.map(([u,n,i])=>'<button data-famoso="'+u+'"><i aria-hidden="true">'+i+'</i>'+n+'</button>').join('')+'<small class="mut">'+t('Partidas públicas do Chess.com. Eles não participam do site nem o apoiam, e nada disso entra nas suas notas.|Partidas públicas de Chess.com. Ellos no participan en el sitio ni lo respaldan, y nada de esto entra en tus notas.|Public Chess.com games. They are not involved with this site and do not endorse it, and none of this counts toward your ratings here.|Открытые партии с Chess.com. Эти игроки не связаны с сайтом и не поддерживают его, а ваши оценки не изменятся.')+'</small></div>'}
async function seeFamous(u){
if(homeTab!=='partidas')setHomeTab('partidas');if(fonte!=='cc')setSource('cc')
let field=$('#nickcc'),before=kept('paw.cc')||'';if(accounts.get(famousKey(u))!=='yes'){accounts.set(famousKey(u),'no');keep('paw.accounts',JSON.stringify([...accounts]))}
// search() lê o usuário na primeira linha: o da pessoa volta logo em seguida, antes de qualquer espera.
keep('paw.cc',u.toLowerCase());let done=search(false,null,true);if(before)keep('paw.cc',before);else try{localStorage.removeItem('paw.cc')}catch{}
if(field)field.value=before;await done}
document.addEventListener('click',e=>{let b=e.target.closest('[data-famoso]');if(b)seeFamous(b.dataset.famoso)})
