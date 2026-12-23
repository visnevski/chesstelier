# Chesstelier

**[chesstelier.pages.dev](https://chesstelier.pages.dev)** · beta · GPL-3.0

[Português](#português) · [Español](#español) · [English](#english)

![Análise de uma partida · Análisis de una partida · Reviewing a game](docs/analise.png)

| Início · Inicio · Home | Celular · Móvil · Phone |
|---|---|
| ![Início](docs/inicio.png) | <img src="docs/celular.png" width="240" alt="Celular"> |

## Português

O Chesstelier analisa suas partidas de xadrez com o Stockfish e mostra o que aconteceu em cada lance, com a ajuda do Pibble, um cachorro treinador. Ele está em beta: as notas e o rating estimado ainda estão sendo calibrados.

- Grátis, sem login, sem anúncios e sem coleta de dados.
- A análise roda no seu navegador. O histórico fica só nele.
- Ao buscar partidas por nick ou link, o pedido passa por uma função do Cloudflare que consulta o site escolhido e não guarda partidas.
- Importa do Chess.com, do Lichess ou de um arquivo PGN.
- Treina com os seus próprios erros, problemas por tema, aberturas, finais, defesa e conversão, visão tática e lições para iniciantes.
- Tem corrida de problemas, treino de visualização e jogo às cegas, resumo da semana com meta opcional e uma dica do dia tirada dos seus erros.
- Explica cada lance com fatos do motor. A conversa com IA é opcional e usa a sua própria chave.
- Traz 41 partidas históricas já avaliadas e um resumo das aberturas de um rival, pelo nick público.
- Lê livros em PDF com texto e estudos em PGN, com tabuleiro ao lado e exercícios. Os diagramas viram posições, conferidas pela solução impressa. O PDF não sai do seu aparelho.

O treino de aberturas usa a base [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), de domínio público (CC0 1.0), guardada em `src/a.tsv` a `src/e.tsv`.

### Rodar no seu computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```
cd src
npm install
npm run build
npm start
```

O último comando mostra o endereço local. O `build` copia o motor (99 MB) e gera `outputs/index.html`.

### Contribuir

Abra uma *issue* com o problema ou a ideia. Para mudar o código, edite `src/`, rode `npm run build`, teste e envie um *pull request*. Textos novos precisam de versão em português, espanhol e inglês. Som, fonte, imagem ou dado novo precisa de licença livre registrada em [CREDITOS.md](CREDITOS.md).

O Chesstelier não é afiliado ao Chess.com nem ao Lichess.

## Español

Chesstelier analiza tus partidas de ajedrez con Stockfish y muestra qué pasó en cada jugada, con la ayuda de Pibble, un perro entrenador. Está en beta: las notas y el rating estimado aún se están calibrando.

- Gratis, sin cuenta, sin anuncios y sin recopilar datos.
- El análisis se ejecuta en tu navegador. El historial queda solo ahí.
- Al buscar partidas por usuario o enlace, la petición pasa por una función de Cloudflare que consulta el sitio elegido y no guarda partidas.
- Importa desde Chess.com, Lichess o un archivo PGN.
- Entrena con tus propios errores, problemas por tema, aperturas, finales, defensa y conversión, visión táctica y lecciones para principiantes.
- Tiene carrera de problemas, entrenamiento de visualización y juego a ciegas, resumen semanal con meta opcional y un consejo del día sacado de tus errores.
- Explica cada jugada con hechos del motor. La conversación con IA es opcional y usa tu propia clave.
- Incluye 41 partidas históricas ya evaluadas y un resumen de las aperturas de un rival, por su nombre público.
- Lee libros en PDF con texto y estudios en PGN, con tablero al lado y ejercicios. Los diagramas se vuelven posiciones, comprobadas con la solución impresa. El PDF no sale de tu dispositivo.

El entrenamiento de aperturas usa la base [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), de dominio público (CC0 1.0).

**Ejecutarlo en tu equipo:** con [Node.js](https://nodejs.org) 20 o posterior, entra en `src` y ejecuta `npm install`, `npm run build` y `npm start`. El último comando muestra la dirección local.

**Contribuir:** abre una *issue* con el problema o la idea. Para cambiar el código, edita `src/`, ejecuta `npm run build`, prueba y envía un *pull request*. Los textos nuevos van en portugués, español e inglés, y todo recurso nuevo necesita una licencia libre registrada en [CREDITOS.md](CREDITOS.md).

Chesstelier no está afiliado a Chess.com ni a Lichess.

## English

Chesstelier reviews your chess games with Stockfish and shows what happened on every move, with help from Pibble, a coach dog. It is in beta: scores and estimated ratings are still being calibrated.

- Free, with no account, no ads and no data collection.
- Analysis runs in your browser. Your history stays there.
- When you look up games by username or link, the request goes through a Cloudflare function that queries the chosen site and stores no games.
- Imports from Chess.com, Lichess or a PGN file.
- Practice from your own mistakes, themed puzzles, openings, endgames, defense and conversion, tactical vision and beginner lessons.
- Has puzzle races, visualization and blindfold play, a weekly summary with an optional goal, and a tip of the day taken from your own mistakes.
- Explains each move with facts from the engine. The AI chat is optional and uses your own key.
- Includes 41 pre-evaluated famous games and a summary of an opponent’s openings from their public username.
- Reads PDF books with text and PGN studies, with a board beside them and exercises. Diagrams become positions, checked against the printed solution. The PDF never leaves your device.

Opening practice uses the [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) database, dedicated to the public domain (CC0 1.0).

**Run it locally:** with [Node.js](https://nodejs.org) 20 or newer, go to `src` and run `npm install`, `npm run build` and `npm start`. The last command prints the local address.

**Contribute:** open an issue with the problem or idea. To change the code, edit `src/`, run `npm run build`, test it and send a pull request. New text needs Portuguese, Spanish and English versions, and any new asset needs a free license listed in [CREDITOS.md](CREDITOS.md).

Chesstelier is not affiliated with Chess.com or Lichess.

> O nome, a imagem e o desenho do Fischer não são cobertos pela GPL-3.0. The Fischer name, likeness and drawing are not covered by the GPL-3.0. Ver · See [FISCHER.md](FISCHER.md).
