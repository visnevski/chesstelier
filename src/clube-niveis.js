// Níveis do Parceiro de clube. n = estimativa, não rating oficial; a ordem foi medida com partidas (work/maia/escada.cjs).
// Rede (projeto Maia): net = faixa estudada, T = dispersão da escolha (maior = mais distraído), guarda = confere capturas antes de jogar.
// Motor: elo = força limitada do Stockfish; nodes = posições por lance; ms = tempo por lance.
const CLB=[
{n:100,net:1100,T:5,min:.0002,name:'Pingo|Pingo|Pingo|Пинго',about:'Move o que vê primeiro. Ótimo para a primeira vitória.|Mueve lo primero que ve. Ideal para tu primera victoria.|Moves whatever it sees first. Great for a first win.|Ходит первым, что увидит. Отлично для первой победы.'},
{n:200,net:1100,T:3.7,min:.0004,name:'Farelo|Migaja|Crumb|Крошка',about:'Gosta de avançar peões e esquece o resto.|Le gusta avanzar peones y olvida lo demás.|Likes pushing pawns and forgets the rest.|Любит двигать пешки и забывает остальное.'},
{n:300,net:1100,T:2.8,min:.0008,name:'Tropeço|Tropiezo|Stumble|Спотыкашка',about:'Já vê capturas, mas deixa peças soltas.|Ya ve capturas, pero deja piezas sueltas.|Sees captures but leaves pieces loose.|Видит взятия, но оставляет фигуры без защиты.'},
{n:400,net:1100,T:2.3,min:.0015,name:'Garoa|Llovizna|Drizzle|Морось',about:'Começa bem e se distrai no meio.|Empieza bien y se distrae a la mitad.|Starts well and drifts in the middle.|Начинает хорошо, потом отвлекается.'},
{n:500,net:1100,T:1.8,min:.003,name:'Rabisco|Garabato|Scribble|Каракуля',about:'Tem planos, mas nem sempre olha o seu.|Tiene planes, pero no siempre mira el tuyo.|Has plans but does not always check yours.|Есть планы, но ваши замечает не всегда.'},
{n:700,net:1100,T:1.45,min:.006,name:'Bolota|Bellota|Acorn|Жёлудь',about:'Desenvolve as peças e cai em táticas simples.|Desarrolla las piezas y cae en tácticas simples.|Develops pieces and falls for simple tactics.|Развивает фигуры и попадается на простую тактику.'},
{n:900,net:1100,T:1.2,min:.015,name:'Faísca|Chispa|Spark|Искра',about:'Ataca cedo e às vezes cedo demais.|Ataca pronto, a veces demasiado.|Attacks early, sometimes too early.|Атакует рано, иногда слишком рано.'},
{n:1000,net:1100,T:.95,min:.03,name:'Trilha|Sendero|Trail|Тропа',about:'Joga simples e erra quando a posição aperta.|Juega simple y falla cuando la posición aprieta.|Plays simply and slips under pressure.|Играет просто и ошибается под давлением.'},
{n:1200,net:1300,T:.66,min:.06,guarda:1,name:'Moinho|Molino|Windmill|Мельница',about:'Insiste nas trocas e conhece as aberturas comuns.|Insiste en los cambios y conoce las aperturas comunes.|Keeps trading and knows common openings.|Любит размены и знает частые дебюты.'},
{n:1500,net:1500,T:.5,min:.08,guarda:4,name:'Bússola|Brújula|Compass|Компас',about:'Tem plano e pune erros claros.|Tiene plan y castiga errores claros.|Has a plan and punishes clear mistakes.|Играет по плану и наказывает явные ошибки.'},
{n:1700,net:1700,T:.22,min:.12,guarda:6,name:'Âncora|Ancla|Anchor|Якорь',about:'Raramente entrega peça.|Rara vez regala una pieza.|Rarely gives a piece away.|Редко отдаёт фигуру.'},
{n:1800,net:1900,T:.05,min:.05,guarda:3,olha:1,name:'Farol|Faro|Lighthouse|Маяк',about:'Confere cada captura antes de jogar.|Revisa cada captura antes de jugar.|Checks every capture before moving.|Проверяет каждое взятие перед ходом.'},
{n:2000,elo:1800,nodes:60000,name:'Serra|Sierra|Ridge|Хребет',about:'Calcula bem e cobra detalhes.|Calcula bien y cobra los detalles.|Calculates well and makes details count.|Хорошо считает и ценит мелочи.'},
{n:2200,elo:2160,nodes:80000,name:'Relojoeiro|Relojero|Clockmaker|Часовщик',about:'Acumula pequenas vantagens.|Acumula pequeñas ventajas.|Collects small advantages.|Копит малые преимущества.'},
{n:2500,elo:2540,nodes:120000,name:'Tempestade|Tormenta|Storm|Буря',about:'Aproveita quase todo erro.|Aprovecha casi todo error.|Uses almost every mistake.|Использует почти каждую ошибку.'},
{n:2800,elo:2740,nodes:160000,livro:true,name:'Bobby Fischer',about:'Homenagem: abre com lances das partidas reais dele; depois, joga o motor.|Homenaje: abre con jugadas de sus partidas reales; después juega el motor.|A tribute: opens with moves from his real games; then the engine plays.|Дань памяти: начинает ходами из его партий, дальше играет движок.'},
{n:3000,elo:2980,nodes:240000,name:'Obsidiana|Obsidiana|Obsidian|Обсидиан',about:'Força de elite, sem pressa.|Fuerza de élite, sin prisa.|Elite strength, in no hurry.|Элитная сила, без спешки.'},
{n:3200,nodes:30000,name:'Granito|Granito|Granite|Гранит',about:'Motor sem limite, pensando pouco.|Motor sin límite, pensando poco.|Unlimited engine, thinking briefly.|Движок без ограничений, думает мало.'},
{n:3500,nodes:400000,name:'Eclipse|Eclipse|Eclipse|Затмение',about:'Motor sem limite, pensando mais.|Motor sin límite, pensando más.|Unlimited engine, thinking longer.|Движок без ограничений, думает дольше.'},
{n:4000,ms:4000,name:'Horizonte|Horizonte|Horizon|Горизонт',about:'O máximo do Stockfish, alguns segundos por lance.|El máximo de Stockfish, unos segundos por jugada.|Stockfish at its maximum, a few seconds per move.|Максимум Stockfish, несколько секунд на ход.'}]
const CLB_LEVELS=CLB.map(x=>x.n),clbOf=n=>CLB.find(x=>x.n===n)||CLB.reduce((a,b)=>Math.abs(b.n-n)<Math.abs(a.n-n)?b:a)
// Escolha humana com dispersão T: os lances continuam sendo os que gente dessa faixa joga, só que os piores aparecem mais.
function clbTemper(list,{T,min},rnd=Math.random()){
let ok=list.filter(x=>x[1]>=Math.min(min,list[0][1])),w=ok.map(x=>Math.pow(x[1]/list[0][1],1/T)),n=rnd*w.reduce((a,b)=>a+b,0)
for(let i=0;i<ok.length;i++)if((n-=w[i])<=0)return ok[i][0];return ok[0][0]}
// Material de quem joga depois de esgotar as capturas, até d meias-jogadas. full = lances inteiros olhados antes disso.
const CLB_VAL={p:1,n:3,b:3,r:5,q:9,k:0}
function clbQuiet(c,d,alpha,beta,full=0){
let all=c.moves({verbose:true});if(!all.length)return c.isCheck()?-99:0
if(full){let best=-99;for(let m of all.sort((a,b)=>CLB_VAL[b.captured||'k']-CLB_VAL[a.captured||'k'])){c.move(m);let s=-clbQuiet(c,d,-beta,-Math.max(alpha,best),full-1);c.undo();best=Math.max(best,s);if(best>=beta)break}return best}
let me=c.turn(),v=0;for(let r of c.board())for(let x of r)if(x)v+=(x.color===me?1:-1)*CLB_VAL[x.type]
if(!d||v>=beta)return v;alpha=Math.max(alpha,v)
for(let m of all.filter(m=>m.captured||m.promotion).sort((a,b)=>CLB_VAL[b.captured||'p']-CLB_VAL[a.captured||'p'])){c.move(m);let s=-clbQuiet(c,d-1,-beta,-alpha);c.undo();if(s>=beta)return s;alpha=Math.max(alpha,s)}
return alpha}
// Tira da lista os lances que perdem material à vista, entre os mais prováveis.
function clbGuard(c,list,{guarda,olha=0},K){
let top=list.slice(0,olha?4:8).map(x=>{let k=new K(c.fen());k.move({from:x[0].slice(0,2),to:x[0].slice(2,4),promotion:x[0][4]});return [x,-clbQuiet(k,guarda,-99,99,olha)]}),best=Math.max(...top.map(x=>x[1]))
return top.filter(x=>x[1]>best-1).map(x=>x[0])}
