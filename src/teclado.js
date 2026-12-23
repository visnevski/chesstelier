// ---------- Tabuleiro pelo teclado. Tab chega ao tabuleiro, setas andam pelas casas, Enter escolhe e joga, Esc solta.
// O lance passa pelo mesmo caminho do mouse (selectSquare), então regras, promoção e treinos são os mesmos.
// Funções, e não constantes: o primeiro tabuleiro nasce antes deste trecho rodar.
function boardMap(){return boardMap.all||=new WeakMap()}
function boardHelp(){return t('Tabuleiro. Setas andam pelas casas, Enter escolhe a peça e o destino, Esc solta.|Tablero. Las flechas recorren las casillas, Enter elige la pieza y el destino, Esc suelta.|Board. Arrows move across squares, Enter picks the piece and the target, Esc lets go.|Доска. Стрелки ходят по полям, Enter выбирает фигуру и поле, Esc отменяет.')}
function squareSays(api,sq){let p=api.state.pieces.get(sq);if(!p)return sq
let k={pawn:'p',knight:'n',bishop:'b',rook:'r',queen:'q',king:'k'}[p.role],word=lang===3?RU_PIECES[k][0]:lang===2&&k==='k'?'king':pieceWord(k)
return sq+', '+word+' · '+(p.color==='white'?t('brancas|blancas|white|белые'):t('pretas|negras|black|чёрные'))}
function byKeyboard(el,api){
boardMap().set(el,{api,at:null});el.tabIndex=0;el.setAttribute('role','application');el.setAttribute('aria-label',boardHelp())
if(el.dataset.keys)return;el.dataset.keys=1
el.addEventListener('focus',()=>{el.setAttribute('aria-label',boardHelp());if(el.matches(':focus-visible'))keyCursor(el)})
el.addEventListener('blur',()=>{el.querySelector('.keyAt')?.remove()})}
function keyCursor(el,step,say){
let b=boardMap().get(el),box=el.querySelector('cg-container');if(!b||!box)return
let white=b.api.state.orientation==='white'
if(!b.at){let own=[...b.api.state.pieces].find(([,p])=>p.role==='king'&&p.color===b.api.state.turnColor);b.at=own?own[0]:'e4'}
if(step){let f=b.at.charCodeAt(0)-97+(white?step[0]:-step[0]),r=+b.at[1]+(white?step[1]:-step[1]);if(f>=0&&f<8&&r>0&&r<9)b.at='abcdefgh'[f]+r}
let f=b.at.charCodeAt(0)-97,r=8-b.at[1];if(!white){f=7-f;r=7-r}
let c=box.querySelector('.keyAt');if(!c){box.insertAdjacentHTML('beforeend','<i class="keyAt"></i>');c=box.querySelector('.keyAt')}
c.style.left=f*12.5+'%';c.style.top=r*12.5+'%'
let live=$('#keySays');if(!live){document.body.insertAdjacentHTML('beforeend','<div id="keySays" class="soLer" aria-live="assertive"></div>');live=$('#keySays')}
live.textContent=(say?say+' ':'')+squareSays(b.api,b.at)}
addEventListener('keydown',e=>{
let el=e.target,b=el.nodeType===1&&boardMap().get(el);if(!b||e.ctrlKey||e.metaKey||e.altKey)return
let step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key],pick=e.key==='Enter'||e.key===' '
if(!step&&!pick&&!(e.key==='Escape'&&b.api.state.selected))return
e.preventDefault();e.stopImmediatePropagation()
if(step)return keyCursor(el,step)
if(e.key==='Escape'){b.api.selectSquare(null);return keyCursor(el)}
if(e.repeat)return
let before=b.api.state.selected;b.api.selectSquare(b.at);keyCursor(el,null,b.api.state.selected&&b.api.state.selected!==before?t('Escolhida:|Elegida:|Picked:|Выбрано:'):'')},true)
