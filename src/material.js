// ---------- Peças capturadas e vantagem de material, sempre a partir da posição exibida
function census(fen){let n={w:{p:0,n:0,b:0,r:0,q:0},b:{p:0,n:0,b:0,r:0,q:0}};for(let x of fen.split(' ')[0]){let k=x.toLowerCase();if(k in n.w)n[x===k?'b':'w'][k]++}return n}
function materialOf(fen,startFen){
let now=census(fen),start=census(startFen),lost={},sum={}
for(let c of ['w','b']){
// peça além do conjunto inicial veio de um peão promovido, que não foi capturado
let extra=['n','b','r','q'].reduce((s,k)=>s+Math.max(0,now[c][k]-start[c][k]),0)
lost[c]=Object.fromEntries(['p','n','b','r','q'].map(k=>[k,Math.max(0,start[c][k]-now[c][k]-(k==='p'?extra:0))]))
sum[c]=Object.entries(now[c]).reduce((s,[k,n])=>s+n*C.material[k],0)}
return {lost,lead:sum.w-sum.b}}
function takenBy(c){
let {lost,lead}=materialOf(cur().fen,game[0].fen),mine=lost[other(c)],up=c==='w'?lead:-lead,kinds=Object.entries(mine).filter(([,n])=>n)
// Uma promoção não devolve a peça original. Use as capturas reais da linha exibida.
let path=[...moves.slice(0,idx),...branch.map(p=>p.m)]
if(path.some(m=>m?.promotion)){
for(let k of Object.keys(mine))mine[k]=0
for(let m of path)if(m?.color===c&&m.captured)mine[m.captured]++
kinds=Object.entries(mine).filter(([,n])=>n)}
if(!kinds.length&&up<=0)return '<span class="taken" hidden></span>'
let one=t('peão,cavalo,bispo,torre,dama|peón,caballo,alfil,torre,dama|pawn,knight,bishop,rook,queen').split(','),say=kinds.map(([k,n])=>n+' '+(n>1?many(k):one['pnbrq'.indexOf(k)])).join(', ')
let text=(say?t('Capturou: |Capturó: |Captured: ')+say+'. ':'')+(up>0?t('Vantagem de material: |Ventaja de material: |Material lead: ')+'+'+up+'.':'')
return '<button class="taken" data-tip="'+text.trim()+'" title="'+text.trim()+'" aria-label="'+text.trim()+'">'+kinds.map(([k,n])=>'<span class="cg-wrap mini">'+('<piece class="'+side(other(c))+' '+{p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'}[k]+'"></piece>').repeat(n)+'</span>').join('')+(up>0?'<b>+'+up+'</b> ':'')+'</button>'}
