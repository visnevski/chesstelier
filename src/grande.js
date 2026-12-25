
// ---------- Análise com tabuleiro grande, só no PC. Os dois tamanhos têm a mesma altura fixa: tudo cabe sem rolar. A escolha fica salva.
const bigBoard=()=>kept('paw.tabGrande')!=='0'
const bigLabel=()=>bigBoard()?t('Tabuleiro menor|Tablero menor|Smaller board|Доска поменьше'):t('Tabuleiro grande|Tablero grande|Bigger board|Большая доска')
function bigSync(){document.body.classList.toggle('grande',bigBoard())}
const bigButton=()=>'<button id="bigToggle" aria-pressed="'+bigBoard()+'" title="'+bigLabel()+'">'+ico('grow')+'<span>'+bigLabel()+'</span></button>'
// Uma preferência só: o botão embaixo do tabuleiro e a escolha em Configurações passam por aqui.
function setBig(on){
keep('paw.tabGrande',on?'1':'0');bigSync();if(!home){render();cg.redrawAll();dispatchEvent(new Event('resize'))}
let s=$('#boardSize');if(s)s.value=on?'1':'0'}
const bigSetting=()=>'<label class="soPC"><span>'+t('Tabuleiro da análise|Tablero del análisis|Analysis board|Доска в анализе')+'</span><select id="boardSize"><option value="1">'+t('Grande|Grande|Large|Большая')+'</option><option value="0" '+(bigBoard()?'':'selected')+'>'+t('Menor|Más pequeño|Smaller|Поменьше')+'</option></select></label>'
$('#settings').addEventListener('change',e=>{if(e.target.id==='boardSize')setBig(e.target.value==='1')})
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
if(b.id==='bigToggle'){setBig(!bigBoard());$('#bigToggle')?.focus({preventScroll:true})}
if(b.id==='moreLines'){let on=document.body.classList.toggle('maisLinhas');b.setAttribute('aria-expanded',on);b.textContent=moreLinesText()}
if(b.id==='moreSay'){let on=$('#coach').classList.toggle('inteiro');b.setAttribute('aria-expanded',on);b.textContent=moreText(on)}})
const moreText=on=>on?t('Ver menos|Ver menos|See less|Свернуть'):t('Ver mais|Ver más|See more|Ещё')
// Quem nunca escolheu vê uma linha no tabuleiro grande, para caber sem rolar; a escolha fica guardada e vale em toda análise.
const oneLine=matchMedia('(min-width:881px) and (min-height:761px),(min-width:881px) and (max-aspect-ratio:8/5)')
// Ao mudar o tamanho da janela, refaz a conta de quantas linhas cabem.
oneLine.addEventListener('change',()=>{if(!editing&&document.body.classList.contains('rev')&&$('#lines')&&!+kept('paw.linhas'))paint()})
const shownLines=()=>!+kept('paw.linhas')&&oneLine.matches&&bigBoard()&&document.body.classList.contains('rev')?Math.min(1,lines):lines
try{let n=localStorage.getItem('paw.linhas');if(/^[0-5]$/.test(n))lines=+n}catch{}
const moreLinesText=()=>document.body.classList.contains('maisLinhas')?t('Menos opções|Menos opciones|Fewer options|Меньше настроек'):t('Mais opções|Más opciones|More options|Ещё настройки')
// O botão da fala só aparece quando ela não cabe.
function bigTalk(){
let c=$('#coach'),p=c?.querySelector('p');if(!p||!document.body.classList.contains('rev')||$('#moreSay'))return
let on=c.classList.contains('inteiro');if(!on&&p.scrollHeight<=p.clientHeight+2)return
p.insertAdjacentHTML('afterend','<button id="moreSay" aria-expanded="'+on+'">'+moreText(on)+'</button>')}
