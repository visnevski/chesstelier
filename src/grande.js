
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
const moreLinesText=()=>document.body.classList.contains('maisLinhas')?t('Só a primeira linha|Solo la primera línea|First line only|Только первая линия'):t('Mais linhas e opções|Más líneas y opciones|More lines and options|Ещё линии и настройки')
// O botão da fala só aparece quando ela não cabe.
function bigTalk(){
let c=$('#coach'),p=c?.querySelector('p');if(!p||!document.body.classList.contains('rev')||$('#moreSay'))return
let on=c.classList.contains('inteiro');if(!on&&p.scrollHeight<=p.clientHeight+2)return
p.insertAdjacentHTML('afterend','<button id="moreSay" aria-expanded="'+on+'">'+moreText(on)+'</button>')}
