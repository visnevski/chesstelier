// ---------- Marcações do tabuleiro: forma e cor das casas, cor e forma das setas. Vale em todos os tabuleiros, sem mudar o que cada marca quer dizer.
const MARK_GREEN='#15781B',svgPart=(n,a)=>{let e=document.createElementNS('http://www.w3.org/2000/svg',n);for(let k in a)e.setAttribute(k,a[k]);return e}
// Padrões: seta azul, casa marcada com quadrado vermelho, último lance em roxo. As dicas do site usam a cor da seta, para não parecerem erro.
const MARK_SITE='#18a65d',ARROW_INK='#2b6fd6',MARK_INK='#d0304a',LAST_INK='#7b4fd8',RIM_INK='#e0338a',PICK_INK='#14551e'
const arrowInk=()=>custom.arrowColor||ARROW_INK,markInk=()=>custom.markColor||MARK_INK,siteInk=c=>c===MARK_GREEN||c===MARK_SITE?arrowInk():c
function applyMarks(set){
set('--seta',arrowInk());set('--last',custom.lastColor||LAST_INK);set('--rim',custom.rimColor||RIM_INK);set('--pick',custom.pickColor||PICK_INK);document.body.classList.toggle('realce',custom.highMark===true)}
// Cada tabuleiro usa a própria ponta de seta. Com o mesmo id em todos, o navegador pegava a do primeiro, e ela some se ele está escondido.
let headId=0
function ownHeads(svg){
let own=svg.dataset.pontas||=String(++headId)
for(let m of svg.querySelectorAll('marker:not([data-ponta])')){m.dataset.ponta=m.id;m.id+='-'+own}
for(let e of svg.querySelectorAll('[marker-end]')){let id=e.getAttribute('marker-end').slice(5,-1);if(!id.endsWith('-'+own))e.setAttribute('marker-end','url(#'+id+'-'+own+')')}}
function restyleMarks(root){
// O número da linha acompanha a cor da seta.
for(let e of root.querySelectorAll('svg.cg-custom-svgs circle[fill]')){let c=e.dataset.cor||e.getAttribute('fill');if(c===MARK_SITE||c===MARK_GREEN){e.dataset.cor=c;e.setAttribute('fill',siteInk(c))}}
for(let svg of root.querySelectorAll('svg.cg-shapes')){
ownHeads(svg)
for(let old of svg.querySelectorAll('.mk'))old.remove()
for(let e of svg.querySelectorAll('[data-mk]')){e.style.display='';if(e.dataset.mk)e.setAttribute('stroke',e.dataset.mk);delete e.dataset.mk}
for(let head of svg.querySelectorAll('marker path')){head.dataset.cor||=head.getAttribute('fill');head.setAttribute('fill',siteInk(head.dataset.cor))}
for(let e of svg.querySelectorAll('circle')){
let color=e.getAttribute('stroke');if(!color||color==='white')continue
let ink=color===MARK_GREEN?markInk():siteInk(color);e.dataset.mk=color;e.setAttribute('stroke',ink)
if(custom.markShape!=='circle'){e.style.display='none';e.after(svgPart('rect',{class:'mk',x:+e.getAttribute('cx')-.5,y:+e.getAttribute('cy')-.5,width:1,height:1,fill:ink,opacity:.5}))}}
for(let e of svg.querySelectorAll('line')){
let color=e.getAttribute('stroke'),ink=siteInk(color),[x1,y1,x2,y2]=['x1','y1','x2','y2'].map(k=>+e.getAttribute(k));e.dataset.mk=color;e.setAttribute('stroke',ink)
// A ponta da seta para antes do centro da casa: o destino é o centro mais próximo na mesma direção.
let len=Math.hypot(x2-x1,y2-y1);if(custom.knightArrow!=='L'||!len)continue
for(let [dx,dy] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]){let full=Math.sqrt(5),gap=full-len;if(gap<-.01||gap>.6||Math.abs((x2-x1)/len-dx/full)>.01||Math.abs((y2-y1)/len-dy/full)>.01)continue
let tall=Math.abs(dy)>1,mx=tall?x1:x1+dx,my=tall?y1+dy:y1,ex=tall?x1+dx-Math.sign(dx)*gap:mx,ey=tall?my:y1+dy-Math.sign(dy)*gap
let p=svgPart('path',{class:'mk',fill:'none','stroke-linejoin':'round',d:'M'+x1+' '+y1+'L'+mx+' '+my+'L'+ex+' '+ey});for(let k of ['stroke','stroke-width','stroke-linecap','marker-end','opacity'])if(e.getAttribute(k))p.setAttribute(k,e.getAttribute(k))
e.style.display='none';e.after(p);break}}}}
function watchMarks(el){
let ob=new MutationObserver(l=>{if(!l.some(m=>m.target.closest?.('svg.cg-shapes,svg.cg-custom-svgs')||[...m.addedNodes].some(n=>n.nodeName==='svg'||n.querySelector?.('svg.cg-shapes'))))return
ob.disconnect();restyleMarks(el);see()}),see=()=>ob.observe(el,{childList:true,subtree:true});see();restyleMarks(el);return ()=>ob.disconnect()}
const markPanel=()=>'<h4>'+t('Marcações e setas|Marcas y flechas|Marks and arrows|Метки и стрелки')+'</h4><p class="mut">'+t('No computador, clique ou arraste com o botão direito. A cor da seta vale também para as dicas do site.|En el ordenador, haz clic o arrastra con el botón derecho. El color de la flecha vale también para las pistas del sitio.|On a computer, right-click or right-drag. The arrow color also applies to the site’s hints.|На компьютере нажмите или тяните правой кнопкой. Цвет стрелки действует и для подсказок сайта.')+'</p><div class="markRow"><div id="markPreview" class="pzCg"></div><div>'
+'<label>'+t('Casa marcada|Casilla marcada|Marked square|Отмеченное поле')+'<select data-set="markShape"><option value="circle">'+t('Círculo|Círculo|Circle|Круг')+'</option><option value="square" '+(custom.markShape!=='circle'?'selected':'')+'>'+t('Casa pintada|Casilla pintada|Filled square|Закрашенное поле')+'</option></select></label>'
+'<label>'+t('Seta do cavalo|Flecha del caballo|Knight arrow|Стрелка коня')+'<select data-set="knightArrow"><option value="reta">'+t('Reta|Recta|Straight|Прямая')+'</option><option value="L" '+(custom.knightArrow==='L'?'selected':'')+'>'+t('Em L|En L|L-shaped|Буквой Г')+'</option></select></label>'
+'<label class="swatch"><input type="color" data-set="markColor" value="'+markInk()+'"><span>'+t('Cor da casa|Color de la casilla|Square color|Цвет поля')+'</span></label><label class="swatch"><input type="color" data-set="arrowColor" value="'+arrowInk()+'"><span>'+t('Cor da seta|Color de la flecha|Arrow color|Цвет стрелки')+'</span></label>'
+'<label class="swatch"><input type="color" data-set="lastColor" value="'+(custom.lastColor||LAST_INK)+'"><span>'+t('Último lance|Última jugada|Last move|Последний ход')+'</span></label>'
+'<div class="row wrap"><label class="swatch"><input type="color" data-set="pickColor" value="'+(custom.pickColor||PICK_INK)+'"><span>'+t('Peça escolhida e lances possíveis|Pieza elegida y jugadas posibles|Selected piece and legal moves|Выбранная фигура и возможные ходы')+'</span></label><button type="button" id="pickReset" '+(custom.pickColor?'':'disabled')+'>'+t('Voltar ao padrão|Volver al estándar|Back to default|По умолчанию')+'</button></div>'
+'<label class="switch"><input type="checkbox" data-set="highMark" '+(custom.highMark?'checked':'')+'> '+t('Alto contraste: contorno no último lance|Alto contraste: contorno en la última jugada|High contrast: outline on the last move|Высокий контраст: рамка последнего хода')+'</label>'
+'<label class="swatch"><input type="color" data-set="rimColor" value="'+(custom.rimColor||RIM_INK)+'"><span>'+t('Cor do contorno|Color del contorno|Outline color|Цвет рамки')+'</span></label></div></div>'
let markCg=null,markSize=null
function markPreview(){
markCg?.destroy?.();markCg=null;markSize?.disconnect();let el=$('#markPreview');if(!el)return
// Fechado, o painel mede zero: só desenha quando aparece.
if(!el.offsetWidth){markSize=new ResizeObserver(()=>{if(el.offsetWidth)markPreview()});return markSize.observe(el)}
markCg=Chessground(el,{fen:'8/8/8/1p6/4P3/2N5/8/8',lastMove:['e2','e4'],viewOnly:true,selected:'c3',movable:{showDests:true,dests:new Map([['c3',['a2','a4','b1','b5','d1','d5','e2']]])},coordinates:false,animation:{enabled:false},drawable:{enabled:false,visible:true}});markCg.setAutoShapes([{orig:'f6',dest:'g8',brush:'green'},{orig:'b7',dest:'e7',brush:'green'}]);markCg.setShapes([{orig:'f4',brush:'green'}])}
document.addEventListener('click',e=>{if(e.target.closest('button')?.id!=='pickReset')return
delete custom.pickColor;let i=$('[data-set=pickColor]');if(i)i.value=PICK_INK;e.target.closest('button').disabled=true;i?.focus({preventScroll:true});applyTheme();saveTheme()})
