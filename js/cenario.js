// Mesa, capa de couro, cantoneiras de latão, luz da janela e poeira.
import * as T from '../vendor/three.module.min.js';
import { sorteio } from './gravuras.js';
import { manchas } from './paginas.js';
import { LARG, ALT } from './livro.js';

const tela = (w, h, f) => { const t = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(t.getContext('2d'), w, h); return t; };
const tex = (t, cor = true) => { const x = new T.CanvasTexture(t); if (cor) x.colorSpace = T.SRGBColorSpace; x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 8; return x; };

export const relevoPapel = () => tex(tela(512, 512, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); manchas(c, w, h, sorteio(3), [255, 255, 255], [7, 30, 120, 300], .2); manchas(c, w, h, sorteio(4), [0, 0, 0], [9, 50, 200], .2); }), false);
export const bordaFolhas = () => tex(tela(64, 512, (c, w, h) => { const r = sorteio(9); for (let y = 0; y < h; y++) { const v = r(); c.fillStyle = `hsl(${32 + r() * 6} ${34 + r() * 10}% ${v > .72 ? 26 + r() * 14 : 52 + r() * 20}%)`; c.fillRect(0, y, w, 1); } }));

function madeira() {
  return tela(1536, 1536, (c, w, h) => {
    const r = sorteio(21), n = 5, a = h / n;
    for (let i = 0; i < n; i++) {
      c.save(); c.beginPath(); c.rect(0, i * a, w, a); c.clip(); c.fillStyle = `hsl(${356 + r() * 12} ${46 + r() * 10}% ${13 + r() * 5}%)`; c.fillRect(0, i * a, w, a);
      const nx = r() * w, ny = (i + .3 + r() * .4) * a;
      for (let k = 0; k < 230; k++) { const y = i * a + r() * a, f = 8 + r() * 14; c.globalAlpha = .05 + r() * .22; c.strokeStyle = r() > .45 ? '#120304' : '#8a3a2c'; c.lineWidth = .6 + r() * 2.6; c.beginPath();
        for (let x = 0; x <= w; x += 32) { const d = Math.exp(-(((x - nx) / 130) ** 2)) * Math.sign(y - ny || 1) * 34 * Math.exp(-Math.abs(y - ny) / 60); c[x ? 'lineTo' : 'moveTo'](x, y + d + Math.sin(x / w * Math.PI * 2 + k * .1) * f * .4); } c.stroke(); }
      c.globalAlpha = .5; c.fillStyle = '#0d0203'; c.beginPath(); c.ellipse(nx, ny, 20, 10, 0, 0, 7); c.fill(); c.globalAlpha = 1;
      c.fillStyle = '#050101'; c.fillRect(0, i * a, w, 6); c.fillStyle = '#a04c3830'; c.fillRect(0, i * a + 6, w, 3); c.restore();
    }
  });
}

export function montaCenario(cena, render) {
  // ambiente para os reflexos do latão
  const amb = new T.Scene(); amb.background = new T.Color('#160a08');
  for (const [x, y, z, s, k] of [[-4, 3, 4, 3, '#ffd9a0'], [4, 2, 3, 1.4, '#a8502a'], [0, -4, 3, 1.6, '#553018']]) { const m = new T.Mesh(new T.SphereGeometry(s, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(k).multiplyScalar(3) })); m.position.set(x, y, z); amb.add(m); }
  const pm = new T.PMREMGenerator(render), env = pm.fromScene(amb, .03).texture;

  const tm = madeira(), map = tex(tm), bump = tex(tm, false); map.repeat.set(2, 2); bump.repeat.set(2, 2);
  const mesa = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 2.2, roughness: .78, envMap: env, envMapIntensity: .25 }));
  mesa.position.z = -.075; mesa.rotation.z = .06; mesa.receiveShadow = true; cena.add(mesa);

  const couroT = tela(512, 512, (c, w, h) => { c.fillStyle = '#26311f'; c.fillRect(0, 0, w, h); manchas(c, w, h, sorteio(5), [8, 10, 5], [8, 40, 130, 256], .5); manchas(c, w, h, sorteio(6), [120, 120, 76], [30, 160], .16); });
  const couro = new T.MeshStandardMaterial({ map: tex(couroT), bumpMap: tex(couroT, false), bumpScale: 2.5, roughness: .6, envMap: env, envMapIntensity: .3 });
  const M = .085, cw = LARG + M, ch = ALT + M * 2, E = .055;
  for (const s of [1, -1]) { const t = new T.Mesh(new T.BoxGeometry(cw, ch, E), couro); t.position.set(s * cw / 2, 0, -E / 2 - .004); t.castShadow = t.receiveShadow = true; cena.add(t); }

  const ouro = '#fff', R = 512, tam = .36, px = R / tam;
  const cantoT = tela(R, R, c => {
    c.strokeStyle = c.fillStyle = ouro; const m = M * px; c.lineWidth = 11; c.lineJoin = 'round'; c.beginPath(); c.moveTo(R - 20, 8); c.lineTo(8, 8); c.lineTo(8, R - 20); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(R - 20, m - 10); c.lineTo(m - 10, m - 10); c.lineTo(m - 10, R - 20); c.stroke();
    for (let k = 0; k < 2; k++) { c.save(); if (k) c.transform(0, 1, 1, 0, 0, 0); for (let i = 0; i < 6; i++) { const x = m * .5 + i * 76 + 20, y = m * .5, d = i % 2 ? 1 : -1; c.lineWidth = 9; c.beginPath(); for (let q = 0; q <= 30; q++) { const a = q / 30 * 8.4, r = 36 * (1 - q / 34); c[q ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + d * Math.sin(a) * r); } c.stroke(); c.beginPath(); c.arc(x + 38, y - d * 20, 9, 0, 7); c.fill(); } c.beginPath(); c.arc(R - 18, m * .46, 18, 0, 7); c.fill(); c.restore(); }
    c.beginPath(); c.arc(m * .48, m * .48, 44, 0, 7); c.fill();
  });
  const tiraT = tela(1024, 256, c => { c.strokeStyle = c.fillStyle = ouro; c.translate(512, 0); for (const s of [1, -1]) { c.save(); c.scale(s, 1); c.lineWidth = 16; c.beginPath(); c.moveTo(0, 14); c.lineTo(440, 14); c.moveTo(0, 240); c.lineTo(440, 240); c.stroke(); for (let i = 0; i < 4; i++) { const d = i % 2 ? 1 : -1; c.lineWidth = 17; c.beginPath(); for (let q = 0; q <= 30; q++) { const a = q / 30 * 8.4, r = 78 * (1 - q / 34); c[q ? 'lineTo' : 'moveTo'](95 + i * 105 + Math.cos(a) * r, 128 + d * Math.sin(a) * r); } c.stroke(); } c.beginPath(); c.arc(470, 128, 26, 0, 7); c.fill(); c.restore(); } c.beginPath(); c.arc(0, 128, 56, 0, 7); c.fill(); });
  const metal = t => { const a = tex(t, false); return [0, 1, 2, 3, 4].map(i => new T.MeshStandardMaterial({ color: i > 3 ? '#c9a05a' : '#6b4a20', alphaMap: a, map: null, alphaTest: .5, metalness: .95, roughness: .48, envMap: env, envMapIntensity: 1.1, side: T.DoubleSide })); };
  // alphaMap lê o canal verde: as telas precisam de fundo preto
  for (const t of [cantoT, tiraT]) { const c = t.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#000'; c.fillRect(0, 0, t.width, t.height); }
  const mc = metal(cantoT), mt = metal(tiraT), gc = new T.PlaneGeometry(tam, tam), gt = new T.PlaneGeometry(.34, M * .98);
  for (let i = 0; i < 5; i++) {
    for (const sx of [1, -1]) for (const sy of [1, -1]) { const m = new T.Mesh(gc, mc[i]); m.scale.set(-sx, sy, 1); m.position.set(sx * (cw - tam / 2), sy * (ch / 2 - tam / 2), -.002 + i * .0022); m.receiveShadow = true; cena.add(m); }
    for (const sy of [1, -1]) { const m = new T.Mesh(gt, mt[i]); m.position.set(0, sy * (ch / 2 - M / 2), -.002 + i * .0022); cena.add(m); }
  }
  // tira de couro do fecho, à direita
  const tira = new T.Mesh(new T.BoxGeometry(.5, .13, .018), new T.MeshStandardMaterial({ color: '#7a4a2c', bumpMap: couro.bumpMap, bumpScale: 2, roughness: .6 })); tira.position.set(cw + .24, .1, -.045); tira.castShadow = tira.receiveShadow = true; cena.add(tira);
  const fiv = new T.Mesh(new T.BoxGeometry(.05, .17, .03), new T.MeshStandardMaterial({ color: '#b98d48', metalness: .95, roughness: .35, envMap: env })); fiv.position.set(cw + .06, .1, -.035); fiv.castShadow = true; cena.add(fiv);

  // luz: janela projetada sobre a mesa
  cena.add(new T.HemisphereLight('#ffe2b8', '#5a2a1c', 1.35));
  const gobo = tela(96, 96, (c, w) => { c.fillStyle = '#5f5148'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.rotate(-.32); c.fillStyle = '#fff'; for (const [x, l] of [[-50, 47], [3, 50]]) c.fillRect(x, -60, l, 120); });
  const janela = new T.CanvasTexture(tela(256, 256, c => { c.imageSmoothingQuality = 'high'; c.drawImage(gobo, 0, 0, 256, 256); })); janela.colorSpace = T.SRGBColorSpace; janela.minFilter = T.LinearFilter; janela.generateMipmaps = false;
  const sol = new T.SpotLight('#ffdcae', 62, 0, .46, .7, 2); sol.position.set(-2.5, 1.9, 3.5); sol.target.position.set(0, 0, 0); sol.map = janela; sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.near = 2; sol.shadow.camera.far = 8; sol.shadow.bias = -.0006; sol.shadow.normalBias = .012; sol.shadow.radius = 5; cena.add(sol, sol.target);

  const n = 70, r = sorteio(77), p = new Float32Array(n * 3), b = []; for (let i = 0; i < n; i++) { b.push([r() * 3 - 1.5, r() * 2.2 - 1.1, .35 + r() * 1.1, r() * 6.3]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const grao = new T.CanvasTexture(tela(32, 32, c => { const q = c.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, '#fff0'); c.fillStyle = q; c.fillRect(0, 0, 32, 32); }));
  const po = new T.Points(g, new T.PointsMaterial({ map: grao, size: .011, color: '#ffd9a0', transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); po.frustumCulled = false; cena.add(po);
  return t => { b.forEach(([x, y, z, f], i) => { p[i * 3] = x + Math.sin(t * .11 + f) * .16; p[i * 3 + 1] = y + Math.cos(t * .09 + f * 2) * .14; p[i * 3 + 2] = z + Math.sin(t * .13 + f * 3) * .12; }); g.attributes.position.needsUpdate = true; };
}
