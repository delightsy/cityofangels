import * as T from '../vendor/three.module.min.js';
import { paginas, chave, desenhaPagina } from './paginas.js';
import { Livro, LARG, ALT } from './livro.js';
import { montaCenario, relevoPapel, bordaFolhas } from './cenario.js';
import { Som } from './som.js';
import { carregaVitrais } from './vitral.js';

const $ = id => document.getElementById(id), canvas = $('cena'), calmo = matchMedia('(prefers-reduced-motion:reduce)');
const lim = (v, a, b) => Math.min(b, Math.max(a, v));

// do mais bonito ao mais leve: [densidade de pixels, véus de luz, resolução da sombra]
const NIVEIS = [[2.5, 6, 2048], [2.1, 4, 2048], [1.8, 4, 1536], [1.5, 3, 1024], [1.15, 3, 1024]];

async function abre() {
  const render = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  render.outputColorSpace = T.SRGBColorSpace; render.toneMapping = T.ACESFilmicToneMapping; render.toneMappingExposure = 1.05;
  render.shadowMap.enabled = true; render.shadowMap.type = T.PCFShadowMap; render.shadowMap.autoUpdate = false;
  const cena = new T.Scene(); cena.background = new T.Color('#040404');
  const camera = new T.PerspectiveCamera(30, 1, .1, 30);
  const lugar = montaCenario(cena, render, await carregaVitrais());

  const pequeno = Math.min(innerWidth, innerHeight) < 600, texturas = new Map();
  const textura = i => {
    const k = chave(i); let t = texturas.get(k);
    if (!t) { t = new T.CanvasTexture(desenhaPagina(i, pequeno ? .75 : 1)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = render.capabilities.getMaxAnisotropy(); texturas.set(k, t); render.initTexture(t); }
    return t;
  };
  const som = new Som();
  const mudou = n => { $('leitura').textContent = `Abertura ${n + 1} de ${paginas.length / 2}`; };
  let livro, retrato = false, lado = 1; // em tela estreita, a câmera lê uma página por vez
  livro = new Livro({ paginas: paginas.length, textura, relevo: relevoPapel(), matBorda: new T.MeshStandardMaterial({ map: bordaFolhas(), color: '#ffdcae', roughness: .8, envMap: lugar.env, envMapIntensity: .42, side: T.DoubleSide }), aoMudar: mudou, aoPousar: () => som.pousa() });
  cena.add(livro.grupo);

  let nivel = matchMedia('(pointer:coarse)').matches ? 1 : 0;
  const cam = { puxa: 0, recuo: 0, x: 0, px: 0, py: 0, ax: 0, ay: 0, d: 4 };
  const mede = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    render.setPixelRatio(Math.min(devicePixelRatio, NIVEIS[nivel][0])); render.setSize(w, h, false); camera.aspect = w / h; retrato = w / h < .85; camera.updateProjectionMatrix();
    const t = 2 * Math.tan(camera.fov * Math.PI / 360); cam.d = Math.max((retrato ? 1.16 : 2.44) / (t * camera.aspect), (retrato ? 1.72 : 1.78) / t) + .15; cam.x = retrato ? lado * .5 : 0;
    lugar.escala(h * render.getPixelRatio() / t);
  };
  const ajusta = n => { nivel = n; lugar.qualidade(NIVEIS[n][1], NIVEIS[n][2]); mede(); livro.mexeu = true; };
  new ResizeObserver(mede).observe(canvas); ajusta(nivel); paginas.forEach((_, i) => textura(i)); mudou(0);
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  // navegação
  const vira = (s, canto = 1) => {
    if (retrato && lado === -s) { lado = s; return; }
    if (calmo.matches) { const n = livro.abertura + s; if (n < 0 || n > livro.total) return; livro.salta(n); } else if (!livro.passa(s, canto)) return;
    lado = -s;
  };
  const vai = n => { lado = n === 1 ? 1 : -1; calmo.matches ? livro.salta(n) : livro.vaiPara(n); };
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (k) { e.preventDefault(); vira(k); } else if (e.key === 'Home') vai(0); else if (e.key === 'End') vai(livro.total);
  });

  // mão: onde o ponteiro toca o plano das páginas
  const raio = new T.Raycaster(), plano = new T.Plane(new T.Vector3(0, 0, 1), -.14), pt = new T.Vector3(), nd = new T.Vector2();
  const toca = e => { const r = canvas.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); raio.setFromCamera(nd, camera); return raio.ray.intersectPlane(plano, pt) ? { x: pt.x, y: pt.y } : { x: 9, y: 9 }; };
  const dentro = p => Math.abs(p.x) < LARG + .03 && Math.abs(p.y) < ALT / 2 + .05;
  let mao = null;
  canvas.addEventListener('pointerdown', e => {
    if (e.button || mao) return; const p = toca(e);
    // em pé, a tela inteira vale: o dedo não precisa acertar o livro
    if (retrato) { p.x = lado * lim(Math.abs(p.x) * (p.x * lado > 0), .4, LARG); p.y = lim(p.y, -ALT / 2, ALT / 2); } else if (!dentro(p)) return;
    mao = { id: e.pointerId, t: e.timeStamp, x0: e.clientX, y0: e.clientY, p0: p, f: null }; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    const p = toca(e); if (e.pointerType === 'mouse') { cam.ax = nd.x; cam.ay = nd.y; }
    if (!mao) { canvas.style.cursor = !dentro(p) ? '' : 'grab'; return; }
    if (e.pointerId !== mao.id) return; const dx = e.clientX - mao.x0;
    if (Math.abs(e.clientX - (mao.xu ?? mao.x0)) > 3) { mao.rumo = Math.sign(e.clientX - (mao.xu ?? mao.x0)); mao.xu = e.clientX; }
    if (!mao.f && !mao.pan && Math.hypot(dx, e.clientY - mao.y0) > 7) {
      const s = mao.p0.x > 0 ? 1 : -1; mao.s = s;
      if (calmo.matches || (retrato && Math.sign(-dx) !== s)) mao.pan = true;
      else { mao.f = livro.segura(s, lim(-mao.p0.y / (ALT / 2) * 1.5, -1, 1)); mao.r = Math.max(Math.abs(mao.p0.x), .4); mao.xf = e.clientX; mao.pan = !mao.f; canvas.style.cursor = 'grabbing'; }
    }
    if (mao.pan && retrato) cam.puxa = lim((mao.x0 - e.clientX) / canvas.clientWidth, -1, 1) * .9;
    // em retrato o dedo não alcança a outra página: o gesto vale pelo dobro
    // e é medido na tela, porque a câmera se move junto com a folha
    if (mao.f) { const x = retrato ? mao.p0.x + (e.clientX - mao.xf) / canvas.clientWidth * 2.5 : p.x; mao.f.mao = lim(Math.acos(lim(x / mao.r, -1, 1)) / Math.PI, 0, 1); }
  });
  const solta = e => {
    if (!mao || e.pointerId !== mao.id) return; const m = mao, dx = e.clientX - m.x0; mao = null; canvas.style.cursor = ''; cam.puxa = 0;
    // vale como virada o gesto curto e rápido ou, em pé, o que andou um quinto da tela sem recuar no fim
    const rapido = e.timeStamp - m.t < 320 && Math.abs(dx) > 24, longo = retrato && Math.abs(dx) > canvas.clientWidth * .2 && m.rumo === Math.sign(dx);
    const peteleco = e.type === 'pointerup' && (rapido || longo) ? -Math.sign(dx) : 0;
    if (m.f) { const a = livro.abertura; livro.larga(m.f, peteleco); if (livro.abertura !== a) lado = -Math.sign(livro.abertura - a); }
    else if (e.type === 'pointercancel') return;
    else if (m.pan) { if (Math.abs(dx) > 30) vira(dx < 0 ? 1 : -1); }
    else vira(retrato ? (e.clientX > canvas.clientWidth / 2 ? 1 : -1) : m.p0.x > 0 ? 1 : -1, lim(-m.p0.y / (ALT / 2) * 1.5, -1, 1));
  };
  canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta);

  // abertura: o livro surge torto na penumbra e a câmera se endireita ao chegar perto
  let chegada = calmo.matches ? 1 : 0; const suave = () => 1 - (1 - chegada) ** 3 * (1 + 3 * chegada);
  let ultimo = 0, sombra = 3, quadros = 0;
  const desenha = dt => {
    livro.quadro(dt); som.papel(livro.agito); som.brisa(livro.brisa); lugar.vento(livro.brisa, dt); if (livro.mexeu) { sombra = 2; livro.mexeu = false; } if (sombra > 0) { render.shadowMap.needsUpdate = true; sombra--; }
    const k = 1 - Math.exp(-dt * 3.6), q = calmo.matches ? 0 : 1; 
    // em pé, a câmera acompanha a folha de uma página à outra e recua no auge, para ela caber na tela
    const f = retrato && livro.noAr, s = f ? lim((f.p - .12) / .8, 0, 1) : 0, foco = !retrato ? 0 : f ? .5 - s * s * (3 - 2 * s) : lim(lado * .5 + cam.puxa, -.6, .6);
    cam.x += (foco - cam.x) * (1 - Math.exp(-dt * (cam.puxa ? 18 : f ? 9 : 4.5))); cam.recuo += ((f ? Math.sin(Math.PI * f.p) * .2 : 0) - cam.recuo) * (1 - Math.exp(-dt * 7)); chegada = Math.min(1, chegada + dt / (mao || f ? 1.2 : 6)); const torto = 1 - suave(), dist = cam.d * (1 + cam.recuo + torto * .55);
    cam.px += (cam.ax * q - cam.px) * k * .6; cam.py += (cam.ay * q - cam.py) * k * .6;
    const inc = .3 + cam.py * -.025; camera.position.set(cam.x + cam.px * .09, -Math.sin(inc) * dist, Math.cos(inc) * dist); camera.up.set(Math.sin(torto * .62), Math.cos(torto * .62), 0); camera.lookAt(cam.x + cam.px * .01 - torto * .25, torto * .18, .06);
    lugar.lente(camera.aspect, -cam.x * .35 - cam.px * .12 + torto * .45, torto * .25 + cam.py * .08); // o reflexo corre pela tela quando a câmera se move
    render.render(cena, camera);
  };
  let muda = -1; // troca de nível só acontece com o livro parado, para nunca engasgar uma virada
  const medida = { soma: 0, n: 0, antes: 0, fim: false };
  const avalia = ms => { // se as viradas estiverem pesadas, desce um nível; se descer não ajudar, volta
    if (medida.fim || ms > 250) return; medida.soma += ms; if (++medida.n < 45) return;
    const m = medida.soma / medida.n; medida.soma = medida.n = 0;
    if (medida.antes && m > medida.antes * .92) { medida.fim = true; muda = nivel - 1; return; }
    if (m < 21 || nivel === NIVEIS.length - 1) { medida.fim = m >= 21; medida.antes = 0; return; }
    medida.antes = m; muda = nivel + 1;
  };
  // brisa: sopros leves de vez em quando e, mais raro, um que quase vira a folha. Nunca vira.
  let proximo = 1.5, sopros = 0; // segundos de sossego até o próximo
  const brisa = dt => {
    if (calmo.matches || chegada < 1 || mao || livro.movendo) { if (mao || livro.noAr) proximo = Math.max(proximo, 3.5); return; }
    if ((proximo -= dt) > 0) return;
    const quase = ++sopros % 3 === 1, lados = retrato ? [+(lado < 0)] : Math.random() < .5 ? [0, 1] : [1, 0];
    for (const l of lados) if (livro.sopra(quase ? 'quase' : 'sopro', l, .85 + Math.random() * .15, Math.random() < .7 ? 1 : -.8)) break;
    proximo = 4 + Math.random() * 6;
  };
  let ativo = false;
  const laco = t => {
    const ms = t - ultimo, mexe = chegada < 1 || livro.movendo || !!mao || Math.abs(cam.x - (retrato ? lado * .5 : 0)) > .002;
    if (!mexe && muda >= 0) { ajusta(muda); muda = -1; } if (mexe && muda < 0 && ativo && chegada === 1) avalia(ms); ativo = mexe; ultimo = t;
    if (!calmo.matches) { lugar.tempo(t / 1000, .3 + .7 * suave()); if (mexe || quadros++ % 3 === 0) { lugar.balanco(t / 1000); sombra = Math.max(sombra, 1); } } brisa(Math.min(ms / 1000, .05)); desenha(Math.min(ms / 1000, .05));
  };
  lugar.tempo(0); lugar.balanco(0); livro.aquece(() => { render.shadowMap.needsUpdate = true; render.render(cena, camera); }); desenha(.016); render.setAnimationLoop(laco); document.body.classList.add('pronto');
  window.livro = { livro, chega: v => chegada = v, desenha, vira, vai, som, lugar, ajusta, get estado() { return [livro.lo, livro.hi, livro.abertura, lado, nivel].join(); }, pausa: () => render.setAnimationLoop(null), camera };
}
abre().catch(e => { console.error(e); $('aviso').textContent = 'Não foi possível abrir o livro: este navegador precisa de WebGL.'; });
