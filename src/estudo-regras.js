// Plano de estudo: escolha e divisão do tempo, sem tela. Prioridade = peso do nível × necessidade × tempo sem ver × objetivo.
export const ST_MIN=[5,10,15,20,30,45,60,90],ST_LEVELS=['ini','int','ava']
// Pesos de partida por nível: iniciante, intermediário, avançado. São ponto de partida; o desempenho muda a ordem.
export const ST_ACTS={
erros:{skill:'decisao',src:['quintal'],w:[20,25,20],games:true},
tatica:{skill:'tatica',src:['problemas','modos'],w:[35,20,12]},
ameacas:{skill:'ameacas',src:['prevenir'],w:[20,12,10]},
mates:{skill:'final',src:['mates'],w:[14,4,0]},
licoes:{skill:'abertura',src:['iniciante'],w:[20,0,0]},
calculo:{skill:'calculo',src:['pensar'],w:[4,25,30]},
visao:{skill:'visualizacao',src:['visao','casas','cegas'],w:[6,8,8]},
finais:{skill:'final',src:['finais'],w:[12,20,15]},
estrategia:{skill:'decisao',src:['historicas','fischer'],w:[4,18,25]},
defesa:{skill:'defesa',src:['defesa'],w:[0,8,12],games:true},
repertorio:{skill:'repertorio',src:['aberturas','armadilhas'],w:[6,10,10]},
livro:{skill:'',src:['livro','ciclo'],w:[6,10,14],books:true}}
export const ST_GOALS={geral:[],erros:['erros','ameacas'],tatica:['tatica','calculo'],abertura:['repertorio','licoes'],final:['finais','mates'],estrategia:['estrategia','livro']}
export const stLevel=elo=>elo>=1700?2:elo>=1000?1:0
// state: {level,goal,off:[],games,books,skill:{chave:'forte'|'fraca'|'meio'|''},last:{atividade: dias desde a última vez}}
export function stScore(k,s){
let a=ST_ACTS[k];if(a.games&&!s.games||a.books&&!s.books||s.off?.includes(k))return 0
let need={fraca:2,meio:1.2,forte:.55}[s.skill?.[a.skill]]??1.1,d=s.last?.[k],stale=d==null?1.6:Math.min(5,.35+.32*Math.max(0,d))
return a.w[s.level]*need*stale*(ST_GOALS[s.goal]?.includes(k)?2:1)}
export function stSession(min,s,skip=[]){
let n=min<=5?1:min<=10?2:min<=20?3:min<=45?4:5
let all=Object.keys(ST_ACTS).filter(k=>!skip.includes(k)).map(k=>({k,p:stScore(k,s)})).filter(x=>x.p>0).sort((a,b)=>b.p-a.p||(a.k<b.k?-1:1)),pick=all.slice(0,n),goal=ST_GOALS[s.goal]||[],want=all.find(x=>goal.includes(x.k))
// O objetivo escolhido nunca fica fora da sessão.
if(want&&!pick.some(x=>goal.includes(x.k)))pick[pick.length-1]=want
if(!pick.length)return []
// Divide o tempo pela prioridade, com pelo menos 3 minutos em cada, e a soma sempre igual ao tempo pedido.
let low=Math.min(3,Math.floor(min/pick.length)),sum=pick.reduce((a,x)=>a+x.p,0),rest=min-low*pick.length
for(let x of pick){x.exact=rest*x.p/sum;x.min=low+Math.floor(x.exact)}
let left=min-pick.reduce((a,x)=>a+x.min,0)
for(let x of [...pick].sort((a,b)=>b.exact%1-a.exact%1).slice(0,left))x.min++
return pick.map(({k,min,p})=>({k,min,p}))}
// Dias de estudo espalhados na semana, a partir de segunda.
export const stDays=n=>Array.from({length:Math.max(1,Math.min(7,n))},(_,i)=>Math.floor(i*7/Math.max(1,Math.min(7,n))))
// Prévia de vários dias: cada sessão conta como vista, e o que ficou parado volta sozinho.
export function stAhead(min,s,from,to,days){
let last=Object.fromEntries(Object.keys(ST_ACTS).map(k=>[k,s.last?.[k]??4])),out=[]
for(let d=from;d<=to;d++){if(d>from)for(let k in last)if(last[k]!=null)last[k]++
if(!days.includes(d%7))continue
let list=stSession(min,{...s,last});for(let x of list)last[x.k]=0
out.push({d,list})}
return out}
// Parado: duas medidas com amostra e nenhuma mudança que passe do acaso, sem ser ponto forte.
export const stStuck=x=>!!x&&x.diff!=null&&!x.diff.real&&x.r.n>=20&&x.old.n>=20&&x.r.lo<70
