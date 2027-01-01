# City of Angels

Bestiário interativo em forma de livro: um volume aberto sobre a mesa, com páginas que se curvam, projetam sombra e assentam como papel.

Não há etapa de build. Para ver localmente, sirva a pasta e abra `http://localhost:8000`:

    python3 -m http.server 8000

## Como virar as páginas

- Arraste a folha, clique nela ou use as setas do teclado.
- No índice, clique numa gravura para folhear até ela.
- No celular, a câmera lê uma página por vez.

## Onde mexer

- `js/bestiario.js`: nomes, textos e cores das criaturas
- `js/gravuras.js`: desenho das gravuras
- `js/paginas.js`: diagramação e ordem das páginas
- `js/livro.js`: física da virada (`dur` é a duração, `fracao` é a curva da folha)
- `js/cenario.js`: mesa, capa, metais e luz

Usa three.js (MIT) e as fontes Uncial Antiqua e IM Fell English (OFL), incluídas no repositório.
