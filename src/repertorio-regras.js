// Contas do repertório. Sem tela, para testar à parte.
export const REP={plies:12,shown:6,recall:3,replies:5,need:4,book:8,moves:25,material:3}
// Árvore de um lado. games: [{sans,res}] do usuário nesse lado, res w|d|l|*. lines: [{moves,box,due}] treinadas.
// Nó: san, n partidas, w d l, box (menor nível treinado que passa por ali; null se nenhum), due, kids.
export function repTree(games,lines,today){
let root={san:'',ply:0,n:0,w:0,d:0,l:0,box:null,due:false,kids:new Map()},kid=(p,san)=>{let x=p.kids.get(san);if(!x)p.kids.set(san,x={san,ply:p.ply+1,n:0,w:0,d:0,l:0,box:null,due:false,kids:new Map()});return x}
let hit=(x,res)=>{x.n++;if(res in {w:1,d:1,l:1})x[res]++}
for(let g of games){let at=root;hit(at,g.res);for(let san of g.sans.slice(0,REP.plies)){at=kid(at,san);hit(at,g.res)}}
for(let l of lines){let at=root;for(let san of l.moves.slice(0,REP.plies)){at=kid(at,san);at.box=at.box===null?l.box:Math.min(at.box,l.box);if(l.due<=today)at.due=true}}
return root}
export const repKids=x=>[...x.kids.values()].sort((a,b)=>b.n-a.n||(b.box??-1)-(a.box??-1))
// Taxa de sucesso: vitória vale 1 e empate meio. Sem partida terminada, null: nada é inventado.
export const repRate=x=>{let n=x.w+x.d+x.l;return n?Math.round(100*(x.w+x.d/2)/n):null}
// Respostas do adversário que já apareceram nas partidas e que nenhuma linha treinada cobre, da mais frequente para a menos.
export function unseen(root,side,min=1){
let out=[],walk=(x,path)=>{for(let k of x.kids.values()){let p=[...path,k.san],his=(k.ply%2===1)!==(side==='w');if(k.n>=min&&his&&k.box===null&&x.box!==null)out.push({path:p,n:k.n});else walk(k,p)}}
walk(root,[]);return out.sort((a,b)=>b.n-a.n)}
export const pieceSum=(fen,c)=>[...fen.split(' ')[0]].reduce((s,ch)=>{let v={p:1,n:3,b:3,r:5,q:9}[ch.toLowerCase()];return v?s+((ch<'a')===(c==='w')?v:-v):s},0)
// Teste final: partes 1 e 2 sem erro acima do permitido, e a partida sem perder material grande.
export const testPassed=x=>x.recall===REP.recall&&x.replies>=REP.need&&x.game===true
