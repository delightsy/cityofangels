// Papel e ornamentos das páginas, desenhados em canvas.
const W = 1240, H = 1712, TAU = Math.PI * 2;

const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export function sorteio(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ruído suave: canvas minúsculos ampliados e somados
export function manchas(c, w, h, rnd, cor, niveis, forca) {
  for (const n of niveis) {
    const t = tela(n, Math.ceil(n * h / w)), k = t.getContext('2d'), d = k.createImageData(t.width, t.height);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = cor[0]; d.data[i + 1] = cor[1]; d.data[i + 2] = cor[2]; d.data[i + 3] = Math.max(0, rnd() * 1.5 - .5) * 255 * forca; }
    k.putImageData(d, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(t, 0, 0, w, h);
  }
}
let base;
function pergaminho() {
  if (base) return base;
  base = tela(W, H); const c = base.getContext('2d'), rnd = sorteio(41);
  c.fillStyle = '#ecd9ae'; c.fillRect(0, 0, W, H);
  manchas(c, W, H, rnd, [150, 98, 42], [4, 9, 22, 60, 170], .15); manchas(c, W, H, rnd, [255, 244, 212], [6, 14, 40], .22);
  for (let i = 0; i < 2600; i++) { c.globalAlpha = rnd() * .13; c.strokeStyle = rnd() > .5 ? '#6b431c' : '#fff6da'; c.lineWidth = .8; const x = rnd() * W, y = rnd() * H, a = rnd() * TAU, l = 8 + rnd() * 34; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + 4, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  for (let i = 0; i < 160; i++) { c.globalAlpha = rnd() * .3; c.fillStyle = '#6a3d17'; c.beginPath(); c.arc(rnd() * W, rnd() * H, rnd() * 3.2, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  for (const [x0, y0, x1, y1] of [[0, 0, 110, 0], [W, 0, W - 110, 0], [0, 0, 0, 110], [0, H, 0, H - 110]]) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#6e3f1499'); g.addColorStop(.25, '#8a582440'); g.addColorStop(1, '#8a582400'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  return base;
}
function espiral(c, x, y, r, ini, voltas, dir) {
  c.beginPath(); for (let i = 0; i <= 48; i++) { const t = i / 48, a = ini + dir * t * voltas * TAU, q = r * (1 - t) ** .85; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke();
  c.beginPath(); c.arc(x, y, r * .15, 0, TAU); c.fill();
}
function folha(c, x, y, a, l) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .34, l, 0); c.quadraticCurveTo(l * .5, l * .2, 0, 0); c.fill(); c.restore(); }
// voluta de canto, crescendo para +x e +y
function canto(c, x, y, sx, sy, s, cor) {
  c.save(); c.translate(x, y); c.scale(sx * s, sy * s); c.strokeStyle = c.fillStyle = cor; c.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    c.save(); if (k) { c.transform(0, 1, 1, 0, 0, 0); }
    c.lineWidth = 4; c.beginPath(); c.moveTo(6, 6); c.bezierCurveTo(60, -8, 120, 20, 190, 4); c.stroke();
    espiral(c, 60, 36, 24, -1.57, 1.5, 1); espiral(c, 118, 28, 18, -1.57, 1.4, -1); espiral(c, 190, 17, 13, -1.57, 1.35, 1);
    folha(c, 84, 10, .8, 34); folha(c, 140, 12, .6, 30); folha(c, 160, 10, -.3, 26); folha(c, 30, 30, 1.0, 26);
    c.restore();
  }
  c.beginPath(); c.arc(12, 12, 7, 0, TAU); c.fill(); c.restore();
}
function cantos(c, m = 62, s = .86) { for (const [x, y, a, b] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) canto(c, x, y, a, b, s, '#96552b'); }
const guarda = { desenha(c) { // papel de guarda
  c.fillStyle = '#4a1512'; c.fillRect(0, 0, W, H); manchas(c, W, H, sorteio(7), [10, 2, 2], [5, 14, 60, 200], .3);
  c.strokeStyle = c.fillStyle = '#b07a3c'; c.globalAlpha = .55; c.lineWidth = 3;
  for (let j = 0; j < 11; j++) for (let i = 0; i < 8; i++) { const x = 95 + i * 150, y = 106 + j * 150; if ((i + j) % 2) { for (let k = 0; k < 8; k++) folha(c, x, y, k / 8 * TAU, k % 2 ? 24 : 40); } else for (const s of [1, -1]) for (const q of [1, -1]) espiral(c, x + s * 27, y + q * 27, 25, q > 0 ? -1.57 : 1.57, 1.4, s * q); }
  c.globalAlpha = 1; c.lineWidth = 6; c.strokeRect(40, 40, W - 80, H - 80); c.lineWidth = 2; c.strokeRect(54, 54, W - 108, H - 108);
} };
// página provisória, só para julgar a leitura sob o vitral
const teste = { desenha(c) {
  cantos(c); c.textAlign = 'center'; c.fillStyle = '#6e1f14'; c.font = '104px "IM Fell English",Georgia,serif'; c.fillText('Página de teste', W / 2, 340);
  c.fillStyle = '#2c150c'; c.textAlign = 'left'; c.font = '62px "IM Fell English",Georgia,serif';
  const larg = W - 300; let y = 500;
  for (const p of ['Este texto é só um exemplo. Ele está aqui para você ver se a luz do vitral atrapalha a leitura no seu celular.', 'Quando a folha levanta, as cores ficam fortes. Quando ela assenta, a luz se acalma sobre as palavras.', 'Se der para ler tudo isto sem esforço, o vitral funciona.']) {
    let l = ''; for (const q of p.split(' ')) { const t = l ? l + ' ' + q : q; if (c.measureText(t).width > larg) { c.fillText(l, 150, y); y += 84; l = q; } else l = t; } c.fillText(l, 150, y); y += 130; }
} };

// Cada página nova entra aqui como { nome, desenha(c) }; null é uma página em branco.
// pares = página esquerda, ímpares = página direita
export const paginas = [guarda, teste, teste, ...Array(14).fill(null), guarda];

// páginas em branco iguais dividem a mesma textura
export const chave = i => paginas[i] ? i : `branca${i % 4}`;
export function desenhaPagina(i, escala = 1) {
  const t = tela(Math.round(W * escala), Math.round(H * escala)), c = t.getContext('2d'); c.scale(escala, escala);
  c.save(); if (i % 2 === 0) { c.translate(W, 0); c.scale(-1, 1); } if (i % 4 > 1) { c.translate(0, H); c.scale(1, -1); }
  c.drawImage(pergaminho(), 0, 0); c.restore(); if (paginas[i]) paginas[i].desenha(c); else cantos(c); return t;
}
