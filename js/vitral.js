// A luz do vitral, calculada como numa igreja: o sol atravessa uma parede de janelas e cai sobre a mesa.
// 1. `parede` desenha as janelas de frente, separadas por pedra, como são de verdade.
// 2. `projeta` segue cada raio de sol da mesa até a parede: daí vêm a inclinação, a proporção e a penumbra.
import * as T from '../vendor/three.module.min.js';

// da esquerda para a direita; a terceira cai na página esquerda e a quarta na direita
const CENAS = ['cruz', 'calice', 'maria', 'anjo', 'arvore', 'lampada'];
const PASTA = new URL('../vitrais/', import.meta.url);
export const carregaVitrais = () => Promise.all(CENAS.map(async n => { const i = new Image(); i.src = new URL(`${n}.jpg`, PASTA); try { await i.decode(); return i; } catch { return null; } }));

// medidas em larguras de página: janela, altura, distância entre eixos, peitoril
const L = 1.08, A = 2.02, PASSO = 1.25, PE = -1.0, LADO = 7.5;

function parede(im, N = 2048) {
  const t = Object.assign(document.createElement('canvas'), { width: N, height: N }), c = t.getContext('2d'), e = N / LADO; c.fillStyle = '#000'; c.fillRect(0, 0, N, N);
  c.translate(N / 2, N / 2); c.scale(e, e); c.imageSmoothingQuality = 'high';
  const pinta = (i, x, y, w, h) => { const q = Math.max(w / i.width, h / i.height); c.drawImage(i, x + (w - i.width * q) / 2, y + (h - i.height * q) / 2, i.width * q, i.height * q); };
  const janela = (i, x, y, w, h) => { if (!i) return; c.save(); c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); c.clip(); pinta(i, x, y, w, h); c.restore(); };
  const topo = -PE - A;
  for (let k = 0; k < 6; k++) { const x = (k - 2.5) * PASSO;
    janela(im[k], x - L / 2, topo, L, A);
    c.globalAlpha = .6; janela(im[(k + 3) % 6], x - L / 2, -PE + .3, L, A); c.globalAlpha = 1; } // janelas da cripta, abaixo de uma faixa larga de pedra
  // rosácea: doze pétalas giradas de um mesmo vidro, acima e entre as janelas
  const rosa = (i, x, y, r) => { if (!i) return; for (let p = 0; p < 12; p++) { c.save(); c.translate(x, y); c.rotate(p * Math.PI / 6); if (p % 2) c.scale(-1, 1); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, -Math.PI / 2 - .262, -Math.PI / 2 + .262); c.closePath(); c.clip(); pinta(i, -r * .42, -r * 1.02, r * .84, r * 1.3); c.restore(); }
    c.strokeStyle = '#000'; c.lineWidth = .022; for (const q of [.3, .68]) { c.beginPath(); c.arc(x, y, r * q, 0, 7); c.stroke(); } for (let p = 0; p < 12; p++) { const a = (p + .5) * Math.PI / 6; c.beginPath(); c.moveTo(x + Math.sin(a) * r * .3, y + Math.cos(a) * r * .3); c.lineTo(x + Math.sin(a) * r, y + Math.cos(a) * r); c.stroke(); } };
  c.globalAlpha = .8; rosa(im[0], 0, topo - .78, .7); rosa(im[5], -2.5, topo - .78, .7); rosa(im[4], 2.5, topo - .78, .7); c.globalAlpha = 1;
  return t;
}

// sol: a luz que projeta; devolve a textura que ela usa como filtro
export function projeta(render, imagens, sol, N = 1536) {
  const at = new T.CanvasTexture(parede(imagens)); at.colorSpace = T.SRGBColorSpace; at.anisotropy = 8;
  // direção do sol no espaço da mesa; a mesa é uma estante inclinada 7° e a parede está virada 10°
  const d = sol.position, sx = -d.x / d.z, sy = -d.y / d.z, ti = 7 * Math.PI / 180, gi = -10 * Math.PI / 180;
  const cai = (x, y, z) => [x + sx * z, y + sy * z]; // onde um ponto fora da mesa projeta sua sombra
  const u = cai(Math.cos(gi), -Math.sin(gi) * Math.sin(ti), Math.sin(gi) * Math.cos(ti)), v = cai(0, Math.cos(ti), Math.sin(ti));
  const mesaParaParede = new T.Matrix3().set(u[0], v[0], 0, u[1], v[1], 0, 0, 0, 1).invert();
  const cam = new T.PerspectiveCamera(sol.angle * 360 / Math.PI, 1, 1, 10); cam.position.copy(sol.position); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const alvo = new T.WebGLRenderTarget(N, N, { type: T.HalfFloatType, depthBuffer: false });
  const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { at: { value: at }, inv: { value: cam.matrixWorld.clone().multiply(cam.projectionMatrixInverse) }, olho: { value: sol.position }, M: { value: mesaParaParede } },
    vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 q;uniform sampler2D at;uniform mat4 inv;uniform vec3 olho;uniform mat3 M;
      vec2 folga(vec2 p){return p/${LADO.toFixed(2)}+.5;}
      void main(){
        vec4 h=inv*vec4(q,1.,1.);vec3 r=h.xyz/h.w-olho;vec2 mesa=olho.xy-r.xy*olho.z/r.z;vec2 p=(M*vec3((mesa-vec2(.5,-.2))/1.36,1.)).xy+vec2(.625,.01);
        // o sol não é um ponto: quanto mais longe o vidro, mais larga a penumbra
        float longe=length(max(abs(p-vec2(0.,.1))-vec2(1.15,.8),0.));float raio=.0032+.03*smoothstep(0.,2.2,longe);
        vec3 s=vec3(0.);float lod=log2(max(raio*${(2048 / LADO).toFixed(1)}*.35,1.));
        for(int i=0;i<20;i++){float a=float(i)*2.39996,k=sqrt((float(i)+.5)/20.);s+=textureLod(at,folga(p+vec2(cos(a),sin(a))*k*raio),lod).rgb;}
        s/=20.;
        // luz que o vidro espalha na pedra em volta: cor sem forma
        vec3 difusa=(textureLod(at,folga(p),6.).rgb+textureLod(at,folga(p),7.).rgb)*.5;
        gl_FragColor=vec4(s*mix(1.,.5,smoothstep(.2,2.6,longe))+difusa*.05,1.);}` });
  const tri = new T.Mesh(new T.PlaneGeometry(2, 2), m); tri.frustumCulled = false; const cena = new T.Scene(); cena.add(tri);
  render.setRenderTarget(alvo); render.render(cena, cam); render.setRenderTarget(null); at.dispose(); m.dispose();
  return alvo.texture;
}
