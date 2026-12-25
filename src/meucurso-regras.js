// Cursos feitos pela pessoa: formato do arquivo, limites e validação. Tudo o que vem de fora é tratado como texto.
import {Chess} from 'chess.js'
export const MC={format:'chesstelier-curso',v:1,courses:60,stored:1000,items:200,text:600,name:80,file:600000,link:12000}
const START_FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
// Sem caracteres de controle; a barra vertical separa idiomas no site, então vira barra comum.
export const mcText=(x,n)=>typeof x==='string'?x.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replaceAll('|','/').trim().slice(0,n):''
// Um passo: posição válida, texto e, se for exercício, lances legais que resolvem.
export function mcItem(x){
if(!x||typeof x!=='object')return null
let fen=x.fen===undefined||x.fen===''?START_FEN:x.fen,c;if(typeof fen!=='string'||fen.length>100)return null
try{c=new Chess(fen)}catch{return null}
let ask=mcText(x.ask,MC.text),ok=mcText(x.ok,MC.text),raw=Array.isArray(x.moves)?x.moves.slice(0,6):[],moves=[]
for(let u of raw){if(typeof u!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))return null;let m;try{m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{return null}c.undo();if(!moves.includes(m.lan))moves.push(m.lan)}
if(!moves.length&&!ask)return null
return {fen:c.fen(),ask,ok,moves}}
// Lê um pacote de fora. Devolve {curso} ou {erro}. Campos desconhecidos são descartados.
export function mcRead(text){
if(typeof text!=='string'||text.length>MC.file)return {erro:'grande'}
let x;try{x=JSON.parse(text)}catch{return {erro:'formato'}}
if(!x||x.formato!==MC.format||!Array.isArray(x.itens))return {erro:'formato'}
if(x.versao!==MC.v)return {erro:'versao'}
if(!x.itens.length||x.itens.length>MC.items)return {erro:'tamanho'}
let itens=x.itens.map(mcItem);if(itens.some(i=>!i))return {erro:'item'}
return {curso:{nome:mcText(x.nome,MC.name),autor:mcText(x.autor,MC.name),itens}}}
export const mcWrite=c=>JSON.stringify({formato:MC.format,versao:MC.v,nome:c.nome,autor:c.autor||'',itens:c.itens.map(({fen,ask,ok,moves})=>({fen,ask,ok,moves}))})
export const mcOk=v=>!!v&&v.v===1&&Array.isArray(v.cursos)&&v.cursos.length<=MC.stored&&v.cursos.every(c=>typeof c?.id==='string'&&/^[\w-]{1,40}$/.test(c.id)&&c.nome===mcText(c.nome,MC.name)&&(c.autor===undefined||c.autor===mcText(c.autor,MC.name))&&Array.isArray(c.itens)&&c.itens.length<=MC.items&&c.itens.every(i=>{let y=mcItem(i);return !!y&&y.ask===i.ask&&y.ok===i.ok}))
// Juntar duas cópias pode trazer o mesmo curso editado dos dois lados: ficam os dois, com códigos diferentes.
export function mcUnique(v){let seen=new Set();for(let c of v.cursos){let id=c.id,n=2;while(seen.has(id))id=c.id.slice(0,34)+'-'+n++;c.id=id;seen.add(id)}return v}
// PGN colado: cada partida com posição vira um exercício com o primeiro lance como solução; a nota vira texto.
export function mcFromPgn(text){
let out=[];for(let g of String(text).slice(0,MC.file).split(/\n\s*\n(?=\s*\[)/)){if(out.length>=MC.items)break
try{let c=new Chess();c.loadPgn(g);let h=c.history({verbose:true}),head=c.getHeaders?.()||{};if(!h.length||!head.FEN)continue;let com=c.getComments?.()||[],it=mcItem({fen:h[0].before,ask:head.White&&head.White!=='?'?head.White:'',ok:com.map(z=>z.comment).join(' '),moves:[h[0].lan]});if(it)out.push(it)}catch{}}
return out}
const b64=b=>{let s='';for(let x of b)s+=String.fromCharCode(x);return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
export async function mcPack(text){let s=new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'));return b64(new Uint8Array(await new Response(s).arrayBuffer()))}
// Descompacta com teto: um link pequeno não pode virar um texto gigante.
export async function mcUnpack(code){
if(typeof code!=='string'||code.length>MC.link||!/^[\w-]+$/.test(code))throw Error('link')
let raw=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)),r=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[],n=0
for(;;){let {done,value}=await r.read();if(done)break;n+=value.length;if(n>MC.file){r.cancel().catch(()=>{});throw Error('grande')}parts.push(value)}
return new Blob(parts).text()}
