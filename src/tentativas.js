// ---------- Registro único de tentativas de treino: o que foi treinado, acerto, tempo, tema e dia. Só neste aparelho.
// Ninguém lê ainda: é a base dos temas, da evolução e da recomendação do dia (Fase 11).
const THEMES=['pendurada','garfo','cravada','mateIgnorado','matePerdido','troca','desenvolvimento','reiExposto','peoes','final','espeto','descoberto','desvio','sacrificio','defesa','promocao','outro']
// Motivos que o Quintal já calcula, traduzidos para a taxonomia única. Na dúvida, "outro": nunca inventa tema.
const themeOfCause={hang:'pendurada',guardGone:'pendurada',fork:'garfo',mate:'mateIgnorado',missedMate:'matePerdido',trade:'troca',castle:'reiExposto',shield:'reiExposto'}
const TRY_SOURCES=['quintal','aberturas','livro','ciclo','casas','mates','problemas','iniciante','prevenir','pensar','finais','fischer','visao','historicas','defesa','armadilhas','cegas','modos']
function logTry(source,item,ok,ms,theme){
let at=Date.now(),v={src:TRY_SOURCES.includes(source)?source:'outro',item:String(item??'').slice(0,300),ok:!!ok,ms:Number.isFinite(ms)?Math.max(0,Math.min(Math.round(ms),36e5)):null,theme:THEMES.includes(theme)?theme:'outro',at,day:dayKey(at)}
return storage('attempts',at.toString(36)+'.'+Math.random().toString(36).slice(2,8),v).catch?.(()=>{})}
const tryOk=v=>v&&TRY_SOURCES.concat('outro').includes(v.src)&&typeof v.item==='string'&&typeof v.ok==='boolean'&&(v.ms===null||Number.isFinite(v.ms))&&THEMES.includes(v.theme)&&Number.isFinite(v.at)&&/^\d{4}-\d\d-\d\d$/.test(v.day)
