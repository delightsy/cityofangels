// O corpo do livro: pastas de couro, cantoneiras e fechos de prata com granadas, filete, cabeceado e fita.
// Tudo é geometria de verdade, para a prata brilhar e as bordas ficarem limpas em qualquer tela.
import * as T from '../vendor/three.module.min.js';
import { sorteio, manchas } from './paginas.js';
import { LARG, ALT } from './livro.js';

const M = .1, CW = LARG + M, CH = ALT + M * 2, E = .06, TOPO = -.004, PI = Math.PI;

// junta várias peças em uma malha só: menos chamadas de desenho no celular
function funde(pecas) {
  const gs = pecas.map(g => g.index ? g.toNonIndexed() : g), n = gs.reduce((a, g) => a + g.attributes.position.count, 0), out = new T.BufferGeometry();
  for (const [k, t] of [['position', 3], ['normal', 3], ['uv', 2]]) { const d = new Float32Array(n * t); let o = 0; for (const g of gs) { d.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new T.BufferAttribute(d, t)); }
  return out;
}
const move = (g, x, y, z, giro = 0) => g.clone().applyMatrix4(new T.Matrix4().makeRotationZ(giro).setPosition(x, y, z));
const fio = (pts, r, seg = 26, fecha = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x, y, z = 0]) => new T.Vector3(x, y, z)), fecha), seg, r, 6, fecha);
const gota = (x, y, r, z = 0) => { const g = new T.SphereGeometry(r, 14, 8); g.scale(1, 1, .7); return g.translate(x, y, z); };
function voluta(x, y, r, ini, voltas, dir, z) { const p = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = ini + dir * t * voltas * 2 * PI, q = r * (1 - t * .8); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q, z + t * .002]); } return [fio(p, r * .21, 20), gota(...p[16].slice(0, 2), r * .34, z + .002)]; }
const placa = (forma, prof = .006, b = .003) => new T.ExtrudeGeometry(forma, { depth: prof, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 14 });

function cantoneira() { // vértice em (0,0), braços para -x e -y
  const L = .36, l = M - .012, f = new T.Shape();
  f.moveTo(-.03, -.006); f.quadraticCurveTo(-.006, -.006, -.006, -.03); f.lineTo(-.006, -L + .06); f.quadraticCurveTo(-.008, -L + .02, -l / 2, -L); f.quadraticCurveTo(-l + .004, -L + .02, -l, -L + .07);
  f.bezierCurveTo(-l - .012, -.2, -l, -.16, -l - .016, -l - .016); f.bezierCurveTo(-.16, -l, -.2, -l - .012, -L + .07, -l); f.quadraticCurveTo(-L + .02, -l + .004, -L, -l / 2); f.quadraticCurveTo(-L + .02, -.008, -L + .06, -.006); f.closePath();
  const claro = [], z = .0105;
  for (const troca of [0, 1]) { const P = (x, y) => troca ? [y, x] : [x, y], s = troca ? -1 : 1;
    claro.push(fio([P(-.03, -.013), P(-.16, -.014), P(-L + .05, -.016), P(-L + .012, -l / 2)].map(p => [...p, z]), .0026), fio([P(-l - .004, -l + .002), P(-.16, -l + .006), P(-.25, -l + .006), P(-L + .012, -l / 2)].map(p => [...p, z]), .0026));
    for (let i = 0; i < 4; i++) { const [x, y] = P(-.128 - i * .05, -M / 2 + (i % 2 ? .006 : -.006)); claro.push(...voluta(x, y, .0235 - i * .0022, troca ? 0 : PI / 2, 1.35, (i % 2 ? 1 : -1) * s, z)); }
    claro.push(gota(...P(-L + .002, -l / 2), .009, z)); }
  const c = -M / 2 - .002; claro.push(new T.TorusGeometry(.029, .0036, 8, 36).translate(c, c, z + .001)); for (let i = 0; i < 12; i++) claro.push(gota(c + Math.cos(i * PI / 6) * .0365, c + Math.sin(i * PI / 6) * .0365, .0034, z));
  return { base: placa(f), claro: funde(claro), pedra: new T.SphereGeometry(.0265, 28, 14, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2).scale(1, 1, .62).translate(c, c, z - .001) };
}
function brasao() { // peça do meio das bordas, deitada no eixo x
  const a = .2, b = M / 2 - .008, f = new T.Shape(); f.moveTo(-a, 0); f.bezierCurveTo(-a * .8, b * .2, -a * .62, b, -a * .36, b * .7); f.quadraticCurveTo(-a * .2, b, 0, b); f.quadraticCurveTo(a * .2, b, a * .36, b * .7); f.bezierCurveTo(a * .62, b, a * .8, b * .2, a, 0);
  f.bezierCurveTo(a * .8, -b * .2, a * .62, -b, a * .36, -b * .7); f.quadraticCurveTo(a * .2, -b, 0, -b); f.quadraticCurveTo(-a * .2, -b, -a * .36, -b * .7); f.bezierCurveTo(-a * .62, -b, -a * .8, -b * .2, -a, 0);
  const z = .0105, claro = [new T.TorusGeometry(.023, .0032, 8, 32).translate(0, 0, z)];
  for (const s of [1, -1]) { claro.push(...voluta(s * .057, .009, .02, PI / 2, 1.3, s, z), ...voluta(s * .1, -.007, .017, -PI / 2, 1.3, s, z), gota(s * .136, 0, .007, z), gota(s * .16, 0, .005, z), gota(s * a, 0, .008, z - .003)); for (const q of [1, -1]) claro.push(gota(s * .03, q * .024, .004, z)); }
  return { base: placa(f), claro: funde(claro), pedra: new T.SphereGeometry(.0205, 24, 12, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2).scale(1, 1, .62).translate(0, 0, z - .001) };
}

// grão do couro: células irregulares, como poros de verdade (emenda sem costura)
function graoCouro(N = 512) {
  const r = sorteio(5), G = 46, p = Array.from({ length: G * G }, () => [r(), r()]), t = Object.assign(document.createElement('canvas'), { width: N, height: N }), c = t.getContext('2d'), d = c.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * G, v = y / N * G, i = u | 0, j = v | 0; let a = 9, b = 9;
    for (let m = -1; m < 2; m++) for (let n = -1; n < 2; n++) { const q = p[((j + m + G) % G) * G + (i + n + G) % G], e = Math.hypot(i + n + q[0] - u, j + m + q[1] - v); if (e < a) { b = a; a = e; } else if (e < b) b = e; }
    const k = Math.min(1, (b - a) * 2.6), h = 90 + 150 * k * (2 - k) * .5 + 40 * (1 - a), o = (y * N + x) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = h; d.data[o + 3] = 255; }
  c.putImageData(d, 0, 0); const x = new T.CanvasTexture(t); x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(2.6, 2.6); x.anisotropy = 8; return x;
}

// ondulação larga e macia: a prata parece fundida e polida à mão, sem textura aparente
function ondas(N = 256) {
  const t = Object.assign(document.createElement('canvas'), { width: N, height: N }), c = t.getContext('2d'), d = c.createImageData(N, N), q = 2 * PI / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const h = 128 + 30 * (Math.sin(x * q + 1.3 * Math.sin(y * q * 2)) + Math.sin(y * q + 1.1 * Math.sin(x * q * 2 + 2)) + .6 * Math.sin((x + y) * q * 2)), o = (y * N + x) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = h; d.data[o + 3] = 255; }
  c.putImageData(d, 0, 0); const x = new T.CanvasTexture(t); x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(7, 7); x.anisotropy = 8; return x;
}

export function corpoDoLivro(render) {
  const g = new T.Group();
  // estúdio invisível: painéis claros e escuros que a prata reflete
  const est = new T.Scene(); est.background = new T.Color('#07080b');
  for (const [x, y, z, w, h, cor, f] of [[-3, 2.6, 4, 3.2, 2.2, '#f2f6ff', 7], [3.4, 1, 3.6, 1, 3.6, '#a9c0ff', 4], [0, -4, 3, 4, .8, '#ffd9b0', 3.4], [-.6, .2, 6, .7, 3, '#ffffff', 3], [1.5, 4, 2, 2, .5, '#9fe0d6', 4], [-4, -2, 1.5, .8, 2, '#ff9a8a', 2.6]]) {
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(f), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); est.add(p); }
  const pm = new T.PMREMGenerator(render), env = pm.fromScene(est, .015).texture; pm.dispose();
  const mats = [], mat = (o, forca) => { const m = new T.MeshStandardMaterial({ envMap: env, envMapIntensity: forca, dithering: true, ...o }); mats.push([m, forca]); return m; };
  const poe = (geo, m, sombra = true) => { const x = new T.Mesh(geo, m); x.castShadow = sombra; x.receiveShadow = true; g.add(x); return x; };

  const grao = graoCouro();
  // uso: o escuro da prata velha e o couro esfregado pelas mãos
  const gasto = (fundo, cores, rep) => { const t = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), c = t.getContext('2d'), r = sorteio(21); c.fillStyle = fundo; c.fillRect(0, 0, 512, 512); for (const [cor, f, a] of cores) manchas(c, 512, 512, r, cor, f, a); const x = new T.CanvasTexture(t); x.colorSpace = T.SRGBColorSpace; x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(rep, rep); return x; };
  const patina = gasto('#a9a49a', [[[28, 22, 18], [5, 11, 24], .5], [[70, 52, 34], [7, 40], .3]], 1.6), usado = gasto('#b9b0aa', [[[20, 10, 10], [4, 9], .4], [[255, 226, 200], [13, 60, 180], .3]], .9);
  const couro = mat({ color: '#45202a', map: usado, bumpMap: grao, bumpScale: .8, roughness: .56 }, .5);
  const escura = mat({ color: '#d2cdc4', map: patina, metalness: .95, roughness: .44, bumpMap: ondas(), bumpScale: 2 }, .85), prata = mat({ color: '#bdb7ad', metalness: 1, roughness: .38 }, .72);
  const granada = mat({ color: '#4a0a14', roughness: .16, metalness: .1, emissive: '#120003' }, .9);

  // pastas com cantos arredondados, borda boleada e vinco junto à lombada
  const R = .035, x0 = .062, pasta = new T.Shape(); pasta.moveTo(x0, -CH / 2); pasta.lineTo(CW - R, -CH / 2); pasta.quadraticCurveTo(CW, -CH / 2, CW, -CH / 2 + R); pasta.lineTo(CW, CH / 2 - R); pasta.quadraticCurveTo(CW, CH / 2, CW - R, CH / 2); pasta.lineTo(x0, CH / 2); pasta.closePath();
  const b = .011, gp = new T.ExtrudeGeometry(pasta, { depth: E - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 5, curveSegments: 10 }).translate(0, 0, TOPO - E + b);
  poe(gp, couro); poe(gp, couro).rotation.z = PI;
  const lombo = new T.CylinderGeometry(.056, .056, CH - .012, 28, 1); lombo.scale(1, 1, .5); lombo.translate(0, 0, TOPO - .036); poe(lombo, couro);
  poe(new T.BoxGeometry(.16, CH - .03, .02).translate(0, 0, TOPO - .05), couro);

  // prata: uma malha para as placas, outra para os relevos, outra para as pedras
  const c = cantoneira(), s = brasao(), lugares = [[c, CW, CH / 2, 0], [c, -CW, CH / 2, PI / 2], [c, -CW, -CH / 2, PI], [c, CW, -CH / 2, -PI / 2], [s, CW - M / 2, 0, PI / 2], [s, -CW + M / 2, 0, PI / 2], [s, 0, CH / 2 - M / 2, 0], [s, 0, -CH / 2 + M / 2, 0]];
  const junta = k => funde(lugares.map(([p, x, y, a]) => move(p[k], x, y, TOPO + .001, a)));
  poe(junta('base'), escura, false); poe(junta('claro'), prata, false); poe(junta('pedra'), granada, false);
  // filete embutido que liga as peças
  const fil = []; for (const q of [1, -1]) for (const d of [.03, .042]) { const y = q * (CH / 2 - d), x = q * (CW - d); for (const k of [1, -1]) { fil.push(fio([[k * .19, y, TOPO + .0008], [k * .5, y, TOPO + .0008], [k * (CW - .34), y, TOPO + .0008]], .0019, 4), fio([[x, k * .19, TOPO + .0008], [x, k * .3, TOPO + .0008], [x, k * (CH / 2 - .34), TOPO + .0008]], .0019, 4)); } }
  poe(funde(fil), prata, false);

  // cabeceado: o cordão de seda que arremata o miolo na lombada
  const seda = mat({ color: '#5a1628', roughness: .45 }, .4);
  for (const q of [1, -1]) poe(fio([[-.085, q * (ALT / 2 + .004), .075], [-.04, q * (ALT / 2 + .005), .022], [0, q * (ALT / 2 + .006), .008], [.04, q * (ALT / 2 + .005), .022], [.085, q * (ALT / 2 + .004), .075]], .0075, 40), seda);

  // fita de cetim que sai do miolo e cai para fora do livro
  const eixo = new T.CatmullRomCurve3([[.012, -ALT / 2 + .08, .03], [.016, -ALT / 2 - .01, .034], [.03, -CH / 2 + .03, .022], [.05, -CH / 2 - .012, .006], [.07, -CH / 2 - .05, -.05], [.1, -CH / 2 - .14, -.066], [.085, -CH / 2 - .25, -.058], [.12, -CH / 2 - .36, -.068]].map(p => new T.Vector3(...p))), n = 60, v = [], idx = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = eixo.getPoint(t), d = eixo.getTangent(t), l = Math.hypot(d.x, d.y) || 1, nx = -d.y / l, ny = d.x / l; for (const q of [-1, 0, 1]) v.push(p.x + nx * q * .017, p.y + ny * q * .017 + (i === n && q === 0 ? .022 : 0), p.z + (q ? 0 : .0025)); if (i < n) for (const o of [0, 1]) { const a = i * 3 + o; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } }
  const gf = new T.BufferGeometry(); gf.setAttribute('position', new T.Float32BufferAttribute(v, 3)); gf.setIndex(idx); gf.computeVertexNormals();
  poe(gf, mat({ color: '#4f1420', roughness: .5, side: T.DoubleSide }, .5));

  return { grupo: g, env, brilho: f => { for (const [m, x] of mats) m.envMapIntensity = x * f; } };
}
