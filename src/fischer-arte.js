// ---------- Desenho do treinador Fischer. NÃO COBERTO PELA GPL-3: ver FISCHER.md.
// Not covered by the GPL-3 license of this repository: see FISCHER.md.
// Desenho original a traço, em preto e papel, feito para o Chesstelier. Homenagem não oficial.
const FI='#121212',FP='#f7f5ef'
const fLine=(d,w=1.8,extra='')=>'<path fill="none" stroke-width="'+w+'" d="'+d+'" '+extra+'/>',fInk=d=>'<path fill="'+FI+'" d="'+d+'"/>',fPaper=(d,w=1.8)=>'<path fill="'+FP+'" stroke-width="'+w+'" d="'+d+'"/>'
const fTwin=s=>s+'<g transform="translate(120 0) scale(-1 1)">'+s+'</g>'
// Terno escuro, camisa branca, gravata fina.
const fSuit=()=>fInk('M5 121Q5 101 24 95L47 85H73L96 95Q115 101 115 121Z')
+fPaper('M49 76V86L60 101L71 86V76Z',1.6)+'<path fill="'+FI+'" stroke="none" opacity=".9" d="M51 82Q61 89 70 77L70.500 84Q62 92 51 85Z"/>'
+fPaper('M48 85L60 121L72 85L60 98Z',1.2)+fInk('M57.200 97.500H62.800L64 101L62.400 104L64.200 121H55.800L57.600 104L56 101Z')
+fTwin(fPaper('M48.500 81L60 97.500L53 104L44.500 87Z',1.5)+'<path fill="none" stroke="'+FP+'" stroke-width="1.300" d="M43.500 88L37 100L45.500 102L56 120"/>')
// Rosto alongado, cabelo curto de lado, sobrancelhas marcadas.
function fHead({brow=0,wide=0,down=0,look=0,mouth='flat',closed=false}={}){
let by=-brow*3.2,eye=x=>{let r=wide?3:2.700,cx=x+look*1.700
if(closed)return fLine('M'+(x-6)+' 48Q'+x+' 51 '+(x+6)+' 48',2)
return '<g><path fill="#fff" stroke="none" d="M'+(x-6.500)+' 48.500Q'+x+' '+(wide?40:43.500)+' '+(x+6.500)+' 48.500Q'+x+' '+(wide?55:52.500)+' '+(x-6.500)+' 48.500Z"/><circle class="fIris" cx="'+cx+'" cy="'+(48+down*1.300)+'" r="'+r+'" fill="'+FI+'" stroke="none"/><circle cx="'+(cx+.900)+'" cy="'+(47+down*1.300)+'" r=".8" fill="#fff" stroke="none"/>'
+fLine('M'+(x-7)+' 48.800Q'+x+' '+(wide?39.500:43)+' '+(x+7)+' 48.300',wide?1.900:2.500)+fLine('M'+(x-4.500)+' '+(wide?53.300:52)+'Q'+x+' '+(wide?55.300:53.600)+' '+(x+5)+' '+(wide?52.500:51.400),.9)+'</g>'}
let lips={flat:fLine('M50.500 72.500Q55 71 60 72.300Q65 71 69.500 72.300',2)+fLine('M56 76.500Q60 78 64.500 76.300',1.1),
nod:fLine('M50 71.500Q60 75 70.500 70',2)+fLine('M56 77Q60 78.200 64 76.700',1.1)+fLine('M72 67.500Q73.500 70 72 72',1.1),
open:'<ellipse cx="60" cy="73.500" rx="3.300" ry="2.300" fill="'+FI+'"/>'+fLine('M56 79.500Q60 80.600 64 79.300',1.1),
low:fLine('M51 74.500Q60 70 69.500 74',2)+fLine('M56 78Q60 79 64.500 77.700',1.1)}[mouth]
return fTwin(fPaper('M37.500 45Q31 41 31 49Q32 59 39.500 60',1.700)+fLine('M34.500 47.500Q36.500 50 35.500 54',1))
+fPaper('M37.500 40C37 56 39.500 66 46 75Q53 86 60 86Q67 86 74 75C80.500 66 83 56 82.500 40C82.500 22 74 13 60 13C46 13 37.500 22 37.500 40Z',2.200)
// sombra a traço do lado direito do rosto
+fLine('M80.500 56L76 63M78.500 62.500L73.500 70M75.500 69.500L70 76.500',1.1)+fLine('M43.500 63Q44.500 69 48.500 73.500',1.1)+fLine('M57 82.300Q60 81 63 82.300',1.1)
+'<g class="fBrow">'+fInk('M41 '+(42.500+by)+'Q48 '+(36.500+by)+' 55.500 '+(41.500+by-(brow>0?1.500:0))+'L55 '+(43.800+by-(brow>0?1.500:0))+'Q48 '+(39.700+by)+' 41.500 '+(43.500+by)+'Z')+fInk('M79 '+(42.500+by)+'Q72 '+(36.500+by)+' 64.500 '+(41.500+by-(brow>0?1.500:0))+'L65 '+(43.800+by-(brow>0?1.500:0))+'Q72 '+(39.700+by)+' 78.500 '+(43.500+by)+'Z')+'</g>'
+(brow<0?fLine('M58.300 38V41.500M61.800 38V41.500',1.1):brow>0?fLine('M50 29.500Q60 27 70 29.500',1):'')
+'<g class="fEyes">'+eye(48.500)+eye(71.500)+'</g>'
+fLine('M57.500 47C57 54 55 59 54.300 62.500Q54.500 65.800 58 65.300Q61 67.600 64.500 65.200Q66.300 65 65.500 62',1.700)+lips
+fInk('M36.500 47C32 28 35 13 49 8C62 2.500 79 5 84.500 18C88 27 86.500 37 83.800 47L81.200 46C81 38 80 32 77 27.500C76 23.500 74.500 21 72 19.500C67 28 55 31.500 43.500 28.500C40.500 33 39.500 39 39 46Z')
+'<path fill="none" stroke="'+FP+'" stroke-width="1.200" d="M71 17Q58 23 45 21M67 12.500Q56 17 42.500 17M75 14.500Q80 18 82 26M58 9.500Q50 11 44 14.500"/>'}
// Mãos: papel com contorno, manga escura e punho branco.
const fHandChin=()=>'<g>'+fInk('M118 121L104 95L82 99L88 121Z')+fPaper('M82.500 99.500L103.500 95.500L101 88L82 92Z',1.500)+fPaper('M82.500 93Q74.500 89 74 81L73.500 72Q74 66.500 78.500 67.500Q79 62 84 63.500Q87 60 90.500 64.500Q95.500 63 97 69Q101.500 70.500 101 77Q101.500 84 99.500 89Z',1.900)+fLine('M78.500 67.500L79.500 74M84 63.500L85.500 72M90.500 64.500L91.500 73M75 81Q81 77.500 88 80.500Q86 85.500 79.500 86',1.200)+'</g>'
const fHandLips=()=>'<g>'+fInk('M112 121L93 99L80 107L86 121Z')+fPaper('M94 100L81 108L77 101.500L90 94Z',1.500)+fPaper('M77.500 101.500Q68.500 97 67 89.500L61.500 77Q60.500 72.500 64 72.200Q66.500 72.500 67.500 76L71.500 83.500L68.700 73.500Q68.500 69.700 71.500 69.700Q74 70 75 73.500L78.500 83Q87 85.500 90.500 94Z',1.900)+fLine('M71.500 83.500Q74 86 78.500 83M69 90Q74 92.500 80 89.500M71.500 95Q76 97 81 94',1.200)+'</g>'
const fHandTemple=()=>'<g>'+fInk('M2 121L10 84L25 86L29 121Z')+fPaper('M9.500 85L25 87L26 79L11.500 77Z',1.500)+fPaper('M12 77.500Q14 64 22 55L24 40Q25.500 35.500 29 37.500L30 45L35.500 30Q38.500 27 41 30.500L38 44L45.500 33Q49.500 31.500 50 35.500L42.500 50Q41 60 35.500 66Q30 72 26.500 79Z',1.900)+fLine('M30 45L29 53M38 44L35.500 53M42.500 50Q39.500 52 38.500 56',1.200)+'</g>'
const fHandsFace=()=>fTwin('<g>'+fInk('M8 121L20 90L37 95L34 121Z')+fPaper('M20 91L37 96L38.500 88L24 83Z',1.500)+fPaper('M24.500 83.500Q27 72 34 66L33 46Q34 41 37.800 43L41 58L41.500 36.500Q43.500 32 46.800 36L48.500 57L50.500 38Q53 34.500 55.500 38.500L55 60L58.500 50Q61.500 49 61 53.500L57.500 72Q53 82 38.500 88Z',1.900)+fLine('M41 58L41.500 64M48.500 57L48 65M55 60L53.500 67',1.200)+'</g>')
const fBook=()=>'<g>'+fTwin(fInk('M6 121L18 100L31 106L30 121Z'))+fPaper('M22 88Q42 82 60 91Q78 82 98 88V117Q78 111 60 120Q42 111 22 117Z',2)+fLine('M60 91V120M29 94.500Q41 91.500 53 96M29 100.500Q41 97.500 53 102M29 106.500Q41 103.500 53 108M67 96Q79 91.500 91 94.500M67 102Q79 97.500 91 100.500M67 108Q79 103.500 91 106.500',1.200)+fTwin(fPaper('M19 110Q15 103 19 98Q25 96 29 99Q30 103 24 104Q29 107 26 111Z',1.600))+'</g>'
// Tabuleiro à frente, com as peças que ele estuda.
const fBoard=()=>'<g>'+fPaper('M12 112H108L117 125H3Z',1.800)+[0,1,2,3,4,5].map(i=>i%2?'':fInk('M'+(12+i*16)+' 112H'+(28+i*16)+'L'+(28+i*16+(i-2)*3)+' 125H'+(10+i*17)+'Z')).join('')+fPaper('M24 113Q22 104 27 101Q23 95 29 93Q35 95 31 101Q36 104 34 113Z',1.500)+fInk('M86 113Q84 104 89 101Q85 95 91 93Q97 95 93 101Q98 104 96 113Z')+fPaper('M43 113L45 101H42V96H45V98H48V96H51V98H54V96H57V101H54L56 113Z',1.500)+'</g>'
// Sentado no chão, encostado na parede.
const fFloor=()=>fLine('M4 108H118',1.500)+'<g>'+fInk('M50 104L88 92Q98 90 104 97L112 99Q117 103 112 107L96 108H46Z')+fInk('M44 108L74 76Q80 72 85 78L99 100L108 101Q112 106 106 108.500H92L79 89L66 108Z')+fPaper('M22 108Q18 74 30 60Q41 54 50 62Q56 80 54 104L50 108Z',2)+fInk('M38 60H43L44.500 66L43.500 88H39.500L38 66Z')+fLine('M31 72Q28 88 32 100M49 72L51 92',1.200)+fPaper('M47 66Q60 78 70 80Q76 78 77 82Q76 87 69 86.500Q54 84 45 76Z',1.800)+fPaper('M33 56V64Q39 68 45 63V55Z',1.500)+'</g><g class="fSad" transform="translate(9 17) scale(.5) rotate(9 60 80)">'+fHead({brow:-.300,down:1.200,mouth:'low'})+'</g>'
const FPOSE={surpresa:()=>[fHead({brow:1.500,wide:1,down:.900,mouth:'open'}),fBoard()],aprova:()=>[fHead({brow:.200,mouth:'nod'}),''],neutro:()=>[fHead({}),''],livro:()=>[fHead({brow:0,down:1.600}),fBook()],tedio:()=>[fHead({brow:-.300,look:-1,mouth:'low'}),fHandChin()],tempora:()=>[fHead({brow:-.700,down:1,mouth:'low'}),fHandTemple()],maos:()=>[fHead({brow:-.500,closed:true,mouth:'low'}),fHandsFace()],pensa:()=>[fHead({brow:-.400,look:-.700,mouth:'flat'}),fHandLips()],foco:()=>[fHead({brow:-.700,down:1.700}),fBoard()]}
// Uma expressão por classe de lance; o brilhante surpreende sem festa.
const FMOOD=['surpresa','aprova','aprova','neutro','neutro','livro','tempora','maos','chao','tedio','aprova','chao','pensa','neutro']
function fischerArt(n,id,focus=false){
let k=focus&&n===13?'foco':FMOOD[n]||'neutro',body=k==='chao'?fFloor():(([head,front])=>'<g class="fBody">'+fSuit()+'<g class="fFace">'+head+'</g></g>'+(front&&'<g class="fHand">'+front+'</g>'))(FPOSE[k]())
return '<svg '+id+' class="pup fischer f-'+k+'" viewBox="2 1 116 121" role="img" aria-label="Fischer" stroke="'+FI+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g class="fAll">'+body+'</g></svg>'}
