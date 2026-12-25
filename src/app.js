// Endereço antigo: fechado por ordem do dono em 23/12/2026. Só mostra o aviso, o link e a exportação. NÃO DESBLOQUEAR.
// Nada é apagado: os dados continuam no navegador da pessoa. A publicação confere esta trava (publicacao/publicar.cjs).
const MUDOU=/(^|\.)pawchess\.pages\.dev$/.test(location.hostname)
if(MUDOU){
document.documentElement.classList.add('mudou')
if(location.search||location.hash)history.replaceState(null,'',location.pathname)
HTMLDialogElement.prototype.showModal=HTMLDialogElement.prototype.show=function(){}
for(let k of ['keydown','paste','drop'])window.addEventListener(k,e=>{if(!e.target.closest?.('#moved'))e.stopImmediatePropagation()},true)}

import {Chess,validateFen} from 'chess.js'
import {Chessground as RawBoard} from 'chessground'
import {capitulos,lerCapitulo,nomeDe,filhos,linhaMestra,paraPGN} from './leitor/estudo.js'
import {suspeita,glifos,grades,aprende,mapaDe,decifraGrade,sabe,MAPAS} from './leitor/fonte.js'
import {linhasDe,desvio,encaixa,limpaTitulo} from './leitor/livro.js'
import {RU,RU_PIECES,ruForm,openingRu} from './ru.js'
import {motifs,PROVADOS} from './temas.js'
import {mergeAny,mergeStore} from './copia-regras.js'
import {ST_MIN,ST_ACTS,ST_GOALS,stLevel,stScore,stSession,stDays,stAhead,stStuck} from './estudo-regras.js'
import {habTime,habStuck,habProof,HB,habRate,habSide,habChange,habBetween,habKept,habRecur} from './habilidades-regras.js'
import {targets,squareFacts,standing,gainTier} from './casa-regras.js'
import {MAPS,posMap} from './mapas-regras.js'
import {ALL,allMate,cpOf,rankAll,replies} from './todos-regras.js'
import {readMove} from './cegas-lance.js'
import {LILA} from './licoes-lila.js'
import {LESSONS,TRAIL,starGame,starsFor,LEVEL_START,tierOf,DIAG,JUDGE,diagResult,diagArea} from './licoes.js'
import {THINK,IDEAS,FACTORS,factors,ideasOf,ideaSet,goodLines,moveOk,levelAt,steady,reasonsFor} from './ideias.js'
import {MR,MR_MARKS,mrNode,mrKey,mrAt,mrCount,mrLines,mrAdd,mrOk,mrUnique,mrRead,mrWrite,mrGraph,mrTranspositions,mrCompare,mrGaps,mmNext,mmQueue} from './meurep-regras.js'
import {REP,repTree,repKids,repRate,unseen,pieceSum,testPassed} from './repertorio-regras.js'
import {passTurn,seeAnswers,memMap,memFen,memScore} from './memoria-regras.js'
import {CY,cyMirror,cyMen,cyNear,cyShuffle,cyLegal,cyNew,cyStart,cyNext,cyAnswer,cyClose,cyOk,cyUnique} from './ciclos-regras.js'
import {MC,mcText,mcItem,mcRead,mcWrite,mcOk,mcUnique,mcFromPgn,mcPack,mcUnpack} from './meucurso-regras.js'
import {COURSE,COURSE_OPEN} from './curso-dados.js'
import {ENDS,ENDS_ONLY,END_HOLD,resultAfter,resultOf,keeps} from './finais-lista.js'
import {CALC,readLine,rateFirst,missedReply,thoughtGaps,calmSpot,defendSpot,toEnglish} from './calculo.js'
import {SAFE,verdict,mixRound} from './seguro.js'
import PZ_OPEN from './abertura-problemas.json'
import {PZ,rate,bandOf,hearts,beat,dayItem,choose,readPack,daysRun} from './nota.js'
import {IA_LIMITES,iaDados,iaPedido,iaResposta,iaModelo,iaTexto} from './ia-regras.js'
const $=s=>document.querySelector(s),html=(s,v)=>$(s).innerHTML=v,esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let lang=0,t=s=>{let p=s.split('|');return lang===3?p[3]??RU[p[2]]??p[2]??p[0]:p[lang]??p[0]},labelSets=('Brilhante,Excelente,Melhor,Ótimo,Bom,Livro,Imprecisão,Erro,Capivarada,Chance Perdida|Brillante,Gran jugada,Mejor,Excelente,Bueno,Libro,Imprecisión,Error,Error grave,Oportunidad perdida|Brilliant,Great,Best,Excellent,Good,Book,Inaccuracy,Mistake,Blunder,Miss|'+RU['Brilliant,Great,Best,Excellent,Good,Book,Inaccuracy,Mistake,Blunder,Miss']).split('|').map(x=>x.split(',')),labels=()=>labelSets[lang]
const colors=['#00b3a4','#2d8ff2','#4fae30','#80b13f','#4f9f86','#b27f3f','#e5a000','#f0701c','#e6303f','#cf3f86'],marks=['!!','!','★','✓','+','▤','?!','?','??','×']
const provisional=i=>scanning||verifying&&chosen.has(i)&&!settled(i)
function markAt(i){let m=mark(stats[i]?.k);return m&&provisional(i)?'<span class="prov" title="'+t('Provisório|Provisional|Provisional')+'">'+m+'</span>':m}
const provTag=()=>scanning?' <em class="provTag">'+t('provisório|provisional|provisional')+'</em>':verifying?' <em class="provTag fine">'+t('refinando|afinando|refining')+'</em>':''
function mark(k){return k==null?'':'<svg class="mark" viewBox="0 0 24 24"><title>'+labels()[k]+'</title><circle cx="12" cy="12" r="12" fill="'+colors[k]+'"/><text x="12" y="17" font-family="Arial" fill="white" font-weight="bold" text-anchor="middle" font-size="15">'+marks[k]+'</text></svg>'}
const paths={play:'M7 5l12 7-12 7z',pause:'M8 5v14M16 5v14',shelf:'M4 4h4v16H4zM8 6h4v14H8zM13.5 6.500l3.800-1 3.700 14-3.800 1z',upload:'M4 15v5h16v-5M12 16V3m-6 6 6-6 6 6',review:'M4 4h16v16H4zM8 9h8M8 14h5',chart:'M4 20V10M12 20V4M20 20v-7',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',graph:'M3 4v16h18M6 15l5-6 4 3 6-8',first:'M5 5v14m13-14-8 7 8 7',last:'M19 5v14M6 5l8 7-8 7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',flip:'M4 8h16l-5-5M20 16H4l5 5',retry:'M3 10a9 9 0 1 1 1 7M3 4v6h6',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',play:'M6 4v16l13-8Z',pause:'M8 5v14M16 5v14',bulb:'M9 18h6M10 21h4M8 15a7 7 0 1 1 8 0v1H8z',refresh:'M20 11a8 8 0 1 0-2 6M20 4v7h-7',image:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h1',brush:'M4 20c3 0 5-1 5-4l9-11 2 2-10 9M9 16l-2-2',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-5 3-7 8-7s8 2 8 7'}
// Sem animação: escolha do sistema ou do botão em Ajustes.
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem('paw.still')==='1'
const ico=n=>'<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+paths[n]+'"/></svg>'
const C=CONFIG,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),cp=x=>clamp(x,-C.cpLimit,C.cpLimit)
const win=x=>Math.abs(x)>=C.mateThreshold?(x>0?100:0):100/(1+Math.exp(-C.winSlope*cp(x)))
const methods={lichess(z,phaseOnly){
let all=phaseOnly?stats.filter(s=>s&&s.phase===z[0].phase):stats.filter(Boolean)
let n=clamp(Math.floor(all.length/C.windowDivisor),C.minWindow,C.maxWindow)
let sum=0,weights=0,inv=0,indices=new Map(all.map((s,i)=>[s,i]))
for(let s of z){
let end=Math.max(n-1,indices.get(s)),slice=all.slice(end-n+1,end+1)
let a=[win(v(game[slice[0].i-1])),...slice.map(r=>win(v(game[r.i])))],mean=a.reduce((a,b)=>a+b,0)/a.length
let w=clamp(Math.sqrt(a.reduce((x,y)=>x+(y-mean)**2,0)/a.length),C.minWeight,C.maxWeight)
sum+=s.acc*w;weights+=w;inv+=1/s.acc}
return (sum/weights+z.length/inv)/2}}
function accuracy(z,phaseOnly=false){return methods[method](z,phaseOnly)}
function percentOf(z,phaseOnly=false){return z.length?accuracy(z,phaseOnly===true).toFixed(1)+'%':'—'}
function performance(z,c){return Math.max(C.ratingFloor,Math.round((rating(c)||C.ratingBase)+clamp(C.ratingScale*(accuracy(z)-C.ratingCenter)-C.ratingPenalty*z.reduce((s,r)=>s+r.acpl,0)/z.length,C.ratingDown,C.ratingUp)*Math.min(1,z.length/C.ratingSample)))}
function endgame(fen){let board=fen.split(' ')[0].toLowerCase();return !board.includes('q')||[...board].reduce((s,x)=>s+(C.material[x]||0),0)<=C.endMaterial}
function phase(m,i){return endgame(m.before)?2:i<=book+C.openingExtra?0:1}
function pe(x,c){return Math.abs(x)>=C.mateThreshold?Number(x>0):1/(1+Math.exp(-C.winSlope*clamp((rating(c)||C.ratingBase)/C.ratingBase,C.minRatingFactor,1)*x))}
function exchange(m,seq){
let c=new Chess(m.after),net=0,hit=null,rook=false,minor=false
function add(z){let mine=z.color==m.color;net+=(mine?1:-1)*((C.material[z.captured]||0)+(z.promotion?C.material[z.promotion]-C.material.p:0))
if(mine&&['b','n'].includes(z.captured))minor=true
if(!mine&&z.captured){if(z.captured=='r')rook=true;if(!hit||C.material[z.captured]>C.material[hit.captured])hit=z}}
add(m)
for(let u of seq.slice(0,C.exchangePlies-1)){let z=c.move(u);if(!z.captured)break;add(z)}
return {net,hit,quality:rook&&minor}}
function sacrifice4(m,seq,previous){
if(new Chess(m.before).inCheck()||m.captured&&previous?.captured&&previous.to===m.to)return false
let e=exchange(m,seq)
return e.net<=-((rating(m.color)||C.ratingBase)<C.beginner||e.quality?C.exchangeCost:C.pieceCost)}
function assess(a,b,prev,bookMove,i){
let m=b.m,c=m.color,sign=c=='w'?1:-1,x=sign*v(a),y=sign*v(b),best=a.lines[0].seq[0]===m.lan,rank=a.lines.findIndex(l=>l.seq[0]===m.lan)+1
let before=pe(x,c),after=pe(y,c),loss=best?0:Math.max(0,before-after),low=(rating(c)||C.ratingBase)<C.beginner
let gap=a.lines[1]?before-pe(sign*a.lines[1].v,c):0,unique=gap>=(low?C.beginnerGap:C.uniqueGap)
let decided=before<C.decidedLow||before>C.decidedHigh
let previousBad=prev&&prev.peLoss>=C.miss,prevError=previousBad&&[7,8].includes(prev.k)
let swing=previousBad&&((before<C.equal&&after>=C.winning)||(before<C.losing&&after>=C.recover))
let mate=y<=-C.mateThreshold,trade=exchange(m,b.lines[0].seq)
let k=best?2:loss<=C.excellent?3:loss<=C.good?4:loss<=C.inaccuracy?6:loss>C.mistake&&(mate||trade.net<0)?8:7
let good=best||loss<=C.excellent,prior=i>1?game[i-1]?.m:null,sac=good&&sacrifice4(m,b.lines[0].seq,prior)
let alt=0
if(sac)for(let l of a.lines.slice(0,3)){
if(l.seq[0]===m.lan)continue
let z=new Chess(a.fen).move(l.seq[0])
if(!sacrifice4(z,l.seq.slice(1),prior))alt=Math.max(alt,pe(l.v*sign,c))}
let brill=[good,sac,after>=C.brilliantMin,alt<C.brilliantMaxBefore,!endgame(m.before)||(best&&unique)]
let great=[!decided,!!(best&&unique||swing)]
let miss=[!!prevError,before>=C.winning,loss>=C.missLoss,after<C.winning]
if(great.every(Boolean))k=1
if(brill.every(Boolean))k=0
if(miss.every(Boolean))k=9
// A teoria não encobre erro, capivarada ou mate contra quem jogou.
if(mate||loss>C.inaccuracy)bookMove=false
if(bookMove)k=5
let drop=Math.max(0,win(x)-win(y))
return {k,i,idea:k===9&&a.lines[0].seq[0]?new Chess(a.fen).move(a.lines[0].seq[0]):null,phase:phase(m,i),before,after,rank,loss:loss*100,peLoss:loss,x,y,unique:best&&unique,whiteBefore:x*sign,whiteAfter:y*sign,d:a.d,brill,great,miss,trade,mate,acpl:Math.max(0,cp(x)-cp(y)),acc:bookMove?100:clamp(C.accuracyScale*Math.exp(-C.accuracyDecay*drop)-C.accuracyOffset,0,100)}}
let verified={},chosen=new Set(),method=C.accuracyMethod
// plan: posição -> linhas (MultiPV) que a classificação usa; pendingDeep: ainda sem resultado aplicado
let verifying=false,plan=new Map(),pendingDeep=new Set(),deepBuffer=new Map(),deepDone=false,unverified=false,readyTime=0,effort=null
const settled=i=>![i,i-1,i-2].some(x=>pendingDeep.has(x))
function pair(i){let deep=chosen.has(i)&&verified[i-1]&&verified[i]&&settled(i);return deep?[verified[i-1],verified[i]]:[game[i-1],game[i]]}
function classify(i,previous,trial){
let [a,b]=trial?[pair(i)[0],trial]:pair(i)
if(!a?.done||!b?.done)return
if(i>1&&previous&&previous.d!==a.d){
let previousStart=a===game[i-1]?game[i-2]:verified[i-2]
previous=previousStart?.done?assess(previousStart,a,null,i-1<=book,i-1):null}
return assess(a,b,previous,!trial&&i<=book,i)}
function phaseIcon(z){if(!z.length||Math.max(z.filter(s=>s.before>=C.decidedHigh).length,z.filter(s=>1-s.before>=C.decidedHigh).length)/z.length>C.phaseDominance)return '—'
let score=accuracy(z,true),k=C.phaseGrades.find(([n])=>score>=n)[1]
return '<span style="display:inline-block" title="'+score.toFixed(1)+'%">'+mark(k)+'</span>'}
methods.chesscom=z=>z.reduce((sum,s)=>sum+s.score,0)/z.length
function computeStats(){
let result=[null]
for(let i=1;i<game.length;i++){
let point=game[i],s=point.report??classify(i,result[i-1]);if(!scanning&&!verifying&&s)point.report=s;if(s){s.score=C.classScore[s.k]+([7,8].includes(s.k)&&[7,8].includes(result[i-2]?.k)?C.streakBonus:0)}
result.push(s)}
return result}

let cycle=null
function matches(c,k){return stats.filter(s=>s&&s.k==k&&game[s.i].m.color==c).map(s=>s.i)}
function jumpCategory(c,k,step=1,atIndex){
let ids=matches(c,k);if(!ids.length)return
let n=atIndex??ids[(cycle?.c==c&&cycle.k==k?(ids.indexOf(idx)+step+ids.length)%ids.length:0)]
go(n);cycle={c,k};paint(true)}
function counter(){if(!cycle)return ''
let {c,k}=cycle,ids=matches(c,k);if(!ids.includes(idx))return ''
return '<div class="row" style="justify-content:center">'+mark(k)+labels()[k]+'<button data-step="-1">◀</button>'+(ids.indexOf(idx)+1)+'/'+ids.length+'<button data-step="1">▶</button></div>'}
function countCell(z,c,k){let count=z.filter(s=>s.k==k).length;return '<button '+(count?'data-pct="'+share(count,z.length)+'" ':'')+'style="width:100%;padding:0;background:none;color:var(--rowTint)" data-category="'+c+k+'" '+(count?'':'disabled')+'>'+count+'</button>'}

let remote=[],request,historyRows=[],lastAttempt=null
function cancelLookup(){let controller=request;request=null;if(controller&&!controller.signal.aborted)controller.abort()}
function toast(msg){let old=$('.toast');if(old)old.remove();let el=document.createElement('div');el.className='toast';el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),2600)}
function nick(site){try{return (localStorage.getItem('paw.'+site)??(site=='cc'?C.defaultNick:'')).trim().toLowerCase()}catch{return ''}}
let home=true,expanded=false,focusSide=2,rawAcc=null,recordMeta=new Map(),lastURL='',activeSite='cc'
function nickField(site){let label=site==='cc'?'Chess.com':'Lichess'
return '<label>'+t('Nick do |Usuario de |Username on ')+label+'<input type="text" data-site="'+site+'" id="nick'+site+'" placeholder="'+label+'" value="'+esc(nick(site))+'" autocomplete="off" spellcheck="false"></label>'}
function remember(){return nick($('#site').value)}
function entrance(id){keepProgress(true);if(drill)leaveDrill();silence();cg.setAutoShapes([]);closeMatch();document.body.classList.remove('sparring');
version++;clearPool();stop();scanning=verifying=false;home=true;game=[];branch=[];attempt=null;training=false;original=''
engineNotice();working();document.body.classList.add('home');document.body.classList.remove('provisional');html('#err','');$('textarea').value='';html('#content','');document.body.classList.remove('rev');html('#graph','');html('#chartTitle','');html('footer','')
raceEnd(false);endFree();if(!id&&location.search)history.replaceState(history.state,'',location.href.split('?')[0])
onlineForm(!id);markMenu();if(!id)autoGuide()
if(id){let link=parseLink(id);if(link)search(false,link)}
window.scrollTo(0,0)}
function gameInfo(){
let groups=['w','b'].map(c=>moves.filter(m=>m.color==c))
let row=(label,fn)=>'<div class="stat"><span>'+label+'</span>'+groups.map((ms,i)=>'<b>'+fn(ms,i?'b':'w')+'</b>').join('')+'</div>'
let status=new Chess(game.at(-1).fen),end=status.isCheckmate()?t('Xeque-mate|Jaque mate|Checkmate'):status.isStalemate()?t('Afogamento|Ahogado|Stalemate'):/time/i.test(h.Termination)?t('Tempo esgotado|Tiempo agotado|Timeout'):/resign/i.test(h.Termination)?t('Abandono|Abandono|Resignation'):esc(h.Termination||'—')
let moveName=m=>m?m.before.split(' ')[5]+(m.color=='b'?'...':'.')+formatMove(m):'—'
let top=decisive(),swing=top&&{i:top.i,delta:-100*top.peLoss}
return '<div class="facts"><b>'+(gameResult()?esc(gameResult())+' · ':'')+end+'</b><p>'+esc(localDate(h))+' · '+esc(h.TimeControl||'—')+' · '+moves.length+' '+t('lances|medias jugadas|plies')+'<br>'+openingName()+'</p>'+
row(t('Jogadores|Jugadores|Players'),(_,c)=>name(c)+' ('+(rating(c)||'—')+')')+
row(t('Lances|Jugadas|Moves'),ms=>ms.length)+
timeRows.map(([label,fn])=>row(t(label),(_,c)=>timeCells(fn)[c==='w'?0:1])).join('')+
row(t('Apuro de tempo|Apuro de tiempo|Time trouble'),ms=>timed&&/^\d+/.test(h.TimeControl)?ms.filter(m=>m.low).length:'—')+
row(t('Primeiro deslize|Primer desliz|First slip'),(_,c)=>moveName(game[stats.find(s=>s&&game[s.i].m.color==c&&s.k>=6)?.i]?.m))+
row(t('Último deslize|Último desliz|Last slip'),(_,c)=>moveName(game[lastOf(stats,s=>s&&game[s.i].m.color===c&&slip(s))?.i]?.m))+
row(t('Último erro grave|Último error grave|Last serious mistake'),(_,c)=>moveName(game[lastOf(stats,s=>s&&game[s.i].m.color===c&&grave(s))?.i]?.m))+
'<p>'+t('Maior virada|Mayor cambio|Largest swing')+' · '+(swing?colorWord(game[swing.i].m.color)+' · '+t('lance |jugada |move ')+game[swing.i].m.before.split(' ')[5]+' ('+formatMove(game[swing.i].m)+'), '+new Intl.NumberFormat(locale(),{maximumFractionDigits:1,minimumFractionDigits:1,signDisplay:'always'}).format(swing.delta)+t(' pontos de chance de vitória| puntos de probabilidad de victoria| percentage points in winning chances'):'—')+'</p></div>'}
function gameIntro(){
let major=decisive()
return scanning?t('O resumo aparece aqui quando a análise terminar.|El resumen aparecerá aquí cuando termine el análisis.|The summary will appear here when the analysis is done.|Итоги появятся здесь, когда анализ закончится.'):failed?t('Sem resumo: a análise não terminou.|Sin resumen: el análisis no terminó.|No summary: the analysis did not finish.|Нет итогов: анализ не завершён.'):major?t('O lance que mais mudou a partida foi |La jugada que más cambió la partida fue |The biggest turning point was ')+game[major.i].m.before.split(' ')[5]+(game[major.i].m.color=='b'?'...':'.')+formatMove(game[major.i].m)+'.':t('Vamos conferir os momentos importantes.|Veamos los momentos clave.|Let’s review the key moments.')}
// Sem saber o lado, o site não pode dizer que não houve erros.
const sideMissing=()=>!me&&!training&&!drill&&!free&&!example&&!!original&&!!moves.length
function nextKey(){
let keys=stats.filter(s=>s&&(s.i===book||C.verifyClasses.includes(s.k))&&(focusSide===2||!me||(game[s.i].m.color===me)===(focusSide===0)))
if(!keys.length){detail(t('Lances-chave|Jugadas clave|Key moves'),t('Nenhum lance neste filtro.|No hay jugadas con este filtro.|No moves match this filter.'));return}
tab=0;go((keys.find(x=>x.i>idx)||keys[0]).i)}
const classKeys=['brilliant','great','best','excellent','good','book','inaccuracy','mistake','blunder','miss']
let savedRecord=null,legacy=false,sidePending=null,exported=null
function summaryData(){
let result={version:C.version,accuracyMethod:method,depth:review}
for(let c of ['w','b']){
let z=stats.filter(s=>s&&game[s.i].m.color===c)
result[side(c)]={counts:Object.fromEntries(classKeys.map((k,i)=>[k,z.filter(s=>s.k===i).length])),accuracy:z.length?accuracy(z):null,lichess:z.length?methods.lichess(z):null,estimatedRating:z.length?performance(z,c):null}
}
return result}
function saveReview(partial=false){
// A pintura espera a rolagem terminar; as notas não podem esperar, ou o salvamento falha e a partida é refeita à toa.
stats=computeStats();if(stats.length!==game.length||stats.some((s,i)=>i&&!s))return
let record={...identity,rawAcc,gameKey,review,pgn:original,time:Date.now(),date:h.UTCDate||h.Date,players:[h.White,h.Black],me,acc:['w','b'].map(c=>percentOf(stats.filter(s=>s&&game[s.i].m.color===c)))}
let key=histID(original),data=calibrationData();if(me)logDay(d=>{d.games=[...new Set([...d.games||[],key])]})
if(partial)data.partial=true;else exported=data
db.then(d=>{if(!d)return
let tx=d.transaction('history','readwrite'),os=tx.objectStore('history'),get=os.get(key)
get.onsuccess=()=>{let prior=get.result||{},analyses=prior.analyses||{}
if(partial&&analyses[record.review]&&!analyses[record.review].partial)return
record.rawAcc??=prior.rawAcc;data.accuracies??=record.rawAcc
analyses[record.review]=data
os.put({...record,analyses},key)}}).catch(()=>{})}
function calibration(){
if(scanning||verifying||legacy||!stats.length||stats.filter(Boolean).length!==moves.length||!moves.length)return
let data=calibrationData()
if(!data.moves.length)return
download(JSON.stringify(data,null,2),APP_NAME+'-'+review+'.json')}
function calibrationData(){
let score=x=>Math.abs(x)>=C.mateThreshold?{mate:Math.sign(x)*(C.mateBase-Math.abs(x))}:{cp:x}
let rows=stats.slice(1).map(s=>{let [a,b]=pair(s.i),m=b.m
return {ply:s.i,san:m.san,color:m.color,spent:m.spent,clock:m.times[m.color],depth:a.d,before:score(v(game[s.i-1])),after:score(v(game[s.i])),timelineDepth:review,scoring:{depth:a.d,before:score(v(a)),after:score(v(b))},bestLines:a.lines.slice(0,2).map(l=>({...score(l.v),uci:l.seq})),classification:labels()[s.k],expectedLoss:s.peLoss}})
return {game:histID(original),rating:{white:rating('w'),black:rating('b')},accuracies:rawAcc,preset:review,pov:'white',moves:rows,appSummary:summaryData()}}
function extras(){
return '<div class="row tools"><button id="shareImage" '+(scanning||failed?'disabled':'')+'>'+ico('image')+t('Baixar imagem|Descargar imagen|Download image')+'</button><button id="pgnSummary" '+(scanning||failed?'disabled':'')+'>↓ '+t('PGN anotado|PGN anotado|Annotated PGN')+'</button><button id="infoGame">'+t('Informações da partida|Información de la partida|Game information')+'</button>'+(failed||unverified?'<button id="reanalyze">'+t('Tentar novamente|Volver a intentar|Try again')+'</button>':legacy?'<small>'+t('Reanalise para exportar calibração|Vuelve a analizar para exportar la calibración|Reanalyze to export calibration')+'</small><button id="reanalyze">'+t('Reanalisar|Volver a analizar|Reanalyze')+'</button>':'<button id="calibrate" '+(scanning||verifying||failed?'disabled':'')+'>'+t('Exportar dados de calibração|Exportar datos de calibración|Export calibration data')+'</button>')+'</div>'}
const graphCard=$('#graph').parentElement
// O que a conferência mudou em relação ao primeiro resultado, só quando um lance importante trocou de classe.
let firstLook=null
function checkChanges(){
if(!firstLook||scanning||verifying||!stats.length)return ''
let moved=stats.filter(s=>s&&firstLook.k[s.i]!=null&&firstLook.k[s.i]!==s.k&&(s.k>=7||firstLook.k[s.i]>=7));if(!moved.length)return ''
let now=['w','b'].map(c=>percentOf(stats.filter(s=>s&&game[s.i].m.color===c))),acc=['w','b'].map((c,i)=>firstLook.acc[i]===now[i]?'':colorWord(c)+' '+comma(firstLook.acc[i])+' → '+comma(now[i])).filter(Boolean).join(' · ')
return '<details class="how" id="checkChanges"><summary>'+t('A conferência mudou |La verificación cambió |The final check changed |Проверка изменила ')+moved.length+' '+(moved.length===1?t('lance|jugada|move|ход'):t('lances|jugadas|moves|ход.'))+'</summary><p>'+moved.slice(0,8).map(s=>game[s.i].m.before.split(' ')[5]+(game[s.i].m.color==='b'?'...':'.')+formatMove(game[s.i].m)+': '+labels()[firstLook.k[s.i]]+' → '+labels()[s.k]).join('<br>')+(acc?'<br>'+t('Precisão: |Precisión: |Accuracy: |Точность: ')+acc:'')+'</p></details>'}
function summary(){
let groups=['w','b'].map(c=>stats.filter(s=>s&&game[s.i].m.color==c))
const row=(text,fn,cls='')=>'<div class="stat '+cls+'"><span>'+text+'</span>'+groups.map((z,i)=>'<b>'+fn(z,i?'b':'w')+'</b>').join('')+'</div>'
return '<div class="summary"><div id="coach">'+dog()+'<div>'+gameIntro()+'</div></div><div id="miniGraph"></div>'+
row(t('Jogadores|Jugadores|Players')+provTag(),(_,c)=>{let x=playerFace(c);return (x?'<span class="avatar '+(c==='w'?'whiteA':'')+'">'+x+'</span>':'')+'<span class="cut" title="'+name(c).replace(/<[^>]*>/g,'').replaceAll('"','&quot;')+'">'+name(c)+'</span>'},'names')+
row(t('Precisão|Precisión|Accuracy')+' ('+(method=='lichess'?'Lichess':t('estimada|estimada|est.'))+')'+ask('accuracy',t('Como ler a precisão|Cómo leer la precisión|How to read accuracy')),z=>(scanning&&z.length?'≈ ':'')+comma(percentOf(z)),'accuracy')+row(t('Precisão|Precisión|Accuracy')+' ('+(method=='lichess'?'Chess.com':'Lichess')+')',z=>z.length?decN(methods[method=='lichess'?'chesscom':'lichess'](z),1)+'%':'—')+
row(t('CPL médio|CPL medio|Average CPL')+ask('cpl',t('O que é o CPL|Qué es el CPL|What CPL means')),z=>z.length?decN((z.reduce((a,s)=>a+s.acpl,0)/z.length),1):'—')+
row('<span class="estRow">'+t('Rating da partida|Rating de la partida|Game rating|Рейтинг партии')+'<small>'+estSay()+'</small></span>',(z,c)=>z.length?(scanning?'≈ ':'')+performance(z,c):'—','rating')+
order.filter(i=>expanded||stats.some(s=>s?.k===i)).map(i=>row('<span class="row">'+mark(i)+labels()[i]+'</span>',(z,c)=>countCell(z,c,i),'classRow').replace('class="stat classRow"','class="stat classRow" style="--rowTint:'+colors[i]+'"')).join('')+
'<button id="expand">'+(expanded?'⌃ '+t('Recolher|Contraer|Collapse'):'⌄ '+t('Todas as categorias|Todas las categorías|All categories'))+'</button>'+
t('Abertura,Meio-jogo,Final|Apertura,Medio juego,Final|Opening,Middlegame,Endgame').split(',').map((l,i)=>row(l,z=>{let x=z.filter(s=>s.phase==i),icon=phaseIcon(x);return x.length?'<span class="phaseScore">'+(icon==='—'?'':icon)+comma(percentOf(x,true))+'</span>':'—'},'phaseRow')).join('')+checkChanges()+summaryExtras(groups)+extras()+'</div>'}

async function showHistory(){cancelLookup();html('#filters','');html('#results',await historyList())}
function parseLink(s){
let m=s.match(/^(?:https?:\/\/)?(?:www\.)?chess\.com\/(?:analysis\/)?game\/live\/([a-f0-9-]+)/i);if(m)return ['cc',m[1]]
m=s.match(/^(?:https?:\/\/)?(?:www\.)?lichess\.org\/(?:game\/(?:export\/)?)?([a-z0-9]{8})/i);if(m)return ['li',m[1]]
if(/^\d+$/.test(s)&&!(s.length===8&&$('#site').value=='li'))return ['cc',s]
if(/^[a-z0-9]{8}$/i.test(s))return ['li',s]}
function importNow(pgn,item=null,source=null){try{importChoice(pgn,item,source)}catch{$('#err').textContent=friendly('pgn')}}
async function search(last=false,link=null,recent=false){
cancelLookup();request=new AbortController()
let signal=request.signal,site=link?.[0]||$('#site').value,u=site==$('#site').value?remember():nick(site),cc=site=='cc',box=$('#results'),id=link?.[1]
pickList('recentes');html('#results',pupWait(t('Buscando…|Buscando…|Searching…')))
if(!id&&!/^[a-z0-9_-]{1,40}$/.test(u)){box.textContent=t('Informe seu usuário de |Indica tu usuario de |Enter your username for ')+(cc?'Chess.com':'Lichess');return}
try{
if(!navigator.onLine)throw Error('offline');let now=new Date(),dates=Array.from({length:C.lookupMonths},(_,i)=>new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-i)).toISOString().slice(0,7))
if((last||recent)&&cc){let res=await fetch(location.protocol=='file:'?'https://api.chess.com/pub/player/'+u+'/games/archives':(WEB_RELEASE?'/api':'')+'/archives/'+u,{signal});if(res.headers.has('X-Game-Error'))throw Error(res.headers.get('X-Game-Error'));if(!res.ok)throw Error(res.status);dates=(await res.json()).archives.map(x=>x.slice(-7).replace('/','-')).reverse()}
if(id)dates=dates.slice(0,1);if(!last&&!id&&!recent)dates=[$('#year').selectedOptions[0].textContent+'-'+String(+$('#month').value+1).padStart(2,'0')]
if(recent)dates=dates.slice(0,2);let found=[]
for(let date of dates){
let [y,m]=date.split('-').map(Number),params='?clocks=true&since='+Date.UTC(y,m-1)+'&until='+(Date.UTC(y,m)-1)
let local='/games/'+site+'/'+u+'/'+date,url=cc?'https://api.chess.com/pub/player/'+u+'/games/'+date.replace('-','/'):'https://lichess.org/api/games/user/'+u+params
if(cc&&id){local='/chess/'+id;if(location.protocol=='file:'){box.textContent=t('Abra Iniciar.cmd para importar por link do Chess.com.|Abre Iniciar.cmd para importar por enlace de Chess.com.|Open Iniciar.cmd to import Chess.com links.');return}}
if(!cc&&id){local='/export/'+id;url='https://lichess.org/game/export/'+id+'?clocks=true'}
if(!cc&&(last||recent)){local='/latest/'+u;url='https://lichess.org/api/games/user/'+u+'?clocks=true&max=10'}
let r=await fetch(location.protocol=='file:'?url:(WEB_RELEASE?'/api':'')+local,{signal,headers:{Accept:cc?'application/json':'application/x-chess-pgn'}})
if(r.headers.has('X-Game-Error'))throw Error(r.headers.get('X-Game-Error'));if(!r.ok){if(cc&&r.status===404&&last&&!id)continue;throw Error(r.status)}
let data=await r.text();if(signal.aborted||signal!==request?.signal||!home)return;
let parsed=cc?JSON.parse(data).games:[]
for(let g of parsed)if(g.accuracies&&g.pgn)recordMeta.set(histID(g.pgn),g.accuracies)
let games=cc?parsed.filter(g=>(!g.rules||g.rules=='chess')).sort((a,b)=>b.end_time-a.end_time).map(g=>g.pgn):data.replace(/\r/g,'').split(/(?=^\[Event ")/m)
remote=[...found]
for(let pgn of games){
if(!pgn?.trim())continue
let h=Object.fromEntries([...pgn.matchAll(/^\[(\w+) "(.+)"\]/gm)].map(a=>[a[1],a[2]]))
if(!h.White||!h.Black||h.Variant&&!/standard|normal/i.test(h.Variant))continue
let white=h.White.toLowerCase()==u
remote.push({...remoteRow(pgn,h,white),site,user:id?null:u})}
if(recent&&cc&&remote.length<10&&date!==dates.at(-1)){found=remote;continue}
if(last||id){if(remote.length){request=null;box.textContent='';return importNow(remote[0].pgn,null,remote[0])}if(!cc)break;continue}
request=null;if(recent)keepRecent(site,u);nickChips();showList();if(remote.length)warmEngine();return}
box.textContent=friendly('private')
}catch(e){if(!signal.aborted&&e.name!='AbortError'&&home)box.textContent=friendly(!navigator.onLine||e.message=='offline'?'offline':e.message=='429'?'limit':['404','403','401'].includes(e.message)?id?'private':'nick':'service')}}



























// Memória total de Hash, dividida entre os motores. iPadOS pode se identificar como Mac.
const ios=/iP(hone|ad|od)/i.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1
const android=/Android/i.test(navigator.userAgent),safari=/Safari\//.test(navigator.userAgent)&&!/Chrom|Android|Edg/.test(navigator.userAgent)
const cpu=Math.max(1,navigator.hardwareConcurrency||1),memory=navigator.deviceMemory||8
const liteOnly=ios||memory<=2||android&&(!navigator.deviceMemory||memory<=4)
const isolated=!!window.crossOriginIsolated&&typeof SharedArrayBuffer!=='undefined'&&typeof WebAssembly!=='undefined'&&location.protocol!='file:'
const maxThreads=Math.min(cpu,!isolated||liteOnly||memory<=4?1:android||safari?2:memory<=8?8:C.workers)
const maxHash=!isolated||liteOnly?32:android||safari||memory<=4?64:memory<=8?256:C.hashDefault
const weak=ios||android||cpu<=4||memory<=4
// Uso do processador: leve usa um quarto dos núcleos, equilibrado a metade e máximo deixa dois livres. Um número escolhido à mão fica guardado.
const CPU_USE={leve:.25,meio:.5,max:1},cpuThreads=k=>Math.max(1,Math.min(maxThreads,k==='max'?cpu<=2?cpu:cpu<=4?cpu-1:cpu-C.reserveThreads:Math.floor(cpu*(CPU_USE[k]||.5))))
let cpuUse='meio';try{let k=localStorage.getItem('paw.cpu');if(CPU_USE[k]||+k>=1&&+k<=maxThreads&&Number.isInteger(+k))cpuUse=k}catch{}
let lines=C.displayPV,threads=CPU_USE[cpuUse]?cpuThreads(cpuUse):+cpuUse
let hash=maxHash,dirty=true,original='',timed=false
let reproducible=false
try{reproducible=localStorage.getItem('paw.repro')==='1'}catch{}
function stamp(s){if(!s)return null;let a=s.replace(',','.').split(':').map(Number);return a.length<=3&&a.every(Number.isFinite)?a.reduce((x,n)=>60*x+n,0):null}
function duration(n){if(n==null)return '—';n=Math.round(n*10)/10;return (n>=60?Math.floor(n/60)+'m ':'')+comma(+(n%60).toFixed(1))+'s'}
function noClock(){return t('PGN sem dados de relógio (%clk ou %emt).|PGN sin datos de reloj (%clk o %emt).|No clock data in this PGN (%clk or %emt).')}
// Às vezes o Chrome ignora um clique criado dentro de outro clique (medido na 7.45.0): se ninguém o recebeu, repete logo em seguida.
function pressIt(el){let seen=false;el.addEventListener('click',()=>seen=true,{once:true,capture:true});el.click();if(!seen)setTimeout(()=>el.click(),0)}
function download(data,file){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download=file;a.hidden=true;document.body.append(a);pressIt(a);setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},6e4)}
function annotated(){
let nags={0:3,1:1,6:6,7:2,8:4,9:2},c=new Chess();c.loadPgn(original);let comments=new Map(c.getComments().map(x=>[x.fen,x.comment]))
while(c.undo()){}
for(let [i,m] of moves.entries()){
c.move(m.san);let p=game[i+1],s=stats[i+1],score=v(p),old=comments.get(c.fen())||''
let note=[old,example&&timed?'[%clk '+clock(m.times[m.color])+']':'',p.done&&score!=null?'[%eval '+(Math.abs(score)>=C.mateThreshold?'#'+(score<0?'-':'')+(C.mateBase-Math.abs(score)):(score/100).toFixed(2))+']':'',s?labels()[s.k]+' · '+t('Melhor|Mejor|Best')+' '+san(game[i],game[i].lines[0].seq)[0]:''].filter(Boolean).join(' ')
if(note)c.setComment((s&&nags[s.k]?'~'+nags[s.k]+'~':'')+note)}
download(c.pgn().replace(/\{~(\d)~/g,'$$$1 {'),APP_NAME+'.pgn')}
const soundNames=['move','capture','check','castle','end','brilliant','blunder','bark']
let prefs={move:true,capture:true,check:true,castle:true,promotion:true,end:true,brilliant:true,blunder:true,bark:true,voice:false,pack:'wood',volume:C.volume},ctx,output,loadedSounds={},voices=new Set(),barkTimer,lastAction=-Infinity,pendingSound=null
try{let saved=JSON.parse(localStorage.getItem('paw.sound6')),old=saved?null:JSON.parse(localStorage.getItem('paw.sound5'))
if(old&&typeof old.volume=='number')saved={...Object.fromEntries(['move','capture','check','castle','promotion','end'].map(k=>[k,old.board!==false])),brilliant:old.effects!==false,blunder:old.effects!==false,bark:old.bark!==false,volume:old.volume}
if(saved&&typeof saved.volume=='number')Object.assign(prefs,saved,{voice:saved.voiceOptIn===true&&saved.voice===true})}catch{}
function unlock(e){
if(!e.isTrusted)return
mediaSession();voiceGesture=true;primeVoice()
try{
let first=!ctx||ctx.state==='closed'
if(first){
ctx=new (window.AudioContext||window.webkitAudioContext)()
output=ctx.createGain();output.gain.value=prefs.volume/100;output.connect(ctx.destination)
if(location.protocol.startsWith('http'))for(let key of (WEB_RELEASE?WEB_RELEASE.sounds:soundNames))fetch('/sounds/'+key+'.mp3').then(async r=>{
if(r.status===200&&r.headers.get('content-type')?.startsWith('audio/'))loadedSounds[key]=await ctx.decodeAudioData(await r.arrayBuffer())}).catch(()=>{})
loadPack(prefs.pack).catch(()=>{});loadOwn()}
if(first||ctx.state!=='running'){
ctx.resume().catch(()=>{})
// Iniciar um quadro silencioso dentro do gesto, sem esperar pelo download ou pelo resume.
let silent=ctx.createBufferSource()
silent.buffer=ctx.createBuffer(1,1,ctx.sampleRate);silent.connect(output);silent.start(0)
}
}catch{}
checkBlocked()}
for(let gesture of ['touchend','pointerup','click','keydown'])document.addEventListener(gesture,unlock,{capture:true,passive:true})
function silence(){
clearTimeout(barkTimer);pendingSound=null;hush()
for(let s of voices)try{s.stop()}catch{}
voices.clear()}
function source(s,destination,when,end){
s.connect(destination);voices.add(s);s.onended=()=>{voices.delete(s);s.disconnect()};s.start(when);s.stop(when+end)}
function impact(freq,finish,amp,duration,delay=0,wave='sine',noise=0){
let start=ctx.currentTime+delay,g=ctx.createGain()
g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(amp,start+Math.min(.008,duration*.15));g.gain.exponentialRampToValueAtTime(.0001,start+duration);g.connect(output)
let osc=ctx.createOscillator();osc.type=wave;osc.frequency.setValueAtTime(freq,start);osc.frequency.exponentialRampToValueAtTime(finish,start+duration*.8)
source(osc,g,start,duration)
if(noise){
let buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),a=buf.getChannelData(0)
for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*noise
let s=ctx.createBufferSource(),f=ctx.createBiquadFilter();s.buffer=buf;f.type='bandpass';f.frequency.value=freq*3;f.Q.value=1.3;f.connect(g);source(s,f,start,duration)}}
function wood(delay=0,weight=1,hz=145,cut=1150,duration=.078){
let jitter=()=>.95+.1*Math.random(),time=ctx.currentTime+delay,amp=weight*jitter(),size=ctx.sampleRate
let envelope=(strength,length)=>{let g=ctx.createGain();g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(strength*amp,time+.001);g.gain.exponentialRampToValueAtTime(.0001,time+length);g.connect(output);return g}
let o=ctx.createOscillator();o.frequency.value=hz*jitter();source(o,envelope(.48,duration),time,duration)
let s=ctx.createBufferSource(),len=.068,buf=ctx.createBuffer(1,Math.ceil(size*len),size),x=buf.getChannelData(0)
for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1
s.buffer=buf;let f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=cut*jitter();f.Q.value=3
f.connect(envelope(1.65,len));source(s,f,time,len)}
function woof(){
for(let j=0;j<2;j++){
let start=ctx.currentTime+j*.192,d=.153-j*.014,buf=ctx.createBuffer(1,Math.ceil(d*ctx.sampleRate),ctx.sampleRate),x=buf.getChannelData(0),phase=0
for(let i=0;i<x.length;i++){
let u=i/x.length
phase+=2*Math.PI*(250+j*32+132*Math.sin(Math.PI*Math.min(1,u*2.4))-98*u)*(1+.04*Math.sin(67*u))/ctx.sampleRate
x[i]=(Math.tanh(3*Math.sin(phase))+.24*Math.sin(phase*3)+.07*(Math.random()*2-1))*Math.min(1,u*20)*Math.pow(1-u,1.4)}
let src=ctx.createBufferSource();src.buffer=buf
let voice=ctx.createOscillator(),env=ctx.createGain()
voice.frequency.setValueAtTime(330+24*j,start);voice.frequency.exponentialRampToValueAtTime(208+18*j,start+d)
env.gain.setValueAtTime(.0001,start);env.gain.linearRampToValueAtTime(.17,start+.014);env.gain.exponentialRampToValueAtTime(.0001,start+d)
env.connect(output);source(voice,env,start,d)
let mix=ctx.createGain();mix.gain.value=.18;mix.connect(output)
for(let [a,b,q] of [[1060,480,2],[1750,970,3]]){let f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(a,start);f.frequency.linearRampToValueAtTime(b,start+d*.8);src.connect(f);f.connect(mix)}
source(src,mix,start,d)}}
function playSound(key,test=false){
if(!ctx||!output||ctx.state==='closed'||(!test&&(home||scanning||!prefs.volume||!prefs[key])))return
if(playOwn(key))return
let file=loadedSounds[key]
if(file){let s=ctx.createBufferSource();s.buffer=file;source(s,output,ctx.currentTime,Math.min(file.duration,1.5));return}
if(FILE_PACKS.includes(prefs.pack)&&playPack(prefs.pack,key))return
if(prefs.pack!=='classic'&&newSound(key))return
classicSound(key)}
function classicSound(key){
switch(key){
case 'promotion':
case 'move':wood();break
case 'capture':wood(0,1.17,116,980,.095);wood(.043,.69,139,1120);break
case 'castle':wood(0,1,127);wood(.135,.9,159);break
case 'check':wood();wood(.063,.38,170,1380,.06);break
case 'end':wood(0,.72,107,840,.14);wood(.17,.39,115,900,.108);break
case 'brilliant':impact(1450,1430,.27,.39);impact(3335,3320,.07,.16);break
case 'blunder':impact(155,39,.66,.28,0,'triangle',1.8);break
case 'bark':woof();break}}
function accent(k,withSound=true){
if(home||scanning)return
if(k===8&&prefs.blunder&&!calm()){
let board=$('.board');board.classList.remove('rumble');void board.offsetWidth;board.classList.add('rumble')}
if(withSound&&(k===0||k===8))playSound(k===0?'brilliant':'blunder')}
// Só a fala referente ao comentário visível pode começar.
function talk(){
if(!prefs.voice||!prefs.volume||!voiceGesture||custom.pibble===false||timer||home||scanning||match||tab!==0||document.hidden)return hush()
let place=[lang,lesson?.note,idx,cur().fen,training,shown,attempt?.ready,attempt?.ref].join('|')
if(place===speechPlace)return
hush()
if(attempt&&!attempt.ready||!lesson&&(branch.length&&!training&&!cur().grade||!idx&&!branch.length&&!training))return
speechPlace=place
barkTimer=setTimeout(()=>{if(place===speechPlace&&!$('dialog[open]'))speakCoach()},100)}
function moveFeedback(p,{jump=false,auto=false,pending=false}={}){
pendingSound=null
if(!p||home||scanning)return
let now=window.performance.now(),fast=now-lastAction<C.rapidMs;lastAction=now
let m=p.m,k=!branch.length?stats[idx]?.k:p.grade?.k
let type=p.end||m?.san.includes('#')?'end':m?.san.includes('+')?'check':m?.isKingsideCastle?.()||m?.isQueensideCastle?.()?'castle':m?.promotion?'promotion':m?.captured?'capture':'move'
let special=k===8||k===0
if(!jump||!special||!prefs[k===8?'blunder':'brilliant'])playSound(type)
if(special)accent(k)
if(pending){pendingSound={p,fast};return}
if(auto)hush()}
function feedbackReady(p,k){
if(!pendingSound||pendingSound.p!==p)return
pendingSound=null
accent(k);talk()}


$('#settings').addEventListener('close',()=>{if(!home)talk();if(output)output.gain.value=prefs.volume/100})
function settings(){
const sel=(id,title,options,value)=>'<label>'+title+'<select id="'+id+'">'+options.map(n=>'<option value="'+n+'" '+(n==value?'selected':'')+'>'+(n||'∞')+'</option>').join('')+'</select></label>'
html('#settings','<div class="row pageHead"><h2 class="sp">'+settingsTitle()+'</h2><button id="cancel" aria-label="'+t('Fechar|Cerrar|Close')+'">×</button></div><div class="places setTop"><button id="meMenu"></button><button data-go="novidades">'+ico('news')+'<span><b>'+newsTitle()+'</b></span><i class="newDot"></i></button><button id="help2">'+ico('bulb')+'<span><b>'+t('Ajuda e guias|Ayuda y guías|Help and guides')+'</b></span></button></div>'+settingsNav()+'<section id="accounts">'+accountPanel()+'</section>'+dataPanel()+'<section id="prefs"><h3>'+t('Idioma|Idioma|Language')+'</h3><div class="row wrap">'+LANG_NAMES.map((n,i)=>'<button data-lang="'+i+'" lang="'+LANGS[i]+'" aria-pressed="'+(i===lang)+'" class="'+(i===lang?'on':'')+'">'+n+'</button>').join('')+'</div>'+soundSettings()+'</section><section id="look"><h3>'+t('Aparência|Apariencia|Appearance')+'</h3><label class="switch"><input type="checkbox" role="switch" id="motion" '+(localStorage.getItem('paw.still')==='1'?'':'checked')+'><span>'+t('Animações e confete|Animaciones y confeti|Animations and confetti')+'</span></label>'+bigSetting()+'<div id="customizeBody"></div><button id="previewPibble">'+t('Ver as reações do treinador|Ver las reacciones del entrenador|Preview coach reactions')+'</button></section><section id="aiRow"><h3>'+t('IA (opcional)|IA (opcional)|AI (optional)')+'</h3><p class="mut">'+t('Explica em palavras o que o motor e o livro mostram. Começa desligada.|Explica con palabras lo que muestran el motor y el libro. Empieza desactivada.|Puts into words what the engine and the book show. Starts off.')+'</p><button id="aiOpen">'+ico('bulb')+t('Opções da IA|Opciones de IA|AI options')+'</button></section><section id="engineBox"><h3>'+t('Motor e notação|Motor y notación|Engine and notation')+'</h3><p class="mut">Stockfish 19.0.2'+(full?'':' Lite')+'</p>'+sel('reviewDepth',t('Revisão|Revisión|Review'),reviewList(),review)+sel('depth',t('Exploração|Exploración|Exploration'),exploreDepths,depth)+sel('multi',t('Linhas|Líneas|Lines'),[0,1,2,3,4,5],lines)+sel('threads',t('Threads|Hilos|Threads'),Array.from({length:fallback?1:maxThreads},(_,i)=>i+1),full?threads:1)+sel('hash',t('Memória|Memoria|Hash')+' (MB)',[16,32,64,128,256,512].filter(m=>m<=(fallback?16:maxHash)),hash)+sel('method',t('Precisão|Precisión|Accuracy'),['chesscom','lichess'],method)+options('notationStyle','Estilo|Estilo|Style','Letras,Figurinas|Letras,Figuritas|Letters,Figurines',style)+options('notationLang','Notação|Notación|Notation','Automático,Português,Español,English,Русский|Automático,Português,Español,English,Русский|Automatic,Português,Español,English,Русский',notation)+options('coords','Coordenadas|Coordenadas|Coordinates','Dentro das casas,Fora do tabuleiro,Ocultas|Dentro,Fuera,Ocultas|Inside,Outside,Hidden',coords)+'<p class="mut">'+t('A revisão usa no mínimo 2 linhas. ∞ continua após a revisão.|La revisión usa al menos 2 líneas. ∞ continúa después de la revisión.|Review uses at least 2 lines. ∞ continues after review.')+(!isolated&&!liteOnly?' '+t('Abra Iniciar.cmd para usar mais threads.|Abre Iniciar.cmd para usar más hilos.|Open Iniciar.cmd for more threads.'):'')+'</p><div class="row"><button id="apply" class="main sp">'+t('Aplicar ao motor e à notação|Aplicar al motor y a la notación|Apply engine and notation')+'</button></div></section>'+licencas())
offerBooks();offerImages();offerWeek()
$('#reviewDepth').parentNode.insertAdjacentHTML('afterend','<label><span>'+t('Modo reproduzível|Modo reproducible|Reproducible mode')+'</span><input type="checkbox" id="repro" aria-describedby="reproHint" '+(reproducible?'checked':'')+'></label><small id="reproHint">'+t('Limpa o Hash a cada posição para repetir os resultados. A conferência completa pode levar cerca de 24% a mais.|Borra el Hash en cada posición para repetir los resultados. La verificación completa puede tardar alrededor de un 24% más.|Clears the hash before each position for repeatable results. The full check may take about 24% longer.')+'</small>')
cpuRow()
Array.from($('#reviewDepth').options).forEach((o,i)=>o.textContent=t('Rápido,Padrão,Profundo,Muito profundo,Máximo|Rápido,Estándar,Profundo,Muy profundo,Máximo|Quick,Standard,Deep,Very deep,Maximum|Быстро,Обычно,Глубоко,Очень глубоко,Максимум').split(',')[C.reviewOptions.indexOf(+o.value)]+' · '+o.value)
$('#method').options[0].textContent=t('Chess.com estimado|Chess.com estimado|Chess.com estimate');$('#method').options[1].textContent='Lichess';drawCustomize();drawFace()
let el=$('#settings');if(home)return openPage(el,'config')
if(el.classList.contains('asPage'))closePage()
if(!el.open)el.showModal()
el.scrollTop=0}
// Uso do processador e aviso de profundidade, em Motor e notação.
function cpuRow(){
let r=$('#reviewDepth').parentNode;if(reviewList().length>3)r.insertAdjacentHTML('afterend','<small id="deepHint">'+t('22 e 25 demoram muito mais e usam mais processador. Mudar a profundidade pode mudar classes e precisão. Cada profundidade é guardada à parte.|22 y 25 tardan mucho más y usan más procesador. Cambiar la profundidad puede cambiar clases y precisión. Cada profundidad se guarda aparte.|22 and 25 take much longer and use more CPU. Changing depth can change move classes and accuracy. Each depth is stored separately.|22 и 25 считаются намного дольше и сильнее грузят процессор. Смена глубины может изменить оценки ходов и точность. Каждая глубина хранится отдельно.')+'</small>')
if(!full||fallback||maxThreads<2)return
let now=CPU_USE[cpuUse]?cpuUse:'mao',names=[['leve',t('Leve|Ligero|Light|Лёгкое')],['meio',t('Equilibrado|Equilibrado|Balanced|Сбалансированное')],['max',t('Máximo|Máximo|Maximum|Максимальное')]]
$('#threads').parentNode.insertAdjacentHTML('beforebegin','<label><span>'+t('Uso do processador|Uso del procesador|CPU use|Загрузка процессора')+'</span><select id="cpuUse" aria-describedby="cpuHint">'+names.map(([k,n])=>'<option value="'+k+'"'+(k===now?' selected':'')+'>'+n+' · '+cpuThreads(k)+'</option>').join('')+'<option value="mao"'+(now==='mao'?' selected':'')+'>'+t('Escolher o número|Elegir el número|Choose a number|Указать число')+'</option></select></label><small id="cpuHint">'+t('Menos uso deixa o computador livre, mas a análise demora mais. Só o tempo muda.|Menos uso deja libre el ordenador, pero el análisis tarda más. Solo cambia el tiempo.|Lower use keeps your computer free, but analysis takes longer. Only the time changes.|Меньше нагрузка, зато анализ идёт дольше. Меняется только время.')+'</small>')
$('#cpuUse').onchange=e=>{if(e.target.value!=='mao')$('#threads').value=cpuThreads(e.target.value)}
$('#threads').addEventListener('change',()=>{$('#cpuUse').value='mao'})}
function cpuKeep(n){let k=$('#cpuUse')?.value;if(!k)return;cpuUse=k==='mao'?String(n):k;keep('paw.cpu',cpuUse)}
function apply(){saveSounds();
let values=['reviewDepth','depth','multi','threads','hash'].map(id=>+$('#'+id).value)
style=+$('#notationStyle').value;notation=+$('#notationLang').value;coords=+$('#coords').value;$('.board').className='board coord'+coords;cg.redrawAll();method=$('#method').value;if(spot)toast(t('Salvo|Guardado|Saved'));else $('#settings').close();paint()
let modeChanged=reproducible!==$('#repro').checked
cpuKeep(values[3]);if(modeChanged){reproducible=$('#repro').checked;keep('paw.repro',reproducible?'1':'0')}
if(!modeChanged&&values.join()==[review,depth,lines,full?threads:1,hash].join())return
let restart=modeChanged||review!==values[0]||threads!==values[3]||hash!==values[4];if(review!==values[0])keepReview(values[0]);[review,depth,lines,threads,hash]=values;dirty=true;training=false
if(!game.length)return // sem partida aberta, só guarda os ajustes
if(restart)begin();else{extra=null;attempt=null;branch=[]}render()}


const feedbackLabel=()=>t('Enviar feedback|Enviar comentarios|Send feedback')
const feedbackPromise=()=>t('Lemos todas as sugestões, e é a partir delas que o site muda.|Leemos todas las sugerencias, y a partir de ellas cambia el sitio.|We read every suggestion, and they are what changes the site.|Мы читаем все предложения, и именно по ним сайт меняется.')
function feedbackLink(){return FEEDBACK_URL?'<a class="feedback" rel="noopener noreferrer" target="_blank" href="'+esc(FEEDBACK_URL)+'">'+feedbackLabel()+'</a>':''}
function friendly(kind){
return t({
nick:'Usuário não encontrado. Confira o nick e a plataforma.|Usuario no encontrado. Comprueba el nombre y la plataforma.|Player not found. Check the username and platform.',
limit:'O serviço atingiu o limite de pedidos. Aguarde alguns minutos e tente de novo.|Se alcanzó el límite de solicitudes. Espera unos minutos y vuelve a intentarlo.|Request limit reached. Wait a few minutes and try again.',
offline:'Sem conexão. Verifique a internet ou importe um PGN local.|Sin conexión. Revisa tu red o importa un PGN local.|You’re offline. Check your connection or import a local PGN.',
private:'Partida privada ou não encontrada. Confira o link ou cole o PGN.|Partida privada o no encontrada. Revisa el enlace o pega el PGN.|Game private or not found. Check the link or paste the PGN.',
pgn:'PGN inválido. Confira se os lances estão completos e tente novamente.|PGN no válido. Verifica que las jugadas estén completas e inténtalo otra vez.|Invalid PGN. Check that all moves are present and try again.',
slow:'Modo lento: este navegador/endereço não permite várias threads. Use um Chrome atualizado em HTTPS ou Iniciar.cmd.|Modo lento: este navegador o dirección no admite varios hilos. Usa Chrome actualizado con HTTPS o Iniciar.cmd.|Slow mode: this browser or address does not allow multiple threads. Use current Chrome with HTTPS or Iniciar.cmd.',
wasm:'O motor não pôde iniciar. Confira sua conexão e use um navegador atualizado com WebAssembly.|El motor no pudo iniciarse. Revisa la conexión y usa un navegador actualizado con WebAssembly.|The engine could not start. Check your connection and use a current browser with WebAssembly.',
lite:'Stockfish Lite usa menos memória e pode avaliar alguns lances de forma diferente.|Stockfish Lite usa menos memoria y puede evaluar algunas jugadas de forma distinta.|Stockfish Lite uses less memory and may evaluate some moves differently.',
restart:'O motor parou de responder e foi reiniciado com menos memória.|El motor dejó de responder y se reinició con menos memoria.|The engine stopped responding and restarted with less memory.',
incomplete:'O motor parou de novo e o resultado ficou sem a conferência final.|El motor volvió a detenerse y el resultado quedó sin la verificación final.|The engine stopped again, so the result is missing its final check.',
service:'O serviço não respondeu. Tente mais tarde ou cole o PGN.|El servicio no respondió. Inténtalo más tarde o pega el PGN.|The service did not respond. Try later or paste the PGN.'
}[kind])}
function engineNotice(){
let note=$('#engineNotice')
// Falhas pertencem à partida em que ocorreram: fora dela, só valem os avisos gerais.
note.textContent=!home&&failed||typeof WebAssembly==='undefined'?friendly('wasm'):!home&&unverified?friendly('incomplete'):!home&&restarting?friendly('restart'):full?'':friendly(liteOnly||fallback?'lite':'slow')
note.hidden=!note.textContent}
function privacy(){
return '<h3>'+t('Privacidade|Privacidad|Privacy')+'</h3><h4>'+t('O que fica neste aparelho|Lo que queda en este dispositivo|What stays on this device|Что остаётся на этом устройстве')+'</h4><p>'+t('Partidas, notas, treinos, ajustes, livros (texto e lances), fotos do tabuleiro e conversas com o treinador ficam no armazenamento deste navegador, separados por endereço. Não há conta nem sincronização. PGN colado ou carregado não é enviado. O PDF é lido no aparelho e não é guardado.|Partidas, notas, entrenamientos, ajustes, libros (texto y jugadas), fotos del tablero y conversaciones con el entrenador quedan en el almacenamiento de este navegador, separados por dirección. No hay cuenta ni sincronización. El PGN pegado o cargado no se envía. El PDF se lee en el dispositivo y no se guarda.|Games, scores, practice, settings, books (text and moves), board photos and chats with the coach stay in this browser’s storage, separate for each address. There is no account and no sync. Pasted or loaded PGNs are not sent. PDFs are read on the device and not kept.|Партии, оценки, тренировки, настройки, книги (текст и ходы), фото доски и разговоры с тренером хранятся в этом браузере, отдельно для каждого адреса. Нет ни аккаунта, ни синхронизации. Вставленный или загруженный PGN не отправляется. PDF читается на устройстве и не сохраняется.')+'</p><h4>'+t('O que sai, e só quando você usa|Lo que sale, y solo cuando lo usas|What goes out, only when you use it|Что отправляется, и только при использовании')+'</h4><ul class="priv"><li>'+t('<b>Busca de partidas:</b> o nick, o mês ou o ID passa pelo nosso servidor, que consulta o Chess.com ou o Lichess e não grava partidas. No Chess.com, também busca a foto pública dos jogadores da partida aberta.|<b>Búsqueda de partidas:</b> el usuario, el mes o el ID pasa por nuestro servidor, que consulta Chess.com o Lichess y no guarda partidas. En Chess.com también busca la foto pública de los jugadores de la partida abierta.|<b>Game search:</b> the username, month or ID goes through our server, which queries Chess.com or Lichess and stores no games. On Chess.com it also fetches the public photo of the players in the open game.|<b>Поиск партий:</b> ник, месяц или ID проходит через наш сервер, который обращается к Chess.com или Lichess и не хранит партии. На Chess.com он также берёт открытое фото игроков открытой партии.')+'</li><li>'+t('<b>Estudo do Lichess por link:</b> o navegador pede o estudo direto ao Lichess. Vai só o código do estudo.|<b>Estudio de Lichess por enlace:</b> el navegador pide el estudio directamente a Lichess. Solo se envía el código del estudio.|<b>Lichess study by link:</b> your browser asks Lichess for the study directly. Only the study code is sent.|<b>Студия Lichess по ссылке:</b> браузер запрашивает студию прямо у Lichess. Отправляется только код студии.')+'</li><li>'+t('<b>Entrar com Lichess (opcional):</b> o seu navegador fala direto com o Lichess para saber qual é a sua conta e trazer as partidas. A chave dessa conexão fica só neste navegador, fora do backup, e “Desconectar” a cancela.|<b>Entrar con Lichess (opcional):</b> tu navegador habla directo con Lichess para saber cuál es tu cuenta y traer las partidas. La clave de esa conexión queda solo en este navegador, fuera de la copia, y “Desconectar” la cancela.|<b>Sign in with Lichess (optional):</b> your browser talks straight to Lichess to learn which account is yours and bring your games. The key for that connection stays in this browser only, outside the backup, and “Disconnect” revokes it.|<b>Вход через Lichess (по желанию):</b> браузер напрямую обращается к Lichess, чтобы узнать ваш аккаунт и загрузить партии. Ключ подключения хранится только в этом браузере, вне копии, а «Отключить» его отзывает.')+'</li><li>'+t('<b>Academia de finais:</b> só a posição do tabuleiro, para a tablebase pública do Lichess.|<b>Academia de finales:</b> solo la posición del tablero, a la tablebase pública de Lichess.|<b>Endgame academy:</b> only the board position, to the public Lichess tablebase.|<b>Академия эндшпиля:</b> только позиция на доске, в открытую базу Lichess.')+'</li><li>'+t('<b>IA (começa desligada):</b> a posição, os lances, um trecho curto do livro ou um resumo dos seus erros e treinos, e a sua pergunta vão para o Google, sem nomes de jogadores. A foto de uma página só vai no modo “Minha chave”, uma por vez, depois que você a vê e confirma. Com a sua chave, direto do navegador. No modo compartilhado, pelo nosso servidor, que não guarda o conteúdo nem o seu IP (só um código do dia, para contar pedidos) e usa a verificação do Cloudflare.|<b>IA (empieza desactivada):</b> la posición, las jugadas, un fragmento corto del libro o un resumen de tus errores y entrenamientos, y tu pregunta van a Google, sin nombres de jugadores. La foto de una página solo va en el modo “Mi clave”, una por vez, después de que la ves y confirmas. Con tu clave, directo desde el navegador. En el modo compartido, por nuestro servidor, que no guarda el contenido ni tu IP (solo un código del día, para contar consultas) y usa la verificación de Cloudflare.|<b>AI (starts off):</b> the position, the moves, a short passage of the book or a summary of your mistakes and practice, and your question go to Google, without player names. A page photo is sent only in “My key” mode, one at a time, after you see it and confirm. With your key, straight from the browser. In shared mode, through our server, which keeps neither the content nor your IP (only a code for the day, to count requests) and uses Cloudflare’s check.|<b>ИИ (сначала выключен):</b> позиция, ходы, короткий отрывок книги или сводка ваших ошибок и тренировок и ваш вопрос уходят в Google, без имён игроков. Фото страницы отправляется только в режиме «Мой ключ», по одному, после вашего просмотра и подтверждения. С вашим ключом — прямо из браузера. В общем режиме — через наш сервер, который не хранит ни содержание, ни ваш IP (только код на день, для подсчёта запросов) и использует проверку Cloudflare.')+'</li><li>'+t('<b>Voz, em “Às cegas”:</b> o microfone só liga quando você toca. Quem transforma a fala em texto é o seu navegador, e alguns enviam o áudio ao fabricante. O site não recebe nem guarda o áudio.|<b>Voz, en “A ciegas”:</b> el micrófono solo se activa cuando lo tocas. Tu navegador convierte el habla en texto, y algunos envían el audio al fabricante. El sitio no recibe ni guarda el audio.|<b>Voice, in “Blindfold”:</b> the microphone turns on only when you tap it. Your browser turns speech into text, and some browsers send the audio to their maker. The site neither receives nor keeps the audio.|<b>Голос, «Вслепую»:</b> микрофон включается только по нажатию. Речь в текст переводит ваш браузер, и некоторые отправляют звук производителю. Сайт не получает и не хранит звук.')+'</li><li>'+t('<b>Opinião:</b> o formulário abre no Google Forms, e você escolhe o que enviar.|<b>Opinión:</b> el formulario se abre en Google Forms y tú decides qué enviar.|<b>Feedback:</b> the form opens in Google Forms, and you choose what to send.|<b>Отзыв:</b> форма открывается в Google Forms, и вы сами решаете, что отправить.')+'</li><li>'+t('<b>Hospedagem:</b> a Cloudflare entrega o site e pode manter registros técnicos das visitas.|<b>Alojamiento:</b> Cloudflare entrega el sitio y puede conservar registros técnicos de las visitas.|<b>Hosting:</b> Cloudflare delivers the site and may keep technical logs of visits.|<b>Хостинг:</b> Cloudflare отдаёт сайт и может хранить технические записи посещений.')+'</li></ul><h4>'+t('O que não existe aqui|Lo que no hay aquí|What is not here|Чего здесь нет')+'</h4><p>'+t('Anúncios, analytics, rastreadores e fontes externas.|Anuncios, analíticas, rastreadores ni fuentes externas.|Ads, analytics, trackers or external fonts.|Рекламы, аналитики, трекеров и внешних шрифтов.')+'</p><h4>'+t('Como apagar|Cómo borrar|How to erase|Как удалить')+'</h4><p>'+t('Ajustes, “Apagar meus dados” limpa tudo deste aparelho. Um backup exportado é um arquivo seu: apague-o você mesmo.|Ajustes, “Borrar mis datos” limpia todo de este dispositivo. Una copia exportada es un archivo tuyo: bórrala tú.|Settings, “Delete my data” clears everything on this device. An exported backup is your own file: delete it yourself.|Настройки, «Удалить мои данные» стирает всё на этом устройстве. Экспортированная копия — ваш файл: удалите её сами.')+'</p><p><a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener noreferrer">Stockfish.js 19.0.2 · GPL-3.0 · '+t('Código-fonte|Código fuente|Source code')+'</a></p><p>'+t('Fontes servidas pelo próprio site, sem CDN. Efeitos próprios sintetizados por Web Audio, GPL-3.0. Nenhum MP3 distribuído.|Fuentes servidas por el propio sitio, sin CDN. Efectos propios de Web Audio, GPL-3.0. Sin MP3 distribuidos.|Fonts served by this site, no CDN. Original Web Audio effects, GPL-3.0. No bundled MP3s.')+'</p>'}
let engineBlob,preparing,engineLoading=false
async function prepareEngine(){
if(!full||!WEB_RELEASE||engineBlob)return
if(!preparing)preparing=(async()=>{
let blob=await engineFile(false)
if(!await intact(blob)){blob=await engineFile(true);if(!await intact(blob))throw Error('checksum')}
engineBlob=URL.createObjectURL(blob);transfer=null
})()
try{await preparing}catch(e){preparing=null;transfer=null;throw e}}
let transfer=null
async function intact(blob){
let bytes=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')===WEB_RELEASE.sha}
async function engineFile(fresh){
let names=WEB_RELEASE.parts,store=null
try{store=await caches.open('paw-engine');let room=await navigator.storage.estimate();if(!(room.quota-room.usage>2*WEB_RELEASE.size))store=null}catch{store=null}
let state=transfer={loaded:0,total:WEB_RELEASE.size,start:window.performance.now()},saves=[]
const request=new AbortController()
let timer,renew=()=>{clearTimeout(timer);timer=setTimeout(()=>request.abort(),45000)}
renew()
try{
let blobs=await Promise.all(names.map(async file=>{
let hit=!fresh&&await store?.match(file).catch(()=>null)
if(hit){let blob=await hit.blob();state.loaded+=blob.size;return blob}
// Na falta de uma parte, não forçar uma consulta only-if-cached que gera ERR_CACHE_MISS.
let r=await fetch(file,{signal:request.signal,cache:fresh?'reload':store?'no-store':'default'})
if(!r.ok)throw Error('engine')
let chunks=[],reader=r.body.getReader()
for(;;){let {done,value}=await reader.read();if(done)break;renew();chunks.push(value);state.loaded+=value.length;tickProgress()}
let blob=new Blob(chunks,{type:'application/octet-stream'})
if(store)saves.push([file,blob]);return blob}))
if(store)Promise.all(saves.map(([file,blob])=>store.put(file,new Response(blob)))).then(async()=>{for(let k of await store.keys())if(!names.includes(new URL(k.url).pathname.slice(1)))await store.delete(k)}).catch(()=>{})
return new Blob(blobs,{type:'application/wasm'})
}finally{clearTimeout(timer);request.abort()}}
let lastTick=0
function tickProgress(){let now=window.performance.now();if(match?.alvo&&now-lastTick>250){lastTick=now;return dsTick()}if(now-lastTick>250&&!home&&(scanning||free)){lastTick=now;if(scanning)progressOnly();else freeDownload()}}
// O motor leve não vem mais dentro da página. Fica guardado com folga, para quando o completo não puder ser usado.
function warmLite(){if(!WEB_RELEASE||MUDOU)return;for(let f of [WEB_RELEASE.lite,WEB_RELEASE.lite.replace(/js$/,'wasm')])fetch(f).then(r=>r.blob()).catch(()=>{})}
if(!navigator.connection?.saveData)setTimeout(warmLite,20000)
function warmEngine(){if(MUDOU)return;if(!navigator.connection?.saveData)prepareEngine().catch(()=>{})}


function betaText(){engineNotice();
document.title=t('Chesstelier: aprenda, treine e analise xadrez de graça|Chesstelier: aprende, entrena y analiza ajedrez gratis|Chesstelier: learn, train and analyze chess for free|Chesstelier: учитесь, тренируйтесь и разбирайте партии бесплатно')
html('#what','<h1>'+t('Chesstelier: aprenda, treine e analise xadrez de graça|Chesstelier: aprende, entrena y analiza ajedrez gratis|Chesstelier: learn, train and analyze chess for free|Chesstelier: учитесь, тренируйтесь и разбирайте партии бесплатно')+'</h1><p>'+t('Traga suas partidas do Chess.com ou do Lichess e veja onde cada uma virou. Treine em cima dos seus erros, resolva problemas, estude aberturas e finais, jogue contra o computador e leia livros de xadrez. Quem está começando tem uma trilha do zero.|Trae tus partidas de Chess.com o Lichess y mira dónde cambió cada una. Entrena con tus propios errores, resuelve problemas, estudia aperturas y finales, juega contra el ordenador y lee libros de ajedrez. Quien empieza tiene un camino desde cero.|Bring your games from Chess.com or Lichess and see where each one turned. Train on your own mistakes, solve puzzles, study openings and endgames, play against the computer and read chess books. New to chess? There is a path from zero.|Загрузите партии с Chess.com или Lichess и посмотрите, где каждая из них переломилась. Тренируйтесь на своих ошибках, решайте задачи, изучайте дебюты и эндшпиль, играйте против компьютера и читайте шахматные книги. Для новичков есть путь с нуля.')+'</p><p>'+t('Tudo no navegador, grátis, sem conta e sem anúncios. Suas partidas ficam no seu aparelho. Chesstelier, antes PawChess.|Todo en el navegador, gratis, sin cuenta y sin anuncios. Tus partidas se quedan en tu dispositivo. Chesstelier, antes PawChess.|Everything runs in your browser, free, with no account and no ads. Your games stay on your device. Chesstelier, formerly PawChess.|Всё работает в браузере, бесплатно, без аккаунта и рекламы. Ваши партии остаются на вашем устройстве. Chesstelier, ранее PawChess.')+'</p>')
$('meta[name=description]')?.setAttribute('content',t('Analise suas partidas, treine seus erros, resolva problemas e jogue contra o computador. Grátis, sem conta e sem anúncios.|Analiza tus partidas, entrena tus errores, resuelve problemas y juega contra el ordenador. Gratis, sin cuenta y sin anuncios.|Analyze your games, train on your mistakes, solve puzzles and play against the computer. Free, with no account and no ads.|Разбирайте свои партии, работайте над ошибками, решайте задачи и играйте против компьютера. Бесплатно, без аккаунта и рекламы.'))
$('#brand').textContent=APP_NAME;document.querySelector('header .wordmark').setAttribute('data-name',APP_NAME)
html('#banner','<b>'+esc(APP_NAME)+' · v'+C.version.replace('-',' ')+'</b> <span>'+t('Beta: as notas e o rating estimado ainda estão sendo calibrados em relação ao Chess.com. Se algo parecer estranho, conte pra gente.|Beta: las notas y el rating estimado se están calibrando con respecto a Chess.com. Si algo parece extraño, cuéntanoslo.|Beta: scores and estimated ratings are still being calibrated against Chess.com. If something looks off, let us know.')+'</span>'+feedbackLink())
moveNotice()
html('#footbeta','<p class="askYou">'+feedbackPromise()+' '+feedbackLink()+'</p>'+esc(APP_NAME)+' · v'+C.version.replace('-',' ')+' · '+madeBy()+' <a class="aboutPage" href="'+(WEB_RELEASE?'':'https://chesstelier.pages.dev')+'/sobre'+['','/es','/en','/ru'][lang]+'">'+t('O que o Chesstelier faz|Qué hace Chesstelier|What Chesstelier does|Что умеет Chesstelier')+'</a> <button id="aboutBeta">'+t('Sobre e licenças|Información y licencias|About & licenses')+'</button>')}
async function copyInfo(){
let browser=navigator.userAgent.match(/(?:Edg|Firefox|Chrome|Version)\/[\d.]+/g)?.at(-1)||navigator.userAgent
let data=[APP_NAME+' v'+C.version,browser,document.documentElement.lang,'depth '+review,'stage '+(home?'home':failed?'failed':scanning?'scan':verifying?'refine':unverified?'unverified':'done'),'time '+Math.round(elapsed)+'s','engine '+(full?'full':'lite')+' x'+threads+' '+hash+'MB','restarts '+engineLog.length,'screen '+innerWidth+'x'+innerHeight+'@'+devicePixelRatio].join(' · ')+(engineLog.length?'\n'+engineLog.join('\n'):'')
try{await navigator.clipboard.writeText(data);toast(t('Informações copiadas|Información copiada|Information copied'))}catch{prompt(t('Copiar informações|Copiar información|Copy information'),data)}}


function about(){
html('#modal h3',esc(APP_NAME)+' · GPL v3')
let msg=t('A precisão estimada usa as categorias. O método Lichess combina médias ponderada e harmônica. O rating é uma estimativa.|La precisión estimada usa categorías. El método Lichess combina medias ponderada y armónica. El rating es una estimación.|Estimated accuracy uses categories. Lichess combines weighted and harmonic means. Ratings are estimates.')
html('#info','<p><b>'+madeBy()+'</b></p>'+transparency()+'<p>'+msg+'</p><p>'+t('Consulte as regras no botão ?.|Consulta las reglas en el botón ?.|See the ? button for the rules.')+'</p><button data-licgo>'+licWord()+'</button>')
$('#info').insertAdjacentHTML('beforeend',privacy()+installPanel()+'<p>'+feedbackLink()+'</p>'+'<button id="copyInfo">'+t('Copiar diagnóstico|Copiar diagnóstico|Copy diagnostics|Скопировать диагностику')+'</button> <small class="mut">'+t('Versão, etapa da análise, reinícios do motor e tamanho da tela. Sem dados pessoais.|Versión, etapa del análisis, reinicios del motor y tamaño de pantalla. Sin datos personales.|Version, analysis stage, engine restarts and screen size. No personal data.|Версия, этап анализа, перезапуски движка и размер экрана. Без личных данных.')+'</small>')
$('#modal').showModal();$('#info').scrollTop=0}
const poses=['euphoric','delighted','proud','pleased','nod','reading','dubious','sad','crying','shocked','win','loss','ponder','idle']
function moodFor(k){
if(scanning||verifying&&tab===1||attempt&&!attempt.ready||!training&&!match&&branch.length&&!cur().grade&&window.performance.now()-(cur().born||0)>500)return 12
let sidePlayed=match?.side||me,over=match?match.c.isGameOver():!training&&(tab===1||idx===moves.length&&!branch.length||cur().end)
if(over){
let winner=match?.resigned?(match.side==='w'?'b':'w'):cur().m?.san.endsWith('#')?cur().m.color:!match&&!branch.length?(h.Result=='1-0'?'w':h.Result=='0-1'?'b':null):null
if(winner&&sidePlayed)return winner===sidePlayed?10:11}
return k??(training&&!shown?12:13)}
function dog(k,preview=false,cast=''){
if(!preview&&custom.pibble===false)return '';let n=preview?k??13:moodFor(k),m=poses[n];if((cast||coachId())==='fischer'){if(match?.bot&&!preview&&(n===10||n===11))n=21-n;return fischerArt(n,preview?'':'id="dog"',!!match?.bot)}let sad=[7,8,11].includes(n),open=[0,1,2,10].includes(n),big=n===9
let eyes=[37,83].map((x,i)=>{
let gaze=n===12?-5:n===7||n===5?5:0
if(n===0)return '<path transform="translate('+x+' 41)" fill="#ffd047" d="M0-12 4-4 13-3 6 3 8 12 0 7-8 12-6 3-13-3-4-4Z"/>'
if([2,8,10].includes(n))return '<path stroke-width="4" d="M'+(x-8)+' 43q8 '+(n==8?'11':'-13')+' 16 0"/>'
if(n==11)return '<path d="M'+(x-8)+' 44q8 6 16 0"/>'
let rx=big?11:n==1?9:n===6&&i?6:7,ry=big?12:n===6&&i?3:n===1?10:n===3?5:6
return `<g transform="translate(${x} ${41+gaze})"><ellipse rx="${rx}" ry="${ry}" fill="${big?'white':'#20232d'}"/><circle r="${big?4:2.2}" cx="${i?-2:2}" cy="-1" fill="${big?'#20232d':'white'}" stroke="none"/>${n==1?'<path fill="white" stroke="none" d="M-4-9 -2-5 2-4-2-2-4 2-5-2-9-4-5-5Z"/><circle fill="white" r="1.8" stroke="none" cx="3" cy="5"/>':''}</g>`}).join('')
let brows=sad?'M28 33Q39 32 44 24M76 24Q81 32 92 33':n===6?'M27 29Q33 22 43 26M78 34L91 32':big?'M28 26Q35 18 44 24M76 24Q85 18 92 26':'M29 31q6-5 12-2M79 29q6-3 12 2'
let arm=n==8?'M18 89Q5 78 13 47Q9 34 17 36Q19 26 24 36Q34 30 29 44L26 74':n==10||n==0?'M26 89Q8 79 4 62Q-1 56 7 56Q5 47 12 52Q15 44 19 58L27 69':sad||n==5?'M28 78Q40 96 28 102Q17 107 18 95L18 84':'M26 78Q7 67 9 75Q-1 73 6 82Q0 89 12 89Q13 96 27 88'
let id=cast||coachId(),head=`<svg ${preview?'':'id="dog"'} class="pup ${m}" viewBox="-7 -7 138 138" role="img" aria-label="${CAST[id].name}" stroke="#25232b" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" fill="#fcfcff">`
return (id==='pibble'?`${head}
<ellipse cx="60" cy="120" rx="47" ry="6" fill="#060608" stroke="none" opacity=".22"/>
<g class="body6"><path class="tail6" d="M101 99Q121 93 113 75Q112 69 119 74Q136 100 102 109Z" fill="#b2bac6"/>
<path d="M29 57Q7 79 14 102Q2 115 15 116Q14 125 23 119Q28 126 33 117Q59 127 88 117Q95 126 98 119Q106 124 105 116Q117 116 106 101Q111 74 91 57Z"/>
<path fill="#c2c8d1" stroke="none" d="M16 100Q10 79 32 69Q45 85 27 88Q19 90 22 99Z M91 68Q108 76 104 101Q85 105 89 93Q94 88 84 81Z"/>
<path d="M29 68Q58 81 91 68L86 80Q61 92 34 80Z" fill="#439aa6"/><circle cx="60" cy="85" r="5" fill="#ffda65"/>
<g class="face6">
<g fill="#929aa9"><path class="ear6" d="M28 29Q13 19 9 33Q7 43 26 46Z"/><path d="M92 29Q107 19 111 33Q113 43 94 46Z" ${sad?'transform="rotate(38 95 40)"':''}/></g>
<path stroke-width="3.3" d="M22 46Q19 37 27 29Q34 6 60 7Q86 6 93 29Q101 37 98 46Q111 67 87 74Q61 89 33 74Q9 67 22 46Z"/>
<path fill="#b8bec9" stroke="none" d="M28 30Q34 16 49 11Q60 22 52 33Q48 56 33 54Q16 51 28 30Z"/>
<g fill="#ff9d9f" opacity=".7" stroke="none"><ellipse cx="31" cy="53" rx="7" ry="3"/><ellipse cx="89" cy="53" rx="7" ry="3"/></g>
<g fill="none"><path d="${brows}"/><g class="eyes6">${eyes}</g></g>
${open||big||n==8?'<ellipse cx="60" cy="65" rx="'+(big?7:14)+'" ry="'+(n==8?16:11)+'" fill="#382533"/>':''}
${open?'<path fill="#fb8891" d="M52 66Q60 62 68 66Q70 '+(n===0?87:77)+' 60 '+(n===0?87:77)+'Q50 77 52 66Z"/>':n==3?'<path fill="none" d="M48 68Q60 82 72 68"/>':n==7?'<path fill="none" d="M50 74Q60 66 70 74"/>':''}
<path fill="#d1d4dd" stroke-width="2" d="M60 45Q44 41 38 54C24 75 50 74 60 57C70 74 96 75 82 54Q76 41 60 45Z"/><path d="M60 56V48M47 42Q60 34 73 42" fill="none" stroke-width="1.8"/>
<path fill="#424453" d="M52 45C51 40 69 40 68 45Q60 57 52 45Z"/>
${n===8?'<g class="tears6" fill="#65cfff" stroke="#3777a2" stroke-width="1.3"><path d="M35 47Q24 68 33 69Q41 69 35 47M86 47Q98 68 88 69Q79 69 86 47"/></g>':''}
</g></g>
<g class="arms6"><path d="${arm}"/><path transform="translate(120 0) scale(-1 1)" d="${arm}"/></g>`:coachArt(id,{n,m,sad,open,big,eyes,brows,arm,head}))+`
${n===5?'<path fill="#4bb3a8" d="M30 85Q47 81 60 89Q73 81 90 85V113Q73 109 60 117Q47 109 30 113Z"/><path fill="none" d="M60 89V117M38 93l13 3M69 96l13-3M38 100l13 3M69 103l13-3"/>':''}
${n===12?'<g fill="#fff" class="think6"><circle cx="94" cy="17" r="3"/><circle cx="103" cy="9" r="5"/><ellipse cx="115" cy="0" rx="16" ry="10"/></g><path class="dots6" d="M108 0h1m5 0h1m5 0h1"/>':''}
${n===10?'<path fill="#ffd256" d="M42 14L34-3L52 5L60-5L68 5L86-3L78 14Z"/>':''}
${[0,1,10].includes(n)?'<path fill="#ffdb67" stroke="none" d="M14 2L17 11L25 14L17 17L14 26L11 17L3 14L11 11ZM104 1L107 10L115 13L107 16L104 25L101 16L93 13L101 10Z"/>':''}
</svg>`}
function poseNames(){return [...labels(),...t('Vitória,Derrota,Analisando,Em repouso|Victoria,Derrota,Analizando,En reposo|Victory,Defeat,Analyzing,Idle').split(',')]}
let posesOf='pibble'
function reactions(who=coachId()){let names=poseNames();posesOf=who
html('#reactions','<div class="row"><h3 class="sp">'+t('Reações: |Reacciones: |Reactions: |Реакции: ')+CAST[who].name+'</h3><button id="closePoses" aria-label="'+t('Fechar|Cerrar|Close|Закрыть')+'">×</button></div><div id="featured">'+dog(13,true,who)+'<b>'+names[13]+'</b></div><div id="poses">'+[0,1,2,3,4,5,6,7,9,8,10,11,12,13].map(n=>'<button data-pose="'+n+'">'+dog(n,true,who)+names[n]+'</button>').join('')+'</div>')
$('#reactions').showModal()}

let openAt=0,game=[],moves=[],idx=0,branch=[],h={},opening='',tab=0,flip=false,depth=C.liveDepth,training=false,shown=false,wrong=false,solved=false,timer,example=false,book=0
let eco=ECO
if(!WEB_RELEASE&&location.protocol=='http:')fetch('/openings.json').then(r=>r.json()).then(data=>{eco=data}).catch(()=>{})
const prefixes=new Set()
for(let line of Object.keys(eco)){let x=line.split(' ');while(x.length){prefixes.add(x.join(' '));x.pop()}}
const side=c=>c=='w'?'white':'black',name=c=>(me===c?t('Você · |Tú · |You · '):'')+esc(h[c=='w'?'White':'Black']|| (c=='w'?t('Brancas|Blancas|White'):t('Pretas|Negras|Black'))),rating=c=>Number(h[c=='w'?'WhiteElo':'BlackElo'])||0
const clock=s=>s==null?'—':Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
function point(c,m,more=false){let end=!more&&c.isGameOver();return {fen:c.fen(),m,end,lines:end?[{v:c.isCheckmate()?(c.turn()=='w'?-C.mateBase:C.mateBase):0,seq:[]}]:[],done:end,d:0}}
function load(pgn,isDemo=false,item=null,chosenSide=null){
if(drill)leaveDrill()
const ch=new Chess();let src=latinMoves(pgn).trim().replace(/^\uFEFF/,'').replace(/\r/g,'').replace(/}\s*{/g,' ');ch.loadPgn(src);let hist=ch.history({verbose:true});if(!hist.length)throw Error()
let comments=new Map(ch.getComments().map(x=>[x.fen,x.comment])),c=new Chess(hist[0].before),headers=ch.getHeaders(),tc=headers.TimeControl?.match(/^(\d+(?:\.\d+)?)(?:\+(\d+(?:\.\d+)?))?$/),base=tc?+tc[1]:null,inc=+(tc?.[2]||0),prev={w:base,b:base},seq='',op='',limit=0,arr=[point(c)]
let standardStart=hist[0].before===new Chess().fen();hist.forEach((m,i)=>{
c.move(m.san);let a=m.color,comment=comments.get(c.fen())||'',get=kind=>stamp(comment.match(new RegExp('\\[%'+kind+'\\s+([\\d:.,]+)\\s*\\]','i'))?.[1]),emt=get('emt'),now=isDemo?prev[a]-3-i*7%31:get('clk')
m.hasClock=now!=null||emt!=null
m.spent=emt??(now!=null&&prev[a]!=null?Math.max(0,+(prev[a]+inc-now).toFixed(3)):null)
if(now==null&&emt!=null&&prev[a]!=null)now=Math.max(0,prev[a]+inc-emt)
m.low=now!=null&&base!=null&&now<base*C.lowClockFraction;prev[a]=now;m.times={...prev}
if(standardStart&&i<C.bookPlies){seq+=(i?' ':'')+m.san;if(prefixes.has(seq))limit=i+1;if(eco[seq])op=eco[seq];m.line=op}
arr.push(point(c,m,i+1<hist.length))})
extra=null;cycle=null;original=src;timed=hist.some(m=>m.hasClock);example=isDemo||!!famousNext;game=arr;moves=hist;h=headers;if((!h.Result||h.Result==='*')&&hist.at(-1)?.san.endsWith('#'))h.Result=hist.at(-1).color==='w'?'1-0':'0-1';book=limit;opening=[h.ECO,h.Opening].filter(Boolean).join(' · ');if(!h.Opening&&op)opening=op
cancelLookup();home=false;endFree();markPlace();document.body.classList.remove('home');rawAcc=recordMeta.get(histID(original))||null;expanded=false;tab=1;me=chosenSide||null;savedRecord=item;if(!item)review=preferredReview();famousTake();legacy=!!item&&!item.analyses?.[review]?.moves?.length;flip=me=='b';begin();if(openAt)tab=0;else autoGuide();go(openAt);openAt=0;cg.redrawAll();window.scrollTo(0,0)}
// Vírgula decimal, menos em inglês. comma recebe texto pronto; decN, número.
const comma=s=>lang===2?String(s):String(s).replace(/(\d)\.(?=\d)/g,'$1,'),decN=(x,n)=>comma(x.toFixed(n))
const cur=()=>branch.at(-1)||game[idx],v=p=>p?.lines[0]?.v,fmt=x=>x==null?'…':Math.abs(x)>=C.mateThreshold?(x<0?'−':'')+'M'+(C.mateBase-Math.abs(x)):(x>=0?'+':'')+decN((x/100),2)
// 22 e 25 só onde há motor completo e computador com folga. Uma partida já salva nessas profundidades continua abrindo.
const reviewList=()=>C.reviewOptions.filter(n=>n<=18||!weak&&!liteOnly&&full||n===review)
function savedReview(){try{let n=+localStorage.getItem('paw.review');return reviewList().includes(n)?n:0}catch{return 0}}
function preferredReview(){return savedReview()||(weak?C.reviewOptions[0]:C.reviewDepth)}
function keepReview(n){try{localStorage.setItem('paw.review',n)}catch{}}
function weakTip(){return weak&&!savedReview()&&review===C.reviewOptions[0]&&!match?'<div id="weakTip"><span>'+t('Análise rápida, menos precisa.|Análisis rápido, menos preciso.|Quick, less accurate analysis.|Быстрый, менее точный анализ.')+'</span><button data-preset="'+C.reviewDepth+'">'+t('Usar Padrão|Usar Estándar|Use Standard')+'</button><button data-preset="'+C.reviewOptions[0]+'">'+t('Manter Rápido|Mantener Rápido|Keep Quick')+'</button></div>':''}
let full=isolated&&!liteOnly,review=preferredReview(),extra=null,failed=false,pool=[],version=0,scanning=true,pass=1,completed=0,elapsed=0,started=0,attempt=null,me=null,arrowMode=(x=>/^[0-5]$/.test(x)?+x:1)((()=>{try{return localStorage.getItem('paw.setas')}catch{}})()),hover=-1,liveJob=null,gameKey='',fallback=false
const visible=p=>extra?.owner===p&&extra.lines.length?extra:p
const SCHEMA_VERSION=3
function migrate(database,from){
if(from<1)for(let name of ['games','positions','history'])if(!database.objectStoreNames.contains(name))database.createObjectStore(name)
if(from<2&&!database.objectStoreNames.contains('meta'))database.createObjectStore('meta')
if(from<3&&!database.objectStoreNames.contains('attempts'))database.createObjectStore('attempts')}
const db=new Promise(resolve=>{try{let r=indexedDB.open('pawchess3',SCHEMA_VERSION);r.onupgradeneeded=e=>migrate(r.result,e.oldVersion);r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();resolve(r.result)};r.onerror=()=>resolve(null)}catch{resolve(null)}})
async function storage(store,key,value){let d=await db;if(!d)return
return new Promise(resolve=>{try{let o=d.transaction(store,value?'readwrite':'readonly').objectStore(store),r=value?o.put(value,key):key?o.get(key):o.getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve()}catch{resolve()}})}
let liteURL
function workerURL(lite){
let blob=(data,type)=>URL.createObjectURL(new Blob([data],{type}))
return full&&!lite?(WEB_RELEASE?WEB_RELEASE.engine+'#'+encodeURIComponent(engineBlob):'stockfish-19.js'):WEB_RELEASE?WEB_RELEASE.lite:(liteURL??=blob('self.fetch=()=>Promise.resolve(new Response(Uint8Array.from(atob('+JSON.stringify(LITE_WASM)+'),c=>c.charCodeAt(0)),{headers:{'+JSON.stringify('Content-Type')+':'+JSON.stringify('application/wasm')+'}}));'+LITE_JS,'text/javascript'))}
// Uma busca longa pode continuar enquanto chega progresso. Um worker morto pode nunca emitir "error".
// Silêncio não prova que ele morreu: com o computador ocupado, uma busca normal passa de 20 s sem linha nova.
// Vencido o prazo, o site pergunta "isready" e só desiste se também não vier resposta. O limite evita uma espera sem fim.
function watch(w,no,ms){
let asked=false,alive=0
let set=x=>{clearTimeout(w.deadline);w.deadline=setTimeout(late,x)}
let late=()=>{if(asked)return w.reject?.(Error('stalled'));asked=true;w.postMessage('isready');set(C.engineReplyMs)}
let arm=()=>{asked=false;alive=0;set(ms)}
arm.alive=()=>{if(asked&&++alive<=C.engineMaxReplies){asked=false;set(ms)}}
w.reject=e=>{release(w);no(e)};arm();return arm}
function release(w){clearTimeout(w.deadline);w.reject=null;w.onmessage=null}
function dispose(w){clearTimeout(w.back);w.reject?.(Error('cancel'));release(w);w.terminate()}
function clearPool(){for(let w of pool)dispose(w);pool=[];liveJob=null;extra=null}
function createWorker(lite=false){
let w=new Worker(workerURL(lite));w.lite=lite;pool.push(w)
w.onerror=w.onmessageerror=()=>w.reject?.(Error('worker'))
w.ready=new Promise((ok,no)=>{
watch(w,no,45000)
w.onmessage=e=>{if(e.data==='uciok'){release(w);ok()}}
w.postMessage('uci')});w.ready.catch(()=>{})
return w}
const workerLimit=()=>full&&!fallback?Math.min(threads,Math.floor(hash/16)):1
// No modo reproduzível o Hash por motor não depende do número de acertos do cache.
const hashPerWorker=()=>Math.floor(hash/(reproducible?workerLimit():Math.max(1,pool.length)))
async function compute(w,p,d,n,count,token,ondata,ms){
await w.ready;if(token!==version||!pool.includes(w))throw Error('cancel')
if(w.preempt)return null
if(reproducible)count=1
let memory=w.lite?16:hashPerWorker(),settings=[count,memory].join('/');w.nodes=0
if(w.settings!==settings){if(full&&!w.lite)w.postMessage('setoption name Threads value '+count);w.postMessage('setoption name Hash value '+memory);w.settings=settings}
return new Promise((ok,no)=>{
let batch=[],level=0,nodes=0,renew=watch(w,no,d||ms||p.limite?30000:90000)
w.onmessage=({data:s})=>{
if(typeof s!='string')return
// Numa posição difícil o motor pode levar mais de 30 s sem linha nova; "info ... currmove" mostra que ele segue vivo.
if(s.startsWith('info '))renew()
else if(s==='readyok')renew.alive()
let r=s.match(/^info depth (\d+).*?multipv (\d+) score (cp|mate) (-?\d+).*? pv (.+)/)
if(r){let [,dep,num,type,x,line]=r;nodes=w.nodes=+(s.match(/ nodes (\d+)/)?.[1]||0)
if(num==1){batch=[];level=+dep}
batch[num-1]={v:(type=='cp'?+x:Math.sign(+x)*(C.mateBase-Math.abs(x)))*(p.fen.includes(' w ')?1:-1),seq:line.trim().split(' ')}
if(ondata&&(num==n||num==1&&level==1))ondata({lines:batch.filter(Boolean),d:level})}
if(s.startsWith('bestmove')){release(w);engineBack();if(match&&batch[0]&&s.split(' ')[1])batch[0].seq=[s.split(' ')[1]];if(!batch.length){if(liveJob?.stopped||w.preempt)return ok(null);return no(Error('empty'))};ok({lines:batch.filter(Boolean),d:level,nodes,done:true})}}
if(reproducible)w.postMessage('ucinewgame')
for(let msg of ['setoption name MultiPV value '+n,'position fen '+p.fen,(p.limite?'go nodes '+p.limite:ms?'go movetime '+ms:d?'go depth '+d:'go infinite')+(p.only?' searchmoves '+p.only.join(' '):'')])w.postMessage(msg)})}
function key(p,d,n,lite){let prefix=reproducible?'clean1-'+(lite?16:hashPerWorker())+'|':''
return prefix+['19.0.2',full&&!lite,d,n,p.fen].join('|')}
function snapshot(p){return {lines:p.lines,d:p.d,done:true}}
function put(p,data){Object.assign(p,data);p.sac=null}
let retried=false,restarting=false
// O aviso de reinício some assim que o motor volta a responder.
function engineBack(){if(restarting){restarting=false;engineNotice()}}
// Avaliações já feitas, por posição, para responder na hora ao explorar. Só ajudam no texto e na nota da variante.
const known=new Map(),place=fen=>fen.split(' ').slice(0,4).join(' ')
function keepSeen(p){if(p.lines.length&&!((known.get(place(p.fen))?.d||0)>p.d)){if(known.size>800)known.clear();known.set(place(p.fen),{lines:p.lines,d:p.d})}}
function options4(prior,m){return [extra?.owner===prior&&(extra.done||extra.d>=C.previewDepth)&&extra,known.get(place(prior.fen)),prior===game[idx]&&moves[idx]&&pair(idx+1)[0],prior].filter(x=>x&&x.lines?.length&&(x.d>0||x.end)).sort((a,b)=>(m?b.lines.some(l=>l.seq[0]===m)-a.lines.some(l=>l.seq[0]===m):0)||b.d-a.d)}
function gradeVariant(p,prior,base,before){p.parentEval={...prior,lines:base.lines,d:base.d,done:!!base.done};p.grade=assess(p.parentEval,p,before,false,idx+branch.length)}
function extend(c,u){
let prior=cur(),before=branch.at(-1)?.grade||stats[idx],m=c.move(u),p=point(c,m),base=options4(prior,m.lan)[0];branch.push(p);p.born=window.performance.now()
let line=base?.lines.find(l=>l.seq[0]===m.lan),seen=known.get(place(p.fen))||game.find(g=>g.lines.length&&g.d>0&&place(g.fen)===place(p.fen))
if(base&&!p.end&&(line||seen)){put(p,line?{lines:[{v:line.v,seq:line.seq.slice(1)}],d:base.d}:{lines:seen.lines,d:seen.d});p.quick=true}
if(base&&(p.end||p.quick))gradeVariant(p,prior,base,before)
else setTimeout(()=>{if(cur()===p&&!p.grade&&!tab&&!home)coach()},520)
return p}
function begin(retry=false){if(drill)return seat();if(free)return restartFree();silence();engineLoading=false;firstLook=null;if(!retry)retried=restarting=false
stop();branch=[];let token=++version;clearPool();failed=false;scanning=true;verifying=deepDone=unverified=false;plan=new Map();pendingDeep.clear();deepBuffer.clear();effort=null;readyTime=0;if(!retry)started=window.performance.now();pass=1;completed=passFrom=0;engineNotice();attempt=null;training=false;cycle=null
for(let p of game){p.report=null;if(!p.end)put(p,{done:false,d:0,lines:[]})}
known.clear();verified={};chosen=new Set();gameKey='r4-'+C.verifyDepth[review]+'-'+key(game[0],review,2)+'|'+moves.map(m=>m.lan).join(' ')
scan(token).catch(e=>recover(e,token))}
// Só neste navegador e só na memória: entra no texto que a pessoa copia ao relatar um problema.
const engineLog=[]
function recover(e,token){if(token!=version||e.message=='cancel')return
engineLog.push([new Date().toTimeString().slice(0,8),e.message.slice(0,60),verifying?'refine':'scan',Math.round((window.performance.now()-started)/1000)+'s',document.visibilityState].join(' '));if(engineLog.length>10)engineLog.shift()
// Invalidar todas as respostas da tentativa anterior antes de abrir outro motor.
version++;clearPool();engineLoading=false
if(retried){
if(verifying){unverified=deepDone=true;pendingDeep.clear();elapsed=(window.performance.now()-started)/1000;engineNotice();conclude()}
else{failed=true;scanning=false;engineNotice();paint()}
return}
retried=restarting=fallback=true;threads=1;hash=16
// Na conferência, manter a rede do resultado já exibido. Na varredura, refazer com o Lite.
if(!verifying)full=false
engineNotice();toast(friendly('restart'))
if(verifying){effort=null;verify(version);paint()}else begin(true)}
async function readPositions(positions,d,n,lite){
let database=await db
if(!database)return []
let store
try{store=database.transaction('positions','readonly').objectStore('positions')}catch{return []}
return Promise.all(positions.map(p=>p.end?snapshot(p):new Promise(resolve=>{let r=store.get(key(p,d,n,lite));r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null)})))}
function progressValue(){
if(failed)return 0
if(!scanning&&!verifying)return 100
if(verifying)return deepDone?100:effort?Math.min(99,100*effort.done/Math.max(1,effort.total)):0
if(downloading())return 100*transfer.loaded/transfer.total
return 100*completed/game.length}
// A faixa é irmã de main, para continuar visível depois de rolar além do tabuleiro.
function working(){
let on=(scanning||verifying&&!deepDone)&&!home&&!match&&!failed,el=$('#working')
document.body.classList.toggle('busy',on);el.hidden=!on
if(!on)return
let pup=custom.pibble!==false&&coachId()
if(el.dataset.pup!==String(pup)){
el.dataset.pup=pup;el.innerHTML=(pup?dog(12,true):'')+'<div><span></span><i class="track"><i></i></i></div>'}
el.querySelector('span').textContent=statusText()
el.querySelector('.track i').style.width=progressValue()+'%'}
function progressOnly(){
working()

if($('#progress div'))$('#progress div').style.width=progressValue()+'%'
let status=$('#analysisStatus');if(status)status.textContent=statusText()}
const downloading=()=>engineLoading&&transfer&&transfer.loaded<transfer.total&&window.performance.now()-transfer.start>700
// Abaixo de 5 s a conta erra mais do que ajuda: a barra já mostra o andamento.
function approx(s){
if(!Number.isFinite(s)||s<5)return ''
if(s<60)return '~'+(s<10?Math.round(s):5*Math.round(s/5))+' s'
let q=15*Math.round(s/15),m=Math.floor(q/60);return '~'+m+' min'+(q%60?' '+q%60+' s':'')}
async function scan(token){
let ticker=setInterval(()=>{if(token!==version||!scanning)clearInterval(ticker);else progressOnly()},1000)
let saved=await famousPack()||await storage('games',gameKey)
if(token!=version)return
let ready=prepareEngine();ready.catch(()=>{})
if(saved){game.forEach((p,i)=>put(p,saved.base[i]));verified={};for(let [i,res] of Object.entries(saved.deep))verified[i]={...game[i],...res};chosen=new Set(saved.ids);return finish()}
for(let [d,n] of [[C.previewDepth,1],[review,2]]){
if(n>1){engineLoading=true;schedule();await ready;if(token!=version)return;engineLoading=false}
pass=n;pace={nodes:0,count:0,first:0,t0:0,own:{},doubts:n>1?[...doubts()]:[]}
let lite=full&&n===1,indices=game.map((p,i)=>i)
let data={},todo=[],copies=new Map(),writes=[]
let hits=await readPositions(indices.map(i=>game[i]),d,n,lite)
if(token!=version)return
indices.forEach((i,k)=>{let p=game[i],res=hits[k]
if(res){data[i]=res;if(n===1)put(p,res);return}
if(!copies.has(p.fen)){copies.set(p.fen,[]);todo.push(i)}copies.get(p.fen).push(i)})
completed=indices.length-todo.reduce((x,i)=>x+copies.get(game[i].fen).length,0);calmPaint()
let size=Math.min(todo.length,workerLimit())
while(pool.length<size)createWorker(lite)
passFrom=completed
await Promise.all(pool.slice(0,size).map(async w=>{
while(todo.length){
let i=todo.shift(),p=game[i],res=await compute(w,p,d,n,1,token)
if(token!=version)throw Error('cancel')
pace.nodes+=res.nodes||0;if(!pace.count++){pace.first=pace.nodes;pace.t0=window.performance.now()}
for(let j of copies.get(p.fen)){data[j]=res;pace.own[j]=res.nodes;if(n===1)put(game[j],res);completed++}
if(n===1)writes.push([key(p,d,n,lite),res]);else storage('positions',key(p,d,n,lite),res)
if(n===1)schedule();else progressOnly()}}))
if(token!=version)return
if(writes.length)db.then(database=>{if(database){let store=database.transaction('positions','readwrite').objectStore('positions');for(let [k,r] of writes)store.put(r,k)}}).catch(()=>{})
if(lite)clearPool()
game.forEach((p,i)=>put(p,data[i]))}
await usable(token)}
let passFrom=0,pace={nodes:0,count:0,first:0,t0:0,own:{},doubts:[]}
// quanto a mais uma posição custa na conferência, por número de linhas pedido
const deepCost=n=>[0,.55,1.5,2.1][n]*1.42**(C.verifyDepth[review]-review)
// lances que vão para a conferência e quantas linhas cada um pede
function doubts(ss=computeStats()){
let m=new Map(),need=(i,n)=>m.set(i,Math.max(n,m.get(i)||0))
for(let s of ss)if(s&&C.verifyClasses.includes(s.k)){
let i=s.i;need(i,1);need(i-1,s.brill[1]?3:2)
if(i>=2&&(s.k===9||ss[i-1]?.peLoss>=C.miss))need(i-2,1)}
return m}
// Segundos até o fim, com a conferência. A velocidade conta a partir da primeira posição pronta, sem o tempo de ligar o motor.
// Posição já vista nesta passada usa o próprio custo: em 7 partidas, o real ficou entre 0,65 e 1,26 do previsto, contra 0,52 a 2,11 pela média.
// 1,35: medido, a conferência costuma passar da conta simples.
function secondsLeft(){
let sec=(window.performance.now()-pace.t0)/1000,rate=(pace.nodes-pace.first)/sec,avg=pace.nodes/pace.count
if(pace.count<Math.max(5,(game.length-passFrom)*.4)||!(rate>0))return 0
let l=pace.doubts.map(([i,n])=>(pace.own[i]||avg)*deepCost(n)),deep=l.length?Math.max(l.reduce((a,b)=>a+b,0),Math.max(...l)*Math.min(l.length,workerLimit()))*1.35:0
return ((game.length-completed)*avg+deep)/rate}
// a partir daqui a tela já vale: a verificação profunda só refina os lances escolhidos
async function usable(token){
let ss=computeStats();plan=doubts(ss)
for(let s of ss)if(s&&C.verifyClasses.includes(s.k))chosen.add(s.i)
for(let i of plan.keys())pendingDeep.add(i)
firstLook={k:ss.map(s=>s?.k),acc:['w','b'].map(c=>percentOf(ss.filter(s=>s&&game[s.i].m.color===c)))}
scanning=false;verifying=true;completed=game.length;readyTime=(window.performance.now()-started)/1000
calmPaint();if(!example&&!legacy)saveReview(true)
pump();await verify(token)}
const pause=ms=>new Promise(r=>setTimeout(r,ms))
function verify(token){return deepScan(token).catch(e=>recover(e,token))}
async function deepScan(token){
let d=C.verifyDepth[review],todo=[],groups=new Map(),active=0
pass=3
for(let [i,n] of plan)if(pendingDeep.has(i)&&!deepBuffer.has(i)){
let g=groups.get(game[i].fen);if(g){g.ids.push(i);g.n=Math.max(g.n,n)}else{groups.set(game[i].fen,g={i,ids:[i],n});todo.push(g)}}
let hits=await Promise.all(todo.map(async g=>(await readPositions([game[g.i]],d,g.n,false))[0]||(!reproducible&&g.n<3?(await readPositions([game[g.i]],d,3,false))[0]:null)))
if(token!=version)return
let keep=(g,res)=>{for(let i of g.ids)deepBuffer.set(i,res)}
todo=todo.filter((g,k)=>{if(hits[k])keep(g,hits[k]);return !hits[k]})
// esforço previsto em nós, corrigido com o que já terminou
for(let g of todo)g.cost=Math.max(2000,(game[g.i].nodes||20000)*deepCost(g.n))
todo.sort((a,b)=>b.cost-a.cost)
let total=todo.reduce((x,g)=>x+g.cost,0),spent=0,guess=0,finished=0,size=Math.min(todo.length,workerLimit()),running=new Map(),t0=window.performance.now()
let measure=()=>{
let k=finished>1?spent/guess:1,run=[...running].map(([w,g])=>({n:w.nodes||0,left:Math.max(g.cost*k-(w.nodes||0),g.cost*k*.12)})),queued=todo.reduce((x,g)=>x+g.cost,0)*k
let done=spent+run.reduce((x,r)=>x+r.n,0),left=queued+run.reduce((x,r)=>x+r.left,0)
effort={rest:todo.length+running.size,done:Math.max(done,effort?.token===token?effort.done/effort.total*(done+left):0),total:done+left||1,token}}
let clock=setInterval(()=>{if(token!==version||!verifying||deepDone)return clearInterval(clock);measure();progressOnly()},1000)
refresh()
while(pool.length<size)createWorker()
await Promise.all(pool.slice(0,size).map(async w=>{
let last
for(;;){
if(token!==version)throw Error('cancel')
if(!todo.length&&!active)return
// quem está explorando tem prioridade: o motor emprestado volta depois
if(w.held||!todo.length){await pause(120);continue}
let next=last==null?-1:todo.findIndex(g=>g.ids.some(i=>i===last-1&&game[i].lines[0].seq[0]===game[last].m?.lan||i===last+1&&game[last].lines[0].seq[0]===game[i].m?.lan))
let g=todo.splice(Math.max(0,next),1)[0],res;last=g.i;active++;running.set(w,g);w.preempt=false
try{let run=compute(w,game[g.i],d,g.n,1,token);w.task=run.catch(()=>{});res=await run}finally{active--;running.delete(w);w.task=null}
if(token!==version)throw Error('cancel')
if(w.preempt||!res){w.preempt=false;todo.unshift(g);continue}
spent+=res.nodes;guess+=g.cost;finished++
keep(g,res);storage('positions',key(game[g.i],d,g.n),res);refresh()}}))
if(token!=version)return
clearInterval(clock);deepDone=true;elapsed=(window.performance.now()-started)/1000
if(training)progressOnly();else conclude()}
function settle(){
if(training||match||!deepBuffer.size)return
for(let [i,res] of deepBuffer){verified[i]={...game[i],...res};pendingDeep.delete(i)}
deepBuffer.clear()}
function conclude(){
settle();if(!unverified&&!retried)storage('games',gameKey,{base:game.map(snapshot),deep:Object.fromEntries([...plan.keys()].map(i=>[i,snapshot(verified[i])])),ids:[...chosen]})
finish()}
// repinta sem atrapalhar clique, arraste, lista aberta ou foco do teclado
let refreshing=null,pressing=false
addEventListener('pointerdown',()=>pressing=true,true);for(let n of ['pointerup','pointercancel','blur'])addEventListener(n,()=>pressing=false,true)
function refresh(){
if(refreshing)return
refreshing=setTimeout(()=>{refreshing=null;if(!verifying||deepDone||training||match)return;if(pressing||$('aside select:focus,aside :focus-visible'))return refresh();calmPaint();keepProgress()},600)}
// Guarda o que está na tela durante a conferência, para o histórico não mostrar um valor mais antigo.
let keptAt=0
function keepProgress(now){
if(!verifying||deepDone||training||match||example||legacy||!stats.length||!now&&window.performance.now()-keptAt<3000)return
keptAt=window.performance.now();saveReview(true)}
addEventListener('pagehide',()=>keepProgress(true))
async function borrow(w){
clearTimeout(w.back);w.held=true
if(w.task){w.preempt=true;w.postMessage('stop');await w.task}
w.preempt=false}
function giveBack(w){clearTimeout(w.back);w.back=setTimeout(()=>w.held=false,350)}

function finish(){
scanning=false;if(!verifying)elapsed=(window.performance.now()-started)/1000;verifying=false;completed=game.length
while(pool.length>1)dispose(pool.pop())
calmPaint()
if(!example&&!legacy)saveReview(unverified)
celebrate()
pump()}
let match=null
function closeMatch(){
if(!match)return
let base=match.bot==='fischer'||match.solta?branch.slice():match.base;match=null;dropMatch();version++;clearPool();branch=base;markMenu();if(verifying&&!deepDone)verify(version)}
function beginMatch(fresh){
if(scanning||!fresh&&cur().end||training)return
let level=+$('#skill').value,side=$('#playSide').value
if(fresh)openFree({side})
$('#details').close();startMatch({level,side})}
// Começa na posição da tela. extra: {level, side, bot, solta}.
function startMatch(extra){
version++;clearPool();stop();cycle=null
let c=new Chess(game[0].fen)
for(let p of [...game.slice(1,idx+1),...branch])c.move(p.m.lan)
match={base:branch.slice(),c,thinking:false,moves:[],...extra};markMenu();flip=extra.side=='b';tab=0;render()}
function playTurn(u){
let m=match.c.move(u);match.moves.push(m);branch.push(point(match.c,m));if(match.alvo)dsCheck(match);saveMatch();render();moveFeedback(cur(),{auto:true})}
async function reply(){
let a=match,token=version
if(!a||a.thinking||a.c.isGameOver())return
if(a.side===a.c.turn()){if(a.treino&&!a.watching&&!needsEngine()){a.watching=clbWatch(a,token).catch(()=>{}).finally(()=>{a.watching=null})}return}
a.thinking=true
try{
if(a.bot==='clube'){await a.watching;if(a.treino&&!needsEngine())await clbWatch(a,token);if(match!==a)return;let u=await clubMove(a,token);if(match!==a||!u)return;a.thinking=false;return playTurn(u)}
if(a.bot==='desafios'){let u=await dsReply(a,token);if(match!==a||!u)return;a.thinking=false;return playTurn(u)}
let known=a.bot&&fischerBookMove(a.c);if(known){await new Promise(r=>setTimeout(r,calm()?0:450));if(match!==a)return;a.thinking=false;return playTurn(uciMove(known))}
let w=pool[0]||createWorker();await w.ready;if(match!==a)return
if(a.bot){w.postMessage('setoption name UCI_LimitStrength value true');w.postMessage('setoption name UCI_Elo value '+FI_ELO)}else w.postMessage('setoption name Skill Level value '+a.level)
let result=await compute(w,cur(),C.playDepth,1,full?threads:1,token)
if(match!==a)return
a.thinking=false;playTurn(result.lines[0].seq[0])}
catch{if(match===a){a.problem=true;paint()}}}
function matchView(){
let c=match.c,last=match.moves.at(-1),over=c.isGameOver()
let msg=match.resigned?t('Você desistiu.|Te rendiste.|You resigned.|Вы сдались.'):match.problem?match.bot==='clube'?t('Não deu para carregar este nível. Confira a internet e toque em Jogar outra.|No se pudo cargar este nivel. Revisa la conexión y toca Jugar otra.|This level could not be loaded. Check your connection and tap Play another.|Не удалось загрузить уровень. Проверьте интернет и нажмите «Сыграть ещё».'):t('Falha do motor|Fallo del motor|Engine error'):over?c.isCheckmate()?t('Xeque-mate|Jaque mate|Checkmate'):t('Empate|Tablas|Draw'):match.side===c.turn()?t('Sua vez|Tu turno|Your turn'):match.bot?t('O bot está pensando…|El bot está pensando…|The bot is thinking…|Бот думает…'):t('Stockfish está pensando…|Stockfish está pensando…|Stockfish is thinking…')
html('.tabs','<b style="padding:16px">'+(match.alvo?t('Desafio |Desafío |Challenge |Испытание ')+(DS.findIndex(x=>x.id===match.alvo)+1)+' · '+t(dsBy(match.alvo).n):match.bot==='clube'?clbName(match.level)+' · '+clbShow(match.level)+(match.estilo?' · '+clbStyleName(match.estilo):''):match.bot?t('Inspirado no Fischer|Inspirado en Fischer|Fischer-inspired|В духе Фишера')+' · '+FI_ELO:'Stockfish 19 · '+t('Nível |Nivel |Level ')+match.level)+'</b>')
if((over||match.resigned)&&match.trilha){match.trilha=false;match.trilhaFim=true;begGameOver()}
html('#content','<div id="coach">'+dog(undefined,false,match.bot==='fischer'||match.bot==='clube'&&clbOf(match.level).livro&&fischerOn()?'fischer':'')+'<div><strong>'+(match.alvo&&!match.problem?dsMessage(match):msg)+'</strong>'+(match.alvo&&!last?'<p>'+dsGoal(dsBy(match.alvo))+'</p>':'')+(last?describe(last):'')+(match.treino&&!over?'<p id="clbFell" class="clbFell" role="status" '+(match.fell?'':'hidden')+'>'+(match.fell?clbFellText():'')+'</p>':'')+(over&&!match.resigned?bookVerdict(c):'')+'</div></div><div class="list"><div class="scroll" style="padding:12px;line-height:2">'+match.moves.map(m=>(m.color=='w'?m.before.split(' ')[5]+'. ':'')+formatMove(m)).join(' ')+'</div></div>')
drawNav('<button data-nav="5" title="'+flipTitle()+'">'+ico('flip')+t('Virar|Girar|Flip')+'</button>')
html('.bottom',bookReturn()+(match.trilhaFim?'<button class="main" data-beg="voltar">'+t('Continuar a trilha|Seguir el camino|Continue the path|Продолжить путь')+'</button>':'')+(match.alvo?dsNext(match):'')+(over?'':clbBarButton())+(over?'':'<button id="resign" '+(match.moves.length?'':'disabled')+'>'+t('Desistir|Rendirse|Resign|Сдаться')+'</button>')+'<button id="again">'+t('Jogar outra|Jugar otra|Play another|Сыграть ещё')+'</button>'+(match.moves.length>1?'<button id="analyzeMatch" class="'+(over?'main':'')+'">'+t('Analisar esta partida|Analizar esta partida|Analyze this game|Анализировать партию')+'</button>':'')+'<button class="'+(over&&match.moves.length>1?'':'main')+'" id="leaveMatch">'+(free?t('Sair da partida|Salir de la partida|Leave the game|Выйти из партии'):t('Voltar à revisão|Volver a la revisión|Return to review'))+'</button>')
html('footer','');html('#badge','');cg.setAutoShapes([])
for(let el of document.querySelectorAll('.clock'))el.textContent='—'}
function resignMatch(){
let a=match;if(!a||a.c.isGameOver())return
detail(t('Desistir da partida?|¿Rendirse?|Resign the game?|Сдать партию?'),'<div class="row"><button class="main" id="resignYes">'+t('Desistir|Rendirse|Resign|Сдаться')+'</button><button id="resignNo">'+t('Continuar jogando|Seguir jugando|Keep playing|Играть дальше')+'</button></div>')
$('#resignNo').onclick=()=>$('#details').close()
$('#resignYes').onclick=()=>{$('#details').close();if(match!==a)return;a.resigned=true;a.thinking=false;a.c.isGameOver=()=>true;version++;clearPool();render()}}
// Leva a partida jogada para a análise completa, com o lado e o resultado certos.
function analyzeMatch(){
let a=match;if(!a||a.moves.length<2)return
let c=a.c,win_=a.resigned?(a.side==='w'?'b':'w'):c.isCheckmate()?(c.turn()==='w'?'b':'w'):null,mine=myName()||t('Você|Tú|You|Вы'),bot=a.alvo?'Stockfish 19':a.bot==='clube'?clbName(a.level)+' · '+clbShow(a.level)+(a.estilo?' · '+clbStyleName(a.estilo):''):a.bot?t('Bot inspirado no Fischer|Bot inspirado en Fischer|Fischer-inspired bot|Бот в духе Фишера'):'Stockfish 19 · '+a.level,now=new Date()
let set=(k,v)=>c.setHeader?c.setHeader(k,v):c.header(k,v)
set('Event',a.alvo?DS_EVENT:'Chesstelier');set('Date',dayKey(now).replaceAll('-','.'));set('White',a.side==='w'?mine:bot);set('Black',a.side==='b'?mine:bot);set('Result',win_?win_==='w'?'1-0':'0-1':c.isGameOver()&&!a.held?'1/2-1/2':'*')
if(a.resigned)set('Termination',(a.side==='w'?'White':'Black')+' resigned')
let pgn=c.pgn();closeMatch();enterGame({pgn,site:'pgn',pick:a.side,checked:true})}
function chooseMatch(){
let opts=Array.from({length:C.skillMax+1},(_,i)=>i).map(i=>'<option '+(i==C.defaultSkill?'selected':'')+'>'+i+'</option>').join('')
detail(t('Jogar contra o motor|Jugar contra el motor|Play the engine'),'<p class="row">'+t('Nível|Nivel|Level')+'<select id="skill">'+opts+'</select><select id="playSide"><option value="w">'+colorWord('w')+'</option><option value="b">'+colorWord('b')+'</option></select></p>'+(cur().fen===START?'<button id="beginMatch" class="main">'+t('Jogar|Jugar|Play')+'</button>':'<div class="gameMenu"><button id="newMatch" class="main">'+t('Nova partida|Nueva partida|New game|Новая партия')+'</button>'+(cur().end?'':'<button id="beginMatch">'+t('Continuar desta posição|Continuar desde esta posición|Continue from this position|Продолжить с этой позиции')+'</button>')+'</div>')+'<p class="mut">'+t('Prefere um adversário que erra como gente?|¿Prefieres un rival que se equivoca como una persona?|Prefer an opponent that errs like a person?|Хотите соперника, который ошибается как человек?')+' <button class="txtBtn" data-clb="abre">'+clubName()+'</button></p>')
$('#playSide').value=cur().fen.split(' ')[1]}


// Enquanto a pessoa pensa: as três linhas desta posição e, depois, as do próximo erro.
const foreseen=new Map()
function foresee(){
let l=quizRun?.list||errors,i=l.indexOf(idx+1),next=!drill&&i>=0?l[i+1]||null:null
for(let k of [idx+1,next]){if(!k)continue;let [a]=pair(k);if(a?.done&&!a.end&&a.lines.length<3&&!foreseen.has(a.fen)&&new Chess(a.fen).moves().length>a.lines.length)return a}
return null}
const needsEngine=()=>full&&WEB_RELEASE&&!engineBlob
function pump(){if(editing||lesson)return;if(match){if(needsEngine()&&match.treino&&clbOf(match.level).net){let a=match;prepareEngine().then(()=>{if(match===a)pump()},()=>{});reply()}else if(!(match.bot==='clube'&&clbOf(match.level).net)&&needsEngine())prepareEngine().then(()=>{dsTick();pump()},()=>{if(match){match.problem=true;paint()}});else reply();return}
if(home||scanning||failed)return
if(training&&attempt&&!attempt.ready){
// O que a análise já calculou responde na hora, sem motor.
let b=cur(),[a]=pair(idx+1)
if(game[idx+1].m.lan===b.m.lan){put(b,snapshot(pair(idx+1)[1]));return gradeAttempt()}
let l=[...a.lines,...foreseen.get(a.fen)||[]].find(l=>l.seq[0]===b.m.lan);if(l){put(b,{lines:[{v:l.v,seq:l.seq.slice(1)}],d:a.d,done:true});return gradeAttempt()}
if(b.end)return gradeAttempt()}
if(needsEngine()){let token=version;prepareEngine().then(()=>{if(free)freeDownload();pump()},e=>recover(e,token));return}
let owner=cur(),practice=training&&attempt&&!attempt.ready,early=training&&!attempt&&!shown?foresee():null
if(early)owner=early
let variant=branch.length&&!training,n=early?3:practice?2:variant?Math.max(2,pvWanted()):pvWanted(),d=early?early.d:practice?pair(idx+1)[0].d:depth
if(liveJob){if(tab!==0||liveJob.owner!==owner||liveJob.n!==n||liveJob.d!==d||!n||training&&!practice&&!early){liveJob.stopped=true;liveJob.w.postMessage('stop')}return}
if(!n||owner.end||training&&!practice&&!early||tab!==0&&!variant){extra=null;if(variant&&owner.end&&!owner.grade){owner.parentEval=branch.at(-2)||game[idx];if(owner.parentEval.lines.length){owner.grade=assess(owner.parentEval,owner,stats[idx],false,idx+branch.length);paint();feedbackReady(owner,owner.grade.k)}}if(practice&&owner.end)gradeAttempt();return}
if(extra?.owner===owner&&extra.done&&extra.n===n&&extra.target===d)return
let w=pool[0]||createWorker(),token=version,job=liveJob={owner,n,d,w}
let obj={owner,fen:owner.fen,m:owner.m,lines:[],d:0,n,target:d}
extra=obj
;(async()=>{
let live=async(p,depth,ondata)=>{
if(verifying)await borrow(w)
if(token!==version)throw Error('cancel')
return job.stopped?null:compute(w,p,depth,n,full&&!verifying?threads:1,token,ondata)}
let res=d?await storage('positions',key(owner,d,n)):null
if(token!=version)return
if(variant&&!job.stopped&&!owner.grade){
// Primeira resposta curta; a busca completa vem em seguida e corrige se for preciso.
let prior=branch.at(-2)||game[idx],before=branch.at(-2)?.grade||stats[idx]
let brief=async p=>{if(verifying)await borrow(w);if(token!==version)throw Error('cancel');return job.stopped?null:compute(w,p,0,1,full&&!verifying?threads:1,token,null,C.briefMs)}
let base=options4(prior,owner.m.lan)[0]||await brief(prior),first=base&&!job.stopped?res||await brief(owner):null
if(token!=version)return
if(first&&!job.stopped){put(owner,{lines:first.lines,d:first.d});owner.quick=true;gradeVariant(owner,prior,base,before);calmPaint();feedbackReady(owner,owner.grade.k)}}
if(variant&&!job.stopped){
let prior=branch.at(-2)||game[idx],level=d||review,old=prior.d===level&&prior.done?prior:await storage('positions',key(prior,level,n))
if(!old&&!job.stopped){old=await live(prior,level);if(!job.stopped)storage('positions',key(prior,level,n),old)}
if(old&&!job.stopped)owner.parentEval={...prior,...old}}
if(token!=version)return
if(!job.stopped&&!res){res=await live(owner,d,data=>{if(!job.stopped&&!practice&&!early){put(obj,data);if(variant&&!d&&data.d>=review&&owner.parentEval){owner.grade=assess(owner.parentEval,obj,stats[idx],false,idx+branch.length);coach();feedbackReady(owner,owner.grade.k)}updateLive()}})
if(!job.stopped&&d)storage('positions',key(owner,d,n),res)}
if(token!=version)return
liveJob=null;giveBack(w)
if(job.stopped){extra=null;return pump()}
if(early){foreseen.set(early.fen,res.lines);extra=null;return pump()}
put(obj,res);keepSeen(obj)
if(practice){put(owner,res);gradeAttempt()}else{if(branch.length||free){put(owner,res);owner.quick=false;if(owner.parentEval)owner.grade=assess(owner.parentEval,owner,branch.at(-2)?.grade||stats[idx],false,idx+branch.length)}calmPaint();if(owner.grade)feedbackReady(owner,owner.grade.k)}
})().catch(e=>recover(e,token))}
function downloadText(){
let x=transfer,left=(x.total-x.loaded)/(x.loaded/(window.performance.now()-x.start))/1000,mb=n=>Math.round(n/1e6)
return t('Baixando o motor, só na primeira vez|Descargando el motor, solo la primera vez|Downloading the engine, first time only')+' · '+mb(x.loaded)+t(' de | de | of ')+mb(x.total)+' MB'+(approx(left)?' · '+approx(left):'')}
function statusText(){
if(failed)return friendly('wasm')
if(verifying){
if(deepDone)return t('Conferência pronta. Ela aparece quando você sair do treino.|Verificación lista. Aparecerá al salir del entrenamiento.|Check finished. It will show when you leave practice.')
if(liveJob&&pool.length===1)return t('Resultado pronto · conferência em pausa enquanto você explora|Resultado listo · verificación en pausa mientras exploras|Result ready · check paused while you explore')
// Uma posição difícil sozinha pode dobrar o tempo: aqui vale o número exato do que falta, não um palpite.
let n=effort?.rest
return t('Resultado pronto · refinando dúvidas|Resultado listo · afinando dudas|Result ready · refining doubts|Результат готов · уточняем спорное')+(n?' · '+(n>1?t('faltam |faltan ||осталось ')+n+t('|| left|'):t('falta 1|falta 1|1 left|осталось 1')):'')}
if(unverified)return t('Resultado disponível sem a conferência final|Resultado disponible sin la verificación final|Result available without the final check')
if(!scanning)return t('Análise concluída em |Análisis completado en |Analysis completed in ')+decN(elapsed,1)+' s'
if(downloading())return downloadText()
if(engineLoading&&pass==1)return t('Resultado provisório pronto · carregando o motor completo|Resultado provisional listo · cargando el motor completo|Provisional result ready · loading the full engine')
let eta=pass>1?approx(secondsLeft()):''
return (pass==1?t('Prévia · notas provisórias|Vista previa · notas provisionales|Preview · provisional scores|Предпросмотр · оценки предварительные'):t('Analisando · notas provisórias|Analizando · notas provisionales|Analyzing · provisional scores|Анализ · оценки предварительные'))+(eta?' · '+eta:'')}
let queued=false
function schedule(){if(!queued){queued=true;setTimeout(()=>{queued=false;if(scanning&&pass>1)progressOnly();else calmPaint()},160)}}
function san(p,line){let c=new Chess(p.fen),a=[];for(let u of line.slice(0,9)){try{a.push(c.move(u).san)}catch{break}}return a}
// Selo do rei deitado na casa de quem perdeu. Vale para todos os tabuleiros: o mate sai da posição; a desistência, dos dados da partida (cg.fall).
const FALL_SEAL='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#E0321C"/><g fill="#fff" transform="rotate(-14 12 12)"><path d="M2.900 10.900h1.700V9h2.100v1.900h2v2.200h-2V15H4.600v-1.900H2.900z"/><path d="M16.200 8.700 11.400 6.100C8 4.700 6.700 8.300 8.700 12c-2 3.700-.7 7.300 2.700 5.900l4.800-2.600z"/><rect x="17.100" y="6.700" width="3" height="10.600" rx="1"/></g></svg>'
const kingSquare=(c,color)=>{for(let row of c.board())for(let x of row)if(x&&x.type==='k'&&x.color===color)return x.square}
function resignedKing(){
if(match||lesson||free||drill||editing||training||branch.length||!moves.length||idx!==moves.length||!/^(1-0|0-1)$/.test(h.Result||''))return null
let end=String(h.Termination||'');if(!/resign|desist|abandono|rendi/i.test(end)&&!/^normal$/i.test(end.trim()))return null
let c=new Chess(cur().fen);return c.isGameOver()?null:kingSquare(c,h.Result==='1-0'?'b':'w')}
function Chessground(el,cfg){
let api=RawBoard(el,cfg),set=api.set,all=api.redrawAll,fen=cfg?.fen
let show=()=>{
el.querySelector('.fall')?.remove();let sq=api.fall
if(!sq&&fen?.includes(' '))try{let c=new Chess(fen);if(c.isCheckmate())sq=kingSquare(c,c.turn())}catch{}
let box=el.querySelector('cg-container');if(!sq||!box)return
let col=sq.charCodeAt(0)-97,row=8-sq[1];if(api.state.orientation==='black'){col=7-col;row=7-row}
box.insertAdjacentHTML('beforeend','<i class="fall" role="img" aria-label="'+t('Rei derrotado|Rey derrotado|Defeated king|Поверженный король')+'" style="left:'+(col+.94)*12.5+'%;top:'+(row+.06)*12.5+'%">'+FALL_SEAL+'</i>')}
let shapes=api.setAutoShapes;api.state.drawable.brushes.dica={key:'dica',color:MARK_SITE,opacity:1,lineWidth:10}
api.setAutoShapes=l=>shapes(l.map(s=>s.brush==='green'&&!s.dest?{...s,brush:'dica'}:s))
api.set=c=>{if(c.fen!=null)fen=c.fen;set(c);show()};api.redrawAll=()=>{all();show()}
let off=null,gone=api.destroy;queueMicrotask(()=>{off=watchMarks(el)});api.destroy=()=>{off?.();gone()}
if(!cfg?.viewOnly)byKeyboard(el,api)
show();return api}
const madeBy=()=>t('Criado por|Creado por|Created by|Автор:')+' Eduardo Visnevski'
let cg=Chessground($('#cg'),{animation:{duration:210,enabled:!calm()},movable:{free:false,rookCastle:false,events:{after:play}},premovable:{enabled:false},disableContextMenu:true,drawable:{enabled:true,visible:true}})
;[1,.78,.59,.43,.3].forEach((opacity,i)=>cg.state.drawable.brushes['rank'+i]={key:'rank'+i,color:'#18a65d',opacity,lineWidth:14-2*i})
cg.state.drawable.brushes.focus={key:'focus',color:'#18a65d',opacity:1,lineWidth:18}
function quiz(f){
if(attempt)return
let c=new Chess(game[idx].fen),m=c.move(f)
attempt={p:point(c,m),ready:false};branch=[attempt.p];moveFeedback(cur(),{pending:true});render()}
function gradeAttempt(){
let b=attempt.p,a=pair(idx+1)[0],m=b.m,sign=m.color=='w'?1:-1
let s=classify(idx+1,null,b),loss=a.lines[0].seq[0]==m.lan?0:s.loss/100
solved=loss<=C.excellent;shown=true;wrong=!solved;quizMark(solved)
Object.assign(attempt,{ready:true,k:s.k,loss,sign});drillAnswer(solved,true)
render();feedbackReady(b,s.k)}
function explain(){
if(!attempt.ready)return t('Analisando sua ideia…|Analizando tu idea…|Analyzing your idea…')
let {p,sign}=attempt,s=classify(idx+1,null,p)
if(solved)return trainingPurpose(p.m,p.lines[0]?.seq||[])+' '+t('Acertou! Avaliação para você |¡Acertaste! Evaluación para ti |Correct! Evaluation for you ')+fmt(v(p)*sign)
attempt.square=s.trade.hit?.to
return t('Sua chance de um bom resultado caiu de |Tu probabilidad de un buen resultado bajó de |Your chance of a good result fell from ')+Math.round(s.before*100)+t('% para |% a |% to ')+Math.round(s.after*100)+'%. '+advice(s,p.m,pair(idx+1)[0],p,true)}
function quizButtons(){
let btn=(id,s)=>'<button id="'+id+'">'+t(s)+'</button>'
let a=attempt||lastAttempt
return (attempt?refBtns():'')+'<div class="practice-actions">'+btn('retry','Tentar de novo|Reintentar|Try again')+(a?.ref==null&&a?.ready&&a.p.lines[0].seq.length&&!solved?btn('refute','Mostrar a refutação|Mostrar refutación|Show refutation'):'')+(attempt?btn('best','Ver melhor lance|Ver mejor jugada|View best move'):btn('playBest','Jogar este lance|Jugar esta jugada|Play this move'))+(attempt?.ready||shown?btn('explore','Mover as peças|Mover las piezas|Move the pieces|Подвигать фигуры'):'')+'</div>'}
function colorWord(c){return c=='w'?t('Brancas|Blancas|White'):t('Pretas|Negras|Black')}
const pieceWord=p=>t('peão,cavalo,bispo,torre,dama,rei|peón,caballo,alfil,torre,dama,rey|pawn,knight,bishop,rook,queen').split(',')['pnbrqk'.indexOf(p)]
function describe(m,command=false){
if(lang===3){let who=m.color==='w'?'Белые':'Чёрные';return !command&&m.captured?who+' берут '+RU_PIECES[m.captured][0]+' на '+m.to+'.':(command?'Сыграйте ':who+' играют ')+RU_PIECES[m.piece][2]+' с '+m.from+' на '+m.to+'.'}
let pt=m.piece=='q'||m.piece=='r'?'a ':'o ',es=m.piece=='q'||m.piece=='r'?'la ':'el '
let piece=t(pt+'|'+es+'|the ')+pieceWord(m.piece),who=m.color=='w'?t('As brancas|Las blancas|White'):t('As pretas|Las negras|Black')
if(!command&&m.captured)return who+t(' capturam | capturan | captures ')+t(('qr'.includes(m.captured)?'a ':'o ')+'|'+('qr'.includes(m.captured)?'la ':'el ')+'|the ')+pieceWord(m.captured)+t(' em | en | on ')+m.to+'.'
return (command?t('Mova |Mueve |Move '):who+t(' movem | mueven | moves '))+piece+t(' de | de | from ')+m.from+t(' para | a | to ')+m.to+'.'}
function histID(pgn){
let id=pgn.match(/chess\.com\/(?:analysis\/)?game\/live\/([a-z0-9-]+)/i)?.[1];if(id)return 'cc:'+id
id=pgn.match(/lichess\.org\/(?:game\/)?([a-zA-Z0-9]{8})/i)?.[1];if(id)return 'li:'+id
let hash=2166136261,second=5381;for(let c of pgn.replace(/^\uFEFF/,'').trim().replace(/\s+/g,' ')){hash=Math.imul(hash^c.charCodeAt(0),16777619);second=(Math.imul(second,33)^c.charCodeAt(0))>>>0}return 'pgn:'+(hash>>>0).toString(16).padStart(8,'0')+second.toString(16).padStart(8,'0')}
function localDate(tags,time){let date=tags.UTCDate||tags.Date,stamp=date?.replaceAll('.','-')+'T'+(tags.UTCTime||'12:00:00')+'Z'
return new Date(Date.parse(stamp)||time||Date.now()).toLocaleDateString(locale(),{year:'numeric',month:'2-digit',day:'2-digit'})}
function resultWord(result,side){return !side||result=='*'?result:result=='1/2-1/2'?t('Empate|Tablas|Draw'):(result=='1-0')==(side=='w')?t('Vitória|Victoria|Win'):t('Derrota|Derrota|Loss')}
function tagsOf(pgn){return Object.fromEntries([...pgn.matchAll(/^\[(\w+) "(.+)"\]/gm)].map(x=>[x[1],x[2]]))}
async function historyList(){
let rows=(await storage('history')||[]).sort((a,b)=>b.time-a.time),seen=new Set()
historyRows=rows.filter(x=>{let key=histID(x.pgn);if(seen.has(key))return false;seen.add(key);return true})
updateFolders();return historyHtml()}
function precisionInfo(r){
let data=r.analyses[r.review],tags=tagsOf(r.pgn),s=data.appSummary
let rows=['white','black'].map((k,i)=>{
let a=s[k],n=data.moves.filter(x=>x.color===k[0]).length
return '<p><b>'+colorWord(k[0])+' · '+esc(i?tags.Black:tags.White)+'</b><br>'+n+t(' lances| jugadas| moves')+' · '+(s.accuracyMethod==='lichess'?'Lichess':t('Estimada|Estimada|Estimated'))+' '+(Number.isFinite(a?.accuracy)?decN(a.accuracy,5)+'%':'—')+' · Lichess '+(Number.isFinite(a?.lichess)?decN(a.lichess,5)+'%':'—')+'</p>'}).join('')
detail(t('Precisão|Precisión|Accuracy')+' · '+esc(r.review),rows+'<p>'+t('A estimativa é a média dos pontos por categoria, com bônus para erros seguidos. A métrica Lichess usa as mudanças de chance de vitória. A lista arredonda para uma casa decimal.|La estimación es la media de puntos por categoría, con bonificación por errores seguidos. Lichess usa los cambios de probabilidad de victoria. La lista redondea a un decimal.|The estimate averages category scores with a bonus for consecutive mistakes. The Lichess metric uses changes in win probability. The list rounds to one decimal place.')+'</p>')}
function bestMove(){return new Chess(game[idx].fen).move(pair(idx+1)[0].lines[0].seq[0])}
function refute(action='play'){
stop();let a=attempt,seq=a.p.lines[0].seq
if(action=='play'){branch=[a.p];a.ref=0}
function step(){if(a!==attempt||!training||a.ref>=seq.length){stop();return}
let c=new Chess(cur().fen),m=c.move(seq[a.ref++]);branch.push(point(c,m));if(a.ref===seq.length)stop();render();moveFeedback(cur(),{auto:true})}
if(action=='pause'){paint();return}
if(action!='step')timer=setInterval(step,C.refutationMs)
step()}
function refBtns(){let i=attempt.ref
if(i==null)return ''
return '<div class="row">'+(i<attempt.p.lines[0].seq.length?'<button id="pause">'+(timer?t('Pausar|Pausar|Pause'):t('Continuar|Continuar|Resume'))+'</button><button id="step">'+t('Passo|Paso|Step')+'</button>':'')+'<button id="repeat">'+t('Repetir|Repetir|Replay')+'</button></div>'}

const exploreDepths=[6,8,10,12,14,16,18,20,22,24,26,30,0]
function setDepth(d){depth=d;extra=null;paint();pump()}
const lineControls=()=>'<div class="row lineRow">'+depthParts()+'</div>',depthControls=()=>'<div class="row lineRow">'+depthParts()+'</div>'
// O motor calcula o que for preciso para as linhas e para as setas; cada uma mostra só o que foi escolhido.
const pvWanted=()=>Math.max(1,lines,arrowMode),blindEval=()=>!!free&&!lines
function linePicker(){
return '<div class="nLinhas" role="group" aria-label="'+t('Quantas linhas mostrar|Cuántas líneas mostrar|How many lines to show|Сколько линий показать')+'"><span>'+t('Linhas|Líneas|Lines|Линии')+'</span>'+[0,1,2,3,4,5].map(n=>'<button aria-pressed="'+(shownLines()===n)+'" data-lines="'+n+'">'+n+'</button>').join('')+'</div>'}
function depthParts(){
return '<label class="inline">'+t('Prof.|Prof.|Depth')+' <select id="exploreDepth">'+exploreDepths.map(d=>'<option value="'+d+'" '+(d==depth?'selected':'')+'>'+(d||'∞')+'</option>').join('')+'</select></label><button id="deeper" '+(scanning||!depth||depth>=30?'disabled':'')+'>'+t('Analisar mais fundo|Analizar más a fondo|Go deeper')+'</button><label class="inline">'+t('Setas|Flechas|Arrows')+' <select id="arrowMode" style="padding:4px;font-size:12px">'+t('Nenhuma,Só a melhor,2 melhores,3 melhores,4 melhores,5 melhores|Ninguna,Solo la mejor,2 mejores,3 mejores,4 mejores,5 mejores|None,Best only,Best 2,Best 3,Best 4,Best 5|Нет,Только лучшая,2 лучшие,3 лучшие,4 лучшие,5 лучших').split(',').map((s,i)=>'<option '+(i===arrowMode?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'}
function drawRanks(){
let p=visible(cur()),shapes=[]
if(arrowMode&&!training&&!scanning&&tab===0)p.lines.slice(0,Math.max(arrowMode,shownLines())).forEach((l,i)=>{let u=l.seq[0]
if(u&&(i<arrowMode||hover===i))shapes.push({orig:u.slice(0,2),dest:u.slice(2,4),brush:hover===i?'focus':'rank'+i,label:{text:String(i+1)}})})
if(training&&attempt?.square)shapes.push({orig:attempt.square,brush:'red'})
if(training&&attempt?.ref){let m=cur().m;shapes=[{orig:m.from,dest:m.to,brush:'rank0'}]}
if(training&&shown&&!attempt){let u=bestMove().lan;if(u)shapes.push({orig:u.slice(0,2),brush:'rank0'},{orig:u.slice(2,4),brush:'rank0'},{orig:u.slice(0,2),dest:u.slice(2,4),brush:'rank0'})}
for(let s of shapes.filter(s=>s.label)){let group=shapes.filter(g=>(g.label||g.numbered)&&g.dest==s.dest)
if(group.length>1){let x=50+(group.indexOf(s)-(group.length-1)/2)*19
s.customSvg={center:'dest',html:'<circle cx="'+x+'" cy="18" r="10" fill="'+arrowInk()+'"/><text x="'+x+'" y="24" font-size="17" text-anchor="middle" fill="'+inkFor(arrowInk())+'">'+s.label.text+'</text>'};delete s.label;s.numbered=true}}
cg.setAutoShapes(shapes)}
document.addEventListener('change',e=>{if(e.target.id=='exploreDepth')setDepth(+e.target.value);if(e.target.id=='focusSide')focusSide=+e.target.value;if(e.target.id=='arrowMode'){arrowMode=e.target.selectedIndex;keep('paw.setas',arrowMode);extra=null;drawRanks();pump()}})
document.addEventListener('mouseover',e=>{let row=e.target.closest('.pv'),n=row?+row.dataset.rank:-1;if(n!==hover){hover=n;drawRanks()}})


function play(a,b){let c=new Chess(cur().fen),f=a+b
if(c.get(a).type=='p'&&/[18]/.test(b)){html('#promo','<div class="row">'+[...'qrbn'].map((p,i)=>'<button data-prom="'+f+p+'">'+'♕♖♗♘'[i]+'</button>').join('')+'</div>');$('#promo').showModal();return}tryMove(f)}
function tryMove(f){if(match){if(match.c.turn()==match.side)playTurn(f);return}if(training)return quiz(f)
if(lesson)return lessonMove(f)
if(!branch.length&&moves[idx]?.lan==f&&!training)return go(idx+1)
training=false;stop();let c=new Chess(cur().fen);extend(c,f);tab=0;moveFeedback(cur(),{pending:!cur().grade});render()}
function stop(){clearInterval(timer);timer=null;if(playing&&!playStepping)playOff()}
function go(i,auto=false,jump=false){raceEnd(false);let oldIdx=idx;lastAttempt=null;attempt=null;cycle=null;if(!auto)stop();idx=Math.max(0,Math.min(moves.length,i));branch=[];training=shown=wrong=solved=false;render();if(oldIdx!==idx)moveFeedback(cur(),{auto,jump})}
function render(){if(racing())return;raceSettling=false;if(editing){editorBoard();return paint()}syncFree();let p=cur(),c=new Chess(p.fen),dests=new Map()
if(!p.end&&(!match||match.side===c.turn())&&!(training&&(attempt||shown))&&(!lesson||lessonTurn()))for(let m of c.moves({verbose:true}))dests.set(m.from,[...dests.get(m.from)||[],m.to])
cg.fall=resignedKing();cg.set({fen:p.fen,orientation:flip?'black':'white',turnColor:side(c.turn()),check:c.inCheck(),lastMove:p.m?[p.m.from,p.m.to]:undefined,movable:{color:side(c.turn()),dests},drawable:{shapes:[]}})
paint(true);pump()}
let stats=[],errors=[],arrows=true,paintedTab=-1
const hide=()=>training&&!shown
let style=0,notation=0,coords=0
function options(id,title,list,index){return '<label>'+t(title)+'<select id="'+id+'">'+t(list).split(',').map((x,i)=>'<option value="'+i+'" '+(index==i?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'}
// Torre, cavalo, bispo, dama e rei em cada idioma.
const PIECE_LETTERS=[...'TCBDR|TCADR|RNBQK'.split('|').map(s=>[...s]),['Л','К','С','Ф','Кр']],pieceLetters=()=>PIECE_LETTERS[notation?notation-1:lang]
function formatMove(m,c){
let san=typeof m=='string'?m:m.san,sideColor=c||m.color,alphabet=pieceLetters()
return esc(san).replace(/(^|=)([RNBQK])/g,(_,prefix,p)=>{
let i='RNBQK'.indexOf(p)
return prefix+(style?'<span class="cg-wrap mini"><piece class="'+side(sideColor)+' '+['rook','knight','bishop','queen','king'][i]+'"></piece></span>':alphabet[i])})}
const openings=[
['Sicilian Defense: Modern Variations','Defesa Siciliana, variantes modernas','Defensa siciliana, variantes modernas'],
['Sicilian Defense: Najdorf Variation','Defesa Siciliana, variante Najdorf','Defensa siciliana, variante Najdorf'],
['Sicilian Defense: Dragon Variation','Defesa Siciliana, variante do Dragão','Defensa siciliana, variante del Dragón'],
['Sicilian Defense','Defesa Siciliana','Defensa siciliana'],['Philidor Defense','Defesa Philidor','Defensa Philidor'],
['Italian Game','Abertura Italiana','Apertura italiana'],['French Defense','Defesa Francesa','Defensa francesa'],['English Opening','Abertura Inglesa','Apertura inglesa'],
['Scandinavian Defense','Defesa Escandinava','Defensa escandinava'],['Caro-Kann Defense','Defesa Caro-Kann','Defensa Caro-Kann'],['Ruy Lopez','Abertura Espanhola','Apertura española'],['London System','Sistema Londres','Sistema Londres'],
['Four Knights Game','Abertura dos Quatro Cavalos','Apertura de los cuatro caballos'],['Scotch Game','Abertura Escocesa','Apertura escocesa'],['Vienna Game','Abertura Vienense','Apertura vienesa'],['Pirc Defense','Defesa Pirc','Defensa Pirc'],['Dutch Defense','Defesa Holandesa','Defensa holandesa'],
["Queen's Gambit Declined","Gambito da Dama Recusado","Gambito de dama declinado"],["Queen's Gambit Accepted","Gambito da Dama Aceito","Gambito de dama aceptado"],["Queen's Gambit","Gambito da Dama","Gambito de dama"],["King's Gambit","Gambito do Rei","Gambito de rey"],["King's Indian Defense","Defesa Índia do Rei","Defensa india de rey"],["King's Pawn Game","Abertura do Peão do Rei","Apertura de peón de rey"],["Queen's Pawn Game","Abertura do Peão da Dama","Apertura de peón de dama"]]
// Com um lance, vale o nome que a abertura já tinha ali: 1.e4 sozinho ainda não é Siciliana.
function openingName(m){
let text=(m?m.line:opening)||t('Abertura desconhecida|Apertura desconocida|Unknown opening')
let code=text.match(/^[A-E]\d\d · /)?.[0]||''
return esc(m||opening?code+translateOpening(text.slice(code.length)):text)}
function rules(){
let pct=x=>comma(+(x*100).toFixed(2))+'%',range=(a,b)=>pct(a)+' – '+pct(b)
return [
t('Melhor ou perda até |Mejor o pérdida hasta |Best or loss up to ')+pct(C.excellent)+t('. Sacrifício líquido de |. Sacrificio neto de |. Net sacrifice of ')+C.pieceCost+t(' pontos, ou | puntos, o | points, or ')+C.exchangeCost+t(' pela qualidade ou abaixo de | por la calidad o por debajo de | for the exchange or below ')+C.beginner+t('. Até |. Hasta |. Up to ')+C.exchangePlies+t(' lances. Sem bloqueio de xeque ou recaptura. PE final ≥ | medias jugadas. Sin bloqueo de jaque ni recaptura. PE final ≥ | plies. No check block or recapture. Final EP ≥ ')+pct(C.brilliantMin)+t(', alternativa sem sacrifício abaixo de |, alternativa sin sacrificio inferior al |, non-sacrifice alternative below ')+pct(C.brilliantMaxBefore)+t('. No final, só o lance único.|. En el final, solo jugada única.|. In the endgame it must be unique.'),
t('Posição em disputa |Posición disputada |Undecided position ')+range(C.decidedLow,C.decidedHigh)+t('. Melhor com diferença de |. Mejor con diferencia de |. Best with a gap of ')+pct(C.uniqueGap)+' ('+pct(C.beginnerGap)+' < '+C.beginner+')'+t(' ou recuperação após erro do rival ≥ | o recuperación tras error rival ≥ | or recovery after opponent loss ≥ ')+pct(C.miss)+' (<'+pct(C.equal)+' → ≥'+pct(C.winning)+', <'+pct(C.losing)+' → ≥'+pct(C.recover)+').',
t('Primeira escolha do motor.|Primera opción del motor.|Top engine choice.'),
'≤ '+pct(C.excellent),'> '+pct(C.excellent)+' – '+pct(C.good),t('Sequência no banco local de aberturas.|Secuencia en el libro local.|Sequence in the local opening book.'),
'> '+pct(C.good)+' – '+pct(C.inaccuracy),'> '+pct(C.inaccuracy)+' – '+pct(C.mistake)+t(' ou perda maior sem material ou mate.| o pérdida mayor sin material ni mate.| or a larger loss without material loss or mate.'),
'> '+pct(C.mistake)+t(' com perda de material ou mate forçado.| con pérdida de material o mate forzado.| with material loss or forced mate.'),
t('Após erro do rival ≥ |Tras error del rival ≥ |After an opponent mistake ≥ ')+pct(C.miss)+t(', deixa escapar |, deja escapar |, drops below ')+pct(C.winning)+t(' e perde ao menos | y pierde al menos | and loses at least ')+pct(C.missLoss)]}
// over: janela só de leitura, por cima de tudo. A página ou o treino de baixo fica como estava.
function detail(title,body,over){html(over?'#over':'#details','<div class="row"><strong class="sp">'+title+'</strong><button id="dismiss" aria-label="'+t('Fechar|Cerrar|Close|Закрыть')+'">×</button></div>'+body);if(!over)return showDetail();let el=$('#over');if(!el.open)el.showModal();el.scrollTop=0}
function help(){
detail(t('Como funciona|Cómo funciona|How it works'),hereHelp()+guideButtons()+helpFold(t('Onde fica cada coisa|Dónde está cada cosa|Where everything is'),placeList(Object.keys(PLACES())))+tips()+helpFold(t('Classes de lance|Clases de jugada|Move categories'),'<p>'+t('A perda compara os pontos esperados antes e depois do lance, levando em conta o rating. A precisão estimada usa a nota de cada classe.|La pérdida compara los puntos esperados antes y después, según el rating. La precisión estimada usa la nota de cada clase.|Loss compares expected points before and after a move, adjusted for rating. Estimated accuracy uses each category score.')+'</p>'+rules().map((s,k)=>'<div class="row">'+mark(k)+'<b>'+labels()[k]+' · '+C.classScore[k]+'</b></div><p>'+s+'</p>').join('')+'<p>'+t('Quando a mesma pessoa comete erros ou capivaradas em turnos seguidos, a partir do segundo deslize a nota de cada lance recebe |Si la misma persona comete errores o errores graves en turnos consecutivos, desde el segundo fallo se añaden |When a player makes mistakes or blunders on consecutive turns, each move from the second slip onward gets ')+C.streakBonus+t(' pontos extras para reduzir a penalização repetida.| puntos a cada nota para reducir la penalización repetida.| extra points to limit repeated penalties.')+'</p>',hereKey()==='analise'),true)}
function why(g){
if(!g)return
let pct=x=>decN((x*100),1)+'%',flags={0:[g.brill,t('Perda pequena;Sacrifício real;Posição saudável;Sem alternativa esmagadora;Condição de final|Pérdida pequeña;Sacrificio real;Posición sana;Sin alternativa decisiva;Condición de final|Small loss;Real sacrifice;Sound position;No crushing alternative;Endgame condition')],1:[g.great,t('Posição em disputa;Lance único ou recuperação|Posición disputada;Jugada única o recuperación|Undecided position;Unique move or recovery')],9:[g.miss,t('Erro anterior;Vantagem clara;Perda suficiente;Vantagem desperdiçada|Error anterior;Ventaja clara;Pérdida suficiente;Ventaja perdida|Previous mistake;Clear advantage;Sufficient loss;Advantage missed')]}[g.k]
detail(labels()[g.k],(explainNow(g)||'<p class="lesson">'+($('#coach p')?.innerHTML||'')+'</p>')+learnFrom(g)+deepButton()+'<details class="how"><summary>'+t('Detalhes técnicos|Detalles técnicos|Technical details')+'</summary><p>'+t('Pontos esperados|Puntos esperados|Expected points')+' '+pct(g.before)+' → '+pct(g.after)+'</p><p>'+t('Perda|Pérdida|Loss')+' '+pct(g.peLoss)+' · '+t('Posição|Puesto|Rank')+' '+(g.rank?'#'+g.rank:t('fora das linhas|fuera de las líneas|outside the lines'))+' · '+t('Prof. |Prof. |Depth ')+g.d+'</p><p>'+rules()[g.k]+'</p>'+(flags?flags[1].split(';').map((s,i)=>'<p>'+(flags[0][i]?'✓ ':'✗ ')+s+'</p>').join(''):'')+'</details>')}
function advice(g,m,a,b,secret=false){
if(!fischerCoach())return adviceText(g,m,a,b,secret)
let u=a?.lines[0]?.seq[0];return fischerAdvice(g,m,a,b,!secret&&u&&g.rank!==1?new Chess(a.fen).move(uciMove(u)):null,adviceText(g,m,a,b,secret),shownLine(m))}
// A linha que o painel do motor mostra agora para a posição depois deste lance.
const gameResult=()=>h.Result&&h.Result!=='*'?h.Result:'',shownLine=m=>{let p=cur();return p?.fen===m.after?visible(p)?.lines?.[0]?.seq||null:null}
let saidLine=''
const lineKey=()=>(visible(cur())?.lines?.[0]?.seq||[]).slice(0,3).join(' ')
function adviceText(g,m,a,b,secret){
let rival=me&&m.color!==me,hit=g.trade.hit
if(m.san.includes('#'))return t('Xeque-mate. A partida terminou.|Jaque mate. La partida terminó.|Checkmate. The game is over.')
if(g.k==5)return (m.line?openingName(m)+'. ':'')+(teach(g,m,a,b,secret,null,shownLine(m))||(m.san==='c5'&&/Sicilian/.test(m.line)?t('As pretas disputam o centro pela coluna c.|Las negras luchan por el centro desde la columna c.|Black contests the center from the c-file.'):t('Este lance segue a teoria da abertura.|Esta jugada sigue la teoría de apertura.|This follows opening theory.')))
let lesson=a&&b?teach(g,m,a,b,secret,branch.length>1?branch.at(-2).m:branch.length?game[idx].m:game[idx-1]?.m,shownLine(m)):'';if(lesson)return lesson
if(g.k==0)return t('O sacrifício de material mantém uma boa posição.|El sacrificio de material mantiene una buena posición.|The material sacrifice preserves a good position.')
if(g.k==1)return g.unique?t('Só este lance se destaca das alternativas.|Solo esta jugada destaca entre las alternativas.|This is the only move that stands out.'):t('O lance aproveita o erro anterior e muda o equilíbrio.|La jugada aprovecha el error anterior y cambia el equilibrio.|This exploits the last mistake and shifts the balance.')
if(g.k==9&&g.idea?.captured)return (rival?t('O adversário deixou passar uma captura.|El rival dejó pasar una captura.|The opponent missed a capture.'):t('Havia uma captura melhor.|Había una captura mejor.|There was a stronger capture.'))+' '+describe(g.idea)
if(g.k==9)return t('A chance de converter a vantagem passou. Veja a ideia.|Se escapó la oportunidad de convertir la ventaja. Mira la idea.|The chance to convert the advantage slipped away. See the idea.')
if(g.mate)return t('Isso permite xeque-mate em |Esto permite mate en |This allows checkmate in ')+(C.mateBase+g.y)+(C.mateBase+g.y===1?t(' lance.| jugada.| move.'):t(' lances.| jugadas.| moves.'))
if(g.k>=6&&hit&&g.trade.net<0){
let square=hit.isEnPassant()?hit.to[0]+hit.from[1]:hit.to
let ignored=new Chess(m.before).isAttacked(square,hit.color)&&m.to!==square
return (rival?t('O adversário deixou uma peça em risco.|El rival dejó una pieza en peligro.|The opponent left a piece at risk.'):ignored?t('A ameaça não foi resolvida.|La amenaza sigue presente.|The threat was left unanswered.'):t('Uma peça ficou em risco.|Una pieza quedó en peligro.|A piece was left at risk.'))+' '+describe(hit)}
if(g.k>=6&&g.trade.hit&&m.to!==g.trade.hit.to&&new Chess(m.before).isAttacked(g.trade.hit.to,g.trade.hit.color))return t('A ameaça permaneceu.|La amenaza se mantuvo.|The threat remained.')+' '+describe(g.trade.hit)
if(g.k>=6)return t('A posição piorou. Confira a alternativa do motor.|La posición empeoró. Mira la alternativa del motor.|The position got worse. Check the engine alternative.')
if(g.k==2)return t('Esse era o melhor lance.|Era la mejor jugada.|That was the best move.')
return g.after>=C.winning?t('A vantagem continua.|Se mantiene la ventaja.|The advantage holds.'):g.after>=C.recover?t('A posição continua em disputa.|La posición sigue en disputa.|The position remains contested.'):t('A posição ainda exige cuidado.|La posición aún exige cuidado.|The position still needs care.')}
function coach(){
saidLine=lineKey()
let p=cur(),g=branch.length?p.grade:stats[idx],k=g?.k
function bubble(icon,title,msg,small=''){html('#coach',moveHead()+dog(icon)+'<div><strong>'+mark(icon)+title+'</strong><p>'+msg+'</p>'+small+'</div>');bigTalk()}
if(training&&attempt?.ref)return bubble(null,t('Refutação|Refutación|Refutation')+' · '+attempt.ref+'/'+attempt.p.lines[0].seq.length,describe(p.m)+(p.m.san.includes('#')?t(' Xeque-mate!| ¡Jaque mate!| Checkmate!'):''),'<small>'+formatMove(p.m)+'</small>')
if(attempt&&training)return bubble(attempt.k,labels()[attempt.k]||'…',explain(),'<small>'+formatMove(attempt.p.m)+'</small>')
if(training)return shown?bubble(2,labels()[2],describe(bestMove(),true)+' '+trainingPurpose(bestMove(),pair(idx+1)[0].lines[0].seq.slice(1))):bubble(null,t('Sua vez!|¡Tu turno!|Your turn!'),t('Encontre o melhor lance.|Encuentra la mejor jugada.|Find the best move.'))
if(free&&!p.m)return bubble(null,p.end?t('Fim da partida|Fin de la partida|Game over'):t('Vez das |Turno de |To move: ')+colorWord(p.fen.split(' ')[1]),p.end?t('Não há lances possíveis nesta posição.|No hay jugadas posibles en esta posición.|There are no legal moves in this position.'):t('Jogue pelos dois lados no tabuleiro e veja a avaliação de cada lance.|Juega con ambos bandos en el tablero y mira la evaluación de cada jugada.|Play both sides on the board and see how each move is rated.'))
if(!p.m)return bubble(null,openingName(),name('w')+' ('+(rating('w')||'—')+') × '+name('b')+' ('+(rating('b')||'—')+')'+(gameResult()?' · '+esc(gameResult()):''))
if(!g)return bubble(null,formatMove(p.m),branch.length?capital(joined(purposes(p.m)))+'.':t('Analisando…|Analizando…|Analyzing…'),branch.length?'<small>'+t('avaliando…|evaluando…|evaluating…')+'</small>':'')
let a=branch.length?p.parentEval:pair(idx)[0],best=a?.lines[0]?.seq[0]
let extra=branch.length?' · '+t('Perda |Pérdida |Loss ')+decN(g.loss,1)+'%'+(p.quick?' · '+t('conferindo|verificando|checking'):''):''
bubble(k,labels()[k]+(!branch.length&&provisional(idx)?provTag():''),advice(g,p.m,a,branch.length?p:pair(idx)[1]),'<small>'+formatMove(p.m)+extra+(best&&g.rank!==1?' · '+labels()[2]+' '+formatMove(new Chess(a.fen).move(best)):'')+'</small><div class="row"><button id="why">'+t('Por quê?|¿Por qué?|Why?')+'</button>'+(best?'<button id="idea">'+t('Ver a ideia|Ver la idea|See idea')+'</button>':'')+'<button id="askCoach">'+t('Perguntar|Preguntar|Ask')+'</button>'+(simpleGloss()?glossButton(p.m,(branch.length?p:pair(idx)[1])?.lines?.[0]?.seq):'')+'</div>')}
const simpleGloss=()=>{let c=me||cur().m?.color;return (rating(c)||C.ratingBase)<C.beginner}

function updateLive(){if(racing())return
// O motor trocou de linha: a frase do treinador troca junto, sem perder o foco do teclado.
if(!training&&!scanning&&!match&&!lesson&&!drill&&!tab&&cur().m&&$('#coach p')&&lineKey()!==saidLine){let f=document.activeElement?.closest?.('#coach')&&document.activeElement.id;coach();if(f)document.getElementById(f)?.focus({preventScroll:true})}
let p=visible(cur()),x=match?.treino?match.bar??null:hide()?null:v(p),percent=x==null?50:Math.min(95,Math.max(5,win(x)))
$('.bar div').style.cssText='height:'+percent+'%;'+(flip?'top:0':'bottom:0')
$('.bar span').style.cssText=((x<0)!=flip?'top:6px':'bottom:6px')+';color:'+(x<0?'white':'#181a20')
$('.bar span').textContent=x==null?'·':Math.abs(x)>C.mateThreshold?fmt(Math.abs(x)):decN((Math.abs(x)/100),1)
let s=training&&attempt?.ready?attempt:branch.length?cur().grade:stats[idx],m=training&&attempt?attempt.p.m:p.m,tag=''
if((!training&&s)||(training&&attempt?.ready)){



tag=mark(s.k);let col=m.to.charCodeAt(0)-97,row=8-Number(m.to[1])
$('#badge').style.cssText='left:'+((flip?7-col:col)+.94)*12.5+'%;top:'+((flip?7-row:row)+.06)*12.5+'%'}
drawRanks();html('#badge',tag);mxMark()

if($('#chartTitle .mint'))$('#chartTitle .mint').textContent=fmt(x)
drawScore(training||hide()||blindEval()?null:x)
if(!$('#lines'))return
$('#d').textContent=failed?t('Falha|Fallo|Failed'):p.end?'':(p.d||0)+'/'+(p.target===0?'∞':p.target||p.d||(scanning?(pass===1?C.previewDepth:review):depth||'∞'))
html('#lines',training||scanning?'':p.lines.slice(0,shownLines()).filter(l=>l.seq.length).map((l,n)=>'<div class="pv" data-rank="'+n+'"><b>'+(n+1)+'</b><b class="score '+(l.v<0?'neg':'')+'">'+fmt(l.v)+'</b>'+san(p,l.seq).map((m,i)=>'<button data-pv="'+n+','+i+'">'+formatMove(m,(p.fen.includes(' w ')!==(i%2===1))?'w':'b')+'</button>').join('')+'</div>').join(''))
}
function turns(time){
let out='',max=Math.max(1,...moves.map(m=>m.spent||0))
for(let i=1;i<game.length;i++){let m=game[i].m,black=m.color=='b'
if(i==1||!black)out+='<div class="turn"><small>'+m.before.split(' ')[5]+'.</small>'+(black?'<div></div>':'')
out+='<button data-i="'+i+'" class="'+(idx==i?'on':'')+'" title="'+clock(m.times[m.color])+'">'+formatMove(m)+(time?'':markAt(i))+'<span class="sp">'+(timed&&m.spent!=null?'<i style="width:'+100*m.spent/max+'%;'+(m.low?'background:#ff806e':'')+'"></i>':'')+'</span><small class="'+(m.low?'low':'')+'">'+(timed?duration(m.spent):'')+'</small></button>'
if(black||i==moves.length)out+='</div>'}
return out}
// Marcadores a menos de 24 px um do outro se cobririam: fica o mais grave, e os outros viram ponto na linha.
let graphShown=new Set()
function graphMarks(w){
let gap=w*24/Math.max(200,$('#graph').clientWidth||360);graphShown=new Set()
for(let k of [8,9,7,0,1])stats.forEach((s,i)=>{if(s?.k===k&&![...graphShown].some(j=>Math.abs(i-j)<gap))graphShown.add(i)})}
function graph(){
let w=moves.length,X=i=>1000*i/w,Y=p=>100-win(v(p)),paths='',last=-1
let run=''
function finish(){if(run)paths+='<path fill="var(--graphFill,#dde5ef)" d="'+run+' V100Z"/>';run=''}
game.forEach((p,i)=>{if(v(p)==null){finish();return}run+=(run?' L'+X(i)+' ':'M'+X(i)+' 100 V')+Y(p)});finish()
html('#graph','<svg viewBox="0 0 1000 100" preserveAspectRatio="none" style="background:var(--graphBg,#39424f)">'+paths+'<path stroke="var(--graphLine,#8792a2)" stroke-dasharray="6 5" d="M0 50H1000"/><path class="now" stroke="var(--red,var(--mint))" stroke-width="4" d="M'+X(idx)+' 0v100"/></svg>'+(hide()||graphMarks(w)?'':stats.map((s,i)=>s?graphShown.has(i)?'<i class="sl" style="left:clamp(11px,'+X(i)/10+'%,calc(100% - 11px))">'+mark(s.k)+'</i>':'<i style="left:'+X(i)/10+'%;top:'+Math.max(6,Math.min(94,Y(game[i])))+'%;background:'+colors[s.k]+'"></i>':'').join(''))+'<output hidden></output>')
html('#chartTitle','<small>'+t('Claro: vantagem das brancas|Claro: ventaja de las blancas|Light: White is ahead|Светлое: перевес белых')+'</small><div class="sp"></div><small>'+Math.ceil(moves.length/2)+t(' lances| jugadas| moves')+'</small>');mxReport()}
// Lista de lances: quem está no fim continua no fim quando o texto do treinador ou as linhas do motor mudam a altura.
const listAt=new WeakMap(),listH=new WeakMap(),listEnd=e=>!!e&&(listAt.get(e)??false)
const listSize=new ResizeObserver(l=>{for(let {target:e} of l){listH.set(e,e.clientHeight);if(listAt.get(e))e.scrollTop=e.scrollHeight}})
function listWatch(e){listH.set(e,e.clientHeight);let left=h=>e.scrollHeight-h-e.scrollTop,see=()=>listAt.set(e,e.scrollTop>0&&(left(e.clientHeight)<3||Math.abs(left(listH.get(e)))<3));see();e.addEventListener('scroll',see,{passive:true});listSize.disconnect();listSize.observe(e)}
// O motor redesenha o painel sozinho; no meio de uma rolagem isso cortaria o movimento. Ele espera a pessoa parar, até 3 s.
let rolledAt=-1e4,calmWait=null
for(let k of ['wheel','touchmove','scroll'])document.addEventListener(k,e=>{if(e.target.closest?.('#content'))rolledAt=window.performance.now()},{capture:true,passive:true})
function calmPaint(since=window.performance.now()){
clearTimeout(calmWait);calmWait=null;let now=window.performance.now()
if(now-rolledAt<300&&now-since<3000){calmWait=setTimeout(calmPaint,120,since);return}
paint()}
function paint(jump=false){if(home||!game.length)return;if(racing()||raceSettling){stats=computeStats();return}let lastPup=$('#dog');document.body.classList.toggle('sparring',!!match);document.body.classList.toggle('comBarra',!!match?.treino)
if(verifying){settle();if(deepDone&&!training&&!match){conclude();return}}
stats=computeStats();errors=stats.filter(s=>s&&me&&game[s.i].m.color==me&&(s.k>=7||C.includeInaccuracy&&s.k==6)).map(s=>s.i)
let old=$('.scroll')?.scrollTop||0,wasEnd=listEnd($('.scroll')),pc=scanning?Math.floor(100*completed/game.length):100
for(let c of ['w','b']){
let m=game[idx].m,tm=!timed?null:m?.times[c]??(!m&&/^\d+/.test(h.TimeControl)?parseInt(h.TimeControl):null)
html((c=='w')!=flip?'#botP':'#topP','<div class="avatar '+(c=='w'?'whiteA':'')+'">'+(playerFace(c)||'♟')+'</div><div class="who2"><div><b class="cut">'+name(c)+'</b><small>'+(rating(c)||'')+'</small></div>'+takenBy(c)+' </div><div class="sp"></div><div '+(tm==null?'hidden ':'')+'class="clock '+(tm!=null&&tm<parseInt(h.TimeControl)*C.lowClockFraction?'low':'')+'">'+ico('clock')+clock(tm)+'</div>')}
soundButtons()
working()
let rev=reviewing();document.body.classList.toggle('rev',rev);document.body.classList.toggle('quiz',!!drill);if(rev)document.body.dataset.aba=tab;bigSync();markMenu();figRow()
if(match){matchView();return}if(editing){editorView();return}if(free){freeView();return}if(lesson){lessonView();return}
let tabNames=t('Lances,Resumo,Insights|Jugadas,Resumen,Insights|Moves,Summary,Insights').split(',')
html('.tabs',[1,0,2].map(i=>'<button data-tab="'+i+'" aria-pressed="'+(tab==i)+'" class="'+(tab==i?'active':'')+'">'+ico(['review','chart','bulb'][i])+tabNames[i]+'</button>').join(''))
document.body.classList.toggle('provisional',scanning)
let progress='<div id="progress"><div style="width:'+progressValue()+'%"></div></div><small id="analysisStatus" role="status" style="display:block;text-align:center;padding:3px">'+statusText()+'</small>'+(tab===1?weakTip():'')
html('#content',tab?progress+'<div class="list"><div class="scroll">'+(tab==1?summary():insights()+'<div id="times"><h4>'+t('Uso do tempo|Uso del tiempo|Time usage')+'</h4><p style="padding:0 15px" class="mut">'+(timed?t('Tempo gasto · vermelho indica apuro de tempo|Tiempo usado · rojo indica apuro de tiempo|Time spent · red means time trouble'):noClock())+'</p>'+turns(true)+'</div>')+'</div></div>':
'<div id="coach"></div><div id="engine"><div class="row" style="margin-bottom:6px"><i class="dot"></i><b>Stockfish 19.0.2'+(full?'':' Lite')+'</b><small id="d"></small><div class="sp"></div>'+linePicker()+'<button id="gear" aria-label="Stockfish"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 7h5m4 0h11M2 17h11m4 0h5"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/></svg>'+'</button></div><div class="row lineRow"><button id="allMoves">'+allTitle()+'</button><button id="mapOpen">'+mapTitle()+'</button><button id="idealOpen">'+idTitle()+'</button></div><div id="lines"></div><button id="moreLines" aria-expanded="'+document.body.classList.contains('maisLinhas')+'">'+moreLinesText()+'</button></div>'+progress+'<div class="row" id="opening">'+ico('book')+'<span class="cut">'+openingName()+'</span>'+(ecoText()?ask('eco',t('Código da abertura|Código de la apertura|Opening code')):'')+'<div class="sp"></div><b>'+esc(gameResult())+'</b></div><div class="list"><div class="scroll">'+(hide()?'':(timed?'':'<p class="mut notice">'+noClock()+'</p>')+turns(false))+'</div></div><div id="branch">'+(branch.length&&!training?'<button data-back="0">↩ '+t('Linha principal|Línea principal|Main line')+'</button>'+branch.map((p,i)=>'<button data-back="'+(i+1)+'">'+formatMove(p.m)+'</button>').join(''):'')+'</div>')
if(!tab)coach()
if(tab===2)$('#times').insertAdjacentHTML('beforeend','<h4>'+t('Dados da partida|Datos de la partida|Game facts')+'</h4>'+gameInfo())
let on=$('.turn .on'),want=tab?paintedTab===tab?old:0:jump&&on?null:old;$('.scroll').scrollTop=old
if(tab)$('.scroll').scrollTop=paintedTab===tab?old:0;paintedTab=tab;if(jump&&on&&!tab)$('.scroll').scrollTop=on.offsetTop-$('.scroll').clientHeight/2+20
drawNav([['first',0],['left',1],['right',3],['last',4]].map(([n,i])=>'<button data-nav="'+i+'" title="'+t('Ir para o primeiro lance,Lance anterior,,Próximo lance,Ir para o último lance|Ir a la primera jugada,Jugada anterior,,Jugada siguiente,Ir a la última jugada|Go to the first move,Previous move,,Next move,Go to the last move|К первому ходу,Предыдущий ход,,Следующий ход,К последнему ходу').split(',')[i]+'">'+ico(n)+'</button>'+(i===1?playButtons():'')).join('')+speedButton()+(training?'':'<button id="nextKey">'+t('Próxima virada|Siguiente giro|Next turning point|Следующий перелом')+'</button>'))
html('.bottom',quizBar()+tourBar()+(tab===1?'<button class="main" id="startReview">'+t('Começar revisão|Empezar revisión|Start review')+'</button>':'')+counter()+(training&&(attempt||shown)?quizButtons():'')+'<button class="main" id="'+(sideMissing()?'askSide':'train')+'" '+(failed||scanning||!sideMissing()&&(!errors.length||training&&attempt&&!attempt.ready)?'disabled':'')+'>'+ico('retry')+(training?shown?quizLast()?t('Ver resumo|Ver resumen|See summary|Итог'):t('Próximo erro|Siguiente error|Next mistake'):t('Revelar resposta|Mostrar respuesta|Reveal answer'):(sideMissing()?t('Escolha seu lado para rever seus erros|Elige tu color para revisar tus errores|Choose your side to review your mistakes|Выберите свой цвет, чтобы разобрать ошибки'):!scanning&&!errors.length?t('Sem erros seus para rever|Sin errores tuyos para revisar|No mistakes of yours to review'):stats[errors[0]]?.k==6?t('Rever imprecisões|Revisar imprecisiones|Review inaccuracies'):t('Rever meus erros|Revisar mis errores|Review my mistakes'))+(errors.length?' ('+errors.length+')':pc==100?'':' · '+pc+'%'))+'</button>')
if(drill){$('#engine').style.display=drill.answered?'':'none';html('.tabs',drillTop());html('.bottom',drillBar());$('#coach>div')?.insertAdjacentHTML('beforeend','<small class="drillStory">'+drillStory()+'</small>')}
if(tab) $('.tabs').insertAdjacentHTML('beforeend','<button id="summaryGear" style="flex:0.25" aria-label="Stockfish"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 7h5m4 0h11M2 17h11m4 0h5"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/></svg></button>');html('footer',(example&&!famous?t('Demonstração · tempos simulados|Ejemplo · tiempos simulados|Demo · simulated clocks')+' &nbsp; · &nbsp; ':'')+'← → Home End · '+t('Espaço|Espacio|Space|Пробел')+' · F · 1 2 3 · N · R &nbsp; · &nbsp; <button id="about">'+t('Sobre e licenças|Acerca de y licencias|About & licenses')+'</button>')
famousBar();talk()
if(lastPup&&$('#dog')?.classList.value===lastPup.classList.value)$('#dog').replaceWith(lastPup);graph();updateLive()
// Avisos e botões podem encolher a lista depois do desenho: a posição volta com a altura final.
if(want!=null&&$('.scroll')&&Math.abs($('.scroll').scrollTop-want)>1)$('.scroll').scrollTop=want
if($('.scroll')&&want!=null){if(wasEnd&&want)$('.scroll').scrollTop=1e6;listWatch($('.scroll'))}}
// Só troca os botões quando mudam: o dedo pode estar em cima deles.
let navShown=''
function drawNav(s){if(s!==navShown||!$('nav').children.length){navShown=s;html('nav',s)}playMark()}
function nav(n){
if(n==5){flip=!flip;render();return}
if(n==2)return playToggle()
if(free&&!match){freeNav(n);return}if(lesson)return
if(n==1&&!training&&branch.length){branch.pop();render();return}
go([0,idx-1,0,idx+1,moves.length][n],false,n===0||n===4)}
let appearance='original',scheme='auto'
try{let was=localStorage.getItem('paw.appearance'),auto=matchMedia('(prefers-color-scheme: light)').matches?'apple':'current',own={};scheme=localStorage.getItem('paw.scheme')||scheme
try{own=JSON.parse(localStorage.getItem('paw.custom'))||{}}catch{}
appearance=was||appearance
// Antes da 7.36 o tema automático também ficava gravado. Só quem estava nele, sem mudar cor nem fonte, passa ao original; o visual antigo fica guardado em Meu estilo.
if(was&&!localStorage.getItem('paw.identity')&&was===auto&&scheme==='auto'&&!['accent','bg','surface','text','font','radius','graphBg','graphFill','graphLine'].some(k=>own[k]!=null)){appearance='original';if(!localStorage.getItem('paw.meu'))localStorage.setItem('paw.meu',JSON.stringify({base:was,scheme}))}
localStorage.setItem('paw.identity','1')}catch{}
let boardChoice='auto'
try{boardChoice=localStorage.getItem('paw.board')||'auto'}catch{}
function chooseLook(){
if(!LOOKS.includes(appearance))appearance='original'
if(!['auto','light','dark'].includes(scheme))scheme='auto'
try{localStorage.setItem('paw.appearance',appearance);localStorage.setItem('paw.scheme',scheme)}catch{}
applyTheme();if(!home)requestAnimationFrame(()=>cg.redrawAll())}
function language(){chooseLook();betaText();for(let el of document.querySelectorAll('[data-keys]'))el.setAttribute('aria-label',boardHelp())
document.documentElement.lang=['pt-BR','es','en','ru'][lang]
customizeLabels();langLabels();logoLabel();drawMenu()
$('#help').title=t('Como funciona|Cómo funciona|How it works');html('#open',ico('upload')+t('Nova partida|Nueva partida|New game'))
html('#upload',ico('upload')+t('Arquivo|Archivo|File'));html('#load',t('Analisar|Analizar|Analyze'))
$('textarea').placeholder=t('Cole PGN, link ou ID de partida…|Pega PGN, enlace o ID de partida…|Paste PGN, game link or ID…')}

$('#lang').onchange=e=>setLang(e.target.selectedIndex)
$('#open').onclick=()=>entrance()

$('#close').onclick=()=>$('#modal').close()
$('#upload').onclick=()=>pressIt($('input[type=file]'))
$('input[type=file]').onchange=async e=>{if(e.target.files[0])$('textarea').value=await e.target.files[0].text();e.target.value=''}
$('textarea').addEventListener('input',e=>{if(e.target.value.length>40)warmEngine()})
$('#load').onclick=()=>{let link=parseLink($('textarea').value.trim());if(link)return search(false,link);try{importChoice($('textarea').value);$('#modal').close()}catch(e){$('#err').textContent=friendly('pgn')}}
$('#promo').oncancel=()=>render()
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b){let row=e.target.closest('.pv');if(row)row.querySelector('button')?.click();return}let d=b.dataset
if(b.id=='playHere')chooseMatch()
if(b.id=='beginMatch'||b.id=='newMatch')beginMatch(b.id=='newMatch')
if(b.id=='leaveMatch'){let to=match?.solta&&match.bot;closeMatch();if(to){leaveForHome();arrive(to)}else render()}
if(d.category)jumpCategory(d.category[0],+d.category.slice(1))
if(d.step&&cycle)jumpCategory(cycle.c,cycle.k,+d.step)
if(b.id=='search'||b.id=='refresh')search(false,null,true)
if(b.id=='searchMonth')search()
if(d.source)setSource(d.source)
if(b.id=='moreGames'){shownGames+=30;drawLists()}
if(d.note)pickNote(+d.note)
if(d.game!=null)importNow(remote[+d.game].pgn,null,remote[+d.game])
if(b.id=='lastGame')search(true)
if(b.id=='history')showHistory()
if(d.history!=null){$('#details').close();let item=historyRows[+d.history];if(item.rawAcc)recordMeta.set(histID(item.pgn),item.rawAcc);review=C.reviewOptions.includes(item.review)?item.review:C.reviewDepth;openAt=+d.ply||0;importNow(item.pgn,item)}
if(d.lines!=null){lines=+d.lines;keep('paw.linhas',lines);extra=null;hover=-1;paint();pump();$('[data-lines="'+d.lines+'"]')?.focus({preventScroll:true})}
if(b.id=='quitQuiz'){go(idx);return}
if(b.id=='nextDrill')return nextDrill()
if(b.id=='quitDrill')return quitDrill()
if(b.id=='yardBack')return visit('quintal')
if(d.walk)return startStep(+d.walk)
if(d.yard)return yardAction(d.yard)
if(b.id=='retry'||b.id=='best'){stop();lastAttempt=b.id=='best'?attempt:null;if(lastAttempt)lastAttempt.ref=null;attempt=null;branch=[];extra=null;wrong=solved=false;shown=b.id=='best';if(shown){quizMark(false);drillAnswer(false)}render();talk()}
if(b.id=='playBest'){shown=false;quiz(bestMove().lan)}
if(b.id=='refute'||b.id=='repeat'){attempt=attempt||lastAttempt;refute()}
if(b.id=='pause')refute(timer?'pause':'resume')
if(b.id=='step')refute('step')
if(d.nav!=null)nav(+d.nav)
if(d.i)go(+d.i)
if(d.tab!=null){tab=+d.tab;if(tab&&training){go(idx)}else{paint(true);pump()}if(!tab)talk()}
if(d.back){branch.length=+d.back;render()}
if(d.prom){$('#promo').close();tryMove(d.prom)}
if(d.pv){cycle=null;let [n,i]=d.pv.split(',').map(Number),c=new Chess(cur().fen);training=false;stop();for(let u of visible(cur()).lines[n].seq.slice(0,i+1))extend(c,u);moveFeedback(cur(),{pending:!cur().grade});render()}

if(b.id=='askSide')chooseOwner({...identity,pgn:original,aqui:true})
if(b.id=='train'){cycle=null;
if(hide()){shown=true;quizMark(false);drillAnswer(false);paint();talk();return}
stop();if(!training||!quizRun?.list.includes(idx+1))quizRun={list:training&&errors.includes(idx+1)?[...errors.slice(errors.indexOf(idx+1)),...errors.slice(0,errors.indexOf(idx+1))]:[...errors],res:{}}
let next=training?quizRun.list[quizRun.list.indexOf(idx+1)+1]:quizRun.list[0];if(training&&!next)return quizEnd();attempt=null;lastAttempt=null
if(!next){go(idx+1);return}
idx=next-1;tab=0;branch=[];training=true;wrong=shown=solved=false;flip=moves[idx].color=='b';render();talk()}
if(b.id=='about'||b.id=='aboutBeta')about();if(b.id=='copyInfo')copyInfo()
if(b.id=='help')help()
if(b.id=='dismiss'||b.dataset.dismiss)b.closest('dialog').close()
if(b.id=='why')why(branch.length?cur().grade:stats[idx])
if(b.id=='idea'){
let a=branch.length?cur().parentEval:pair(idx)[0],u=a?.lines[0]?.seq[0]
if(u){stop();if(branch.length)branch.pop();else idx--;let c=new Chess(a.fen);extend(c,u);cycle=null;moveFeedback(cur(),{pending:!cur().grade});render()}}
if(b.id=='previewPibble')reactions()
if(b.id=='resign')resignMatch();if(b.id=='again'){if(match?.alvo)dsStart(match.alvo);else if(match?.bot==='clube')chooseClub();else if(match?.bot)chooseFischer();else chooseMatch()};if(b.id=='analyzeMatch')analyzeMatch();if(d.poses)reactions(d.poses)
if(b.id=='closePoses')$('#reactions').close()
if(d.pose!=null){html('#featured',dog(+d.pose,true,posesOf)+'<b>'+poseNames()[+d.pose]+'</b>');$('#reactions').scrollTop=0}
if(d.sound&&ctx){clearTimeout(barkTimer);output.gain.value=+$('#volume').value/100
if(d.sound==='blunder'){let el=$('.board');el.classList.remove('rumble');void el.offsetWidth;el.classList.add('rumble')}
if(d.sound==='voice')say(home||!coachText()?t('Oi! Aqui é |¡Hola! Aquí |Hi! This is ')+coachName()+t('. Boa jogada, Cf3.|. Buena jugada, Cf3.|. Good move, Nf3.'):coachText(),true);else playSound(d.sound,true)}
if(d.default)return resetOwn(d.default)
if(b.id=='voiceButton'){prefs.voice=!(prefs.voice&&prefs.volume);if(prefs.voice&&!prefs.volume)prefs.volume=C.volume;keepSounds();if(prefs.voice){if(!bestVoice())return toast(noVoice());if(bestVoice().localService===false)toast(voiceNotice());primeVoice();talk()}return}
if(b.id=='deeper')setDepth(exploreDepths.find(d=>d>=depth+4)||30)
if(d.moment){tab=0;go(+d.moment);talk()}
if(d.tip)return toast(d.tip)
if(d.ask)return showExplanation(d.ask)
if(b.id=='gear'||b.id=='summaryGear')settings()
if(b.id=='soundButton'){settings();$('#soundPack').focus();$('#soundPrefs').scrollIntoView({block:'center'})}
if(b.id=='infoGame')detail(t('Informações da partida|Información de la partida|Game information'),gameInfo())
if(b.id=='calibrate')calibration()
if(d.preset){let n=+d.preset;keepReview(n);if(n===review)paint();else{review=n;begin();render()}}
if(b.id=='reanalyze'){legacy=false;begin();render()}

if(b.id=='nextKey')nextKey()
if(b.id=='startReview')startTour()
if(b.id=='expand'){expanded=!expanded;paint()}
if(b.id=='apply')apply()
if(b.id=='cancel')$('#settings').close()
if(b.id=='licenses')download(LICENSE,APP_NAME+'-LICENSE.txt')
if(b.id=='shareImage')shareImage()
if((b.id=='pgn'||b.id=='pgnSummary')&&(!scanning||confirm(t('A revisão ainda está em andamento. Exportar apenas as anotações disponíveis?|La revisión sigue en curso. ¿Exportar solo las anotaciones disponibles?|Review is still running. Export available annotations only?'))))annotated()
if(b.id=='fen'){let fen=cur().fen;navigator.clipboard?.writeText(fen).then(()=>{let el=document.createElement('div');el.className='toast';el.textContent=t('FEN copiado|FEN copiado|FEN copied');document.body.append(el);setTimeout(()=>el.remove(),1600)}).catch(()=>prompt('FEN',fen));if(!navigator.clipboard)prompt('FEN',fen)}
})
document.onkeydown=e=>{if(home||match||editing||free&&e.target.matches('input')||$('dialog[open]')||e.target.matches('textarea,select:focus-visible')||e.key===' '&&e.target.matches('button:focus-visible:not(nav button),a:focus-visible,summary:focus-visible,input'))return;if(drill){if(e.key==='f')nav(5);else if(e.key.toLowerCase()==='n')nextDrill();return}let n=['Home','ArrowLeft',' ','ArrowRight','End','f'].indexOf(e.key);if(n>=0){e.preventDefault();if(n===1||n===3){if(e.repeat)return;nav(n);raceStart(n===3?1:-1,e.key)}else if(!e.repeat)nav(n);return}
if(free||lesson||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input'))return
let k=e.key.toLowerCase();if('123'.includes(k)){tab=[1,0,2][k-1];if(training)go(idx);else{paint(true);pump()}}else if(k==='n')nextKey();else if(k==='r')$('#train')?.click();else if((k==='+'||k==='=')&&!scanning&&depth&&depth<30&&lines)setDepth(exploreDepths.find(d=>d>=depth+4)||30)}
let at=e=>Math.round((e.clientX-$('#graph').getBoundingClientRect().left)/$('#graph').getBoundingClientRect().width*moves.length)
$('#graph').onclick=e=>{let i=at(e),s=stats[i];if(!s)return go(i)
let c=game[i].m.color;jumpCategory(c,s.k,1,cycle?.c==c&&cycle.k==s.k&&cycle.dot==i?undefined:i);cycle.dot=i}
$('#graph').onmousemove=e=>{let i=at(e),p=game[i],el=$('#graph output');if(!p)return
el.hidden=false;el.innerHTML=[p.m?formatMove(p.m):'',labels()[stats[i]?.k],fmt(v(p)),p.m?.spent!=null?duration(p.m.spent):''].filter(Boolean).join(' · ');el.style.left=Math.max(0,Math.min($('#graph').clientWidth-el.offsetWidth,e.clientX-$('#graph').getBoundingClientRect().left-el.offsetWidth/2))+'px'}
$('#graph').onmouseleave=()=>$('#graph output').hidden=true
$('#drop').onclick=()=>pressIt($('input[type=file]'))
for(let event of ['dragover','dragleave','drop'])$('#drop').addEventListener(event,async e=>{e.preventDefault();$('#drop').classList.toggle('over',event=='dragover');if(event=='drop'&&e.dataTransfer.files.length){$('textarea').value=await e.dataTransfer.files[0].text();$('#load').click()}})
/*NOVO*/
$('#version').textContent='v'+C.version.replace('-beta','');language();entrance(new URLSearchParams(location.search).get('game'));if(langUnknown)pickLang()
{let m=/^#curso=([\w-]*)$/.exec(location.hash);if(m&&!MUDOU){history.replaceState(null,'',location.pathname+location.search);mcFromLink(m[1])}}
{let m=/^#rep=([\w-]*)$/.exec(location.hash);if(m&&!MUDOU){history.replaceState(null,'',location.pathname+location.search);mrFromLink(m[1])}}




