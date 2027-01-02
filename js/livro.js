// Mecânica do livro: cada folha é uma tira inextensível de segmentos articulados.
// Uma trajetória conduz a virada e cada segmento a persegue com a própria mola,
// de modo que a borda solta se atrasa, curva e assenta como papel.
import * as T from '../vendor/three.module.min.js';

export const LARG = 1, ALT = 1.38;
const COL = 56, LIN = 16, NC = COL + 1, NL = LIN + 1, PASSO = 1 / 240, PI = Math.PI;
const CALHA = .1, QUEDA = .1; // curvatura das páginas junto à lombada
const S = Float32Array.from({ length: NC }, (_, i) => LARG * (i / COL) ** 1.25);
// por segmento: posição, peso do arco, mola e amortecimento (mais moles rumo à borda solta)
const U = S.slice(0, COL).map((_, i) => i / (COL - 1)), ARCO = U.map(u => u ** 1.15 - .45), MOLA = U.map(u => 1700 - 1400 * u ** .7), FREIO = MOLA.map(k => 1.66 * Math.sqrt(k));
const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;

const altura = (x, e) => e * (1 - Math.exp(-x / CALHA)) * (1 - QUEDA * x);
// repouso de uma página sobre um maço de espessura e, medido pelo comprimento do papel
function perfil(e, out = { x: new Float32Array(NC), z: new Float32Array(NC), a: new Float32Array(COL) }) {
  let x = 0;
  for (let i = 1; i < NC; i++) {
    for (let k = 0, d = (S[i] - S[i - 1]) / 5; k < 5; k++) { const q = Math.exp(-x / CALHA), m = e * (q / CALHA * (1 - QUEDA * x) - QUEDA * (1 - q)); x += d / Math.hypot(1, m); }
    out.x[i] = x; out.z[i] = altura(x, e); out.a[i - 1] = Math.atan2(out.z[i] - out.z[i - 1], x - out.x[i - 1]);
  }
  return out;
}

function geometria() {
  const g = new T.BufferGeometry(), n = NC * NL, uv = new Float32Array(n * 2), idx = [];
  for (const [k, t] of [['position', 3], ['normal', 3], ['aoF', 1], ['aoV', 1]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * t).fill(1), t).setUsage(T.DynamicDrawUsage));
  for (let j = 0; j < NL; j++) for (let i = 0; i < NC; i++) { const q = j * NC + i; uv[q * 2] = S[i] / LARG; uv[q * 2 + 1] = j / LIN; if (i < COL && j < LIN) idx.push(q, q + 1, q + NC + 1, q, q + NC + 1, q + NC); }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
function papel(verso, movel, relevo) {
  const m = new T.MeshStandardMaterial({ roughness: .86, side: verso ? T.BackSide : T.FrontSide, shadowSide: T.DoubleSide, bumpMap: relevo, bumpScale: .7 });
  m.userData.calma = { value: 1 }; // 1: luz serena para ler; 0: cores vivas do vitral
  m.onBeforeCompile = s => {
    s.uniforms.calma = m.userData.calma;
    // sobre o texto a cor do vitral se dilui e as sombras do chumbo clareiam; nas margens ela resiste
    const vitral = T.ShaderChunk.lights_fragment_begin.replace('directLight.color = inSpotLightMap', `{ vec2 m = abs(vPag - .5) * 2.; float miolo = (1. - smoothstep(.62, 1., m.x)) * (1. - smoothstep(.66, 1., m.y));
      vec3 v = spotColor.rgb; float l = dot(v, vec3(.3, .5, .2)); vec3 sereno = vec3(.7 + .18 * l) * mix(vec3(1.), .55 + .9 * v / max(l * 2.2, .25), mix(.5, .2, miolo));
      spotColor.rgb = mix(v * 1.45 + .03, mix(mix(sereno, v, .32), sereno, miolo), calma); }
      directLight.color = inSpotLightMap`);
    if (!vitral.includes('sereno')) console.error('trecho de luz do three.js mudou');
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float ${verso ? 'aoV' : 'aoF'};varying float vAo;varying float vS;varying vec2 vPag;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvAo=${verso ? 'aoV' : 'aoF'};vS=uv.x;vPag=uv;`);
    if (verso) s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x=1.-vMapUv.x;');
    // luz que atravessa o papel quando a folha está contra a janela
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo;varying float vS;varying vec2 vPag;uniform float calma;').replace('#include <lights_fragment_begin>', vitral)
      .replace('#include <aomap_fragment>', `float calha=mix(.3,1.,smoothstep(-.02,.2,vS));
        reflectedLight.indirectDiffuse*=vAo*calha;reflectedLight.directDiffuse*=mix(.6,1.,calha);
        ${movel ? `float contra=max(dot(-normal,directLight.direction),0.);
        reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(1.,.7,.45)*mix(vec3(1.),spotColor.rgb*1.6,.75)*contra*.2;` : ''}`);
    if (movel) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_SPOT_LIGHTS>0\ngetSpotLightInfo(spotLights[0],geometryPosition,directLight);\n#endif');
  };
  m.customProgramCacheKey = () => `papel${+verso}${+movel}`;
  return m;
}

const sobe = (t, a, b) => { const q = lim((t - a) / (b - a)); return q * q * q * (q * (q * 6 - 15) + 10); };
// brisas: `sopro` levanta e devolve; `quase` continua subindo, paira no alto e desiste. força(t) vai de 0 a 1
// e nunca recua antes da hora: qualquer recuo no começo parece travamento
const BRISAS = {
  sopro: { D: 4.4, sobe: .035, curva: 1.05, forca: t => sobe(t, 0, 2) * (1 - sobe(t, 1.9, 4.4)) },
  quase: { D: 7, sobe: .1, curva: .85, forca: t => (.5 * sobe(t, 0, 2.2) + .5 * sobe(t, 1, 3.7)) * (1 - sobe(t, 4, 7)) },
};

class Folha {
  constructor(relevo, movel) {
    this.geo = geometria(); this.movel = movel; this.pos = this.geo.attributes.position.array;
    this.frente = new T.Mesh(this.geo, papel(false, movel, relevo)); this.verso = new T.Mesh(this.geo, papel(true, movel, relevo));
    this.grupo = new T.Group(); this.grupo.add(this.frente, this.verso);
    for (const m of [this.frente, this.verso]) { m.frustumCulled = false; m.receiveShadow = true; }
    this.frente.castShadow = true; // a página parada também, para a sombra não surgir de golpe quando ela descola
    if (!movel) for (const m of [this.frente, this.verso]) { m.material.polygonOffset = true; m.material.polygonOffsetFactor = 1; m.material.polygonOffsetUnits = 6; }
    // ângulo e velocidade por segmento, na borda de baixo [0] e na de cima [1]
    this.ang = [new Float32Array(COL), new Float32Array(COL)]; this.vel = [new Float32Array(COL), new Float32Array(COL)];
    this.desvio = new Float32Array(COL); this.p = 0; this.v = 0; this.alvo = 1; this.canto = 1; this.traj = null; this.preso = false; this.vento = null;
  }
  comeca(lado, pf) { this.vento = null; this.alvo = lado; this.p = lado; this.v = 0; this.traj = null; this.preso = false; for (const a of this.ang) for (let i = 0; i < COL; i++) a[i] = lado ? PI - pf.a[i] : pf.a[i]; for (const v of this.vel) v.fill(0); }
  // quíntica que respeita a velocidade com que a folha foi solta
  solta(alvo, dur) {
    this.alvo = alvo; this.preso = false; const p0 = this.p, d = alvo - p0, D = dur * (.5 + .5 * Math.abs(d)), v = lim(this.v, -3, 3) * D;
    this.traj = { t: 0, D, p0, v, d };
  }
  conduz(dt) {
    const q = this.traj; if (!q) return;
    q.t += dt; const t = lim(q.t / q.D), a = this.p;
    this.p = lim(q.p0 + q.v * t + (10 * q.d - 6 * q.v) * t ** 3 + (8 * q.v - 15 * q.d) * t ** 4 + (6 * q.d - 3 * q.v) * t ** 5);
    this.v = (this.p - a) / dt; if (t >= 1) { this.p = this.alvo; this.v = 0; this.traj = null; }
  }
  sopra(tipo, lado, vigor, canto) { this.vento = { ...BRISAS[tipo], t: 0, s: lado ? -1 : 1, lado, vigor, canto, k: 1, f: 0 }; }
  venta(dt) { // a brisa empurra por baixo; se a mão ou uma virada entra, ela cede
    const w = this.vento; if (!w) return;
    w.t += dt; if (w.cede) w.k *= Math.exp(-dt * 7); w.f = w.forca(w.t) * w.vigor * w.k;
    if (w.sobe && !this.traj && !this.preso) { const a = this.p; this.p = w.lado + w.s * w.sobe * Math.min(w.f, 1.1) ** 1.4; this.v = (this.p - a) / dt; }
    if (w.t > w.D || w.k < .01) { if (!this.traj && !this.preso) { this.p = w.lado; this.v = 0; } this.vento = null; }
  }
  // fração da meia-volta para o segmento i, na borda b
  fracao(p, i, b, arco) {
    const puxada = (b ? -this.canto : this.canto) * .085 * arco * (.3 + U[i]);
    return lim(p + puxada + (.56 - .2 * p) * arco * ARCO[i]); // a ponta vai na frente e a raiz resiste: o papel arqueia
  }
  simula(pd, pe, antes) {
    const arco = Math.sin(PI * this.p);
    for (let b = 0; b < 2; b++) {
      const A = this.ang[b], V = this.vel[b], lim0 = antes && antes.ang[b];
      const D = this.desvio; // distância de cada segmento até a forma que a mão pede
      for (let i = 0; i < COL; i++) { const r = pd.a[i]; D[i] = r + (PI - pe.a[i] - r) * this.fracao(this.p, i, b, arco) - A[i]; }
      const w = this.vento; if (w && w.f > .001) { // pressão maior na borda solta e num dos cantos, com um tremor que corre pelo papel
        const q = w.f * w.curva * (1 + (b ? -w.canto : w.canto) * .55);
        for (let i = 0; i < COL; i++) { const u = U[i]; D[i] += w.s * q * u ** 2.2 * (1 + w.f * (.07 * Math.sin(w.t * 4.6 - u * 4 + b * .9) + .03 * Math.sin(w.t * 8.3 - u * 6))); }
      }
      for (let i = 0; i < COL; i++) {
        const e = D[i ? i - 1 : 0], d = D[i < COL - 1 ? i + 1 : i];
        V[i] += (MOLA[i] * D[i] - FREIO[i] * V[i] + 3600 * (2 * D[i] - e - d)) * PASSO;
      }
      for (let i = 0; i < COL; i++) { A[i] += V[i] * PASSO; if (lim0 && A[i] > lim0[i]) { A[i] = lim0[i]; V[i] = Math.min(V[i], antes.vel[b][i]); } }
    }
  }
  quieta(pd, pe) {
    if (this.traj || this.preso || this.vento) return false;
    for (let b = 0; b < 2; b++) for (let i = 0; i < COL; i += 5) { const alvo = this.alvo ? PI - pe.a[i] : pd.a[i]; if (Math.abs(this.ang[b][i] - alvo) > .006 || Math.abs(this.vel[b][i]) > .06) return false; }
    return true;
  }
  forma(ed, ee, folga) { // ângulos -> malha
    const P = this.pos, F = this.geo.attributes.aoF.array, K = this.geo.attributes.aoV.array;
    for (let j = 0; j < NL; j++) {
      const v = j / LIN; let x = 0, z = 0, q = j * NC;
      for (let i = 0; i < NC; i++, q++) {
        let a = mix(this.ang[0][Math.max(i - 1, 0)], this.ang[1][Math.max(i - 1, 0)], v);
        if (i) { const d = S[i] - S[i - 1]; x += Math.cos(a) * d; z += Math.sin(a) * d; }
        const chao = altura(Math.abs(x), x < 0 ? ee : ed) + folga * Math.min(1, i / 6); if (z < chao) z = chao;
        P[q * 3] = x; P[q * 3 + 1] = (v - .5) * ALT; P[q * 3 + 2] = z;
        const c = Math.cos(a); F[q] = .25 + .75 * (.5 + c / 2); K[q] = .25 + .75 * (.5 - c / 2);
      }
    }
    this.normais();
  }
  deita(pf, lado) { // página em repouso no topo do maço
    const P = this.pos, s = lado ? -1 : 1;
    for (let j = 0, q = 0; j < NL; j++) for (let i = 0; i < NC; i++, q++) { P[q * 3] = s * pf.x[i]; P[q * 3 + 1] = (j / LIN - .5) * ALT; P[q * 3 + 2] = pf.z[i]; }
    this.normais();
  }
  // quanto do céu a folha em movimento esconde de cada ponto da página parada
  oclui(movel, lado) {
    const A = this.geo.attributes[lado ? 'aoV' : 'aoF'], P = this.pos, Q = movel?.pos, s = lado ? -1 : 1;
    if (!Q) A.array.fill(1); else for (let j = 0; j < NL; j++) for (let i = 0; i < NC; i++) {
      const q = j * NC + i, x = P[q * 3] * s, z = P[q * 3 + 2]; let m = 1;
      for (let k = 6; k < NC; k += 5) { const r = (j * NC + k) * 3, dx = x - Q[r] * s, dz = Q[r + 2] - z; if (dz > .004) m = Math.min(m, dx / Math.hypot(dx, dz)); }
      A.array[q] = .12 + .88 * (1 + m) / 2;
    }
    A.needsUpdate = true;
  }
  normais() {
    const P = this.pos, N = this.geo.attributes.normal.array;
    for (let j = 0; j < NL; j++) for (let i = 0; i < NC; i++) {
      const q = j * NC + i, a = (q + (i < COL ? 1 : 0)) * 3, b = (q - (i ? 1 : 0)) * 3, c = (q + (j < LIN ? NC : 0)) * 3, d = (q - (j ? NC : 0)) * 3;
      const ax = P[a] - P[b], az = P[a + 2] - P[b + 2], bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
      const x = -az * by, y = az * bx - ax * bz, z = ax * by, l = Math.hypot(x, y, z) || 1; N[q * 3] = x / l; N[q * 3 + 1] = y / l; N[q * 3 + 2] = z / l;
    }
    for (const k of ['position', 'normal', 'aoF', 'aoV']) this.geo.attributes[k].needsUpdate = true;
  }
}

// o maço de folhas visto de lado: camadas que se abrem em leque
class Maco {
  constructor(mat, lado) {
    this.lado = lado; this.K = 8; const g = this.geo = new T.BufferGeometry(), K = this.K + 1, n = NC * K * 2 + K * 2, idx = [];
    for (const [k, t] of [['position', 3], ['uv', 2]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * t), t));
    // faces sempre voltadas para fora, senão o lado esquerdo cai na própria sombra
    const quad = (a, b, c, d, vira) => vira ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
    for (let f = 0; f < 2; f++) for (let k = 0; k < this.K; k++) for (let i = 0; i < COL; i++) { const q = (f * K + k) * NC + i; quad(q, q + 1, q + NC + 1, q + NC, f !== lado); }
    for (let k = 0; k < this.K; k++) { const q = NC * K * 2 + k * 2; quad(q, q + 1, q + 3, q + 2, lado); }
    g.setIndex(idx); this.malha = new T.Mesh(g, mat); this.malha.castShadow = this.malha.receiveShadow = true; this.malha.frustumCulled = false; this.tmp = perfil(.1);
  }
  atualiza(e) {
    const P = this.geo.attributes.position, U = this.geo.attributes.uv, s = this.lado ? -1 : 1, K = this.K + 1;
    for (let k = 0; k < K; k++) {
      const ek = Math.max(e * k / this.K, .0005), pf = perfil(ek, this.tmp), v = ek * 3.4;
      for (let f = 0; f < 2; f++) for (let i = 0; i < NC; i++) { const q = (f * K + k) * NC + i; P.setXYZ(q, s * pf.x[i], (f ? .5 : -.5) * ALT, pf.z[i] - .0015); U.setXY(q, S[i], v); }
      for (let f = 0; f < 2; f++) { const q = NC * K * 2 + k * 2 + f; P.setXYZ(q, s * pf.x[COL], (f ? .5 : -.5) * ALT, pf.z[COL] - .0015); U.setXY(q, f * 1.4, v); }
    }
    P.needsUpdate = U.needsUpdate = true; this.geo.computeVertexNormals();
  }
}

export class Livro {
  constructor({ paginas, textura, relevo, matBorda, aoMudar, aoPousar }) {
    this.total = paginas / 2 - 1; this.textura = textura; this.aoMudar = aoMudar; this.aoPousar = aoPousar; this.grupo = new T.Group();
    this.dir = new Folha(relevo, false); this.esq = new Folha(relevo, false); this.dir.verso.visible = false; this.esq.frente.visible = false; this.esq.verso.castShadow = true;
    this.macos = [new Maco(matBorda, 0), new Maco(matBorda, 1)];
    this.folhas = Array.from({ length: this.total }, () => { const f = new Folha(relevo, true); f.grupo.visible = false; f.ativa = false; this.grupo.add(f.grupo); return f; });
    this.grupo.add(this.dir.grupo, this.esq.grupo, ...this.macos.map(m => m.malha));
    this.lo = this.hi = this.abertura = 0; this.fila = []; this.espera = 0; this.resto = 0; this.dur = 1.25; this.mexeu = true;
    this.pd = perfil(.1); this.pe = perfil(.1); this.assenta();
  }
  get noAr() { const f = this.atual; return f?.ativa && (f.traj || f.preso) ? f : null; }
  get movendo() { return this.hi > this.lo || this.fila.length > 0; }
  // rapidez somada das folhas no ar, para o som do papel
  get agito() { let s = 0; for (let i = this.lo; i < this.hi; i++) { const f = this.folhas[i]; s += Math.abs(f.v) + (f.vento ? f.vento.f * .22 : 0); } return s; }
  get brisa() { let s = 0; for (let i = this.lo; i < this.hi; i++) s = Math.max(s, this.folhas[i].vento?.f || 0); return s; }
  ativa(i, lado) {
    const f = this.folhas[i]; if (f.ativa) { this.atual = f; return f; }
    this.atual = f; f.ativa = true; f.grupo.visible = true; f.comeca(lado, lado ? this.pe : this.pd); this.poe(f.frente, 2 * i + 1); this.poe(f.verso, 2 * i + 2);
    if (lado) this.lo = i; else this.hi = i + 1; this.paradas(); return f;
  }
  poe(malha, i) { const t = this.textura(i); if (malha.material.map !== t) { const novo = !malha.material.map; malha.material.map = t; if (novo) malha.material.needsUpdate = true; } }
  paradas() { this.poe(this.esq.verso, 2 * this.lo); this.poe(this.dir.frente, 2 * this.hi + 1); }
  sopra(tipo, lado, vigor = 1, canto = 1) { // só com o livro em repouso
    const i = lado ? this.abertura - 1 : this.abertura; if (this.movendo || i < 0 || i >= this.total) return false;
    this.ativa(i, lado).sopra(tipo, lado, vigor, canto); return true;
  }
  cala() { for (let i = this.lo; i < this.hi; i++) if (this.folhas[i].vento) this.folhas[i].vento.cede = true; }
  passa(sentido, canto = 1, dur = this.dur) {
    const i = sentido > 0 ? this.abertura : this.abertura - 1; if (i < 0 || i >= this.total) return false;
    this.cala(); const f = this.ativa(i, sentido > 0 ? 0 : 1); if (!f.traj && Math.abs(f.v) < .2) f.canto = canto; f.solta(sentido > 0 ? 1 : 0, dur);
    this.abertura += sentido; this.aoMudar(this.abertura); return true;
  }
  vaiPara(n) { const d = n - this.abertura - this.fila.reduce((a, b) => a + b, 0); for (let i = 0; i < Math.abs(d); i++) this.fila.push(Math.sign(d)); }
  salta(n) { for (const f of this.folhas) { f.ativa = false; f.grupo.visible = false; } this.fila = []; this.lo = this.hi = this.abertura = lim(n, 0, this.total); this.assenta(); this.aoMudar(this.abertura); }
  segura(sentido, canto) { // começa a arrastar
    const i = sentido > 0 ? this.abertura : this.abertura - 1; if (i < 0 || i >= this.total) return null;
    this.cala(); const f = this.ativa(i, sentido > 0 ? 0 : 1); f.traj = null; f.preso = true; f.canto = canto; f.mao = f.p; return f;
  }
  larga(f, peteleco = 0) { // peteleco: gesto curto e rápido decide pelo sentido, não pela distância
    const i = this.folhas.indexOf(f), era = i < this.abertura ? 1 : 0, futuro = f.p + f.v * .22, alvo = peteleco ? +(peteleco > 0) : futuro > .5 ? 1 : 0;
    f.solta(alvo, this.dur * .9); if (alvo !== era) { this.abertura += alvo ? 1 : -1; this.aoMudar(this.abertura); }
  }
  espessuras() { let s = this.lo; for (let i = this.lo; i < this.hi; i++) { const f = this.folhas[i]; s += f.vento && !f.traj && !f.preso ? f.vento.lado : lim(f.p); } const t = s / this.total; this.ee = .07 + .2 * t; this.ed = .27 - .2 * t; perfil(this.ed, this.pd); perfil(this.ee, this.pe); }
  // desenha todas as folhas uma vez antes de o livro aparecer, para nada ser preparado no meio de um movimento
  aquece(desenha) {
    this.folhas.forEach((f, i) => { f.comeca(0, this.pd); f.forma(this.ed, this.ee, .003); this.poe(f.frente, 2 * i + 1); this.poe(f.verso, 2 * i + 2); f.grupo.visible = true; });
    desenha(); for (const f of this.folhas) f.grupo.visible = false; this.mexeu = true;
  }
  assenta() { this.espessuras(); this.visto = this.ed; this.macos[0].atualiza(this.ed); this.macos[1].atualiza(this.ee); this.dir.deita(this.pd, 0); this.esq.deita(this.pe, 1); this.paradas(); this.dir.oclui(null, 0); this.esq.oclui(null, 1); this.mexeu = true; }
  quadro(dt) {
    if (this.fila.length && (this.espera -= dt) <= 0) { const n = this.fila.length; this.passa(this.fila.shift(), 1, 1.05); this.espera = n > 1 ? .11 : 0; }
    if (this.hi <= this.lo) return;
    this.resto = Math.min(this.resto + dt, .06); const at = this.folhas.slice(this.lo, this.hi);
    const antes = at.map(f => f.p); this.espessuras();
    while (this.resto >= PASSO) { this.resto -= PASSO;
      at.forEach((f, i) => { f.venta(PASSO); if (f.preso) { const a = f.p; f.p += (f.mao - f.p) * (1 - Math.exp(-PASSO * 22)); f.v += ((f.p - a) / PASSO - f.v) * .06; } else f.conduz(PASSO); f.simula(this.pd, this.pe, at[i - 1]); }); }
    at.forEach((f, i) => { if (f.traj && (antes[i] - .9) * (f.p - .9) < 0 && f.alvo || f.traj && (antes[i] - .1) * (f.p - .1) < 0 && !f.alvo) this.aoPousar(f); });
    for (const f of at) { const c = 1 - Math.min(1, Math.sin(PI * f.p) * 1.25 + (f.vento?.f || 0) * .3); for (const m of [f.frente, f.verso]) m.material.userData.calma.value = c; }
    // a folga entre as folhas cresce junto com o movimento: descolar e assentar não têm degrau
    at.forEach((f, i) => f.forma(this.ed, this.ee, (.003 + .002 * (f.p < .5 ? at.length - i : i + 1)) * (at.length > 1 ? 1 : lim(Math.max(f.vento?.f || 0, Math.sin(PI * lim(f.p))) * 6))));
    if (this.visto !== this.ed) { this.visto = this.ed; this.macos[0].atualiza(this.ed); this.macos[1].atualiza(this.ee); this.dir.deita(this.pd, 0); this.esq.deita(this.pe, 1); }
    this.esq.oclui(at[0], 1); this.dir.oclui(at[at.length - 1], 0); this.mexeu = true;
    const some = f => { f.ativa = false; f.grupo.visible = false; };
    let fim = false;
    while (this.lo < this.hi) { const f = this.folhas[this.lo]; if (f.alvo !== 1 || !f.quieta(this.pd, this.pe)) break; some(f); this.lo++; fim = true; }
    while (this.hi > this.lo) { const f = this.folhas[this.hi - 1]; if (f.alvo !== 0 || !f.quieta(this.pd, this.pe)) break; some(f); this.hi--; fim = true; }
    if (fim) { if (this.lo === this.hi) this.assenta(); else this.paradas(); }
  }
}
