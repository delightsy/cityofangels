// Um lugar que não se mostra: pedra que some no escuro, capa do livro, luz de janela e poeira.
import * as T from '../vendor/three.module.min.js';
import { sorteio, manchas } from './paginas.js';
import { LARG, ALT } from './livro.js';

const tela = (w, h, f) => { const t = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(t.getContext('2d'), w, h); return t; };
const tex = (t, cor = true) => { const x = new T.CanvasTexture(t); if (cor) x.colorSpace = T.SRGBColorSpace; x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 8; return x; };

export const relevoPapel = () => tex(tela(512, 512, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); manchas(c, w, h, sorteio(3), [255, 255, 255], [7, 30, 120, 300], .2); manchas(c, w, h, sorteio(4), [0, 0, 0], [9, 50, 200], .2); }), false);
export const bordaFolhas = () => tex(tela(64, 512, (c, w, h) => { const r = sorteio(9); for (let y = 0; y < h; y++) { const v = r(); c.fillStyle = `hsl(${32 + r() * 6} ${34 + r() * 10}% ${v > .72 ? 26 + r() * 14 : 52 + r() * 20}%)`; c.fillRect(0, y, w, 1); } }));

// a luz do vitral: lancetas góticas com rosácea no alto, medalhões, losangos e chumbo entre os vidros
function vitral() {
  const N = 1024, CH = '#0b090c', r = sorteio(12), RUBI = ['#ff1f2e', '#d90f2a', '#ff4a3a'], AZUL = ['#1f4dff', '#1a2fd8', '#3a86ff'], AMBAR = ['#ffb52a', '#ffd15c', '#ff8f1f'], VIOLETA = ['#8a3cff', '#b14cff'], VERDE = ['#19b07a', '#3fd0a0'];
  const um = l => l[r() * l.length | 0];
  const t = tela(N, N, (c, w) => {
    c.fillStyle = CH; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.transform(1, -.2, .1, 1, 0, 0);
    const passo = 196, topo = -150, base = 470;
    const vidro = (cor, faz) => { c.beginPath(); faz(); c.fillStyle = cor; c.fill(); c.lineWidth = 7; c.strokeStyle = CH; c.stroke(); };
    for (let i = -3; i < 3; i++) {
      const x = i * passo + 16, l = passo - 32, m = x + l / 2, fundo = i % 2 ? AZUL : RUBI, outro = i % 2 ? RUBI : AZUL;
      c.save(); c.beginPath(); c.moveTo(x, base); c.lineTo(x, topo); c.quadraticCurveTo(x + 6, topo - 130, m, topo - 200); c.quadraticCurveTo(x + l - 6, topo - 130, x + l, topo); c.lineTo(x + l, base); c.clip();
      c.fillStyle = um(fundo); c.fillRect(x, topo - 210, l, 900);
      for (let y = topo - 200, j = 0; y < base; y += 41, j++) for (let k = -1; k < 5; k++) { const px = x + k * 41 + (j % 2) * 20; vidro(r() > .8 ? um(VIOLETA) : um(fundo), () => { c.moveTo(px, y - 41); c.lineTo(px + 20, y); c.lineTo(px, y + 41); c.lineTo(px - 20, y); c.closePath(); }); }
      for (let y = topo; y < base; y += 34) for (const q of [x, x + l - 19]) vidro(um((y / 34 | 0) % 2 ? AMBAR : outro), () => c.rect(q, y, 19, 34));
      for (const [y, R] of [[topo - 62, 52], [topo + 105, 58], [topo + 275, 58], [topo + 445, 58]]) {
        vidro(um(AMBAR), () => c.arc(m, y, R, 0, 7)); vidro(um(outro), () => c.arc(m, y, R - 11, 0, 7));
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; vidro(k % 2 ? um(AMBAR) : um(k % 4 ? VERDE : ['#fff0cf']), () => c.ellipse(m + Math.cos(a) * R * .46, y + Math.sin(a) * R * .46, R * .3, R * .15, a, 0, 7)); }
        vidro('#fff3d6', () => c.arc(m, y, R * .17, 0, 7));
      }
      c.fillStyle = CH; for (const y of [topo + 20, topo + 190, topo + 360]) c.fillRect(x, y - 6, l, 12); c.restore();
    }
  });
  return tela(N, N, c => { const n = 32; for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt(i / n) * 6; c.globalAlpha = 1 / (i + 1); c.drawImage(t, Math.cos(a) * d, Math.sin(a) * d); } });
}

export function montaCenario(cena, render) {
  // ambiente para os reflexos do latão
  const amb = new T.Scene(); amb.background = new T.Color('#160a08');
  for (const [x, y, z, s, k] of [[-4, 3, 4, 3, '#ffd9a0'], [4, 2, 3, 1.4, '#a8502a'], [0, -4, 3, 1.6, '#553018']]) { const m = new T.Mesh(new T.SphereGeometry(s, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(k).multiplyScalar(3) })); m.position.set(x, y, z); amb.add(m); }
  const pm = new T.PMREMGenerator(render), env = pm.fromScene(amb, .03).texture;

  // superfície lisa e polida, sem textura: só a luz a desenha, e ela se apaga para longe do livro
  const liso = new T.MeshPhysicalMaterial({ color: '#a89aa4', roughness: .46, specularIntensity: .6, envMap: env, envMapIntensity: .1, dithering: true });
  liso.onBeforeCompile = m => {
    m.vertexShader = m.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLonge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLonge=position.xy;');
    m.fragmentShader = m.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLonge;').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=.16;').replace('#include <opaque_fragment>', 'outgoingLight*=1.-smoothstep(1.,2.7,length(vLonge*vec2(.85,1.)));\n#include <opaque_fragment>');
  };
  const base = new T.Mesh(new T.PlaneGeometry(14, 14), liso); base.position.z = -.075; base.receiveShadow = true; cena.add(base);

  // couro quase preto, de grão fino e regular
  const graoT = tela(512, 512, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); manchas(c, w, h, sorteio(5), [0, 0, 0], [256, 512], .3); manchas(c, w, h, sorteio(6), [255, 255, 255], [300], .25); });
  const graoB = tex(graoT, false); graoB.repeat.set(2, 2);
  const couro = new T.MeshPhysicalMaterial({ color: '#371a14', bumpMap: graoB, bumpScale: .5, roughness: .55, specularIntensity: .35, envMap: env, envMapIntensity: .25, dithering: true });
  const M = .085, cw = LARG + M, ch = ALT + M * 2, E = .055;
  for (const s of [1, -1]) { const t = new T.Mesh(new T.BoxGeometry(cw, ch, E), couro); t.position.set(s * cw / 2, 0, -E / 2 - .004); t.castShadow = t.receiveShadow = true; cena.add(t); }

  const ouro = '#fff', R = 512, tam = .36, px = R / tam;
  const cantoT = tela(R, R, c => {
    c.strokeStyle = c.fillStyle = ouro; const m = M * px; c.lineWidth = 11; c.lineJoin = 'round'; c.beginPath(); c.moveTo(R - 20, 8); c.lineTo(8, 8); c.lineTo(8, R - 20); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(R - 20, m - 10); c.lineTo(m - 10, m - 10); c.lineTo(m - 10, R - 20); c.stroke();
    for (let k = 0; k < 2; k++) { c.save(); if (k) c.transform(0, 1, 1, 0, 0, 0); for (let i = 0; i < 6; i++) { const x = m * .5 + i * 76 + 20, y = m * .5, d = i % 2 ? 1 : -1; c.lineWidth = 9; c.beginPath(); for (let q = 0; q <= 30; q++) { const a = q / 30 * 8.4, r = 36 * (1 - q / 34); c[q ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + d * Math.sin(a) * r); } c.stroke(); c.beginPath(); c.arc(x + 38, y - d * 20, 9, 0, 7); c.fill(); } c.beginPath(); c.arc(R - 18, m * .46, 18, 0, 7); c.fill(); c.restore(); }
    c.beginPath(); c.arc(m * .48, m * .48, 44, 0, 7); c.fill();
  });
  const tiraT = tela(1024, 256, c => { c.strokeStyle = c.fillStyle = ouro; c.translate(512, 0); for (const s of [1, -1]) { c.save(); c.scale(s, 1); c.lineWidth = 16; c.beginPath(); c.moveTo(0, 14); c.lineTo(440, 14); c.moveTo(0, 240); c.lineTo(440, 240); c.stroke(); for (let i = 0; i < 4; i++) { const d = i % 2 ? 1 : -1; c.lineWidth = 17; c.beginPath(); for (let q = 0; q <= 30; q++) { const a = q / 30 * 8.4, r = 78 * (1 - q / 34); c[q ? 'lineTo' : 'moveTo'](95 + i * 105 + Math.cos(a) * r, 128 + d * Math.sin(a) * r); } c.stroke(); } c.beginPath(); c.arc(470, 128, 26, 0, 7); c.fill(); c.restore(); } c.beginPath(); c.arc(0, 128, 56, 0, 7); c.fill(); });
  const metal = t => { const a = tex(t, false); return [0, 1, 2, 3, 4].map(i => new T.MeshStandardMaterial({ color: i > 3 ? '#c9a05a' : '#6b4a20', alphaMap: a, map: null, alphaTest: .5, alphaToCoverage: true, metalness: .95, roughness: .48, envMap: env, envMapIntensity: 1.1, side: T.DoubleSide })); };
  // alphaMap lê o canal verde: as telas precisam de fundo preto
  for (const t of [cantoT, tiraT]) { const c = t.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#000'; c.fillRect(0, 0, t.width, t.height); }
  const mc = metal(cantoT), mt = metal(tiraT), gc = new T.PlaneGeometry(tam, tam), gt = new T.PlaneGeometry(.34, M * .98);
  for (let i = 0; i < 5; i++) {
    for (const sx of [1, -1]) for (const sy of [1, -1]) { const m = new T.Mesh(gc, mc[i]); m.scale.set(-sx, sy, 1); m.position.set(sx * (cw - tam / 2), sy * (ch / 2 - tam / 2), -.002 + i * .0022); m.receiveShadow = true; cena.add(m); }
    for (const sy of [1, -1]) { const m = new T.Mesh(gt, mt[i]); m.position.set(0, sy * (ch / 2 - M / 2), -.002 + i * .0022); cena.add(m); }
  }
  // luz: a janela se projeta sobre tudo, inclusive sobre a folha no ar
  cena.add(new T.HemisphereLight('#b8a794', '#2a1d18', .6));
  const janela = new T.CanvasTexture(vitral()); janela.colorSpace = T.SRGBColorSpace; janela.minFilter = T.LinearFilter; janela.generateMipmaps = false;
  const sol = new T.SpotLight('#ffe2b8', 78, 0, .46, .85, 2); sol.position.set(-2.5, 1.9, 3.5); sol.map = janela; sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.near = 2; sol.shadow.camera.far = 8; sol.shadow.bias = -.0006; sol.shadow.normalBias = .012; sol.shadow.radius = 5; cena.add(sol, sol.target);

  // ar: véus finos que recebem a mesma janela e desenham os feixes
  const uni = { janela: { value: janela }, luz: { value: sol.shadow.matrix }, t: { value: 0 }, px: { value: 1000 }, veu: { value: .017 }, forca: { value: 1 } };
  const RAIO = `uniform sampler2D janela;uniform mat4 luz;uniform float t,forca;
    vec3 raio(vec3 p){vec4 q=luz*vec4(p,1.);vec2 u=q.xy/q.w;float d=length(u-.5)*2.;return texture2D(janela,clamp(u,0.,1.)).rgb*(1.-smoothstep(.35,1.,d))*forca;}`;
  const ar = new T.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float veu;${RAIO}
      float n(vec3 p){return .5+.25*(sin(p.x*2.3+t*.07+sin(p.y*1.7-t*.05))+sin(p.y*2.9-t*.06+p.z*3.+sin(p.x*1.9+t*.04)));}
      void main(){gl_FragColor=vec4(vec3(1.,.9,.8)*raio(w)*n(w)*veu+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/400.,1.);}` });
  const veus = []; for (let i = 0; i < 7; i++) { const v = new T.Mesh(new T.PlaneGeometry(7, 7), ar); v.position.z = .45 + i * .27; v.renderOrder = 5; cena.add(v); veus.push(v); }

  // poeira: cada grão só acende quando atravessa um feixe
  const n = 680, r = sorteio(77), pos = new Float32Array(n * 3), al = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { pos.set([r() * 3.6, r() * 3.8, r() * 2.3], i * 3); al.set([r(), r() ** 5], i * 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('al', new T.BufferAttribute(al, 2));
  const po = new T.Points(g, new T.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec2 al;uniform float px;varying vec3 a;${RAIO}
      void main(){float f=al.x*6.283;vec3 p=position;
        p.x+=t*(.012+.01*al.x)+sin(t*.19+f)*.09+sin(t*.43+f*3.)*.025;p.y+=-t*.007+cos(t*.16+f*2.)*.1;p.z+=-t*(.008+.008*al.x)+sin(t*.23+f*5.)*.05;
        p=vec3(mod(p.x,3.6)-1.8,mod(p.y,3.8)-1.9,mod(p.z,2.3)+.12);
        float borda=smoothstep(1.8,1.5,abs(p.x))*smoothstep(1.9,1.6,abs(p.y))*smoothstep(.12,.3,p.z)*smoothstep(2.42,2.1,p.z);
        vec3 l=raio(p);l=mix(l,vec3(1.,.85,.62)*max(l.r,max(l.g,l.b)),.45);a=borda*(.07+l*2.2)*(.55+.45*sin(t*(.5+al.x)+f*7.))*mix(1.5,.34,al.y);
        vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*mix(.0062,.038,al.y)*(.6+.8*fract(al.x*17.))/-m.z;}`,
    fragmentShader: 'varying vec3 a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.9,.78)*a*smoothstep(1.,.15,d),1.);}' }));
  po.frustumCulled = false; po.renderOrder = 6; cena.add(po);

  return { // a claridade respira e a janela se desloca bem devagar
    tempo(t, luz = 1) { uni.t.value = t; uni.forca.value = luz * (.86 + .09 * Math.sin(t * .21) + .05 * Math.sin(t * .53 + 1)); sol.intensity = 105 * uni.forca.value; },
    balanco(t) { sol.target.position.set(Math.sin(t * .05) * .13, Math.sin(t * .037 + 1) * .07, 0); sol.updateMatrixWorld(); sol.target.updateMatrixWorld(); },
    qualidade(camadas, sombra) { // menos véus, cada um mais denso: mesmo clima com menos trabalho
      veus.forEach((v, i) => { v.visible = i < camadas; v.position.z = .45 + i * 1.62 / Math.max(camadas - 1, 1); }); uni.veu.value = .2 / camadas;
      if (sol.shadow.mapSize.x !== sombra) { sol.shadow.mapSize.set(sombra, sombra); sol.shadow.map?.dispose(); sol.shadow.map = null; }
    },
    escala(px) { uni.px.value = px; },
  };
}
