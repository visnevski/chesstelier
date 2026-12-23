# Peças, fontes e marca de terceiros · Third-party pieces, fonts and brand

Complementa o [CREDITOS.md](CREDITOS.md). O código do Chesstelier é GPL-3.0; os itens abaixo seguem a própria licença. · Complements CREDITOS.md. Chesstelier's code is GPL-3.0; the items below keep their own terms.

## Conjuntos de peças · Piece sets (`src/pecas/`)

Nos cinco primeiros, os contornos vêm da fonte original, convertidos para SVG, com fundo branco acrescentado. · In the first five, outlines come from the original font, converted to SVG with a white backing added.

| Conjunto · Set | Origem · Source | Licença · License |
|---|---|---|
| Cartilha | DejaVu Sans, <https://dejavu-fonts.github.io> | Bitstream Vera / domínio público · public domain |
| Livro | GNU FreeSerif (FreeFont), <https://www.gnu.org/software/freefont/> | GPL-3.0-or-later, com exceção para fontes · with font exception |
| Gravura | Quivira 4.1, Alexander Lange, <http://www.quivira-font.com> | Uso, adaptação e redistribuição livres, segundo o autor · free to use, adapt and redistribute, per the author |
| Pincel | Fonte de Philippe Cochy (Pecita) · Font by Philippe Cochy | SIL OFL 1.1 |
| Diagrama | Cheq, John S. Renner, Adobe Systems, 1989 | Aviso abaixo; uso com permissão informada pelo autor do site · notice below; used with permission, as stated by the site's owner |
| Facetada | Redesenho em SVG sobre imagem de referência; no Lichess o conjunto aparece como "riohacha", sem autor nem licença indicados · SVG redraw from a reference image | Uso com autorização informada pelo autor do site · used with authorization, as stated by the site's owner |
| Bloco | Redesenho em SVG sobre imagem de referência, autoria não identificada; cores claras e escuras completadas · SVG redraw, author not identified | Idem · same |
| Traço | Redesenho em SVG sobre imagem de referência, autoria não identificada; peças pretas completadas · SVG redraw, author not identified | Idem · same |

Cheq:

> Adobe is licensing this font software "Cheq" to you royalty-free for your use and not for sale to others. This font software is provided as is and Adobe disclaims all warranties, including merchantability and fitness for a particular purpose. Any and all copies of this software must contain this notice intact. Design (D) 1989 John S. Renner, Adobe Systems, Inc.

## Fontes de texto · Text fonts

Archivo, Inter, Newsreader, Nunito, Lora, Source Sans 3, Manrope, Literata, Noto Serif, Atkinson Hyperlegible: SIL OFL 1.1, via [Fontsource](https://github.com/fontsource/fontsource).

## Marca · Brand

Logotipo e ícone do Chesstelier (`src/marca/`): letras derivadas da Archivo (SIL OFL 1.1). · Chesstelier logo and icon: lettering derived from Archivo.

Selo do rei deitado · Fallen king seal (`src/app.js`): desenho próprio · original drawing, GPL-3.0.

## Fischer

**Não coberto pela GPL-3.0 · No cubierto por la GPL-3.0 · Not covered by the GPL-3.0**

**PT** — O nome e a imagem de Bobby Fischer e o desenho do treinador (`src/fischer-arte.js`) não fazem parte da licença GPL-3.0 deste repositório e não podem ser reutilizados com base nela. O restante do código, incluindo `src/fischer.js`, segue a GPL-3.0. O desenho é original do Chesstelier. É uma homenagem não oficial, gratuita, sem vínculo nem endosso de Bobby Fischer, do seu espólio ou de detentores de direitos. Nenhum texto do site é citação dele. Quem copiar o projeto deve remover o nome e o desenho ou obter a própria autorização: basta apagar `src/fischer*.js` e as chamadas a eles.

**ES** — El nombre y la imagen de Bobby Fischer y el dibujo del entrenador (`src/fischer-arte.js`) no forman parte de la licencia GPL-3.0 de este repositorio. El resto del código sigue la GPL-3.0. Dibujo original de Chesstelier. Homenaje no oficial y gratuito, sin vínculo ni respaldo de Bobby Fischer, su sucesión o titulares de derechos. Ningún texto del sitio es una cita suya.

**EN** — The name and likeness of Bobby Fischer and the coach drawing (`src/fischer-arte.js`) are excluded from this repository's GPL-3.0 license and may not be reused under it. The rest of the code, including `src/fischer.js`, is GPL-3.0. The drawing is original Chesstelier work. This is a free, unofficial tribute, not affiliated with or endorsed by Bobby Fischer, his estate or any rights holder. No text on the site is a quotation from him. If you fork the project, remove the name and drawing or obtain your own permission.

Dados · Data: `src/fischer-dados.json` tem só lances e resultados (fatos) de 734 partidas, do [PGN Mentor](https://www.pgnmentor.com/players/Fischer.zip) · moves and results only.
