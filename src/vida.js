// ---------- Pibble com vida: falas do dia, estados vazios, espera, carinho e confete. Tudo respeita "Animações".
const pupSays=(k,text,more='')=>(custom.pibble===false?'<div class="pupSays">':'<div class="pupSays">'+dog(k,true))+'<p>'+text+'</p>'+more+'</div>'
const pupWait=text=>pupSays(12,text||t('Farejando…|Olfateando…|Sniffing around…'))
// A fala muda com o que a pessoa fez por último, com a hora e com o dia.
function pupLine(done){return tone('hi')+dayLine(done)}
function dayLine(done){
let log=diary(),today=dayKey(),d=log[today]||{},last=Object.keys(log).filter(k=>k<today&&(log[k].games?.length||log[k].answers?.length)).sort().at(-1)
let gap=last?Math.round((Date.parse(today)-Date.parse(last))/864e5):0,n=streak(),h=new Date().getHours(),day=Math.floor(Date.now()/864e5),say=(...a)=>t(a[day%a.length])
if(done)return say('Treino de hoje completo. Agora é descansar ou jogar uma!|Entrenamiento de hoy completo. ¡Toca descansar o jugar una!|Today’s practice is done. Rest up or go play one!','Tudo feito por hoje. Até amanhã!|Todo listo por hoy. ¡Hasta mañana!|All done for today. See you tomorrow!')
if(playedToday(d)||d.done?.length)return say('Já começou bem. Vamos terminar o de hoje?|Ya empezaste bien. ¿Terminamos lo de hoy?|Good start. Shall we finish today’s set?','Falta pouco para fechar o treino de hoje.|Falta poco para cerrar el entrenamiento de hoy.|Not much left in today’s practice.')
if(d.games?.length)return say('Vi a partida de hoje. Que tal treinar o que escapou?|Vi la partida de hoy. ¿Entrenamos lo que se escapó?|I saw today’s game. Want to practice what slipped by?','Partida analisada! Agora um treino curto para fixar.|¡Partida analizada! Ahora un entrenamiento corto para fijarlo.|Game analyzed! Now a short practice to make it stick.')
if(gap>=3)return say('Que bom ter você de volta! Começamos de leve.|¡Qué bueno tenerte de vuelta! Empezamos suave.|Good to have you back! Let’s start easy.','Guardei o seu lugar no quintal. Vamos?|Te guardé un sitio en el patio. ¿Vamos?|I saved your spot in the yard. Ready?')
if(n>1)return say('Você vem treinando todo dia. Bora manter?|Entrenas todos los días. ¿Seguimos así?|You have been training every day. Keep it going?','O rabo já está abanando. Vamos a mais um dia?|Ya muevo la cola. ¿Vamos por otro día?|My tail is wagging already. One more day?')
if(h>=5&&h<12)return say('Um treino curto antes do dia começar?|¿Un entrenamiento corto para empezar el día?|A short practice before the day begins?','O que vamos analisar hoje?|¿Qué analizamos hoy?|What shall we analyze today?')
if(h>=12&&h<18)return say('Uma pausa com xadrez cai bem agora.|Una pausa con ajedrez viene bien ahora.|A chess break sounds good right now.','Separei posições das suas partidas.|Preparé posiciones de tus partidas.|I picked positions from your games.')
return say('Dá tempo de um treino curto antes de dormir.|Hay tiempo para un entrenamiento corto antes de dormir.|There is time for a short practice before bed.','Como foram as partidas de hoje?|¿Cómo fueron las partidas de hoy?|How were today’s games?')}
const quickLinks=()=>'<div class="quick"><button data-quick="last">'+ico('games')+t('Analisar a última partida|Analizar la última partida|Analyze last game')+'</button><button data-go="iniciante">'+ico('flag')+begCall()+'</button><button data-go="problemas">'+ico('bulb')+pzTitle()+'</button><button data-go="quintal">'+ico('paw')+t('Treinar|Entrenar|Practice')+'</button><button data-go="caderno">'+ico('user')+t('Ver o Caderno|Ver el Cuaderno|Open the Notebook')+'</button></div>'

// Confete leve: poucos quadradinhos em CSS, uma vez, e some sozinho.
function confetti(){
if(calm())return
let box=document.createElement('div');box.className='confetti';box.setAttribute('aria-hidden','true')
box.innerHTML=Array.from({length:26},(_,i)=>'<i style="left:'+(3+i*3.7)+'%;--d:'+(i*37%50/100)+'s;--x:'+(i*53%80-40)+'px;--r:'+(i*97%540+180)+'deg;background:'+['#ffcf5c','#5fd3a6','#6fb3ff','#ff8f8f'][i%4]+'"></i>').join('')
let modal=[...document.querySelectorAll('dialog[open]:not(.asPage)')].at(-1);(modal||document.body).append(box);setTimeout(()=>box.remove(),2600)}
// Uma festa por dia para a sequência e uma para o conjunto completo.
function dayParty(){
let today=dayKey(),log=diary()[today]||{},seen=(kept('paw.party')||'').split(' '),key=k=>today+k,fresh=[]
if(activeDay(log)&&!seen.includes(key('s')))fresh.push('s')
if(log.plan?.length&&log.plan.every(x=>log.done?.includes(x.k))&&!seen.includes(key('p')))fresh.push('p')
if(!fresh.length)return
keep('paw.party',[...seen.filter(x=>x.startsWith(today)),...fresh.map(key)].join(' '))
let n=streak();confetti();drawStreak()
toast(fresh.includes('p')?t('Conjunto de hoje completo!|¡Plan de hoy completo!|Today’s set is complete!'):t('Dia garantido: |Día asegurado: |Day secured: ')+n+' '+daysWord(n))}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
if(b.dataset.quick){setHomeTab('partidas');setSource(activeSite);if(nick(activeSite))search(true);else $('#nick'+activeSite)?.focus()}
if(b.classList.contains('pet')){clearTimeout(b.timer);b.innerHTML=dog([1,0,3][b.n=((b.n??-1)+1)%3],true);b.timer=setTimeout(()=>{b.innerHTML=dog(13,true)},2200)}})
