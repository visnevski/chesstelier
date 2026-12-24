// ---------- Reprodução automática: a partida anda sozinha, um lance por vez. Qualquer escolha da pessoa para a reprodução.
const PLAY_MS=[500,1000,2000]
let playing=false,playStepping=false,playMs=1000
try{let x=+localStorage.getItem('paw.tocar');if(PLAY_MS.includes(x))playMs=x}catch{}
const playCan=()=>!home&&!match&&!drill&&!lesson&&!editing&&!training&&!!(free?free.line.length:moves.length)
const playEnd=()=>free?branch.length>=free.line.length:idx>=moves.length
const playSecs=()=>(playMs/1000).toLocaleString(locale())+t(' s| s| s| с')
const playButtons=()=>'<button data-nav="2" id="playGame">'+ico('play')+'</button>',speedButton=()=>'<button id="playSpeed"></button>'
// Troca só o ícone e o rótulo: o botão continua o mesmo, e quem usa teclado não perde o foco.
function playMark(){
let b=$('#playGame'),s=$('#playSpeed');$('nav').classList.toggle('tocando',playing);if(!b)return
let say=playing?t('Pausar a reprodução|Pausar la reproducción|Pause playback|Остановить показ'):t('Reproduzir a partida|Reproducir la partida|Play the game through|Показать партию')
b.title=say;b.setAttribute('aria-label',say);b.disabled=!playCan();let d=ico(playing?'pause':'play');if(b.dataset.on!==String(playing)){b.innerHTML=d;b.dataset.on=playing}
let v=t('Velocidade: |Velocidad: |Speed: |Скорость: ')+playSecs()+t(' por lance| por jugada| per move| на ход');s.textContent=playSecs();s.title=v;s.setAttribute('aria-label',v)}
function playOff(){if(!playing)return;playing=false;clearTimeout(timer);timer=null;playMark()}
function playToggle(){
clearTimeout(barkTimer);if(playing)return stop()
if(!playCan())return
raceEnd(false);stop();playStepping=true;if(playEnd()||!free&&branch.length){if(playEnd())free?freeGo(0):go(0,true);else go(idx,true)}playStepping=false
playing=true;timer=setTimeout(playTick,playMs);playMark()}
function playTick(){
if(!playing)return
if(!playCan()||playEnd()||!free&&branch.length||document.hidden||$('dialog[open]'))return playOff()
// O último lance já conta como parado: a voz do treinador pode comentar.
if((free?branch.length+1:idx+1)>=(free?free.line.length:moves.length))playOff()
playStepping=true;try{free?freeNav(3):go(idx+1,true)}finally{playStepping=false}
if(playing)timer=setTimeout(playTick,playMs)}
new MutationObserver(l=>{if(playing&&l.some(m=>m.target.tagName==='DIALOG'&&m.target.open))playOff()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',()=>{if(document.hidden)playOff()});addEventListener('pagehide',playOff)
document.addEventListener('click',e=>{if(!e.target.closest('#playSpeed'))return
playMs=PLAY_MS[(PLAY_MS.indexOf(playMs)+1)%PLAY_MS.length];try{localStorage.setItem('paw.tocar',playMs)}catch{}
if(playing){clearTimeout(timer);timer=setTimeout(playTick,playMs)}playMark()})
