// ---------- Registro único de tentativas de treino: o que foi treinado, acerto, tempo, tema e dia. Só neste aparelho.
// Todo treino grava aqui e todo resumo lê por learnAll(): ninguém cria registro paralelo.
const THEMES=['pendurada','garfo','cravada','mateIgnorado','matePerdido','troca','desenvolvimento','reiExposto','peoes','final','espeto','descoberto','desvio','sacrificio','defesa','promocao','atracao','outro']
// Motivos que o Quintal já calcula, traduzidos para a taxonomia única. Na dúvida, "outro": nunca inventa tema.
const themeOfCause={hang:'pendurada',guardGone:'pendurada',fork:'garfo',mate:'mateIgnorado',missedMate:'matePerdido',trade:'troca',castle:'reiExposto',shield:'reiExposto'}
const TRY_SOURCES=['quintal','aberturas','livro','ciclo','casas','mates','problemas','iniciante','prevenir','pensar','finais','fischer','visao','historicas','defesa','armadilhas','cegas','modos','curso']
// Habilidades: lista única, usada pelo diagnóstico, pelo plano e pelas revisões. Cada treino mede uma.
const SKILLS=['tatica','ameacas','calculo','visualizacao','avaliacao','estrategia','decisao','defesa','conversao','abertura','repertorio','final','regras']
// Identidade de uma posição: a FEN sem os contadores. É por ela que os módulos se falam.
const fenId=f=>typeof f==='string'&&/^[1-8pnbrqkPNBRQK/]{15,} [wb] /.test(f)?f.split(' ').slice(0,4).join(' '):''
// Fase: final quando o material diz; abertura ou meio-jogo só com o número do lance. Sem isso, não inventa.
const fenPhase=f=>{if(!fenId(f))return null;if(endgame(f))return 2;let n=+f.split(' ')[5];return n>1?n<=12?0:1:null}
function skillOf(src,item){
let k=item.split(':')[0]
if(src==='pensar')return k==='calc'?'calculo':k==='nota'?'avaliacao':k==='minha'?'decisao':k==='cand'?'calculo':'estrategia'
if(src==='defesa')return /:converta\d*$/.test(item)?'conversao':'defesa'
if(src==='mates')return 'final'
if(src==='iniciante')return ['mates','final'].includes(item)?'final':['abertura','brancas','pretas'].includes(item)?'abertura':'regras'
return {quintal:'tatica',problemas:'tatica',modos:'tatica',prevenir:'ameacas',casas:'visualizacao',cegas:'visualizacao',visao:'visualizacao',aberturas:'repertorio',armadilhas:'abertura',finais:'final',curso:'estrategia',historicas:'decisao',fischer:'decisao'}[src]||''}
// Alguns treinos usam a própria posição como nome do item.
function itemFen(src,item){let s=item.replace(/^tempo:/,'');return ['historicas','fischer'].includes(src)?s:src==='visao'?s.slice(s.indexOf(':')+1):src==='livro'||src==='ciclo'?s.split('|').pop():''}
let lastTry=null
// fen: a posição treinada, quando existe. O registro antigo continua valendo: o que falta nele é deduzido na leitura.
function logTry(source,item,ok,ms,theme,fen){
let at=Date.now(),src=TRY_SOURCES.includes(source)?source:'outro',v={src,item:String(item??'').slice(0,300),ok:!!ok,ms:Number.isFinite(ms)?Math.max(0,Math.min(Math.round(ms),36e5)):null,theme:THEMES.includes(theme)?theme:'outro',at,day:dayKey(at),v:2}
// O mesmo clique contado duas vezes (toque duplo, tela redesenhada) vira um registro só.
let same=[src,v.item,v.ok].join();if(lastTry?.same===same&&Math.abs(at-lastTry.at)<400)return Promise.resolve()
lastTry={same,at};mxTry(!!ok)
if(!fenId(fen))fen=itemFen(src,v.item);let pos=fenId(fen);if(pos){v.fen=pos;let ph=fenPhase(fen);if(ph!==null)v.ph=ph}
if(pz?.n)v.rt=Math.round(pz.r)
return storage('attempts',at.toString(36)+'.'+Math.random().toString(36).slice(2,8),v).catch?.(()=>{})}
const tryOk=v=>v&&TRY_SOURCES.concat('outro').includes(v.src)&&typeof v.item==='string'&&typeof v.ok==='boolean'&&(v.ms===null||Number.isFinite(v.ms))&&THEMES.includes(v.theme)&&Number.isFinite(v.at)&&/^\d{4}-\d\d-\d\d$/.test(v.day)&&(v.fen===undefined||typeof v.fen==='string'&&v.fen.length<100&&fenId(v.fen)===v.fen)&&(v.ph===undefined||[0,1,2].includes(v.ph))&&(v.rt===undefined||Number.isFinite(v.rt))
// ---------- Leitura única. Cada evento: src, item, ok, ms, theme, day, at, skill, fen, ph, rt, late (acabou o tempo).
function learnOf(v){
let item=v.item.replace(/^tempo:/,''),fen=v.fen||fenId(itemFen(v.src,v.item))
return {...v,item,late:item!==v.item,fen,skill:skillOf(v.src,item)}}
// Relógio adiantado deixa registros no futuro: continuam guardados e no backup, mas não entram em período nenhum.
async function learnAll(){
let end=Date.now()+864e5
return (await storage('attempts')||[]).filter(v=>tryOk(v)&&v.at<end).sort((a,b)=>a.at-b.at).map(learnOf)}
// Erros das partidas analisadas, no mesmo formato. Não são gravados: saem da análise guardada, então nunca duplicam.
function learnGames(games){
return games.flatMap(g=>{cardsOf(g);return g.cards.filter(c=>c.k>=7).map(c=>({src:'partida',item:c.id,ok:false,ms:null,theme:tryTheme(c),at:g.when,day:dayKey(g.when),skill:endgame(c.fen)?'final':'decisao',fen:fenId(c.fen),ph:fenPhase(c.fen),rt:g.elo||null,late:false}))})}
// Resumo por qualquer chave: quantas, certas, tempo médio, última vez e posições.
function learnSum(list,by,from='',to='9'){
let out=new Map()
for(let v of list){if(v.day<from||v.day>to)continue;let k=by(v);if(!k)continue
let x=out.get(k);if(!x)out.set(k,x={n:0,ok:0,ms:0,timed:0,last:'',fens:new Set()})
x.n++;x.ok+=v.ok;if(v.ms){x.ms+=v.ms;x.timed++}if(v.day>x.last)x.last=v.day;if(v.fen)x.fens.add(v.fen)}
return out}
