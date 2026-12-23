// Parceiro de clube: joga como pessoas de uma faixa de rating. Redes originais do projeto Maia (GPL-3), rodando só neste aparelho.
const CLB_LEVELS=[1100,1300,1500,1700,1900],clubName=()=>t('Parceiro de clube|Compañero de club|Club partner|Клубный партнёр')
let clbNets={}
const clbLoad=n=>clbNets[n]??=(async()=>{
let r=await fetch('leitor/clube/maia-'+n+'.pb.gz');if(!r.ok)throw Error('rede '+r.status)
let raw=new Uint8Array(await r.arrayBuffer())
// Alguns servidores já entregam o arquivo aberto.
if(raw[0]===31&&raw[1]===139)raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
return clbParse(raw)})().catch(e=>{delete clbNets[n];throw e})
async function clubMove(c,n){
let start=window.performance.now(),net=await clbLoad(n),legal=c.moves({verbose:true}).map(m=>m.from+m.to+(m.promotion||'')),fens=[...c.history({verbose:true}).map(m=>m.before),c.fen()]
let u=legal.length===1?legal[0]:clbPick(clbMoves(net,fens,legal)),wait=(calm()?150:650)-(window.performance.now()-start);if(wait>0)await new Promise(r=>setTimeout(r,wait));return u}
const clubLevel=()=>{let k=+kept('paw.clube');if(CLB_LEVELS.includes(k))return k;let r=pz.r||1300;return CLB_LEVELS.reduce((a,b)=>Math.abs(b-r)<Math.abs(a-r)?b:a)}
// page: página própria, vinda de Treinar. Durante uma partida, abre como janela.
function chooseClub(page){
let at=clubLevel(),here=!page&&!home&&cur().fen!==START&&!cur().end
let body='<p>'+t('Joga e erra como gente. Cada nível aprendeu com milhões de partidas de pessoas daquela faixa no Lichess.|Juega y se equivoca como una persona. Cada nivel aprendió de millones de partidas de personas de esa franja en Lichess.|Plays and errs like a person. Each level learned from millions of games by people in that range on Lichess.|Играет и ошибается как человек. Каждый уровень обучен на миллионах партий людей этого диапазона на Lichess.')+'</p><p class="row clbRow"><label>'+t('Nível|Nivel|Level|Уровень')+' <select id="clbLevel">'+CLB_LEVELS.map(n=>'<option '+(n===at?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>'+t('Você joga de|Juegas con|You play|Вы играете')+' <select id="playSide"><option value="w">'+colorWord('w')+'</option><option value="b">'+colorWord('b')+'</option></select></label></p><div class="gameMenu"><button class="main" data-clb="nova">'+t('Nova partida|Nueva partida|New game|Новая партия')+'</button>'+(here?'<button data-clb="aqui">'+t('Continuar desta posição|Continuar desde esta posición|Continue from this position|Продолжить с этой позиции')+'</button>':'')+'</div><p class="mut">'+t('Baixa 1,3 MB por nível, uma vez. Depois joga sem enviar nada. O número é a faixa das partidas estudadas, não um rating oficial.|Descarga 1,3 MB por nivel, una vez. Después juega sin enviar nada. El número es la franja de las partidas estudiadas, no un rating oficial.|Downloads 1.3 MB per level, once. Then it plays without sending anything. The number is the range of the games it studied, not an official rating.|Загружает 1,3 МБ на уровень один раз. Затем играет, ничего не отправляя. Число — диапазон изученных партий, а не официальный рейтинг.')+'</p>'
if(page)sheet('clube',clubName(),body);else detail(clubName(),body)
if(here)$('#playSide').value=cur().fen.split(' ')[1]}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-clb]');if(!b)return
if(b.dataset.clb==='abre')return chooseClub()
let level=+$('#clbLevel').value,side=$('#playSide').value,fresh=b.dataset.clb==='nova';keep('paw.clube',String(level));$('#details').close()
if(fresh){closePage();openFree({side})}
clbLoad(level).catch(()=>{});startMatch({level,side,bot:'clube',solta:fresh})})
