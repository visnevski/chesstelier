// ---------- Estilos do Parceiro de clube: a rede diz o que gente daquela faixa jogaria; o estilo redistribui as chances entre esses lances. Lance que perde material não ganha bônus.
const CLB_NEAR=(a,b)=>Math.max(Math.abs(a.charCodeAt(0)-b.charCodeAt(0)),Math.abs(a[1]-b[1]))
const clbMen=c=>{let l=[];for(let r of c.board())for(let x of r)if(x)l.push(x);return l}
function clbPawns(l,me){let f=Array(10).fill(0),bad=0;for(let x of l)if(x.type==='p'&&x.color===me)f[x.square.charCodeAt(0)-96]++;for(let i=1;i<9;i++)if(f[i]){if(f[i]>1)bad+=f[i]-1;if(!f[i-1]&&!f[i+1])bad++}return bad}
// Características de um lance: m é o lance (verbose), c a posição já com ele feito, was o que valia antes.
function clbTraits(c,m,was){
let me=m.color,foe=me==='w'?'b':'w',l=clbMen(c),king=k=>l.find(x=>x.type==='k'&&x.color===k)?.square||'e1',ek=king(foe),mk=king(me),up=r=>me==='w'?+r:9-r
let hits=0;for(let x of l)if(x.color===foe&&x.type!=='k'&&c.attackers(x.square,me).includes(m.to)&&(CLB_VAL[x.type]>CLB_VAL[m.piece]||!c.attackers(x.square,foe).length))hits++
let foeMoves=c.moves().length,heavy=l.filter(x=>!'pk'.includes(x.type)).length
return {check:c.isCheck()?1:0,take:m.captured?1:0,even:m.captured&&CLB_VAL[m.captured]>=CLB_VAL[m.piece]?1:0,queens:m.captured==='q'&&m.piece==='q'?1:0,
toKing:Math.max(-1,Math.min(1,(CLB_NEAR(m.from,ek)-CLB_NEAR(m.to,ek))/2))*(m.piece==='k'?0:1),storm:m.piece==='p'&&up(m.to[1])>=4&&Math.abs(m.to.charCodeAt(0)-ek.charCodeAt(0))<=2?1:0,
hits:Math.min(2,hits),castle:/[kq]/.test(m.flags)?1:0,home:up(m.to[1])<=3?1:0,guard:CLB_NEAR(m.to,mk)<=2&&m.piece!=='k'?1:0,
pawns:clbPawns(l,me)-was.pawns,limit:Math.max(-1,Math.min(1,(was.foe-foeMoves)/6)),small:m.piece==='p'&&up(m.to[1])===3?1:0,
quiet:!m.captured&&!c.isCheck()?1:0,king:m.piece==='k'&&heavy<=6?1:0,runner:m.piece==='p'&&heavy<=6&&up(m.to[1])>=5?1:0,center:/[c-f][3-6]/.test(m.to)&&'nbp'.includes(m.piece)?1:0}}
const CLB_STYLES={
agressivo:{w:{check:1.1,toKing:1.3,storm:1.1,hits:.4,queens:-1.5,home:-.5},go:'defesa'},
tatico:{w:{hits:1.3,check:.9,take:.9,quiet:-.5},go:'prevenir'},
posicional:{w:{quiet:1,center:1.8,pawns:-1.8,castle:1,check:-1,storm:-1,take:-.5},go:'curso'},
defensivo:{w:{home:1,guard:.8,castle:1,even:.6,queens:1,toKing:-1.1,storm:-1},go:'defesa'},
profilatico:{w:{limit:3.2,small:1.5,check:-.8,toKing:-.4},go:'pensar'},
finais:{w:{queens:3,even:2.3,king:2,runner:1.6,castle:-.5},go:'finais'}}
// Lances plausíveis da posição, com o material depois das capturas e as características de cada um.
function clbRows(c,list,x){
let f=c.fen().split(' '),me=c.turn(),pass=30;try{f[1]=me==='w'?'b':'w';f[3]='-';pass=new Chess(f.join(' ')).moves().length}catch{}
let was={pawns:clbPawns(clbMen(c),me),foe:pass},rows=list.filter(y=>y[1]>=Math.min(x.guarda?.012:x.min,list[0][1])).slice(0,10).map(y=>{let m=c.move(uciMove(y[0])),f=clbTraits(c,m,was),v=-clbQuiet(c,x.guarda?3:2,-99,99);c.undo();return {u:y[0],p:y[1],f,v}}),best=Math.max(...rows.map(r=>r.v))
for(let r of rows)r.loss=best-r.v
return x.guarda?rows.filter(r=>r.loss<1):rows}
function clbStyled(rows,x,name,rnd=Math.random()){
let w=CLB_STYLES[name].w,T=Math.max(x.T,.8),e=rows.map(r=>{let s=0;for(let k in w)s+=w[k]*r.f[k];if(r.loss>0)s=Math.min(0,s);return Math.pow(r.p/rows[0].p,1/T)*Math.exp(Math.max(-4,Math.min(4,1.7*s)))}),n=rnd*e.reduce((a,b)=>a+b,0)
for(let i=0;i<rows.length;i++)if((n-=e[i])<=0)return rows[i].u
return rows[0].u}
// Especialista em aberturas: segue a linha dos cursos enquanto a posição for conhecida, também por transposição.
function clbBookMove(c,rnd=Math.random()){
let k=csKey(c.fen()),me=c.turn(),l=new Set();for(let m of COURSE_OPEN){let i=csPath(m[5]).get(k);if(i!=null)l.add(m[5].line.split(' ')[i])}
let a=[...l].filter(s=>{try{let m=c.move(s);c.undo();return m.color===me}catch{return false}});if(!a.length)return null
let m=c.move(a[Math.floor(rnd*a.length)]);c.undo();return m.from+m.to+(m.promotion||'')}
const CLB_STYLE_TEXT=()=>({
'':[t('Natural|Natural|Natural|Обычный'),t('Joga como gente dessa faixa.|Juega como la gente de esa franja.|Plays like people in that range.|Играет как люди этого уровня.')],
agressivo:[t('Agressivo|Agresivo|Aggressive|Атакующий'),t('Leva peças e peões contra o seu rei. Você treina a defesa.|Lleva piezas y peones contra tu rey. Entrenas la defensa.|Sends pieces and pawns at your king. You practice defense.|Ведёт фигуры и пешки на вашего короля. Вы тренируете защиту.')],
tatico:[t('Tático|Táctico|Tactical|Тактический'),t('Cria ameaças a cada lance. Você treina a segurança das peças.|Crea amenazas en cada jugada. Entrenas la seguridad de tus piezas.|Makes threats all the time. You practice piece safety.|Постоянно создаёт угрозы. Вы тренируете безопасность фигур.')],
posicional:[t('Posicional|Posicional|Positional|Позиционный'),t('Ocupa o centro e cuida dos peões. Você treina estratégia.|Ocupa el centro y cuida los peones. Entrenas estrategia.|Takes the center and minds the pawns. You practice strategy.|Занимает центр и бережёт пешки. Вы тренируете стратегию.')],
defensivo:[t('Defensivo|Defensivo|Defensive|Оборонительный'),t('Fica perto do próprio rei e troca. Você treina converter vantagem.|Se queda cerca de su rey y cambia piezas. Entrenas convertir la ventaja.|Stays near its king and trades. You practice converting an edge.|Держится у своего короля и меняется. Вы тренируете реализацию.')],
profilatico:[t('Profilático|Profiláctico|Prophylactic|Профилактический'),t('Tira as suas opções antes de agir. Você treina planejamento.|Te quita opciones antes de actuar. Entrenas la planificación.|Takes away your options before acting. You practice planning.|Сначала отнимает ваши возможности. Вы тренируете планирование.')],
finais:[t('De finais|De finales|Endgame|Эндшпильный'),t('Troca peças cedo e leva o jogo ao final. Você treina técnica.|Cambia piezas pronto y lleva el juego al final. Entrenas la técnica.|Trades early and heads for the endgame. You practice technique.|Рано меняется и идёт в эндшпиль. Вы тренируете технику.')],
aberturas:[t('De aberturas|De aperturas|Opening|Дебютный'),t('Segue as linhas dos cursos enquanto puder. Você treina o repertório.|Sigue las líneas de los cursos mientras pueda. Entrenas el repertorio.|Follows the course lines as long as it can. You practice your repertoire.|Идёт по линиям курсов, пока может. Вы тренируете репертуар.')],
fraquezas:[t('Pelo meu ponto fraco|Según mi punto débil|My weak spot|По моей слабости'),t('Escolhe o estilo que treina a sua habilidade mais baixa no Caderno.|Elige el estilo que entrena tu habilidad más baja del Cuaderno.|Picks the style that trains your lowest skill in the Notebook.|Выбирает стиль под ваш самый слабый навык в Тетради.')],
...(rvHasBook(rvSaved()[0])?{rival:[t('Aberturas de |Aperturas de |Openings of |Дебюты: ')+esc(rvSaved()[0].u),t('Segue as aberturas do último rival que você buscou; depois joga como gente do nível escolhido.|Sigue las aperturas del último rival que buscaste; después juega como gente del nivel elegido.|Follows the openings of the last opponent you looked up; then plays like people at the chosen level.|Повторяет дебюты последнего найденного соперника, затем играет как люди выбранного уровня.')]}:{})})
const clbStyleName=k=>k?CLB_STYLE_TEXT()[k]?.[0]||'':''
const CLB_WEAK={tatica:'tatico',oportunidades:'tatico',ameacas:'tatico',pecas:'tatico',rei:'agressivo',defesa:'agressivo',resistencia:'agressivo',conversao:'defensivo',estrategia:'posicional',avaliacao:'posicional',decisao:'posicional',transicao:'finais',final:'finais',abertura:'aberturas',repertorio:'aberturas'}
// Habilidade mais baixa com dado suficiente. Sem dado, fica o estilo natural e o site diz por quê.
async function clbWeakest(){try{if(!historyRows.length)await historyList();await habLoad();let l=habRows().filter(x=>CLB_WEAK[x.k]&&x.main.r.value!=null).sort((a,b)=>a.main.r.value-b.main.r.value);return l[0]?{style:CLB_WEAK[l[0].k],skill:l[0].name}:null}catch{return null}}
const clbStylePicked=()=>{let k=$('#clbStyle')?.value||'';return clbOf(clbAt).net?CLB_STYLE_TEXT()[k][1]:t('Estilos valem até o nível 1800; acima disso joga o motor.|Los estilos sirven hasta el nivel 1800; por encima juega el motor.|Styles work up to level 1800; above that the engine plays.|Стили работают до уровня 1800; выше играет движок.')}
const clbStyleSync=()=>{let e=$('#clbStyle');if(e){e.disabled=!clbOf(clbAt).net;$('#clbStyleSay').textContent=clbStylePicked()}}
const clbStyleField=()=>{let now=kept('paw.clubeEstilo')||'';return '<p class="row clbRow"><label>'+t('Estilo|Estilo|Style|Стиль')+' <select id="clbStyle">'+Object.entries(CLB_STYLE_TEXT()).map(([k,[n]])=>'<option value="'+k+'"'+(k===now?' selected':'')+'>'+n+'</option>').join('')+'</select></label> <span id="clbStyleSay" class="mut" role="status"></span></p>'}
document.addEventListener('change',e=>{if(e.target.id==='clbStyle')clbStyleSync()})
