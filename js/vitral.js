// Fileira de vitrais projetada como luz. Cada janela é uma cena, com a própria paleta.
const PASTA = new URL('../vitrais/', import.meta.url);
// da esquerda para a direita; a 3ª cai sobre a página esquerda e a 4ª sobre a direita
const CENAS = ['cruz', 'calice', 'maria', 'anjo', 'arvore', 'lampada'];

export const carregaVitrais = () => Promise.all(CENAS.map(async n => { const i = new Image(); i.src = new URL(`${n}.jpg`, PASTA); try { await i.decode(); return i; } catch { return null; } }));

const tela = (w, h, f) => { const t = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(t.getContext('2d')); return t; };
// k: quanto a luz se abriu em relação à escala original; a parede cresce junto e enche a tela toda
export function vitral(imagens, k = 1, N = 2048) {
  const e = N / 1024 * k, L = 230, A = 428, passo = 240, linha = A + 12, n = imagens.length, t = tela(N, N, c => {
    c.fillStyle = '#060508'; c.fillRect(0, 0, N, N); c.imageSmoothingQuality = 'high'; c.translate(N / 2, N / 2); c.scale(e, e); c.transform(1, -.2, .1, 1, 0, 0);
    const pinta = (im, w, h) => { const q = Math.max(w / im.width, h / im.height); c.drawImage(im, (w - im.width * q) / 2, (h - im.height * q) / 2, im.width * q, im.height * q); };
    const arco = () => { c.beginPath(); c.moveTo(0, A); c.lineTo(0, L * .5); c.arc(L / 2, L * .5, L / 2, Math.PI, 0); c.lineTo(L, A); c.closePath(); };
    for (let j = -2; j < 3; j++) for (let i = -2; i < n + 2; i++) { // cada fileira começa em outra cena
      const im = imagens[(i + j * 3 + n * 4) % n], viz = imagens[(i + j * 3 + 2 + n * 4) % n]; if (!im || !viz) continue;
      c.save(); c.translate((i - 2.5) * passo - L / 2, -214 + j * linha);
      // entre os arcos, mosaico de outra janela: nenhum pedaço da parede fica preto
      c.save(); c.beginPath(); c.rect(-3, -5, L + 6, L * .6); c.clip(); c.globalAlpha = j ? .4 : .5; c.translate(0, -A * .55); pinta(viz, L, A); c.restore();
      c.save(); arco(); c.lineWidth = 9; c.strokeStyle = '#060508'; c.stroke(); c.clip(); c.globalAlpha = j ? .72 : 1; /* fileiras de fora em penumbra: a cena principal manda */ pinta(im, L, A); c.restore(); c.restore(); }
  });
  return tela(N, N, c => { const n = 16; for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt(i / n) * 1.5 * e; c.globalAlpha = 1 / (i + 1); c.drawImage(t, Math.cos(a) * d, Math.sin(a) * d); } });
}
