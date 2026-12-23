// ---------- Desenho do treinador Fischer. NÃO COBERTO PELA GPL-3: ver FISCHER.md.
// Not covered by the GPL-3 license of this repository: see FISCHER.md.
// Desenho original a traço, em preto e papel, feito para o Chesstelier. Homenagem não oficial.
const FI='#121212',FP='#f7f5ef'
const fLine=(d,w=1.8,extra='')=>'<path fill="none" stroke-width="'+w+'" d="'+d+'" '+extra+'/>',fInk=(d,c='')=>'<path'+(c&&' class="'+c+'"')+' fill="'+FI+'" d="'+d+'"/>',fPaper=(d,w=1.8,c='')=>'<path'+(c&&' class="'+c+'"')+' fill="'+FP+'" stroke-width="'+w+'" d="'+d+'"/>'
// Áreas que só existem na versão colorida (sombra da pele, pupila, lábio).
const fTint=(c,d)=>'<path class="fC '+c+'" stroke="none" d="'+d+'"/>'
const fTwin=s=>s+'<g transform="translate(120 0) scale(-1 1)">'+s+'</g>'
// Terno escuro, camisa branca, gravata fina.
const fSuit=()=>fInk('M5 121Q5 101 24 95L47 85H73L96 95Q115 101 115 121Z','fSu')
+fPaper('M49 76V86L60 101L71 86V76Z',1.6,'fSk')+'<path class="fNk" fill="'+FI+'" stroke="none" opacity=".9" d="M51 82Q61 89 70 77L70.500 84Q62 92 51 85Z"/>'
+fPaper('M48 85L60 121L72 85L60 98Z',1.2,'fSh')+fInk('M57.200 97.500H62.800L64 101L62.400 104L64.200 121H55.800L57.600 104L56 101Z','fTi')
+fTwin(fPaper('M48.500 81L60 97.500L53 104L44.500 87Z',1.5,'fSh')+'<path fill="none" stroke="'+FP+'" stroke-width="1.300" d="M43.500 88L37 100L45.500 102L56 120"/>')
// Rosto longo de queixo largo, cabelo castanho com volume e risca de lado, sobrancelha pesada junto do olho, nariz longo.
function fHead({brow=0,wide=0,down=0,look=0,mouth='flat',closed=false,joy=0,sad=0}={}){
let by=-brow*2.8,up=joy*.9,eye=x=>{let cx=x+look*1.700,r=wide?3:2.700,s=x<60?1:-1
if(closed==='forte')return fLine('M'+(x-6*s)+' 45.500L'+(x+5*s)+' 49L'+(x-5.500*s)+' 52',2.200)
if(closed)return fLine('M'+(x-6)+' 48.500Q'+x+' 51.500 '+(x+6)+' 48.500',2)
return '<g><path fill="#fff" stroke="none" d="M'+(x-6.500)+' 49Q'+x+' '+(wide?40.500:44)+' '+(x+6.500)+' 49Q'+x+' '+((wide?55.500:53)-up)+' '+(x-6.500)+' 49Z"/><circle class="fIris" cx="'+cx+'" cy="'+(48.600+down*1.200)+'" r="'+r+'" fill="'+FI+'" stroke="none"/><circle class="fC fPu" cx="'+cx+'" cy="'+(48.600+down*1.200)+'" r="1.400" stroke="none"/><circle cx="'+(cx+.900)+'" cy="'+(47.600+down*1.200)+'" r=".8" fill="#fff" stroke="none"/>'
+fLine('M'+(x-7.200)+' 49.600Q'+x+' '+(wide?40:43.600)+' '+(x+7.200)+' 49.200',wide?1.900:2.400)+(wide?'':fLine('M'+(x-6.300)+' 45.900Q'+x+' 41.700 '+(x+6.500)+' 45.700',.9))+fLine('M'+(x-4.800)+' '+((wide?53.800:52.800)-up*.5)+'Q'+x+' '+((wide?56:54.800)-up)+' '+(x+5)+' '+((wide?53:52.200)-up*.5),.9)+'</g>'}
// Boca cheia: o lábio só aparece na colorida.
let lip={flat:'M50.500 75.500Q55 73.700 60 75Q65 73.700 69.500 75.500Q60 82.500 50.500 75.500Z',nod:'M50 74.600Q55 73.600 60 75Q65 73.600 70.500 73.600Q61 82.500 50 74.600Z',smile:'M48.500 73Q54 74 60 74.500Q66 74 71.500 72.500Q61 85 48.500 73Z',grin:'M49 74Q55 74 60 75Q66 74 71.300 73Q61 84 49 74Z',low:'M51.500 77.500Q60 72 68.800 77Q60 82 51.500 77.500Z'}
let lips={flat:fLine('M50 75.700Q55 74.700 60 75.900Q65 74.700 70 75.500',2)+fLine('M55.500 80Q60 81.700 64.500 79.800',1.100),
nod:fLine('M49.500 74.700Q60 78.500 71 73.300',2)+fLine('M55.500 80.300Q60 81.700 64.500 80',1.100)+fLine('M72.300 71.200Q73.900 73.300 72.700 75.300',1.100),
smile:fLine('M48 72.800Q59 81 72 72.200',2.100)+fLine('M55.500 81.500Q60 82.900 64.500 81.200',1.100)+fLine('M73.300 69.900Q75.200 72.300 73.500 74.700M46.700 70.400Q44.900 72.700 46.600 75',1.200),
grin:fLine('M49 74Q60 80.300 71.300 73',2)+fLine('M55.500 81Q60 82.400 64.500 80.700',1.100)+fLine('M72.700 70.800Q74.400 73 73 75.200',1.200),
teeth:'<path fill="#fff" stroke-width="2" d="M48.500 72.500Q60 75.500 71.500 72Q69 81.500 60 81.700Q51 81.500 48.500 72.500Z"/>'+fLine('M54 74.200V79.400M60 74.700V81M66 74V79.200',.7)+fLine('M73.300 69.600Q75.200 72 73.500 74.400M46.700 70.100Q44.900 72.400 46.600 74.700M56 84.200Q60 85.400 64 84',1.200),
grit:'<path fill="#fff" stroke-width="2" d="M49.500 79Q51 72.500 60 72.600Q69 72.500 70.500 79Q60 76.800 49.500 79Z"/>'+fLine('M54.500 73.600V77.700M60 72.700V77.100M65.500 73.600V77.700',.8),
open:'<ellipse cx="60" cy="76" rx="3.400" ry="2.500" class="fMo" fill="'+FI+'"/>'+fLine('M56 81.500Q60 82.800 64 81.300',1.100),
low:fLine('M50.800 78Q60 73.200 69.800 77.500',2)+fLine('M55.800 81.500Q60 82.700 64.500 81.200',1.100)}[mouth]
let b=(d,e)=>fInk(d,'fBr'),lift=sad?3.600:brow>0?1.200:0
return '<g class="fHead" transform="translate(0 -1.500)">'+fTwin(fPaper('M38 44.500Q29.800 40.500 30.200 49.800Q31.400 61.500 40 62.300',1.700,'fSk')+fLine('M33.800 47.500Q36.300 50.500 35 55.500',1))
+fPaper('M38 40C37.400 52 38.600 62 41.500 70Q44.800 79.500 51 85.700Q55.500 89.800 60 89.800Q64.500 89.800 69 85.700Q75.200 79.500 78.500 70C81.400 62 82.600 52 82 40C82 22 74 13 60 13C46 13 38 22 38 40Z',2.200,'fSk')
+fTint('fS2','M81 40C81.500 52 80.300 61.500 77.500 69.500Q74.300 78.700 68.300 84.700Q64.500 88.700 60 88.700Q55 88.700 50.500 83.500Q62 86 68.500 77Q75.500 66 75.500 40Z')+fTint('fS2','M53.500 64.500Q53 67.800 57 67.200Q60.600 69.700 64.600 67.100Q68.200 67.400 66.900 63.600L63 49Q62.500 61 59 64Z')+(lip[mouth]?fTint('fLp',lip[mouth]):'')
+fLine('M43.300 65Q44.200 71.500 48.300 76.500M77 65Q76 71 72.800 75.500',1)+fLine('M57 86.300Q60 85 63 86.300',1)
+'<g class="fBrow">'+b('M40.300 '+(44.300+by)+'Q46 '+(38.800+by)+' 55.800 '+(40.600+by-lift)+'L56 '+(44.300+by-lift)+'Q47.500 '+(42.300+by)+' 41 '+(46+by)+'Z')+b('M79.700 '+(44.300+by)+'Q74 '+(38.800+by)+' 64.200 '+(40.600+by-lift)+'L64 '+(44.300+by-lift)+'Q72.500 '+(42.300+by)+' 79 '+(46+by)+'Z')+'</g>'
+(brow<-.2?fLine('M58.500 38.500V42.500M61.700 38.500V42.500',1.100):brow>.8?fLine('M51 34.500Q60 32.500 69 34.500',1):'')
+'<g class="fEyes">'+eye(48.500)+eye(71.500)+'</g>'
+fLine('M57.200 46.500C57 54.500 55.200 59.800 53.200 63.800Q52.600 68.200 57 67.400Q60.600 69.900 64.600 67.300Q68.600 67.700 67 63.300',1.700)+fLine('M63.300 50Q63.800 56 65 59',.9)+lips
+fInk('M37 48.500C32 31 32 13 46.500 6C61 -.500 81 2 86.500 15.500C90 26 87 38.500 83.600 48.500L80.900 47.300C81.200 39 80 32.500 77.600 27.500L73.500 21C70.500 27.500 62 31.800 53 32.700C48.500 33.100 45 32 43.800 30.700C41 35 39.700 40.500 39.300 47.500Z','fHa')
+'<path class="fHl" fill="none" stroke="'+FP+'" stroke-width="1.200" d="M73.500 21Q72.800 13.500 66 7.500M70 20.500Q60 27.500 45.500 27M68.500 15.800Q57 22.500 41 21.500M64.500 11Q54 16 43 15.500M77 19.500Q82.300 23 84 33M76 13.500Q81.500 15.500 85 22.500"/></g>'}
// Mãos: cada dedo é um traço grosso com contorno; a palma cobre as bases. Manga e punho seguem a direção do braço.
const fStroke=(d,w,c,col)=>'<path'+(c&&' class="'+c+'"')+' fill="none" stroke="'+col+'" stroke-width="'+w+'" d="'+d+'"/>'
const fDigit=(d,w=5.6)=>fStroke(d,w+3.4,'',FI)+fStroke(d,w,'fSs',FP)
const fPalm=(d,digits,over='')=>'<path stroke-width="3.4" fill="'+FI+'" d="'+d+'"/>'+digits.map(x=>fDigit(...[x].flat())).join('')+'<path class="fSk" fill="'+FP+'" stroke="none" d="'+d+'"/>'+over
// Braço que sobe da borda de baixo (floor) até o punho; o braço deitado (floor 0) tem ponta redonda.
function fArm(x1,y1,x2,y2,w=17,floor=121){
let l=Math.hypot(x2-x1,y2-y1),a=(x2-x1)/l,b=(y2-y1)/l,h=(w-1)/2,q=(n,s)=>(x2+a*n-b*h*s).toFixed(1)+' '+(y2+b*n+a*h*s).toFixed(1),foot=s=>{let x=x2-b*(h+.5)*s,y=y2+a*(h+.5)*s;return (x+a/b*(floor-y)).toFixed(1)+' '+floor},line='M'+x1+' '+y1+'L'+x2+' '+y2
return (floor?'<path class="fSu fAo" fill="'+FI+'" stroke="'+FP+'" stroke-width="1.700" d="M'+q(0,1)+'L'+foot(1)+'L'+foot(-1)+'L'+q(0,-1)+'Z"/>':fStroke(line,w+3,'fAo',FP)+fStroke(line,w,'fSl',FI))+fPaper('M'+q(-3,1)+'L'+q(5,1)+'L'+q(5,-1)+'L'+q(-3,-1)+'Z',1.700,'fSh')}
// Chance perdida: bochecha apoiada no punho fechado.
const fHandChin=()=>'<g transform="translate(-6 -3)">'+fArm(112,130,93,97,17,124)+fPalm('M76 73Q75 88 83 92L97 90Q101 84 99.500 72Z',['M79 70.500L79.500 77.500','M85 68.500L85.500 77.500','M91 68.500L91.500 77.500','M96.500 71L97 77.500'],fDigit('M96 86.500Q90 84.500 83.500 85.500',5.400)+'<circle class="fSk" fill="'+FP+'" stroke="none" cx="96.500" cy="87.500" r="3.200"/>')+'</g>'
// Pensando: indicador nos lábios, os outros dedos dobrados.
const fHandLips=()=>'<g>'+fArm(110,127,93,107)+fPalm('M75 88Q84 83 91 91L94.500 101L85.500 107.500Q76 104 74 97Z',['M79 90.500L66.500 77.500',['M84 90L73 88.500',5.400],['M85 95.500L74 95',5.400],['M87 100.500L77.500 101.200',5.200]])+'</g>'
// Imprecisão: a mão aberta segura a testa.
const fHandTemple=()=>'<g>'+fArm(12,128,18,85)+fPalm('M14 78Q12 64 21 57Q30 54 35 60Q36 70 28 79Z',['M21 61L26 38',['M26 60L34.500 33.500',5.800],['M30 60.500L42.500 34.500',5.800],['M33 63L48.500 40.500',5.400]],fDigit('M29 72.500Q36 70 41.500 63.500',5.800)+'<circle class="fSk" fill="'+FP+'" stroke="none" cx="27.500" cy="72.500" r="3.700"/>')+'</g>'
// Capivarada: as duas mãos cobrem os olhos; a boca triste aparece.
const fHandsFace=()=>fTwin('<g>'+fArm(17,127,29,90,16)+fPalm('M26.500 84Q24 70 32 62Q41 58 48 64Q49.500 73 41 86Z',[['M31.500 66L33.500 45',5.400],['M36.500 65L40 40',5.600],['M41.500 65L47 40.500',5.600],['M45.500 67L53.700 45.500',5.400]],fDigit('M42 77Q48.500 74 51 66.500',5.400)+'<circle class="fSk" fill="'+FP+'" stroke="none" cx="40.500" cy="77" r="3.500"/>')+'</g>')
// Polegar por cima da folha, dedos por trás.
const fGrip=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+' 1)">'+fArm(-10,30,-7,14,15,121-y)+fPalm('M-14 12Q-16 0 -8 -5Q-1 -6 2 0L1 10Q-5 15 -14 12Z',[],fDigit('M-6 3Q1 -2 8 -1.500',5.800)+'<circle class="fSk" fill="'+FP+'" stroke="none" cx="-6.500" cy="4" r="3.600"/>')+'</g>'
const fBook=()=>'<g>'+fPaper('M22 88Q42 82 60 91Q78 82 98 88V117Q78 111 60 120Q42 111 22 117Z',2,'fPg')+fLine('M60 91V120M31 94.500Q42 91.500 53 96M33 100.500Q43 97.500 53 102M33 106.500Q43 103.500 53 108M67 96Q78 91.500 89 94.500M67 102Q77 97.500 87 100.500M67 108Q77 103.500 87 106.500',1.200)+fGrip(24,102)+fGrip(96,102,-1)+'</g>'
// Tabuleiro à frente, com as peças que ele estuda.
const fBoard=()=>'<g>'+fPaper('M12 112H108L117 125H3Z',1.800,'fWl')+[0,1,2,3,4,5].map(i=>i%2?'':fInk('M'+(12+i*16)+' 112H'+(28+i*16)+'L'+(28+i*16+(i-2)*3)+' 125H'+(10+i*17)+'Z','fWd')).join('')+fPaper('M24 113Q22 104 27 101Q23 95 29 93Q35 95 31 101Q36 104 34 113Z',1.500)+fInk('M86 113Q84 104 89 101Q85 95 91 93Q97 95 93 101Q98 104 96 113Z')+fPaper('M43 113L45 101H42V96H45V98H48V96H51V98H54V96H57V101H54L56 113Z',1.500)+'</g>'
// Sentado no chão, encostado na parede.
const fFloor=()=>fLine('M3 117H119',1.5)+'<g>'+fInk('M44 113L86 99Q97 97 104 104L113 106Q119 111 113 115L95 116H40Z','fSu')+fInk('M36 117L72 78Q79 73 85 80L101 107L111 108Q116 113 109 116H93L78 92L62 117Z','fSu')
+fInk('M10 117Q5 82 18 66Q32 57 46 66Q55 85 53 111L48 117Z','fSu')+fPaper('M27 55V66Q33 72 41 66V55Z',1.500,'fSk')+fPaper('M24 62L32 86L43 63L33 71Z',1.300,'fSh')+fInk('M31 71H35L36 76L34.500 95H31.500L30 76Z','fTi')+'<path fill="none" stroke="'+FP+'" stroke-width="1.200" d="M17 76Q14 95 18 109M47 78L49 100"/>'
+fInk('M42 70Q58 84 70 86L70 93Q52 92 38 82Z','fSu')+fPaper('M69 85.500Q78 82 82 86Q84 91 78 93.500Q73 94 69 92.500Z',1.600,'fSk')+'</g><g class="fSad" transform="translate(-5 5) scale(.66) rotate(8 60 80)">'+fHead({brow:-.300,down:1.200,mouth:'low'})+'</g>'
// Vitória: braços cruzados, a mão pousada no outro braço.
const fCrossed=()=>'<g>'+fArm(104,112,46,107,15,0)+fArm(15,111.500,70,102,16,0)+'<g transform="translate(0 -2)">'+fPalm('M75 95.500Q83 91 89 95L90 105.500Q83 111 76.500 110Z',[['M86 97.500L97 95.500',5],['M87 102.300L99.500 100.800',5],['M86.500 107L98 106.200',4.800]],fDigit('M80 98Q84 92.500 90 90.500',5)+'<circle class="fSk" fill="'+FP+'" stroke="none" cx="80" cy="99" r="3.200"/>')+'</g></g>'
// Excelente: polegar para cima.
const fThumb=()=>'<g>'+fArm(116,128,105,103)+fPalm('M88 78Q88 74 94 73L105 74Q110.500 80 109 97L95 100Q88 99 88 94Z',[['M102 76Q99.500 67 101.500 58.500',7]],[78.500,84.300,90.100,95.700].map((y,i)=>fDigit('M'+(100.500-i*.3)+' '+y+'H'+(90.500+i*.6),4.600)).join('')+'<path class="fSk" fill="'+FP+'" stroke="none" d="M100 75.500H107Q108.500 84 107.300 96L99 97.500Z"/>')+'</g>'
// Melhor: a planilha da partida nas mãos.
const fScore=()=>'<g>'+fPaper('M33 93L86 90L90 122H31Z',1.900,'fPg')+fLine('M41 98.500L79 96.300M41 104L80 102M41 109.500L80.500 107.700M41 115L81 113.400M59.500 97.500L60.500 119',1)+fGrip(33,106)+fGrip(88,105,-1)+'</g>'
// A alegria cresce com a classe: bom, ótimo, melhor, excelente; o brilhante surpreende.
const FPOSE={surpresa:()=>[fHead({brow:1.500,wide:1,down:.900,mouth:'open'}),fBoard()],excelente:()=>[fHead({brow:.700,joy:2,mouth:'teeth'}),fThumb()],melhor:()=>[fHead({brow:.500,joy:1.600,down:.300,mouth:'smile'}),fScore()],otimo:()=>[fHead({brow:.300,joy:1.200,mouth:'smile'}),''],aprova:()=>[fHead({brow:.200,mouth:'nod'}),''],neutro:()=>[fHead({}),''],livro:()=>[fHead({down:1.500}),fBook()],tedio:()=>[fHead({brow:-.300,look:-1,mouth:'low'}),fHandChin()],tempora:()=>[fHead({brow:-.700,down:1,mouth:'low'}),fHandTemple()],maos:()=>[fHead({brow:.600,sad:1,closed:true,mouth:'low'}),fHandsFace()],careta:()=>['<g transform="rotate(6 60 88)">'+fHead({brow:-1.100,closed:'forte',mouth:'grit'})+'</g>',''],vitoria:()=>[fHead({brow:.300,joy:1.300,down:.600,look:-.500,mouth:'teeth'}),fCrossed()],pensa:()=>[fHead({brow:-.400,look:-.700,mouth:'flat'}),fHandLips()],foco:()=>[fHead({brow:-.700,down:1.700}),fBoard()]}
// Uma expressão por classe de lance; o brilhante surpreende sem festa.
const FMOOD=['surpresa','excelente','melhor','otimo','aprova','livro','tempora','careta','maos','tedio','vitoria','chao','pensa','neutro']
function fischerArt(n,id,focus=false){
let k=focus&&n===13?'foco':FMOOD[n]||'neutro',body=k==='chao'?fFloor():(([head,front])=>'<g class="fBody">'+fSuit()+'<g class="fFace">'+head+'</g></g>'+(front&&'<g class="fHand">'+front+'</g>'))(FPOSE[k]())
return '<svg '+id+' class="pup fischer f-'+k+'" viewBox="2 1 116 121" role="img" aria-label="Fischer" stroke="'+FI+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g class="fAll">'+body+'</g></svg>'}
