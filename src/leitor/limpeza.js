// ---------- Texto de livro escaneado em português: conserta só o que o OCR troca sempre do mesmo jeito.
// Não adivinha palavra: cada regra tem uma única leitura possível. O que sobra fica como está.
const CERTAS={avao:'ação',acao:'ação',peva:'peça',pevas:'peças',apbs:'após',fmal:'final',safda:'saída',saida:'saída',titica:'tática',nao:'não',sao:'são',entao:'então',tambem:'também',tarnbem:'também',tambern:'também',alem:'além',porem:'porém',ninguem:'ninguém',alguem:'alguém',atraves:'através',tres:'três',apos:'após',ja:'já',so:'só',sera:'será',serao:'serão',estara:'estará',havera:'haverá',podera:'poderá',devera:'deverá',peao:'peão',peoes:'peões',mae:'mãe',mao:'mão',maos:'mãos',razao:'razão',razoes:'razões',questao:'questão',questoes:'questões',xadres:'xadrez',adversario:'adversário',unico:'único',unica:'única',ultimo:'último',ultima:'última',proximo:'próximo',proxima:'próxima',possivel:'possível',impossivel:'impossível',facil:'fácil',dificil:'difícil',rapido:'rápido',rapida:'rápida',inicio:'início',principio:'princípio',necessario:'necessário',necessaria:'necessária',contrario:'contrário',maxima:'máxima',maximo:'máximo',minimo:'mínimo',tatica:'tática',taticas:'táticas',tatico:'tático',estrategico:'estratégico',estrategica:'estratégica',diagonais:'diagonais',vitoria:'vitória',vitorias:'vitórias',memoria:'memória',teoria:'teoria',urn:'um',urna:'uma',uns:'uns',urnas:'umas',nurna:'numa',alguma:'alguma',algurna:'alguma',algurnas:'algumas',nenhurna:'nenhuma',nenhurn:'nenhum',cornum:'comum',comurn:'comum',born:'bom',tern:'tem',bern:'bem',tarn:'tam',ern:'em',sern:'sem',quern:'quem',irnportante:'importante',inirnigo:'inimigo',inirnigos:'inimigos',inirniga:'inimiga',inirnigas:'inimigas',homern:'homem',ordern:'ordem',vantagern:'vantagem',tambénn:'também',perrnite:'permite',rnesmo:'mesmo',rnesma:'mesma',rnais:'mais',rnate:'mate',rnenos:'menos',rnelhor:'melhor',rnuito:'muito',resurnindo:'resumindo',peIo:'pelo',peIa:'pela',deIe:'dele',deIa:'dela',eIe:'ele',eIa:'ela'}
const caixa=(de,x)=>/^\p{Lu}\p{Lu}/u.test(de)?x.toUpperCase():/^\p{Lu}/u.test(de)?x[0].toUpperCase()+x.slice(1):x
// Sinais que só aparecem quando o OCR errou: “0” no lugar do artigo, “urn”, “;:” no lugar do cê-cedilha.
export const ocrSujo=s=>{let n=(s.match(/(?<=\p{Ll}[,;]? )0(?= \p{Ll})|\burna?\b|\p{L}[;<][;:]\p{L}|\p{L}[a-z]?;:\p{L}|\p{Ll}6es\b/gu)||[]).length;return n>Math.max(3,s.length/4000)}
export function limpaOCR(s){
return s.replace(/\bcompenSa9aO\b/g,'compensação').replace(/\b([Aa])9ao\b/g,'$1ção')
.replace(/\b(?:bran cas|pre tas|colo car|ca valo|bis po|ta buleiro|jo gada|par tida)\b/gi,m=>m.replace(' ','') )
// cê-cedilha: “ac;:ao”, “intenr;:6es”, “pe<;:a”, “as;ao”, “avan90”
.replace(/(\p{L}) ?(?:[rcsp]|<)?;:(?=[aouãõ06])/gu,'$1ç').replace(/(\p{Ll})[rcs];(?=(?:[aãoõu]|6e|5e)\p{L}{0,2}\b)/gu,'$1ç').replace(/(\p{Ll}{2})9(?=[ao0u])/gu,'$1ç').replace(/(\p{Ll})<(?=[ao])/gu,'$1ç')
.replace(/ç0/g,'ço').replace(/çao\b/g,'ção').replace(/ç(?:oes|6es|5es|Oes)\b/g,'ções')
// “y” não existe em palavra portuguesa: “posiyao”, “peya”
.replace(/(?<![\p{L}])(\p{Ll}+)y(?=ao\b|[oaõã]s?\b|6es\b|oes\b)/gu,'$1ç').replace(/çao\b/g,'ção').replace(/ç(?:oes|6es)\b/g,'ções')
// “É” colado na palavra seguinte
.replace(/(^|[.!?] )E(?=(?:est[ea]|ess[ea]|um|uma|urna?|por|lance|proibido|claro|melhor)\b)/g,'$1É ')
// casa descritiva solta e número de lance: “SCD”, “S. C3B”
.replace(/(?<![\p{L}\d])S(?=(?:[TCB][RD]|[RD])(?![\p{L}\d]))|(?<![\p{L}\d])S(?= ?\. ?(?:\.|[RDTBCP][1-8xXlISTCBRD]|0 ?-))/gu,'5').replace(/(?<![\p{L}\d])[lIt](?=(?:[TCB][RD]|[RD])(?![\p{L}\d]))/gu,'1')
// “~” solto: “Posi~ao”
.replace(/(\p{Ll})~ ?(?:a ?o|iio)\b/gu,'$1ção')
// número dentro de palavra: “ap6s”, “p6e”, “disp5em”, “6timo”
.replace(/(?<=\p{L}{2})[65](?=es\b)/gu,'õ').replace(/(?<=\p{Ll})[65](?=em?\b)/gu,'õ').replace(/(?<=\p{Ll}{2})6(?=\p{Ll})|(?<![\p{L}\d])6(?=\p{Ll}{3})|(?<=\bs)6(?![\p{L}\d])/gu,'ó')
// artigo: “0 lance”, “para 0 PR”
.replace(/(^|[.!?:] |- |\n)0(?= \p{L}{2})/gu,(m,a)=>a+'O').replace(/(?<=[\p{L},;)] )[0°](?= \p{L}|$)/gu,'o').replace(/(^|\n)o(?= \p{Ll}{2})/gu,(m,a,i,t)=>i===0||/[.!?:]\s*$/.test(t.slice(Math.max(0,i-3),i))?a+'O':m)
.replace(/\p{L}+/gu,w=>{let x=CERTAS[w]||CERTAS[w.toLowerCase()];return x?caixa(w,x):w})}
