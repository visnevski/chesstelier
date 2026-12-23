// ---------- Evolução nos treinos: quatro semanas contra as quatro anteriores, e a nota dos Problemas por dia.
const EVO={days:28,min:5,log:400}
// Uma nota por dia: a última. Só o modo que muda a nota grava.
function pzLog(){let l=pz.log??=[],d=dayKey(),r=Math.round(pz.r);if(l.at(-1)?.[0]===d)l.at(-1)[1]=r;else l.push([d,r]);pz.log=l.slice(-EVO.log)}
const evoNames=()=>({quintal:yardName(),aberturas:openingsTitle(),livro:booksTitle(),casas:squareTitle(),mates:PLACES().mates[1],problemas:pzTitle(),iniciante:begTitle(),prevenir:prTitle(),pensar:thTitle(),finais:endTitle(),fischer:fiTitle(),visao:visTitle(),historicas:histTitle(),defesa:defTitle(),armadilhas:trapTitle(),modos:mdTitle(),cegas:blTitle()})
function evoRows(all,today){
let from=addDays(today,1-EVO.days),old=addDays(today,1-2*EVO.days),by=new Map()
for(let v of all){if(!tryOk(v)||v.day<old||v.day>today)continue;let k=v.src==='ciclo'?'livro':v.src,x=by.get(k)||{k,n:0,ok:0,n0:0,ok0:0};by.set(k,x);if(v.day>=from){x.n++;x.ok+=v.ok}else{x.n0++;x.ok0+=v.ok}}
return [...by.values()].filter(x=>x.n).sort((a,b)=>b.n-a.n)}
function evoLine(){
let l=pz?.log||[];if(l.length<2)return ''
l=l.slice(-60);let y=l.map(x=>x[1]),lo=Math.min(...y)-10,hi=Math.max(...y)+10,X=i=>34+260*i/(l.length-1),Y=v=>74-64*(v-lo)/(hi-lo),day=d=>new Date(d+'T12:00:00').toLocaleDateString(locale(),{day:'2-digit',month:'2-digit'}),title=t('Nota nos Problemas|Nota en Problemas|Puzzle rating|Рейтинг задач')
return '<svg class="trend" viewBox="0 0 300 92" role="img" aria-label="'+title+': '+y[0]+' → '+y.at(-1)+'"><path class="grid" d="M34 74H294M34 10H294"/><text x="30" y="13" text-anchor="end">'+hi+'</text><text x="30" y="77" text-anchor="end">'+lo+'</text><text x="34" y="87">'+day(l[0][0])+'</text><text x="294" y="87" text-anchor="end">'+day(l.at(-1)[0])+'</text><path class="line" d="M'+y.map((v,i)=>X(i)+' '+Y(v)).join('L')+'"/></svg><small class="mut">'+title+t(', um ponto por dia.|, un punto por día.|, one point per day.|, одна точка в день.')+'</small>'}
async function drawEvo(){
let el=$('#evo');if(!el)return
let all=await storage('attempts')||[];await pzLoad();if(!el.isConnected)return
let names=evoNames(),rows=evoRows(all,dayKey()),pct=(a,b)=>Math.round(100*a/b)
html('#evo',(rows.length?'<div class="fiTable">'+rows.map(x=>{let now=x.n>=EVO.min?pct(x.ok,x.n):null,d=now!=null&&x.n0>=EVO.min?now-pct(x.ok0,x.n0):null;return '<div class="fiRow"><b>'+esc(names[x.k]||t('Outros|Otros|Other|Другое'))+'</b><span>'+x.n+'</span><small>'+(now==null?'—':now+'%')+(d==null?'':' · '+(d>0?'+':d<0?'−':'=')+(d?Math.abs(d):''))+'</small><i></i></div>'}).join('')+'</div><p class="mut"><small>'+t('Tentativas e acertos nos últimos 28 dias. O número no fim compara, em pontos, com os 28 dias anteriores; aparece com 5 tentativas ou mais em cada período.|Intentos y aciertos en los últimos 28 días. El número final compara, en puntos, con los 28 días anteriores; aparece con 5 intentos o más en cada periodo.|Attempts and success over the last 28 days. The last number compares, in points, with the previous 28 days; it needs 5 or more attempts in each period.|Попытки и доля верных за 28 дней. Последнее число сравнивает в пунктах с предыдущими 28 днями; нужно не меньше 5 попыток в каждом периоде.')+'</small></p>':'<p class="mut">'+t('Os seus treinos aparecem aqui assim que você resolver o primeiro.|Tus entrenamientos aparecen aquí en cuanto resuelvas el primero.|Your practice shows up here once you finish the first one.|Тренировки появятся здесь после первой решённой.')+'</p>')+evoLate(all)+evoLine())}
// Tempo esgotado não é o mesmo que lance errado: aparece à parte.
function evoLate(all){
let since=addDays(dayKey(),-28),miss=all.filter(x=>!x.ok&&x.day>since),n=miss.filter(x=>x.item.startsWith('tempo:')).length
return n?'<p>'+t('Erros por tempo esgotado em 28 dias: |Fallos por tiempo agotado en 28 días: |Misses on time in 28 days: |Ошибок из-за времени за 28 дней: ')+'<b>'+n+'</b>'+t(' de | de | of | из ')+miss.length+'</p>':''}
