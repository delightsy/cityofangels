# City of Angels

Bestiário interativo em forma de livro: um volume aberto sobre a mesa, com páginas que se curvam, projetam sombra e assentam como papel.

Não há etapa de build. Para ver localmente, sirva a pasta e abra `http://localhost:8000`:

    python3 -m http.server 8000

## Como virar as páginas

- Arraste a folha, clique nela ou use as setas do teclado.
- No celular, a câmera mostra uma página por vez.

## Onde mexer

- `js/paginas.js`: papel, ornamentos e a lista de páginas (hoje em branco)
- `js/livro.js`: física da virada (`dur` é a duração, `fracao` é a curva da folha)
- `js/cenario.js`: capa, metais, luz do vitral, feixes de luz e poeira
- `js/corpo.js`: o corpo do livro em 3D (couro, prata, granadas, fita)
- `js/vitral.js` e `vitrais/`: as cenas dos vitrais projetados como luz
- `js/som.js`: som do papel e trilha, gerados no navegador

A trilha tenta tocar ao abrir. Navegadores que bloqueiam áudio automático a liberam no primeiro toque na tela.

Usa three.js (MIT) e a fonte IM Fell English (OFL), incluídas no repositório.
