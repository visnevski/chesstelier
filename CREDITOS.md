# Créditos e licenças · Credits and licenses

O Chesstelier é software livre sob a [GNU GPL versão 3](LICENSE). · Chesstelier is free software under the GNU GPL version 3.

| Componente · Component | Autoria · Author | Licença · License | Origem · Source |
|---|---|---|---|
| Stockfish 19 | Stockfish developers | GPL-3.0 | <https://github.com/official-stockfish/Stockfish> |
| Stockfish.js 19.0.2 (WebAssembly) | Nathan Rugg, Chess.com e colaboradores | GPL-3.0 | <https://github.com/nmrugg/stockfish.js> |
| Maia Chess, redes de 1100, 1300, 1500, 1700 e 1900 (`src/clube/`, arquivos originais) | CSSLab, University of Toronto (McIlroy-Young, Sen, Kleinberg, Anderson) | GPL-3.0 | <https://github.com/CSSLab/maia-chess> |
| Chessground 9.2.1 | Lichess | GPL-3.0-or-later | <https://github.com/lichess-org/chessground> |
| chess.js 1.4.0 | Jeff Hlywa | BSD-2-Clause | <https://github.com/jhlywa/chess.js> |
| pdf.js 6.5.438 (leitura de PDF, com OpenJPEG, PDFium JBIG2 e qcms) | Mozilla e colaboradores | Apache-2.0 (módulos: BSD, Apache-2.0, MIT; textos em `leitor/wasm/`). Modificado: `getTextContent` também devolve o texto fora da página | <https://github.com/mozilla/pdf.js> |
| chess-diagram-net (leitor de diagramas, `src/leitor/diagrama/`, sem alterações) | regard2462 | AGPL-3.0-or-later (`src/leitor/diagrama/LICENSE`) | <https://github.com/regard2462/chess-diagram-net> |
| Fontes do pdf.js · pdf.js fonts: Liberation, Foxit | Red Hat; Foxit e autores do PDFium | GPL-2.0 com exceção para fontes · with font exception; BSD-3-Clause | `leitor/fontes/` |
| Livro · Book: Chess Fundamentals, 1921, partes I e II (`src/pacotes/capablanca1.json` e `src/pacotes/capablanca.json`; notação dos lances convertida, posições da parte I lidas dos diagramas e conferidas; alguns exemplos ficaram de fora) | José Raúl Capablanca (1888–1942) | Domínio público · Public domain | <https://www.gutenberg.org/ebooks/33870> |
| Livro · Book: The Blue Book of Chess, 1910 (`src/pacotes/bluebook.json`; só as 85 partidas ilustrativas com as notas; nome da abertura dado pela base do Lichess; lances conferidos) | Howard Staunton (1810–1874) e editores anônimos · and anonymous editors | Domínio público · Public domain | <https://www.gutenberg.org/ebooks/16377> |
| Aberturas · Openings (`src/*.tsv`) | Lichess chess-openings | CC0-1.0 | <https://github.com/lichess-org/chess-openings> |
| Peças · Pieces: Cburnett | Colin M. L. Burnett | GPL-2.0-or-later | Chessground |
| Peças · Pieces: Chessnut (`src/[wb]?.svg`) | Alexis Luengas | Apache-2.0 (`src/apache-2.0.txt`) | <https://github.com/LexLuengas/chessnut-pieces> |
| Peças · Pieces: Geométrica | Chesstelier | GPL-3.0 | `src/build.cjs` |
| Peças · Pieces: Cartilha, Livro, Gravura, Pincel, Diagrama, Facetada, Bloco, Traço | Vários · Various | Ver · See [THIRD_PARTY.md](THIRD_PARTY.md) | `src/pecas/` |
| Fontes · Fonts: Archivo, Inter, Newsreader, Nunito, Lora, Source Sans 3, Manrope, Literata, Noto Serif, Atkinson Hyperlegible | Autores de cada fonte · Their authors | SIL OFL 1.1 | [Fontsource](https://github.com/fontsource/fontsource) |
| Treinadores · Entrenadores · Coaches: Pibble, Farofa, Mingau, Íris, Nilo | Chesstelier | GPL-3.0 | Desenhos originais em SVG · Dibujos originales · Original drawings (`src/elenco.js`, `src/app.js`) |
| Sons Madeira e Clássico · Wood and Classic sounds | Chesstelier | GPL-3.0 | `src/som.js`, `src/app.js` |

Esses dois pacotes são sintetizados no navegador; os do Lichess são arquivos, ver abaixo. A voz é a do aparelho. · Those two packs are synthesized in the browser; the Lichess ones are files, see below. The voice is the device's own.

Repositório oficial · Official repository: <https://github.com/visnevski/chesstelier>. A mesma lista aparece no site, em Configurações, Licenças e código aberto.

Chesstelier não é afiliado ao Chess.com nem ao Lichess. · Chesstelier is not affiliated with Chess.com or Lichess.

## Partidas do Bobby Fischer

- Fonte: [PGN Mentor, Fischer.zip](https://www.pgnmentor.com/players/Fischer.zip), baixado em 22/12/2026, oferecido de graça no site; sem licença escrita na página. Usamos só fatos: lances, resultados, adversário, ano e torneio de 734 partidas (simultâneas, blitz e consultas ficaram de fora). Geraram o livro de aberturas do bot, os números por abertura e 130 posições em que o lance da partida é também a primeira escolha do Stockfish 19.
- 2785 é o pico dele na lista FIDE de 1972. No bot, é o valor do limite de força do Stockfish, não um rating FIDE.
- Desenho e nome: fora da GPL-3.0, ver [FISCHER.md](FISCHER.md). Homenagem não oficial.

## Problemas de xadrez

- Banco de problemas do Lichess (database.lichess.org, licença CC0, arquivo baixado em dezembro de 2026): 440.492 problemas escolhidos por tema, nível e popularidade estão na aba Problemas (src/problemas); mais 24.780 escolhidos por abertura, 20.295 deles inéditos (src/problemas/ab*); outros foram usados fora do site, para treinar e medir o reconhecimento de temas. As regras de reconhecimento (src/temas.js) são próprias; os pesos da cravada (src/cravada.js) foram treinados por nós com esses problemas. Nenhum código do Lichess foi copiado. Desde a 7.86.0 o site traz a base inteira, 6.217.718 problemas: os outros 5.756.931 ficam em pacotes gerados por src/banco.cjs, fora do repositório por causa do tamanho. O zip do código-fonte traz só o primeiro bloco de cada tema; todos estão no próprio site, em leitor/problemas.

## Traduções

- Russo (interface, guias, treinador, planos de abertura e novidades): tradução feita por agente. **Revisar com falante nativo.** Nomes de variantes sem tradução conhecida ficam como na base do Lichess.

## Partidas históricas

- `src/historicas-dados.json`: lances e resultados (fatos) de 41 partidas, tirados das coleções por jogador do [PGN Mentor](https://www.pgnmentor.com/files.html), baixadas em 22/12/2026 e oferecidas de graça no site; sem licença escrita na página. Nenhum comentário veio junto.
- Avaliações feitas pelo Stockfish 19 no próprio Chesstelier. Apresentações, temas e dificuldade são textos e escolhas do Chesstelier.
- `src/armadilhas-dados.json`: linhas de abertura conhecidas (fatos), com textos próprios, conferidas pelo Stockfish 19.

## API do Lichess (entrar com Lichess)

OAuth 2 com PKCE, cliente público sem registro nem segredo, sem pedir escopos. Um pedido por vez, com espera de 1 minuto quando o Lichess pede. Documentação: https://lichess.org/api (conferida em 23/12/2026). Nenhum código do Lichess foi copiado.

## Notícias

Torneios, resultados e partidas vêm na hora da API pública de transmissões do Lichess (https://lichess.org/api, conferida em 23/12/2026), com link para a fonte. Nada é guardado no site nem copiado para o repositório.

## Parceiro de clube

- O adversário usa as redes do projeto Maia sem alteração. O nome "Parceiro de clube" é do Chesstelier; o projeto Maia não participa do site nem o endossa.
- O executor (`src/clube-rede.js`) é código próprio, escrito a partir do formato público das redes do Leela Chess Zero.
- Medido em 23/12/2026 contra partidas reais do Lichess: a rede de 1500 acertou 51% dos lances de jogadores de 1400 a 1600 (300 lances).

## Lichess: sons

- `src/sons/sfx`, `futuristic`, `nes` e `piano`: conjuntos de som de [Enigmahack](https://github.com/Enigmahack), do repositório [lichess-org/lila](https://github.com/lichess-org/lila) (`public/sound`, revisão ab2dba6d0846, 23/12/2026). Licença AGPL-3.0 ou posterior, segundo o `COPYING.md` do lila. Arquivos sem alteração, só renomeados.
- `src/sons/standard`: conjunto padrão do Lichess, da mesma pasta e revisão. O `COPYING.md` do lila não traz autor nem licença própria para ele e o põe entre as exceções. Incluído com base em resposta do suporte do Lichess recebida por Eduardo Visnevski.
- O conjunto `lisp` (CC BY-NC-SA 4.0) não é usado.

## Níveis do Parceiro de clube

- Até 1800: redes do projeto Maia com escolha própria do Chesstelier (`src/clube-niveis.js`). De 2000 em diante: Stockfish 19. Nomes e frases são do Chesstelier. O nível 2800 é uma homenagem não oficial a Bobby Fischer.

## Lichess: exercícios de estrelas

- `src/licoes-lila.js`: posições de 18 temas das lições "Learn" do [lila](https://github.com/lichess-org/lila) (`ui/learn/src/stage`, revisão ab2dba6d0846, 23/12/2026), © os autores do lila, AGPL-3.0 ou posterior. O aviso está no próprio arquivo. Convertidas para o formato do Chesstelier; um exercício ficou de fora porque só se resolve promovendo a cavalo, e os dois sem lance foram retirados.
- Textos, nomes, ordem, desenho e regra das estrelas são do Chesstelier. Nenhum código, texto ou imagem das lições do Lichess foi copiado.

## Serviços externos · External services

O site funciona sem nenhum deles, menos nas funções da tabela. Nenhum é pago, e todos são chamados pelo navegador só quando a pessoa usa a função. · The site works without any of them, except for the features below. None is paid, and the browser calls them only when the feature is used.

| Serviço · Service | Para quê · Purpose | O que é enviado · What is sent |
|---|---|---|
| `api.chess.com` | Buscar partidas públicas · Fetch public games | Nome de usuário · Username |
| `lichess.org` | Partidas, estudos e transmissões públicas; conta Lichess, se a pessoa conectar · Public games, studies and broadcasts; Lichess account, if connected | Nome de usuário ou código do estudo; com a conta conectada, a chave dela · Username or study code; the account token when connected |
| `tablebase.lichess.ovh` | Conferir finais com poucas peças · Check endgames with few pieces | A posição · The position |
| `generativelanguage.googleapis.com` | IA opcional, com a chave da própria pessoa · Optional AI, with the user's own key | O pedido e a chave · The request and the key |
| `challenges.cloudflare.com` | Verificação do modo de IA compartilhado, hoje desligado · Check for the shared AI mode, currently off | O que o Cloudflare exige · What Cloudflare requires |
