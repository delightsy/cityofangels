// Gravuras desenhadas em canvas: cada criatura paira sobre a mesma cidade.
export function sorteio(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t;
const TINTA = '#1c0d08';

function pena(c, x, y, ang, len, larg, cor, traco) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(len * .2, -larg, len * .8, -larg * .9, len, 0);
  c.bezierCurveTo(len * .85, larg * .75, len * .25, larg * .7, 0, 0);
  const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, cor[1]); g.addColorStop(1, cor[0]);
  c.fillStyle = g; c.fill(); c.lineWidth = traco; c.strokeStyle = TINTA; c.stroke();
  c.globalAlpha = .55; c.lineWidth = traco * .6; c.beginPath(); c.moveTo(len * .05, 0); c.lineTo(len * .93, 0);
  for (let i = 2; i < 8; i++) { const a = len * i / 9; c.moveTo(a, 0); c.lineTo(a + len * .09, -larg * .5); c.moveTo(a, 0); c.lineTo(a + len * .09, larg * .42); }
  c.stroke(); c.restore();
}
// asa que se abre para +x; olhos: quantos olhos nas penas
function asa(c, x, y, s, rot, lado, cor, olhos = 0) {
  c.save(); c.translate(x, y); c.scale(lado, 1); c.rotate(rot);
  const t = s * .007;
  const braco = k => { const a = (1 - k) ** 2, b = 2 * k * (1 - k), d = k * k; return [s * (b * .3 + d * .6), s * (-b * .42 - d * .26)]; };
  for (const [n, comp, larg] of [[13, .62, .052], [11, .42, .05], [9, .24, .045]])
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), [px, py] = braco(k);
      pena(c, px, py, mix(1.75, -.28, k ** 1.15), s * comp * mix(.55, 1, Math.sin(k * 1.9) * .95 + .05), s * larg, cor, t);
    }
  c.beginPath(); c.moveTo(0, s * .03);
  for (let i = 1; i <= 12; i++) c.lineTo(...braco(i / 12));
  c.lineWidth = s * .05; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = TINTA; c.stroke();
  c.lineWidth = s * .034; c.strokeStyle = cor[0]; c.stroke();
  for (let i = 0; i < olhos; i++) {
    const k = .12 + .84 * i / (olhos - 1), [px, py] = braco(k), a = mix(1.75, -.28, k ** 1.15), d = s * (i % 2 ? .38 : .2) * mix(.6, 1, k);
    olho(c, px + Math.cos(a) * d, py + Math.sin(a) * d, s * .05, a, cor[2]);
  }
  c.restore();
}
function olho(c, x, y, r, rot = 0, iris = '#c98a2c') {
  c.save(); c.translate(x, y); c.rotate(rot);
  const am = () => { c.beginPath(); c.moveTo(-r * 1.5, 0); c.quadraticCurveTo(0, -r * 1.75, r * 1.5, 0); c.quadraticCurveTo(0, r * 1.75, -r * 1.5, 0); };
  am(); c.fillStyle = '#f6ecd0'; c.fill(); c.save(); c.clip();
  const g = c.createRadialGradient(0, 0, r * .1, 0, 0, r * .8); g.addColorStop(0, '#fff0b0'); g.addColorStop(.45, iris); g.addColorStop(1, TINTA);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .8, 0, TAU); c.fill();
  c.fillStyle = '#080304'; c.beginPath(); c.arc(0, 0, r * .36, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * .22, -r * .24, r * .12, 0, TAU); c.fill(); c.restore();
  am(); c.lineWidth = r * .16; c.strokeStyle = TINTA; c.stroke(); c.restore();
}
function raios(c, x, y, r0, r1, n, cor, larg = .5) {
  c.fillStyle = cor; c.beginPath();
  for (let i = 0; i < n; i++) { const a = i / n * TAU, R = i % 2 ? r1 * .72 : r1, w = Math.PI / n * larg;
    c.moveTo(x + Math.cos(a - w) * r0, y + Math.sin(a - w) * r0); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a + w) * r0, y + Math.sin(a + w) * r0); }
  c.fill();
}
function halo(c, x, y, r, cor, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, cor + '00');
  c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function chama(c, x, y, w, h, cor) {
  c.fillStyle = cor; c.beginPath(); c.moveTo(x, y - h);
  c.bezierCurveTo(x + w * .2, y - h * .6, x + w, y - h * .4, x + w * .7, y); c.quadraticCurveTo(x, y + h * .35, x - w * .7, y);
  c.bezierCurveTo(x - w * .9, y - h * .35, x - w * .15, y - h * .5, x, y - h); c.fill();
}
function aro(c, x, y, rx, ry, rot, e, cor, parte) { // parte 0 = fundo, 1 = frente
  c.save(); c.translate(x, y); c.rotate(rot);
  const [a, b] = parte ? [0, Math.PI] : [Math.PI, TAU];
  for (const [l, k] of [[e, TINTA], [e * .84, cor[1]], [e * .5, cor[0]]]) { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, a - .01, b + .01); c.lineWidth = l; c.strokeStyle = k; c.stroke(); }
  for (let i = 0; i < 9; i++) { const t = a + (i + .5) / 9 * Math.PI; olho(c, Math.cos(t) * rx, Math.sin(t) * ry, e * .3, Math.atan2(Math.cos(t) * ry, -Math.sin(t) * rx), cor[2]); }
  c.restore();
}
function cidade(c, w, h, base, cor, luz, rnd) {
  for (const [alt, op, esc] of [[.17, .5, 1.25], [.115, 1, 1]]) {
    c.globalAlpha = op; c.fillStyle = cor; let x = -5; const janelas = [];
    while (x < w) {
      const meio = Math.exp(-(((x / w - .5) / .24) ** 2)), bw = w * (.022 + rnd() * .035) * esc, bh = h * alt * (.28 + rnd() * .35 + meio * .65);
      c.fillRect(x, base - bh, bw + 1, bh + h * .2);
      if (rnd() > .7) c.fillRect(x + bw * .45, base - bh - h * .022, bw * .1, h * .03);
      if (op === 1) for (let j = base - bh + 6; j < base - 4; j += h * .011) for (let i = x + 3; i < x + bw - 3; i += w * .009) if (rnd() > .72) janelas.push([i, j]);
      x += bw;
    }
    c.fillStyle = luz; c.globalAlpha = .8; for (const [i, j] of janelas) c.fillRect(i, j, w * .0038, h * .0038);
  }
  c.globalAlpha = 1; c.strokeStyle = c.fillStyle = cor; c.fillRect(0, base - 2, w, h);
}
function palmeira(c, x, y, s, cor) {
  c.strokeStyle = cor; c.lineCap = 'round'; c.lineWidth = s * .035; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * .05, y - s * .5, x - s * .02, y - s); c.stroke();
  c.lineWidth = s * .03; for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI, px = x - s * .02; c.beginPath(); c.moveTo(px, y - s);
    c.quadraticCurveTo(px + Math.cos(a) * s * .2, y - s + Math.sin(a) * s * .2 - s * .07, px + Math.cos(a) * s * .32, y - s + Math.sin(a) * s * .1 + s * .1); c.stroke(); }
}
const PALIDA = ['#f7e7c4', '#c98f55', '#b8742a'];

const figuras = {
  serafim(c, x, y, s, k) {
    halo(c, x, y, s * 1.1, '#ffd27a', .9); raios(c, x, y, s * .1, s * .98, 40, '#ffe3a04d');
    const a = ['#ffe9bd', '#d4602c', '#c23a17'];
    for (const l of [1, -1]) { asa(c, x + l * s * .03, y + s * .1, s * .72, 1.0, l, a); asa(c, x + l * s * .03, y, s * .86, .15, l, a); asa(c, x + l * s * .02, y - s * .06, s * .72, -.72, l, a); }
    chama(c, x, y + s * .16, s * .2, s * .5, '#3a0d08'); chama(c, x, y + s * .15, s * .175, s * .45, '#e2631f'); chama(c, x, y + s * .14, s * .12, s * .32, '#ffd778');
    olho(c, x, y + .02 * s, s * .075, 0, '#c23a17');
  },
  querubim(c, x, y, s) {
    halo(c, x, y, s, '#f1e3a4', .75); raios(c, x, y, s * .1, s * .9, 24, '#fff3c038');
    const a = ['#f0ead0', '#4f8f86', '#1f7f78'];
    for (const l of [1, -1]) { asa(c, x + l * s * .03, y + s * .12, s * .8, .72, l, a, 7); asa(c, x + l * s * .03, y - s * .04, s * .92, -.3, l, a, 8); }
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.strokeStyle = TINTA; c.lineWidth = s * .012;
    c.fillStyle = '#f6e6b4'; c.beginPath(); c.moveTo(-s * .035, -s * .16); c.lineTo(-s * .028, s * .52); c.lineTo(0, s * .62); c.lineTo(s * .028, s * .52); c.lineTo(s * .035, -s * .16); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, -s * .1); c.lineTo(0, s * .5); c.stroke();
    c.fillStyle = '#d2a040'; for (const r of [[-.15, -.2, .3, .045], [-.022, -.37, .044, .17]]) { c.beginPath(); c.rect(...r.map(v => v * s)); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, -s * .4, s * .042, 0, TAU); c.fill(); c.stroke(); c.restore();
    olho(c, x, y - s * .175, s * .07, 0, '#1f7f78');
  },
  ophanim(c, x, y, s) {
    halo(c, x, y, s, '#ffd98a', .9); raios(c, x, y, s * .1, s * .95, 60, '#ffe7a830');
    const a = ['#f5d68c', '#a8742a', '#3b57b0'], e = s * .115;
    const r = [[.74, .26, .5], [.74, .26, -.5], [.62, .5, 1.57]];
    for (const p of [0, 1]) { for (const [rx, ry, t] of r) aro(c, x, y, rx * s, ry * s, t, e, a, p); if (!p) { halo(c, x, y, s * .36, '#fff3c8'); raios(c, x, y, s * .05, s * .3, 16, '#fff2c8', .8); olho(c, x, y, s * .12, 0, '#3b57b0'); } }
  },
  vigilante(c, x, y, s) {
    halo(c, x, y, s * 1.1, '#ffe9b0'); raios(c, x, y, s * .4, s * 1.02, 48, TINTA, .62); raios(c, x, y, s * .4, s * .98, 48, '#f6cf74', .46);
    for (const [r, k] of [[.55, TINTA], [.535, '#d69432'], [.49, TINTA], [.48, '#f4dca0']]) { c.fillStyle = k; c.beginPath(); c.arc(x, y, r * s, 0, TAU); c.fill(); }
    olho(c, x, y, s * .31, 0, '#b3541a');
    c.strokeStyle = TINTA; c.lineWidth = s * .004; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * s * .13, y + Math.sin(a) * s * .13); c.lineTo(x + Math.cos(a) * s * .225, y + Math.sin(a) * s * .225); c.stroke(); }
    c.fillStyle = TINTA; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * s * .512, y + Math.sin(a) * s * .512, s * .01, 0, TAU); c.fill(); }
  },
  estrela(c, x, y, s) {
    const g = c.createLinearGradient(x, y, x + s * .5, y - s * 1.3); g.addColorStop(0, '#ffe6c8cc'); g.addColorStop(1, '#ffe6c800');
    c.fillStyle = g; c.beginPath(); c.moveTo(x - s * .13, y); c.lineTo(x + s * .35, y - s * 1.4); c.lineTo(x + s * .7, y - s * 1.3); c.lineTo(x + s * .12, y + s * .06); c.fill();
    halo(c, x, y, s * .9, '#ffd9bd'); const a = ['#7b6a92', '#1d1230', '#000'];
    c.save(); c.translate(x, y); c.rotate(.2); for (const l of [1, -1]) asa(c, l * s * .05, -s * .02, s * .95, -.42, l, a); c.restore();
    raios(c, x, y, s * .05, s * .5, 16, TINTA, 1.1); raios(c, x, y, s * .05, s * .47, 16, '#fff1d2', .95); raios(c, x, y, s * .04, s * .3, 8, '#eaa873', .8);
    olho(c, x, y, s * .075, 0, '#7a2f63');
    for (const [i, j, t] of [[-.55, .32, .6], [.5, .42, 2.2], [-.28, .62, 1.2], [.68, -.05, 1.8], [.2, .72, .2]]) pena(c, x + i * s, y + j * s, t, s * .2, s * .025, a, s * .005);
  },
  leviata(c, x, y, s, k, w, h) {
    halo(c, x, y - s * .25, s * .8, '#eef0c0', .8); c.fillStyle = '#f3efcd'; c.beginPath(); c.arc(x + s * .1, y - s * .42, s * .2, 0, TAU); c.fill();
    const mar = y + s * .42, corpo = (pts, r0, r1) => {
      for (const [d, cor] of [[s * .014, TINTA], [0, '#2b7f83'], [-.38, '#68ab92']]) { c.fillStyle = cor;
        for (let i = 0; i <= 260; i++) { const t = i / 260, [px, py] = pts(t), r = mix(r0, r1, t); c.beginPath(); d < -.01 && d > -1 ? c.arc(px - r * .22, py - r * .28, r * .55, 0, TAU) : c.arc(px, py, r + d, 0, TAU); c.fill(); } }
      c.strokeStyle = '#0d2b35aa'; c.lineWidth = s * .005;
      for (let i = 4; i < 62; i++) { const t = i / 62, [px, py] = pts(t), [qx, qy] = pts(t + .01), an = Math.atan2(qy - py, qx - px), r = mix(r0, r1, t);
        for (let j = -2; j <= 2; j++) { const o = (j + (i % 2) * .5) / 2.6 * r; if (Math.abs(o) > r * .92) continue; c.beginPath(); c.arc(px - Math.sin(an) * o, py + Math.cos(an) * o, r * .24, an - 1.5, an + 1.5); c.stroke(); } }
    };
    corpo(t => [x + s * (.38 + .4 * t), mar + s * .1 - Math.sin(t * Math.PI) * s * .34], s * .07, s * .04);
    corpo(t => [x + s * (-.12 + .5 * t), mar + s * .1 - Math.sin(t * Math.PI) * s * .52], s * .1, s * .08);
    const pesc = t => { const a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, d = 3 * t * t * (1 - t), e = t ** 3; return [x + s * (-.2 * a - .1 * b - .72 * d - .42 * e), mar + s * .1 + s * (-.35 * b - .75 * d - .98 * e)]; };
    corpo(pesc, s * .12, s * .075);
    c.save(); c.translate(x - s * .42, mar - s * .88); c.rotate(-.1); c.lineJoin = 'round'; c.lineWidth = s * .014; c.strokeStyle = TINTA; c.fillStyle = '#2b7f83';
    c.fillStyle = '#d8d3a0'; for (const [i, j] of [[.1, -.3], [.0, -.25]]) { c.beginPath(); c.moveTo(i * s * .3 - s * .02, -s * .04); c.quadraticCurveTo(s * .16, j * s * .6, s * (.24 + i * .3), j * s); c.quadraticCurveTo(s * .2, -s * .08, s * .07, -s * .02); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#2b7f83'; c.beginPath(); c.moveTo(s * .1, s * .02); c.quadraticCurveTo(s * .04, -s * .13, -s * .1, -s * .085); c.quadraticCurveTo(-s * .24, -s * .07, -s * .35, -s * .0); c.lineTo(-s * .33, s * .035); c.lineTo(-s * .12, s * .025); c.lineTo(-s * .29, s * .11); c.quadraticCurveTo(-s * .08, s * .17, s * .08, s * .1); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f5ecd0'; for (let i = 0; i < 6; i++) { const q = -s * (.31 - i * .034); c.beginPath(); c.moveTo(q, s * .032); c.lineTo(q + s * .012, s * .066); c.lineTo(q + s * .025, s * .03); c.fill(); }
    olho(c, -s * .07, -s * .025, s * .03, .2, '#d98d1e'); c.restore();
    for (let j = 0; j < 7; j++) { c.fillStyle = ['#1c6070', '#164f60', '#124353', '#0e3747', '#0b2d3b', '#08232f', '#061a25'][j]; const by = mar + s * .03 + j * s * .075; c.beginPath(); c.moveTo(0, h); c.lineTo(0, by);
      for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * w, by + Math.sin(i * .9 + j * 2.1) * s * .014 + Math.sin(i * .37 + j) * s * .012); c.lineTo(w, h); c.fill(); c.strokeStyle = '#d9e8c450'; c.lineWidth = s * .006; c.stroke(); }
  },
};

export function gravura(c, cr, x, y, w, h) {
  const rnd = sorteio(cr.id.length * 977 + cr.id.charCodeAt(1)), [a, b, d] = cr.cores;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(.6, b); g.addColorStop(.92, d);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff4d2'; for (let i = 0; i < 130; i++) { c.globalAlpha = rnd() * .7; const r = w * .0025 * (.4 + rnd()); c.beginPath(); c.arc(rnd() * w, rnd() * h * .6, r, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  const s = Math.min(w, h * .8) * .56, mar = cr.id === 'leviata', cy = h * (mar ? .5 : cr.id === 'estrela' ? .5 : .43);
  for (let i = 0; i < 26; i++) { const px = rnd() * w, py = h * (.5 + rnd() * .35), r = w * (.06 + rnd() * .13); c.save(); c.translate(px, py); c.scale(1.9, .5); halo(c, 0, 0, r, i % 3 ? b : d, .35); c.restore(); }
  if (mar) cidade(c, w, h, cy + s * .44, '#0b2c3a', d, rnd);
  figuras[cr.id](c, w / 2, cy, s, 1, w, h);
  if (!mar) { halo(c, w / 2, h * .9, w * .6, d, .45); cidade(c, w, h, h * .965, a, d, rnd); for (const [i, t] of [[.07, .17], [.14, .12], [.9, .18], [.83, .11]]) palmeira(c, i * w, h, h * t, a); }
  // grão e vinheta de impressão antiga
  c.globalAlpha = .1; for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? '#fff' : '#000'; c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); } c.globalAlpha = 1;
  const v = c.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, h * .75); v.addColorStop(0, '#0000'); v.addColorStop(1, '#0a0304aa'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  c.restore();
}
export function emblema(c, x, y, s) {
  raios(c, x, y, s * .25, s * .62, 36, '#7a2c1c'); for (const l of [1, -1]) { asa(c, x + l * s * .16, y + s * .05, s * .95, .1, l, ['#f1dcae', '#b98a50', '#7a2c1c']); }
  for (const [r, k] of [[.3, TINTA], [.288, '#c99a4a'], [.245, TINTA], [.237, '#ecd7a6']]) { c.fillStyle = k; c.beginPath(); c.arc(x, y, r * s, 0, TAU); c.fill(); }
  olho(c, x, y, s * .15, 0, '#8e2a1c');
}
