// Contas de "Todos os lances", sem tela. v = avaliação do lado de quem joga, em centipeões (mate vira ±100000 menos a distância).
export const ALL={equal:2,only:10,poor:10,bad:20,unstable:5,replyOk:5}
export const allMate=100000
export const cpOf=x=>x.mate!=null?(x.mate>0?allMate-x.mate:-allMate-x.mate):x.cp
// Ordena, mede a perda em pontos de chance contra o melhor e marca equivalentes, lance único, fracos e erros.
export function rankAll(list,win){
let l=list.map(x=>({...x,p:win(x.v)})).sort((a,b)=>b.v-a.v||(a.uci<b.uci?-1:1));if(!l.length)return l
let best=l[0].p,only=l.length===1||best-l[1].p>=ALL.only
return l.map((x,i)=>{let loss=Math.max(0,best-x.p),swing=x.v0==null?null:Math.abs(x.p-win(x.v0));return {...x,rank:i+1,loss,swing,unstable:swing!=null&&swing>=ALL.unstable,tag:i===0?only?'unico':'melhor':loss<=ALL.equal&&!only?'igual':loss<ALL.poor?'bom':loss<ALL.bad?'fraco':'erro'}})}
// Quantas respostas mantêm o jogo do adversário perto do melhor que ele tem. Uma só = fácil de errar.
export function replies(list,win){
let l=rankAll(list,win);if(!l.length)return null
let good=l.filter(x=>x.loss<=ALL.replyOk).length;let some=l.slice(0,5),mean=some.reduce((a,x)=>a+x.p,0)/some.length
return {all:l.length,good,mean,best:l[0],hard:l.length>1&&good===1?2:good/l.length<.15?1:0}}
