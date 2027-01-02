// Um lugar que não se mostra: superfície lisa no escuro, luz de vitral e poeira.
import * as T from '../vendor/three.module.min.js';
import { sorteio, manchas } from './paginas.js';
import { vitral } from './vitral.js';
import { corpoDoLivro } from './corpo.js';

const tela = (w, h, f) => { const t = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(t.getContext('2d'), w, h); return t; };
const tex = (t, cor = true) => { const x = new T.CanvasTexture(t); if (cor) x.colorSpace = T.SRGBColorSpace; x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 8; return x; };

export const relevoPapel = () => tex(tela(512, 512, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); manchas(c, w, h, sorteio(3), [255, 255, 255], [7, 30, 120, 300], .2); manchas(c, w, h, sorteio(4), [0, 0, 0], [9, 50, 200], .2); }), false);
export const bordaFolhas = () => tex(tela(256, 1024, (c, w, h) => { const r = sorteio(9); // folhas finas, com leves irregularidades ao longo da borda
  for (let y = 0; y < h; y += 2) { const v = r(); c.fillStyle = `hsl(${34 + r() * 5} ${26 + r() * 8}% ${v > .8 ? 34 + r() * 10 : 58 + r() * 15}%)`; c.fillRect(0, y, w, 2); }
  for (let i = 0; i < 260; i++) { c.fillStyle = r() > .5 ? '#3a261455' : '#fff3d844'; c.fillRect(r() * w, (r() * h / 2 | 0) * 2, 20 + r() * 120, 2); } }));

export const ABERTURA = .6; // meio ângulo da luz; `vitral.js` desenha na mesma escala
export function montaCenario(cena, render, vitrais) {
  const corpo = corpoDoLivro(render), env = corpo.env; cena.add(corpo.grupo);

  // superfície lisa e polida, sem textura: só a luz a desenha, e ela se apaga para longe do livro
  const liso = new T.MeshPhysicalMaterial({ color: '#a89aa4', roughness: .46, specularIntensity: .6, envMap: env, envMapIntensity: .1, dithering: true });
  liso.onBeforeCompile = m => {
    m.vertexShader = m.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLonge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLonge=position.xy;');
    m.fragmentShader = m.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLonge;').replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace('spotLightShadow.shadowIntensity', '.45')) // a sombra do livro não apaga o vitral do fundo
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=.16;').replace('#include <opaque_fragment>', 'outgoingLight*=1.-smoothstep(1.5,4.4,length(vLonge*vec2(.85,1.)));\n#include <opaque_fragment>');
  };
  const base = new T.Mesh(new T.PlaneGeometry(14, 14), liso); base.position.z = -.075; base.receiveShadow = true; cena.add(base);

  // luz: a janela se projeta sobre tudo, inclusive sobre a folha no ar
  cena.add(new T.HemisphereLight('#b8a794', '#2a1d18', .6));
  const janela = new T.CanvasTexture(vitral(vitrais, Math.tan(.46) / Math.tan(ABERTURA))); janela.colorSpace = T.SRGBColorSpace; janela.minFilter = T.LinearFilter; janela.generateMipmaps = false;
  const sol = new T.SpotLight('#ffe2b8', 78, 0, ABERTURA, .6, 2); sol.position.set(-2.5, 1.9, 3.5); sol.map = janela; sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.near = 2; sol.shadow.camera.far = 8; sol.shadow.bias = -.0006; sol.shadow.normalBias = .012; sol.shadow.radius = 5; cena.add(sol, sol.target);

  // ar: véus finos que recebem a mesma janela e desenham os feixes
  const uni = { janela: { value: janela }, luz: { value: sol.shadow.matrix }, t: { value: 0 }, px: { value: 1000 }, veu: { value: .017 }, forca: { value: 1 } };
  const RAIO = `uniform sampler2D janela;uniform mat4 luz;uniform float t,forca;
    vec3 raio(vec3 p){vec4 q=luz*vec4(p,1.);vec2 u=q.xy/q.w;float d=length(u-.5)*2.;return texture2D(janela,clamp(u,0.,1.)).rgb*(1.-smoothstep(.6,1.,d))*forca;}`;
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
    env,
    tempo(t, luz = 1) { uni.t.value = t; uni.forca.value = luz * (.86 + .09 * Math.sin(t * .21) + .05 * Math.sin(t * .53 + 1)); sol.intensity = 105 * uni.forca.value; corpo.brilho(luz); },
    balanco(t) { sol.target.position.set(Math.sin(t * .05) * .13, Math.sin(t * .037 + 1) * .07, 0); sol.updateMatrixWorld(); sol.target.updateMatrixWorld(); },
    qualidade(camadas, sombra) { // menos véus, cada um mais denso: mesmo clima com menos trabalho
      veus.forEach((v, i) => { v.visible = i < camadas; v.position.z = .45 + i * 1.62 / Math.max(camadas - 1, 1); }); uni.veu.value = .2 / camadas;
      if (sol.shadow.mapSize.x !== sombra) { sol.shadow.mapSize.set(sombra, sombra); sol.shadow.map?.dispose(); sol.shadow.map = null; }
    },
    escala(px) { uni.px.value = px; },
  };
}
