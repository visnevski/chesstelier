// ---------- PGN completo: capítulos, variantes, comentários, setas. Serve para estudos do Lichess, cursos e partidas próprias.
// O formato de nó é o mesmo do leitor de livros: {san,uci,pai,ply,fen,com?,antes?,nag?,setas?,casas?}
import {Chess} from 'chess.js'
import {START} from './notacao.js'

// Separa o arquivo em capítulos sem ler os lances. Rápido mesmo com milhares.
export function capitulos(pgn){
let s=String(pgn).replace(/^\ufeff/,'').replace(/\r\n?/g,'\n').replace(/^%.*$/gm,''),out=[],cab=null,corpo=[],chave=0
let fecha=()=>{let txt=corpo.join('\n').trim();if(cab||txt)out.push({cab:cab||{},txt});cab=null;corpo=[];chave=0}
for(let l of s.split('\n')){
let m=!chave&&l.match(/^\s*\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]\s*$/)
if(m){if(corpo.some(x=>x.trim()))fecha();(cab??={})[m[1]]=m[2].replace(/\\(["\\])/g,'$1').slice(0,300);continue}
corpo.push(l)
// Uma linha que parece cabeçalho dentro de um comentário continua sendo comentário.
for(let c of l)if(c==='{')chave=1;else if(c==='}')chave=0}
fecha()
return out.filter(c=>c.txt||c.cab.FEN)}

const vale=s=>s&&!/^\?+$/.test(s)&&s!=='-'
export function nomeDe(cab,n){
if(vale(cab.ChapterName))return cab.ChapterName
if(vale(cab.White)&&vale(cab.Black)){let ano=/^\d{4}/.exec(cab.Date||'');return cab.White+' – '+cab.Black+(ano?' ('+ano[0]+')':'')}
let e=cab.Event;if(vale(e)){let k=e.indexOf(': ');return vale(cab.StudyName)&&e.startsWith(cab.StudyName+': ')?e.slice(cab.StudyName.length+2):k>0&&/lichess/i.test((cab.Site||'')+(cab.Annotator||''))?e.slice(k+2):e}
return vale(cab.White)?cab.White:vale(cab.Black)?cab.Black:''+n}

const limpaCom=s=>s.replace(/\[%[^\]]*\]/g,' ').replace(/\s+/g,' ').trim()
const COR={G:'green',R:'red',B:'blue',Y:'yellow'}
function desenho(s){let setas=[],casas=[];for(let m of s.matchAll(/\[%c(a|s)l\s+([^\]]*)\]/g))for(let x of m[2].split(',')){let r=/^\s*([GRBY])([a-h][1-8])([a-h][1-8])?\s*$/.exec(x);if(!r)continue;if(r[3])setas.push([r[2],r[3],COR[r[1]]]);else casas.push([r[2],COR[r[1]]])}return {setas,casas}}
const SIMB={'!':1,'?':2,'!!':3,'??':4,'!?':5,'?!':6}

// Lê um capítulo. Um lance ilegal encerra só aquela linha e é contado.
export function lerCapitulo({cab={},txt=''}){
let fen=cab.FEN||START,nos=[],erros=[],intro='',abre={},c
if(cab.Variant&&!/^(standard|from position|chess)$/i.test(cab.Variant))return {fen:START,nos,erros:[{variante:cab.Variant.slice(0,40)}],intro}
try{c=new Chess(fen)}catch{return {fen:START,nos,erros:[{fen:String(fen).slice(0,90)}],intro}}
fen=c.fen()
let cur=-1,pilha=[],morta=0,antes='',i=0,recem=false,set=f=>{if(c.fen()!==f)c.load(f)}
let comentario=s=>{let d=desenho(s),x=limpaCom(s)
if(!recem&&(nos.length||pilha.length)&&x){antes=(antes?antes+' ':'')+x;return}
let alvo=recem?nos[cur]:null
if(d.setas.length)(alvo||abre).setas=d.setas;if(d.casas.length)(alvo||abre).casas=d.casas
if(!x)return;if(alvo)alvo.com=((alvo.com||'')+' '+x).trim();else intro=(intro+' '+x).trim()}
let re=/\{([^}]*)(?:\}|$)|;([^\n]*)|(\()|(\))|\$(\d+)|(1-0|0-1|1\/2-1\/2|\*)|\d+\s*\.(?:\s*\.+)?|([!?]{1,2})|([a-hKQRBNO0P-][^\s{}();$]*)/g,m
while(m=re.exec(txt)){
if(m[1]!==undefined||m[2]!==undefined){if(!morta)comentario(m[1]??m[2]);continue}
if(m[3]){if(morta){morta++;continue}pilha.push({cur,recem});cur=cur<0?-1:nos[cur].pai;recem=false;antes='';continue}
if(m[4]){if(morta>1){morta--;continue}morta=0;let p=pilha.pop();if(p){cur=p.cur;recem=false;antes=''}continue}
if(m[5]){if(!morta&&recem){let g=+m[5];if(g)(nos[cur].nag??=[]).push(g)}continue}
if(m[6])continue
if(m[7]){if(!morta&&recem&&SIMB[m[7]])(nos[cur].nag??=[]).push(SIMB[m[7]]);continue}
if(!m[8]||morta)continue
let lance=m[8],sin=/[!?]+$/.exec(lance)?.[0];lance=lance.replace(/[!?]+$/,'').replace(/^0-0-0/,'O-O-O').replace(/^0-0/,'O-O')
let base=cur<0?fen:nos[cur].fen,mv=null;set(base)
try{mv=c.move(lance)}catch{}
if(!mv){erros.push({lance:lance.slice(0,12),ply:cur<0?0:nos[cur].ply});morta=1;if(!pilha.length)break;continue}
let uci=mv.from+mv.to+(mv.promotion||''),ja=nos.findIndex((n,k)=>n.pai===cur&&n.uci===uci)
if(ja>=0)cur=ja
else{nos.push({san:mv.san,uci,pai:cur,ply:(cur<0?0:nos[cur].ply)+1,fen:c.fen()});cur=nos.length-1}
if(antes){nos[cur].antes=antes;antes=''}
if(sin&&SIMB[sin])(nos[cur].nag??=[]).push(SIMB[sin])
recem=true}
if(antes&&cur>=0)nos[cur].com=((nos[cur].com||'')+' '+antes).trim()
return {fen,nos,erros,intro,...abre}}

// Primeiro filho é a linha do autor; os outros são variantes.
export function filhos(nos){let f=new Map();nos.forEach((n,k)=>{if(!f.has(n.pai))f.set(n.pai,[]);f.get(n.pai).push(k)});return f}
export function linhaMestra(nos){let f=filhos(nos),o=[],k=-1;while(f.has(k)){k=f.get(k)[0];o.push(k)}return o}

// Volta a PGN, com variantes e comentários.
export function paraPGN({cab={},fen=START,nos,intro=''}){
let f=filhos(nos),lim=s=>s.replace(/[{}]/g,''),q=s=>String(s).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,' '),pal=[]
let tags={Event:'?',Site:'?',Date:'????.??.??',Round:'?',White:'?',Black:'?',Result:'*',...cab};if(fen!==START){tags.SetUp='1';tags.FEN=fen}
let poe=(k,forca)=>{let n=nos[k],p=(n.pai<0?fen:nos[n.pai].fen).split(' '),num=p[5]+(p[1]==='w'?'.':'...')
if(n.antes){pal.push('{'+lim(n.antes)+'}');forca=true}
if(p[1]==='w'||forca)pal.push(num);pal.push(n.san);for(let g of n.nag||[])pal.push('$'+g);if(n.com)pal.push('{'+lim(n.com)+'}');return !!n.com}
let anda=(k,forca)=>{for(;;){let l=f.get(k);if(!l)return;forca=poe(l[0],forca);for(let v of l.slice(1)){pal.push('(');poe(v,true);anda(v,!!nos[v].com);pal.push(')');forca=true}k=l[0]}}
if(intro)pal.push('{'+lim(intro)+'}');anda(-1,true)
let linhas=[''];for(let w of [...pal,tags.Result].join(' ').replace(/\( /g,'(').replace(/ \)/g,')').split(' ')){if(linhas.at(-1).length+w.length>78)linhas.push(w);else linhas[linhas.length-1]+=(linhas.at(-1)?' ':'')+w}
return Object.entries(tags).map(([k,v])=>'['+k+' "'+q(v)+'"]').join('\n')+'\n\n'+linhas.join('\n')+'\n'}
