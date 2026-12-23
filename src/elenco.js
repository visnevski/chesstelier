// ---------- Elenco de treinadores. Desenhos, nomes e falas originais do Chesstelier, em SVG. O Pibble é o padrão.
// voice: tom e velocidade da síntese do navegador; like: nomes de voz preferidos, quando o aparelho os tem.
const softVoices=/maria|francisca|luciana|fernanda|helena|sabina|elvira|monica|mónica|paulina|dalia|zira|samantha|jenny|aria|susan|karen|female|mujer|mulher/i
const CAST={
pibble:{name:'Pibble',kind:'dog',bark:true,voice:{pitch:.9,rate:1},about:'Pitbull bonachão. Explica sem pressa.|Pitbull bonachón. Explica sin prisa.|A good-natured pit bull. Explains without rush.'},
farofa:{name:'Farofa',kind:'dog',bark:true,voice:{pitch:1.35,rate:1.14},about:'Vira-lata caramelo, animado com tudo.|Perro callejero color caramelo, animado con todo.|A caramel street dog, excited about everything.',
hi:['Cheguei! |¡Llegué! |I’m here! ','Bora, bora! |¡Vamos, vamos! |Let’s go, let’s go! '],good:'Au! Muito bem! |¡Guau! ¡Muy bien! |Woof! Very good! ',miss:'Opa, quase! |¡Uy, casi! |Oops, close! ',
fur:'#e2a45c',light:'#f6d9ac',ear:'#b9763a',collar:'#d8483f'},
mingau:{name:'Mingau',kind:'cat',voice:{pitch:1.15,rate:.9,like:softVoices},about:'Gata cinza, calma e exigente.|Gata gris, tranquila y exigente.|A gray cat, calm and demanding.',
hi:['Hm. Você veio. |Hm. Viniste. |Hm. You came. ','Sem barulho, vamos pensar. |Sin ruido, pensemos. |Quietly now, let’s think. '],good:'Aceitável. Aliás, bom. |Aceptable. De hecho, bueno. |Acceptable. Good, even. ',miss:'Pense de novo. |Piensa otra vez. |Think again. ',
fur:'#8d97a8',light:'#e9edf3',ear:'#f2a7b0',collar:'#7a5bd0'},
iris:{name:'Íris',kind:'person',voice:{pitch:1.05,rate:.95,like:softVoices},about:'Professora paciente, de óculos e cabelo cacheado.|Profesora paciente, con gafas y pelo rizado.|A patient teacher with glasses and curly hair.',
hi:['Olá! Com calma chegamos lá. |¡Hola! Con calma llegamos. |Hello! Steady does it. ','Que bom ver você. |Qué gusto verte. |Lovely to see you. '],good:'Muito bem pensado. |Muy bien pensado. |Well thought out. ',miss:'Vamos olhar juntos. |Mirémoslo juntos. |Let’s look at it together. ',
fur:'#a86f4c',light:'#a86f4c',hair:'#33241f',shirt:'#2f8f83'},
nilo:{name:'Nilo',kind:'person',voice:{pitch:.7,rate:1.06},about:'Jogador de praça, direto ao ponto.|Jugador de plaza, directo al grano.|A park chess player, straight to the point.',
hi:['E aí, pronto? |¿Qué tal, listo? |Hey, ready? ','Senta aí, vamos jogar. |Siéntate, vamos a jugar. |Have a seat, let’s play. '],good:'Isso aí! |¡Eso es! |That’s it! ',miss:'Não, olha a resposta. |No, mira la respuesta. |Nope, watch the reply. ',
fur:'#e7b08a',light:'#e7b08a',hair:'#6a4a2f',shirt:'#3d5f9e'}}
// Fischer: nada é dito em nome dele; onde o site fala, o nome é "Treinador".
CAST.fischer={name:'Fischer',kind:'fischer',voice:{pitch:.9,rate:1},about:'Sério e objetivo. Homenagem não oficial, sem vínculo nem endosso.|Serio y objetivo. Homenaje no oficial, sin vínculo ni respaldo.|Serious and to the point. Unofficial tribute, no affiliation or endorsement.|Серьёзный и краткий. Неофициальное посвящение, без связи и одобрения.'}
// Sem escolha gravada, o treinador é o Fischer; com ele desligado, o Pibble.
const coachId=()=>{let k=CAST[custom.coach]?custom.coach:'fischer';return k!=='fischer'||fischerOn()?k:'pibble'}
const coachNow=()=>CAST[coachId()],coachName=()=>fischerCoach()?t('Treinador|Entrenador|Coach|Тренер'):coachNow().name
// Só a fala de abertura e os elogios mudam com o treinador; a explicação do lance é a mesma.
const tone=k=>{let x=coachNow()[k];return x?t(Array.isArray(x)?x[new Date().getDate()%x.length]:x):''}
function coachArt(id,{n,sad,open,big,eyes,brows,arm,head,m}){
let x=CAST[id],person=x.kind==='person',cat=x.kind==='cat',skin=x.fur,body=person?x.shirt:x.fur
let mouth=(open||big||n===8?'<ellipse cx="60" cy="'+(person?67:68)+'" rx="'+(big?6:person?11:12)+'" ry="'+(n===8?10:8)+'" fill="#382533"/>':'')+(open?'<path fill="#fb8891" stroke="none" d="M52 70Q60 65 68 70Q66 77 60 77Q54 77 52 70Z"/>':n===3||n===2?'<path fill="none" d="M50 66Q60 75 70 66"/>':sad?'<path fill="none" d="M51 71Q60 64 69 71"/>':big?'':'<path fill="none" d="M53 68Q60 72 67 67"/>')
let ears=person?'':cat?'<g class="ear6"><path fill="'+x.fur+'" d="M26 36L23 7Q37 10 46 20Z"/><path fill="'+x.ear+'" stroke="none" d="M30 27L28 14Q36 16 40 21Z"/></g><g><path fill="'+x.fur+'" d="M94 36L97 7Q83 10 74 20Z"/><path fill="'+x.ear+'" stroke="none" d="M90 27L92 14Q84 16 80 21Z"/></g>'
:'<path class="ear6" fill="'+x.ear+'" d="M33 17Q15 13 11 36Q10 56 22 57Q32 50 34 32Z"/><path fill="'+x.ear+'" d="M87 17Q105 13 109 36Q110 56 98 57Q88 50 86 32Z" '+(sad?'transform="rotate(8 95 35)"':'')+'/>'
let face=person?'<path fill="'+skin+'" stroke-width="3" d="M28 38Q26 8 60 8Q94 8 92 38Q93 64 78 76Q60 88 42 76Q27 64 28 38Z"/><path fill="'+skin+'" d="M28 42Q19 38 20 47Q22 56 30 55M92 42Q101 38 100 47Q98 56 90 55"/>'
:cat?'<path fill="'+skin+'" stroke-width="3.2" d="M20 47Q18 14 60 13Q102 14 100 47Q99 79 60 80Q21 79 20 47Z"/><path fill="none" stroke="#5d6676" stroke-width="3.4" d="M60 15V26M50 16L52 25M70 16L68 25"/>'
:'<path fill="'+skin+'" stroke-width="3.2" d="M25 42Q24 9 60 9Q96 9 95 42Q96 62 84 72Q60 88 36 72Q24 62 25 42Z"/><path fill="'+x.light+'" stroke="none" d="M55 11Q60 9 65 11L67 44Q79 48 80 61Q78 78 60 79Q42 78 40 61Q41 48 53 44Z"/>'
let nose=person?'<path fill="none" stroke-width="2.2" d="M60 46Q55 56 61 57"/>':cat?'<path fill="'+x.ear+'" d="M55 54H65L60 60Z"/><path fill="none" stroke-width="1.7" d="M60 60V64M34 57L16 53M34 62L15 64M86 57L104 53M86 62L105 64"/>':'<path fill="#3a2c2a" d="M51 51Q60 45 69 51Q68 60 60 61Q52 60 51 51Z"/><path fill="none" stroke-width="1.8" d="M60 61V66"/>'
let hair=id==='iris'?'<path fill="'+x.hair+'" d="M24 46Q10 44 14 31Q8 18 22 13Q26 -1 41 2Q51 -7 62 -1Q76 -7 84 4Q99 3 99 17Q111 25 104 35Q109 46 96 47Q95 30 84 25Q72 29 62 20Q48 29 36 25Q25 31 24 46Z"/>'
:id==='nilo'?'<path fill="'+x.hair+'" d="M27 41Q24 30 31 24H89Q96 30 93 41L88 33H32Z"/><path fill="'+x.shirt+'" d="M28 25Q28 1 60 1Q92 1 92 25Q60 17 28 25Z"/><path fill="#2c4676" d="M27 25Q60 14 93 25Q110 27 108 32Q85 24 60 24Q40 24 27 30Z"/><path fill="'+x.hair+'" stroke="none" opacity=".32" d="M30 54Q40 60 47 60Q60 55 73 60Q80 60 90 54Q88 78 60 82Q32 78 30 54Z"/>':''
let glasses=id==='iris'?'<g fill="#fff" fill-opacity=".12" stroke="#3b2d5c" stroke-width="2.4"><circle cx="37" cy="42" r="14"/><circle cx="83" cy="42" r="14"/><path fill="none" d="M51 41Q60 36 69 41"/></g>':''
let trunk=person?'<path fill="'+body+'" d="M36 78Q14 86 14 110Q13 120 24 120H96Q107 120 106 110Q106 86 84 78Q60 92 36 78Z"/><path fill="'+skin+'" d="M47 76V84Q60 95 73 84V76Z"/>'
:'<path fill="'+x.fur+'" d="M31 62Q10 82 15 103Q4 116 17 117Q27 124 36 117Q60 126 84 117Q94 124 103 117Q116 116 105 103Q110 82 89 62Z"/><path fill="'+x.light+'" stroke="none" d="M42 82Q60 92 78 82Q84 102 76 115Q60 119 44 115Q36 102 42 82Z"/><path fill="'+x.collar+'" d="M31 71Q58 86 89 71L85 82Q61 94 35 82Z"/><circle cx="60" cy="88" r="5" fill="#ffda65"/>'
let tail=person?'':cat?'<path class="tail6" fill="'+x.fur+'" d="M98 108Q124 108 119 80Q117 64 108 70Q104 76 110 78Q112 98 97 99Z"/>':'<path class="tail6" fill="'+x.fur+'" d="M98 103Q121 98 116 76Q113 62 107 71Q110 88 97 93Z"/>'
return `${head}
<ellipse cx="60" cy="120" rx="47" ry="6" fill="#060608" stroke="none" opacity=".22"/>
<g class="body6">${tail}${trunk}
<g class="face6">${ears}${face}<g fill="#ff8f8f" opacity=".5" stroke="none"><ellipse cx="31" cy="56" rx="6" ry="3"/><ellipse cx="89" cy="56" rx="6" ry="3"/></g>${hair}
<g fill="none"><path d="${brows}"/><g class="eyes6">${eyes}</g></g>${glasses}${mouth}${nose}
${n===8?'<g class="tears6" fill="#65cfff" stroke="#3777a2" stroke-width="1.3"><path d="M35 50Q24 70 33 71Q41 71 35 50M86 50Q98 70 88 71Q79 71 86 50"/></g>':''}</g></g>
<g class="arms6" fill="${person?skin:x.fur}"><path d="${arm}"/><path transform="translate(120 0) scale(-1 1)" d="${arm}"/></g>`}

// ---------- Foto dos jogadores do Chess.com: só exibida, guardada apenas na memória desta página.
const photos=new Map()
function playerFace(c){
let who=String(h[c==='w'?'White':'Black']||'').toLowerCase(),own=me===c&&me1().photo
if(own)return '<img alt="" src="'+own+'">'
if(!WEB_RELEASE||!/chess\.com/i.test((h.Site||'')+(h.Link||''))||!/^[a-z0-9_-]{1,40}$/.test(who))return ''
if(!photos.has(who)){photos.set(who,'')
fetch('/api/avatar/'+who).then(r=>r.ok&&/^image\//.test(r.headers.get('Content-Type')||'')?r.blob():null).then(b=>{if(!b)return;if(photos.size>40){for(let [k,u] of photos)if(u&&k!==who){URL.revokeObjectURL(u);photos.delete(k);break}}photos.set(who,URL.createObjectURL(b));if(!home)paint()}).catch(()=>{})}
let u=photos.get(who);return u?'<img alt="" src="'+u+'">':''}
