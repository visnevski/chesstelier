// Lê um lance digitado ou falado (PT, ES, EN, RU) e devolve os lances legais que combinam. Sem tela: testado à parte.
const WORDS=[
{K:'rei',Q:'dama|rainha',R:'torre',B:'bispo',N:'cavalo',P:'peao',S:'roque pequeno|roque curto|pequeno roque|roque menor',L:'roque grande|roque longo|grande roque|roque maior',digits:'um|dois|tres|quatro|cinco|seis|sete|oito',files:{a:'a',b:'be',c:'ce|se',d:'de',e:'e',f:'efe',g:'ge|je',h:'aga|haga'}},
{K:'rey',Q:'dama|reina',R:'torre',B:'alfil',N:'caballo',P:'peon',S:'enroque corto|enroque pequeno',L:'enroque largo|enroque grande',digits:'uno|dos|tres|cuatro|cinco|seis|siete|ocho',files:{a:'a',b:'be|ve',c:'ce|se',d:'de',e:'e',f:'efe',g:'ge|je',h:'hache|ache'}},
{K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight|night',P:'pawn',S:'castles kingside|castle kingside|kingside castle|castles short|short castle|castle short',L:'castles queenside|castle queenside|queenside castle|castles long|long castle|castle long',digits:'one|two|three|four|five|six|seven|eight',files:{a:'ay',b:'bee|be',c:'see|sea',d:'dee',e:'ee',f:'eff|ef',g:'gee',h:'aitch|age'}},
{K:'король|короля|королем',Q:'ферзь|ферзя|ферзем|королева',R:'ладья|ладьи|ладью|ладьей',B:'слон|слона|слоном',N:'конь|коня|конем',P:'пешка|пешки|пешку|пешкой',S:'короткая рокировка|рокировка короткая|рокировка в короткую сторону',L:'длинная рокировка|рокировка длинная|рокировка в длинную сторону',digits:'один|два|три|четыре|пять|шесть|семь|восемь',files:{a:'а|эй',b:'б|бэ|бе',c:'ц|цэ|це|с',d:'д|дэ|де',e:'е|э|и',f:'ф|эф',g:'г|же|гэ',h:'х|аш|ха|эйч'}}]
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ё/g,'е')
const noise=[/\b(para|em|na|no|captura|capture|capturando|toma|tomando|come|por|xeque|cheque|mate|jaque|en|al|takes|captures|to|on|check|checkmate|the|x)\b/g,/(^|\s)(бьет|берет|на|шах|мат)(?=\s|$)/g]
// Chaves aceitas para um lance: peça + origem opcional + destino. Peão: destino, coluna + destino, origem + destino.
function keysOf(m){
let up=m.promotion?m.promotion.toUpperCase():'',P=m.piece==='p'?'':m.piece.toUpperCase(),[f,r]=m.from,out=['',f,r,m.from].map(x=>P+x+m.to+up)
if(!P)out.push('P'+m.to+up,'P'+f+m.to+up);out.push(m.from+m.to+up)
if(up==='Q')out.push(...out.map(x=>x.slice(0,-1)))
if(/^O-O$/.test(m.san.replace(/[+#]/,'')))out.push('S');if(/^O-O-O/.test(m.san))out.push('L')
return out}
// letters: letras da notação da tela, na ordem torre, cavalo, bispo, dama, rei.
export function readMove(text,moves,lang=0,letters=['R','N','B','Q','K']){
let raw=String(text||'').trim();if(!raw)return []
let find=keys=>{for(let k of keys){let hit=moves.filter(m=>keysOf(m).includes(k));if(hit.length)return hit}return []}
let flat=raw.replace(/^\d+\s*\.+\s*/,'').replace(/[\s+#x:×=!?-]/gi,''),castle=raw.replace(/[0oо]/gi,'O').replace(/[\s+#!?]/g,'')
if(/^O-?O-?O$/i.test(castle))return find(['L']);if(/^O-?O$/i.test(castle))return find(['S'])
// 1) notação: letra da tela primeiro, inglesa depois
let std='RNBQK',sq='([a-h]?[1-8]?[a-h][1-8])',take=set=>{let l=[...set].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[^\p{L}]/gu,'')).join('|'),m=flat.match(new RegExp('^('+l+')?'+sq+'('+l+')?$','u'));return m?(m[1]?std[set.indexOf(m[1])]:'')+m[2]+(m[3]?std[set.indexOf(m[3])]:''):null}
let keys=[take(letters),take([...std])].filter(Boolean),hit=find(keys);if(hit.length)return hit
if(/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(flat)){hit=find([flat.slice(0,4).toLowerCase()+flat.slice(4).toUpperCase()]);if(hit.length)return hit}
// 2) por extenso, na língua da tela e depois em inglês
for(let l of [...new Set([lang,2])]){let W=WORDS[l],s=' '+plain(raw).replace(/[.,;!?+#=-]/g,' ').replace(/\s+/g,' ')+' '
for(let [k,v] of [['L',W.L],['S',W.S]])for(let w of v.split('|'))if(s.includes(' '+w+' '))return find([k])
s=s.replace(noise[0],' ').replace(noise[1],' ')
let swap=(list,to)=>{for(let w of list.split('|'))s=s.replaceAll(' '+w+' ',' '+to+' ').replaceAll(' '+w+' ',' '+to+' ')}
for(let k of 'KQRBNP')swap(W[k],k+'#')
W.digits.split('|').forEach((w,i)=>swap(w,i+1));for(let [f,w] of Object.entries(W.files))swap(w,f)
// letras cirílicas coladas ao número: "ф3" vira f3
s=s.replace(/([абцдефгх])(?=[1-8])/g,c=>'abcdefgh'['абцдефгх'.indexOf(c)])
let parts=s.trim().split(' ').join('').replace(/#/g,''),m=parts.match(/^([KQRBNP]?)([a-h]?[1-8]?[a-h][1-8])([QRBN]?)$/)
if(m){hit=find([(m[1]==='P'?'':m[1])+m[2]+m[3]]);if(hit.length)return hit}}
return []}
