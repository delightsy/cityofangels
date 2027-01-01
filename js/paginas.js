// Desenha cada página do livro em canvas.
import { criaturas } from './bestiario.js';
import { gravura, emblema, sorteio } from './gravuras.js';

const W = 1240, H = 1712, TINTA = '#35190f', RUBRO = '#7d2717', TAU = Math.PI * 2;
const TITULO = '"Uncial Antiqua",Georgia,serif', CORPO = '"IM Fell English",Georgia,serif';

const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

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
export function canto(c, x, y, sx, sy, s, cor) {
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
function divisor(c, y, l = 190) {
  c.strokeStyle = c.fillStyle = '#96552b'; c.lineWidth = 3.5; c.lineCap = 'round';
  for (const s of [1, -1]) { c.beginPath(); c.moveTo(W / 2 + s * 24, y); c.bezierCurveTo(W / 2 + s * 70, y - 24, W / 2 + s * 120, y + 22, W / 2 + s * l, y); c.stroke(); espiral(c, W / 2 + s * l, y + 11, 11, -1.57, 1.3, s); folha(c, W / 2 + s * 66, y - 7, s > 0 ? -.5 : Math.PI + .5, 28); }
  c.save(); c.translate(W / 2, y); c.rotate(Math.PI / 4); c.fillRect(-9, -9, 18, 18); c.restore();
}
function linha(c, s, x, y, tam, cor = TINTA, fam = CORPO, al = 'center', est = '') { c.font = `${est} ${tam}px ${fam}`; c.fillStyle = cor; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); }
function cabe(c, s, max, tam, fam) { do c.font = `${tam}px ${fam}`; while (c.measureText(s).width > max && (tam -= 2)); return tam; }
function paragrafo(c, s, x, y, larg, tam, lh, cap) {
  let rec = 0, ate = 0;
  if (cap) { linha(c, s[0], x - 4, y + lh * 2 - 2, tam * 4.1, RUBRO, TITULO, 'left'); rec = c.measureText(s[0]).width + 6; ate = 3; s = s.slice(1); }
  c.font = `${tam}px ${CORPO}`; c.fillStyle = TINTA; c.textAlign = 'left';
  let l = '', n = 0; const poe = () => { c.fillText(l, x + (n < ate ? rec : 0), y + n * lh); n++; };
  for (const p of s.split(' ')) { const t = l ? l + ' ' + p : p; if (c.measureText(t).width > larg - (n < ate ? rec : 0) && l) { poe(); l = p; } else l = t; }
  poe(); return y + n * lh;
}
function placa(c, x, y, w, h, s, tam) { // tira de pergaminho com legenda
  c.save(); c.shadowColor = '#3a1c0a88'; c.shadowBlur = 10; c.shadowOffsetY = 5; c.fillStyle = '#e3c88f'; c.beginPath(); const r = 9;
  c.moveTo(x, y + 4); c.lineTo(x + r, y); c.lineTo(x + w - r, y + 3); c.lineTo(x + w, y + 7); c.lineTo(x + w - 5, y + h * .5); c.lineTo(x + w, y + h - 3); c.lineTo(x + w - r, y + h); c.lineTo(x + r, y + h - 3); c.lineTo(x, y + h); c.lineTo(x + 5, y + h * .5); c.closePath(); c.fill();
  c.shadowColor = '#0000'; c.strokeStyle = '#93602f'; c.lineWidth = 2.5; c.stroke(); c.restore();
  linha(c, s, x + w / 2, y + h * .5 + tam * .33, tam);
}
function moldura(c, cr, x, y, w, h, b) {
  c.save(); c.shadowColor = '#2a120699'; c.shadowBlur = b * 1.5; c.shadowOffsetX = b * .3; c.shadowOffsetY = b * .5; c.fillStyle = '#f1e2bd'; c.fillRect(x - b, y - b, w + b * 2, h + b * 2); c.restore();
  gravura(c, cr, x, y, w, h); c.strokeStyle = '#4a2512'; c.lineWidth = 2.5; c.strokeRect(x, y, w, h); c.globalAlpha = .6; c.strokeRect(x - b + 4, y - b + 4, w + b * 2 - 8, h + b * 2 - 8); c.globalAlpha = 1;
}

const guarda = { id: 'guarda', nome: '', desenha(c) { // papel de guarda
  c.fillStyle = '#4a1512'; c.fillRect(0, 0, W, H); manchas(c, W, H, sorteio(7), [10, 2, 2], [5, 14, 60, 200], .3);
  c.strokeStyle = c.fillStyle = '#b07a3c'; c.globalAlpha = .55; c.lineWidth = 3;
  for (let j = 0; j < 11; j++) for (let i = 0; i < 8; i++) { const x = 95 + i * 150, y = 106 + j * 150; if ((i + j) % 2) { for (let k = 0; k < 8; k++) folha(c, x, y, k / 8 * TAU, k % 2 ? 24 : 40); } else for (const s of [1, -1]) for (const q of [1, -1]) espiral(c, x + s * 27, y + q * 27, 25, q > 0 ? -1.57 : 1.57, 1.4, s * q); }
  c.globalAlpha = 1; c.lineWidth = 6; c.strokeRect(40, 40, W - 80, H - 80); c.lineWidth = 2; c.strokeRect(54, 54, W - 108, H - 108);
} };
const rosto = { id: 'rosto', nome: 'City of Angels. Bestiário.', desenha(c) {
  cantos(c, 62, 1.15); linha(c, 'City of Angels', W / 2, 440, cabe(c, 'City of Angels', 860, 132, TITULO), RUBRO, TITULO);
  divisor(c, 530, 250); emblema(c, W / 2, 890, 345); linha(c, 'Bestiário', W / 2, 1320, 88, TINTA, TITULO);
  linha(c, 'das criaturas vistas sobre a cidade', W / 2, 1400, 48, TINTA, CORPO, 'center', 'italic');
} };
const epigrafe = { id: 'epigrafe', nome: 'Epígrafe', fala: 'As suas cambotas cheias de olhos ao redor. Ezequiel 1:18', desenha(c) {
  cantos(c); divisor(c, 640); ['E os seus aros eram tão altos,', 'que metiam medo; e estes quatro', 'tinham as suas cambotas', 'cheias de olhos ao redor.'].forEach((s, i) => linha(c, s, W / 2, 770 + i * 70, 54, TINTA, CORPO, 'center', 'italic'));
  linha(c, 'Ezequiel 1:18', W / 2, 1080, 42, RUBRO); divisor(c, 1160);
} };
const indice = { id: 'indice', nome: 'Índice', fala: criaturas.map(c => c.nome).join(', '), zonas: [], desenha(c) {
  cantos(c); linha(c, 'Índice', W / 2, 215, 92, RUBRO, TITULO); this.zonas = [];
  criaturas.forEach((cr, i) => { const w = 350, h = 292, x = W / 2 + (i % 2 ? 62 : -62 - w), y = 312 + (i / 2 | 0) * 448;
    moldura(c, cr, x, y, w, h, 14); placa(c, x - 30, y + h + 18, w + 60, 66, cr.nome, 42);
    this.zonas.push({ x0: (x - 30) / W, x1: (x + w + 30) / W, y0: (y - 14) / H, y1: (y + h + 90) / H, abertura: 2 + i }); });
} };
const fim = { id: 'fim', nome: 'Fim', fala: 'Este volume ainda está sendo escrito.', desenha(c) { cantos(c); divisor(c, 770); linha(c, 'Este volume ainda', W / 2, 880, 54, TINTA, CORPO, 'center', 'italic'); linha(c, 'está sendo escrito.', W / 2, 945, 54, TINTA, CORPO, 'center', 'italic'); divisor(c, 1030); } };
const prancha = cr => ({ id: cr.id + '-p', nome: cr.nome, desenha(c) { cantos(c); moldura(c, cr, 150, 178, W - 300, 1210, 24); placa(c, 300, 1436, W - 600, 104, cr.nome, cabe(c, cr.nome, W - 700, 62, CORPO)); } });
const texto = cr => ({ id: cr.id + '-t', nome: '', fala: [cr.sub, ...cr.texto, ...cr.dados.map(d => d.join(': '))].join('. '), desenha(c, n) {
  cantos(c); linha(c, cr.nome, W / 2, 285, cabe(c, cr.nome, 860, 104, TITULO), RUBRO, TITULO); linha(c, cr.sub, W / 2, 360, 52, TINTA, CORPO, 'center', 'italic'); divisor(c, 430);
  let y = paragrafo(c, cr.texto[0], 170, 560, W - 340, 49, 66, true); y = paragrafo(c, cr.texto[1], 170, y + 34, W - 340, 49, 66);
  y = Math.max(y + 60, 1180); c.strokeStyle = '#96552b'; c.lineWidth = 2;
  for (const [a, b] of cr.dados) { linha(c, a, 170, y, 44, RUBRO, TITULO, 'left'); linha(c, b, 430, y, 46, TINTA, CORPO, 'left', 'italic'); c.beginPath(); c.moveTo(170, y + 26); c.lineTo(W - 170, y + 26); c.stroke(); y += 88; }
  linha(c, String(n), W / 2, H - 110, 40, TINTA);
} });

// pares = página esquerda, ímpares = página direita
export const paginas = [guarda, rosto, epigrafe, indice, ...criaturas.flatMap(c => [prancha(c), texto(c)]), fim, guarda];

export function desenhaPagina(i, escala = 1) {
  const t = tela(Math.round(W * escala), Math.round(H * escala)), c = t.getContext('2d'); c.scale(escala, escala);
  c.save(); const esq = i % 2 === 0; if (esq) { c.translate(W, 0); c.scale(-1, 1); } if (i % 4 > 1) { c.translate(0, H); c.scale(1, -1); }
  c.drawImage(pergaminho(), 0, 0); c.restore(); paginas[i].desenha(c, i - 1); return t;
}
