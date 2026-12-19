# PawChess

**[pawchess.pages.dev](https://pawchess.pages.dev)** · beta · GPL-3.0

[Português](#português) · [Español](#español) · [English](#english)

## Português

O PawChess analisa suas partidas de xadrez com o Stockfish e mostra o que aconteceu em cada lance, com a ajuda do Pibble, um cachorro treinador. Ele está em beta: as notas e o rating estimado ainda estão sendo calibrados.

- Grátis, sem login, sem anúncios e sem coleta de dados.
- A análise roda no seu navegador. O histórico fica só nele.
- Ao buscar partidas por nick ou link, o pedido passa por uma função do Cloudflare que consulta o site escolhido e não guarda partidas.
- Importa do Chess.com, do Lichess ou de um arquivo PGN.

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

O PawChess não é afiliado ao Chess.com nem ao Lichess.

## Español

PawChess analiza tus partidas de ajedrez con Stockfish y muestra qué pasó en cada jugada, con la ayuda de Pibble, un perro entrenador. Está en beta: las notas y el rating estimado aún se están calibrando.

- Gratis, sin cuenta, sin anuncios y sin recopilar datos.
- El análisis se ejecuta en tu navegador. El historial queda solo ahí.
- Al buscar partidas por usuario o enlace, la petición pasa por una función de Cloudflare que consulta el sitio elegido y no guarda partidas.
- Importa desde Chess.com, Lichess o un archivo PGN.

**Ejecutarlo en tu equipo:** con [Node.js](https://nodejs.org) 20 o posterior, entra en `src` y ejecuta `npm install`, `npm run build` y `npm start`. El último comando muestra la dirección local.

**Contribuir:** abre una *issue* con el problema o la idea. Para cambiar el código, edita `src/`, ejecuta `npm run build`, prueba y envía un *pull request*. Los textos nuevos van en portugués, español e inglés, y todo recurso nuevo necesita una licencia libre registrada en [CREDITOS.md](CREDITOS.md).

PawChess no está afiliado a Chess.com ni a Lichess.

## English

PawChess reviews your chess games with Stockfish and shows what happened on every move, with help from Pibble, a coach dog. It is in beta: scores and estimated ratings are still being calibrated.

- Free, with no account, no ads and no data collection.
- Analysis runs in your browser. Your history stays there.
- When you look up games by username or link, the request goes through a Cloudflare function that queries the chosen site and stores no games.
- Imports from Chess.com, Lichess or a PGN file.

**Run it locally:** with [Node.js](https://nodejs.org) 20 or newer, go to `src` and run `npm install`, `npm run build` and `npm start`. The last command prints the local address.

**Contribute:** open an issue with the problem or idea. To change the code, edit `src/`, run `npm run build`, test it and send a pull request. New text needs Portuguese, Spanish and English versions, and any new asset needs a free license listed in [CREDITOS.md](CREDITOS.md).

PawChess is not affiliated with Chess.com or Lichess.
