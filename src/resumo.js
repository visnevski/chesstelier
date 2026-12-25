// ---------- Nomes de abertura em PT e ES, montados por regras próprias a partir dos nomes da base CC0
// tipo: gênero, português, espanhol
const openingTypes={Variation:['f','variante','variante'],Variations:['f','variantes','variantes'],Gambit:['m','gambito','gambito'],Defense:['f','defesa','defensa'],Attack:['m','ataque','ataque'],Line:['f','linha','línea'],System:['m','sistema','sistema'],Countergambit:['m','contragambito','contragambito'],Formation:['f','formação','formación'],Counterattack:['m','contra-ataque','contraataque'],Opening:['f','abertura','apertura'],Game:['f','abertura','apertura'],Trap:['f','armadilha','trampa'],Bind:['f','estrutura','estructura'],Sacrifice:['m','sacrifício','sacrificio'],Pawn:['m','peão','peón']}
// termo=português=espanhol; a barra separa masculino e feminino
const openingWords=new Map(`Accepted=aceito/aceita=aceptado/aceptada
Declined=recusado/recusada=declinado/declinada
Deferred=adiado/adiada=diferido/diferida
Reversed=invertido/invertida=invertido/invertida
Accelerated=acelerado/acelerada=acelerado/acelerada
Delayed=adiado/adiada=retrasado/retrasada
Double=duplo/dupla=doble/doble
Closed=fechado/fechada=cerrado/cerrada
Open=aberto/aberta=abierto/abierta
Classical=clássico/clássica=clásico/clásica
Modern=moderno/moderna=moderno/moderna
Orthodox=ortodoxo/ortodoxa=ortodoxo/ortodoxa
Symmetrical=simétrico/simétrica=simétrico/simétrica
Positional=posicional/posicional=posicional/posicional
Normal=normal/normal=normal/normal
Main=principal/principal=principal/principal
Quiet=tranquilo/tranquila=tranquilo/tranquila
Traditional=tradicional/tradicional=tradicional/tradicional
Central=central/central=central/central
Standard=padrão/padrão=estándar/estándar
Old=antigo/antiga=antiguo/antigua
Flexible=flexível/flexível=flexible/flexible
English=inglês/inglesa=inglés/inglesa
French=francês/francesa=francés/francesa
Spanish=espanhol/espanhola=español/española
Scotch=escocês/escocesa=escocés/escocesa
Scandinavian=escandinavo/escandinava=escandinavo/escandinava
Russian=russo/russa=ruso/rusa
Italian=italiano/italiana=italiano/italiana
Sicilian=siciliano/siciliana=siciliano/siciliana
Dutch=holandês/holandesa=holandés/holandesa
Hungarian=húngaro/húngara=húngaro/húngara
Polish=polonês/polonesa=polaco/polaca
Austrian=austríaco/austríaca=austriaco/austriaca
Portuguese=português/portuguesa=portugués/portuguesa
Norwegian=norueguês/norueguesa=noruego/noruega
Swedish=sueco/sueca=sueco/sueca
Danish=dinamarquês/dinamarquesa=danés/danesa
Irish=irlandês/irlandesa=irlandés/irlandesa
Czech=tcheco/tcheca=checo/checa
Vienna=vienense/vienense=vienés/vienesa
Catalan=catalão/catalã=catalán/catalana
Latvian=letão/letã=letón/letona
Yugoslav=iugoslavo/iugoslava=yugoslavo/yugoslava
Australian=australiano/australiana=australiano/australiana
Mexican=mexicano/mexicana=mexicano/mexicana
American=americano/americana=americano/americana
Chinese=chinês/chinesa=chino/china
Slav=eslavo/eslava=eslavo/eslava
Semi-Slav=semieslavo/semieslava=semieslavo/semieslava
Indian=índio/índia=indio/india
Nimzo-Indian=nimzo-índio/nimzo-índia=nimzoindio/nimzoindia
Bogo-Indian=bogo-índio/bogo-índia=bogoindio/bogoindia
Anglo-Indian=anglo-índio/anglo-índia=angloindio/angloindia
Anglo-Slav=anglo-eslavo/anglo-eslava=angloeslavo/angloeslava
Siberian=siberiano/siberiana=siberiano/siberiana
Exchange=das trocas=del cambio
Advance=do avanço=del avance
Center=do centro=del centro
Retreat=da retirada=de la retirada
Endgame=do final=del final
Wing=da ala=del flanco
Kingside=da ala do rei=del flanco de rey
Queenside=da ala da dama=del flanco de dama
Knight=do cavalo=del caballo
Bishop=do bispo=del alfil
Bishop's=do bispo=del alfil
King's=do rei=de rey
Queen's=da dama=de dama
King's Pawn=do peão do rei=de peón de rey
Queen's Pawn=do peão da dama=de peón de dama
King's Knight=do cavalo do rei=del caballo de rey
Queen's Knight=do cavalo da dama=del caballo de dama
King's Indian=índio do rei/índia do rei=indio de rey/india de rey
Queen's Indian=índio da dama/índia da dama=indio de dama/india de dama
King's English=inglês do rei/inglesa do rei=inglés de rey/inglesa de rey
Two Knights=dos dois cavalos=de los dos caballos
Three Knights=dos três cavalos=de los tres caballos
Four Knights=dos quatro cavalos=de los cuatro caballos
Two Pawns=dos dois peões=de los dos peones
Three Pawns=dos três peões=de los tres peones
Four Pawns=dos quatro peões=de los cuatro peones
Poisoned Pawn=do peão envenenado=del peón envenenado
Fried Liver=Fegatello=Fegatello
Dragon=do Dragão=del Dragón
Accelerated Dragon=do Dragão acelerado=del Dragón acelerado
Hyperaccelerated Dragon=do Dragão hiperacelerado=del Dragón hiperacelerado
Pterodactyl=do Pterodáctilo=del Pterodáctilo
Lion=do Leão=del León
Elephant=do Elefante=del Elefante
Rat=do Rato=de la Rata
Hippopotamus=do Hipopótamo=del Hipopótamo
Hedgehog=do Ouriço=del Erizo
Kangaroo=do Canguru=del Canguro
Vulture=do Abutre=del Buitre
Amazon=Amazonas=Amazonas
Stonewall=Stonewall (muro de pedra)=Stonewall (muro de piedra)
Berlin=de Berlim=de Berlín
Leningrad=de Leningrado=de Leningrado
London=Londres=Londres
Moscow=de Moscou=de Moscú
St. Petersburg=de São Petersburgo=de San Petersburgo
St. George=de São Jorge=de San Jorge
Paris=de Paris=de París
Venice=de Veneza=de Venecia
Giuoco Piano=Giuoco Piano=Giuoco Piano
Maróczy=Maróczy=Maróczy`.split('\n').map(line=>{let [key,...forms]=line.split('=');return [key,forms.map(x=>x.split('/'))]}))
const openingFamilies=new Map(openings.map(r=>[r[0],r.slice(1)]).concat([["Petrov's Defense",'Defesa Petrov (Russa)','Defensa Petrov (rusa)'],['Alekhine Defense','Defesa Alekhine','Defensa Alekhine'],['Center Game','Abertura do Centro','Apertura del centro'],['Old Indian Defense','Defesa Índia Antiga','Defensa india antigua'],["King's Indian Attack",'Ataque Índio do Rei','Ataque indio de rey'],['Zukertort Opening','Abertura Zukertort','Apertura Zukertort'],['Saragossa Opening','Abertura Saragoça','Apertura Zaragoza'],['English Orangutan','Orangotango Inglês','Orangután inglés'],['Slav Indian','Eslava-Índia','Eslava-india']].map(r=>[r[0],r.slice(1)])))
const capitals=s=>s.split(' ').map(w=>/^(d[aeo]s?|e)$/.test(w)?w:w.replace(/(^|-)(.)/g,x=>x.toUpperCase())).join(' ')
function translatePart(text,gender='f'){
let l=lang,rest=text,status=[]
if(rest.startsWith('with '))return [t('com |con |with ')+(/[A-Z][a-z]+$/.test(rest)?translatePart(rest.slice(5))[0]:rest.slice(5)),gender]
if(rest.endsWith(' Invitation'))return [t('convite: |invitación: |')+translatePart(rest.slice(0,-11))[0],gender]
rest=rest.replace(/(Gambit|Defense|Attack|System) Variation$/,'$1')
for(let m;m=rest.match(/^(.+) (Accepted|Declined|Deferred|Reversed)$/);){status.unshift(m[2]);rest=m[1]}
if(rest.startsWith('Reversed ')){status.push('Reversed');rest=rest.slice(9)}
let words=rest.split(' '),type=words.length>1||openingTypes[rest]?openingTypes[words.at(-1)]:null
if(type){words.pop();gender=type[0]}
let complements=[],adjectives=[]
for(let i=0;i<words.length;){
let n=Math.min(3,words.length-i),hit=null
for(;n;n--)if(hit=openingWords.get(words.slice(i,i+n).join(' ')))break
if(!hit){let w=words[i++];complements.push(openingTypes[w]?.[l+1]||w);continue}
let forms=hit[l];(hit[0].length>1?adjectives:complements).push(forms[gender==='f'?forms.length-1:0]);i+=n}
for(let s of status)adjectives.push(openingWords.get(s)[l][gender==='f'?1:0])
if(!type&&/^d\S* /.test(complements[0]))complements.unshift(t('variante|variante|'))
let plural=type&&words.length&&/s$/.test(type[l+1])
if(plural)adjectives=adjectives.map(a=>/[aeo]$/.test(a)?a+'s':a.replace(/al$/,'ais'))
return [[type?.[l+1],...complements,...adjectives].filter(Boolean).join(' '),gender]}
function translateOpening(name){
if(lang===2||!name)return name
if(lang===3)return openingRu(name)
let [family,...rest]=name.split(': '),head=openingFamilies.get(family)?.[lang]
if(!head)head=family.split(', ').map((part,i)=>{let x=translatePart(part)[0];return i?x:lang?x[0].toUpperCase()+x.slice(1):capitals(x)}).join(', ')
let gender=masculine(head)?'m':'f'
return [head,...rest.join(', ').split(', ').filter(Boolean).map(x=>translatePart(x,gender)[0])].join(', ')}

// ---------- Dados extras do resumo. Só leem os resultados prontos: nenhuma nota é recalculada aqui.
const estSay=()=>t('estimativa, pode errar por 300 pontos|estimación, puede fallar por 300 puntos|estimate, can be off by 300 points|оценка, ошибка может достигать 300 пунктов')
const ask=(k,label)=>'<button class="ask" data-ask="'+k+'" aria-label="'+label+'" title="'+label+'">?</button>'
const moveLabel=m=>m.before.split(' ')[5]+(m.color==='b'?'...':'.')+formatMove(m)
const jumpTo=s=>s?'<button class="jump" data-moment="'+s.i+'">'+markAt(s.i)+' '+moveLabel(game[s.i].m)+'</button>':'—'
// 6 imprecisão, 7 erro, 8 capivarada, 9 chance perdida. A chance perdida só conta como grave se custou tanto quanto um erro.
const slip=s=>s.k>=6,grave=s=>s.k===7||s.k===8||s.k===9&&s.peLoss>C.inaccuracy
const lastOf=(z,fn)=>z.filter(fn).at(-1)
function decisive(){let s=stats.filter(Boolean).sort((a,b)=>b.peLoss-a.peLoss)[0];return s?.peLoss>=C.good?s:null}
function block(title,body,both=true){return '<section class="extra"><h4>'+title+'</h4>'+(both?'<div class="phase head"><span></span><b>'+name('w')+'</b><b>'+name('b')+'</b></div>':'')+body+'</section>'}
const pairRow=(label,cells)=>'<div class="phase"><span>'+label+'</span>'+cells.map(x=>'<b>'+x+'</b>').join('')+'</div>'
const order=[0,1,2,3,4,5,6,7,9,8]
function distribution(groups){
return block(t('Distribuição dos lances|Distribución de las jugadas|Move breakdown'),groups.map((z,i)=>{
let parts=order.map(k=>({k,n:z.filter(s=>s.k===k).length})).filter(x=>x.n),text=x=>labels()[x.k]+' '+share(x.n,z.length)
return '<div class="spread"><small>'+name(i?'b':'w')+'</small><div class="bar100" role="img" aria-label="'+parts.map(text).join(', ')+'">'+parts.map(x=>'<i style="flex-grow:'+x.n+';background:'+colors[x.k]+'" title="'+text(x)+'">'+(x.n/z.length>=.12?share(x.n,z.length):'')+'</i>').join('')+'</div></div>'}).join(''),false)}
const share=(n,total)=>Math.round(100*n/total)+'%'
function turningPoints(groups){
let top=decisive(),last=lastOf(stats.filter(Boolean),grave),body=''
if(top){let who=colorWord(game[top.i].m.color)
body='<div class="decisive"><span>'+t('Lance decisivo|Jugada decisiva|Decisive move')+'</span>'+jumpTo(top)+'<p>'+t('A maior virada da partida. A chance de vitória de quem jogou (|El mayor cambio de la partida. La probabilidad de victoria de quien jugó (|The biggest swing of the game. Winning chances for the side that moved (')+who+t(') caiu de |) bajó de |) dropped from ')+Math.round(top.before*100)+t('% para |% a |% to ')+Math.round(top.after*100)+'%.</p></div>'}
else body='<p class="mut">'+t('Nenhuma virada grande nesta partida.|Ningún cambio grande en esta partida.|No big swings in this game.')+'</p>'
body+='<div class="phase head"><span></span><b>'+name('w')+'</b><b>'+name('b')+'</b></div>'+pairRow(t('Último deslize|Último desliz|Last slip'),groups.map(z=>jumpTo(lastOf(z,slip))))+pairRow(t('Último erro grave|Último error grave|Last serious mistake'),groups.map(z=>jumpTo(lastOf(z,grave))))
if(last)body+='<p class="mut">'+t('Vence quem comete o penúltimo erro, diz uma ideia atribuída a Tartakower. Aqui, o último erro grave foi das |Gana quien comete el penúltimo error, según una idea atribuida a Tartakower. Aquí, el último error grave fue de las |The winner is whoever makes the second-to-last mistake, an idea credited to Tartakower. Here, the last serious mistake came from ')+colorWord(game[last.i].m.color)+'.</p>'
return block(t('Momentos da partida|Momentos de la partida|Turning points'),body,false)}
const timeRows=[['Menor tempo|Menor tiempo|Shortest think',a=>Math.min(...a)],['Tempo médio|Tiempo medio|Average time',a=>a.reduce((x,y)=>x+y,0)/a.length],['Maior tempo|Mayor tiempo|Longest think',a=>Math.max(...a)]]
function timeCells(fn){return ['w','b'].map(c=>{let times=moves.filter(m=>m.color===c&&m.spent!=null).map(m=>m.spent);return times.length?duration(fn(times)):'—'})}
function timePerMove(){return block(t('Tempo por lance|Tiempo por jugada|Time per move'),timed?timeRows.map(([label,fn])=>pairRow(t(label),timeCells(fn))).join(''):'<p class="mut">'+noClock()+'</p>',timed)}

// De quem foi cada nome: compara o nome da base antes e depois de cada lance.
function openingChoices(){
if(!moves.length||moves[0].before!==new Chess().fen())return null
let seq='',last='',families={},events=[]
for(let [i,m] of moves.slice(0,C.bookPlies).entries()){
seq+=(i?' ':'')+m.san;let n=eco[seq]?.replace(/^[A-E]\d\d · /,'')
if(!prefixes.has(seq))break
if(!n||n===last)continue
let f=family(n);families[f]??=m.color;events.push({n,f,c:m.color});last=n}
if(!events.length)return null
return {final:events.at(-1).f,of:Object.fromEntries(['w','b'].map(c=>[c,{own:events.filter(e=>e.c===c&&families[e.f]===c).at(-1),reply:events.filter(e=>e.c===c&&families[e.f]!==c&&e.n!==e.f).at(-1)}]))}}
const masculine=x=>/^(Gambito|Sistema|Ataque|Contragambito)/.test(x)
const variationOnly=e=>translateOpening(e.n).slice(translateOpening(e.f).length).replace(/^[,:] /,'')
function openingBySide(){
let data=openingChoices();if(!data)return '<p class="mut">'+t('Esta sequência não tem nome na base de aberturas.|Esta secuencia no tiene nombre en la base de aperturas.|This sequence has no name in the opening database.')+'</p>'
return ['w','b'].map(c=>{
let {own,reply}=data.of[c],first=moves.find(m=>m.color===c),text=own?translateOpening(own.n):''
if(reply?.f!==data.final||own?.f===data.final)reply=null
let against=translateOpening(data.final)
if(reply)text+=(text?'. ':'')+t(masculine(against)?'Contra o |Contra el |Against the ':'Contra a |Contra la |Against the ')+against+': '+variationOnly(reply)
else if(!text&&first)text=t(masculine(against)?'em resposta ao |en respuesta al |in reply to the ':'em resposta à |en respuesta a la |in reply to the ')+against
return first?'<p><b>'+colorWord(c)+' ('+name(c)+'):</b> <span class="firstMove">'+moveLabel(first)+'</span> '+esc(text)+'</p>':''}).join('')}
const ecoLetters={A:'aberturas de flanco (1.c4, 1.Cf3) e respostas menos comuns a 1.d4|aperturas de flanco (1.c4, 1.Cf3) y respuestas menos comunes a 1.d4|flank openings (1.c4, 1.Nf3) and less common replies to 1.d4',B:'1.e4 com respostas como a Siciliana e a Caro-Kann|1.e4 con respuestas como la Siciliana y la Caro-Kann|1.e4 met by replies such as the Sicilian and the Caro-Kann',C:'1.e4 e5 e a Defesa Francesa|1.e4 e5 y la Defensa francesa|1.e4 e5 and the French Defense',D:'1.d4 d5 e a Defesa Grünfeld|1.d4 d5 y la Defensa Grünfeld|1.d4 d5 and the Grünfeld Defense',E:'1.d4 Cf6 com 2.c4, as defesas índias|1.d4 Cf6 con 2.c4, las defensas indias|1.d4 Nf6 with 2.c4, the Indian defenses'}
function ecoText(){
let code=opening.match(/^([A-E])\d\d/);if(!code)return ''
return t('|El |')+code[0]+t(' é o código ECO, um catálogo mundial de aberturas. A letra | es el código ECO, un catálogo mundial de aperturas. La letra | is its ECO code, from a worldwide catalog of openings. Letter ')+code[1]+t(' reúne principalmente | reúne sobre todo | mostly covers ')+t(ecoLetters[code[1]])+t('. O número indica a linha.|. El número indica la línea.|. The number identifies the line.')}
function openingCard(){return '<p class="openingName">'+ico('book')+'<span>'+openingName()+'</span></p><div class="bySide">'+openingBySide()+'</div>'+(ecoText()?'<p class="mut">'+ecoText()+'</p>':'')}
function summaryExtras(groups){return distribution(groups)+turningPoints(groups)+timePerMove()+block(t('Aberturas|Aperturas|Openings'),openingCard(),false)}
function showExplanation(k){
let p=s=>'<p>'+t(s)+'</p>'
if(k==='eco')return detail(t('Código da abertura|Código de la apertura|Opening code'),openingCard())
if(k==='cpl')return detail(t('O que é o CPL|Qué es el CPL|What CPL means'),
p('CPL é quanto cada lance perdeu, em média, comparado ao melhor lance do motor. A medida é o centipeão: 100 centipeões valem 1 peão. Quanto menor, melhor.|El CPL es lo que cada jugada perdió, en promedio, frente a la mejor jugada del motor. Se mide en centipeones: 100 centipeones valen 1 peón. Cuanto menor, mejor.|CPL is how much each move lost on average compared with the engine’s best move. It is measured in centipawns: 100 centipawns equal 1 pawn. Lower is better.')+
p('Exemplo: CPL 25 significa que cada lance custou cerca de um quarto de peão. Avaliações acima de 10 peões contam como 10.|Ejemplo: un CPL de 25 significa que cada jugada costó cerca de un cuarto de peón. Las evaluaciones superiores a 10 peones cuentan como 10.|Example: a CPL of 25 means each move cost about a quarter of a pawn. Evaluations beyond 10 pawns count as 10.')+
p('Para dar nome aos lances, o app usa outra conta: a queda na chance de vitória, considerando o rating. Perder 1 peão em posição igual pesa muito mais do que perder 1 peão com a partida já ganha.|Para clasificar las jugadas, la app usa otra cuenta: la caída en la probabilidad de victoria, según el rating. Perder 1 peón en una posición igualada pesa mucho más que perderlo con la partida ya ganada.|To label moves, the app uses a different measure: the drop in winning chances, adjusted for rating. Losing a pawn in an equal position matters far more than losing one in a game that is already won.'))
detail(t('Como ler a precisão|Cómo leer la precisión|How to read accuracy'),
p('Provisório: o número veio de uma análise rápida e ainda pode mudar. A marca some quando a conferência termina.|Provisional: el número viene de un análisis rápido y aún puede cambiar. La marca desaparece cuando termina la verificación.|Provisional: the number comes from a quick pass and can still change. The tag disappears once the final check is done.')+
p('Refinando: o motor está conferindo com mais profundidade os lances duvidosos.|Afinando: el motor está revisando con más profundidad las jugadas dudosas.|Refining: the engine is taking a deeper look at the uncertain moves.')+
p('A precisão estimada usa uma conta nossa, ainda em calibração para chegar perto do Chess.com. Ela pode ficar bem diferente da de lá, mais ainda em partidas com muitos erros.|La precisión estimada usa un cálculo propio, todavía en calibración para acercarse a Chess.com. Puede diferir bastante de la suya, sobre todo en partidas con muchos errores.|Estimated accuracy uses our own formula, which is still being calibrated to land close to Chess.com. It can differ quite a bit from theirs, especially in games with many mistakes.'))}
