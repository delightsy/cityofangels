// Vitrais de igreja desenhados em canvas: uma fileira de anjos de pé, para ser projetada como luz.
import { sorteio } from './paginas.js';

const CH = '#08070a'; // chumbo entre os vidros
const tela = (w, h, f) => { const t = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(t.getContext('2d')); return t; };

// cada anjo: céu, asas, robe, manto, cabelo, borda
const ANJOS = [
  { ceu: ['#0f8f96', '#1fb3a8', '#0c6f86', '#4fc4b0', '#2a9fb8'], asa: ['#ffbf78', '#f09a4a', '#ffdcae'], robe: ['#fff0cc', '#e8c78c', '#fff8e6'], manto: ['#c98a5a', '#e0aa74'], cabelo: '#c25a1c', borda: ['#8d7cc4', '#e39a2c', '#5b8fd0', '#c4b2e0'] },
  { ceu: ['#f0c860', '#d99a34', '#f6dc90', '#8fc08a', '#4fa89a'], asa: ['#1440c8', '#0d2a96', '#2a68e8'], robe: ['#ffe7a6', '#f2cd72', '#fff3cc'], manto: ['#f0c050', '#ffdf90'], cabelo: '#e0902a', borda: ['#1a8a5a', '#d8a02c', '#1440c8', '#f0e2b0'] },
  { ceu: ['#1f56d8', '#1638a8', '#3f84f0', '#122c86', '#2fa0d0'], asa: ['#ffc95a', '#f0a030', '#ffe2a0'], robe: ['#d3122a', '#a00a20', '#f0303a'], manto: ['#8c0a1c', '#c01428'], cabelo: '#f0b040', borda: ['#d3122a', '#f0b43c', '#2b58c0', '#efe0b8'] },
  { ceu: ['#1a9a8a', '#0f6f78', '#43c0a0', '#1c84a8', '#7ccfae'], asa: ['#f4f0e6', '#cfd6dc', '#ffffff'], robe: ['#7a3fc0', '#5a2a98', '#9a62dc'], manto: ['#4a1f86', '#6d36b0'], cabelo: '#a8521c', borda: ['#c01a30', '#e0a838', '#7a3fc0', '#d8d0b0'] },
];

function janela(c, L, A, r) { // origem no rosto; L = meia largura
  const um = l => l[r() * l.length | 0], F = L / 9;
  const vidro = (cor, faz, chumbo = F * .34) => { c.beginPath(); faz(c); c.fillStyle = cor; c.fill(); if (chumbo) { c.lineWidth = chumbo; c.strokeStyle = CH; c.lineJoin = 'round'; c.stroke(); } };
  const P = pts => () => { pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * L, y * L)); c.closePath(); };
  const linha = (pts, l = F * .28) => { c.beginPath(); c.moveTo(pts[0] * L, pts[1] * L); c.bezierCurveTo(...pts.slice(2).map(v => v * L)); c.lineWidth = l; c.strokeStyle = CH; c.stroke(); };
  const topo = -.55, apice = -2.35, base = 4.6;
  const arco = k => { c.moveTo(-k * L, base * L); c.lineTo(-k * L, topo * L); c.bezierCurveTo(-k * L, -1.35 * L, -.45 * k * L, (apice + .35) * L, 0, (apice + (1 - k)) * L); c.bezierCurveTo(.45 * k * L, (apice + .35) * L, k * L, -1.35 * L, k * L, topo * L); c.lineTo(k * L, base * L); c.closePath(); };
  // borda de joias
  c.save(); c.beginPath(); arco(1); c.clip(); c.fillStyle = CH; c.fillRect(-L, apice * L, 2 * L, 8 * L);
  for (let y = apice, i = 0; y < base; y += .2, i++) for (const s of [-1, 1]) vidro(A.borda[i % 4], P([[s * 1, y], [0, y], [0, y + .2], [s * 1, y + .2]]));
  c.beginPath(); arco(.84); c.clip(); c.fillStyle = CH; c.fillRect(-L, apice * L, 2 * L, 8 * L);
  // céu em faixas irregulares
  for (let y = -.7; y < 3.2; y += .31) for (let x = -1; x < 1; x += .4) { const j = () => (r() - .5) * .07; vidro(um(A.ceu), P([[x + j(), y + j()], [x + .4, y + j()], [x + .4, y + .31], [x + j(), y + .31]])); }
  // alto do arco: raios de luz saindo do medalhão da cruz
  const my = -1.32, n = 22; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; for (const [q, w] of [[.3, .72], [.72, 1.6]]) vidro(i % 2 ? um(['#ffe6a8', '#ffd277', '#fff4d6']) : um(A.ceu), P([[Math.cos(a) * q, my + Math.sin(a) * q], [Math.cos(a) * w, my + Math.sin(a) * w], [Math.cos(b) * w, my + Math.sin(b) * w], [Math.cos(b) * q, my + Math.sin(b) * q]].map(([x, y]) => [x, Math.min(y, -.62)]))); }
  vidro('#e8a52c', () => c.arc(0, my * L, .4 * L, 0, 7)); vidro('#fff3d2', () => c.arc(0, my * L, .33 * L, 0, 7));
  for (let k = 0; k < 4; k++) { c.save(); c.translate(0, my * L); c.rotate(k * Math.PI / 2); vidro('#d8101f', P([[-.045, 0], [-.115, -.28], [.115, -.28], [.045, 0]]), F * .16); c.restore(); }
  c.save(); c.translate(0, .12 * L); c.scale(.76, .9); // a figura deixa o céu aparecer dos lados
  // asas longas, dobradas até quase os pés
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    vidro(A.asa[1], () => { c.moveTo(.2 * L, .42 * L); c.bezierCurveTo(.3 * L, -.3 * L, .62 * L, -.45 * L, .78 * L, .05 * L); c.bezierCurveTo(.9 * L, .8 * L, .82 * L, 1.7 * L, .6 * L, 2.75 * L); c.bezierCurveTo(.45 * L, 2.1 * L, .35 * L, 1.3 * L, .2 * L, .42 * L); }, F * .5); c.save(); c.clip();
    for (let i = 0; i < 6; i++) { const x = .26 + i * .1; vidro(A.asa[i % 3], P([[x, 1.05 - i * .03], [x + .1, 1.02 - i * .03], [x + .09, 2.1], [.6, 2.9], [x, 2.0]])); }
    for (let j = 5; j >= 0; j--) for (let i = 0; i < 6; i++) { const x = .22 + i * .12 + (j % 2) * .06, y = -.28 + j * .24; vidro(um(A.asa), () => { c.moveTo((x - .065) * L, (y - .1) * L); c.lineTo((x - .065) * L, (y + .17) * L); c.quadraticCurveTo(x * L, (y + .36) * L, (x + .065) * L, (y + .17) * L); c.lineTo((x + .065) * L, (y - .1) * L); c.closePath(); }); }
    c.restore(); c.restore();
  }
  // robe com pregas
  const robe = () => { c.moveTo(-.2 * L, .3 * L); c.bezierCurveTo(-.5 * L, .5 * L, -.36 * L, 1.3 * L, -.58 * L, 3 * L); c.quadraticCurveTo(0, 3.25 * L, .58 * L, 3 * L); c.bezierCurveTo(.36 * L, 1.3 * L, .5 * L, .5 * L, .2 * L, .3 * L); c.closePath(); };
  vidro(A.robe[0], robe, F * .55); c.save(); c.beginPath(); robe(); c.clip();
  for (let i = -3; i < 4; i++) { const x = i * .075, X = i * .175; vidro(A.robe[(i + 9) % 3], P([[x, .9], [x + .075, .9], [X + .175, 3.3], [X, 3.3]])); }
  for (const y of [1.7, 2.35]) linha([-.6, y, -.2, y + .14, .2, y - .1, .6, y + .05]); c.restore();
  // mangas e mãos postas
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); vidro(A.manto[s > 0 ? 0 : 1], P([[.18, .32], [.4, .5], [.47, .95], [.36, 1.42], [.2, 1.2], [.03, .92], [.05, .78], [.2, .74]]), F * .45); linha([.36, .5, .36, .8, .34, 1, .3, 1.3]); linha([.28, .45, .28, .6, .26, .7, .2, .76]); c.restore(); }
  vidro('#f6cfa2', P([[-.07, .95], [-.06, .68], [0, .5], [.06, .68], [.07, .95]]), F * .25);
  // auréola, cabelo e rosto
  vidro('#ffb726', () => c.arc(0, 0, .37 * L, 0, 7), F * .5); vidro('#ffe48c', () => c.arc(0, 0, .29 * L, 0, 7), F * .25);
  vidro(A.cabelo, () => { c.moveTo(-.2 * L, .32 * L); c.bezierCurveTo(-.27 * L, 0, -.2 * L, -.25 * L, 0, -.25 * L); c.bezierCurveTo(.2 * L, -.25 * L, .27 * L, 0, .2 * L, .32 * L); c.closePath(); }, F * .3);
  vidro('#f8d3a8', () => c.ellipse(0, .01 * L, .115 * L, .165 * L, 0, 0, 7), F * .16); vidro('#f2c596', P([[-.05, .16], [.05, .16], [.07, .34], [-.07, .34]]), 0);
  c.fillStyle = '#5a2a14'; for (const s of [-1, 1]) c.fillRect((s * .05 - .03) * L, -.01 * L, .06 * L, .014 * L); c.fillRect(-.025 * L, .09 * L, .05 * L, .012 * L);
  c.restore();
  // base: nuvens e quadrifólios
  for (let i = 0; i < 7; i++) vidro(um(['#f2e8d0', '#cdbfa6', '#e2d3b2']), () => c.arc((i - 3) * .27 * L, (3.16 + (i % 2) * .09) * L, .2 * L, 0, 7));
  for (let y = 3.5; y < base; y += .62) { for (let x = -.84; x < .8; x += .28) for (const k of [0, .31]) vidro(um([...A.borda, ...A.ceu]), P([[x, y + k - .1], [x + .28, y + k - .1], [x + .28, y + k + .21], [x, y + k + .21]]));
    for (let k = 0; k < 4; k++) vidro('#f0a62c', () => c.arc(Math.cos(k * 1.5708) * .17 * L, (y + .2 + Math.sin(k * 1.5708) * .17) * L, .17 * L, 0, 7)); vidro(A.robe[0], () => c.arc(0, (y + .2) * L, .17 * L, 0, 7)); }
  // barras de ferro
  c.fillStyle = CH; for (const y of [-.62, 1.55, 3.36]) c.fillRect(-L, (y - .025) * L, 2 * L, .05 * L);
  c.restore();
}

export function vitral(N = 1536) {
  const e = N / 1024, t = tela(N, N, c => {
    c.fillStyle = CH; c.fillRect(0, 0, N, N); c.translate(N / 2, N / 2); c.scale(e, e); c.transform(1, -.2, .1, 1, 0, 0);
    const passo = 214; for (let i = -3; i < 3; i++) { c.save(); c.translate((i + .5) * passo, -92); janela(c, 94, ANJOS[[3, 0, 1, 2, 0, 1][i + 3]], sorteio(31 + i)); c.restore(); }
  });
  // desfoque da distância: o bastante para virar luz, não a ponto de perder o anjo
  return tela(N, N, c => { const n = 24; for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt(i / n) * 3.2 * e; c.globalAlpha = 1 / (i + 1); c.drawImage(t, Math.cos(a) * d, Math.sin(a) * d); } });
}
