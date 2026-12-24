// ---------- Movimento da interface. Só transform, opacity e recorte; nada espera por animação, e "sem animação" desliga tudo.
const EASE='cubic-bezier(.2,.7,.2,1)'
const mxOff=()=>calm()||racing()||md?.o?.secs||md?.o?.each||md?.o?.race
function mx(el,frames,ms,o={}){if(!el?.animate||mxOff())return
for(let a of el.getAnimations())if(a.id==='mx')a.cancel()
let a=el.animate(frames,{duration:ms,easing:EASE,...o});a.id='mx';return a}
// Cartões e itens entram em sequência curta: no máximo 12, e tudo termina em menos de meio segundo.
function mxEnter(root){if(!root||mxOff())return
let l=[...root.querySelectorAll('.indice button,.begList button,.places button,.card,.stat')].filter(e=>e.offsetParent&&e.getBoundingClientRect().top<innerHeight).slice(0,12)
l.forEach((e,i)=>mx(e,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],220,{delay:i*18,fill:'backwards'}))}
// O sublinhado do menu desliza do lugar antigo para o novo.
let mxWas=null
function mxMenu(){let on=$('#menu [aria-current]'),r=on?.offsetParent?on.getBoundingClientRect():null,was=mxWas;mxWas=r&&{x:r.left,w:r.width,k:on.dataset.go}
if(!r||!was||was.k===on.dataset.go||mxOff())return
$('#menu .menuLine')?.remove();let i=document.createElement('i');i.className='menuLine';i.setAttribute('aria-hidden','true');let m=$('#menu').getBoundingClientRect();i.style.cssText='left:'+(r.left-m.left)+'px;width:'+r.width+'px;top:'+(r.bottom-m.top-3)+'px';$('#menu').append(i)
let a=mx(i,[{transform:'translateX('+(was.x-r.left)+'px) scaleX('+was.w/r.width+')'},{transform:'none'}],240);if(a)a.onfinish=a.oncancel=()=>i.remove();else i.remove()}
// Acerto dá um salto curto; erro, uma tremida. Vale para todo treino, porque todos passam pelo registro.
function mxTry(ok){if(mxOff())return
let b=[...document.querySelectorAll('.asPage .cg-wrap,dialog[open] .cg-wrap,.board')].find(e=>e.offsetParent&&e.clientWidth>200);if(!b||b.classList.contains('rumble'))return
mx(b,ok?[{transform:'scale(1)'},{transform:'scale(1.014)'},{transform:'scale(1)'}]:[0,-5,5,-3,2,0].map(x=>({transform:'translateX('+x+'px)'})),ok?220:280)}
// O gráfico se desenha e a precisão conta uma vez por partida aberta, nunca a cada lance.
let mxGame='',mxBadge=''
function mxReport(){if(home||scanning||!gameKey||mxGame===gameKey||!$('#graph svg'))return
mxGame=gameKey;if(mxOff())return
mx($('#graph svg'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],650)
for(let e of document.querySelectorAll('.stat.accuracy b'))mxCount(e)}
function mxCount(e){let text=e.textContent,m=/(\d+)([.,])(\d)%/.exec(text);if(!m||!e.offsetParent)return
let end=+(m[1]+'.'+m[3]),t0=window.performance.now(),step=now=>{if(!e.isConnected)return;let k=Math.min(1,(now-t0)/600);if(k>=1){e.textContent=text;return}e.textContent=text.replace(m[0],(end*(1-(1-k)**3)).toFixed(1).replace('.',m[2])+'%');requestAnimationFrame(step)}
e.setAttribute('aria-label',text);requestAnimationFrame(step)}
function mxMark(){let e=$('#badge'),k=gameKey+'|'+idx+'|'+branch.length;if(!e?.firstElementChild){mxBadge='';return}if(mxBadge===k)return
mxBadge=k;mx(e.firstElementChild,[{transform:'scale(.4)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.7},{transform:'none',opacity:1}],180)}
