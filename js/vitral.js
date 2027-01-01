// Fileira de vitrais projetada como luz. Cada janela é uma cena, com a própria paleta.
const PASTA = new URL('../vitrais/', import.meta.url);
// da esquerda para a direita; a 3ª cai sobre a página esquerda e a 4ª sobre a direita
const CENAS = ['cruz', 'calice', 'maria', 'anjo', 'arvore', 'lampada'];

export const carregaVitrais = () => Promise.all(CENAS.map(async n => { const i = new Image(); i.src = new URL(`${n}.jpg`, PASTA); try { await i.decode(); return i; } catch { return null; } }));

const tela = (w, h, f) => { const t = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(t.getContext('2d')); return t; };
export function vitral(imagens, N = 1536) {
  const e = N / 1024, L = 230, A = 428, passo = 240, t = tela(N, N, c => {
    c.fillStyle = '#060508'; c.fillRect(0, 0, N, N); c.imageSmoothingQuality = 'high'; c.translate(N / 2, N / 2); c.scale(e, e); c.transform(1, -.2, .1, 1, 0, 0);
    const poe = (im, x, y) => { if (!im) return; c.save(); c.translate(x, y);
      c.beginPath(); c.moveTo(0, A); c.lineTo(0, L * .5); c.arc(L / 2, L * .5, L / 2, Math.PI, 0); c.lineTo(L, A); c.closePath(); c.clip();
      const k = Math.max(L / im.width, A / im.height), w = im.width * k, h = im.height * k; c.drawImage(im, (L - w) / 2, (A - h) / 2, w, h); c.restore(); };
    const n = imagens.length; // fileira principal e outra abaixo, com as cenas trocadas, para a luz chegar ao pé da tela
    for (let i = 0; i < n; i++) { const x = (i - 2.5) * passo - L / 2; poe(imagens[i], x, -214); poe(imagens[(i + 3) % n], x, -214 + A + 12); }
  });
  return tela(N, N, c => { const n = 16; for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt(i / n) * 1.5 * e; c.globalAlpha = 1 / (i + 1); c.drawImage(t, Math.cos(a) * d, Math.sin(a) * d); } });
}
