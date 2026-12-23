// ---------- Marcações do tabuleiro: forma e cor das casas, cor e forma das setas. Vale em todos os tabuleiros, sem mudar o que cada marca quer dizer.
const MARK_GREEN='#15781B',svgPart=(n,a)=>{let e=document.createElementNS('http://www.w3.org/2000/svg',n);for(let k in a)e.setAttribute(k,a[k]);return e}
const customMarks=()=>custom.markShape==='square'||!!custom.markColor||!!custom.arrowColor||custom.knightArrow==='L'
// Cada tabuleiro usa a própria ponta de seta. Com o mesmo id em todos, o navegador pegava a do primeiro, e ela some se ele está escondido.
let headId=0
function ownHeads(svg){
let own=svg.dataset.pontas||=String(++headId)
for(let m of svg.querySelectorAll('marker:not([data-ponta])')){m.dataset.ponta=m.id;m.id+='-'+own}
for(let e of svg.querySelectorAll('[marker-end]')){let id=e.getAttribute('marker-end').slice(5,-1);if(!id.endsWith('-'+own))e.setAttribute('marker-end','url(#'+id+'-'+own+')')}}
function restyleMarks(root){
for(let svg of root.querySelectorAll('svg.cg-shapes')){
ownHeads(svg)
for(let old of svg.querySelectorAll('.mk'))old.remove()
for(let e of svg.querySelectorAll('[data-mk]')){e.style.display='';if(e.dataset.mk)e.setAttribute('stroke',e.dataset.mk);delete e.dataset.mk}
let head=svg.querySelector('[data-ponta="arrowhead-g"] path');if(head)head.setAttribute('fill',custom.arrowColor||MARK_GREEN)
if(!customMarks())continue
for(let e of svg.querySelectorAll('circle')){
let color=e.getAttribute('stroke');if(!color||color==='white')continue
let ink=color===MARK_GREEN&&custom.markColor||color;e.dataset.mk=color;e.setAttribute('stroke',ink)
if(custom.markShape==='square'){e.style.display='none';e.after(svgPart('rect',{class:'mk',x:+e.getAttribute('cx')-.5,y:+e.getAttribute('cy')-.5,width:1,height:1,fill:ink,opacity:.5}))}}
for(let e of svg.querySelectorAll('line')){
let color=e.getAttribute('stroke'),ink=color===MARK_GREEN&&custom.arrowColor||color,[x1,y1,x2,y2]=['x1','y1','x2','y2'].map(k=>+e.getAttribute(k));e.dataset.mk=color;e.setAttribute('stroke',ink)
// A ponta da seta para antes do centro da casa: o destino é o centro mais próximo na mesma direção.
let len=Math.hypot(x2-x1,y2-y1);if(custom.knightArrow!=='L'||!len)continue
for(let [dx,dy] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]){let full=Math.sqrt(5),gap=full-len;if(gap<-.01||gap>.6||Math.abs((x2-x1)/len-dx/full)>.01||Math.abs((y2-y1)/len-dy/full)>.01)continue
let tall=Math.abs(dy)>1,mx=tall?x1:x1+dx,my=tall?y1+dy:y1,ex=tall?x1+dx-Math.sign(dx)*gap:mx,ey=tall?my:y1+dy-Math.sign(dy)*gap
let p=svgPart('path',{class:'mk',fill:'none','stroke-linejoin':'round',d:'M'+x1+' '+y1+'L'+mx+' '+my+'L'+ex+' '+ey});for(let k of ['stroke','stroke-width','stroke-linecap','marker-end','opacity'])if(e.getAttribute(k))p.setAttribute(k,e.getAttribute(k))
e.style.display='none';e.after(p);break}}}}
function watchMarks(el){
let ob=new MutationObserver(l=>{if(!l.some(m=>m.target.closest?.('svg.cg-shapes')||[...m.addedNodes].some(n=>n.nodeName==='svg'||n.querySelector?.('svg.cg-shapes'))))return
ob.disconnect();restyleMarks(el);see()}),see=()=>ob.observe(el,{childList:true,subtree:true});see();restyleMarks(el);return ()=>ob.disconnect()}
const markPanel=()=>'<h4>'+t('Marcações e setas|Marcas y flechas|Marks and arrows|Метки и стрелки')+'</h4><p class="mut">'+t('No computador, clique ou arraste com o botão direito. As cores valem para as marcas verdes; amarelo e vermelho continuam avisando erro.|En el ordenador, haz clic o arrastra con el botón derecho. Los colores valen para las marcas verdes; amarillo y rojo siguen avisando errores.|On a computer, right-click or right-drag. Colors apply to the green marks; yellow and red still signal mistakes.|На компьютере нажмите или тяните правой кнопкой. Цвета меняют зелёные метки; жёлтый и красный по-прежнему указывают на ошибки.')+'</p><div class="markRow"><div id="markPreview" class="pzCg"></div><div>'
+'<label>'+t('Casa marcada|Casilla marcada|Marked square|Отмеченное поле')+'<select data-set="markShape"><option value="circle">'+t('Círculo|Círculo|Circle|Круг')+'</option><option value="square" '+(custom.markShape==='square'?'selected':'')+'>'+t('Casa pintada|Casilla pintada|Filled square|Закрашенное поле')+'</option></select></label>'
+'<label>'+t('Seta do cavalo|Flecha del caballo|Knight arrow|Стрелка коня')+'<select data-set="knightArrow"><option value="reta">'+t('Reta|Recta|Straight|Прямая')+'</option><option value="L" '+(custom.knightArrow==='L'?'selected':'')+'>'+t('Em L|En L|L-shaped|Буквой Г')+'</option></select></label>'
+'<label class="swatch"><input type="color" data-set="markColor" value="'+(custom.markColor||MARK_GREEN)+'"><span>'+t('Cor da casa|Color de la casilla|Square color|Цвет поля')+'</span></label><label class="swatch"><input type="color" data-set="arrowColor" value="'+(custom.arrowColor||MARK_GREEN)+'"><span>'+t('Cor da seta|Color de la flecha|Arrow color|Цвет стрелки')+'</span></label></div></div>'
let markCg=null,markSize=null
function markPreview(){
markCg?.destroy?.();markCg=null;markSize?.disconnect();let el=$('#markPreview');if(!el)return
// Fechado, o painel mede zero: só desenha quando aparece.
if(!el.offsetWidth){markSize=new ResizeObserver(()=>{if(el.offsetWidth)markPreview()});return markSize.observe(el)}
markCg=Chessground(el,{fen:'8/8/8/8/8/2N5/8/8',viewOnly:true,coordinates:false,animation:{enabled:false},drawable:{enabled:false,visible:true}});markCg.setAutoShapes([{orig:'c3',dest:'d5',brush:'green'},{orig:'f4',brush:'green'},{orig:'b7',dest:'g7',brush:'green'}])}
