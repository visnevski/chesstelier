# Mudanças

## 8.24-beta (25/12/2026) — Mais quatro módulos com partida real

- Bispos, trocas, peões dobrados e peão atrasado ganharam o exercício final de partida real que faltava, com partidas de Carlsen e dos dois livros da Biblioteca. São 28 dos 31 módulos; avaliar, pior peça e peão isolado já tinham 7 ou 8 passos próprios.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, achar164. Bateria completa: 196 de 196.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://7ecf919f.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.23-beta (25/12/2026) — Quem é quem

- Em Partidas históricas: 30 fichas curtas de campeões e autores, em 4 idiomas, com datas, títulos e o que observar nas partidas. 25 delas levam às partidas de cada jogador no acervo.
- Só baixam ao abrir. Quem desligou o Fischer em Ajustes não vê a ficha dele.
- Corrigido: dois exercícios do curso diziam "Blue–Kasparov"; agora dizem "Deep Blue–Kasparov".
- Os anos de reinado de 12 campeões e seis fichas de outros jogadores foram conferidos em fontes na web. O resto das fichas ainda não.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: quem180, curso150. Bateria completa: 195 de 196; em repertorio a página do Chrome caiu uma vez, sem causa provada, e o teste passou 4 vezes depois, 3 delas com a máquina carregada.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://4b3e77cd.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.22-beta (25/12/2026) — Repertórios prontos

- Em Aberturas, Meu repertório, Criar e editar: quatro repertórios para adicionar com um toque. Brancas com 1. e4 ou com o Londres; pretas com Caro-Kann e Eslava, ou com 1... e5 e o Gambito da Dama Recusado.
- São 117 linhas com variantes secundárias e 450 decisões do lado de quem estuda, conferidas no Stockfish. Nas medições em profundidade 16, nenhuma perde mais de 0,6 peão em relação ao lance preferido do motor.
- Depois de adicionado, é um repertório comum: dá para editar, treinar e exportar.
- Sem revisão de um jogador titulado. A tela continua mostrando as lacunas que cada um deixa.
- CREDITOS.md lista os serviços externos e o que cada um recebe.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: prontos179. Bateria completa: 195 de 195.
- Não testado: iPhone, Android e Safari reais.

## 8.21-beta (25/12/2026) — Segunda obra na Biblioteca

- The Blue Book of Chess (1910, Howard Staunton e editores anônimos), em domínio público: 85 partidas ilustrativas, com 280 notas em inglês e o nome da abertura tirado dos lances. Só baixa quando alguém abre.
- Todos os lances foram conferidos. Quatro partidas começam com uma peça ou um peão a menos, como no livro.
- As análises de abertura do livro não entraram: são de 1910 e estão superadas.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: bluebook178, biblioteca156. Mesma bateria da 8.22.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://a78bdd20.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.20-beta (25/12/2026) — Partidas reais no curso de estratégia

- 23 módulos ganharam um exercício final sem ajuda, tirado de partida real do acervo. O lance do mestre foi conferido no Stockfish.
- Os 6 módulos que não tinham partida-modelo agora têm; são 31 de 31.
- Os textos seguem em beta, sem revisão de um jogador titulado.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, achar164. Bateria completa: 191 de 193; motorvivo e repertorio falharam com a máquina carregada e passaram isolados.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://258cf5b1.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.19-beta (25/12/2026) — Meio-jogo e erros típicos das aberturas

- Cada um dos 15 cursos de abertura explica o meio-jogo: plano, manobra, melhor peça e peça a melhorar.
- 13 cursos trazem um erro ou armadilha típica para resolver no tabuleiro, conferidos no Stockfish. Vienense e Petrov já tinham o deles.
- Correção: nos cursos de pretas o tabuleiro virava no meio da lição; agora as pretas ficam sempre embaixo.
- Os textos seguem em beta, sem revisão de um jogador titulado.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, varredura172. Bateria completa: 188 de 193; rever, fase4, livre, lento e repertorio falharam com a máquina carregada e passaram isolados.
- Não testado: iPhone, Android e Safari reais.

## 8.18-beta (25/12/2026) — Prova por capítulo e backup parcial

- Livros: "Prova do capítulo", até 10 posições espalhadas pela partida, uma tentativa, sem dica. Vale também outro lance que o motor avalia igual. O melhor resultado fica no capítulo e o que falhou entra na revisão.
- Livros em PDF: o PGN dos exercícios leva as suas anotações, inclusive de posições ainda não conferidas.
- Backup: opção de levar só as partidas e os treinos novos desde a última cópia. Esse arquivo só pode ser juntado, nunca substitui os dados.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: prova176, parcial177, copia92, livros. Publicada junto com a 8.19.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://4907e01f.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.17-beta (25/12/2026) — Final típico das aberturas e treino parado

- Cursos de abertura: cada uma das 15 termina com uma pergunta sobre o que pesa no final típico.
- Caderno: minutos por atividade nos últimos 28 dias (só tempo de resposta) e aviso quando um treino não avança. O aviso exige 30 respostas ou mais em cada período; nos Problemas usa a nota.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: evolucao, aprende171, curso150, varredura172. Bateria completa: 189 de 191; livre e problemas falharam com a máquina carregada e passaram isolados.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://22e93bb9.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.16-beta (25/12/2026) — Parte I do livro do Capablanca e três aberturas

- Biblioteca: parte I de Chess Fundamentals (1921, domínio público), 67 capítulos com texto, lances e variantes. As posições vêm dos diagramas do livro, lidas pelo leitor do site e conferidas uma a uma. Só entrou o que roda legalmente. Ficaram de fora os exemplos 32, 63, 64 e 66 e um trecho do 59.
- Cursos de abertura: Inglesa, Gambito Vienense e Petrov. São 15, em beta: conferidos pelo motor, ainda sem revisão de um jogador titulado.
- Testes novos: 3.000 partidas analisadas (abre em até 2,7 s, maior travada 0,4 s, memória estável em 60 trocas de tela) e o site no Firefox (telas e análise com motor).
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: parte1-175, volume173, firefox174, biblioteca156, curso150. Bateria completa: 188 de 191; clube, repertorio e rapido4 falharam com a máquina carregada e passaram isolados.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://caa85e43.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.15-beta (25/12/2026) — Curso de estratégia com 31 módulos

- Curso de estratégia: Iniciativa, Manobras, Transformar uma vantagem e Escolher o plano em posição calma, com posições de partidas históricas do acervo e busca do tema nas suas partidas. São 31 módulos. Beta: conferidos pelo motor, ainda sem revisão de um jogador titulado.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, achar164, varredura172. Bateria completa: 187 de 187.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://a02ca1e8.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.14-beta (25/12/2026) — Três módulos de estratégia com partidas históricas

- Curso de estratégia: Restringir as peças do rival, Ataque posicional e Contra-ataque, com posições de partidas históricas do acervo e busca do tema nas suas partidas. São 27 módulos. Beta: conferidos pelo motor, ainda sem revisão de um jogador titulado.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, achar164. Bateria completa: 186 testes; 184 passaram direto, `meurep131` passou isolado e `rival84` foi atualizado (dependia de uma novidade antiga) e passou. Varredura nova: 112 telas em 4 idiomas, sem botão sem nome, campo sem rótulo nem rolagem lateral.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://dd029428.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.13-beta (25/12/2026) — Três cursos de abertura e "O treino está ajudando?"

- Cursos de abertura: Escocesa (brancas), Escandinava e Nimzoíndia (pretas), 14 a 15 lances cada, com a ideia de cada lance, perguntas de plano e as suas partidas que saíram da linha. São 12. Beta: conferidos pelo motor, ainda sem revisão de um jogador titulado.
- Evolução nos treinos: "O treino está ajudando?" compara 28 dias com os 28 anteriores em exercícios inéditos, em exercícios revistos depois de 7 dias ou mais e no tempo dos Problemas. Só diz que melhorou ou piorou quando a diferença passa da incerteza.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, planos168, aprende171, evolucao. Bateria completa: 186 de 186.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://e50bccb9.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.12-beta (25/12/2026) — Quatro módulos de estratégia

- Curso de estratégia: Bispo contra cavalo, Diagonais importantes, Defender uma posição difícil e O princípio das duas fraquezas, com busca do tema nas suas partidas. São 24 módulos. Beta: conferidos pelo motor, ainda sem revisão de um jogador titulado.
- O empate do bispo da cor errada é teoria conhecida; o motor na profundidade usada ainda mostra vantagem, então essa resposta não vem dele.
- As aulas do curso agora são baixadas só ao abrir a primeira. O site abre com cerca de 122 mil caracteres a menos.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, achar164, planos168, pacotecurso170. Bateria completa: 185 de 185.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://aea82a34.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.11-beta (25/12/2026) — Quatro módulos de estratégia e três cursos de abertura

- Cursos de abertura: Espanhola (brancas), Eslava e Índia do Rei (pretas), 14 a 15 lances cada, com a ideia de cada lance, perguntas de plano e as suas partidas que saíram da linha. São 9 no total. Beta: conferidos pelo motor, ainda sem revisão de um jogador titulado.
- Curso de estratégia: Desenvolvimento e tempo, O par de bispos, Converter uma vantagem e A passagem para o final. São 20 módulos.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, planos168. Bateria completa: 184 testes; 183 passaram direto e `registro91` (medição de tempo com a máquina ocupada) passou isolado.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://93185570.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.10-beta (25/12/2026) — Curso com 16 módulos

- Curso de estratégia: 4 módulos novos (material e desequilíbrios; cavalos fortes e fracos; segurança do rei; rupturas de peões), com busca do tema nas suas partidas. Beta: conferidos pelo motor, ainda sem revisão de um jogador titulado.
- Habilidades: "O que estudar para melhorar" liga até dois pontos fracos ao módulo do curso, à partida-modelo, ao livro da biblioteca e aos exercícios.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, achar164, habil100. Bateria completa: 184 de 184.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://d17b5bc0.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.09-beta (25/12/2026) — Curso com 12 módulos e Escolher o plano

- Corrigido: ao reabrir uma partida já analisada, um erro fazia o site descartar o resultado salvo e refazer tudo no motor Lite. No teste, reabrir caiu de cerca de 50 s para 1 s.
- Curso de estratégia: 4 módulos novos (peões dobrados; peão atrasado e casas fracas; maioria de peões; quando trocar peças), com partida-modelo e busca do tema nas suas partidas. Beta: conferidos pelo motor, ainda sem revisão de um jogador titulado.
- Modo novo, "Escolher o plano": 6 perguntas de plano e ruptura dos cursos de abertura, começando pelas aberturas que você joga.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, achar164, planos168, reabrir169. Bateria completa: 184 testes; 182 passaram direto, `rapido4` pegou as fontes que faltavam no servidor local (corrigido e repetido) e `achar164` passou isolado.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://5d5adbdd.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.08-beta (25/12/2026) — Fundo em vídeo, uso do processador e impedir o plano do adversário

- Treinar, Prevenir: "Impedir o plano dele". Primeiro você joga o que o adversário quer, depois o lance que impede. Posições reais da base do Lichess (CC0); a ameaça e as respostas aceitas foram conferidas com o Stockfish antes de publicar.
- Curso de estratégia: 4 módulos novos (postos avançados; bispo bom e ruim; colunas abertas e sétima fileira; peão passado), com busca do tema nas suas partidas. Beta: conferidos pelo motor, ainda sem revisão de um jogador titulado.
- Mesmo lance, mesmo número: o painel do lance usa a mesma chance de vitória do Início e do Resumo (antes ignorava o rating e mostrava valores provisórios ao reabrir a partida).
- Plano de estudo: motivo sem contradição, semanas com o total e "outros", metas com o botão na mesma linha.
- Fundo próprio: desfoque começa em 0 (quem já tinha foto mantém 12), "Proteger a leitura" pode ser desligada, botão "Voltar ao padrão" e desfoque também para fotos das casas.
- Fundo com GIF, MP4 ou WebM de até 50 MB: só no aparelho, sem som, em pausa com a aba escondida, com "menos movimento" e enquanto o motor analisa. Medido no PC: 151 quadros por segundo com e sem o vídeo, com ou sem desfoque. Fica fora do backup.
- Uso do processador: Leve, Equilibrado (novo padrão) e Máximo, ou um número à mão. Mesma partida, PC de 16 núcleos: 27 s, 15 s e 16 s; o Máximo abre 12 motores e quase não ganha tempo.
- Revisão: profundidades 22 e 25 no computador, com aviso. O padrão continua 14. Mesma partida no Equilibrado: 14 em 14 s, 18 em 56 s, 22 em 74 s e 25 em 217 s.
- Página 157 mil caracteres menor: Nunito e Lora agora só são baixadas por quem escolhe essas fontes.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: decisivo, cpu167, fundo166, profilaxia165, achar164, fontes163, curso150.
- Não testado: iPhone, Android e Safari reais.

## 8.07-beta (25/12/2026) — Trilhas, visão e memória, livro do rival

- Treinar, Trilhas por nível: cinco níveis. O modo guiado mostra 3 próximos passos, escolhidos pelo desempenho em cada habilidade; "Ver tudo" mostra o nível inteiro. Dá para trocar o nível e marcar o que já domina.
- Visão tática: "O que o adversário ameaça capturar?", "Que peças dele estão sem defesa?" e Remontar a posição (olhar, esconder e pôr as peças de volta, por toque ou digitando a casa).
- Preparar contra um rival: linhas que ele mais repete, por cor e ritmo, e o que ele joga que o seu repertório não cobre. O parceiro de clube pode seguir as aberturas dele; depois joga como gente do nível escolhido, não como o rival. Só partidas públicas.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: memoria160 (gabaritos conferidos em 750 posições por cálculo independente), livrorival161, rivalbot161, trilhas162 (todos os passos abrem). Bateria completa: 176 de 177; o repertorio estourou o tempo com a máquina cheia e passou isolado.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://0a2b2e2e.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.06-beta (25/12/2026) — Ciclos de problemas e repertório por link

- Treinar, Modos de tática, Ciclos: conjunto fixo de 20, 50 ou 100 problemas (por tema, por abertura das suas partidas ou os que você errou), em 3, 5 ou 7 ciclos. Mostra acerto e tempo de cada ciclo, refaz os errados e marca uma revisão 14 dias depois do último.
- Prova: 6 inéditos do mesmo tema com nota e material parecidos, 3 do conjunto com as cores trocadas e 3 de outros temas, sem avisar qual é qual. O resultado separa memória e padrão. Sem internet pode vir menor.
- Não gasta vidas nem muda a nota. Dá para sair no meio e continuar depois. Entra no backup.
- Repertório por link: os lances e comentários vão dentro do endereço, sem servidor. Quem abre vê antes de guardar. Progresso e partidas não vão.
- /sobre atualizada com a biblioteca, a posição por imagem, os ciclos e os links.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: ciclos159 (regras em 1.980 problemas; tela em 4 idiomas e larguras), replink158. Bateria completa: 164 de 172. Sete passaram depois, isolados; o oitavo (tempo) contava 7 modos de tática e foi atualizado para 8, por causa dos Ciclos.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://194b9285.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.05-beta (25/12/2026) — Biblioteca, primeiro livro

- Livros, Biblioteca: Chess Fundamentals (Capablanca, 1921), parte II, com 14 partidas comentadas pelo autor. Abre no leitor com tabuleiro, treino e marcadores, e só é baixado quando alguém abre.
- Domínio público: publicado em 1921, autor morto em 1942. Texto do Project Gutenberg, registrado em CREDITOS.md e na tela de licenças.
- Os lances foram convertidos da notação antiga e cada partida é legal do começo ao fim. Em duas havia mais de uma leitura possível de um lance, decidida pelo próprio texto do livro. Três erros de digitação da fonte foram corrigidos.
- Os comentários continuam no inglês original e na notação antiga; a tela avisa.
- Novidades: as 25 versões mais novas vêm na página; as anteriores são baixadas pelo botão "Ver versões anteriores". A página inicial ficou com 3,93 MB (antes, 4,00 MB).
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: biblioteca156 (4 idiomas e larguras, sem rede e sem duplicar). Bateria completa: 162 de 168. pensar, registro91, explica130, tocar88 e tela83 passaram depois, isolados. carga90 falhou de verdade (a página passou 987 bytes do teto de 4 MB) e foi corrigido. Depois da correção foram repetidos carga90, novidades157, rival84, redesenho, ru e caminhos-novos, sem nova bateria completa.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://7d454827.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.04-beta (25/12/2026) — Posição por print, linhas de 0 a 5 e cursos próprios

Esta versão inclui a 8.03, que não foi publicada sozinha.

- Criar posição por um print: enviar, colar com Ctrl+V ou arrastar a imagem de um tabuleiro, e ele se monta sozinho. A imagem é lida no aparelho e não é enviada. O recorte lido aparece ao lado para conferir, casas em dúvida ficam em amarelo e há um botão para virar 180°.
- Acerto medido: 14 de 15 imagens geradas pelo Lichess e pelo Chess.com com peças diferentes, e 37 de 48 prints sintéticos com temas, destaques e setas; com as peças clássicas, 23 de 24. Conjuntos muito estilizados erram mais. Vez de jogar e roques não dá para ler no print: a pessoa confere.
- Linhas do motor de 0 a 5. Com 0, a análise da posição não mostra linha nem avaliação. Dá para escolher já ao montar a posição.
- Setas separadas das linhas: nenhuma, só a melhor, ou as 2, 3, 4 ou 5 melhores. O motor calcula o que for preciso para as duas. Antes as setas usavam só as linhas visíveis.
- Correção: ao mudar o tamanho da janela, a análise não refazia a conta de quantas linhas cabem, e a lista de lances ficava espremida.
- Treinar, Cursos, Meus cursos: criar um curso com passos de texto e exercícios (uma ou mais soluções), ordenar, editar, apagar e estudar.
- Colar PGN: cada partida com posição inicial vira um exercício.
- Compartilhar por arquivo ou por link. No link, o curso vai comprimido depois do #, que o navegador não envia a servidor. Só saem nome, autor (se escrito) e passos.
- Curso recebido é mostrado antes de guardar, com aviso de que foi feito por outra pessoa.
- Segurança: tudo o que vem de fora é tratado como texto. Arquivo adulterado, lance ilegal, posição inválida, arquivo gigante e link que expande demais são recusados; nenhum HTML ou script do arquivo é executado.
- Os cursos entram no backup.
- Correção: juntar duas cópias com muitos repertórios, ou com o mesmo repertório editado nos dois lados, podia esconder a lista ou misturar os dois. Agora ficam todos.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: print154, zero155, meucurso153 e analise. Bateria completa: 165 de 167; repertorio e tela83 caíram com a máquina carregada e passaram depois, isolados. Depois da bateria mudou uma linha em meucurso.js (o link de curso podia ser coberto pela página que ainda carregava); meucurso153 e curso150 foram repetidos, sem nova bateria.
- Não testado: iPhone, Android e Safari reais; foto de tela tirada com câmera.

[Publicada e verificada](https://47988659.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.02-beta (24/12/2026) — Cursos, finais maiores e linhas do motor à vista

Esta versão inclui a 8.01, que não foi publicada sozinha.

- Análise e tabuleiro livre: escolha de 1 a 5 linhas do motor sempre à vista ao lado do Stockfish, e lembrada. Antes ficava dentro de "Mais linhas e opções".
- Curso de estratégia, primeiro lote: avaliar a posição, melhorar a pior peça, estruturas de peões e peão isolado. Teoria, exemplos de partidas históricas, exercícios, prova, partida-modelo, revisão e posições das partidas de quem joga.
- Cursos de abertura: Italiana, Londres, Gambito da dama, Siciliana Najdorf, Caro-Kann e Francesa, com a ideia de cada lance. As que a pessoa joga vêm primeiro, com o ponto em que ela saiu da linha.
- Os textos dos cursos estão em beta: posições conferidas com o motor, sem revisão de jogador titulado.
- Parceiro de clube, até o nível 1800: estilos agressivo, tático, posicional, defensivo, profilático, de finais, de aberturas e pelo ponto fraco. Medidos em 253 posições no nível 1500: cada um muda o que promete além da margem de erro, sem perder força mensurável (de -17 a +23 centésimos contra o natural). No 1800 a diferença é menor. A força continua sendo estimativa.
- Correção: na análise, o motor redesenhava o painel no meio de uma rolagem, cortando o movimento ou afastando a lista do fim. Agora ele espera a pessoa parar, e quem está no fim da lista continua no fim.
- A academia passa de 29 para 73 posições, todas conferidas na tablebase do Lichess: oposição distante, peão de torre, zugzwang, triangulação, peão protegido, tempo de reserva, corrida, ruptura, Vancura, corte do rei, bispos da mesma cor e de cores opostas, bispo errado, cavalos, bispo contra cavalo, damas, xeque perpétuo, peças diferentes, transição e fortalezas.
- Modos: com ou sem ajuda, prova de 5 finais, "Ganha ou empata?", único lance, finais ainda não dominados e a mesma posição espelhada.
- Defesa à escolha: perfeita, com falhas ou humana (rede Maia 1500, baixada só se for escolhida).
- Dos seus jogos: os erros em finais com até 14 peças viram exercício, agrupados pelo tipo, com a lição correspondente e a contagem de depois da lição.
- O resultado diz quando é da tablebase e quando é avaliação aproximada do motor.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes: curso150, linhas151, estilos152, finais.mjs, finais.cjs, finais140 e rolagem111. Bateria completa: 160 de 163; os três restantes (todos93, analise e rolagem111) passaram depois, isolados. O rolagem111 foi corrigido: o ponteiro saía de cima da lista quando ela encolhia.
- Não testado: iPhone, Android e Safari reais.

[Publicada e verificada](https://2f16d5c0.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 8.00-beta (24/12/2026) — Repertório próprio, "Por quê?" completo e capa sem tabuleiro

- A numeração passa a ser 8.00, 8.01, 8.02 e assim por diante, sempre beta.
- Corrigido: "Começar revisão" abria no primeiro lance marcante. Agora abre no começo da partida, e "Próximo" leva aos momentos.
- Capa do Início sem o tabuleiro pequeno, só com a frase, em letra maior.
- "Por quê?" na análise: o que aconteceu, por que é bom ou ruim, ameaça criada, ignorada ou evitada, conceito, alternativa, resposta do rival, o que muda e a lição. Tabuleiro com seta, quatro níveis de explicação, leitura em voz alta e "E se fosse outro lance?".
- Cada frase sai de algo conferido no tabuleiro ou na linha do motor. O que é leitura de posição vem marcado como interpretação, e sem causa clara o texto diz isso.
- Repertório próprio em Aberturas: criar e editar linhas principais e secundárias, comentários, avaliações e favoritas; importar PGN com variantes ou estudo público do Lichess; exportar PGN; começar das próprias partidas.
- Compara o plano com as partidas: onde você saiu, respostas que faltam, linhas esquecidas, mesma posição por outra ordem e o que fazer quando a teoria acaba.
- Treino por posição: revisão espaçada, linhas inteiras, transposições, respostas inesperadas julgadas pelo motor, para que serve o lance, prova e jogar a partir da linha. O progresso das linhas antigas não muda.
- Limiares, precisão, calibração e as 5 notas não mudaram.
- Testes novos: explica130.cjs, explica130t.cjs, meurep131.mjs e meurep131.cjs. Bateria: 153 de 159 na primeira rodada; os 6 restantes passaram depois, sozinhos (4 tinham erro no próprio teste e não rodavam, 1 comparava o número da versão de outro jeito, 1 falhou com a máquina cheia).
- Aberto: num teste longo, com 4 telas no mesmo Chrome, a aba às vezes fecha. Acontece também com a 7.100.0; no Edge não aconteceu, e cada tela passou separada. Causa ainda não encontrada.
- Não testado: iPhone, Android e Safari reais; importação de estudo do Lichess pela rede.

[Publicada e verificada](https://725880cb.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 7.100.0-beta (24/12/2026) — Plano de estudo, habilidades e correção em Insights

- Corrigido: na aba Insights a barra voltava sozinha para a tabela de tempos e não deixava subir. O alinhamento das linhas da aba Lances valia ali por engano.
- Plano de estudo em Treinar: tempo por dia, dias por semana, objetivo e nível. Monta hoje, os próximos dias e 4 semanas; explica cada tarefa e deixa trocar, tirar, devolver e marcar como feita.
- O plano muda com os pontos fracos, com o que ficou sem treino e com partidas novas. Dia perdido não acumula tarefa.
- Tela nova no Caderno: pontos fortes, pontos fracos e por onde começar, com partidas e treinos lado a lado.
- Todo número mostra acertos, oportunidades, faixa de incerteza e confiança, e abre as posições que o formaram.
- Com menos de 12 oportunidades ou de 3 partidas, a tela diz "sem dados" em vez de dar número.
- Semana, mês e 3 meses, comparados com o período anterior; diz quando a mudança pode ser acaso.
- Erros que se repetem, o que ficou na memória e tempo de treino.
- O que o site ainda não sabe medir aparece listado, sem número.
- Tema novo em Fraquezas: atração (peça oferecida para puxar a dama, a torre ou o rei). Medido na metade reservada dos problemas do Lichess: acerta 97% das vezes em que diz e acha 72% dos casos.
- Desvio, defensor eliminado, interferência e peça encurralada também foram medidos e ficaram fora, por acertarem menos de 90%.
- Rating da partida: "estimativa, pode errar por 300 pontos". Ajuda: analisar de novo com o motor completo pode mudar a classe de um lance no limite.
- As cinco notas do Caderno, os limiares, a precisão e a calibração não mudaram.
- Bateria: 149 de 152 em carga; repertório, rolagem111 e tela83 passaram sozinhos.
- Testes novos: work/fase9/habil100.mjs, habil100.cjs e rating100.cjs atracao110.mjs rolagem111.cjs, estudo120.mjs e estudo120.cjs.

Sem mudança em limiares de classificação, fórmulas de precisão nem calibração. **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://d6fc3ef3.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.99.0-beta (24/12/2026) — Casa ideal da peça e laboratório de cálculo

- Botão "Casa ideal da peça" na análise e no tabuleiro livre: mapa de calor com o ganho ou a perda, em peões, se a peça já estivesse em cada casa vazia.
- Cada casa diz se é lance legal, se existe caminho ou se é só hipótese. Casa sem caminho nunca aparece como plano.
- "Testar contra o motor" joga a manobra com o adversário respondendo o melhor, e diz se compensa.
- Modo "Responder antes de ver": pior peça, casa ideal, caminho e defesa do adversário.
- Posições impossíveis não vão ao motor.
- Início: tabuleiro da manchete menor e longe do título; a sombra do peão não é mais cortada na borda.
- Bateria: 140 de 145 em carga; os 5 restantes (livre, nav iPhone, repertório, tocar88, análise) passaram sozinhos.
- Testes novos: work/fase9/casa100.mjs e casa100.cjs.
- Três tipos de posição: ataque e tática, defesa e posição calma. Defesa e calma são conferidas pelo motor antes de aparecer.
- Sem tempo, 1 minuto ou 3 minutos por posição. O relógio continua de onde parou.
- Passos opcionais: quem está melhor, ameaça do adversário, avaliação no fim da variante e certeza. O que ficar em branco não conta contra.
- A correção diz a etapa que falhou: resposta do adversário, ordem, candidatos, parou cedo, avaliação, ameaça, confiança ou lance ilegal. Lance equivalente ao melhor nunca é reprovado.
- Testes novos: work/fase9/pensamento110.mjs e pensamento110.cjs.

Sem mudança em limiares de classificação, fórmulas de precisão nem calibração. **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://6f7af714.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.97.0-beta (24/12/2026) — Animações, mapas do tabuleiro e visual de Treinar

- Animações: telas e cartões entram com suavidade, setas e gráfico se desenham, e os treinos respondem a acerto e erro. "Reduzir movimento" desliga tudo.
- Botão "Mapas do tabuleiro" na análise e no tabuleiro livre, com 12 camadas, até duas por vez, texto e explicação de como cada uma é contada. Peça cravada só conta na linha da cravada. A ameaça é conferida pelo motor.
- Treinar: ícone próprio por item e seta ao passar o mouse ou focar.
- Início: o lance da manchete aparece num tabuleiro pequeno, com seta e a peça se movendo uma vez.
- Caderno vazio: um botão principal em destaque.
- Ajuda: frases com ponto e vírgula não são mais cortadas em dois itens.
- Reúne as versões internas 7.95.0 e 7.96.0. A 7.94.0 (uso sem internet) foi descartada e não saiu.
- Testes novos: mexe95.cjs, mapas97.mjs, mapas97.cjs e visual98.cjs.

Sem mudança em limiares, fórmulas de precisão nem calibração. **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://3dc33ebc.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.93.0-beta (24/12/2026) — Todos os lances da posição

- Botão "Todos os lances" na análise, no tabuleiro livre e no laboratório: cada lance legal avaliado e ordenado, com a perda contra o melhor, a linha principal, os equivalentes, o lance único e os erros.
- O motor olha todos por pouco tempo e depois confere os principais. Quando a avaliação ainda muda bastante entre as duas passadas, a tela marca com ≈. Há três tempos, progresso e cancelar.
- Em cada lance: ideia provável, o que parece melhorar ou piorar, quantas boas respostas o adversário tem e a melhor delas. A tela diz que são estimativas.
- Comparar dois lances lado a lado e marcar até 3 candidatos antes de ver a resposta.
- Testes novos: work/fase9/todos93.mjs e todos93.cjs.

Sem mudança em limiares, fórmulas de precisão nem calibração. **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://5ca0b1f0.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.92.0-beta (24/12/2026) — Backup que junta, escolhe e protege

- Juntar um backup com o que já existe, sem duplicar: vale o registro mais novo e, na dúvida, a pessoa escolhe. Juntar o mesmo arquivo duas vezes não muda nada.
- Restaurar só partidas, treinos, preferências, livros ou imagens. Trocar o que existe pede confirmação.
- Senha opcional no arquivo (AES-GCM, chave derivada com PBKDF2). A senha não é guardada: sem ela, o arquivo não abre.
- Cópia automática, uma vez por dia, numa pasta escolhida, nos navegadores que permitem. Nos outros, a tela mostra a data do último backup e avisa quando passa de 30 dias.
- Arquivo cortado, alterado ou de versão mais nova é recusado com explicação, sem mexer nos dados. O botão Restaurar continua igual.
- Testes novos: work/fase9/copia92.mjs e copia92.cjs.

Sem mudança em limiares, fórmulas de precisão nem calibração. **Não testado:** iPhone, Android e Safari reais; a escolha da pasta, que o navegador só abre com um clique de verdade.

[Publicada e verificada](https://50c9e5bb.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.91.0-beta (24/12/2026) — Registro único de aprendizado

- Cada tentativa de treino guarda também a posição, a fase da partida (quando dá para saber) e a nota da pessoa nos Problemas naquele dia.
- Treze habilidades numa lista só. O registro antigo não é regravado: o que falta nele é deduzido na leitura, e backups antigos continuam abrindo.
- Uma leitura única para evolução, semana e fraquezas. Registros com data no futuro (relógio adiantado) ficam guardados, mas não entram nas contas; clique duplo não conta duas vezes.
- Apagar os dados agora também apaga os pacotes de conteúdo baixados.
- Testes novos: work/fase9/registro91.mjs e registro91.cjs (10 mil registros).

Sem mudança em limiares, fórmulas de precisão, calibração nem nas 5 notas. **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://d1916018.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.90.0-beta (24/12/2026) — Página mais leve e pacotes sob demanda

- A página principal foi de 2,81 MB para 1,30 MB comprimidos. Em um celular simulado (4 Mbps, processador 4 vezes mais lento), a abertura caiu de 19,0 s para 13,4 s (mediana de 3).
- O motor leve deixou de vir dentro da página: é um arquivo à parte, usado por quem não pode rodar o motor completo e pela leitura de livros e diagnóstico.
- Pacotes de conteúdo em formato único (id, versão, idioma, licença, autor, itens), com o resumo do conteúdo no nome do arquivo, aviso de carregamento, erro claro e nova tentativa. As avaliações das partidas históricas são o primeiro pacote.
- Teste novo: work/fase9/carga90.cjs.

Sem mudança em limiares, fórmulas de precisão nem calibração. **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://bf72ff26.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.89.0-beta (24/12/2026) — Página "O que o Chesstelier faz"

- Página pública em https://chesstelier.pages.dev/sobre, com link no rodapé: telas, funções, números, privacidade e limites, com um exemplo real de explicação de lance.
- Em português, espanhol (/sobre/es), inglês (/sobre/en) e russo (/sobre/ru), cada uma com título e descrição próprios. O texto já vem pronto no arquivo e abre sem JavaScript.
- Os nomes, as descrições e os números são tirados do código a cada montagem (src/sobre.cjs). Uma tela nova sem lugar na página interrompe a montagem.
- llms.txt novo e sitemap.xml com os quatro endereços.
- O endereço antigo não recebe a página: continua só com o aviso e a exportação.

Sem mudança em limiares, fórmulas de precisão nem calibração. **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://f9137daf.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.88.0-beta (24/12/2026) — Reprodução automática na análise

- Botão de tocar e pausar junto das setas: a partida passa sozinha, na análise e no tabuleiro livre.
- Velocidades de 0,5, 1 e 2 segundos por lance. O padrão é 1 segundo e a escolha fica guardada. No celular, o botão de velocidade aparece enquanto a partida toca, no lugar de "Próxima virada".
- Para sozinha no último lance, ao usar setas, lista de lances ou gráfico, ao abrir ajuda ou outra janela, ao sair da tela e com a aba em segundo plano. Tocar no fim recomeça do início.
- O som de cada lance é o mesmo do avanço manual e respeita o mudo.
- A barra de espaço toca e pausa. Os botões têm rótulo para leitor de tela em português, espanhol, inglês e russo.
- O "Reproduzir a partida" do menu "Mais" continua e usa a mesma velocidade.
- A barra de setas perdeu um vão entre os botões.

Sem mudança em limiares, fórmulas de precisão nem calibração. **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://83b48566.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.87.0-beta (24/12/2026) — Licenças e código aberto

- Configurações ganhou a seção "Licenças e código aberto", em português, espanhol, inglês e russo: o Chesstelier é GPL-3.0, com link para o repositório oficial, o código da versão no ar, o texto da licença e o zip.
- Lista única do que vem de outros autores, com autor, licença e link: motor e redes, problemas, aberturas, peças, sons, fontes, imagens e bibliotecas. O que não é código aberto ou não tem licença clara aparece num grupo à parte.
- A lista antiga de "Sobre e licenças" saiu de lá e virou um botão para a seção nova.
- Correção: a fonte Liberation, do leitor de PDF, é GPL-2.0 com exceção para fontes, e não SIL OFL como estava no CREDITOS.md.
- O repositório mudou de endereço: https://github.com/visnevski/chesstelier

Sem mudança em limiares, fórmulas de precisão nem calibração. **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://9bc357e8.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.86.0-beta (24/12/2026) — Todos os problemas do Lichess

- Problemas: a base inteira do Lichess (CC0), 6.217.718 problemas. Antes eram 460.787. Cada um está num pacote só, fora os repetidos da faixa fácil por abertura, que já existiam.
- O aparelho baixa um pacote por vez, de 25 a 95 KB (cerca de metade disso pela rede), e guarda no máximo 240, uns 20 MB. Passando disso, saem os mais antigos.
- Vem primeiro a seleção que já existia; depois, o resto, dos mais populares para os menos populares. O que a pessoa já resolveu continua valendo e não volta.
- Tema novo: "Outros golpes", para cerca de um milhão de problemas sem nenhum dos outros temas.
- Uma página de erro no lugar de um pacote não é mais guardada como se fosse problema.
- Os 5.757 pacotes novos (458 MB) são gerados por src/banco.cjs e ficam fora do repositório e do zip do código. O repositório e o zip quase não mudam de tamanho.

Medido: 7.376 arquivos na publicação (limite grátis: 20.000), maior pacote com 96 KB (limite: 25 MiB), primeira publicação em 42 s. Abertura do site igual: 1,6 s, contra 1,7 s na 7.85.0, em celular simulado. Conferidos 785.822 problemas dos pacotes novos, espalhados por todos os arquivos: nenhum lance ilegal.

Sem mudança em limiares, fórmulas de precisão nem calibração. **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://425774ab.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.85.0-beta (24/12/2026) — Espeto e ataque descoberto

- Dois temas novos reconhecidos nos erros: espeto e ataque descoberto. Aparecem em Fraquezas, Diagnóstico, livros, Lance seguro? e "Onde o rival erra", com botão de treino.
- Medidos na metade reservada dos problemas do Lichess, nunca usada no ajuste: espeto acha 94,7% e acerta 99,7% das vezes em que diz; descoberto, 99,7% e 91,6%. A meta é 85%.
- Fraquezas: mostra há quantas partidas um tipo de erro não aparece, a partir de 5.
- O detector de temas não entra na classificação dos lances nem nas notas.

Sem mudança em limiares, fórmulas de precisão nem calibração.

[Publicada e verificada](https://b0469d93.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.84.0-beta (24/12/2026) — Onde o rival erra

- Preparar contra um rival: "Ler as partidas do rival" lê as 10 mais recentes com o Stockfish, no próprio aparelho, e mostra os erros graves por fase e por tipo de golpe. É uma leitura rápida e a tela diz isso.
- "Treinar castigar estes erros": até 12 posições reais, logo depois do erro do rival. Outro lance vale quando o motor dá praticamente o mesmo resultado. Não muda a sua nota nem os números dos Problemas.
- O resultado fica guardado junto do rival, só neste aparelho.
- Novidades: algumas versões têm o botão "Experimentar".

Sem mudança em limiares, fórmulas de precisão nem calibração.

[Publicada e verificada](https://141c414c.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.83.0-beta (24/12/2026) — Problemas por abertura, folha para imprimir e ajuda por tela

- Problemas por abertura: 24.780 posições reais (Lichess, CC0; 20.295 inéditas no site) de 40 aberturas, até o lance 20. As que você mais joga vêm primeiro, e cada página de abertura tem o botão "Problemas desta abertura". Os pacotes só baixam quando pedidos.
- Folha para imprimir: 12 posições, 6 por página, com respostas em página separada. Dos seus erros, por tema ou por abertura. Também salva em PDF.
- Ajuda (?): começa pela tela em que você está. "Onde fica cada coisa" e "Classes de lance" ficaram recolhidas.
- Teste final do repertório: três forças de motor na partida. A medalha tem o mesmo critério nas três.
- Aberturas favoritas sem medalha: os erros nelas entram antes no Quintal, em até metade das vagas novas do dia.
- Medalhas de abertura aparecem também junto das conquistas, em Sua semana.
- Idioma: trocar em uma aba muda as outras. Com exercício ou partida em curso, espera você sair dali.
- Partidas: placar do dia por extenso, e o toque em "difícil", "mediana", "firme" ou "afiada" explica a faixa de precisão.
- Treinar: "Mate em um e finais de peões" virou uma entrada só; as lições de peões continuam lá dentro.
- Aviso de análise rápida em uma linha.
- Quem tem rating até 600 e precisão média abaixo de 65% em pelo menos 5 partidas vê uma sugestão das lições, que some para sempre no ×.
- Registro de treino: espeto, descoberto, desvio, sacrifício, defesa e promoção têm tema próprio, em vez de "outro".
- Tempo restante da análise: usa o custo de cada posição já vista. Em 7 partidas, o real ficou entre 0,65 e 1,26 do previsto (antes, 0,52 a 2,11).

Sem mudança em limiares, fórmulas de precisão nem calibração.

[Publicada e verificada](https://5e3a8cb9.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.82.0-beta (24/12/2026) — Tempo da análise e correções do QA na 7.81.0

- Tempo restante da análise: conta a conferência final, mede a velocidade sem o tempo de ligar o motor e só aparece com base suficiente. Durante a conferência aparece quantas posições faltam, no lugar de um palpite de tempo.
- Partidas: buscar de novo o mesmo jogador atualiza a lista guardada, mesmo com "só estou vendo". Quando a lista ou o diagnóstico de outra pessoa não fica salvo, a tela avisa.
- Análise no celular: a lista de lances rola com a página, sem rolagem dentro de rolagem; as setas continuam à vista.
- Datas: Treinar usa o mesmo dia local de Partidas.
- Explicação dos lances de abertura: usa o nome que a abertura tinha naquele lance (1.e4 não é mais "Siciliana") e diz a ideia do lance.
- "Minha análise de uma partida" e "Revisar os que errei" abrem na seção certa.
- Contra o bot: o botão de baixo agora é "Jogar outra", para não repetir "Nova partida".
- Livros: o ID do estudo tem 8 letras ou números.

Sem mudança em limiares, fórmulas de precisão nem calibração.

[Publicada e verificada](https://2bc837b5.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.81.0-beta (23/12/2026) — Correções do QA profundo da 7.80.0

Graves
- Diagnóstico: quem respondia "Não sei" ou "Pular" na primeira pergunta não via o resultado; os botões da última pergunta pareciam mortos e reabrir ficava em "Farejando…". Agora o resultado salvo abre na hora, com progresso real, botão de parar ou cancelar e mensagem quando algo falha.
- Explicação "perde material": mostra a sequência inteira até a captura que decide, com o número dos lances, e ignora trocas que se pagam.
- Ajuda (?): abre por cima e não refaz mais a página. Exercícios do Fischer e os outros treinos continuam onde estavam.
- Partida cancelada pelo Chess.com ou Lichess aparece como "Cancelada", e o placar do dia avisa quantas foram. Ela não tem vencedor, por isso não entra em vitória, empate ou derrota.

Telas estreitas
- Fim da rolagem dentro de rolagem nas páginas; botão "Nova partida" inteiro a 500 px; sem rolagem lateral na análise.

Outros
- Tempo restante da análise só aparece quando há base para estimar; textos longos usam duas linhas.
- Fischer com 2785 também na lista do Parceiro de clube; "Som de vitória" e "Carregando…"; "Обычный" e "Что нового" em russo; rótulo do tabuleiro acompanha o idioma; singular no calendário do Caderno; um só botão de sair nos exercícios; a sombra do peão não some mais com a luz de frente.

Novo
- Rever meus erros: "Erro 1 de 5", saída sempre à vista e resumo no fim.
- Começar revisão: vai ao primeiro momento importante, com "Próximo".
- Diagnóstico: abre no último resultado, com "Atualizar" separado no topo.
- Ajustes: atalhos para Contas, Dados, Som, Aparência e Motor.

Sem mudança em limiares, fórmulas de precisão, calibração nem nas 5 notas.

[Publicada e verificada](https://6bb3a5a2.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.80.0-beta (23/12/2026) — Tamanho do tabuleiro nas Configurações

- Configurações, Aparência: "Tabuleiro da análise", Grande ou Menor, nos 4 idiomas. É a mesma preferência do botão embaixo do tabuleiro, que continua: mudar em um lugar muda no outro. Só aparece no computador, como o botão.

[Publicada e verificada](https://bd8e8f72.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.79.0-beta (23/12/2026) — Estudo do Lichess por link, promoção e mate de bispo e cavalo

- **Livros:** cole o link de um estudo público do Lichess e ele vira livro, com tabuleiro e treino. O navegador pede direto ao Lichess; vai só o código do estudo. Estudo privado, link errado e falta de internet têm aviso próprio. A página de privacidade explica.
- **Trilha do zero:** lição "Promover", com a escolha da peça: uma promoção a cavalo que ataca rei e dama e uma a torre que evita o empate por afogamento.
- **Academia de finais:** mate de bispo e cavalo, conferido na tablebase do Lichess (mate em 19 lances com jogo perfeito).

[Publicada e verificada](https://5866f2c7.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.78.0-beta (23/12/2026) — Textos de apresentação e GitHub

- Título da página, texto do rodapé, descrição para buscadores e imagem de compartilhamento refeitos. Falam de aprender, treinar, analisar e jogar, sem "PGN". No site, valem nos 4 idiomas; buscadores e links compartilhados recebem a versão em português.
- README refeito em português, espanhol, inglês e russo, só com o que já está no ar.
- Bloco de feedback, linha de versão, créditos, "Sobre e licenças" e aviso de beta não mudaram.

- Início sem partidas: em telas médias e no celular, o peão não passa mais por trás do texto. O título em russo cabe ao lado dele.

[Publicada e verificada](https://f89c4705.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.77.0-beta (23/12/2026) — Diagnóstico das partidas, confirmação ao sair e jogadores famosos

**Diagnóstico das partidas** (Início e Caderno)
- Uma pergunta por tela, sempre com "Pular": usuário, "é você?", ritmo, o que te trava, tempo por dia e rating dos sonhos. Quem já tem a conta salva não digita de novo.
- O motor lê as últimas 15 partidas enquanto a pessoa responde. O progresso é o real; dá para ver o resultado parcial, parar e continuar depois. "Atualizar" lê só as partidas novas.
- O resultado diz por onde começar e abre o treino que o site já tinha: suas posições, Lance seguro?, Pensar primeiro, Defesa e conversão, finais, aberturas ou problemas. Mostra mate perdido e permitido, peça pendurada, garfo, cravada, relógio, vantagem não convertida e aproveitamento por abertura. Cada número abre as posições, com filtro "encontrei", "deixei passar" e "permiti".
- As áreas vêm em ordem pela chance de vitória perdida nos erros. Não há "+X de rating": o site não tem dado de referência por faixa.
- Caminho até o rating escolhido em degraus redondos (621 vai para 700), com o treino de cada um. Sem prazo e sem previsão. Bater o degrau aparece na próxima atualização.
- Mini aula com o lance em que você saiu da teoria, tarefas de hoje para marcar e um compromisso opcional, que usa a meta de Sua semana.
- É uma prévia: não entra no histórico, nas notas nem na precisão. Os cortes de erro são os da análise. Entra no backup e pode ser apagada.
- Tempo medido no PC, 15 partidas de blitz: 3 em 1,9 s e 15 em 11 s. Em celular simulado, com um motor só: 5,4 s e 29 s. Um celular real tende a demorar mais; não foi medido.

**Sair sem perder**
- Fechar ou recarregar a aba só pergunta quando algo se perderia: partida em andamento, análise, diagnóstico, edição ou leitura de livro. Fora disso, sai direto.
- A partida contra o motor é gravada a cada lance e pode ser retomada pelo Início, inclusive onde o navegador não mostra o aviso.

**Jogadores famosos**
- Quem não tem conta salva pode ver as partidas públicas de Magnus Carlsen, GothamChess e Hikaru Nakamura, no Início, em Partidas e no diagnóstico. Só iniciais, com aviso de que eles não apoiam o site. Nada entra no Caderno, nas notas, no plano nem na sequência.

Nada mudou nos limiares, nas fórmulas de precisão nem na calibração.

[Publicada e verificada](https://b925ce65.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.76.0-beta (23/12/2026) — Vinte níveis, trilha do zero, sons e exercícios com estrelas

**Parceiro de clube**
- Vinte níveis, de 100 a 4000, cada um com nome e jeito próprios. O 2800 é a homenagem a Bobby Fischer; com ele desligado em Ajustes, o nível continua com outro nome.
- Modo treino, desligado por padrão: a barra de avaliação aparece durante a partida e um aviso diz quando ela caiu depois do seu lance, sem contar a resposta. Dá para ligar e desligar no meio do jogo.
- Até 1800, os lances vêm das redes Maia (jogadas de pessoas). Os níveis fracos escolhem lances piores que gente de verdade joga, e não lances ao acaso.
- Medido com partidas entre vizinhos, pontos do mais forte: 100→200 82%, 200→300 86%, 300→400 61%, 400→500 75%, 500→700 64%, 700→900 75%, 900→1000 67%, 1000→1200 69%, 1200→1500 84%, 1500→1700 65%, 1700→1800 58%, 1800→2000 68%, 2000→2200 75%, 2200→2500 75%, 2500→2800 81%, 2800→3000 88%, 3000→3200 96%. De 13 a 51 partidas por par: a ordem é clara, o tamanho de cada degrau é aproximado.
- 3200, 3500 e 4000 quase não se separam entre si: 54% e 50%, quase tudo empate. O 4000 pensa quatro segundos por lance, com o motor no máximo.

**Trilha do zero (Iniciante)**
- Oito capítulos, começando pelas peças: figura, nome, movimento e captura, uma por vez, com exercício no tabuleiro. Depois tabuleiro, xeque, lances especiais, valor das peças, primeira partida contra o nível 100, abertura a final e, por último, como ler a análise.
- "Já sei isto" pula um capítulo. Quem já tinha feito as lições antigas de peças continua com elas feitas.

**Estrelas**
- Cada exercício vale até 3 estrelas; perde por tentativa errada ou por passar do mínimo de lances. Dá para repetir, a melhor nota fica, e nada bloqueia o avanço.
- 18 lições extras com 107 posições das lições do Lichess (AGPL-3.0, com crédito). Textos, nomes, ordem e desenho são do Chesstelier.

**Sons**
- Sete pacotes em Configurações, com botão para ouvir lance, captura, roque, xeque, promoção e fim. O de madeira continua como padrão. Brilhante e capivarada não mudam. A escolha entra no backup, e os arquivos só baixam quando usados.

Nada mudou nos limiares, nas fórmulas de precisão nem na calibração.

[Publicada e verificada](https://5e316315.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.75.0-beta (23/12/2026) — Bugs na tela de análise

- **Tudo na tela, no computador:** tabuleiro, botões de navegação, gráfico e linha do motor cabem sem rolar, com o tabuleiro grande e com o menor. No "Tabuleiro menor", o gráfico saiu de baixo da dobra e ocupa a coluna da direita, onde havia um vazio; o tabuleiro desse modo também cresceu. Em tela baixa e larga aparecem as três linhas do motor ao lado dos lances.
- **Comentário e motor iguais:** a frase "Linha do motor" usa a mesma análise do painel e da seta, e muda junto quando o motor muda de ideia. Vale para o treinador Fischer e para os demais.
- **Resultado:** partida que termina em mate mostra 1-0 ou 0-1 mesmo quando o PGN traz "*". Sem resultado, o asterisco solto não aparece mais.
- **Números com vírgula** em português, espanhol e russo; em inglês, ponto. O PGN exportado continua com ponto, como manda o formato.
- **Desafios contra o Stockfish:** o motor completo (99 MB, só na primeira vez) começa a baixar ao abrir a lista, e a tela mostra o progresso do download em vez de "pensando". Antes, o primeiro lance esperava 28 s sem explicação.
- Nada mudou nos limiares, nas fórmulas de precisão nem na calibração. O "!" em 4...bxc6 ficou como estava.

[Publicada e verificada](https://d849135d.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.74.0-beta (23/12/2026) — Desafios contra o Stockfish

Em Treinar, Jogar. Você joga de brancas com o exército completo; o motor joga na força máxima, com menos peças ou com uma regra. Todos os níveis ficam abertos, e os cumpridos entram no backup.

| Nível | O motor joga | Simulado 1400 | Motor pleno dos dois lados |
|---|---|---|---|
| 1 | só com rei e peões | 9 de 9 | 9 de 9 |
| 2 | só com rei e dama | 8 de 9 | 8 de 8 |
| 3 | sem dama e sem torres | 8 de 9 | 8 de 8 |
| 4 | com rei, dama e peões | 7 de 9 | 8 de 8 |
| 5 | sem dama e sem uma torre | 7 de 12 | 11 de 11 |
| 6 | mate só com bispo, cavalo ou peão (vencer, empatar ou aguentar 40 lances) | 7 de 9 | 8 de 8 |
| 7 | sem as duas torres | 1 de 9 | 8 de 8 |
| 8 | sem a dama | 1 de 9 | 8 de 8 |
| 9 | sem uma torre | 0 de 9 | 8 de 8 |
| 10 | sem um cavalo | 0 de 9 | 8 de 8 |
| 11 | completo, força máxima | não medido | 0 de 8 |

- **Medida:** o "simulado 1400" é o próprio motor limitado, não uma pessoa. As amostras são pequenas e servem só para ordenar os níveis.
- **Regra do nível 6:** o motor nem chega a considerar os lances que dariam mate com dama, torre ou rei. Peão que vira dama e dá mate também não vale.
- **Notas:** partidas de desafio não contam nas notas do Caderno, porque o motor joga com menos peças.
- Dá para analisar a partida, recomeçar o mesmo nível ou ir ao próximo.

[Publicada e verificada](https://934943d4.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.73.0-beta (23/12/2026) — Teste ao vivo da 7.72.0

- **Parceiro de clube, sair:** "Sair da partida" volta para a página do Parceiro de clube, e não mais para o Tabuleiro livre. Para rever os lances, use "Analisar esta partida".
- **Menu:** durante a partida, o topo marca "Treinar", de onde ela veio. Vale também para o bot do Fischer.
- **Barra de avaliação:** some em qualquer partida contra o motor ou os bots.
- **Foto de fundo:** o texto cinza agora tem contraste de pelo menos 6 para 1, e os claros e escuros da foto ficam mais suaves por baixo dele. A foto continua lá.
- **Download do nível:** a frase "Não deu para baixar" some quando você tenta de novo.

[Publicada e verificada](https://d414c8ce.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.72.1-beta (23/12/2026) — Parceiro de clube sem espera

- **Primeiro lance rápido no computador:** o nível agora baixa antes de o tabuleiro abrir. E o jogo não espera mais o motor completo, que este adversário não usa. Na 7.72.0, o primeiro lance levava até 19 segundos, ou falhava. O defeito apareceu na conferência no ar.
- Se a internet cair, o site tenta três vezes e depois explica, com o botão pronto para tentar de novo.
- O nível baixado fica guardado no aparelho e não baixa outra vez.

[Publicada e verificada](https://fc711663.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.72.0-beta (23/12/2026) — Parceiro de clube

- **Adversário que erra como gente:** cinco níveis, de 1100 a 1900. Cada um aprendeu com partidas de pessoas daquela faixa no Lichess. Fica em Treinar, Jogar, e também em "Jogar contra o motor".
- **Partida nova ou da posição atual.** No fim, "Analisar esta partida" leva tudo para a análise.
- **Tudo no aparelho:** baixa 1,3 MB só do nível escolhido e depois joga sem enviar nada.
- **Medido:** a rede de 1500 acertou 51% dos lances de humanos de 1400 a 1600 (300 lances reais). No computador de teste, cerca de 40 ms por lance.
- **Origem:** redes do projeto Maia (CSSLab, Universidade de Toronto, GPL-3), sem alteração. O executor é código próprio. Crédito em Sobre e licenças e no CREDITOS.md.
- O número é a faixa das partidas estudadas, não um rating oficial.

[Publicada e verificada](https://a47186c6.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.71.0-beta (23/12/2026) — Teste ao vivo da 7.70.0

- **De quem foi o erro:** o Início agora diz "do adversário" quando a capivarada foi dele. Vale também na lista "Suas partidas".
- **Um só lance decisivo:** Início, Resumo e painel do lance usam o mesmo critério (a maior perda de pontos esperados) e as mesmas porcentagens, do lado de quem jogou. Antes, o Início fazia outra conta, sem o rating. Nenhum limiar, fórmula de precisão ou calibração mudou.
- **Contagens separadas:** "Plano de hoje: 0 de 5 tarefas feitas" e "Sequência de dias: garantida hoje", ou quantas posições faltam.
- **Ajustes:** a caixa "Incluir livros" fica ao lado do texto, e o seletor mostra "Chess.com" inteiro.
- **Modos de tática:** os oito tempos ficam em duas linhas de quatro no computador e em pares no celular.
- **Início:** um só fio entre os blocos, sem faixa vazia. No celular, o convite para instalar não abre mais um vão enorme.
- **Livros:** o texto institucional tem respiro depois do último livro.

[Publicada e verificada](https://59419747.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.70.0-beta (23/12/2026) — Coleções e aberturas nos livros

- **Coleções:** em qualquer posição de um livro, dê um nome e junte exercícios ("Para sábado"). Cada coleção vira um filtro na lista e pode ser treinada como os outros filtros. Valem dentro de cada livro.
- **Filtro por abertura:** posições que pertencem a uma partida do livro mostram a abertura dela. Diagramas soltos não entram, porque o livro não diz de que partida vieram.
- **Notas e favoritos não se perdem mais:** antes, quando o site relia um livro para melhorar a leitura, as notas e os favoritos das posições sumiam. Agora ficam, junto com as coleções. O que já tinha sido apagado só volta por um backup anterior.
- As coleções entram no backup quando os livros são incluídos.

[Publicada e verificada](https://4aa46d74.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.69.0-beta (23/12/2026) — Muito mais problemas e livros mais fiéis

- **Problemas: 440.492 posições**, contra 25.652 antes. São as mais populares do banco aberto do Lichess (CC0), em blocos de cerca de 27 KB baixados só quando preciso. O site não abre mais devagar por isso.
- **Repetição corrigida:** sair de um problema sem responder não o marcava como visto, e cada tema tinha só 329 por nível. Agora um problema já visto só volta depois de esgotar o tema. A revisão dos errados continua igual.
- **Fim do nível:** quando acabam os problemas do seu nível num tema, vem um do nível vizinho, com aviso.
- **Lichess com crédito visível** na aba Problemas e em "Créditos e licenças".
- **Livros, lances soltos:** lances sem número no meio do texto ("Cxb5 … cxb5 … Axb5+") viram clicáveis quando são legais a partir do diagrama da mesma página. Se não der para provar, ficam como texto.
- **Livros, frases inteiras:** o diagrama espera a frase terminar em vez de cortá-la.
- **Livros, partidas conhecidas:** se o diagrama é de uma das partidas históricas do site, aparece "Ver os lances até aqui".
- **Livros, botões:** marcar capítulo, baixar texto e notação ficam em linha. No celular, os botões do tabuleiro não quebram mais palavras no meio.
- O zip do código-fonte traz o primeiro bloco de cada tema; os outros estão no repositório e no próprio site.

[Publicada e verificada](https://4c836c2f.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.68.0-beta (23/12/2026) — Notícias

- **Notícias**, em Partidas: torneios ao vivo, em breve e terminados, com local e horário no fuso da pessoa.
- **Resultados por rodada**, com busca por jogador. Cada partida abre na análise e não entra nas suas estatísticas.
- **Sem servidor:** o navegador consulta a API pública de transmissões do Lichess só quando a página é aberta, com pausa entre pedidos iguais. Sem fotos nem textos copiados; a fonte fica visível, com link.
- Links para ler mais: FIDE, The Week in Chess e Lichess. Os feeds da FIDE e do The Week in Chess não puderam entrar na lista, porque não aceitam leitura direta do navegador.

[Publicada e verificada](https://e96bdd0f.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.67.0-beta (23/12/2026) — Planilha de papel

- **Foto da planilha:** em Partidas, PGN, "Planilha de papel". A IA lê os lances e a pessoa confere um por um. O lance impossível fica marcado, com sugestões parecidas que são legais.
- **Só abre depois da conferência.** Se faltar resolver um lance, dá para abrir até o anterior.
- **Antes de enviar**, mostra a foto, a estimativa de tamanho e o aviso de que ela vai para o Google. Só no modo "Minha chave". O site não guarda a foto.
- **Sem IA**, os lances podem ser digitados na mesma lista, na notação da tela.
- Testado com a IA simulada; falta uma planilha real com chave real.

Publicada junto com a 7.68.0.

## 7.66.0-beta (23/12/2026) — Livros por tema

- **Filtro por tema** nas posições do livro: mate, garfo, peça pendurada e cravada. O tema sai da solução impressa, com a mesma regra usada nas partidas, e só em exercícios prontos.
- Cada filtro também serve para treinar e exportar aquele tema.
- **"Exercícios ligados aos meus erros"** na estante: procura em todos os livros o tema que mais aparece nas suas partidas.

Publicada junto com a 7.68.0.

## 7.65.0-beta (23/12/2026) — Entrar com Lichess

- **Opcional:** o navegador fala direto com o Lichess para saber qual é a conta e trazer até 2.000 partidas por vez. Não pede nenhuma permissão, nem de jogar, ler mensagens ou ver o e-mail.
- **Aba "Lichess" em Partidas**, com os mesmos filtros. Ao abrir o site, as partidas novas chegam sozinhas, no máximo a cada 15 minutos.
- **Parar e continuar** sem perder nem repetir partidas; espera quando o Lichess pede; avisa quando a conexão expira ou falta internet.
- **A chave da conexão** fica só no navegador, fora do backup. "Desconectar" apaga e cancela no Lichess. "Apagar meus dados" também.
- Buscar pelo nick, sem conectar, continua igual.
- **Correção:** no celular, o botão "O que é desenvolver?" empurrava a tela da análise para o lado (desde a 7.63.0).
- Testado com o Lichess simulado; falta uma conexão com conta real.

[Publicada e verificada](https://fa9a7c46.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.64.0-beta (23/12/2026) — Conversar com o treinador e dica do dia

- **Dica do dia no Início:** sai dos temas que mais aparecem nos seus erros graves, muda por dia e traz o botão para treinar aquele tema. É feita pelo próprio site, sem IA.
- **Conversa geral com o treinador:** dúvidas de xadrez, fraquezas e o que treinar, a qualquer momento, pelo Início, pelo Caderno ou de dentro da conversa sobre um lance. Usa só a chave de IA da própria pessoa.
- **O que vai para a IA:** um resumo curto de erros e treinos, sem nomes, e a pergunta. A resposta é recusada se trouxer lance ou avaliação que não esteja no resumo ou na pergunta, ou citação atribuída a jogador famoso.
- **Dica de hoje com IA:** opcional, só ao tocar, uma por dia.
- **Caderno:** a moldura encostada nos textos à esquerda saiu.
- **Privacidade** reescrita por partes: o que fica no aparelho, o que sai e quando, e como apagar. Agora cita a voz do modo às cegas, as fotos do tabuleiro e a conversa geral.
- **README** com capturas e as funções novas.
- Testado com IA simulada; falta uma conversa com chave real.

Publicada junto com a 7.65.0.

## 7.63.0-beta (23/12/2026) — Explicações concretas e análise com respiro

- **Explicação dos lances:** diz o que o lance ataca, defende ou permite; nos erros, a causa mostrada pelo motor; o que o melhor lance fazia; e a linha do motor quando o lance já era o melhor. Só fatos do motor e das regras. O treinador antes cortava justamente a frase com a causa.
- **Definições básicas** saíram do texto. Para quem está começando, ficam atrás de um toque ("O que é desenvolver?").
- **Gráfico:** os marcadores não se cobrem mais nem encostam nos botões. Quando ficariam juntos, aparece o mais grave.
- **Resumo:** nome longo em uma linha, um único selo "provisório" ou "refinando" e progresso em uma linha.
- **Nomes dos jogadores** não encostam mais no tabuleiro, e a pergunta "Qual foi o seu lado?" aceita nome longo.
- Limiares, fórmulas e calibração iguais.

[Publicada e verificada](https://73453107.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.62.0-beta (23/12/2026) — Sua semana

- **Sua semana** (Caderno): resumo da semana ou do mês com dias treinados, problemas, partidas, precisão e variação, melhor e pior partida, tema que mais melhorou e o que rever. Dá para salvar como imagem, feita no aparelho.
- **Meta da semana**, opcional, com três sugestões a partir do seu ritmo real. Não bater não zera nada.
- **Desafio da semana:** 20 problemas do tema que mais aparece nos seus erros.
- **Recordes** e **37 conquistas**, guardadas no backup. Cada uma avisa uma vez só.
- **Início:** "Continue de onde parou", o andamento da meta e, uma vez por semana, o aviso de que o resumo está pronto. Dá para desligar em Ajustes.
- **Lembrete** pelo calendário do aparelho. Sem servidor, o site não consegue avisar quando está fechado, então o evento diário vai para o seu calendário.
- **Partidas históricas** passam a mostrar também partidas com o tema que você mais erra.
- Limiares, fórmulas e calibração iguais.

Publicada junto com a 7.63.0.

## 7.61.0-beta (23/12/2026) — Às cegas

- **Partida às cegas** (Treinar, Às cegas): tabuleiro vazio contra o motor, em três forças sem rating medido. O lance pode ser digitado (e4, Cf3, "cavalo f3", g1f3) ou falado, onde o navegador tem reconhecimento de voz. PT, ES, EN e RU.
- O app diz o lance do adversário em texto e, se você quiser, em voz alta. "Espiar" mostra as peças por 3 segundos e é contado. No fim, o tabuleiro aparece e a partida pode ser analisada.
- **Aberturas de memória:** leia a linha, esconda as peças e jogue o seu lado. Curtas (4 a 7 lances, do catálogo de aberturas) ou longas (15 a 25 lances, do começo de partidas históricas já creditadas).
- **Microfone:** só liga no toque. O navegador pode enviar o áudio ao serviço de voz dele, e a tela avisa. O Chesstelier não grava nem recebe nada.
- Limiares, fórmulas e calibração iguais.

[Publicada e verificada](https://8cc3a941.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.60.0-beta (23/12/2026) — Treinos com relógio

- **Corrida de 10** (Modos de tática): dez problemas no menor tempo, 10 s a mais por erro, e a cada problema quanto você está à frente ou atrás do seu recorde.
- **Sem errar:** continua até o primeiro erro, cada vez mais difícil.
- **Tempo por problema:** Livre, 60, 30, 10, 5, 3 e 1 s, ou o seu tempo de 1 a 300 s. Quando acaba, mostra a solução. Recorde separado por nível.
- **Tempo por casa** no Treino de casas, com os mesmos níveis e recorde próprio.
- **Erro por tempo esgotado** é contado à parte no seu Caderno, na evolução dos treinos.
- Nada disso muda a nota dos Problemas nem gasta vidas. Limiares, fórmulas e calibração iguais.

[Publicada e verificada](https://8d5d2286.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.59.0-beta (23/12/2026) — Meu estilo com imagens próprias

- **Foto de fundo** com desfoque de 0 a 40 px, escurecer ou clarear e ajuste (preencher, inteira, centralizar). Há 4 fundos prontos, desenhados no próprio site. A cor do tema cobre a foto só o necessário para o texto passar de 4,5:1 em qualquer ponto; se cobrir demais, o painel sugere aumentar o desfoque.
- **Fotos nas casas** claras e escuras, cada uma opcional, repetidas em cada casa ou cobrindo o tabuleiro todo, com zoom, posição, brilho e prévia. Avisa quando as casas ficam quase iguais ou a foto tem detalhe demais.
- **Peças próprias:** uma por uma ou várias de uma vez (wK.png, bQ.png). As que faltarem usam o conjunto escolhido.
- **8 tabuleiros novos:** Madeira, Mármore, Vidro, Neon, Papel, Monocromático, Alto contraste e Daltônico.
- **Privacidade:** as imagens ficam só no aparelho, reduzidas (fundo até 2048 px, casas 512, peças 256). JPG, PNG ou WebP, até 15 MB, sem endereço externo. Entram no backup só se você marcar "Incluir minhas imagens". "Remover imagens" e "Apagar meus dados" as eliminam.
- **Só em Meu estilo:** voltar ao Original esconde tudo, sem apagar.
- Não mudaram: limiares, fórmulas de precisão e calibração.

[Publicada e verificada](https://42725a6a.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.58.0-beta (23/12/2026) — Telas de treino no visual novo

- **Todas as páginas de treino** usam agora a linguagem do Início, de Livros e do Caderno: largura inteira, título grande, seções separadas por linha e listas sem caixas. Vale para Problemas, Quintal, Iniciante, Lance seguro?, Pensar primeiro, Aberturas, Armadilhas, Finais, Mate em um, Treino de casas, Visão tática, Partidas históricas, Fischer, Modos de tática, Defesa e conversão, Rival e Elo.
- **Durante o exercício** o título encolhe e o tabuleiro cabe inteiro na tela do computador.
- **Treino de casas** usa as cores do seu tabuleiro, em vez do verde fixo, e fica ao lado dos botões no computador.
- **Miniaturas** de Finais e de Defesa e conversão saem todas do mesmo tamanho.
- Só aparência: nenhuma função, botão ou dado mudou. Limiares, fórmulas e calibração iguais.

[Publicada e verificada](https://fa10013a.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.57.0-beta (23/12/2026) — Vidas que não bloqueiam, teste de nível para rever e cor da peça escolhida

- **Problemas:** com as vidas zeradas dá para continuar. Um aviso aparece uma vez no dia, com "Continuar sem vidas" e "Rever erros". A nota e a chama seguem contando, e 3 acertos seguidos devolvem uma vida.
- **Rever erros antes da data** não adianta a revisão marcada.
- **Teste de nível:** as respostas ficam guardadas. Tocar em cada área, ou em "Revisar respostas", mostra posição, sua resposta e a certa em cores diferentes, com anterior, próxima e "Só os erros". Dá para mover as peças e voltar à posição, sem motor; "Analisar" é opcional. Entra no backup. Testes feitos antes desta versão não guardavam as respostas.
- **Os 6 níveis** ficam em uma linha no computador e em 3 + 3 no celular.
- **Cor da peça escolhida e dos lances possíveis** em Ajustes, Personalizar, com prévia e "Voltar ao padrão". O padrão continua verde.
- Não mudaram: limiares, fórmulas de precisão, calibração e a conta da nota dos Problemas.

[Publicada e verificada](https://69fb8393.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.56.0-beta (23/12/2026) — Cores de marcação no tabuleiro

- **Último lance** em roxo translúcido, no lugar do verde-limão, com cor à escolha.
- **Padrões novos:** seta azul e casa marcada como quadrado vermelho. Quem já tinha escolhido uma cor continua com ela. Círculo e outras cores seguem disponíveis.
- As setas do motor e as dicas do site usam a cor da seta, para uma dica nunca parecer erro.
- **Alto contraste** (desligado por padrão): contorno rosa nas casas de saída e chegada, com cor à escolha.
- Vale em todos os tabuleiros e temas, e entra no backup e nos perfis de tema.
- Não mudaram: limiares, fórmulas de precisão, calibração e formato do backup.

[Publicada e verificada](https://7f3e4139.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.55.0-beta (23/12/2026) — Explicação a fundo com a IA do usuário

- **"Explicar a fundo com IA"** dentro de "Por quê?": abre a conversa sobre o lance e já pede o que ele tenta, o que permite, por que a linha do motor é melhor e o que lembrar. Depois dá para continuar perguntando.
- A IA recebe só dados do app: até 5 linhas do Stockfish, a classe do lance e a chance antes e depois. Resposta com lance ou avaliação decimal fora desses dados é recusada, como já era no "Perguntar". Nomes dos jogadores não são enviados.
- Com o Fischer de treinador, o texto da IA aparece como "Treinador (IA)", nunca com o nome dele.
- É opcional: sem IA configurada, o botão leva à tela de escolha.
- Não mudaram: limiares, fórmulas de precisão, calibração e formato do backup.

[Publicada e verificada](https://0c9bad91.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.54.0-beta (23/12/2026) — Análise com tabuleiro grande no computador

- No PC, a análise abre com o tabuleiro ocupando de 80% a 90% da altura útil e um painel estreito ao lado, sem rolar a página para ver o tabuleiro inteiro.
- **"Tabuleiro menor"**, embaixo do tabuleiro, traz o layout anterior. A escolha fica salva.
- Topo mais baixo; lance e avaliação numa linha; treinador e abertura menores, com "Ver mais" quando a fala não cabe; gráfico dentro do painel; Stockfish com a primeira linha aberta e "Mais linhas e opções" para o resto. Resumo, Lances e Insights continuam nas abas.
- Em tela larga e baixa, a lista de lances fica ao lado das linhas do motor; pelo menos 6 lances visíveis de 1024×600 para cima.
- O celular fica como estava.
- Não mudaram: limiares, fórmulas de precisão, calibração, dados salvos e formato do backup.

[Publicada e verificada](https://166ef118.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.53.0-beta (23/12/2026) — Polimento dos treinos e retomar de onde parou

- **Séries** (Lance seguro?, Pensar primeiro, Visão tática, Fischer, Partidas históricas e Quintal): Anterior, Pular e Refazer. Pular não conta como erro; refazer não conta de novo.
- **Retomar**: sair no meio guarda o treino, o número e as respostas, mesmo depois de fechar o site. Um cartão em Treinar oferece "Retomar" ou "Deixar para depois"; na página do treino dá para recomeçar do zero.
- **Mover as peças dos dois lados** depois da resposta, também nos problemas, nas lições, no Quintal e em Rever meus erros. Não conta tentativa nem muda nota.
- **Lance seguro?**: não pergunta mais sobre lance que já é mate, e ganhou "Ver solução", com um lance seguro, o motivo e a punição.
- "Voltar" dentro do exercício virou "Sair". Mais espaço entre Meus dados e Adicionar à tela inicial.
- Não mudaram: limiares, fórmulas de precisão, calibração e formato do backup.

[Publicada e verificada](https://7361f239.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.52.1-beta (23/12/2026) — Correção da tela Partidas no computador

- **Partidas no PC:** o cartão de dica ("Em Ajustes você muda cores, peças...") entrava como coluna da grade, empurrava as contas para a direita e espremia a lista. Agora ocupa a linha inteira.
- **Setas:** toda seta volta a ter ponta. Os tabuleiros da página dividiam o mesmo identificador de ponta, e ela sumia quando o primeiro tabuleiro estava escondido.
- **Estilos da 7.52.0:** 21 regras de tamanho e espaço tinham sido gravadas com erro de escrita e eram ignoradas pelo navegador. Corrigidas.
- Nada mudou em limiares, fórmulas, calibração, dados salvos ou backup.

[Publicada e verificada](https://769bec13.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.52.0-beta (23/12/2026) — Rever erros na hora e fim do plano de QA

- **Rever meus erros**: se o lance jogado está entre os que a análise já calculou, a resposta sai na hora, sem motor. Se faltam linhas, elas são calculadas enquanto a pessoa pensa, e as do próximo erro em seguida. Só um lance fora delas é conferido depois.
- **"Por quê?"** nos erros junta o melhor lance, o que acontece depois, o que treinar, "Tentar de novo" e um treino do tema.
- **Treinar** começa por objetivo e por tema. As entradas de antes continuam todas abaixo.
- Textos muito pequenos ficaram maiores.
- Não mudaram: limiares, fórmulas de precisão, calibração, dados salvos e formato do backup.

[Publicada e verificada](https://a982b4c6.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.51.0-beta (23/12/2026) — Fischer: rosto novo e versão toda colorida

- **Duas versões**: preto e branco (sem cor nenhuma) e colorida (pele, cabelo, olhos, boca, mãos e roupa). A cor do terno, da gravata e da camisa só aparece na colorida. Quem já tinha escolhido cor de roupa passa para a colorida.
- **Rosto novo**, escolhido pelo Eduardo entre cinco desenhos próprios.
- **Mãos redesenhadas** em imprecisão, livro, melhor, excelente, capivarada, chance perdida, vitória e pensando.
- **Reações**: Bom continua igual; Ótimo sorri sem mostrar os dentes; Melhor sorri com a planilha; Excelente faz o polegar para cima; Brilhante continua surpreso. Erro virou careta, Capivarada cobre o rosto com as mãos, e a Derrota é sentado no chão.
- Animações refeitas para as poses novas; com movimento reduzido, ficam paradas.
- Não mudaram: limiares, fórmulas de precisão, calibração, dados salvos e formato do backup.

[Publicada e verificada](https://a7806789.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.50.0-beta (23/12/2026) — Tabuleiro pelo teclado, prévia da última partida e sombra de dama

- **Teclado**: Tab chega ao tabuleiro, as setas andam pelas casas, Enter escolhe e joga, Esc solta. O leitor de tela ouve a casa e a peça. Fora do tabuleiro, as setas continuam andando pelos lances.
- **Prévia automática da última partida** no Início, só com conta salva como sua. Usa um processo leve do motor, para com a aba oculta e ao sair do Início, não dá notas, não entra no histórico nem no Caderno, e abrir a partida faz a análise completa. Desliga na própria prévia ou em Minhas contas.
- **Peão do Início**: a sombra é uma dama e segue o mouse. Fica parada no celular e com movimento reduzido.
- Não mudaram: limiares, fórmulas de precisão, calibração, dados salvos e formato do backup.

[Publicada e verificada](https://668a5cfd.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.49.0-beta (23/12/2026) — Fischer padrão, bot completo e fim das patinhas

- **Treinador padrão**: Fischer. Quem tem outro treinador gravado continua com ele. O Pibble era o padrão sem registro, então quem o usava precisa escolher de novo, uma vez, em Ajustes.
- **Corrigido**: a faixa de progresso continuava com o desenho do treinador anterior.
- **Ver reações** em cada treinador. **Ícones**: a pata saiu do menu e da medalha.
- **Bot e motor**: Desistir, Nova partida e Analisar esta partida, já com o lado e o resultado certos.
- **Cores das classificações** mais saturadas e com mais contraste no claro. Só as cores: limiares iguais.
- **Início**: o lance da manchete vai com letras (Tc6). **Partidas**: sem treinador na lista vazia.
- **Fischer**: Ótimo, Melhor, Excelente, Bom, Vitória e Derrota têm poses próprias, e o sentado no chão ficou maior.
- **Roupa do Fischer** em Aparência: cores de terno, gravata e camisa, com botão para voltar ao preto e branco.
- **Texto**: peso normal ou negrito, e quatro fontes livres (Source Sans 3, Manrope, Literata, Noto Serif), servidas pelo próprio site e baixadas só por quem escolher.
- **Feedback** em destaque no rodapé. **Dicas**: Ajustes na segunda visita e favoritos em outra, só no computador.
- Não mudaram: limiares, fórmulas de precisão, calibração, dados salvos e formato do backup.

[Publicada e verificada](https://4f0cbdb0.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.48.1-beta (23/12/2026) — Endereço antigo fechado

- **pawchess.pages.dev** mostra só o aviso de mudança, o link para chesstelier.pages.dev e o botão "Exportar meus dados e livros", em 4 idiomas.
- **Nada é apagado** do navegador de ninguém.
- **Testado**: partidas e um livro criados no endereço antigo, exportados na página fechada e restaurados no novo, em 1440, 1024, 390 e 360 px.
- **Trava**: a publicação para com erro se uma versão tentar reabrir o endereço antigo, e confere no ar que ele está fechado.
- O chesstelier.pages.dev não muda. Limiares, fórmulas, calibração e formato do backup iguais.

[Publicada e verificada](https://ee32b03c.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.48.0-beta (23/12/2026) — Correções do QA e textos que cabem

- **B04**: sem lado definido, o botão diz "Escolha seu lado para rever seus erros" e resolve ali mesmo.
- **B05**: jogar contra o motor oferece "Nova partida" ou "Continuar desta posição".
- **B06**: a pergunta de saída cita o destino real. **B07 e B08**: Caderno e Quintal vazios explicam o motivo certo.
- **B09**: "Sim" não quebra mais em duas linhas. **B10**: a mensagem de progresso não se repete no resumo.
- **B13 e B14**: nomes acessíveis no "×" e nos botões de primeiro e último lance.
- **Caderno**: mostra as partidas fora das notas, o motivo e um botão para escolher o lado.
- **Análise**: "A conferência mudou N lances" compara o primeiro resultado com o final.
- **Backup**: recibo com data, partidas e livros. **Sobre**: "Copiar diagnóstico", sem dados pessoais.
- **Textos cortados**: teste novo mede botões em 4 idiomas a 360 e 390 px. Achou e corrigi cortes no menu em russo, nos sons e nos temas.
- Não mudaram: limiares, fórmulas de precisão, calibração, dados salvos e formato do backup.

[Publicada e verificada](https://e95b0f03.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.47.0-beta (23/12/2026) — Motor e histórico confiáveis (QA B01, B02, B03)

- **B01, motor que "parava" no refinamento**: a causa medida era o vigia do site, que derrubava o motor após 30 s sem linha nova. Com o computador ocupado, uma busca normal ficou 22 s calada. Agora, vencido o prazo, o site pergunta ao motor se ele está vivo e só reinicia se não houver resposta.
- **B02, histórico com valor antigo**: durante a conferência, o que está na tela é guardado. Se ela não terminar, a partida aparece como "Conferência interrompida", com o botão Continuar.
- **B03, aviso de falha em todas as telas**: fica só na partida em que ocorreu e some quando o motor volta.
- Testado com a aba escondida, congelada e com a página travada por 34 s.
- Não mudaram: limiares, fórmulas de precisão, calibração, dados salvos e backup.

[Publicada e verificada](https://74638eb3.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.46.0-beta (23/12/2026) — Todas as partidas históricas comentadas e ligadas às fraquezas

- **Comentários nas 41 partidas** (fecha a 11.23): 167 textos próprios em quatro idiomas, cada um conferido com as regras e com o Stockfish. Quando o lance da partida não é a escolha do motor, o texto diz qual era.
- **O mesmo tema em partidas famosas** (11.14): em Caderno, Fraquezas, cada tema (mate, garfo, peça pendurada e cravada) mostra duas partidas que abrem direto no lance.
- Não mudaram: classificação dos lances, precisão, calibração, reconhecimento de temas, dados salvos e backup.
- O russo dos comentários precisa de revisão por falante nativo. Não testado em iPhone, Android nem Safari reais.

[Publicada e verificada](https://f28fc0d3.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.45.2-beta (23/12/2026) — Verificação do Google, com `<head>` explícito

- **Corrigido**: o Google recusava a metatag porque o HTML não tinha `<head>`, `</head>` nem `</body>` escritos. Agora tem, e a metatag fica dentro do `<head>`.
- A publicação para com erro se a tag sair do `<head>`.
- Nenhuma mudança de função.

[Publicada e verificada](https://11c8cebc.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.45.1-beta (23/12/2026) — Verificação do Google

- **Google Search Console**: metatag de verificação no `<head>` da página inicial, pedida pelo Eduardo. Não remover: a publicação para com erro se ela sumir.
- `robots.txt` e `sitemap.xml` já existiam desde a 7.36.0 e foram conferidos no ar.
- Nenhuma mudança de função.

[Publicada e verificada](https://760c1efc.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.45.0-beta (22/12/2026) — Comentários próprios nas partidas históricas

- **Comentários nos momentos críticos** (11.23, parte): 99 textos próprios em 22 das 41 partidas, da Imortal (1851) a Carlsen × Karjakin (2016), em quatro idiomas. Aparecem no lance certo, e "Próximo comentário" pula de um para o outro.
- Cada texto foi conferido: quando o lance da partida não é a escolha do Stockfish, o comentário diz qual era; ameaças de mate e linhas citadas foram jogadas com as regras.
- **Corrigido: download que às vezes não começava** (PGN, FEN e backup). Em algumas sessões o Chrome ignora um clique criado pelo site dentro de outro clique; agora o site percebe e repete. A mesma proteção vale para os botões que abrem arquivo (PGN, PDF, backup, foto e tema). Era a falha intermitente do teste `diag.cjs` relatada desde a 7.37.0. O teste passou a simular o defeito.
- Não mudaram: classificação dos lances, precisão, calibração, dados salvos e backup.
- Falta do 11.23: as outras 19 partidas têm só a apresentação e a explicação automática. O russo precisa de revisão por falante nativo.
- Não testado em iPhone, Android nem Safari reais.

[Publicada e verificada](https://0603059c.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.44.0-beta (22/12/2026) — Proteção do site, privacidade e dados para buscadores

- **Política de conteúdo** (11.36e): o navegador só executa o script do próprio Chesstelier, conferido pelo resumo SHA-256, e só se conecta aos serviços que o site usa (Chess.com, Lichess, tablebase, Google e Cloudflare para a IA opcional). O site também não pode mais ser aberto dentro de outra página.
- **Privacidade** (11.36b): explica como apagar os dados do aparelho. Em russo, o texto aparecia em inglês; corrigido.
- **Buscadores** (11.36a): dados estruturados do tipo WebApplication, com preço zero, idiomas, licença e autor.
- **README** (11.36d): lista de funções atualizada em português, espanhol e inglês.
- Não mudaram: classificação dos lances, precisão, calibração, dados salvos e backup.
- Falta do 11.36: título por idioma nos resultados de busca (hoje há um endereço só) e a verificação do Search Console, que depende do Eduardo.
- Não testado: IA com chave real e modo compartilhado sob a nova política; iPhone, Android e Safari reais.

[Publicada e verificada](https://9be79815.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.43.0-beta (22/12/2026) — Partidas do seu repertório, aberturas às cegas e evolução nos treinos

- **Partidas-modelo** (11.14, parte): as Partidas históricas mostram primeiro até 3 partidas das aberturas que você joga, dizendo quantas vezes e com que cor. A página de cada abertura também lista as partidas famosas dela.
- **Aberturas às cegas** (11.31h, parte): botão "Às cegas" no treino. As peças somem, a linha segue pela notação e "Mostrar o lance" traz as peças de volta. A escolha fica guardada.
- **Evolução nos treinos** (11.35g), no Caderno: tentativas e acertos dos últimos 28 dias em cada treino, comparados com os 28 anteriores, e a nota dos Problemas por dia. A nota por dia conta a partir desta versão e entra no backup.
- Não mudaram: classificação dos lances, precisão, calibração e dados salvos.
- Falta: linhas longas de abertura (15 a 25 lances) às cegas e partidas-modelo por tema fraco.
- Não testado em iPhone, Android nem Safari reais.

[Publicada e verificada](https://b4bd1a1c.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.42.0-beta (22/12/2026) — Preparação contra um rival e progresso por tema

- **Preparar contra um rival** (11.19e), em Treinar: digite o nick público no Chess.com ou no Lichess. O site lê até 120 partidas dos últimos 4 meses e mostra o que a pessoa joga com cada cor, os pontos por abertura, onde ela pontua menos e quantas derrotas vieram em até 25 lances. "Praticar" abre a abertura com a cor contrária. Os 5 últimos resumos ficam só no aparelho.
- **Progresso por tema** (11.31g, parte), em Problemas: certos na primeira tentativa e total feito em cada tema, com barra. Conta a partir desta versão e entra no backup.
- Não mudaram: classificação dos lances, precisão, calibração e dados salvos.
- Falta do 11.19e: dizer em que lance o rival costuma errar (exigiria analisar as partidas dele com o motor).
- Não testado em iPhone, Android nem Safari reais.

[Publicada e verificada](https://7aac4dcc.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.41.0-beta (22/12/2026) — Partidas históricas, defesa e conversão, armadilhas e modos de tática

- **Partidas históricas** (11.23): 41 partidas famosas, de 1851 a 2016, com filtros por época, ideia, dificuldade, jogador e abertura. Abrem já avaliadas pelo Stockfish do site, funcionam sem internet, retomam no lance em que você parou e não entram no seu histórico. Modos: assistir, "Adivinhe o lance" (só lances do vencedor que também são a primeira escolha do motor, com folga) e "Jogar daqui".
- **Defesa e conversão** (11.11): posições das suas partidas em três modos. Converta: você tinha 80% de chance ou mais e não ganhou. Sobreviva: de 35% a 65%, um lance levou a 20% ou menos e você perdeu. Resista: de 10% a 30%, sem voltar a passar de 35%, e você perdeu. Cada um tem objetivo medido pelo motor.
- **Armadilhas de abertura** (11.31b): 13 armadilhas, cada uma para aplicar e para evitar, conferidas pelo motor.
- **Modos de tática** (11.19a, parte): sobrevivência, 3 minutos, 5 minutos e às cegas. Não gastam vida nem mudam a nota; os erros vão para a revisão.
- **Correção no motor:** em posições difíceis, o site achava que o Stockfish tinha parado e o reiniciava à toa, às vezes deixando a análise sem a conferência final. Agora ele só reinicia se o motor ficar mesmo em silêncio.
- Não mudaram: classificação dos lances, precisão, calibração, dados salvos e backup.
- Falta do 11.23: comentários escritos à mão nos momentos críticos (hoje há uma apresentação por partida, e a explicação lance a lance é a automática do site).
- Não testado em iPhone, Android nem Safari reais.

[Publicada e verificada](https://290a5f35.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.40.0-beta (22/12/2026) — Problema no Início e nível do jogador

- **Um lance** (11.31f): um problema jogável no Início, sem clicar em nada antes. Tem "Outro problema" e "Treinar este tema". Não gasta vida nem muda a nota; o erro entra na revisão e o acerto conta para a sequência do dia. Vale a solução do problema ou qualquer mate: o motor não é carregado no Início.
- **Nível na primeira visita** (11.35e): seis faixas, dá para pular e mudar depois em Iniciante.
- **Nível pela conta** (11.35f): com conta ligada e pelo menos 5 partidas no ritmo, o ponto de partida dos problemas vem do rating, com preferência para rápidas. O Lichess tem desconto de 300 pontos, que é estimativa. A escolha manual sempre vale mais, e quem já tem nota firme nos problemas não muda.
- Não mudaram: classificação dos lances, precisão, calibração, dados salvos e backup.
- Falta do 11.35g: histórico de evolução do nível.
- Não testado em iPhone, Android nem Safari reais.

[Publicada e verificada](https://707a0729.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.39.0-beta (22/12/2026) — Livros e Caderno novos, visão tática e marcações

- **Livros e Caderno** no visual do Início: título grande, seções por linha, sem cartão dentro de cartão. Só aparência; notas, contas e textos são os mesmos.
- **Visão tática** (11.31a e 11.32): dois modos, "O que pode ser capturado?" e "Quem pode dar xeque?". Oito níveis de tempo, de livre a 1 s, e o tempo que a pessoa quiser. Um toque errado encerra a posição. Recorde separado por modo e nível. As faixas de rating são sugestão, não medida.
- **Marcações** (11.35): casa em círculo ou pintada, cor da casa e da seta, seta do cavalo reta ou em L, com prévia em Personalizar. O padrão não mudou.
- **Vidas:** o coração quebra ao errar, respeitando "reduzir animações".
- **Relógio** vermelho com décimos no fim, na visão tática e no teste de nível.
- Dados salvos, backup, classificação, precisão e calibração não mudaram.
- Não testado em iPhone, Android nem Safari reais.

[Publicada e verificada](https://c5f6f40f.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.38.0-beta (22/12/2026) — Fischer: treinador, treino e bot

- **Treinador Fischer**, em Ajustes, Personalizar. Desenho próprio em preto e branco, com dez expressões. No lance brilhante, surpresa contida; na capivarada, sentado no chão. Respeita "reduzir animações".
- **Comentários** curtos: o que o lance fez, a mudança na chance de vitória e o melhor lance, só com dados do motor. Nenhuma frase é dita em nome dele, e o desenho some ao lado de textos do site em primeira pessoa.
- **Treinar com partidas do Fischer**, em Treinar: 130 posições de partidas reais, só onde o lance jogado é também a primeira escolha do motor; opção só de finais; aberturas que ele mais jogou ao lado das suas.
- **Bot 2785:** abre com lances das partidas dele e depois usa o Stockfish com força limitada. Ao sair, a partida fica no tabuleiro livre para rever.
- **Desligar tudo:** um botão em Ajustes tira o treinador, o treino e o bot.
- **Homenagem não oficial**, com aviso nas telas. Nome e desenho ficam fora da GPL (FISCHER.md). Fonte das partidas em CREDITOS.md.
- "Caderno do Pibble" agora se chama "Caderno".
- Dados salvos, backup, classificação, precisão e calibração não mudaram.
- Não medido: a força real do bot. Não testado em iPhone, Android nem Safari reais.

[Publicada e verificada](https://81398864.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.: chesstelier.pages.dev e pawchess.pages.dev.

## 7.37.1-beta (22/12/2026) — Correções da tela de análise

- **Linhas do Stockfish** aparecem inteiras no computador e no celular: quebram para a linha de baixo em vez de serem cortadas na lateral.
- **"Preguntar"** e os outros atalhos do comentário não quebram mais em duas linhas em 390 px, nos 4 idiomas.
- **Telas baixas e 1024 px:** o comentário não cobre mais a lista, que mostra pelo menos 6 lances.
- **Girar o tabuleiro:** conferido em 7 tamanhos de tela, as peças param nas casas certas. Não havia defeito.
- **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://3df5e820.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 7.37.0-beta (22/12/2026) — Menu novo, Início e Análise

- **Menu com cinco áreas:** Início, Partidas, Treinar, Livros e Caderno, no topo no computador e fixo embaixo no celular. A engrenagem virou "Ajustes" e guarda também conta, Novidades e ajuda. A coluna lateral saiu.
- **Treinar** é um índice com todos os treinos, separados por assunto. Tabuleiro livre, jogar contra o motor e montar posição ficam em Partidas. A Calculadora de Elo fica no Caderno. As telas de dentro não mudaram.
- **Início:** a manchete conta a sua última partida e abre direto no lance citado. Ela sai da análise guardada, com 13 versões: derrota, vitória, empate, partida sem erro grave e partida sem dono ou sem resultado. O treino do dia aparece sem rolar no computador e no celular.
- **Análise:** lance em letra grande, avaliação em número, linhas do motor ao lado dos lances, "Próxima virada", Virar, Aparência e Mais junto do tabuleiro, e o gráfico em toda a largura. A figura é numerada pelo lance da partida.
- **Peão do Início** sem a faixa diagonal.
- **Corrigido:** as medalhas podiam não aparecer no Caderno quando ele era aberto logo depois de carregar o site.
- Sem mudança em classificação, precisão, calibração, dados salvos e backup.
- **Testes:** cada item do mapa das funções foi procurado pelo menu novo, com cliques de verdade, em 1440 e 390 px. Fotos conferidas também em 1366, 1280, 1024 e 360 px, claro, escuro e texto a 130%.
- **Falha intermitente conhecida:** no teste de livros, o Chrome automatizado às vezes não inicia o download do PGN dos exercícios. Medido lado a lado, acontece igual na 7.36.1 (1 em 10 em cada versão). Causa ainda não encontrada.
- **Não testado:** iPhone, Android e Safari reais.

[Publicada e verificada](https://7c7c832d.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

## 7.36.1-beta (22/12/2026) — Instalação no endereço antigo e ícones

[Publicada e verificada](https://71000f43.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

- **Endereço antigo:** pawchess.pages.dev não oferece mais instalar o app: sem convite, sem painel em Meus dados e sem manifesto na página. Ficam o aviso de mudança e o backup. Em chesstelier.pages.dev nada mudou.
- **Livros:** os ícones de Adicionar livro, Importar estudo e Como funciona voltaram ao tamanho dos outros botões (19 px; estavam com 130).
- **Calculadora de Elo:** ganhou ícone no menu.
- **Testes:** bateria completa e teste novo destes três itens. Não testado em iPhone, Android nem Safari reais.

## 7.36.0-beta (22/12/2026) — Nova identidade: PawChess agora é Chesstelier

[Publicada e verificada](https://c0d1eb37.chesstelier.pages.dev) com HTTP 200, COOP, COEP e versão.

- **Nome e marca:** Chesstelier em todo o site, no manifesto, nas meta tags e nos arquivos exportados. Ícones novos (favicon, iPhone, PWA e maskable) e imagem de compartilhamento. Chaves de dados e formato do backup não mudaram: backups do PawChess continuam entrando.
- **Identidade padrão:** papel, tinta, cinza e vermelho só em detalhes, no claro e no escuro. Fontes Archivo, Inter e Newsreader servidas pelo próprio site.
- **Original e Meu estilo:** trocar cor ou fonte leva ao Meu estilo, e voltar ao original não apaga as escolhas. Quem escolheu tema, cor, tabuleiro ou peças continua com eles; só quem estava no tema automático antigo passa ao novo, com o anterior guardado em Meu estilo.
- **Peças:** oito conjuntos novos (Cartilha, Livro, Gravura, Pincel, Diagrama, Facetada, Bloco, Traço). Origem de cada um em THIRD_PARTY.md.
- **Fim de partida:** selo do rei deitado na casa de quem perdeu por mate ou desistência, em todos os tabuleiros. Derrota no tempo não recebe selo.
- **Endereço:** chesstelier.pages.dev. O antigo continua no ar com aviso e botão de backup, sem redirecionar.
- **Busca:** título e descrição próprios, canonical, sitemap.xml, robots.txt liberado e texto de apresentação na página inicial. Crédito no Sobre e no rodapé.
- **Correções:** convite "Começando no xadrez?" abria um vão enorme no celular.
- **Não testado:** iPhone, Android e Safari reais.

## 7.35.1-beta (22/12/2026) — Correções: tamanho dos tabuleiros, Montar posição e lista de partidas

[Publicada e verificada](https://19b42c41.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- Tabuleiros maiores que o cartão e cortados em Iniciante, Problemas, Lance seguro?, Pensar primeiro, Academia de finais e no teste final do repertório, quando o tamanho da interface está acima de 100%. O tabuleiro media a moldura já ampliada e era ampliado de novo. A correção é uma regra só, compartilhada com os Livros.
- Montar posição abre com as brancas embaixo, mesmo que o último tabuleiro estivesse virado. Ao corrigir um diagrama de livro, segue a orientação do livro.
- Lista de partidas: sem nome dos jogadores, "Brancas × Pretas" aparece no idioma escolhido. No lugar de "Outro —" aparece "Ritmo não informado" ou, quando a partida registra que não teve relógio, "Sem relógio".

Medido no Chrome em 2560, 1366 e 390 px, com a interface em 100%, 115% e 130%. **Não testado:** iPhone, Android e Safari reais.

## 7.35.0-beta (22/12/2026) — Academia de finais, laboratório de cálculo e Meu repertório (G6, G7 e G8)

[Publicada e verificada](https://7fa96f28.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

Três entregas publicadas juntas, numa versão só.

**G6 Laboratório de cálculo**
- Calcule a linha inteira sem mexer as peças e escreva os lances. Fica dentro de Pensar primeiro. Progresso no backup.

**G7 Meu repertório**
- Árvore das suas aberturas, de brancas e de pretas, com as partidas analisadas e as linhas treinadas: quantas partidas, aproveitamento, memória e o que rever. Sem dado, não aparece número.
- Respostas do adversário que já apareceram nas suas partidas e você ainda não estudou.
- Estrela para favoritar. A favorita sem medalha ocupa a vaga de abertura do plano do dia, uma só.
- Teste final em três partes, com o critério na tela antes de começar: 3 linhas sem erro, 4 de 5 respostas e uma partida contra o motor enfraquecido. Quem passa ganha a medalha da abertura e do lado, que aparece no repertório e no Caderno. Quem não passa vê onde errou, e a linha volta para o treino.

**G8 Academia de finais**
- 28 posições em sete níveis, do mate de dama a Lucena e Philidor, jogadas até o fim. O resultado de cada uma foi conferido na tablebase pública do Lichess.
- Com internet, cada lance é conferido na tablebase: só a posição é enviada, um pedido por vez, com pausa se o serviço pedir. Sem internet, o Stockfish avalia, com aviso de resultado aproximado. O texto de privacidade foi atualizado.

**Ficou pela metade**
- G7: o nível do motor no teste final é fixo, não ajustável; as favoritas ainda não ganham repetições extras no Quintal; as medalhas aparecem no repertório e no Caderno, sem página de perfil.

**Não testado:** iPhone, Android e Safari reais.

**Ponto de parada:** nada novo começado. A próxima do plano é a G9 (defesa e conversão), só com ordem do Eduardo.

## 7.34.0-beta (22/12/2026) — Lance seguro?, Pensar primeiro e aba Iniciante (G3, G4 e G5)

[Publicada e verificada](https://e22b43ea.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

Três entregas publicadas juntas.

**7.34.0 (G5) Pensar primeiro**
- Partida real: posição sem aviso de tática; escolha a ideia e jogue. Aceita todas as ideias das linhas do motor até 0,3 peão da melhor.
- Quem está melhor?: cinco níveis e o motivo. Só entram posições em que duas profundidades do motor concordam e fora da fronteira entre níveis.
- Minha análise: percorra uma partida sua em tabuleiro próprio, sem nada do motor até responder. Respostas guardadas por partida e no backup.

**7.33.0 (G4) Lance seguro?**
- Decida se um lance é seguro ou perigoso, diga o motivo e veja a punição. De 4 a 6 seguras em cada 10. Só entra como perigosa a posição em que o motor prova mate ou perda de 2 pontos ou mais.
- Fraquezas mostra o acerto nos treinos de 30 dias, por tema.

**7.32.0 (G3) Iniciante**
- 13 lições curtas no tabuleiro, das casas ao mate contra o motor, com uma abertura por cor e revisão em dias.
- Teste de nível de até 12 minutos, refazível, ou escolha do nível à mão. Define a nota inicial dos Problemas.

**Correções**
- Sair de um treino com o motor pensando travava o próximo pedido por até 30 segundos.
- O arquivo baixado fica disponível por 60 segundos, para aparelhos lentos.

Não testado em iPhone, Android nem Safari reais.

## 7.31.0-beta (21/12/2026) — Problemas, vidas e chama (G2)

[Publicada e verificada](https://6d13c59a.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- Aba nova "Problemas", para quem tem ou não partidas analisadas: problema do dia (o mesmo para todos), 15 temas, "Subir de nível" com nota própria e revisão dos errados em intervalos crescentes.
- Banco: 25.652 problemas públicos do Lichess (CC0), 2 MB no total em 76 arquivos de até 89 KB, baixados só quando preciso e guardados no aparelho. Sem internet, usa os que já foram baixados.
- Lance diferente da solução é conferido pelo motor. Vale se também dá mate ou se o resultado é praticamente o mesmo.
- 5 vidas por dia, só nesta aba. Erro, dica ou solução tira uma; 3 acertos seguidos devolvem uma. Problema do dia e revisão não gastam vida.
- A nota de problemas é separada do rating e das notas do Caderno. Em simulação de 500 tentativas chegou a menos de 12 pontos da força real, em média.
- A sequência de dias virou uma chama que muda em 3, 7, 30 e 100 dias. O dia conta com 3 posições jogadas ou com o problema do dia. Uma falha a cada 7 dias fica congelada.
- "Parecidos com os seus erros" sugere temas a partir das Fraquezas.
- Tudo entra no backup.
- Corrigido: o cartão da sequência ficava por cima de "Novidades" no menu em telas baixas.
- Fora desta versão: problemas por abertura.

## 7.30.1-beta (21/12/2026) — Cravada nas Fraquezas (G1)

[Publicada e verificada](https://81385c7f.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- "Fraquezas" passa a reconhecer a cravada. Um modelo pequeno (9 KB), treinado por nós com 53 mil problemas públicos do Lichess (CC0), pesa 40 sinais da posição.
- Medição em 45 mil problemas que não entraram no treino. Encontrou / acertou quando disse: cravada 89,6% / 89,7%, peça pendurada 98,2% / 89,5%, garfo 88,7% / 89,8%, mate 100% / 99,7%.
- Correção da medição da 7.30.0: o filtro usava colunas trocadas e media problemas menos populares. Refeito com o filtro certo; os três temas daquela versão também passam.
- Espeto (95,6% / 77,5%) continua fora da tela.
- Classificação dos lances, precisão e calibração não mudaram.

## 7.30.0-beta (21/12/2026) — Fraquezas no Caderno (G1)

[Publicada e verificada](https://27c8b887.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- Caderno: área nova "Fraquezas", sem mexer nas 5 notas. Mostra, nas últimas 30 partidas, quantas vezes você permitiu ou deixou passar peça pendurada, garfo e xeque-mate, com tendência (10 últimas partidas contra as anteriores).
- Cada tema tem exemplos com a posição real do erro, o lance jogado e a partida. "Treinar isto" leva as posições para o treino do Quintal.
- Você pode anotar por que errou. A anotação fica no navegador e entra no backup.
- Com menos de 5 partidas aparece "Dados insuficientes".
- Medição em 20 mil problemas públicos do Lichess (CC0) que não foram usados no ajuste. Encontrou / acertou quando disse: mate 100% / 100%, peça pendurada 97,3% / 89,6%, garfo 87,3% / 89,2%.
- Cravada (76,3% / 87,3%) e espeto (95,2% / 80,2%) ficaram abaixo de 85% em um dos lados e não aparecem. Erro sem tema claro fica sem tema.
- Limite conhecido: a medição usou problemas, não erros de partidas comuns. O acerto nas suas partidas pode ser diferente.
- Classificação dos lances, precisão e calibração não mudaram.

## 7.29.1-beta (20/12/2026) — Casas, mates e finais no registro

[Publicada e verificada](https://e29b91ee.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Treino de casas e Mates e finais** também guardam cada tentativa: coordenadas, cores, diagonais, cavalo, reconstrução, mate em um e finais de peões. Só a primeira resposta conta, e pedir a dica não vale como acerto. Com isso, todos os treinos alimentam o registro único.
- **Corrigido:** mudar a profundidade ou a memória do motor nas Configurações sem partida aberta dava erro interno. Agora só guarda os ajustes.

Testes: `tentativas2.cjs` (PC e celular), `config-sem-partida.cjs`, bateria completa e cliques aleatórios. **Não testado:** iPhone, Android e Safari reais.

## 7.29.0-beta (20/12/2026) — Registro único de treinos

[Publicada e verificada](https://c5c3eab6.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Cada tentativa de treino fica guardada** neste aparelho, com acerto, tempo, tema e dia: Quintal, aberturas, exercícios e ciclos dos livros. Nenhuma tela lê esse registro ainda. É a base das próximas telas de pontos fracos e evolução.
- **Banco local na versão 3**, sem apagar nem reescrever nada. O backup leva o registro, e um backup antigo continua restaurando.
- **Corrigido, livros:** livro com as soluções numeradas no fim ("Solutions / 5. 1. Kd4") tinha perdido os exercícios prontos desde a 7.28.4. A solução só vale com o mesmo número, abaixo do próximo título de soluções, e com lance legal. Quem importou nesse período precisa importar o PDF de novo.
- **Corrigido, análise:** o andamento da análise era escrito no aviso de datas da lista de Partidas e ficava parado ali.

Testes: `tentativas.cjs` (banco antigo, treino real, backup antigo e novo), bateria completa e 532 cliques aleatórios. "Xadrez Vitorioso" e "Xadrez Básico" leem igual à 7.28.43. **Ainda não grava:** Treino de casas e Mates e finais. **Não testado:** iPhone, Android e Safari reais.

## 7.28.43-beta (20/12/2026)

- Marque capítulos durante a leitura e reabra os marcados pelo índice do livro.

## 7.28.42-beta (20/12/2026)

- A busca da estante encontra anotações de diagramas e abre a posição com a nota visível.

## 7.28.41-beta (20/12/2026)

- Escolha um adversário no explorador e veja as respostas e resultados das suas partidas contra ele.

## 7.28.40-beta (20/12/2026)

- Filtre o histórico mensal por abertura e consulte resultados e capivaradas por fase.

## 7.28.39-beta (20/12/2026)

- Escolha datas inclusivas e ordene partidas e exportações da mais antiga à mais recente ou ao contrário.

## 7.28.38-beta (20/12/2026)

- Filtre partidas por imprecisões, erros, capivaradas ou chances perdidas nos seus próprios lances analisados.

## 7.28.37-beta (20/12/2026)

- Organize partidas analisadas em pastas, procure etiquetas com # e exporte a pasta filtrada em PGN.

## 7.28.36-beta (20/12/2026)

- Memorize e reconstrua posições com 3 a 8 peças no Treino de casas.

## 7.28.35-beta (20/12/2026)

- Mates e finais traz cinco desafios sobre oposição e regra do quadrado com exemplos lance a lance.

## 7.28.34-beta (20/12/2026)

- Pratique os seis padrões de mate também com as pretas, com tabuleiro e dicas ajustados.

## 7.28.33-beta (20/12/2026)

- Treinar respeita o filtro de posições. Favoritos, notas e finais usam somente soluções verificadas.

## 7.28.32-beta (20/12/2026)

- Exporte em PGN as soluções verificadas do filtro de posições sem incluir notas privadas.

## 7.28.31-beta (20/12/2026)

- Escreva notas privadas nos diagramas, filtre os anotados e inclua as notas no backup com livros.

## 7.28.30-beta (20/12/2026)

- Marque diagramas favoritos e filtre por eles sem mudar o status de treino.

## 7.28.29-beta (20/12/2026)

- No Caderno, compare precisão média e capivaradas por 100 lances a cada mês por cor e ritmo.

## 7.28.28-beta (20/12/2026)

- Explore suas partidas analisadas lance a lance com resultados por cor no Treino de aberturas.

## 7.28.27-beta (20/12/2026)

- Convite de instalação a partir da segunda visita com pausa de 14 dias ou dispensa permanente.

## 7.28.26-beta (20/12/2026)

- Pratique seis mates em um no tabuleiro com dicas e tentativas livres.

## 7.28.25-beta (20/12/2026)

- Ao voltar de um capítulo aberto pela busca geral, recupere a consulta e a posição nos resultados.

## 7.28.24-beta (20/12/2026)

- A busca reutiliza os textos durante a visita à estante e mostra o total de resultados.

## 7.28.23-beta (20/12/2026)

- Busque títulos, capítulos, textos e comentários em toda a estante.

## 7.28.22-beta (20/12/2026)

- Encontre o caminho mais curto do cavalo em dez posições no Treino de casas.

## 7.28.21-beta (20/12/2026)

- Treine coordenadas, cores e diagonais em dez desafios com recordes locais.

## 7.28.20-beta (20/12/2026)

- Exporte em PGN todas as partidas filtradas na lista de recentes ou analisadas.

## 7.28.19-beta (20/12/2026)

- Filtre pela sua cor, limpe todos os filtros e veja o ano das partidas antigas.

## 7.28.18-beta (20/12/2026)

- Calculadora local de Elo em Ferramentas com variações por resultado e desempenho em torneios.

## 7.28.17-beta (20/12/2026)

- Combine jogador, abertura e código ECO na busca de partidas com os filtros de resultado e ritmo.

## 7.28.16-beta (20/12/2026)

- Instalação em Sobre e Configurações com atualização automática do botão.

## 7.28.15-beta (20/12/2026)

- Exemplos separados dos exercícios, grade numerada na leitura e imagem original para comparar no treino.

## 7.28.14-beta (20/12/2026)

- Toque na imagem de um diagrama para abrir o tabuleiro, a solução e o status de conferência.

## 7.28.13-beta (20/12/2026)

- Capa e páginas do índice deixam de gerar capítulos falsos.

## 7.28.12-beta (20/12/2026)

- Sequências legais ao lado de diagramas aceitam pontuação, comentários e variantes separadas da linha principal.

## 7.28.11-beta (20/12/2026)

- Gabaritos numerados seguem o bloco anterior. O treino exige a linha legal e a confirmação do Stockfish.

## 7.28.10-beta (20/12/2026)

- O leitor reconhece quem joga nas legendas e instruções coletivas em quatro idiomas.

## 7.28.9-beta (20/12/2026)

- O OCR reconhece também a grafia corrompida de “compensação” no Xadrez Básico.

## 7.28.8-beta (20/12/2026)

- A busca aparece em todos os livros, inclusive nos de um capítulo.

## 7.28.7-beta (20/12/2026)

- Menos palavras partidas, cabeçalhos e títulos falsos no OCR. O texto extraído original pode ser baixado.

## 7.28.6-beta (20/12/2026)

- Um lance de abertura que perde por mate ou ultrapassa a faixa de imprecisão recebe a avaliação normal.

## 7.28.5-beta (20/12/2026)

- Voltar de um diagrama restaura o capítulo, a rolagem e o tabuleiro.

## 7.28.4-beta (20/12/2026)

- A solução local termina na borda da região do diagrama ou no próximo teste. Enunciados não viram gabarito.

## 7.28.3-beta (20/12/2026)

- Lances incompatíveis com a cor, a captura ou o diagrama citado ficam a conferir.

## 7.28.2-beta (20/12/2026) — Partidas de livro lidas mais longe

[Publicada e verificada](https://120c00a9.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Número de lance mal impresso** não para mais a partida quando o número seguinte confirma a linha e os lances entre eles são legais (exemplo: "5.Bxf7+" seguido de "6...Rxf7").
- **Comentário no meio da partida** atrapalha menos: a leitura volta à linha impressa, não à variante.
- **Relatório** mostra os lances pulados: os escritos logo depois do ponto em que a leitura parou. É uma contagem aproximada.
- Livros já lidos se atualizam sozinhos ao abrir.

"Xadrez Vitorioso": lances legais 734 → 876; sem encaixe 7 → 8; testes e exemplos 22; pulados 273; partidas inteiras 17 → 16 e em parte 4 → 5. "Xadrez Básico": 6204 legais e 166 sem encaixe, iguais; pulados 1935.

**Limite conhecido:** nem toda partida chega ao fim. No "Xadrez Vitorioso", as das páginas 152, 155, 161, 163 e 169 ainda param antes.

Testes: livros, bateria e cliques aleatórios. **Não testado:** iPhone, Android e Safari reais.

## 7.28.1-beta (20/12/2026) — Títulos, capítulos e lances dos livros

[Publicada e verificada](https://5699301e.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

**De onde vinham o lixo nos títulos e os 173 lances:** do livro importado na 7.25.0 e guardado no aparelho. A 7.26.0 já lia melhor, mas só quem importava de novo via a diferença.

- **Livro antigo se atualiza sozinho** ao abrir, a partir das páginas salvas, sem pedir o PDF. O "Parou em" e os treinos vão junto. Se o livro tinha diagramas em fonte de xadrez, o relatório avisa que só eles pedem o PDF de novo.
- **Títulos** sem letra de fonte de xadrez nem caractere não imprimível, também em "Parou em".
- **Capítulos** só do sumário ou de título de verdade. Capa e ficha do livro viram "Início do livro"; página e partida sem título seguem no capítulo anterior. "Treinar" usa a partida do lance em que a pessoa está.
- **Lances:** o tabuleiro em letras não esconde mais o começo da partida seguinte; número mal impresso, variante no galho errado e letra trocada (b/h, c/e, "Cfg6" por "Cgf6") são resolvidos só com lance legal e com a continuação legal. Letra trocada fica marcada como dúvida.
- **Relatório** volta para o livro e separa os lances de testes e exemplos.

Números, "Xadrez Vitorioso": lances legais 533 → 734; sem encaixe 173 → 7, mais 22 de testes e exemplos; capítulos 58 → 86, um por título do livro. "Xadrez Básico" inteiro: capítulos 311 → 41; lances iguais (6204 legais, 166 sem encaixe).

Causas dos 173: 153 numa só "partida" que engoliu as páginas 148 a 183; os outros 20 eram quase todos de testes e exemplos que partem de outra posição.

**Limite conhecido:** o relatório não conta lance pulado. Algumas partidas ainda param antes do fim quando um número ou lance está mal impresso (exemplos: páginas 127, 131, 155 e 161 do "Xadrez Vitorioso").

Testes: `capitulos.mjs`, `velho-livro.cjs` (livro no estado da 7.25.0), bateria e cliques aleatórios. **Não testado:** iPhone, Android e Safari reais.

## 7.28.0-beta (20/12/2026) — Diagramas de livro escaneado

[Publicada e verificada](https://0a1f33d3.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

**Por que o diagrama da página 65 não virava posição** ("Xadrez Básico", diagrama 100, na página 64 do PDF): o tabuleiro era achado, mas o arquivo escaneado tem quatro casas (h8, c7, g7 e f6) transformadas em borrão todo preto pela compressão. As peças pretas dali não existem mais na imagem, então nenhum leitor de imagem consegue vê-las. O leitor chutava o resto e a posição saía impossível ou errada.

- **Casas cegas:** o leitor reconhece a casa que virou borrão e a marca para conferir, em vez de tratá-la como vazia.
- **Completa com a partida:** se uma posição da partida impressa por perto bate com tudo o que dá para ler, ela é usada, e a tela avisa que foi completada. Só muda casa duvidosa ou cega; diagrama de variante, com um lance de diferença, não é trocado.
- **Diagrama em ladrilhos:** alguns PDFs guardam o tabuleiro em pedaços, e o app lia o pedaço (uma fileira a menos). Agora usa o tabuleiro inteiro achado na página.
- O que continuar em dúvida pode ir para "Ler a página com IA", no modo "Minha chave".

Medido no app, páginas 55 a 130: 36 diagramas achados (antes 32), nenhum cortado; 9 posições conferidas com a partida, 2 delas completadas; 1 exercício com solução legal. Os outros 26 ficam para conferir: a solução não está escrita em lances, ou o desenho mostra vários reis para ensinar a regra.

Sobre os dois leitores do plano: o chess-diagram-net (AGPL-3.0) já é o usado aqui. O fenshot não foi acrescentado: a peça não está na imagem, e um segundo leitor não a recupera.

Testes: `borrado.mjs` (casa cega, partida, variante, transposição), `escaneado.cjs` (livro real no app), bateria e cliques aleatórios.

**Não testado:** outros livros escaneados, iPhone e Android reais, Safari.

## 7.27.0-beta (20/12/2026) — Foto da página para a IA e motivo real dos erros

[Publicada e verificada](https://39fb7af9.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **"Ler a página com IA"**, só no modo "Minha chave": nos capítulos de PDF e na conferência de um diagrama. A pessoa escolhe a página, vê a foto, lê o aviso (a página sai do aparelho e vai para o Google) e a estimativa (KB, tokens, pedidos, quantos já fez hoje) e só então envia. O PDF não é guardado, então o app pede o mesmo arquivo de novo e recusa outro. A foto não é guardada. O modo compartilhado e o servidor recusam foto.
- **A IA só propõe.** Posição impossível fica de fora; lance ilegal gera uma segunda tentativa com o motivo; só vira exercício a posição cuja solução roda pelas regras e em que o Stockfish concorda. O texto da página é tratado como dado. Tudo leva o rótulo "Gerada por IA". Com a ideia do texto, a posição pronta também vira cartão de ideias. Lances da página saem em PGN até o primeiro ilegal.
- **Motivo real quando a IA falha**, em linguagem simples e com o que fazer: limite por minuto, cota do dia, chave recusada, chave sem permissão, país sem acesso, modelo indisponível, serviço sobrecarregado, demora, sem internet, navegador bloqueado (bloqueador, VPN, CORS), filtro do Google, resposta fora das regras. Uma linha curta de detalhe, sem a chave, ajuda no relato.
- Se o Google recusar o formato do pedido, o app tenta uma vez em formato simples.
- Privacidade atualizada na tela e no plano. Sem IA, nada muda.

Testes: `foto.cjs` (Google simulado: sem confirmação nada sai, arquivo errado, lance ilegal, posição impossível, motor contra, dez motivos de erro; 1440 e 390 px), `ia.mjs`, `ia.cjs`, bateria e cliques aleatórios.

**Não testado:** chave real do Google. A qualidade da leitura de uma foto de verdade, o consumo real de tokens e o motivo exato do erro que o Dudu viu só aparecem com a chave dele. iPhone, Android e Safari reais.

## 7.26.0-beta (20/12/2026) — Livros: diagramas em fonte de xadrez e testes ligados às soluções

[Publicada e verificada](https://a535742f.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

Leitura de livros: diagramas feitos com fonte de xadrez.

- **Decodificador de fonte de xadrez** (`src/leitor/fonte.js`), sem IA e sem rede: lê os glifos desenhados na página, acha as grades de 8 × 8 (com ou sem moldura, lado a lado, glifo de fundo mais glifo da peça) e traduz cada código em peça. O mapa fica guardado como dado por fonte (`src/leitor/fontes-xadrez.js`); para fonte nova, o app aprende sozinho comparando os glifos com a leitura da imagem do mesmo diagrama.
- **Na leitura, o texto ilegível virou tabuleiro**: bloco “Teste 18 (jogam as brancas)” ou “Diagrama 28 (…)”, que abre grande ao tocar. Se a posição não for possível ou não decodificar, aparece o recorte da página. Caractere sem tradução não aparece mais no texto.
- **“TESTE 17, 18, 19…”** ligam diagrama, enunciado e solução do fim do livro. Só fica “pronto” se a solução roda pelas regras; lance que o livro marca como erro (“??”) não vira resposta. “Conferir com o motor” confere a resposta impressa com o Stockfish e devolve para “conferir” quando o motor discorda.
- Legenda lado a lado vai para o diagrama certo; “l.Bd4” e “1.Tdl” são lidos como 1; o “+” do xeque não aparece mais dobrado; capítulo só de prosa não gera exercício.
- Backup: campos novos dos livros são validados antes de restaurar.

Medido no livro “Xadrez Vitorioso: Táticas” (212 páginas, lido em 4 s no PC): 286 diagramas, 282 decodificados, 143 com solução legal; dos 131 testes, 113 com solução legal e 104 em que o Stockfish concorda com o livro. “A cravada”: 31 de 31 decodificados, 17 com solução legal; “Ataque duplo”: 19 de 19 e 7; “Garfo”: 22 de 22 e 9. Nenhum caractere ilegível sobrou no texto. Os 4 não decodificados: um cortado pela quebra de página e três com dois reis impressos no próprio livro.

Livros já lidos continuam com o texto antigo: importe o PDF de novo.

Sem testar: iPhone e Android de verdade, Safari, memória em 4 GB e livros com outras fontes de xadrez.

## 7.25.0-beta (20/12/2026) — Livros antigos: descritiva em português e OCR sujo

[Publicada e verificada](https://fd7b0c69.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Descritiva em português** (P4R, C3BR, PDxP, D5T+) lida e detectada à parte. A espanhola (C3AR) usa a mesma regra e entrou junto. A inglesa (P-K4) continua igual.
- **Texto que parecia cortado:** em "Xadrez Básico" a camada de texto foi gravada 127 pontos fora do lugar, e o leitor de PDF descartava o que caía fora da página (42% das letras). O app agora recebe tudo, mede o desvio e põe o texto no lugar.
- **OCR sujo:** S=5, l/I/t=1, O=D, 8=B, e=C dentro de um lance. A troca fica em dúvida (amarelo) até quatro lances legais seguidos confirmarem a leitura. Lance ilegal fica vermelho; nada é inventado.
- **Forma longa ao lado** (Pe2-e4): igual confirma o lance, diferente marca dúvida.
- Partidas em duas colunas, duas partidas lado a lado e exemplos no meio da explicação são separados. Citação na prosa ("o C3BR") não vira lance.
- Texto de leitura: conserta só o que tem uma única leitura possível ("0 PR" vira "o PR", "ac;:ao" vira "ação", "urn" vira "um"). A IA recebe a regra de escrever com acentos.
- Lance citado mais de uma vez vira botão em todos os lugares; palavra partida no fim da linha não quebra mais o parágrafo.
- Linha de lances no topo da página não é mais descartada como cabeçalho repetido.

**Medição, "Xadrez Básico", páginas 55 a 130:** 13 partidas (10 sem pendência), 586 lances legais; de 603 lances lidos, 566 verdes (93,9%), 20 amarelos (3,3%), 17 vermelhos (2,8%). "1. P4R P4R 2. C3BR" vira 1. e4 e5 2. Cf3. Antes: nenhum lance. Livro inteiro: 165 partidas, 6.195 lances legais.

Testes: `velha.mjs` (OCR sujo, linha cortada, forma longa, lado a lado) e `velha.cjs` (PDF deslocado pela tela, 1440 e 390 px); bateria e cliques aleatórios.

**Não testado:** iPhone e Android reais.

## 7.24.2-beta (20/12/2026) — IA: cancelar resposta lenta

[Publicada e verificada](https://5645d3c5.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- Botão "Cancelar" enquanto a IA responde, nos Livros e na conversa com o treinador. A pergunta volta para o campo. Era o item do plano 9.15 que faltava.

Conferido também no site publicado, sem mudar nada: chave inventada recusada pelo Google de verdade, com a mensagem certa nos quatro idiomas; 1.666 cliques e teclas aleatórios em quatro tamanhos e idiomas, sem erro de página.

Testes: resposta que nunca chega, em 1440 e 390 px; IA, conversa, Livros, diagramas, russo e bateria repetidos.

## 7.24.1-beta (20/12/2026) — Livros: arquivo com vários estudos

[Publicada e verificada](https://658863d9.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- Um PGN com vários estudos do Lichess (opção "exportar todos") virava um livro só, com o nome do primeiro. Agora cada estudo vira um livro. Capítulos sem o nome do estudo no arquivo ficam juntos, num livro com o nome do arquivo.
- O motor extra da conversa com o treinador é fechado depois da resposta, para liberar memória.

Como apareceu: teste com os estudos públicos do perfil oficial do Lichess, baixados pela API. Foram 874 capítulos e 135.498 lances: nenhum erro de leitura, e todos iguais depois de exportar e ler de novo. Importar leva menos de 1 s no PC.

Testes: arquivo com três estudos, um estudo só e arquivo misto; Livros, conversa, russo e bateria repetidos.

## 7.24.0-beta (20/12/2026) — 7.5 — Russo

[Publicada e verificada](https://c147ffb1.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Quarto idioma:** russo em toda a interface, guias, Novidades, planos de abertura, Livros, IA e comentários do treinador. Entra sozinho em navegador russo, ou em Configurações, Idioma.
- Os comentários do treinador usam os casos do russo ("выигрывает коня", "усиливает защиту пешки") e plural de três formas.
- **Notação russa:** lances aparecem com Кр, Ф, Л, С, К (dá para trocar em Notação). PGN com essas letras, com casas digitadas em cirílico ou com captura ":" também abre, inclusive nos Livros.
- Nomes de abertura: famílias e variantes mais comuns em russo; nomes raros ficam como na base do Lichess.
- Fontes com letras russas, servidas pelo próprio site.
- Correção: o Caderno em inglês mostrava "Falta/Faltam" em português na contagem de partidas que faltam.
- Tradução feita por agente, marcada no CREDITOS.md para revisão com falante nativo.

Testes: cobertura dos 1.456 textos; passeio por todas as telas em russo, 1440 e 390 px; contraste e largura em 3 temas; PGN russo; bateria anterior repetida.

**Não testado:** revisão por falante nativo, voz em russo de ouvido, livro russo real, iPhone e Android reais.

## 7.23.0-beta (20/12/2026) — Fase 9, E8 — Conversa com o treinador

[Publicada e verificada](https://706ca6e2.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Perguntar ao treinador** sobre um lance da partida analisada, do tabuleiro livre ou do livro. Usa a IA que a pessoa escolheu; sem IA ligada, o botão abre a tela de escolha.
- **Só fatos do app:** linhas do Stockfish, lances jogados, classe do lance, abertura, os lances mais fracos da partida e, no livro, um trecho curto com a página. Nomes de jogadores não são enviados.
- **Lance citado na pergunta** ("por que não Dh5?") é conferido pelas regras e calculado pelo motor antes da resposta. As linhas usadas aparecem junto de cada resposta.
- Resposta com lance ou nota fora dos fatos é recusada, e a pergunta volta para o campo.
- A conversa fica guardada só no aparelho, por partida ou livro, e pode ser apagada. "Apagar meus dados" também a apaga.
- No modo compartilhado (ainda desligado), cada pergunta conta como dois pedidos do dia.

Testes: Google simulado em partida e livro, pergunta com lance, resposta inventada, histórico, apagar, sigilo dos nomes; 1440 e 390 px, 3 idiomas, 3 temas. Bateria anterior repetida.

**Não testado:** respostas de verdade do Gemini (falta chave real), opinião de jogador forte, iPhone e Android reais.

## 7.22.0-beta (20/12/2026) — Fase 9, E6 e E7 — IA opcional

[Publicada e verificada](https://96bd39e9.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **IA desligada por padrão.** Nada é enviado até a pessoa escolher um modo. Sem IA, tudo funciona igual.
- **Minha chave:** os pedidos vão do navegador direto para o Google (Gemini Flash-Lite). A chave fica num banco próprio do aparelho, fora do backup, e pode ser apagada. Tela "Por que preciso de uma chave?", passo a passo e botão "Testar chave" em PT, ES e EN.
- **Nos Livros:** "Explicar com IA" em lances e exercícios, com as linhas do Stockfish usadas; "Resumo com IA" de um trecho de até 4.000 letras, com página e perguntas; "Em outras palavras" nos cartões de ideias.
- **Conferência em código:** resposta com lance, número ou página que não estava nos fatos enviados é recusada. Há uma nova tentativa com o motivo do erro; depois disso, nada é mostrado. O texto da IA aparece como texto puro, com o rótulo "Gerada por IA".
- **Modo compartilhado (`/api/ia`):** pronto e desligado. Sem os segredos no Cloudflare, responde "modo compartilhado desligado". Tem limite por pessoa e por dia, verificação contra robôs e cache por posição e lance. O IP não é guardado.
- Privacidade atualizada nos três idiomas.

Páginas em foto: a imagem não é enviada à IA, porque a regra atual é mandar só texto curto.

Testes: Google, Turnstile e contador simulados; chave curta, errada e certa; resposta inventada, cota, queda; sigilo da chave no endereço, no backup e nos pedidos ao site; 1440 e 390 px, 3 idiomas, 3 temas. Bateria anterior repetida.

**Não testado:** chave real do Google, modo compartilhado com segredos reais, iPhone e Android reais, Safari.

## 7.21.1-beta (20/12/2026) — Fase 9, E4 e E5 — Diagramas, conferência e exercícios

[Publicada e verificada](https://64dbb85f.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Diagramas viram posições.** A busca roda em segundo plano, com o livro já aberto. Dá para pausar, parar e retomar depois com o mesmo PDF.
- **Regra de aceite:** só vira exercício a posição em que a solução impressa no livro roda pelas regras, ou que a pessoa confirmou. O resto fica em "A conferir", com o motivo escrito.
- **Conferência:** diagrama da página ao lado do tabuleiro, casas duvidosas marcadas, "Está certo", "Corrigir" (no editor que já existia), "Ignorar este exercício" e troca de quem joga. Ao corrigir, a solução impressa é testada de novo.
- **Stockfish na conferência:** confirma o "mate em N" anunciado e mostra a linha dele junto da do livro quando discordam. A confirmação do motor sozinha não aprova a posição.
- **Treinos:** exercícios em vários lances, com revisão em dias; ciclos com tempo e acerto; cartões de ideias com o texto do autor; "Adivinhe os lances" nas partidas; finais contra o motor. Lance diferente do livro é aceito quando o motor o avalia igual (até 0,2 peão, ou mate).
- Diagramas aparecem no meio do texto e abrem a posição. Exportação dos exercícios em PGN e FEN. Tudo entra no backup, e cada posição é conferida de novo na restauração.
- PDF em foto: os diagramas podem ser lidos; o texto, ainda não.
- Leitor de diagramas: chess-diagram-net (AGPL-3.0), com o código-fonte do site para baixar na própria tela. Nada do livro sai do aparelho.

Medido no PC com Chess Fundamentals (199 páginas): texto aberto em 3 s; diagramas prontos em 32 s. 148 posições lidas: 58 comprovadas pela solução, 39 por partidas do livro, 51 a conferir. Um retrato lido como diagrama levou a um filtro novo.

Testes: livro gerado com 6 diagramas de gabarito (6 de 6 lidos), PDF em foto, correção, treino, ciclo, cartões, final, exportação, backup e três backups adulterados; parar e retomar com livro real. 1440 e 390 px, 3 idiomas, 3 temas. Bateria anterior repetida.

A 7.21.0 ficou no ar por alguns minutos, sem commit: o link do código-fonte apontava para um endereço que a checagem de dados pessoais não aceita. A 7.21.1 troca o link por um pacote servido pelo site.

**Não testado:** iPhone e Android reais, memória num aparelho de 4 GB, Safari, livro comercial moderno.

## 7.20.0-beta (20/12/2026) — Fase 9, E3 — Livros em PDF

[Publicada e verificada](https://0087febf.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Livros abre PDF com texto.** Antes de ler, mostra uma amostra: páginas, se há texto, notação e sumário. Dá para escolher páginas, capítulos e notação.
- **Lances lidos e conferidos pelas regras:** algébrica em inglês, português, espanhol, francês, alemão e russo, figurinos e a descritiva inglesa (P-K4). Nada vira botão sem ser legal na posição; o que não encaixa fica sublinhado.
- **Texto com tabuleiro:** o texto do autor aparece corrido, com os lances clicáveis no lugar em que foram impressos, na sua notação ou como no livro. O número da página fica no texto.
- Cada partida do livro vira um capítulo, com treino "ache o próximo lance". Etiqueta "partida" ou "partida, em parte".
- Pausar, cancelar e continuar depois: como o PDF não fica guardado, o PawChess pede o mesmo arquivo e confere se é ele.
- Relatório do livro: páginas, partidas inteiras e em parte, lances que encaixaram e que não encaixaram.
- Exportar em PGN e incluir no backup. Na restauração, cada lance é conferido de novo.
- **O PDF não sai do aparelho.** O leitor (pdf.js, 1,9 MB) só é baixado por quem abre um PDF, do próprio site.

Medido no PC: Chess Fundamentals, de Capablanca (199 páginas), fica pronto em cerca de 3 s, com 23 partidas e 1.327 lances; Chess Strategy, de Edward Lasker (347 páginas), em 7 s, com 58 partidas e 2.607 lances. Das partidas, 13 de 23 e 24 de 58 foram lidas inteiras.

Testes: PDFs gerados em português, inglês descritivo e russo; arquivo quebrado, cortado e só com imagem; pausa, recarga e retomada; arquivo errado na retomada; cancelar; exportar; backup e backup adulterado. 1440 e 390 px. Telas novas em 4 temas. Bateria anterior repetida.

**Limites:** PDF escaneado sem texto ainda não é lido, e diagramas ainda não viram posição. PDF com senha é recusado.

**Não testado:** iPhone e Android reais, Safari, um livro comercial moderno, um livro real em português ou russo.

## 7.19.0-beta (20/12/2026) — Fase 9, E2 — Livros: estudos em PGN

[Publicada e verificada](https://8c3f6c9d.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Área nova "Livros"** no menu, em Treinar. Aceita PGN de estudos do Lichess, cursos e partidas próprias, por botão ou arrastando o arquivo (até 30 MB). PDF ainda não entra.
- **Ler com tabuleiro:** texto numa coluna, tabuleiro na outra, lances clicáveis, variantes e subvariantes, setas e casas marcadas pelo autor. Setas do teclado andam, para cima e para baixo trocam de variante, F vira.
- **Sair da linha:** mexer as peças mostra "Fora do livro", com volta num clique. Dali dá para ver com o motor ou jogar contra ele; ao retornar, a leitura reabre no mesmo lance.
- **Exercícios:** "ache o próximo lance", dos dois lados. O comentário do autor aparece depois. Outro lance do livro é reconhecido como variante, sem contar erro. Cada lance volta em 1, 3, 7, 16, 35 e 90 dias.
- Busca por capítulo, jogador e comentário; continuar de onde parou; mudar nome, exportar e apagar.
- **Guardado só no aparelho**, num banco separado do histórico. O backup inclui os livros se a pessoa marcar, com o tamanho à vista. Restaurar um backup sem livros mantém os livros que já estão no aparelho. Apagar todos os dados apaga também os livros.
- No celular, aviso de que a área pede um computador potente, com "Voltar" e "Continuar mesmo assim". A escolha fica lembrada.
- Lance impossível, posição errada ou variante que o PawChess não joga aparecem com aviso, sem travar o capítulo.

Testes: importar, buscar, ler, sair da linha, ir ao motor e voltar, exercícios, promoção, revisão, backup com livros, apagar, restaurar, backup adulterado recusado e 1.500 partidas de uma vez, no PC e no iPhone 12 emulado (390 e 360 px). 226 telas em 6 temas e 3 idiomas sem texto cortado nem ilegível. Bateria anterior repetida.

**Não testado:** iPhone e Android reais, Safari, um estudo baixado do Lichess de verdade (o teste usa o mesmo formato), instalação como app.

## 7.18.1-beta (20/12/2026) — Pendências curtas (6.18, 6.33 e iniciais)

[Publicada e verificada](https://c2b3e0b9.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **6.18, "+20" de material:** a conta sempre deu 2 na posição descrita (torre, cavalo e 3 peões contra dama). Até a 7.12.1 o número ficava colado ao relógio no texto da página: "+2" e "0:04" eram lidos como "+20:04". O espaço entrou na 7.13.0. Agora há um teste com essa posição e mais 4.758 posições sorteadas, comparadas com a contagem das peças. É a explicação mais provável; não tenho a tela original para confirmar.
- **6.33:** Ataque Índio do Rei e Abertura Réti entram nas aberturas com plano, com 4 ramos cada, conferidos no Stockfish. São 14 aberturas e 46 ramos.
- Iniciais do perfil sem foto: "I-Came-Back" mostra "IC", não "I-". Nome só com símbolos mostra o ícone.

Testes: as duas aberturas novas do começo ao fim (1440 e 390 px) e bateria anterior.

**Não testado:** iPhone e Android reais, Safari, voz de ouvido, instalação como app. Os planos não foram revisados por um professor.

## 7.18.0-beta (20/12/2026) — Fase 7 — Fotos dos jogadores e treinadores

[Publicada e verificada](https://67c1d6f9.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **7.1:** foto pública dos jogadores do Chess.com no cabeçalho da análise e no Resumo. Sem foto, fica o ícone de peão de antes. Uma rota nova no proxy (`/api/avatar`) só aceita imagens do Chess.com, com cache de 1 hora no navegador; a foto não entra no histórico nem no backup. A API do Lichess não devolveu foto no teste feito, então lá fica o ícone. O aviso de privacidade explica a busca.
- **7.2:** quatro treinadores novos, em SVG feito para o PawChess: Farofa (vira-lata caramelo), Mingau (gata), Íris (professora) e Nilo (jogador de praça), com as mesmas reações do Pibble. Escolha em Configurações, em Treinador. O Pibble continua o padrão, e o Caderno mantém o nome dele.
- Muda a fala de abertura no Plano do dia e o elogio ou aviso no treino de aberturas. A explicação dos lances é a mesma para todos.
- **7.3:** tom, velocidade e voz preferida por treinador, com a síntese do próprio aparelho. O resultado depende das vozes instaladas.
- **7.4:** textos em PT, ES e EN. A escolha entra nos perfis e no tema exportado.
- Corrigido: no tema Apple, o botão "Rever meus erros" ficava ilegível enquanto a partida era analisada.
- Corrigido: em telas de 360 px com letra grande, a bolinha do domingo saía da borda.

Testes: proxy com a API real (foto, usuário inexistente, pedido de outro site), os quatro treinadores em 1440, 430, 390 e 360 px, escolha e fonte mantidas depois de recarregar, voz com síntese simulada, bateria anterior repetida.

**Não testado:** iPhone e Android reais, Safari, som e voz de ouvido, instalação real como app.

## 7.17.0-beta (20/12/2026) — Fase 6D — Tema Brasa (fim da Fase 6)

[Publicada e verificada](https://0f325249.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **6.1 e 6.2:** tema novo "Brasa", escuro, com âmbar, cartões arredondados e menu lateral. Entra ao lado de Atual, Apple, Chess.com e Maré; o tema de quem já usa o site não muda. Cores próprias e tabuleiro "Brasa" novo.
- Fonte Nunito (SIL OFL), que já estava no projeto e no CREDITOS.md. Nenhuma fonte nova foi baixada.
- Cores, fonte, tamanho, densidade, bordas, tabuleiro, peças e perfis continuam funcionando por cima dele.

Testes (**6.3**): todas as telas em 360, 390, 430, 1024 e 1440 px, nos 3 idiomas, sem contraste baixo nem transbordo; escolha, personalização e recarga; os outros 5 visuais repetidos.

**Não testado:** iPhone e Android reais, Safari, som e voz de ouvido, instalação real como app.

## 7.16.0-beta (20/12/2026) — Fase 6, itens 6.29 a 6.36 — Treino de aberturas mais fundo

[Publicada e verificada](https://9910f8f8.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **6.29 e 6.30:** 12 aberturas (Espanhola, Italiana, Escocesa, Siciliana, Francesa, Caro-Kann, Escandinava, Gambito da Dama Recusado, Eslava, Índia do Rei, Nimzoíndia e Londres) em 38 ramos de 20 a 30 meios-lances. O adversário sorteia o ramo e a tela mostra quais já foram treinados. Os ramos perto do que a pessoa joga vêm antes.
- **6.31:** depois da teoria, 6 lances seus contra o motor, com comentário curto a cada lance e o plano da posição na tela.
- **6.32:** lance errado mostra a resposta do adversário e o que ela consegue. No segundo erro, a seta e a ideia do lance certo. Na teoria, a linha com erro volta no dia seguinte.
- **6.33:** planos originais, para os dois lados, em PT, ES e EN.
- **6.34, em parte:** a tela já mostrava onde a pessoa sai da teoria e o sorteio prioriza esse caminho; não há um treino separado só desse ponto.
- **6.35:** sem base externa nova. Os 710 pontos das linhas passaram pelo Stockfish; nenhuma posição final passa de 0,90 para um lado. Um lance perdeu mais de 0,55 na conferência rápida: 6...e5 na Sämisch, que é teoria conhecida.
- O treino aceita lances até 1,50 pior que o melhor, com aviso acima de 0,60. São regras só deste treino; a classificação não mudou.
- As variantes da base do Lichess continuam lá, com o progresso guardado.

Testes: Espanhola, Siciliana e Italiana do começo ao fim, com lance errado na teoria e contra o motor, em 1440, 390 e 360 px e nos 3 idiomas; bateria anterior repetida.

**Não testado:** iPhone e Android reais, Safari, som e voz de ouvido, instalação real como app. Os planos não foram revisados por um professor de xadrez.

## 7.15.0-beta (20/12/2026) — Fase 6B e 6C — Pibble com vida e Caderno novo

[Publicada e verificada](https://cb68e7cb.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **6.6:** a fala do Pibble no Início muda com a última coisa que a pessoa fez, a hora e o dia. Atalhos: analisar a última, treinar, ver o Caderno. Tocar nele faz carinho.
- **6.7:** todas as 14 reações têm movimento. As mais agitadas param depois de alguns segundos. Nada se mexe com "reduzir movimento" do sistema ou com as animações desligadas.
- **6.8:** entrada suave das telas, confete uma vez por dia na sequência garantida e no conjunto completo, e o Pibble nas telas vazias e de espera. O botão fica em Configurações, em Aparência.
- **6.10:** Caderno em cartões, duas colunas no PC e uma no celular.
- **6.11 e 6.12:** por ritmo (Bullet, Blitz, Rápida, Clássica só no Lichess, Diária): partidas, rating médio, tempo por lance, rating atual e variação em até 10 partidas. Usa o rating da conta na partida, não o estimado; separa Chess.com e Lichess.
- **6.13:** cartão de nota geral, de 0 a 99, com as cinco notas como atributos, filtro por ritmo e evolução. Conta: média simples das cinco notas, com teto de 99; só aparece com as cinco prontas. É um número do PawChess, e a tela diz isso.
- Nenhuma nota, limiar, fórmula ou calibração mudou. Chave nova: `paw.party`.

Testes: fluxos novos em 360, 390, 430 e 1440 px, 3 idiomas, 5 temas; bateria anterior repetida.

**Não testado:** iPhone e Android reais, Safari, som e voz de ouvido, instalação real como app.

## 7.14.0-beta (19/12/2026) — Fase 6A — Plano do dia, partidas e perfil (fim da 6A e da 6A2)

[Publicada e verificada](https://1ec74b89.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **6.21, Início:** duas abas. "Plano do dia" traz o Pibble com saudação, a sequência, a semana, o conjunto de hoje com tempo estimado (cerca de 25 s por posição; é uma estimativa) e um botão grande com o tempo que falta. "Partidas" traz busca e listas.
- **6.22 e 6.27, lista:** Recentes e Analisadas por dia, com placar do dia, adversário, rating, cor, ritmo, abertura, número de lances e a precisão com selo, ou o botão "Analisar". Visão avançada com hora, código da abertura, seu rating e precisão do adversário. Busca por adversário e filtros nas duas listas. Trocar, Precisão e Apagar foram para o menu "⋯".
- O selo (afiada, firme, mediana, difícil) só apresenta a precisão já calculada; não muda fórmula nem limiar.
- **6.15, nick:** o campo começa com a conta marcada em "Minhas contas", com botões para alternar. Buscar outra pessoa não apaga mais a lista guardada da própria conta.
- **6.24, perfil:** cartão de 7 dias no menu; nome e foto (reduzida para 160 px) só no aparelho, dentro do backup e validados ao restaurar. Sem foto, iniciais.
- **6.19, Caderno:** quantas notas estão prontas e o que falta para cada uma.
- **6.23:** botão "Animações" em Configurações.
- **Celular:** "Partidas" também na barra de baixo.
- Corrigido antes de publicar: a janela do perfil ficava aberta por cima de Configurações.
- Código novo em `inicio.js`. Chaves novas: `paw.me`, `paw.homeTab`, `paw.pro`, `paw.still`. Nenhum dado existente mudou de formato. Limiares, fórmulas e calibração preservados.

Testes: fluxos novos em 360, 390, 430 e 1440 px, nos 3 idiomas, com lista de 1.500 partidas simuladas; telas em 5 temas sem transbordo nem contraste baixo; backup e restauração, 3 contas, tabuleiro livre, editor, aberturas, navegação, guias e download lento repetidos.

**Não testado:** iPhone e Android reais, Safari, som e voz de ouvido, instalação real como app. Desempenho não foi medido de novo.

**Parado aqui a pedido, antes da 6B.** Falta: 6B (Pibble com vida), 6C (Caderno novo e nota geral), 6D (tema novo) e a Fase 7 inteira.

## 7.13.0-beta (19/12/2026) — Fase 6A — Estrutura do site (primeira parte)

[Publicada e verificada](https://a301d5c9.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **6.18, material:** o "+20" não foi reproduzido. O número bateu com as peças do tabuleiro em 56 leituras no Quintal e em posições montadas no tabuleiro livre; torre, cavalo e 3 peões contra dama dá +2. Hipótese, não confirmada: em texto, o "+2" ficava grudado no relógio ("+2" e "0:45"). Agora há separação, e o relógio some quando não há tempo.
- **6.20, menu:** lateral no computador (recolhível, estreito durante a partida) e barra fixa embaixo no celular, com Início, Treinar, Caderno e Mais. Caderno, Quintal, Aberturas, Novidades e Configurações viraram páginas. Voltar do navegador e Esc levam ao início. Sair no meio de algo pergunta antes.
- **6.4 e 6.23, Configurações:** engrenagem no topo em todas as telas e uma página só: contas, dados, instalar, idioma, sons e voz, aparência (com galerias de tabuleiro e peças), motor e notação. "Personalizar" e o seletor de idioma saíram do cabeçalho e moram aí.
- **6.25, Novidades:** lista por versão, com ponto de aviso até ser lida. Não abre sozinha. O build recusa publicar sem a entrada da versão.
- **6.5 e 6.16, guias:** buscar, analisar, treinar e onde ficam as configurações. O "?" lista onde fica cada função e dicas. O balão não cobre mais o alvo.
- **6.17, Insights:** "Erros decisivos" e "Bons momentos" no lugar de "Momentos críticos".
- **6.26, virar o tabuleiro:** um ícone só, com texto e dica, na análise, no tabuleiro livre, no editor, no treino de aberturas e contra o motor.
- Corrigido antes de publicar: abrir uma janela enquanto o Quintal carregava fazia a página tomar o lugar dela.
- Código novo em `casa.js` e `novidades.js`. Nenhum dado guardado mudou de formato. Limiares, fórmulas e calibração preservados.

Testes: caminhos novos com o guia ligado em 360, 390, 430 e 1440 px; telas novas e da partida em 5 temas e 3 idiomas, sem transbordo nem contraste baixo; backup, 3 contas, tabuleiro livre, aberturas, navegação e download lento repetidos.

**Não testado:** iPhone e Android reais, Safari, som e voz de ouvido, instalação real como app. Desempenho não foi medido de novo.

**Parado aqui pelo limite de uso da janela de 5 horas. Falta, nesta ordem:**
1. Resto da 6A e 6A2: 6.15 (nick da conta marcada), 6.19 (quanto falta para cada nota), 6.21 (abas Plano do dia e Partidas), 6.22 (lista de partidas nova, com menu "⋯"), 6.24 (sequência de dias e foto de perfil), 6.27 (busca de adversário), e em 6.23 o botão de animações.
2. 6B (Pibble com vida), 6C (Caderno novo e nota geral), 6D (tema novo).
3. Fase 7 inteira.

## 7.12.1-beta (19/12/2026) — Correção do tabuleiro livre

[Publicada e verificada](https://5b83b69e.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Corrigido:** em quem ainda não tinha visto o guia da partida, abrir o tabuleiro livre logo ao carregar a página, ou pedir “Guia da partida” pelo “?” dentro dele, trocava a aba por baixo e a avaliação não aparecia. O defeito veio na 7.11.0 e foi achado na conferência do site no ar; os testes anteriores desligavam o guia. O mesmo cuidado vale para editor, treino de aberturas e Quintal.
- O tabuleiro livre agora mostra o progresso do download do motor na primeira visita.
- Teste novo com o guia ligado e o motor lento, no PC e na emulação de iPhone. Demais testes repetidos: tabuleiro livre, aberturas, navegação, 3 contas, backup e 86 telas em 5 temas.

**Não testado:** iPhone e Android reais, voz e sons de ouvido.

**Fase 5 concluída. Próxima: Fase 6, só com ordem do autor.**

## 7.12.0-beta (19/12/2026) — Fase 5.1 — Treino de aberturas

[Publicada e verificada](https://5a928c93.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Suas aberturas:** a partir das partidas marcadas como suas, mostra as mais jogadas por cor, vitórias, empates e derrotas, e o lance em que você deixou a teoria, com o que a base indica ali.
- **Treino de linhas:** o app joga um lado e você o outro, cinco linhas por rodada. Primeiro vêm as que venceram na revisão, depois as mais próximas do que você já joga. Outra continuação da mesma abertura é aceita. Um lance de teoria que sai da variante é avisado sem contar erro. Dois erros, ou “Mostrar o lance”, trazem seta e motivo.
- Linha sem erro volta em 1, 3, 7, 16, 35 e 90 dias. Com erro, volta amanhã. O progresso fica neste navegador e entra no backup.
- Busca entre 149 aberturas, com variantes e escolha do lado. No fim da linha, “Ver no tabuleiro livre” abre a posição com o motor.
- **Fonte:** base lichess-org/chess-openings, CC0 1.0, que já fazia parte do app e agora consta no README. Nenhum dado novo foi baixado; o site cresceu cerca de 50 KB em toda a Fase 5.
- Código novo em `aberturas.js`. Classificação, limiares, precisão e calibração preservados.

Testes no PC e nas emulações de iPhone (ES) e Android (EN): conta conferida por cálculo separado, erro, dica, linha inteira sem ajuda, progresso salvo, saída no meio. 70 telas novas e 56 antigas em 5 temas, backup e navegação repetidos.

Desempenho, medição única, 81 lances no preset Rápido: 3,1 s até o resultado utilizável e 9,0 s até o fim no PC; 7,9 s e 15,0 s com 2 threads.

**Não testado:** iPhone e Android reais, voz e sons de ouvido. Limites: a base não informa quais linhas são mais jogadas nem avalia os lances, e reconhece a abertura pela ordem exata dos lances, sem transposições.

**Fase 5 concluída. Próxima: Fase 6, só com ordem do autor.**

## 7.11.0-beta (19/12/2026) — Fase 5.2 e 5.3 — Tabuleiro livre e editor

[Publicada e verificada](https://29b10882.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Tabuleiro livre**, na tela inicial: joga pelos dois lados, com avaliação, linhas do motor e nota do Pibble a cada lance. Aceita FEN ou PGN colado e explica por que uma posição não serve. Voltar não apaga a linha; jogar outro lance recomeça dali. A última linha fica guardada neste navegador.
- “Analisar esta linha” manda os lances para a análise completa, como partida de outra pessoa: não entra no Caderno nem no Quintal. “Jogar contra o motor” começa da posição exibida.
- **Montar posição:** arrastar, colocar ou apagar peças, escolher a vez e os roques possíveis, posição inicial, só os reis e campo FEN. O botão de analisar só libera posição legal: um rei de cada lado, peões fora das pontas, quantidade possível de peças e nenhum rei em xeque fora da vez.
- Código novo em `livre.js`. Classificação, limiares, precisão e calibração preservados.

Testes no PC e nas emulações de iPhone (ES) e Android (EN): linha, retomada, quatro textos inválidos, mate, PGN, envio para análise, editor por toque e arraste, roque, promoção e partida contra o motor. 30 telas novas e 56 antigas em 5 temas, 360 e 1440 px. Primeira nota de um lance em 0,3 s.

**Não testado:** arrastar peças em iPhone e Android reais. O tabuleiro livre guarda uma linha só, sem árvore de variantes. O editor não define en passant.

## 7.10.0-beta (19/12/2026) — Fase 5N — Navegação

[Publicada e verificada](https://74d9ae07.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Logo volta ao início**, com mouse, toque ou Enter, sem recarregar. Com análise, conferência final, revisão de erros, treino ou partida contra o motor em andamento, pergunta antes de sair. Sem nada em andamento, volta direto. Na tela inicial só rola ao topo.
- **Voltar do navegador** sai da partida para a tela inicial, com a mesma pergunta, em vez de fechar o site.
- **Segurar anterior/próximo**, com mouse, dedo ou seta do teclado: um toque anda um lance; depois de 0,4 s a partida corre, de 8 até 15 lances por segundo. Para ao soltar, ao sair do botão, ao cancelar o toque e no começo ou fim. Botão e teclado usam o mesmo contador.
- Na corrida só mudam tabuleiro, lista, gráfico, barra e relógios. Comentário, motor, voz e o som do lance final esperam 0,3 s de pausa.
- Código novo em `navega.js`. Classificação, limiares, precisão e calibração preservados.

Testes: partida de 130 lances no PC e de 81 nas emulações de iPhone e Android, ida e volta segurando, cerca de 10 lances por segundo em média, um único som por corrida e nenhuma tarefa acima de 50 ms. 56 telas em 5 temas, com a logo em todas.

**Não testado:** iPhone e Android reais. Só o aparelho mostra se segurar o botão abre menu, dá zoom ou vibra. Em uma execução de teste a aba do iPhone emulado caiu ao reabrir uma partida; não se repetiu em 12 tentativas do mesmo caminho.

## 7.9.4-beta (19/12/2026) — Fase 4D — Backup, apagar dados e instalação

[Publicada e verificada](https://7e5e6359.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- **Meus dados**, em Configurações: exporta partidas, análises, contas, Caderno, Quintal, sons próprios e preferências em um arquivo JSON e restaura depois. O arquivo é conferido antes de qualquer gravação. Se a gravação falhar, os dados anteriores continuam. Restaurar substitui tudo, não mistura. Nada é enviado.
- **Apagar meus dados** pede confirmação, remove as quatro tabelas, as preferências e o motor guardado. Aviso de que tudo fica só neste aparelho.
- **Adicionar à tela inicial:** manifesto e ícones próprios, com instrução para iPhone e Android e botão Instalar quando o navegador oferece. Em aba e em janela de app no mesmo perfil do Chrome, o motor é baixado uma vez e guardado uma vez. Não há modo offline: ele exigiria um service worker.
- Correção: o som próprio não aparecia em Configurações quando o painel era o primeiro toque da sessão.
- Item 4.11 encerrado. Na partida GothamChess x Lion-993 os dois lados somam exatamente 3.535 pontos (86,21951%). É empate real, sem efeito de arredondamento nem teto.

Testes: exportar, recusar arquivo alterado, cancelar, apagar e restaurar com conteúdo idêntico no PC e nas emulações de iPhone e Android; três contas em PT, ES e EN; 56 telas em 5 temas. Classificação, limiares, precisão e calibração preservados.

**Não testado:** instalação em iPhone e Android reais. No iPhone, o app da tela inicial tem armazenamento separado do Safari: baixa o motor outra vez e começa sem histórico, por isso a orientação de restaurar o backup. Backup com centenas de partidas em aparelho de 4 GB.

## 7.9.3-beta (19/12/2026) — Fase 4C — Rodadas, material e histórico

[Publicada e verificada](https://322c099d.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- O total da rodada permanece fixo e as repetições têm numeração separada. A sequência exige jogar em três posições diferentes no dia. Só revelar respostas ou abrir a última derrota não conta.
- Em linhas com promoção os ícones seguem as capturas registradas desde a posição inicial. O saldo continua vindo do tabuleiro. Filtros empilhados em tela estreita, resultado, lado, duas precisões e ritmo em todas as análises.
- “Testar som” na tela inicial e em Configurações. Há aviso de bloqueio, volume zero e orientação para verificar a chave de silêncio, cujo estado não é detectável no app.
- A consulta “Precisão” mostra as duas métricas com cinco casas sem recalcular. A estimada faz média por categoria, incluindo o bônus de erros seguidos. A Lichess pondera oscilações nas chances. Nenhum teto em 86,2%. O histórico confirmou as duas notas exibidas. O diagnóstico foi fechado durante o 4D com a contagem pública de lances.
- O teste antigo exigia captura já no primeiro erro. Conferir as peças do tabuleiro mostrou 0, 9 e 10 capturas nas três posições, todas corretas. Passaram ainda roque, en passant, dama capturada antes de promoção e promoção a cavalo.
- Chrome no PC e emulações de 390 e 360 px com 2 núcleos informados, PT/ES/EN. Verificados filtros, histórico, contador ao revelar, sequência em zero após revelar e explicação do treino.

Classificação, limiares, precisão e calibração preservados. Sem teste em aparelhos físicos nem avaliação auditiva.

## 7.9.2-beta (19/12/2026) — Fase 4B — Voz e comentários

[Publicada e verificada](https://5c0ea576.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- Voz desligada até a primeira ativação nesta versão. O controle continua ao lado do som. A leitura acompanha a posição visível após um gesto e cancela a anterior ao mudar de lance. Antes, saltos e cliques próximos suprimiam a leitura e a lista de frases já faladas durava a partida inteira.
- Prioridade a vozes naturais, inclusive as online oferecidas pelo navegador. Nesse caso o serviço de voz pode receber o comentário. Não há integração nova no servidor do PawChess.
- O Pibble explica controle de casas, defesa, simplificação e continuação. A resposta do treino ganhou o motivo do lance. “Por quê?” mostra a explicação antes dos detalhes técnicos. Planos longos, compensação por sacrifícios e fraquezas duradouras de peões ainda podem ficar sem explicação.
- 684 lances por idioma. Voz simulada em PT, ES e EN, cancelamento, revisita, silêncio, explicação e detalhes. Sinal digital nos nove efeitos dos dois pacotes, arquivo próprio e restauração do padrão.

Classificação, limiares, precisão e calibração preservados. Sem teste em aparelhos físicos nem avaliação auditiva.

## 7.9.1-beta (19/12/2026) — Fase 4A — Minhas contas

[Publicada e verificada](https://d439e582.pawchess.pages.dev) com HTTP 200, COOP, COEP, noindex e versão.

- Cada conta é identificada por plataforma e nick. A escolha por partida prevalece. É possível analisar como visitante, indicar o lado do PGN, trocar a escolha, apagar uma análise ou apagar os dados locais com confirmação.
- O histórico antigo é reclassificado quando uma conta é confirmada. Havendo dúvida, a lista pergunta o lado. Nenhuma análise é descartada na migração. O diário antigo sem identificação de posição fica salvo, fora da sequência.
- Caderno, atividade, plano, agenda e voltas usam só partidas próprias. Testados três nicks com respostas locais de API e Stockfish real, edição, exclusão, cancelamento, 30 registros antigos e treino completo nos três idiomas. A partida inicial de teste não gerou fila. A repetição com perda de dama passou no PC e nas emulações de iPhone e Android.

Classificação, limiares, precisão e calibração preservados. Sem teste em aparelhos físicos nem avaliação auditiva.

## 7.9.0-beta (19/12/2026) — Fase 3, Quintal de treino

**Publicada.** [Deploy](https://41adc3cd.pawchess.pages.dev) conferido pelo script: HTTP 200, COOP, COEP, noindex e versão.

- **Quintal de treino**, botão novo em “Partidas analisadas”: treina posições dos seus próprios Erros, Capivaradas e Chances Perdidas. Nada de exercícios externos.
- **Ronda do dia:** até 10 posições, com no máximo 5 novas por dia. Acerto afasta a próxima revisão para 1, 3, 7, 16, 35 e 90 dias. Erro traz a posição de volta no fim da sessão e no dia seguinte. Só a primeira resposta conta.
- **Voltas no quintal:** uma turma fixa de 10 ou 20 posições repetida em ciclos, com acertos e tempo médio de cada volta. Não altera a agenda da ronda.
- **Passeio de hoje:** plano por regras simples, sem IA: a ronda, até 3 posições do seu erro mais comum nas últimas 20 partidas, a abertura em que você mais erra no começo e a última derrota.
- **Dias seguidos** e marcação da semana. O dia conta com uma posição respondida ou um passo do passeio.
- A resposta usa a análise guardada e sai na hora. O motor só entra quando o lance não estava nela.
- Progresso da repetição e das voltas em IndexedDB; diário de atividade em `localStorage`. Treinar não cria partidas no histórico.
- Correção: as setas do tabuleiro eram desenhadas com coordenada inválida ao voltar para a tela inicial.
- Código novo em `quintal.js`. Classificação, limiares, fórmulas e calibração não mudaram.

### Verificação

- `fase3/teste.cjs`: ronda com acertos e uma resposta revelada, repetição no fim, agenda do dia seguinte, duas voltas de 10, os quatro passos do passeio, três idiomas, 360 px e histórico intacto. `fase3/erro.cjs`: lances errados, nova tentativa sem mudar a nota e troca de configuração no meio do treino.
- Tempo de resposta no PC: 3 ms quando o lance já estava na análise; 1,3 e 1,8 s nos dois lances que precisaram do motor.
- `rapido.cjs` (56 telas) e os testes das fases 1C, 1E e 2 passaram. `comparar.cjs` e `unit.cjs`: números iguais.
- **Não testado:** aparelhos físicos, Safari real, WebKit e uso real por vários dias; o dia seguinte foi simulado.

## 7.8.0-beta (19/12/2026) — Fase 2, Caderno do Pibble

**Publicada.** [Deploy](https://fc665e7e.pawchess.pages.dev) conferido pelo script: HTTP 200, COOP, COEP, noindex e versão.

- O relatório do jogador virou o **Caderno do Pibble**, com cinco notas de 0 a 100, evolução, atividade dos últimos 28 dias e partidas recentes que abrem com um clique. Precisão média, erros por fase e aberturas continuam lá.
- Tocar em uma nota mostra a evolução dela. Tudo é calculado no navegador, com as partidas já analisadas. Nada é enviado.
- Não há comparação com outros jogadores.

### Cálculo das notas

Todas usam a mesma conta: **100 × acertos ÷ oportunidades**, nas últimas 30 partidas do usuário.

| Nota | Oportunidade | Acerto | Mínimo para aparecer |
| --- | --- | --- | --- |
| Largada (abertura) | cada lance seu até o 12º, fora do livro e antes do final | não foi Imprecisão, Erro, Capivarada nem Chance Perdida | 5 partidas e 40 lances |
| Firmeza (erros graves) | cada trecho de 10 lances seus | nenhum Erro nem Capivarada no trecho | 5 partidas e 15 trechos |
| Faro (tática) | posição em que o melhor lance supera o segundo em 10 pontos de chance de vitória ou mais; livro e recapturas não contam | perda de até 2 pontos no lance jogado | 5 partidas e 12 posições |
| Mordida (conversão) | partida em que você chegou a 80% de chance de vitória | você venceu | 5 partidas |
| Fôlego (relógio) | cada trecho de 10 lances com relógio | nenhum lance com menos de 10% do tempo inicial, nem erro grave jogado em menos de 3 s | 5 partidas e 15 trechos |

Um trecho final conta se tiver 5 lances ou mais. Abaixo do mínimo, a nota mostra “Dados insuficientes” e quanto falta. Cada ponto da evolução usa as 10 partidas anteriores.

### Verificação

- `fase2/teste.cjs`: 30 registros montados com 20 partidas reais; abre em 0,2 s no PC; notas, evolução, atividade, 3 partidas com “dados insuficientes”, três idiomas e 360 px. `rapido.cjs`: 56 telas. `comparar.cjs` e `unit.cjs`: limiares, fórmulas e calibração iguais.
- **Não testado:** aparelhos físicos, Safari real, WebKit e históricos com mais de 30 partidas.
- A atividade por dia começa a ser registrada nesta versão. Para partidas antigas vale a última vez em que foram abertas.

## Fase 1B (19/12/2026) — diagnóstico de calibração, sem mudança no app

- Relatório em `DIAGNOSTICO-1B.md`. Nenhum número, limiar ou fórmula mudou, e nenhuma versão foi publicada.
- 22 partidas comparadas com a precisão oficial do Chess.com. A nota da tela é comprimida: +11,8 pontos nas partidas ruins e −2,3 nas ótimas. Uma reta de correção baixaria o erro médio de 6,7 para 4,1.
- Bc4 como “Erro” é regra, não bug. O livro para cedo porque exige a ordem exata dos lances.
- Faltam cerca de 10 partidas com print do painel do Chess.com para fechar os limites de Imprecisão, Brilhante e Chance Perdida.

## 7.7.0-beta (19/12/2026) — Fase 1C, sons e voz do Pibble

**Publicada.** [Deploy](https://afb6b556.pawchess.pages.dev) conferido pelo script: HTTP 200, COOP, COEP, noindex e versão.

- **Pacote “Madeira (novo)”, agora o padrão:** lance e captura com batida seca, sem frequência deslizante e com variação leve; xeque, roque e fim com batidas próprias; promoção com um toque de sino; Brilhante com sino ascendente. Capivarada não mudou. O pacote “Clássico” continua disponível.
- **Latido:** só toca quando o usuário venceu e a análise terminou, uma vez por partida na sessão. Ficou mais curto e baixo.
- **Voz do Pibble, ligada por padrão:** lê o comentário no idioma da interface, em tom grave, usando só vozes instaladas no aparelho. Vozes que dependem de servidor ficam de fora. Fala a partir do primeiro toque, não repete posição já lida e para ao trocar de lance. O botão de silenciar fica ao lado do botão de som. Lances são lidos por extenso.
- **Configurações:** volume geral, liga/desliga e Testar para cada tipo, troca de pacote e “Meu som” (arquivo próprio de até 3 MB, guardado só neste navegador, com “Voltar ao padrão”). As escolhas são salvas na hora. Quem já tinha desligado sons continua com eles desligados.
- **iPhone sem som:** a causa provável é a chave lateral de silêncio, que também cala o Web Audio. O app agora pede ao iOS uma sessão de mídia, que segue o volume como um vídeo. Em iOS sem esse recurso, usa um áudio silencioso em laço. Se o navegador bloquear o som, o botão muda e aparece um aviso.

### Origem dos sons

Lance, captura, xeque, roque, promoção, fim da partida, Brilhante, Capivarada e latido, nos dois pacotes, são sintetizados em Web Audio pelo código do PawChess (GPLv3). Nenhum arquivo de áudio foi incluído. A lista está em “Sobre e licenças”.

### Verificação

- `fase1c/teste.cjs`: sinal de áudio nos 9 tipos e 2 pacotes; latido na vitória e silêncio na derrota; voz em PT, ES e EN; silenciar, não repetir e cortar; arquivo próprio guardado, recarregado e removido; arquivo inválido recusado; preferências antigas mantidas. A voz foi testada com um sintetizador simulado. `rapido.cjs`: 56 telas.
- **Não testado:** ninguém ouviu os sons nem a voz ainda; a aprovação é do autor do projeto, no PC e no iPhone. A correção do iPhone não foi confirmada em aparelho real.
- **Risco:** com a sessão de mídia, o iOS pode pausar a música de outro app quando o PawChess toca som. Com o volume geral em zero, a sessão não é pedida.
- Na 7.6.0 o teste `fase1e/teste.cjs` acusou transbordo lateral em 360 px e a publicação seguiu por erro no encadeamento dos comandos. O transbordo era só da animação ao redimensionar a janela: some em menos de 0,4 s, e o teste passou nas 3 repetições.

## 7.6.0-beta (19/12/2026) — Fase 1E, peças capturadas e material

**Publicada.** [Deploy](https://c09a630d.pawchess.pages.dev) conferido pelo script: HTTP 200, COOP, COEP, noindex e versão.

- Embaixo do nome de cada jogador aparecem as peças que ele capturou, agrupadas por tipo e com o conjunto de peças escolhido. Quem está à frente mostra a vantagem em pontos, como “+3”.
- Acompanha o lance exibido, variantes, tabuleiro virado, treino e partida contra o motor. Tocar ou passar o mouse descreve as peças em PT, ES e EN.
- A conta sai da posição atual. Peão promovido conta como material ganho, não como peça capturada. Limite desse método: se a dama original já foi capturada e um peão vira dama, a posição não permite distinguir e aparece um peão capturado no lugar da dama. A vantagem em pontos continua certa.
- Código novo em `work/material.js`. Notas, classificação e motor não mudaram.

### Verificação

- `fase1e/teste.cjs`: vantagem conferida lance a lance em partidas com roque, en passant, promoção a dama e a cavalo; tabuleiro virado; variante; 360 e 390 px, com o tabuleiro na mesma altura de antes. `fase1e/treino.cjs`: treino. `rapido.cjs`: 56 telas.
- **Não testado:** aparelhos físicos, Safari real e WebKit.

## 7.5.0-beta (19/12/2026) — Fase 1D, Pibble treinador

**Publicada.** [Deploy](https://e902036c.pawchess.pages.dev) conferido pelo script: HTTP 200, COOP, COEP, noindex e versão.

- **Resposta imediata ao explorar:** se o lance ou a posição já foram analisados, a nota e o comentário saem na hora. Para lance novo, aparece logo o que ele faz e uma busca de 350 ms dá a primeira nota (marcada “conferindo”). A busca completa continua em segundo plano e pode corrigir.
- **Comentários com causa concreta:** peça em risco e quem a captura, ameaça ignorada, defesa retirada, troca ruim, captura perdida, mate permitido ou perdido, garfo, cravada, material perdido na sequência, perda ou atraso do roque, peão que protegia o rei e erros de abertura.
- **Estrutura:** o que mudou na posição, por que o lance é pior, qual era o melhor e o que ele faz. Lance bom diz o que faz de útil e avisa se ainda há ameaça.
- Abaixo de 1200, o Pibble explica termos como garfo e cravada. Textos em PT, ES e EN.
- Código novo em `work/treinador.js`. Classificação, limiares, fórmulas e calibração não mudaram.

### Medições (do clique até o comentário com nota, 8 lances de cada)

| Aparelho | Já analisado | Lance novo |
| --- | ---: | ---: |
| PC | 0,08 s | 0,40 s |
| PC com 2 processadores | 0,06 s | 0,56 s |
| iPhone 12 emulado, 2 processadores | 0,08 s | 0,40 s |

Um lance “já analisado” levou 0,42 s. A causa provável é ele ter saído da lista do motor antes do clique.

### Verificação

- `comparar.cjs`: código sensível igual ao da 7.3.0 e exportação idêntica nos 81 lances no modo reproduzível. `fase1d/frases.cjs`: 609 comentários, de 24 partidas distintas, sem texto quebrado. `rapido.cjs`: 56 telas. `unit.cjs` e `fase1/resumo.cjs` passaram.
- **Limites das regras:** planos de longo prazo, estrutura de peões, casas fracas, ataques lentos ao rei e sacrifícios posicionais não são explicados. Nesses casos o Pibble diz que a diferença é de posição e o que o lance do motor faz.
- **Não testado:** aparelhos físicos, Safari real e WebKit. A bateria longa foi interrompida a pedido do autor do projeto: 315 telas, guias e velocidade não rodaram nesta versão.

## 7.4.0-beta (19/12/2026) — Fase 1, mais dados no resumo

**Publicada em [pawchess.pages.dev](https://pawchess.pages.dev/)**, [deploy e4177522](https://e4177522.pawchess.pages.dev). O script confirmou HTTP 200, COOP, COEP, noindex e a versão. Fase 1 encerrada; a próxima é a 1D, só com ordem do Eduardo.

- **Momentos da partida:** lance decisivo (maior queda na chance de vitória), último deslize (Imprecisão ou pior) e último erro grave de cada jogador. Cada um abre o lance no tabuleiro. Chance Perdida só conta como erro grave quando a perda passa do limite de Erro (0,10).
- **Tempo por lance:** menor, médio e maior. Sem relógio no PGN, o resumo avisa.
- **Distribuição dos lances:** barra por jogador e porcentagem ao lado de cada contagem.
- **Precisão por fase** em número, igual à da aba Insights.
- **Botões “?”:** CPL, provisório, refinando, calibração da precisão e código ECO.
- **Aberturas por jogador**, decididas por quem fez o lance que criou cada nome na base. Nomes montados em PT e ES por regras próprias; apelidos raros e nomes próprios ficam no original.
- “Informações da partida” ganhou menor tempo, último deslize e último erro grave. “Maior virada” agora usa a mesma conta da frase do Pibble e do lance decisivo. Antes eram duas contas, que podiam apontar lances diferentes.
- Código novo em `work/resumo.js`. Limiares, fórmulas, calibração e exportação não mudaram.

### Verificação

- `fase1/comparar.cjs`: código sensível idêntico ao da 7.3.0. Exportação de Magnus × Hikaru no modo reproduzível idêntica nos 81 lances. No perfil de iPhone emulado, também idêntica.
- `fase1/resumo.cjs`: valores do resumo conferidos contra o JSON exportado; 360 e 390 px; um lance só; posição inicial personalizada. `fase1/nomes.cjs`: 3.177 nomes traduzidos.
- `testui.cjs` (315 telas), `testguia.cjs` (315 passos), `testvel.cjs`, `fase0/regressao.cjs`, `fase0/abertura.cjs` e os 8 testes de regras passaram.
- Tempos no Chrome, resumo utilizável / fim, uma rodada cada, em segundos, 7.3.0 → 7.4.0:

| Partida | Perfil | 7.3.0 | 7.4.0 |
| --- | --- | ---: | ---: |
| Magnus × Hikaru, 81 | PC Padrão | 4,75 / 29,22 | 6,00 / 20,37 |
| Magnus × Yoo, 87 | PC Padrão | 4,84 / 57,64 | 5,38 / 34,62 |
| Magnus × Hikaru, 81 | iPhone 12 emulado, 2 processadores | 4,88 / 13,58 | 5,07 / 12,98 |
| Partida de rating ~1500, 84 | Android emulado, 2 processadores | 3,37 / 23,17 | 3,63 / 21,52 |

A fase não mexe no motor. Uma rodada por caso não permite atribuir essas diferenças à versão.

- **Não testado:** WebKit (não está instalado neste PC), Safari real, iPhone e Android físicos.

## 7.3.0-beta (19/12/2026) — Fase 0, celular e estabilidade

**7.3.0-beta publicada e verificada em [pawchess.pages.dev](https://pawchess.pages.dev/).** Após a renovação da autorização, o Cloudflare Pages concluiu o [deploy 68f323d3](https://68f323d3.pawchess.pages.dev). O Chrome exibiu `v7.3.0-beta` no cabeçalho da página pública. O script confirmou HTTP 200, COOP same-origin, COEP require-corp e noindex. Fase 0 encerrada.

### Memória e recuperação

Limites aplicados também em Configurações. Hash total em MB, dividido entre os motores com mínimo de 16 MB por motor. A prévia do motor completo usa Lite com 16 MB por instância. O número de motores também respeita os núcleos disponíveis e a reserva do app.

| Dispositivo | Máximo de motores | Hash total | Motor |
| --- | ---: | ---: | --- |
| iPhone, iPad (inclusive como Mac com toque), Android até 4 GB ou sem memória informada | 1 | 32 | Lite |
| Qualquer aparelho até 2 GB ou sem isolamento | 1 | 32 | Lite |
| Computador com mais de 2 até 4 GB | 1 | 64 | Completo |
| Safari de computador ou Android acima de 4 GB | 2 | 64 | Completo |
| Demais, até 8 GB ou sem informação | 8 | 256 | Completo |
| Demais, acima de 8 GB | 12 | 512 | Completo |

- iOS e Android começam no Rápido (12, conferência 18), assim como aparelhos com até 4 núcleos ou 4 GB. A escolha manual salva prevalece. No iPhone o Lite evita carregar o motor de 99 MB. Lite e Rápido podem alterar avaliações. Na medição anterior do Rápido contra profundidade 26, mudaram 33,3% das categorias e 5,1% tiveram saltos grandes. A diferença específica do Lite no iPhone real ainda é desconhecida.
- Abertura do motor e download sem progresso têm limite de 45 s. Na busca, o limite sem atualização é 30 s (90 s na exploração infinita). Uma tentativa automática com aviso, 1 motor e 16 MB. Na varredura usa o Lite. Na conferência preserva o resultado e o tipo do motor. Outra falha deixa aviso e botão para tentar de novo, sem gravar uma partida incompleta como conferida. A troca de partida invalida a tentativa anterior. A varredura salva posições à medida que terminam.
- Primeira abertura em Chrome com perfil de iPhone 12 na 7.2.0-beta, sem memória informada e com 6 núcleos, abriu 4 motores e baixou as quatro partes. A simulação sem `checkVisibility` provocou erro no guia, corrigido com `getClientRects`. Um worker silenciado na prévia impediu a conclusão. A consulta a partes ausentes com `only-if-cached` também gerava ERR_CACHE_MISS no console e saiu. Esses testes não identificam com certeza a causa no Safari físico.

### Interface e modo reproduzível

- Adaptação do trabalho em `work/pendente-celular-pibble`. Pibble anima na análise, respeita o movimento reduzido e pode ser ocultado. Em até 880 px a faixa acompanha a rolagem inclusive depois do tabuleiro. O guia reserva espaço para a faixa.
- A prévia explica que as notas podem mudar. Refinar é conferir os lances duvidosos. No fim da estimativa aparece “quase lá” com o tempo decorrido. Na 7.2.0-beta o “~1 s” ficou parado por 34,1 s em Magnus × Yoo.
- Primeiro gesto ativa Web Audio com um quadro silencioso. O botão de som junto ao relógio abre os controles e testes existentes. Textos da interface em PT-BR, ES e EN.
- Configurações → Modo reproduzível, desligado por padrão. Envia `ucinewgame` por posição, mantém o Hash por motor estável e usa chaves de cache separadas. Aviso de custo histórico de cerca de 24%. Em duas sessões novas por modo com Magnus × Hikaru, a média até o resumo passou de 4,87 para 5,43 s (+11,5%) e até o final de 25,24 para 24,58 s (−2,6%). Mudaram 20 de 81 categorias entre as rodadas normais. Os dois JSONs reproduzíveis foram idênticos. Uma partida não permite generalizar o custo.

### Verificação local

Chrome e WebKit em contextos novos, motor real, testes pesados em série. Tempos do clique até resumo utilizável / fim, em segundos. Perfis de celular emulados no PC, com 2 núcleos informados ao navegador. Sem teste no iPhone 12 físico, em Safari real ou Android físico.

| Partida | Perfil | Tempo utilizável / total | Precisão brancas / pretas |
| --- | --- | --- | --- |
| Magnus × Hikaru, 81 | Chrome, iPhone 12 emulado, Rápido, afinidade de 2 processadores | 4,88 / 13,58 | 92,4 / 87,3 |
| Magnus × Hikaru, 81 | WebKit 27.2 no Windows, iPhone 12 emulado, Rápido, afinidade de 2 processadores | 10,98 / 22,15 | 92,4 / 87,3 |
| Partida de rating ~1500, 84 | Chrome, Android emulado, Rápido, afinidade de 2 processadores | 3,37 / 23,17 | 66,0 / 65,7 |
| Magnus × Hikaru, 81 | Chrome, PC Padrão, afinidade de 2 processadores | 16,37 / 47,04 | 92,0 / 86,6 |
| Magnus × Hikaru, 81 | PC Padrão, 7.2.0 → 7.3.0 | 4,86 / 23,82 → 4,75 / 29,22 | 92,7 / 86,6 → 92,0 / 85,8 |
| Magnus × Yoo, 87 | PC Padrão, 7.2.0 → 7.3.0 | 5,15 / 53,31 → 4,84 / 57,64 | 86,3 / 80,7 → 87,2 / 80,2 |

Nas duas últimas linhas, PC com 16 núcleos e 8 GB informados, 8 motores. PGNs das referências reconstruídos com lances e ratings dos JSONs 7.2.0-beta, sem relógios. Comparação pelo botão de exportar dados de calibração, antes e depois, com 17/81 e 21/87 mudanças de categoria. Há variação entre execuções no modo normal. Verificados por comparação direta o código de classificação, precisão e calibração e a configuração, que só mudou de versão. No perfil de iPhone com 2 processadores, Chrome e WebKit produziram JSONs idênticos.

- `unit.cjs`, `fase0/comparar.cjs`, `fase0/regressao.cjs` e `fase0/abertura.cjs` passaram. Sem erros de página ou console nos cenários novos. A prévia interrompida na partida de 52 lances concluiu em 42,4 s com o prazo real de 30 s e redução de 32 para 16 MB. As demais injeções de falha usaram prazos encurtados. Foram verificados também o sinal de áudio via Web Audio, os limites nas opções, a faixa antes e após rolar a página, o movimento do Pibble, a redução de movimento e os caches por modo.
- `testui.cjs` passou em 315 telas incluindo filtros, importações por nick no Chess.com e Lichess, PGN, exportações e Personalizar. `testguia.cjs` passou em 315 passos de guia, incluindo detecção do idioma em sessões novas, uma exibição automática de cada guia e reabertura por “?”. Sem erros de página em ambas as matrizes.
- Na primeira execução de `testvel.cjs`, o cenário de treino esperava um erro das pretas que nem sempre existe. Na reprodução com `fase0/treino.cjs`, o JSON final mostrou 0 erros treináveis das pretas e 1 das brancas. Treino e revelação da resposta passaram. O teste de concorrência usa agora as brancas e verifica também o botão das pretas contra a contagem real, sem mudar a lógica do app.
- `testvel.cjs` passou por inteiro na repetição, inclusive o treino. Cancelamento durante varredura e conferência deixou 0 motores. Cinco trocas, exploração, pausa para jogar, retomada, seleção e persistência do preset, largura de 360 px em três idiomas, movimento, modo sem isolamento, download interrompido e cache corrompido passaram. Na segunda visita foram baixadas 0 partes do motor.

## 7.2.0-beta (19/12/2026): velocidade

- O resultado completo aparece logo depois da varredura. A verificação profunda roda em segundo plano e refina os lances duvidosos.
- Barra de progresso com tempo restante estimado, no lugar de "verificando N/46".
- Verificação mais leve: calcula só as linhas que a classificação usa (1 a 3, antes sempre 3). Profundidades, limiares e calibração não mudaram.
- Número de motores e Hash escolhidos pelos núcleos e pela memória informados pelo navegador.
- Aparelhos com até 4 núcleos ou 4 GB começam no preset Rápido, com aviso e botão para trocar. A escolha fica salva.
- Explorar lances tem prioridade sobre a verificação; jogar contra o motor a pausa, e ela retoma. Trocar de partida encerra os motores, e o que já foi calculado é aproveitado.
- Motor guardado em cache próprio; o progresso do download aparece na primeira visita.
- Tempos em segundos, utilizável / completo, 84 lances no Padrão, média de 2 rodadas: 1 proc. 156 / 156 -> 19 / 143; 2 proc. 151 / 151 -> 12 / 99; 4 proc. 86 / 86 -> 7 / 52; 16 proc. 28 / 28 -> 4 / 30.
- Qualidade (6 partidas, 552 lances): antiga x nova muda 23,4% dos lances (3,2% saltos); antiga x ela mesma, 22,8% (3,8% saltos).
- Diagnóstico da 7.1.0: a verificação tomava de 85% a 90% do tempo e prendia a tela; cada motor usa cerca de 290 MB; o motor já ficava no cache HTTP; 1ª visita a 10 Mbps: 85 s.
- Medido e não ativado: modo reproduzível (limpar o hash a cada posição), 0% de variação, cerca de 24% mais lento até a conferência completa.

Pendência: iPhone 12: análise travou em prévia 12/52; erro na primeira abertura; Pibble sem animação durante a análise.

## 7.1.0-beta (19/12/2026)

- Idioma detectado pelo navegador, com faixa para trocar; tela de escolha quando o idioma não é português, espanhol nem inglês.
- `?lang=pt`, `?lang=es` e `?lang=en` na URL. A escolha manual fica salva e sempre vence.
- Seletor de idioma com ícone de globo.
- Guias curtos na primeira visita: tela inicial (3 passos) e partida (4 passos). O botão ? reabre os dois, também no celular.
- Correção: reabrir pelo histórico uma partida entre os dois nicks salvos perguntava de novo o lado já escolhido.
- Correção: contraste dos botões no tema Apple em modo escuro.

## 7.0.0-beta (19/12/2026)

- Endereço novo: https://pawchess.pages.dev
- Tela inicial em abas (Chess.com, Lichess, PGN), partidas recentes por dia, faixa de resultados, filtros e botão atualizar.
- Partida em abas: Resumo, Análise e Insights (precisão por fase, momentos críticos, abertura e uso do tempo).
- Controle de profundidade e botão "Analisar mais fundo".
- Relatório do jogador, feito só com o histórico deste navegador.
- PGN anotado com símbolos padrão e imagem do resumo da partida.
- Painel "Personalizar": temas (novo: Maré), cores, fontes, tabuleiro, peças, perfis, exportar e importar, com correção de contraste.
- Primeiro resultado mais rápido: prévia marcada como provisória enquanto o motor completo carrega.
- Bloco de transparência em "Sobre e licenças".
- Correção: abrir "Sobre" na tela inicial escondia a caixa de PGN.

## 6.1.0-beta (19/12/2026)

- Aviso de beta, botão de feedback e botão para copiar informações da partida.
- Correções de interface: gráfico no Apple claro, rótulos do histórico, tabuleiro por aparência e latido.
- Mensagens de erro mais claras e migração dos dados salvos.
- Versão para o Cloudflare Pages: Stockfish dividido em partes de até 24 MiB, headers de isolamento, noindex e textos de privacidade e licenças.
- Importação por nick e link na versão publicada, por uma função intermediária (`functions/api`).
- Correção: a função intermediária recusava todas as importações no Cloudflare.
- `Publicar.cmd` para gerar, publicar e conferir o site.
