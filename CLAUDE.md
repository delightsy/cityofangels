# City of Angels

Livro 3D (bestiário) em site estático, sem build. O site no ar sai da branch `main` pelo GitHub Pages.

## Celular em primeiro lugar

Quase todo mundo abre o site no celular, em pé. Toda decisão parte daí; o computador é adaptação.

- Desenhar, testar e capturar telas primeiro em retrato (cerca de 393×735, com toque).
- Textos e desenhos das páginas precisam ser legíveis com uma página ocupando a largura da tela.
- Nada pode depender de mouse, teclado ou passar o cursor por cima.
- Efeitos novos precisam caber no orçamento de um celular médio (ver `NIVEIS` em `js/main.js`).

## Preferências do projeto

- Sem botões na tela. Clima misterioso e sombrio, superfícies lisas, sem madeira nem textura de pedra.
- As páginas estão em branco de propósito: as criaturas serão definidas pela autora ou autor do projeto, uma a uma.

## Vitrais

`vitrais/*.jpg` são imagens originais geradas por IA (SDXL 1.0, via AI Horde), projetadas como luz por `js/vitral.js`. Cada janela tem uma cena religiosa e uma paleta diferentes; nunca repetir o mesmo desenho só trocando as cores, nem usar desenho chapado.

## Corpo do livro

Metal sempre prateado, nunca dourado. Capa e forro lisos, sem estampa. Nada de textura rachada ou granulada à vista. O vitral do fundo precisa encher a tela toda, também na abertura inclinada.

## Luz do vitral

A projeção segue a física: parede de janelas separadas por pedra escura, raios paralelos, mesa inclinada, penumbra que cresce com a distância (`js/vitral.js`). Nunca cobrir a tela com janelas coladas, como papel de parede. A sombra do livro é forte. Os reflexos fantasmas no escuro (véus e reflexo de lente em `js/cenario.js`) são a parte preferida do site: não reduzir. Prata sempre velha e escurecida, nunca brilhante.

## Brisa

Sopros leves mexem a folha quando o livro está parado (`BRISAS` em `js/livro.js`, ritmo em `js/main.js`); de vez em quando um quase vira a folha, mas nunca vira. A mão de quem lê sempre vence a brisa.

## Versão dos arquivos

A cada mudança publicada em `js/`, trocar o número `?v=` em todo o `index.html` (importmap e script), para o celular não misturar arquivos antigos e novos.
