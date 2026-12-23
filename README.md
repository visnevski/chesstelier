# Chesstelier

**[chesstelier.pages.dev](https://chesstelier.pages.dev)** · beta · GPL-3.0

[Português](#português) · [Español](#español) · [English](#english) · [Русский](#русский)

![Análise de uma partida · Análisis de una partida · Reviewing a game · Разбор партии](docs/analise.png)

| Início · Inicio · Home | Celular · Móvil · Phone |
|---|---|
| ![Início](docs/inicio.png) | <img src="docs/celular.png" width="240" alt="Celular"> |

## Português

**Aprenda, treine e analise xadrez de graça.** Analise suas partidas, treine seus erros, resolva problemas e jogue contra o computador. Grátis, sem conta e sem anúncios.

Traga suas partidas do Chess.com ou do Lichess e veja onde cada uma virou. Treine em cima dos seus erros, resolva problemas, estude aberturas e finais, jogue contra o computador e leia livros de xadrez. Quem está começando tem uma trilha do zero.

- Partidas do Chess.com e do Lichess pelo nome de usuário, ou por arquivo. Cada lance recebe uma classificação e uma explicação baseada no Stockfish.
- Diagnóstico das partidas: o motor lê as últimas 15 e diz por onde começar a treinar.
- Treinos com os seus próprios erros, problemas por tema, aberturas, finais, defesa, visualização e jogo às cegas.
- Trilha do zero para quem nunca jogou, com estrelas em cada lição.
- Partidas contra o computador em 20 níveis, do 100 ao 4000. O número é o nome do nível, não um rating medido.
- Livros em PDF com texto e estudos em PGN, com tabuleiro ao lado. O PDF não sai do seu aparelho.
- 41 partidas históricas já avaliadas e um resumo das aberturas de um rival.
- Conversa com IA opcional, com a sua própria chave.

O site está em beta: as notas e o rating estimado ainda estão sendo calibrados. A análise roda no seu navegador e o histórico fica só nele. A busca de partidas passa por uma função do Cloudflare que consulta o site escolhido e não guarda partidas.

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

Abra uma *issue* com o problema ou a ideia. Para mudar o código, edite `src/`, rode `npm run build`, teste e envie um *pull request*. Textos novos precisam de versão em português, espanhol, inglês e russo. Som, fonte, imagem ou dado novo precisa de licença livre registrada em [CREDITOS.md](CREDITOS.md).

O Chesstelier não é afiliado ao Chess.com nem ao Lichess.

## Español

**Aprende, entrena y analiza ajedrez gratis.** Analiza tus partidas, entrena tus errores, resuelve problemas y juega contra el ordenador. Gratis, sin cuenta y sin anuncios.

Trae tus partidas de Chess.com o Lichess y mira dónde cambió cada una. Entrena con tus propios errores, resuelve problemas, estudia aperturas y finales, juega contra el ordenador y lee libros de ajedrez. Quien empieza tiene un camino desde cero.

- Partidas de Chess.com y Lichess por nombre de usuario, o desde un archivo. Cada jugada recibe una clasificación y una explicación basada en Stockfish.
- Diagnóstico de tus partidas: el motor lee las últimas 15 y dice por dónde empezar a entrenar.
- Entrenamientos con tus propios errores, problemas por tema, aperturas, finales, defensa, visualización y juego a ciegas.
- Camino desde cero para quien nunca jugó, con estrellas en cada lección.
- Partidas contra el ordenador en 20 niveles, del 100 al 4000. El número es el nombre del nivel, no un rating medido.
- Libros en PDF con texto y estudios en PGN, con tablero al lado. El PDF no sale de tu dispositivo.
- 41 partidas históricas ya evaluadas y un resumen de las aperturas de un rival.
- Conversación con IA opcional, con tu propia clave.

El sitio está en beta: las notas y el rating estimado aún se están calibrando. El análisis se ejecuta en tu navegador y el historial queda solo ahí. La búsqueda de partidas pasa por una función de Cloudflare que consulta el sitio elegido y no guarda partidas.

El entrenamiento de aperturas usa la base [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), de dominio público (CC0 1.0).

**Ejecutarlo en tu equipo:** con [Node.js](https://nodejs.org) 20 o posterior, entra en `src` y ejecuta `npm install`, `npm run build` y `npm start`. El último comando muestra la dirección local.

**Contribuir:** abre una *issue* con el problema o la idea. Para cambiar el código, edita `src/`, ejecuta `npm run build`, prueba y envía un *pull request*. Los textos nuevos van en portugués, español, inglés y ruso, y todo recurso nuevo necesita una licencia libre registrada en [CREDITOS.md](CREDITOS.md).

Chesstelier no está afiliado a Chess.com ni a Lichess.

## English

**Learn, train and analyze chess for free.** Analyze your games, train on your mistakes, solve puzzles and play against the computer. Free, with no account and no ads.

Bring your games from Chess.com or Lichess and see where each one turned. Train on your own mistakes, solve puzzles, study openings and endgames, play against the computer and read chess books. New to chess? There is a path from zero.

- Games from Chess.com and Lichess by username, or from a file. Every move is classified and explained with Stockfish.
- Game check-up: the engine reads your last 15 games and tells you where to start training.
- Training on your own mistakes, themed puzzles, openings, endgames, defense, visualization and blindfold play.
- A path from zero for people who have never played, with stars for each lesson.
- Games against the computer at 20 levels, from 100 to 4000. The number is the name of the level, not a measured rating.
- PDF books with text and PGN studies, with a board beside them. The PDF never leaves your device.
- 41 pre-evaluated famous games and a summary of an opponent’s openings.
- Optional AI chat with your own key.

The site is in beta: scores and estimated ratings are still being calibrated. Analysis runs in your browser and your history stays there. Game lookups go through a Cloudflare function that queries the chosen site and stores no games.

Opening practice uses the [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) database, dedicated to the public domain (CC0 1.0).

**Run it locally:** with [Node.js](https://nodejs.org) 20 or newer, go to `src` and run `npm install`, `npm run build` and `npm start`. The last command prints the local address.

**Contribute:** open an issue with the problem or idea. To change the code, edit `src/`, run `npm run build`, test it and send a pull request. New text needs Portuguese, Spanish, English and Russian versions, and any new asset needs a free license listed in [CREDITOS.md](CREDITOS.md).

Chesstelier is not affiliated with Chess.com or Lichess.

## Русский

**Учитесь, тренируйтесь и разбирайте партии бесплатно.** Разбирайте свои партии, работайте над ошибками, решайте задачи и играйте против компьютера. Бесплатно, без аккаунта и рекламы.

Загрузите партии с Chess.com или Lichess и посмотрите, где каждая из них переломилась. Тренируйтесь на своих ошибках, решайте задачи, изучайте дебюты и эндшпиль, играйте против компьютера и читайте шахматные книги. Для новичков есть путь с нуля.

- Партии с Chess.com и Lichess по имени пользователя или из файла. Каждый ход получает оценку и объяснение на основе Stockfish.
- Диагностика партий: движок читает последние 15 и подсказывает, с чего начать тренировки.
- Тренировки на своих ошибках, задачи по темам, дебюты, эндшпиль, защита, визуализация и игра вслепую.
- Путь с нуля для тех, кто никогда не играл, со звёздами за каждый урок.
- Партии против компьютера на 20 уровнях, от 100 до 4000. Число — это название уровня, а не измеренный рейтинг.
- Книги в PDF с текстом и этюды в PGN с доской рядом. PDF не покидает ваше устройство.
- 41 историческая партия с готовой оценкой и сводка дебютов соперника.
- Чат с ИИ по желанию, с вашим собственным ключом.

Сайт в бета-версии: оценки и расчётный рейтинг ещё калибруются. Анализ идёт в вашем браузере, и история остаётся только там. Поиск партий идёт через функцию Cloudflare, которая обращается к выбранному сайту и не хранит партии.

Тренировка дебютов использует базу [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), общественное достояние (CC0 1.0).

**Запуск на компьютере:** с [Node.js](https://nodejs.org) 20 или новее откройте `src` и выполните `npm install`, `npm run build` и `npm start`. Последняя команда покажет локальный адрес.

**Участие:** откройте *issue* с проблемой или идеей. Чтобы изменить код, правьте `src/`, выполните `npm run build`, проверьте и отправьте *pull request*. Новые ресурсы должны иметь свободную лицензию, записанную в [CREDITOS.md](CREDITOS.md).

Chesstelier не связан с Chess.com и Lichess.

> O nome, a imagem e o desenho do Fischer não são cobertos pela GPL-3.0. The Fischer name, likeness and drawing are not covered by the GPL-3.0. Ver · See [FISCHER.md](FISCHER.md).
