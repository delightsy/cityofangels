import * as T from '../vendor/three.module.min.js';
import { paginas, desenhaPagina } from './paginas.js';
import { Livro, LARG, ALT } from './livro.js';
import { montaCenario, relevoPapel, bordaFolhas } from './cenario.js';

const $ = id => document.getElementById(id), canvas = $('cena'), calmo = matchMedia('(prefers-reduced-motion:reduce)');
const lim = (v, a, b) => Math.min(b, Math.max(a, v));

async function abre() {
  await Promise.all(['40px "Uncial Antiqua"', '40px "IM Fell English"', 'italic 40px "IM Fell English"'].map(f => document.fonts.load(f, 'Açã')));
  const render = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  render.outputColorSpace = T.SRGBColorSpace; render.toneMapping = T.ACESFilmicToneMapping; render.toneMappingExposure = 1.05;
  render.shadowMap.enabled = true; render.shadowMap.type = T.PCFShadowMap; render.shadowMap.autoUpdate = false;
  const cena = new T.Scene(); cena.background = new T.Color('#140708');
  const camera = new T.PerspectiveCamera(30, 1, .1, 30);
  const poeira = montaCenario(cena, render);

  // texturas: preparadas com o livro parado, para nenhuma virada esperar um desenho
  const pequeno = Math.min(innerWidth, innerHeight) < 600, guardadas = new Map();
  const textura = i => {
    let t = guardadas.get(i);
    if (!t) { t = new T.CanvasTexture(desenhaPagina(i, pequeno ? .75 : 1)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = render.capabilities.getMaxAnisotropy(); guardadas.set(i, t); render.initTexture(t); t.image.width = t.image.height = 0; }
    return t;
  };
  const arruma = () => { // adianta as vizinhas, uma por vez, e solta as distantes
    if (livro.movendo) return setTimeout(arruma, 250);
    const c = livro.abertura * 2;
    for (const [i, t] of guardadas) if (Math.abs(i - c) > 24 && i > 3) { t.dispose(); guardadas.delete(i); }
    for (let d = 0; d < 20; d++) for (const i of [c + 1 + d, c - d]) if (i >= 0 && i < paginas.length && !guardadas.has(i)) { textura(i); return setTimeout(arruma, 40); }
  };
  let relogio;
  const mudou = n => {
    $('anterior').disabled = n === 0 && !(retrato && lado > 0); $('proxima').disabled = n === livro?.total && !(retrato && lado < 0);
    $('leitura').textContent = [paginas[2 * n], paginas[2 * n + 1]].map(p => [p.nome, p.fala].filter(Boolean).join('. ')).filter(Boolean).join('. ');
    clearTimeout(relogio); relogio = setTimeout(arruma, 400);
  };
  let livro, retrato = false, lado = 1; // em tela estreita, a câmera lê uma página por vez
  livro = new Livro({ paginas: paginas.length, textura, relevo: relevoPapel(), matBorda: new T.MeshStandardMaterial({ map: bordaFolhas(), roughness: .9, side: T.DoubleSide }), aoMudar: mudou });
  cena.add(livro.grupo);

  const cam = { x: 0, px: 0, py: 0, ax: 0, ay: 0, d: 4 };
  const mede = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    render.setPixelRatio(Math.min(devicePixelRatio, 2)); render.setSize(w, h, false); camera.aspect = w / h; retrato = w / h < .85; camera.updateProjectionMatrix();
    const t = 2 * Math.tan(camera.fov * Math.PI / 360); cam.d = Math.max((retrato ? 1.12 : 2.42) / (t * camera.aspect), (retrato ? 1.7 : 1.76) / t) + .15; cam.x = retrato ? lado * .5 : 0; mudou(livro.abertura);
  };
  new ResizeObserver(mede).observe(canvas); mede(); for (let i = 0; i < 4; i++) textura(i);
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  // navegação
  const vira = (s, canto = 1) => {
    if (retrato && lado === -s) { lado = s; return mudou(livro.abertura); }
    if (calmo.matches) { const n = livro.abertura + s; if (n < 0 || n > livro.total) return; livro.salta(n); } else if (!livro.passa(s, canto)) return;
    lado = -s; mudou(livro.abertura);
  };
  const vai = n => { lado = n === 1 ? 1 : -1; calmo.matches ? livro.salta(n) : livro.vaiPara(n); mudou(livro.abertura); };
  $('anterior').onclick = () => vira(-1); $('proxima').onclick = () => vira(1); $('indice').onclick = () => vai(1);
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (k) { e.preventDefault(); vira(k); } else if (e.key === 'Home') vai(0); else if (e.key === 'End') vai(livro.total);
  });

  // mão: onde o ponteiro toca o plano das páginas
  const raio = new T.Raycaster(), plano = new T.Plane(new T.Vector3(0, 0, 1), -.14), pt = new T.Vector3(), nd = new T.Vector2();
  const toca = e => { const r = canvas.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); raio.setFromCamera(nd, camera); return raio.ray.intersectPlane(plano, pt) ? { x: pt.x, y: pt.y } : { x: 9, y: 9 }; };
  const dentro = p => Math.abs(p.x) < LARG + .03 && Math.abs(p.y) < ALT / 2 + .05;
  const zona = p => { // quadros clicáveis do índice
    if (livro.movendo) return; const i = livro.abertura * 2 + (p.x > 0 ? 1 : 0), m = p.x > 0 ? livro.dir.frente : livro.esq.verso, h = raio.intersectObject(m)[0];
    if (!h) return; const x = p.x > 0 ? h.uv.x : 1 - h.uv.x, y = 1 - h.uv.y; return paginas[i].zonas?.find(z => x > z.x0 && x < z.x1 && y > z.y0 && y < z.y1);
  };
  let mao = null;
  canvas.addEventListener('pointerdown', e => {
    if (e.button || mao) return; const p = toca(e); if (!dentro(p)) return;
    mao = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: p, zona: zona(p), f: null }; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    const p = toca(e); if (e.pointerType === 'mouse') { cam.ax = nd.x; cam.ay = nd.y; }
    if (!mao) { canvas.style.cursor = !dentro(p) ? '' : zona(p) ? 'pointer' : 'grab'; return; }
    if (e.pointerId !== mao.id) return; const dx = e.clientX - mao.x0;
    if (!mao.f && !mao.pan && Math.hypot(dx, e.clientY - mao.y0) > 7) {
      const s = mao.p0.x > 0 ? 1 : -1; mao.s = s;
      if (calmo.matches || (retrato && Math.sign(-dx) !== s)) mao.pan = true;
      else { mao.f = livro.segura(s, lim(-mao.p0.y / (ALT / 2) * 1.5, -1, 1)); mao.r = Math.max(Math.abs(mao.p0.x), .4); mao.pan = !mao.f; canvas.style.cursor = 'grabbing'; }
    }
    // em retrato o dedo não alcança a outra página: o gesto vale pelo dobro
    if (mao.f) { const x = mao.p0.x + (p.x - mao.p0.x) * (retrato ? 2.2 : 1); mao.f.mao = lim(Math.acos(lim(x / mao.r, -1, 1)) / Math.PI, 0, 1); }
  });
  const solta = e => {
    if (!mao || e.pointerId !== mao.id) return; const m = mao, dx = e.clientX - m.x0; mao = null; canvas.style.cursor = '';
    if (m.f) { const a = livro.abertura; livro.larga(m.f); if (livro.abertura !== a) { lado = -Math.sign(livro.abertura - a); mudou(livro.abertura); } }
    else if (e.type === 'pointercancel') return;
    else if (m.pan) { if (Math.abs(dx) > 30) vira(dx < 0 ? 1 : -1); }
    else if (m.zona) vai(m.zona.abertura);
    else vira(m.p0.x > 0 ? 1 : -1, lim(-m.p0.y / (ALT / 2) * 1.5, -1, 1));
  };
  canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta);

  let ultimo = 0, sombra = 3;
  const desenha = dt => {
    livro.quadro(dt); if (livro.mexeu) { sombra = 2; livro.mexeu = false; } if (sombra > 0) { render.shadowMap.needsUpdate = true; sombra--; }
    const k = 1 - Math.exp(-dt * 3.6), q = calmo.matches ? 0 : 1; cam.x += ((retrato ? lado * .5 : 0) - cam.x) * k; cam.px += (cam.ax * q - cam.px) * k * .6; cam.py += (cam.ay * q - cam.py) * k * .6;
    const inc = .3 + cam.py * -.025; camera.position.set(cam.x + cam.px * .09, -Math.sin(inc) * cam.d, Math.cos(inc) * cam.d); camera.up.set(0, 1, 0); camera.lookAt(cam.x + cam.px * .01, -.035, .06);
    render.render(cena, camera);
  };
  const laco = t => { const dt = Math.min((t - ultimo) / 1000, .05); ultimo = t; if (!calmo.matches) poeira(t / 1000); desenha(dt); };
  poeira(0); desenha(.016); render.setAnimationLoop(laco); document.body.classList.add('pronto');
  window.livro = { livro, desenha, vira, vai, pausa: () => render.setAnimationLoop(null), camera };
}
abre().catch(e => { console.error(e); $('aviso').textContent = 'Não foi possível abrir o livro: este navegador precisa de WebGL.'; });
